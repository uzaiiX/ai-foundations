# Location share

A small site for asking one person to share their current location. They only share it if they open the link, tap **Share my location**, and tap **Allow** in the browser. The share is one time. It does not keep tracking them.

## Deploy on Vercel

This folder is its own Next.js app. From the repo root, the Vercel project root must be `location-share`.

1. Push the repo to GitHub.
2. In Vercel, import the repo and set **Root Directory** to `location-share`.
3. Deploy.
4. Open **Storage**, create an **Upstash Redis** database, and connect it to this project. Vercel adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` (or the `UPSTASH_REDIS_REST_*` pair).
5. Redeploy so those variables are available.

Without Redis, the site still runs, but a location saved on Vercel will not show up on your watch page. Locally, one dev server can remember the latest share without Redis.

You can also deploy from this folder:

```bash
npx vercel
```

## Use it

1. Open the deployed site.
2. Create a link.
3. Send the **Link to send** (`/s/...`) to the other person.
4. Keep the home page open, or open the private `/watch/...` link yourself.
5. When they tap Allow, latitude, longitude, accuracy, and a map appear here.

The private watch link can see the location. Do not send that one. Shared locations are deleted after 24 hours.
