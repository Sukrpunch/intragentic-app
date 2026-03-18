import { createServiceClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

interface RedeemRequest {
  product_id: string;
  product_name: string;
  agnt_cost: number;
  shipping_name: string;
  shipping_address: string;
  shipping_city: string;
  shipping_state: string;
  shipping_zip: string;
  shipping_country?: string;
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const token = authHeader.slice(7);
    const supabase = await createServiceClient();

    // Verify user
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    const userId = user.id;
    const body: RedeemRequest = await request.json();

    // Validate required fields
    if (!body.product_id || !body.product_name || !body.agnt_cost || !body.shipping_name || !body.shipping_address || !body.shipping_city || !body.shipping_state || !body.shipping_zip) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get current balance
    const { data: balance, error: balanceError } = await supabase
      .from('agnt_balances')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (balanceError || !balance) {
      return NextResponse.json(
        { error: 'Balance not found' },
        { status: 404 }
      );
    }

    // Check if sufficient balance
    if (balance.balance < body.agnt_cost) {
      return NextResponse.json(
        { error: 'Insufficient balance' },
        { status: 400 }
      );
    }

    // Deduct AGNT
    const newBalance = balance.balance - body.agnt_cost;
    const { error: updateError } = await supabase
      .from('agnt_balances')
      .update({
        balance: newBalance,
        updated_at: new Date(),
      })
      .eq('user_id', userId);

    if (updateError) {
      return NextResponse.json(
        { error: 'Failed to process payment' },
        { status: 500 }
      );
    }

    // Create order record
    const { data: order, error: orderError } = await supabase
      .from('store_orders')
      .insert({
        user_id: userId,
        product_id: body.product_id,
        product_name: body.product_name,
        agnt_cost: body.agnt_cost,
        shipping_name: body.shipping_name,
        shipping_address: body.shipping_address,
        shipping_city: body.shipping_city,
        shipping_state: body.shipping_state,
        shipping_zip: body.shipping_zip,
        shipping_country: body.shipping_country || 'US',
        status: 'pending',
        created_at: new Date(),
      })
      .select()
      .single();

    if (orderError || !order) {
      return NextResponse.json(
        { error: 'Failed to create order' },
        { status: 500 }
      );
    }

    // Create transaction record
    await supabase
      .from('agnt_transactions')
      .insert({
        user_id: userId,
        amount: body.agnt_cost,
        type: 'spend',
        reason: `Store purchase: ${body.product_name}`,
        platform: 'store',
        reference_id: order.id,
        balance_after: newBalance,
        created_at: new Date(),
      });

    // TODO: Create Printful order or send email notification when integrated

    return NextResponse.json({
      success: true,
      order_id: order.id,
      product: body.product_name,
      agnt_cost: body.agnt_cost,
      new_balance: newBalance,
      message: 'Order placed successfully! You will receive a confirmation email shortly.',
    });
  } catch (err) {
    console.error('Redeem error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
