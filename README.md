# Health Hub

Real-time heart rate dashboard — Next.js + Firebase.

## Stack

- Next.js 16 (App Router) · React 19 · Tailwind CSS v4
- Firebase Auth (email/password + Google)
- Firestore (data storage + realtime listener)
- Firebase Admin SDK (server-side token verification)

## Setup

```bash
npm install
cp .env.example .env.local
# fill in .env.local with your Firebase credentials
npm run dev
```

## Send heart rate data (ESP32 / device)

`POST /api/heartrate` — JSON body accepted in either format:

```json
{ "bpm": 75 }
```
```json
{ "heart_rate": 75 }
```

Auth: `Authorization: Bearer <firebase-id-token>`

Get your token from **Account → Copy**. Expires every 1 hour — tap **Refresh** to renew.

### Quick test (curl)

```bash
curl -X POST https://your-domain.com/api/heartrate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"bpm": 75}'
```

## Deploy (Vercel)

```bash
npx vercel
```

Add all variables from `.env.example` in Vercel → Settings → Environment Variables.
