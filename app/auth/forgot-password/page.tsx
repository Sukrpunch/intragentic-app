'use client';

import Link from 'next/link';
import { useState, FormEvent } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const supabase = createClient();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/reset-password`,
      });

      if (error) {
        setError(error.message);
      } else {
        setSubmitted(true);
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
            Intra<span className="text-[#7c3aed]">gentic</span>
          </h1>
          <p className="text-[#9491b4]">Reset your password</p>
        </div>

        <div className="bg-[#0f0f1a] border border-[rgba(124,58,237,0.2)] rounded-2xl p-8">
          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-sm text-[#9491b4] mb-6">
                Enter your email address and we'll send you a link to reset your password.
              </p>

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
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
          ) : (
            <div className="text-center">
              <p className="text-[#7c3aed] font-600 mb-4">✓ Check your email!</p>
              <p className="text-sm text-[#9491b4] mb-6">
                We've sent a password reset link to {email}. Click the link in the email to continue.
              </p>
            </div>
          )}

          <div className="mt-6 text-center">
            <Link href="/auth/sign-in" className="text-sm text-[#7c3aed] hover:opacity-80 font-600">
              Back to sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
