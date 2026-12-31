# The De Boas server

A small Cloudflare Worker with a D1 database. It keeps the leaderboards and fetches the weather in Waukee.
The game works without it: no server just means no shared boards and made-up weather.

- `src/handler.js` is the server. `build.mjs` joins it with the game's own golf and race rules into `worker.js`.
- After changing `js/golfcore.js`, `js/races.js` or the handler: `node build.mjs`, then `npx wrangler deploy` from this folder.
  Skip this and golf scores from the new game will be refused.
- Secrets are set in Cloudflare, not here. To replace one: `npx wrangler secret put KEY` (32 characters or more) or `SALT`.
  A new `SALT` means players can no longer remove or improve their old rows.

## How it stops cheating and abuse

- Golf: the game sends the strokes, never a score. The server plays each hole again and counts for itself.
- Races: the server's own clock has to agree, and every gate has to be reachable in the time given.
- Each run is signed, works once and runs out after 45 minutes.
- Only the game's address may post. Requests are limited in size, 60 a minute per network, 20 a minute for posts,
  150 scores a day per network and 6,000 a day in all.
- Names are cut to plain letters and numbers and filtered. Every database call uses bound values.
- No addresses are stored. A salted daily code counts scores per network and is deleted within days.
- Players can take themselves off the boards from the Leaders tab.

None of this can prove a person was at the controls. A determined cheat could still write a program that plays well.
To take a score down: `npx wrangler d1 execute deboas-scores --remote --command "DELETE FROM scores WHERE name = 'NAME'"`.

Weather comes from Open-Meteo, with the National Weather Service as a backup, and is refreshed every 10 minutes at most.
