import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const supabase = createRouteHandlerClient({ cookies });
    
    // Get the authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // Check auth.users
    const { data: authUsers, error: authUsersError } = await supabase
      .from('auth.users')
      .select('id, email')
      .eq('id', user.id);

    // Check public.users  
    const { data: publicUsers, error: publicUsersError } = await supabase
      .from('users')
      .select('id, email')
      .eq('id', user.id);

    return NextResponse.json({
      currentUser: {
        id: user.id,
        email: user.email,
        metadata: user.user_metadata
      },
      authUsers: { data: authUsers, error: authUsersError },
      publicUsers: { data: publicUsers, error: publicUsersError }
    });
  } catch (error) {
    console.error('Debug error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}