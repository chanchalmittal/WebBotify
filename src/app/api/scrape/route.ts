import { NextRequest, NextResponse } from 'next/server';
import { WebScraper } from '@/lib/webscraper';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: NextRequest) {
  try {
    const { chatbotId, websiteUrl, userId } = await request.json();

    if (!chatbotId || !websiteUrl || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate URL
    try {
      new URL(websiteUrl);
    } catch {
      return NextResponse.json(
        { error: 'Invalid URL format' },
        { status: 400 }
      );
    }

    // Update chatbot status to in_progress
    await supabase
      .from('chatbots')
      .update({ 
        crawl_status: 'in_progress',
        crawl_progress: 0 
      })
      .eq('id', chatbotId)
      .eq('user_id', userId);

    // Initialize scraper
    const scraper = new WebScraper();
    await scraper.init();

    try {
      const scrapedData = await scraper.scrapeWebsite(
        websiteUrl,
        50, // Max 50 pages
        async (progress) => {
          // Update progress in database
          const progressPercentage = Math.round((progress.completed / progress.total) * 100);
          
          await supabase
            .from('chatbots')
            .update({ 
              crawl_progress: progressPercentage,
              crawled_pages: progress.completed,
              total_pages: progress.total
            })
            .eq('id', chatbotId)
            .eq('user_id', userId);
        }
      );

      // Save scraped data to database
      if (scrapedData.length > 0) {
        const dataToInsert = scrapedData.map(data => ({
          chatbot_id: chatbotId,
          url: data.url,
          title: data.title,
          content: data.content,
          meta_description: data.metaDescription || null
        }));

        await supabase
          .from('chatbot_data')
          .insert(dataToInsert);
      }

      // Generate embed script
      const embedScript = `
<script>
  (function() {
    var script = document.createElement('script');
    script.src = '${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/embed/${chatbotId}';
    script.async = true;
    document.head.appendChild(script);
  })();
</script>`;

      // Update chatbot with completion status
      await supabase
        .from('chatbots')
        .update({ 
          crawl_status: 'completed',
          crawl_progress: 100,
          is_trained: true,
          embed_script: embedScript,
          total_pages: scrapedData.length,
          crawled_pages: scrapedData.length
        })
        .eq('id', chatbotId)
        .eq('user_id', userId);

      return NextResponse.json({
        success: true,
        pagesScraped: scrapedData.length,
        embedScript
      });

    } catch (error) {
      console.error('Scraping error:', error);
      
      // Update chatbot status to failed
      await supabase
        .from('chatbots')
        .update({ 
          crawl_status: 'failed',
          crawl_progress: 0 
        })
        .eq('id', chatbotId)
        .eq('user_id', userId);

      return NextResponse.json(
        { error: 'Failed to scrape website' },
        { status: 500 }
      );
    } finally {
      await scraper.close();
    }

  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}