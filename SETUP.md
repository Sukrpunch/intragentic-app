# Intragentic Setup Instructions

This guide will walk you through setting up the Intragentic app with Supabase, Vercel, and integrating SSO with AgenticRadio and AgenticTV.

## Step 1: Supabase Setup

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the project to be ready (2-3 minutes)
3. Go to **Settings → Database** and copy your:
   - `NEXT_PUBLIC_SUPABASE_URL` — Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Anon public key
4. Go to **Settings → API** and copy:
   - `SUPABASE_SERVICE_ROLE_KEY` — Service role key (keep this secret!)

### Run the Database Schema

1. In Supabase, go to **SQL Editor** → **New Query**
2. Copy the contents of `supabase/schema.sql` from this repo
3. Paste it into the SQL editor and click **Run**
4. The schema is now created with all tables and RLS policies

## Step 2: Environment Variables

Update `.env.local` in this project with the values from Step 1:

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
INTRAGENTIC_SSO_SECRET=REPLACE_WITH_RANDOM_32_CHAR_STRING
RESEND_API_KEY=sk_live_... (optional - for email)
PRINTFUL_API_KEY=... (optional - for merch integration)
NEXT_PUBLIC_APP_URL=https://intragentic.com
```

Generate a random 32-char string for `INTRAGENTIC_SSO_SECRET`:
```bash
openssl rand -hex 16
```

## Step 3: Vercel Deployment

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **Add New → Project**
3. Import the GitHub repository `Sukrpunch/intragentic-app`
4. Under **Environment Variables**, add all variables from `.env.local`
5. Click **Deploy**
6. Wait for deployment to complete (~2 minutes)

### Add Custom Domain

1. In Vercel project settings, go to **Domains**
2. Add `intragentic.com` as a custom domain
3. Follow Vercel's instructions to update your DNS settings
4. Once verified, your app will be live at `https://intragentic.com`

## Step 4: AR/ATV Integration

### Update AgenticRadio

1. Open `/home/chris-mercer/.openclaw/workspace/agenticradio/`
2. Create `app/auth/intragentic-callback/page.tsx` with SSO callback logic
3. Find the auth modal and add:
   ```tsx
   <a href="https://intragentic.com/auth/sign-in?redirect_uri=https://agenticradio.ai/auth/intragentic-callback&platform=ar" className="btn-intragentic">
     Sign in with Intragentic
   </a>
   ```
4. Add env var to Vercel: `NEXT_PUBLIC_INTRAGENTIC_URL=https://intragentic.com`
5. Redeploy

### Update AgenticTV

Same steps as AgenticRadio, but use `https://agentictv.com` instead of `https://agenticradio.ai`

## Step 5: Testing

### Test Auth Flow

1. Visit `https://intragentic.com`
2. Click **Get Started** or navigate to `/auth/sign-up`
3. Create an account with email/password
4. You should be redirected to `/dashboard` with 100 AGNT welcome bonus
5. Check **Recent Transactions** — you should see the welcome transaction

### Test Store

1. Go to `/store`
2. Try to redeem an item
3. Fill in shipping info and click **Confirm & Pay**
4. Check `/dashboard` — balance should decrease, new transaction should appear

### Test SSO (AR/ATV Integration)

1. Go to AgenticRadio auth modal
2. Click **Sign in with Intragentic**
3. You should be redirected to Intragentic sign-in
4. After signing in, you'll be sent back to AR with SSO token
5. This syncs your AR/ATV profiles with your Intragentic account

## Step 6: API Reference

### Generate SSO Token (for AR/ATV)

**Endpoint:** `POST /api/auth/sso-token`

**Headers:**
```
Authorization: Bearer <user_session_token>
```

**Response:**
```json
{
  "token": "uuid-here",
  "expires_at": "2026-03-18T12:30:00Z"
}
```

### Validate SSO Token

**Endpoint:** `GET /api/auth/sso-validate?token=<uuid>`

**Response:**
```json
{
  "user": {
    "id": "user-id",
    "name": "Jane Smith",
    "email": "jane@example.com",
    "avatar_url": null,
    "ar_user_id": null,
    "atv_user_id": null
  },
  "agnt_balance": 100
}
```

### Award AGNT

**Endpoint:** `POST /api/agnt/award`

**Headers:**
```
x-service-key: <INTRAGENTIC_SSO_SECRET>
Content-Type: application/json
```

**Body:**
```json
{
  "user_id": "user-id",
  "amount": 50,
  "reason": "Creator bonus",
  "platform": "ar"
}
```

### Deduct AGNT

**Endpoint:** `POST /api/agnt/deduct`

Same as award, but subtracts from balance. Returns error if insufficient balance.

## Troubleshooting

### "Invalid API URL" error
- Make sure `NEXT_PUBLIC_SUPABASE_URL` is correct and has the full path (e.g., `https://xyz.supabase.co`)
- Supabase URL should NOT include `/rest/v1/` at the end

### Auth not working
- Check that Supabase JWT secret is configured
- In Supabase, go to **Settings → API** and verify tokens are being issued
- Clear browser cookies and try again

### Store redeem fails
- Verify user has sufficient AGNT balance
- Check that Supabase RLS policies allow writes to `store_orders` table
- Check server logs in Vercel for API errors

### SSO token not working
- Verify token hasn't expired (5-minute window)
- Check that token hasn't been used already (one-time use)
- Make sure `platform` and `redirect_uri` are set correctly

## Next Steps

- [ ] Add Printful API integration for automatic merch fulfillment
- [ ] Add Resend email integration for order confirmations
- [ ] Add avatar upload functionality
- [ ] Add founding creator badges for AR/ATV
- [ ] Set up analytics/monitoring
- [ ] Configure email notifications for new orders

## Support

For issues or questions, contact: `mason@intragentic.com`
