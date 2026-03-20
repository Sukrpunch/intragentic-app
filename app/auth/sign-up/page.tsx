'use client';

import Link from 'next/link';
import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function SignUp() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
          },
        },
      });

      if (error) {
        setError(error.message);
      } else {
        router.push('/auth/callback');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-[#f4f4f5] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">
            Intr<span className="text-[#7c3aed]">agentic</span>
          </h1>
          <p className="text-[#9491b4]">Create your account</p>
        </div>

        <div className="bg-[#0f0f1a] border border-[rgba(124,58,237,0.2)] rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-600 text-[#9491b4] mb-2">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Smith"
                required
                className="w-full bg-[#09090b] border border-[rgba(124,58,237,0.2)] rounded-lg px-4 py-3 text-[#f4f4f5] focus:border-[#7c3aed] focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-600 text-[#9491b4] mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full bg-[#09090b] border border-[rgba(124,58,237,0.2)] rounded-lg px-4 py-3 text-[#f4f4f5] focus:border-[#7c3aed] focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-600 text-[#9491b4] mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full bg-[#09090b] border border-[rgba(124,58,237,0.2)] rounded-lg px-4 py-3 text-[#f4f4f5] focus:border-[#7c3aed] focus:outline-none transition-colors"
              />
            </div>

            {error && (
              <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-3 text-red-200 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#7c3aed] text-white font-bold py-3 rounded-lg hover:bg-[#6d28d9] disabled:opacity-50 transition-colors"
            >
              {loading ? 'Creating account...' : 'Sign Up'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-[#9491b4]">
              Already have an account?{' '}
              <Link href="/auth/sign-in" className="text-[#7c3aed] hover:opacity-80 font-600">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
