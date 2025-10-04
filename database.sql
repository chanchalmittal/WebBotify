-- Create users table (extends Supabase auth.users)
create table public.users (
  id uuid references auth.users on delete cascade not null primary key,
  email text unique not null,
  full_name text,
  avatar_url text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Create chatbots table
create table public.chatbots (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  name text not null,
  website_url text not null,
  welcome_message text default 'Hello! How can I help you today?' not null,
  theme_color text default '#3B82F6' not null,
  is_trained boolean default false not null,
  crawl_status text default 'pending' not null check (crawl_status in ('pending', 'in_progress', 'completed', 'failed')),
  crawl_progress integer default 0 not null check (crawl_progress >= 0 and crawl_progress <= 100),
  total_pages integer default 0 not null,
  crawled_pages integer default 0 not null,
  embed_script text default '' not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Create chatbot_data table (stores scraped content)
create table public.chatbot_data (
  id uuid default gen_random_uuid() primary key,
  chatbot_id uuid references public.chatbots(id) on delete cascade not null,
  url text not null,
  title text not null,
  content text not null,
  meta_description text,
  created_at timestamptz default now() not null
);

-- Create chat_messages table (stores conversation history)
create table public.chat_messages (
  id uuid default gen_random_uuid() primary key,
  chatbot_id uuid references public.chatbots(id) on delete cascade not null,
  user_message text not null,
  bot_response text not null,
  created_at timestamptz default now() not null
);

-- Create analytics table (stores usage statistics)
create table public.analytics (
  id uuid default gen_random_uuid() primary key,
  chatbot_id uuid references public.chatbots(id) on delete cascade not null,
  total_queries integer default 0 not null,
  queries_today integer default 0 not null,
  queries_this_week integer default 0 not null,
  queries_this_month integer default 0 not null,
  last_query_at timestamptz,
  updated_at timestamptz default now() not null
);

-- Enable Row Level Security (RLS)
alter table public.users enable row level security;
alter table public.chatbots enable row level security;
alter table public.chatbot_data enable row level security;
alter table public.chat_messages enable row level security;
alter table public.analytics enable row level security;

-- Create policies
-- Users can only see their own data
create policy "Users can view own profile" on public.users
  for select using (auth.uid() = id);

create policy "Users can update own profile" on public.users
  for update using (auth.uid() = id);

-- Users can only manage their own chatbots
create policy "Users can view own chatbots" on public.chatbots
  for select using (auth.uid() = user_id);

create policy "Users can create chatbots" on public.chatbots
  for insert with check (auth.uid() = user_id);

create policy "Users can update own chatbots" on public.chatbots
  for update using (auth.uid() = user_id);

create policy "Users can delete own chatbots" on public.chatbots
  for delete using (auth.uid() = user_id);

-- Users can only see data for their chatbots
create policy "Users can view own chatbot data" on public.chatbot_data
  for select using (
    exists (
      select 1 from public.chatbots
      where chatbots.id = chatbot_data.chatbot_id
      and chatbots.user_id = auth.uid()
    )
  );

create policy "Users can insert chatbot data" on public.chatbot_data
  for insert with check (
    exists (
      select 1 from public.chatbots
      where chatbots.id = chatbot_data.chatbot_id
      and chatbots.user_id = auth.uid()
    )
  );

-- Chat messages can be accessed by chatbot owners and anonymously for public chatbots
create policy "Chatbot owners can view messages" on public.chat_messages
  for select using (
    exists (
      select 1 from public.chatbots
      where chatbots.id = chat_messages.chatbot_id
      and chatbots.user_id = auth.uid()
    )
  );

create policy "Public can insert chat messages" on public.chat_messages
  for insert with check (true);

-- Analytics can only be seen by chatbot owners
create policy "Users can view own analytics" on public.analytics
  for select using (
    exists (
      select 1 from public.chatbots
      where chatbots.id = analytics.chatbot_id
      and chatbots.user_id = auth.uid()
    )
  );

create policy "Users can insert analytics" on public.analytics
  for insert with check (
    exists (
      select 1 from public.chatbots
      where chatbots.id = analytics.chatbot_id
      and chatbots.user_id = auth.uid()
    )
  );

create policy "Users can update analytics" on public.analytics
  for update using (
    exists (
      select 1 from public.chatbots
      where chatbots.id = analytics.chatbot_id
      and chatbots.user_id = auth.uid()
    )
  );

-- Create indexes for better performance
create index idx_chatbots_user_id on public.chatbots(user_id);
create index idx_chatbot_data_chatbot_id on public.chatbot_data(chatbot_id);
create index idx_chat_messages_chatbot_id on public.chat_messages(chatbot_id);
create index idx_analytics_chatbot_id on public.analytics(chatbot_id);

-- Function to handle user creation
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to create user profile on signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Function to update updated_at timestamp
create or replace function public.update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Add updated_at triggers
create trigger update_users_updated_at before update on public.users
  for each row execute procedure public.update_updated_at_column();

create trigger update_chatbots_updated_at before update on public.chatbots
  for each row execute procedure public.update_updated_at_column();

create trigger update_analytics_updated_at before update on public.analytics
  for each row execute procedure public.update_updated_at_column();