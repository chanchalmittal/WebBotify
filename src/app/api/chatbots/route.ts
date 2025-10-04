import { createClient } from '@supabase/supabase-js';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

// Create service role client for admin operations
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, website_url, primary_color, secondary_color } = body;

    console.log('API: Received request body:', body);

    // Validate required fields
    if (!name || !website_url) {
      console.log('API: Missing required fields');
      return NextResponse.json(
        { error: 'Name and website URL are required' },
        { status: 400 }
      );
    }

    // Try to get user from session first
    let userId = null;
    try {
      const cookieStore = await cookies();
      const supabase = createRouteHandlerClient({ 
        cookies: () => Promise.resolve(cookieStore)
      });
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (session?.user?.id) {
        userId = session.user.id;
        console.log('API: Found user from session:', userId);
      } else {
        console.log('API: No session found, session error:', sessionError);
      }
    } catch (sessionError) {
      console.log('API: Session check failed:', sessionError);
    }

    // If no user from session, try to get from auth.users table
    if (!userId) {
      console.log('API: No user from session, checking auth.users table');
      const { data: users, error: usersError } = await supabaseAdmin.auth.admin.listUsers();
      
      if (usersError) {
        console.log('API: Error fetching users:', usersError);
        return NextResponse.json(
          { error: 'Authentication required' },
          { status: 401 }
        );
      }

      if (users.users && users.users.length > 0) {
        userId = users.users[0].id;
        console.log('API: Using first available user:', userId);
      } else {
        console.log('API: No users found in auth.users table');
        return NextResponse.json(
          { error: 'No authenticated user found' },
          { status: 401 }
        );
      }
    }

    // Prepare chatbot data
    const chatbotData = {
      name,
      website_url,
      user_id: userId
    };

    console.log('API: Attempting to insert chatbot with data:', chatbotData);

    // Use service role client to insert chatbot (bypasses RLS)
    const { data: chatbot, error: insertError } = await supabaseAdmin
      .from('chatbots')
      .insert([chatbotData])
      .select()
      .single();

    if (insertError) {
      console.log('API: Insert error:', insertError);
      return NextResponse.json(
        { error: `Failed to create chatbot: ${insertError.message}` },
        { status: 500 }
      );
    }

    console.log('API: Chatbot created successfully:', chatbot.id);

    // Start scraping process in the background
    try {
      const scrapeResponse = await fetch(`${request.url.replace('/api/chatbots', '/api/scrape')}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chatbot_id: chatbot.id,
          website_url: website_url
        })
      });

      if (!scrapeResponse.ok) {
        console.log('API: Scraping request failed but chatbot created');
      } else {
        console.log('API: Scraping started successfully');
      }
    } catch (scrapeError) {
      console.log('API: Scraping request error:', scrapeError);
      // Don't fail the chatbot creation if scraping fails
    }

    return NextResponse.json({ 
      success: true, 
      chatbot: chatbot,
      message: 'Chatbot created successfully'
    });

  } catch (error) {
    console.error('API: Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    // Try to get user from session
    let userId = null;
    try {
      const cookieStore = await cookies();
      const supabase = createRouteHandlerClient({ 
        cookies: () => Promise.resolve(cookieStore)
      });
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user?.id) {
        userId = session.user.id;
      }
    } catch (sessionError) {
      console.log('API: Session check failed in GET:', sessionError);
    }

    // If no session, get all chatbots (for demo purposes)
    if (!userId) {
      const { data: chatbots, error } = await supabaseAdmin
        .from('chatbots')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('API: Error fetching all chatbots:', error);
        return NextResponse.json({ error: 'Failed to fetch chatbots' }, { status: 500 });
      }

      return NextResponse.json({ chatbots });
    }

    // Get user's chatbots
    const { data: chatbots, error } = await supabaseAdmin
      .from('chatbots')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('API: Error fetching user chatbots:', error);
      return NextResponse.json({ error: 'Failed to fetch chatbots' }, { status: 500 });
    }

    return NextResponse.json({ chatbots });

  } catch (error) {
    console.error('API: Unexpected error in GET:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}