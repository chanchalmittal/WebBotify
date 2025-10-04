import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

function findBestMatch(query: string, documents: any[]): string {
  const queryLower = query.toLowerCase();
  const words = queryLower.split(' ').filter(word => word.length > 2);
  
  let bestMatch = '';
  let bestScore = 0;

  for (const doc of documents) {
    const content = doc.content.toLowerCase();
    const title = doc.title.toLowerCase();
    
    let score = 0;
    
    // Score based on word matches in content
    for (const word of words) {
      const contentMatches = (content.match(new RegExp(word, 'g')) || []).length;
      const titleMatches = (title.match(new RegExp(word, 'g')) || []).length;
      
      score += contentMatches * 1 + titleMatches * 3; // Title matches weighted higher
    }
    
    // Bonus for exact phrase matches
    if (content.includes(queryLower)) {
      score += 10;
    }
    
    if (score > bestScore) {
      bestScore = score;
      bestMatch = doc.content;
    }
  }
  
  return bestMatch;
}

function generateResponse(query: string, context: string): string {
  if (!context) {
    return "I apologize, but I don't have enough information to answer your question. Please try rephrasing your query or ask about something else that might be covered on this website.";
  }

  // Extract relevant sentences from context
  const sentences = context.split(/[.!?]+/).filter(s => s.trim().length > 20);
  const queryWords = query.toLowerCase().split(' ').filter(word => word.length > 2);
  
  let relevantSentences = [];
  
  for (const sentence of sentences) {
    const sentenceLower = sentence.toLowerCase();
    let relevanceScore = 0;
    
    for (const word of queryWords) {
      if (sentenceLower.includes(word)) {
        relevanceScore++;
      }
    }
    
    if (relevanceScore > 0) {
      relevantSentences.push({ sentence, score: relevanceScore });
    }
  }
  
  // Sort by relevance and take top sentences
  relevantSentences.sort((a, b) => b.score - a.score);
  const topSentences = relevantSentences.slice(0, 3).map(item => item.sentence.trim());
  
  if (topSentences.length === 0) {
    return "I found some information on this website, but it doesn't seem directly related to your question. Could you please rephrase your question or try asking about something more specific?";
  }
  
  return topSentences.join('. ') + '.';
}

export async function POST(request: NextRequest) {
  try {
    const { chatbotId, message } = await request.json();

    if (!chatbotId || !message) {
      return NextResponse.json(
        { error: 'Missing chatbotId or message' },
        { status: 400 }
      );
    }

    // Fetch chatbot and its training data
    const { data: chatbot, error: chatbotError } = await supabase
      .from('chatbots')
      .select('*')
      .eq('id', chatbotId)
      .eq('is_trained', true)
      .single();

    if (chatbotError || !chatbot) {
      return NextResponse.json(
        { error: 'Chatbot not found or not trained' },
        { status: 404 }
      );
    }

    // Fetch training data
    const { data: trainingData, error: dataError } = await supabase
      .from('chatbot_data')
      .select('*')
      .eq('chatbot_id', chatbotId);

    if (dataError || !trainingData || trainingData.length === 0) {
      return NextResponse.json({
        response: "I apologize, but I don't have any training data available to answer your question."
      });
    }

    // Find the best matching content
    const bestContext = findBestMatch(message, trainingData);
    
    // Generate response
    const response = generateResponse(message, bestContext);

    // Log the conversation
    await supabase
      .from('chat_messages')
      .insert({
        chatbot_id: chatbotId,
        user_message: message,
        bot_response: response
      });

    // Update analytics
    const today = new Date().toISOString().split('T')[0];
    const { data: analytics } = await supabase
      .from('analytics')
      .select('*')
      .eq('chatbot_id', chatbotId)
      .single();

    if (analytics) {
      await supabase
        .from('analytics')
        .update({
          total_queries: analytics.total_queries + 1,
          queries_today: analytics.queries_today + 1,
          last_query_at: new Date().toISOString()
        })
        .eq('chatbot_id', chatbotId);
    } else {
      await supabase
        .from('analytics')
        .insert({
          chatbot_id: chatbotId,
          total_queries: 1,
          queries_today: 1,
          queries_this_week: 1,
          queries_this_month: 1,
          last_query_at: new Date().toISOString()
        });
    }

    return NextResponse.json({ response });

  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { response: 'Sorry, there was an error processing your message. Please try again.' },
      { status: 500 }
    );
  }
}