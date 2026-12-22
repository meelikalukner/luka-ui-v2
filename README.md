# luka-ui-v2 • Angel

The pink-and-green Angel site is the active local project.

## Docker

Run `docker compose up --build` and open http://127.0.0.1:3113/. Stop with `docker compose down`. Set PREVIEW_PORT to use another host port. Compose mounts elements/music read-only. Recreate the container after changing the media list. Rebuild the image for source or preset changes.

The UI repository and image exclude the separate backend checkout, environment files, generated previews and local music. A fresh clone without media offers Spotify and YouTube links. To restore local playback, put the original files in elements/music. The local guestbook uses browser storage.

For a hosted container, use your real HTTPS media location and the following commands. The hosted option enables the configured API. Pass LUKA_API_BASE or GA_MEASUREMENT_ID as additional environment variables if needed. These are public browser settings.

~~~sh
docker build -t luka-ui-v2 .
docker run --rm -p 127.0.0.1:3113:3112 -e MEDIA_BASE_URL=https://media.example.com luka-ui-v2 node angel/serve.mjs --container --site
~~~

The standalone static build remains available for Netlify or Cloudflare Pages.

## Local Node preview

Run `npm start` with Node 22 or newer and open http://127.0.0.1:3112/. Use http://127.0.0.1:3112/#home for the homepage without the intro. The server binds to this computer only. To change the port, set PORT before starting.

For a server-free preview, open angel/index.html for the intro or angel/home.html for the pink homepage in a browser. Keep the project folders together for audio, video, and the original site credit. Spotify and YouTube require a connection.

Edit angel/home.css, angel/home.js, angel/transition.js and the fragments in angel/templates/. Run `npm run build` to refresh the generated angel/preview.html, or `npm run dev` for watched local development. No installation step is required.

The guestbook stores entries in the current browser. Opening Presets loads the same live Stripe donation button as the old site. Payments are real, even from the local preview. The live site and its API remain separate. The Angel preview still uses public/megahurtz.webp and the audio and video in elements/music/.

## Playlist labels

Edit the title on the right of each filename in `angel/track-titles.json`. This changes only the playlist rows. Unlisted files use a cleaned filename. Rebuild the preview or Docker image after editing.

## Vocal presets

Put release-ready `.fst` or `.zip` files directly in `elements/presets/vocals/`. The Vocals list uses the filenames as download links. With `npm run dev`, refresh after the server restarts. With `npm start`, restart manually. Include the folder in the hosted build source. The build copies the downloads to `dist/presets/vocals/`.

## Launch checklist

Keep the existing site and Railway database in place. These steps are separate from local preview. Nothing in the UI build deploys files or writes to the database.

### Domain and media

1. Register the new domain with Squarespace Domains. Add it to Cloudflare, check any existing DNS and email records, then use Cloudflare’s assigned nameservers at the registrar. Follow the DNSSEC instructions shown during the change. Leave the old domain alone.
2. Create an R2 Standard bucket exclusively for public media. Connect media.example.com as its custom domain, replacing example.com throughout this guide. Keep r2.dev disabled. Upload only the files in elements/music listed in angel/catalog.json, at the bucket root with matching filenames. The WAV masters will be downloadable by anyone. Use compressed listening copies before building if you prefer to keep the masters private.
3. Set the object content types to audio/wav, audio/mpeg or video/mp4. Add R2 CORS rules for the final site and any preview you use. Example:

~~~json
[{
  "AllowedOrigins": ["https://example.com", "https://www.example.com"],
  "AllowedMethods": ["GET", "HEAD"],
  "AllowedHeaders": ["Range"],
  "ExposeHeaders": ["Accept-Ranges", "Content-Length", "Content-Range"]
}]
~~~

### Railway and the shared guestbook

1. The backend folder is a separate checkout of stivka/luka-api. Back up the existing PostgreSQL database before making changes. Use a staging database for the first test.
2. Review angel/toast-messages.txt, one line per message. From the UI root run `npm run export:toasts` after edits. Review backend/seed-angel.sql and run it against the intended database with a PostgreSQL client. This creates preset_messages_angel if needed and adds missing lines. It never deletes rows. After the first import, remove unwanted entries in the Angel table separately. Do not import Angel messages into preset_messages.
3. Review and commit the backend changes, including new files, in that separate repository. Configure ANGEL_ORIGINS on the API service as comma-separated HTTPS origins with no paths or trailing slashes, e.g. https://example.com,https://www.example.com. Include a stable preview origin if needed. Keep the existing database connection. Deploy the changed API through its Railway project. The old origins stay allowed.
4. The old site uses /api/stream and preset_messages. The new site gets a list from preset_messages_angel at /api/stream/angel on connection and reconnect. Each visitor sees shuffled messages. Reload for database edits. The text file supplies local and offline fallback messages. A connected empty list silences toasts. Guestbook and visitor updates are shared. Each stream connection increments the existing visitor counter.
5. The hosted UI defaults to https://luka-api-production.up.railway.app/api. LUKA_API_BASE overrides this at build time, including the /api suffix. Check GET /guestbook?page=0&limit=5 and pagination. Test POST /guestbook on staging only. Local preview keeps its own browser-only entries.

### Build and publish

1. Use Node 22 or newer. Run `npm run build` locally after any music change to refresh angel/catalog.json. Upload the matching files to R2.
2. In PowerShell, set `$env:MEDIA_BASE_URL = 'https://media.example.com'` with your actual hostname, then run `npm run build:site`. The output is dist. Use a fresh output folder for each release to avoid publishing retired preset files.
3. Create a separate Cloudflare Pages project and upload **only dist** using Direct Upload. Keep backend, database scripts, working folders and originals private. Add the custom domain through Pages and choose whether to serve www too.
4. Check the intro, song playback, seeking, videos, preset downloads, guestbook, and toasts on the final domain. Confirm the old site still works. Verify the donation button without submitting payment.

### Analytics

Set `GA_MEASUREMENT_ID` in the new site's build environment, or replace the empty measurementId fallback in `angel/config.mjs` with your G- ID. The hosted page loads the Google tag only with a configured ID. It sends the standard page view and an open_panel event with the panel name. The custom event excludes guestbook content. The build does not include a consent banner. Review consent settings before enabling analytics, and verify with Tag Assistant.
