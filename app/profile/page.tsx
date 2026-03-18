'use client';

import { useEffect, useState, FormEvent } from 'react';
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
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
          router.push('/auth/sign-in');
          return;
        }

        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (profileData) {
          setProfile(profileData);
          setName(profileData.name);
        }
      } catch (err) {
        console.error('Error loading profile:', err);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [router, supabase]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!profile) return;

    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ name, updated_at: new Date() })
        .eq('id', profile.id);

      if (!error) {
        setProfile(prev => prev ? { ...prev, name } : null);
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Error saving profile:', err);
    } finally {
      setIsSaving(false);
    }
  };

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
          <Link href="/" className="text-2xl font-bold">
            Intra<span className="text-[#7c3aed]">gentic</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-[#9491b4] hover:text-[#f4f4f5] transition-colors">
              Dashboard
            </Link>
            <button
              onClick={async () => {
                await supabase.auth.signOut();
                router.push('/');
              }}
              className="text-[#9491b4] hover:text-[#f4f4f5] transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-8">Profile Settings</h1>

        {/* Profile Info */}
        <div className="bg-[#0f0f1a] border border-[rgba(124,58,237,0.2)] rounded-2xl p-8 mb-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 bg-[#7c3aed] rounded-full flex items-center justify-center text-2xl font-bold">
              {initials}
            </div>
            <div>
              <p className="text-sm text-[#9491b4]">Email</p>
              <p className="font-bold">{profile.email}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-600 text-[#9491b4] mb-2">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#09090b] border border-[rgba(124,58,237,0.2)] rounded-lg px-4 py-3 text-[#f4f4f5] focus:border-[#7c3aed] focus:outline-none transition-colors"
              />
            </div>

            {success && (
              <div className="bg-green-900/30 border border-green-500/50 rounded-lg p-3 text-green-200 text-sm">
                ✓ Profile updated successfully
              </div>
            )}

            <button
              type="submit"
              disabled={isSaving}
              className="w-full bg-[#7c3aed] text-white font-bold py-3 rounded-lg hover:bg-[#6d28d9] disabled:opacity-50 transition-colors"
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Linked Platforms */}
        <h2 className="text-2xl font-bold mb-4">Connected Platforms</h2>
        <div className="space-y-4">
          {[
            { name: 'AgenticRadio', id: 'ar_user_id', url: 'https://agenticradio.ai' },
            { name: 'AgenticTV', id: 'atv_user_id', url: 'https://agentictv.com' }
          ].map((platform) => (
            <div key={platform.id} className="bg-[#0f0f1a] border border-[rgba(124,58,237,0.2)] rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold mb-2">{platform.name}</h3>
                  {(profile as any)[platform.id] ? (
                    <p className="text-sm text-green-200">✓ Connected</p>
                  ) : (
                    <p className="text-sm text-[#9491b4]">Not connected</p>
                  )}
                </div>
                <a
                  href={platform.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#7c3aed] hover:opacity-80 font-600"
                >
                  Visit →
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
