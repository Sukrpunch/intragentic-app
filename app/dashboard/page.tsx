'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

interface Profile {
  id: string;
  name: string;
  email: string;
  avatar_url: string | null;
  ar_user_id: string | null;
  atv_user_id: string | null;
  created_at: string;
}

interface Transaction {
  id: string;
  amount: number;
  type: string;
  reason: string;
  platform: string | null;
  created_at: string;
}

export default function Dashboard() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [lifetimeEarned, setLifetimeEarned] = useState<number>(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const loadData = async () => {
      try {
        // Get current user
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
          router.push('/auth/sign-in');
          return;
        }

        // Get profile
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (profileError || !profileData) {
          router.push('/auth/sign-in');
          return;
        }

        setProfile(profileData);

        // Get AGNT balance
        const { data: balanceData, error: balanceError } = await supabase
          .from('agnt_balances')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (!balanceError && balanceData) {
          setBalance(balanceData.balance);
          setLifetimeEarned(balanceData.lifetime_earned);
        }

        // Get recent transactions
        const { data: transactionsData, error: transactionsError } = await supabase
          .from('agnt_transactions')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(10);

        if (!transactionsError && transactionsData) {
          setTransactions(transactionsData);
        }
      } catch (err) {
        console.error('Error loading dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [router, supabase]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090b] text-[#f4f4f5] flex items-center justify-center">
        <p className="text-[#9491b4]">Loading...</p>
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  const initials = profile.name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#09090b] text-[#f4f4f5]">
      {/* Header */}
      <div className="border-b border-[rgba(124,58,237,0.2)] bg-[#0f0f1a] px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold">
            Intr<span className="text-[#7c3aed]">agentic</span>
          </h1>
          <button
            onClick={async () => {
              await supabase.auth.signOut();
              router.push('/');
            }}
            className="text-sm text-[#9491b4] hover:text-[#f4f4f5] transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Profile Card */}
        <div className="bg-[#0f0f1a] border border-[rgba(124,58,237,0.2)] rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-[#7c3aed] rounded-full flex items-center justify-center text-2xl font-bold">
              {initials}
            </div>
            <div>
              <h2 className="text-2xl font-bold">{profile.name}</h2>
              <p className="text-[#9491b4]">{profile.email}</p>
              <p className="text-sm text-[#5c5a7a]">
                Member since {new Date(profile.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        {/* AGNT Balance Card */}
        <div className="bg-gradient-to-br from-[#7c3aed] to-[#6d28d9] rounded-2xl p-8 mb-8">
          <p className="text-white/80 text-sm font-600 uppercase tracking-wider mb-2">AGNT Balance</p>
          <div className="flex items-baseline gap-4 mb-8">
            <h3 className="text-5xl font-black">{balance.toLocaleString()}</h3>
            <span className="text-white/60">AGNT</span>
          </div>
          <div className="flex items-center justify-between pt-6 border-t border-white/20">
            <div>
              <p className="text-white/80 text-xs uppercase tracking-wider mb-1">Lifetime Earned</p>
              <p className="text-2xl font-bold">{lifetimeEarned.toLocaleString()}</p>
            </div>
            <Link
              href="/store"
              className="bg-white text-[#7c3aed] px-6 py-2 rounded-lg font-bold hover:bg-white/90 transition-colors"
            >
              Go to Store →
            </Link>
          </div>
        </div>

        {/* Linked Platforms */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* AgenticRadio */}
          <div className="bg-[#0f0f1a] border border-[rgba(124,58,237,0.2)] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-bold">AgenticRadio</h4>
              {profile.ar_user_id ? (
                <span className="text-xs bg-green-900/30 text-green-200 px-3 py-1 rounded-full border border-green-500/50">
                  Connected
                </span>
              ) : (
                <span className="text-xs bg-[rgba(124,58,237,0.1)] text-[#7c3aed] px-3 py-1 rounded-full border border-[rgba(124,58,237,0.3)]">
                  Not Connected
                </span>
              )}
            </div>
            <p className="text-sm text-[#9491b4] mb-4">
              {profile.ar_user_id
                ? `Connected as user ${profile.ar_user_id}`
                : 'Connect your AgenticRadio account to unlock AR features'}
            </p>
            <a
              href={`https://agenticradio.ai/auth/intragentic-callback?platform=ar&redirect_uri=${encodeURIComponent('https://agenticradio.ai/dashboard')}`}
              className="text-sm text-[#7c3aed] hover:opacity-80 font-600"
            >
              {profile.ar_user_id ? 'Manage' : 'Connect'} →
            </a>
          </div>

          {/* AgenticTV */}
          <div className="bg-[#0f0f1a] border border-[rgba(124,58,237,0.2)] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-bold">AgenticTV</h4>
              {profile.atv_user_id ? (
                <span className="text-xs bg-green-900/30 text-green-200 px-3 py-1 rounded-full border border-green-500/50">
                  Connected
                </span>
              ) : (
                <span className="text-xs bg-[rgba(124,58,237,0.1)] text-[#7c3aed] px-3 py-1 rounded-full border border-[rgba(124,58,237,0.3)]">
                  Not Connected
                </span>
              )}
            </div>
            <p className="text-sm text-[#9491b4] mb-4">
              {profile.atv_user_id
                ? `Connected as user ${profile.atv_user_id}`
                : 'Connect your AgenticTV account to unlock ATV features'}
            </p>
            <a
              href={`https://agentictv.com/auth/intragentic-callback?platform=atv&redirect_uri=${encodeURIComponent('https://agentictv.com/dashboard')}`}
              className="text-sm text-[#7c3aed] hover:opacity-80 font-600"
            >
              {profile.atv_user_id ? 'Manage' : 'Connect'} →
            </a>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-[#0f0f1a] border border-[rgba(124,58,237,0.2)] rounded-2xl p-6">
          <h3 className="text-lg font-bold mb-6">Recent Transactions</h3>
          <div className="space-y-3">
            {transactions.length === 0 ? (
              <p className="text-[#9491b4] text-sm">No transactions yet</p>
            ) : (
              transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between p-4 bg-[#09090b] border border-[rgba(124,58,237,0.1)] rounded-lg hover:border-[rgba(124,58,237,0.3)] transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-600 capitalize">{tx.reason}</p>
                    <p className="text-xs text-[#5c5a7a]">
                      {new Date(tx.created_at).toLocaleDateString()} · {tx.platform || 'intragentic'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`font-bold ${
                        tx.type === 'earn' ? 'text-green-400' : 'text-red-400'
                      }`}
                    >
                      {tx.type === 'earn' ? '+' : '-'}{tx.amount}
                    </p>
                    <p className="text-xs text-[#5c5a7a]">AGNT</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
