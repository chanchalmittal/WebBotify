import puppeteer, { Browser, Page } from 'puppeteer';
import * as cheerio from 'cheerio';

export interface ScrapedData {
  url: string;
  title: string;
  content: string;
  metaDescription?: string;
}

export class WebScraper {
  private browser: Browser | null = null;
  private visitedUrls = new Set<string>();
  private baseUrl: string = '';

  async init(): Promise<void> {
    this.browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
  }

  async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
    }
  }

  private normalizeUrl(url: string, baseUrl: string): string {
    try {
      const urlObj = new URL(url, baseUrl);
      // Remove hash and query parameters for consistency
      urlObj.hash = '';
      // Remove common tracking parameters
      urlObj.searchParams.delete('utm_source');
      urlObj.searchParams.delete('utm_medium');
      urlObj.searchParams.delete('utm_campaign');
      urlObj.searchParams.delete('utm_content');
      urlObj.searchParams.delete('utm_term');
      return urlObj.toString();
    } catch {
      return '';
    }
  }

  private isSameDomain(url: string, baseUrl: string): boolean {
    try {
      const urlObj = new URL(url);
      const baseUrlObj = new URL(baseUrl);
      return urlObj.hostname === baseUrlObj.hostname;
    } catch {
      return false;
    }
  }

  private shouldSkipUrl(url: string): boolean {
    const skipPatterns = [
      /\.(pdf|doc|docx|xls|xlsx|ppt|pptx|zip|rar|exe|dmg)$/i,
      /\.(jpg|jpeg|png|gif|svg|ico|webp)$/i,
      /\.(mp3|mp4|avi|mov|wmv|flv)$/i,
      /\.(css|js)$/i,
      /mailto:/i,
      /tel:/i,
      /#/,
      /\/feed\//i,
      /\/rss/i,
      /\/sitemap/i,
      /\/api\//i,
      /\/admin/i,
      /\/wp-admin/i,
      /\/login/i,
      /\/register/i,
      /\/logout/i,
      /\/cart/i,
      /\/checkout/i,
      /\/search/i
    ];

    return skipPatterns.some(pattern => pattern.test(url));
  }

  async scrapePage(url: string): Promise<ScrapedData | null> {
    if (!this.browser) {
      throw new Error('Browser not initialized. Call init() first.');
    }

    const page = await this.browser.newPage();
    
    try {
      await page.goto(url, { 
        waitUntil: 'networkidle2',
        timeout: 30000 
      });

      const content = await page.content();
      const $ = cheerio.load(content);

      // Remove unwanted elements
      $('script, style, nav, header, footer, aside, .navigation, .nav, .menu, .sidebar, .ads, .advertisement, .social-media, .cookie-banner').remove();

      // Extract title
      const title = $('title').text().trim() || $('h1').first().text().trim() || 'No Title';

      // Extract meta description
      const metaDescription = $('meta[name="description"]').attr('content') || '';

      // Extract main content
      let mainContent = '';
      
      // Try to find main content areas
      const contentSelectors = [
        'main',
        'article',
        '.content',
        '.main-content',
        '#content',
        '#main',
        '.post-content',
        '.entry-content',
        'body'
      ];

      for (const selector of contentSelectors) {
        const element = $(selector);
        if (element.length > 0) {
          mainContent = element.text();
          break;
        }
      }

      // Clean up the content
      mainContent = mainContent
        .replace(/\s+/g, ' ')
        .replace(/\n+/g, '\n')
        .trim();

      // Ensure minimum content length
      if (mainContent.length < 100) {
        mainContent = $('body').text()
          .replace(/\s+/g, ' ')
          .replace(/\n+/g, '\n')
          .trim();
      }

      return {
        url,
        title,
        content: mainContent,
        metaDescription
      };

    } catch (error) {
      console.error(`Error scraping ${url}:`, error);
      return null;
    } finally {
      await page.close();
    }
  }

  async findAllLinks(url: string): Promise<string[]> {
    if (!this.browser) {
      throw new Error('Browser not initialized. Call init() first.');
    }

    const page = await this.browser.newPage();
    const links: string[] = [];

    try {
      await page.goto(url, { 
        waitUntil: 'networkidle2',
        timeout: 30000 
      });

      const foundLinks = await page.evaluate(() => {
        const anchors = Array.from(document.querySelectorAll('a[href]'));
        return anchors.map(anchor => (anchor as HTMLAnchorElement).href);
      });

      for (const link of foundLinks) {
        const normalizedLink = this.normalizeUrl(link, url);
        if (
          normalizedLink &&
          this.isSameDomain(normalizedLink, url) &&
          !this.shouldSkipUrl(normalizedLink) &&
          !this.visitedUrls.has(normalizedLink)
        ) {
          links.push(normalizedLink);
        }
      }

      return [...new Set(links)]; // Remove duplicates

    } catch (error) {
      console.error(`Error finding links on ${url}:`, error);
      return [];
    } finally {
      await page.close();
    }
  }

  async scrapeWebsite(
    startUrl: string, 
    maxPages: number = 50,
    onProgress?: (progress: { completed: number; total: number; currentUrl: string }) => void
  ): Promise<ScrapedData[]> {
    this.baseUrl = startUrl;
    this.visitedUrls.clear();
    
    const results: ScrapedData[] = [];
    const urlsToScrape: string[] = [startUrl];
    
    let totalDiscovered = 1;
    let completed = 0;

    while (urlsToScrape.length > 0 && completed < maxPages) {
      const currentUrl = urlsToScrape.shift()!;
      
      if (this.visitedUrls.has(currentUrl)) {
        continue;
      }

      this.visitedUrls.add(currentUrl);

      // Update progress
      if (onProgress) {
        onProgress({
          completed,
          total: Math.min(totalDiscovered, maxPages),
          currentUrl
        });
      }

      // Scrape current page
      const pageData = await this.scrapePage(currentUrl);
      if (pageData) {
        results.push(pageData);
      }

      completed++;

      // Find more links if we haven't reached the limit
      if (completed < maxPages) {
        const newLinks = await this.findAllLinks(currentUrl);
        for (const link of newLinks) {
          if (!this.visitedUrls.has(link) && !urlsToScrape.includes(link)) {
            urlsToScrape.push(link);
            totalDiscovered++;
          }
        }
      }

      // Small delay to be respectful
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    // Final progress update
    if (onProgress) {
      onProgress({
        completed,
        total: completed,
        currentUrl: 'Completed'
      });
    }

    return results;
  }
}