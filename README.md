# Revision Revival

A single static page. Netlify builds it with Node.js and publishes `_site/`.

| To change | Edit |
| --- | --- |
| Page copy, navigation and future-event announcements | `index.html` |
| Completed gatherings and event statistics | `data/events.json` |
| Colours and typography | The variables at the top of `assets/css/site.css` |
| Logo artwork or approved photos | `assets/images/` and the corresponding image reference |
| Event recap | Add `recapUrl` to the event in `data/events.json`. Optionally add `recapThumbnail` with a path such as `assets/images/sydney-recap.webp`. |

Add a completed gathering with its city, venue and date (`YYYY-MM-DD`). Use the same city spelling for repeat gatherings. Add verified figures as numbers and omit unknown fields. For a reported attendance lower bound, use a string such as `"100+"` for `totalAttendees`. Keep listener registrations and attendance separate. Reader participations are summed across gatherings only when every gathering has a reader count.

## Preview and deploy

Use Node.js 20+ and Python 3.

```sh
node scripts/build.mjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory _site
```

Open [the local preview](http://127.0.0.1:8080/). Rebuild after editing. Open a pull request to review the Netlify Deploy Preview. Merge to `main` only after the production release is approved.
