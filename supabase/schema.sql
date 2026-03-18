-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  avatar_url TEXT,
  ar_user_id UUID,
  atv_user_id UUID,
  is_founding_creator_ar BOOLEAN DEFAULT FALSE,
  founding_creator_number_ar INTEGER,
  is_founding_creator_atv BOOLEAN DEFAULT FALSE,
  founding_creator_number_atv INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create AGNT balances table
CREATE TABLE IF NOT EXISTS agnt_balances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  balance INTEGER DEFAULT 0 NOT NULL CHECK (balance >= 0),
  lifetime_earned INTEGER DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create transactions table
CREATE TABLE IF NOT EXISTS agnt_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('earn', 'spend', 'tip_sent', 'tip_received')),
  reason TEXT NOT NULL,
  platform TEXT CHECK (platform IN ('ar', 'atv', 'store', 'intragentic')),
  reference_id TEXT,
  balance_after INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create SSO tokens table
CREATE TABLE IF NOT EXISTS sso_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  token TEXT UNIQUE NOT NULL,
  platform TEXT,
  redirect_uri TEXT,
  used BOOLEAN DEFAULT FALSE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create store orders table
CREATE TABLE IF NOT EXISTS store_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  agnt_cost INTEGER NOT NULL,
  shipping_name TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  shipping_city TEXT NOT NULL,
  shipping_state TEXT NOT NULL,
  shipping_zip TEXT NOT NULL,
  shipping_country TEXT DEFAULT 'US',
  printful_order_id TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'failed')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE agnt_balances ENABLE ROW LEVEL SECURITY;
ALTER TABLE agnt_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE sso_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_orders ENABLE ROW LEVEL SECURITY;

-- Create policies for profiles
CREATE POLICY "users_own_profile" ON profiles FOR ALL USING (auth.uid() = id);
CREATE POLICY "service_full_access_profiles" ON profiles FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Create policies for AGNT balances
CREATE POLICY "users_own_balance" ON agnt_balances FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "service_full_access_balances" ON agnt_balances FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Create policies for transactions
CREATE POLICY "users_own_transactions" ON agnt_transactions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "service_full_access_transactions" ON agnt_transactions FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Create policies for SSO tokens
CREATE POLICY "service_sso_tokens" ON sso_tokens FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Create policies for store orders
CREATE POLICY "users_own_orders" ON store_orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "service_manage_orders" ON store_orders FOR ALL TO service_role USING (true) WITH CHECK (true);
