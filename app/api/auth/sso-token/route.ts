import { createServiceClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServiceClient();
    
    // Get the authorization header
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const token = authHeader.slice(7);
    
    // Verify the token is a valid session token
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    const userId = user.id;
    const ssoToken = uuidv4();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    // Store SSO token
    const { error: insertError } = await supabase
      .from('sso_tokens')
      .insert({
        user_id: userId,
        token: ssoToken,
        expires_at: expiresAt,
        created_at: new Date(),
      });

    if (insertError) {
      return NextResponse.json(
        { error: 'Failed to create SSO token' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      token: ssoToken,
      expires_at: expiresAt,
    });
  } catch (err) {
    console.error('SSO token error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
