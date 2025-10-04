export interface User {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Chatbot {
  id: string;
  user_id: string;
  name: string;
  website_url: string;
  welcome_message: string;
  theme_color: string;
  is_trained: boolean;
  crawl_status: 'pending' | 'in_progress' | 'completed' | 'failed';
  crawl_progress: number;
  total_pages: number;
  crawled_pages: number;
  embed_script: string;
  created_at: string;
  updated_at: string;
}

export interface ChatbotData {
  id: string;
  chatbot_id: string;
  url: string;
  title: string;
  content: string;
  meta_description?: string;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  chatbot_id: string;
  user_message: string;
  bot_response: string;
  created_at: string;
}

export interface Analytics {
  id: string;
  chatbot_id: string;
  total_queries: number;
  queries_today: number;
  queries_this_week: number;
  queries_this_month: number;
  last_query_at?: string;
  updated_at: string;
}