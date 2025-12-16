# Wedding App Setup Guide

## Overview
This is an invitation-based wedding app with admin dashboard for managing guests and RSVPs.

## Features
- ✅ Invitation-only registration system
- ✅ Email/password and Google OAuth authentication
- ✅ Admin dashboard for the couple
- ✅ Guest management and tracking
- ✅ Beautiful UI with shadcn/ui components

## Environment Variables

Create a `.env.local` file with the following variables:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/wedding"

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Better Auth
NEXT_PUBLIC_BETTER_AUTH_URL="http://localhost:3000/api/auth"

# Google OAuth (Get from Google Cloud Console)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Email (Resend)
RESEND_API_KEY="your-resend-api-key"
EMAIL_FROM="Wedding <noreply@yourdomain.com>"
```

## Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Go to Credentials → Create OAuth 2.0 Client ID
5. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
6. Copy Client ID and Secret to `.env.local`

## Database Setup

1. Make sure PostgreSQL is running
2. Generate and run migrations:
```bash
npm run db:generate  # Already done
npm run db:migrate
```

3. Seed admin users (the couple):
```bash
npm run db:seed
```

This creates two admin accounts:
- alex@example.com / changeme123
- kristine@example.com / changeme123

**⚠️ IMPORTANT: Change these emails and passwords in `src/lib/database/seed.ts` before running!**

## Running the App

```bash
npm run dev
```

Visit http://localhost:3000

## Admin Access

1. Go to http://localhost:3000/login
2. Sign in with one of the admin accounts
3. You'll be redirected to the admin dashboard

## Admin Features

### Dashboard (`/admin`)
- View total invitations sent
- Track registered members
- See pending invitations

### Invitations (`/admin/invitations`)
- Send wedding invitations to guest emails
- Track invitation status (pending/registered/expired)
- View invitation dates

### Members (`/admin/members`)
- View all registered guests
- See registration dates
- Check email verification status

## How It Works

### For Admins (The Couple)
1. Log in to `/admin`
2. Send invitations via the Invitations page
3. Guests receive email with registration link
4. Track who has registered via the Members page

### For Guests
1. Receive invitation email with unique token
2. Click link to go to `/register?token=XXX`
3. Choose registration method:
   - Email/password
   - Google OAuth
4. After registration, can access wedding features

## Next Steps

You might want to add:
- RSVP functionality
- Allergen information form
- Plus-one management
- Event details page
- Photo gallery
- Gift registry links

## Security Notes

- Invitations expire after 30 days
- Each invitation can only be used once
- Admin role required for sending invitations
- All admin pages protected by authentication
