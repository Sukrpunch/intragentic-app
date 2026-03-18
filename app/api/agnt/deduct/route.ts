import { createServiceClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    // Check service key
    const serviceKey = request.headers.get('x-service-key');
    if (serviceKey !== process.env.INTRAGENTIC_SSO_SECRET) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { user_id, amount, reason, platform } = await request.json();

    if (!user_id || !amount || !reason) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const supabase = await createServiceClient();

    // Get current balance
    const { data: balance, error: balanceError } = await supabase
      .from('agnt_balances')
      .select('*')
      .eq('user_id', user_id)
      .single();

    if (balanceError || !balance) {
      return NextResponse.json(
        { error: 'Balance not found' },
        { status: 404 }
      );
    }

    // Check if sufficient balance
    if (balance.balance < amount) {
      return NextResponse.json(
        { error: 'Insufficient balance' },
        { status: 400 }
      );
    }

    const newBalance = balance.balance - amount;

    // Update balance
    const { error: updateError } = await supabase
      .from('agnt_balances')
      .update({
        balance: newBalance,
        updated_at: new Date(),
      })
      .eq('user_id', user_id);

    if (updateError) {
      return NextResponse.json(
        { error: 'Failed to update balance' },
        { status: 500 }
      );
    }

    // Create transaction record
    const { error: transactionError } = await supabase
      .from('agnt_transactions')
      .insert({
        user_id,
        amount,
        type: 'spend',
        reason,
        platform: platform || 'intragentic',
        balance_after: newBalance,
        created_at: new Date(),
      });

    if (transactionError) {
      console.error('Transaction creation error:', transactionError);
    }

    return NextResponse.json({
      user_id,
      new_balance: newBalance,
      amount_deducted: amount,
    });
  } catch (err) {
    console.error('Deduct error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
