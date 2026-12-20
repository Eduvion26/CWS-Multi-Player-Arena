# CWS Multi Player Arena

Central lobby for a 2–4 player multiplayer mini-game platform. Individual games are maintained in separate repositories and loaded inside the Arena using an iframe.

## Current prototype
- Supabase Realtime Presence for room player lists.
- Temporary room codes and per-session player IDs.
- Color Dash launch flow through an iframe.
- The Color Dash deployment URL is currently configured as `https://cws-color-dash.vercel.app`; update it in `app.js` if the deployed URL differs.

## Deploy on Vercel
Import this repository, use the static framework preset (or Other), leave build command empty, and set output directory to `.`.

## Important prototype limitations
This is an early prototype. Room codes are not authenticated invitations; scores are client-reported and not authoritative. Add server-validated scoring, robust room lifecycle/expiry, reconnect handling, and abuse protections before public competitive use.

The Supabase publishable key is intended for browser use. Never place a service-role or secret key in client-side code.