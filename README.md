# WebBotify - AI-Powered Website Chatbots 🤖

[![Next.js](https://img.shields.io/badge/Next.js-15.5.3-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Database-green?logo=supabase)](https://supabase.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-blue?logo=tailwindcss)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Transform your website into an intelligent conversational experience with custom AI chatbots trained on your content. **Production-ready SaaS application** with multi-user support and real-time chat capabilities.

## ✨ Features

- 🤖 **Intelligent Web Crawling** - Automatically crawl and analyze your entire website content
- ⚡ **Lightning Fast Setup** - Get your chatbot running in under 5 minutes
- 🎨 **Customizable Design** - Match your brand with custom themes and colors
- 📊 **Real-time Analytics** - Track conversations, user engagement, and performance metrics
- 🔐 **Secure Authentication** - Supabase Auth with Google OAuth and email/password support
- 🚀 **Easy Integration** - Simple JavaScript embed code for any website
- 📱 **Responsive Design** - Works seamlessly on mobile, tablet, and desktop
- 👥 **Multi-user Support** - Individual dashboards for multiple users
- 🔄 **Background Processing** - Asynchronous web scraping and data processing
- 💬 **Real-time Chat** - Instant responses with WebSocket support

## 🛠️ Tech Stack

- **Frontend**: Next.js 15.5.3, React 18, TypeScript, Tailwind CSS v4
- **Backend**: Next.js API Routes, Supabase PostgreSQL
- **Database**: PostgreSQL with Row Level Security (RLS)
- **Authentication**: Supabase Auth with session management
- **Web Scraping**: Puppeteer, Cheerio for content extraction
- **Deployment**: Vercel (Frontend) + Supabase (Backend)
- **Styling**: Tailwind CSS v4 with custom design system

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account
- Google OAuth credentials (optional)

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd webbotify
npm install
```

### 2. Set up Supabase Database

1. **Create Project**: Visit [supabase.com](https://supabase.com) and create a new project
2. **Get Credentials**: Go to Settings → API to get your Project URL and API keys
3. **Setup Database**: 
   ```sql
   -- Run this in Supabase SQL Editor
   -- Create chatbots table
   CREATE TABLE chatbots (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     name TEXT NOT NULL,
     website_url TEXT NOT NULL,
     user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );

   -- Enable Row Level Security
   ALTER TABLE chatbots ENABLE ROW LEVEL SECURITY;

   -- Create policy for users to access their own chatbots
   CREATE POLICY "Users can access their own chatbots" ON chatbots
     FOR ALL USING (auth.uid() = user_id);
   ```

### 3. Environment Configuration

Create `.env.local` file in your project root:

```env
# Supabase Configuration (Required)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Optional: Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

```

### 4. Install Dependencies & Run

```bash
# Install Node.js dependencies
npm install

# Start development server
npm run dev
```

### 5. Open Application

Visit [http://localhost:3000](http://localhost:3000) in your browser to see the application.

## 🚀 Deployment

### Option 1: Vercel (Recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-username/webbotify)

1. **Connect Repository**: Push code to GitHub and connect to Vercel
2. **Environment Variables**: Add all variables from `.env.example` to Vercel dashboard
3. **Deploy**: Automatic deployment on every push to main branch

```bash
# Alternative: Deploy directly via CLI
npm install -g vercel
vercel --prod
```

### Option 2: Docker Deployment

```bash
# Build and run with Docker
npm run docker:build
npm run docker:run

# Or use Docker Compose for full stack
npm run docker:dev
```

### Option 3: Manual Server Deployment

```bash
# Build for production
npm run build

# Start production server
npm start
```

## 📖 Usage

### Creating Your First Chatbot

1. **Sign Up**: Create account at `http://localhost:3000/auth/signup`
2. **Dashboard**: Access your dashboard after login
3. **Create Chatbot**: Click "Create New Chatbot"
   - Enter chatbot name (e.g., "Support Bot")
   - Add your website URL (e.g., "https://example.com")
   - Choose theme colors
4. **Wait for Processing**: Web scraping happens in background
5. **Get Embed Code**: Copy the JavaScript embed code
6. **Add to Website**: Paste the code in your website's HTML

### Embedding Your Chatbot

Add this script to your website's `<head>` or before closing `</body>` tag:

```html
<script>
  (function() {
    var script = document.createElement('script');
    script.src = 'https://your-domain.vercel.app/api/embed/YOUR_CHATBOT_ID';
    script.async = true;
    document.head.appendChild(script);
  })();
</script>
```

### API Usage

```javascript
// Create a new chatbot
POST /api/chatbots
{
  "name": "My Bot",
  "website_url": "https://example.com",
  "theme_color": "#3B82F6"
}

// Get user's chatbots
GET /api/chatbots

// Send chat message
POST /api/chat
{
  "chatbot_id": "uuid",
  "message": "Hello, how can you help?",
  "session_id": "session_uuid"
}
```

### Environment Variables for Production

Make sure to add all environment variables from `.env.local` to your Vercel project settings.

## Database Schema

The application uses the following main tables:

- `users` - User profiles
- `chatbots` - Chatbot configurations
- `chatbot_data` - Scraped website content
- `chat_messages` - Conversation history
- `analytics` - Usage statistics

See `database.sql` for the complete schema.

## Usage

### Creating a Chatbot

1. Sign up/Login to your account
2. Click "Create New Chatbot"
3. Enter your website URL and customization options
4. Wait for the crawling to complete
5. Copy the embed script and add it to your website

### Embedding the Chatbot

Add the generated script tag to your website's HTML:

```html
<script>
  (function() {
    var script = document.createElement('script');
    script.src = 'https://your-domain.vercel.app/api/embed/YOUR_CHATBOT_ID';
    script.async = true;
    document.head.appendChild(script);
  })();
</script>
```

## API Routes

- `POST /api/scrape` - Start website crawling
- `GET /api/embed/[chatbotId]` - Get chatbot embed script
- `POST /api/chat` - Handle chat messages
- `GET /api/auth/callback` - OAuth callback

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## Support

- 📧 Contact: [your-email@example.com]
- 💼 LinkedIn: [your-linkedin-profile]
- 🐛 Issues: [GitHub Issues](./issues)

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Roadmap

- [ ] Advanced AI responses with OpenAI integration
- [ ] Multi-language support
- [ ] Advanced analytics dashboard
- [ ] Team collaboration features
- [ ] API access for developers
- [ ] WhatsApp and Telegram integration

---

Built with ❤️ for better customer experiences
