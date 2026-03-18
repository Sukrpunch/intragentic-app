import { createServiceClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.json(
        { error: 'Token required' },
        { status: 400 }
      );
    }

    const supabase = await createServiceClient();

    // Find and validate the token
    const { data: ssoToken, error: tokenError } = await supabase
      .from('sso_tokens')
      .select('*')
      .eq('token', token)
      .single();

    if (tokenError || !ssoToken) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    // Check if token is expired
    if (new Date(ssoToken.expires_at) < new Date()) {
      return NextResponse.json(
        { error: 'Token expired' },
        { status: 401 }
      );
    }

    // Check if token is already used
    if (ssoToken.used) {
      return NextResponse.json(
        { error: 'Token already used' },
        { status: 401 }
      );
    }

    // Mark token as used
    await supabase
      .from('sso_tokens')
      .update({ used: true })
      .eq('id', ssoToken.id);

    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', ssoToken.user_id)
      .single();

    if (profileError || !profile) {
      return NextResponse.json(
        { error: 'Profile not found' },
        { status: 404 }
      );
    }

    // Get AGNT balance
    const { data: balance, error: balanceError } = await supabase
      .from('agnt_balances')
      .select('*')
      .eq('user_id', ssoToken.user_id)
      .single();

    if (balanceError) {
      return NextResponse.json(
        { error: 'Balance not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      user: {
        id: profile.id,
        name: profile.name,
        email: profile.email,
        avatar_url: profile.avatar_url,
        ar_user_id: profile.ar_user_id,
        atv_user_id: profile.atv_user_id,
      },
      agnt_balance: balance.balance,
    });
  } catch (err) {
    console.error('SSO validation error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
