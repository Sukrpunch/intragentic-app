import { createServiceClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('user_id');

    if (!userId) {
      return NextResponse.json(
        { error: 'user_id required' },
        { status: 400 }
      );
    }

    const supabase = await createServiceClient();

    const { data: balance, error } = await supabase
      .from('agnt_balances')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error || !balance) {
      return NextResponse.json(
        { error: 'Balance not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      user_id: balance.user_id,
      balance: balance.balance,
      lifetime_earned: balance.lifetime_earned,
    });
  } catch (err) {
    console.error('Balance error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
