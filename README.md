# Tally
A to-do app with accounts: create, rename and delete lists; add, edit, tick off and delete items; open count per list.

**Stack:** plain HTML/CSS/JS, Supabase (Auth + Postgres), static hosting on Netlify.

**Security:** Supabase Auth stores only password hashes. Row level security (`schema.sql`) limits every read and write to the owner. The publishable key is designed to be public; `config.js` is still kept out of git.

## Setup and local run
1. Create a project at supabase.com.
2. Run `schema.sql` in the SQL Editor.
3. In the Authentication settings for the Email provider, turn **Confirm email** off.
4. `cp config.example.js config.js` and fill in the project URL and publishable key.
5. `python3 -m http.server 8000`, then open http://localhost:8000

**Test account for the judges**
Email: judge@example.com
Password: Tally-Judge-2026!
It has one list, "Launch day", with two done and two open items.

## Deploy
Drag this folder (including `config.js`) onto https://app.netlify.com/drop, and claim the site so it stays up.

## Known issues
- No password reset.
- Free Supabase projects can pause after a period of inactivity.
- Changes made on another device appear after a refresh.
