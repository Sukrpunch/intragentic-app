import { createServiceClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');

  if (!code) {
    return NextResponse.redirect(new URL('/auth/sign-in', request.url));
  }

  try {
    const supabase = await createServiceClient();
    
    // Exchange the code for a session
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (error || !data.user) {
      return NextResponse.redirect(new URL('/auth/sign-in?error=auth_failed', request.url));
    }

    const userId = data.user.id;
    const email = data.user.email || '';
    const name = data.user.user_metadata?.name || email.split('@')[0];

    // Create profile if it doesn't exist
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', userId)
      .single();

    if (!existingProfile) {
      // Create profile
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: userId,
          name,
          email,
          avatar_url: null,
          created_at: new Date(),
          updated_at: new Date(),
        });

      if (profileError) {
        console.error('Profile creation error:', profileError);
      }

      // Create AGNT balance
      const { error: balanceError } = await supabase
        .from('agnt_balances')
        .insert({
          user_id: userId,
          balance: 100, // Welcome bonus
          lifetime_earned: 100,
          updated_at: new Date(),
        });

      if (balanceError) {
        console.error('Balance creation error:', balanceError);
      }

      // Create welcome bonus transaction
      const { error: transactionError } = await supabase
        .from('agnt_transactions')
        .insert({
          user_id: userId,
          amount: 100,
          type: 'earn',
          reason: 'Welcome bonus',
          platform: 'intragentic',
          balance_after: 100,
          created_at: new Date(),
        });

      if (transactionError) {
        console.error('Transaction creation error:', transactionError);
      }
    }

    // Redirect to dashboard
    return NextResponse.redirect(new URL('/dashboard', request.url));
  } catch (err) {
    console.error('Callback error:', err);
    return NextResponse.redirect(new URL('/auth/sign-in?error=callback_failed', request.url));
  }
}
