# AR/ATV SSO Integration Guide

This guide walks through integrating Intragentic SSO with AgenticRadio (AR) and AgenticTV (ATV).

## Quick Summary

1. Create `app/auth/intragentic-callback/page.tsx` in both apps
2. Add "Sign in with Intragentic" button to auth modal
3. Add env var: `NEXT_PUBLIC_INTRAGENTIC_URL=https://intragentic.com`
4. Redeploy both apps

## AgenticRadio Integration

### Step 1: Create Callback Page

**File:** `agenticradio/app/auth/intragentic-callback/page.tsx`

```tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function IntragenticCallback() {
  const [error, setError] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');
  
  useEffect(() => {
    const validateToken = async () => {
      if (!token) {
        setError('No token provided');
        return;
      }

      try {
        // Validate token with Intragentic
        const res = await fetch(`${process.env.NEXT_PUBLIC_INTRAGENTIC_URL}/api/auth/sso-validate?token=${token}`);
        const data = await res.json();

        if (!res.ok) {
          setError(data.error || 'Token validation failed');
          return;
        }

        // Create local session in AR
        const supabase = createClient();
        
        // Store the Intragentic user info
        localStorage.setItem('intragentic_user', JSON.stringify({
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          agnt_balance: data.agnt_balance,
        }));

        // Create AR user session or link existing
        // TODO: Implement AR-specific user creation/linking logic here

        // Redirect to dashboard
        router.push('/dashboard');
      } catch (err) {
        setError('An error occurred during SSO');
        console.error(err);
      }
    };

    validateToken();
  }, [token, router]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#09090b]">
        <div className="text-center text-red-400">
          <p className="text-xl font-bold mb-2">Authentication Error</p>
          <p className="text-sm text-[#9491b4]">{error}</p>
          <a href="/auth/sign-in" className="text-[#7c3aed] hover:opacity-80 mt-4 inline-block">
            Back to Sign In →
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#09090b]">
      <div className="text-center">
        <p className="text-[#9491b4]">Completing sign-in...</p>
      </div>
    </div>
  );
}
```

### Step 2: Add Sign-in Button to Auth Modal

Find your existing auth modal/form component and add:

```tsx
// Near your existing email/password form
<div className="relative my-6">
  <div className="absolute inset-0 flex items-center">
    <div className="w-full border-t border-[rgba(124,58,237,0.2)]"></div>
  </div>
  <div className="relative flex justify-center text-sm">
    <span className="px-2 bg-[#0f0f1a] text-[#9491b4]">Or continue with</span>
  </div>
</div>

<a
  href={`${process.env.NEXT_PUBLIC_INTRAGENTIC_URL}/auth/sign-in?redirect_uri=${encodeURIComponent('https://agenticradio.ai/auth/intragentic-callback')}&platform=ar`}
  className="w-full bg-[#7c3aed] text-white font-bold py-3 rounded-lg hover:bg-[#6d28d9] transition-colors text-center block"
>
  Sign in with Intragentic →
</a>
```

### Step 3: Update Environment Variables

Add to Vercel (AgenticRadio project):

```
NEXT_PUBLIC_INTRAGENTIC_URL=https://intragentic.com
```

### Step 4: Redeploy

Push changes and redeploy in Vercel.

---

## AgenticTV Integration

**Same exact steps as AgenticRadio, but use:**

```
https://agentictv.com
```

Instead of:

```
https://agenticradio.ai
```

In all URLs.

---

## SSO Flow Diagram

```
1. User clicks "Sign in with Intragentic"
   ↓
2. Redirected to https://intragentic.com/auth/sign-in?redirect_uri=https://agenticradio.ai/auth/intragentic-callback&platform=ar
   ↓
3. User signs in or creates Intragentic account
   ↓
4. Intragentic generates SSO token (5-min validity)
   ↓
5. Redirects back to https://agenticradio.ai/auth/intragentic-callback?token=<uuid>
   ↓
6. Callback page validates token with Intragentic API
   ↓
7. Token validation returns: user profile + AGNT balance
   ↓
8. AR creates local session and stores Intragentic user info
   ↓
9. Redirects to /dashboard
```

## What Happens Behind the Scenes

When the callback page validates the token:

**Request:**
```
GET https://intragentic.com/api/auth/sso-validate?token=<uuid>
```

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "name": "Jane Smith",
    "email": "jane@example.com",
    "avatar_url": null,
    "ar_user_id": null,
    "atv_user_id": null
  },
  "agnt_balance": 100
}
```

The token is **one-time-use** and expires after **5 minutes**.

## Linking Profiles

After the AR user creates/logs in locally, they can link their AR account to Intragentic:

```tsx
// In AR dashboard settings
const linkIntragentic = async (intragentic_user_id: string) => {
  // Update Intragentic profile with AR user_id
  const res = await fetch('https://intragentic.com/api/user/link-platform', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${intragentic_token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      platform: 'ar',
      platform_user_id: ar_user_id,
    }),
  });
};
```

(This endpoint would need to be created in Intragentic if full linking is desired)

## Testing

1. **Sign Up:**
   - Visit https://agenticradio.ai/auth
   - Click "Sign in with Intragentic"
   - Create new Intragentic account
   - You should be logged into AR

2. **Sign In:**
   - Visit https://agenticradio.ai/auth
   - Click "Sign in with Intragentic"
   - Sign in with existing Intragentic account
   - You should be logged into AR

3. **Check Balance:**
   - Verify `agnt_balance` is stored in localStorage
   - Display in AR dashboard (optional feature)

## FAQ

**Q: What if SSO token expires?**
A: User will see "Token expired" error. They should try signing in again.

**Q: Can one Intragentic account link to multiple AR accounts?**
A: Currently no — each Intragentic user can have one `ar_user_id`. To allow multiple, the schema would need to change to a junction table.

**Q: How do I revoke SSO access?**
A: Tokens are one-time-use and expire after 5 minutes. No revocation needed.

**Q: What if user signs up on AR first, then Intragentic?**
A: They're separate accounts initially. After SSO linking (via callback), the AR account is tied to Intragentic for AGNT balance purposes.

## Support

- Intragentic API docs: `https://intragentic.com/SETUP.md`
- SSO validation: `GET /api/auth/sso-validate?token=<uuid>`
- Email: mason@intragentic.com
