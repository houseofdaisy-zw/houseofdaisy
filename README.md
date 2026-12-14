# House of Daisy PWA (Phase 1 scaffold)
1. Edit config.js (Supabase URL + anon key, website URL, social links).
2. Adapt column names in app.js and supabase-policies.sql to your existing schema.
3. Test: `python -m http.server 8080` then open localhost (service worker works on localhost).
4. Deploy folder to Netlify / Cloudflare Pages / GitHub Pages (HTTPS automatic).
5. Android Chrome: menu -> Install app. iPhone Safari: Share -> Add to Home Screen.
Phase 2: Daisy AI Edge Function (daisy-ai), rewards, notifications. Phase 3: Business Hub tools, PDF export, saved projects.
Never put the Supabase service key or AI keys in these files.

Quick start: python -m http.server 8080 inside this folder, then open http://localhost:8080
