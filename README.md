# de-boas-website

De Boas, a Brazilian steakhouse you can walk around in. Live at https://deboas.bosatek.com

After changing anything in `js/` or `css/`, run `node stamp.mjs` before pushing, so browsers pick up the new files right away.

The leaderboards and the live Waukee weather come from a small free Cloudflare server. Its code and notes are in `server/`. If `js/golfcore.js` or `js/races.js` changes, the server has to be updated as well.
