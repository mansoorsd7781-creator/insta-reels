# ReelScript AI — Gemini + Supabase Auth & Cloud Saves

## Features
- Gemini AI script generation (Gemini 3.8 Flash with 3.5 Flash-Lite retry fallback, per original project)
- Login, signup and logout with Supabase email/password authentication
- Saved scripts stored in Supabase per signed-in user; RLS keeps users' scripts private
- Responsive UI, dark/light theme, idea cards, copy and regenerate

## Requirements
- Node.js 20+
- Gemini API key
- Supabase project

## Setup
1. Extract ZIP and open this project folder in VS Code.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and fill `GEMINI_API_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`.
4. In Supabase Dashboard, open SQL Editor and run the full `supabase-schema.sql`.
5. In Supabase Authentication → Providers, ensure Email is enabled. If email confirmation is enabled, signup requires confirmation email before login.
6. Run `npm start`, then visit `http://localhost:3000`.

## Supabase keys
Use the project URL and the **anon/public** key from Supabase Project Settings → API. This app uses Row Level Security. Do not put the service-role key in `.env` or browser code.

## Saved scripts
The Saved Scripts section requires a signed-in account. Scripts are stored in `public.saved_scripts` and access is restricted to the authenticated user through RLS. Run the supplied SQL first.

## Important
The ZIP intentionally excludes the uploaded `.env` file. Create your own `.env` from `.env.example`; never share Gemini or other secret keys.
