-- Fix the foreign key constraint issue by updating the chatbots table
-- to reference auth.users directly instead of public.users

-- First, drop the existing foreign key constraint
ALTER TABLE public.chatbots DROP CONSTRAINT IF EXISTS chatbots_user_id_fkey;

-- Add the new foreign key constraint that references auth.users
ALTER TABLE public.chatbots ADD CONSTRAINT chatbots_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Update the RLS policies to work with auth.users directly
DROP POLICY IF EXISTS "Users can view own chatbots" ON public.chatbots;
DROP POLICY IF EXISTS "Users can create chatbots" ON public.chatbots;
DROP POLICY IF EXISTS "Users can update own chatbots" ON public.chatbots;
DROP POLICY IF EXISTS "Users can delete own chatbots" ON public.chatbots;

-- Recreate policies to work with auth.users
CREATE POLICY "Users can view own chatbots" ON public.chatbots
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create chatbots" ON public.chatbots
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own chatbots" ON public.chatbots
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own chatbots" ON public.chatbots
  FOR DELETE USING (auth.uid() = user_id);

-- Update chatbot_data policies
DROP POLICY IF EXISTS "Users can view own chatbot data" ON public.chatbot_data;
DROP POLICY IF EXISTS "Users can insert chatbot data" ON public.chatbot_data;

CREATE POLICY "Users can view own chatbot data" ON public.chatbot_data
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.chatbots
      WHERE chatbots.id = chatbot_data.chatbot_id
      AND chatbots.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert chatbot data" ON public.chatbot_data
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.chatbots
      WHERE chatbots.id = chatbot_data.chatbot_id
      AND chatbots.user_id = auth.uid()
    )
  );

-- Update chat_messages policies
DROP POLICY IF EXISTS "Chatbot owners can view messages" ON public.chat_messages;

CREATE POLICY "Chatbot owners can view messages" ON public.chat_messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.chatbots
      WHERE chatbots.id = chat_messages.chatbot_id
      AND chatbots.user_id = auth.uid()
    )
  );

-- Update analytics policies
DROP POLICY IF EXISTS "Users can view own analytics" ON public.analytics;
DROP POLICY IF EXISTS "Users can insert analytics" ON public.analytics;
DROP POLICY IF EXISTS "Users can update analytics" ON public.analytics;

CREATE POLICY "Users can view own analytics" ON public.analytics
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.chatbots
      WHERE chatbots.id = analytics.chatbot_id
      AND chatbots.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert analytics" ON public.analytics
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.chatbots
      WHERE chatbots.id = analytics.chatbot_id
      AND chatbots.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update analytics" ON public.analytics
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.chatbots
      WHERE chatbots.id = analytics.chatbot_id
      AND chatbots.user_id = auth.uid()
    )
  );