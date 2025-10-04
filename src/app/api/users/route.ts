import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const supabase = createRouteHandlerClient({ cookies });
    
    // Get the authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    console.log('API: Got user from auth:', user?.id, user?.email);
    
    if (authError || !user) {
      console.error('API: Auth error:', authError);
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user already exists in public.users
    const { data: existingUser, error: checkError } = await supabase
      .from('users')
      .select('id')
      .eq('id', user.id)
      .single();

    console.log('API: Existing user check:', existingUser, checkError?.code);

    if (checkError && checkError.code !== 'PGRST116') {
      console.error('API: Database check error:', checkError);
      return NextResponse.json({ error: 'Database error: ' + checkError.message }, { status: 500 });
    }

    // If user doesn't exist, create them
    if (!existingUser) {
      console.log('API: Creating new user profile for:', user.id);
      const { error: createError } = await supabase
        .from('users')
        .insert({
          id: user.id,
          email: user.email || '',
          full_name: user.user_metadata?.full_name || '',
          avatar_url: user.user_metadata?.avatar_url || ''
        });

      if (createError) {
        console.error('API: User creation error:', createError);
        return NextResponse.json({ error: 'Failed to create user profile: ' + createError.message }, { status: 500 });
      }
      
      console.log('API: User profile created successfully');
      return NextResponse.json({ success: true, created: true });
    } else {
      console.log('API: User profile already exists');
      return NextResponse.json({ success: true, created: false });
    }
  } catch (error) {
    console.error('API: Unexpected error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}