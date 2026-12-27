# Revision Revival

The Australian Revision Revival website is a single static page. The build inserts the gathering history and impact figures into the HTML. The published page needs no runtime dependencies, and the navigation and content also work without JavaScript.

## Local preview

Use Node.js 20 or newer and Python 3.

```sh
node scripts/build.mjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory _site
```

Open [the local preview](http://127.0.0.1:8080/). Re-run the build after edits and refresh the browser.

## Editing the site

- Edit `index.html` for page copy and navigation. Leave the impact and past-gatherings comments in place for the build.
- Edit `data/events.json` to record completed gatherings. Each entry needs a city, a date in `YYYY-MM-DD` format, a venue and a confirmed number of individual full-khatmah completions. Use the same city spelling for repeat gatherings.
- Include `address`, `readers`, `registeredListeners` and `operationalVolunteers` when confirmed. Omit any unverified fields. The build derives the overall figures from the gathering records. Completions count recitations, and a reader who completes a khatmah at two gatherings contributes two completions.
- Edit the colour and typography variables at the top of `assets/css/site.css`. The artwork is the supplied Revision Revival image. Add event imagery only once approved for public use.

## Checks before review

```sh
node --check assets/js/site.js
node scripts/build.mjs
git diff --check
```

Open the local preview on a narrow and wide viewport. Use the keyboard to test the skip link and mobile menu, check the links and artwork, and compare the rendered dates and counts with the event records.

## Deployment

Netlify reads `netlify.toml`, runs the build and publishes `_site/`. Open a GitHub pull request from a feature branch targeting `main`. If Deploy Previews are enabled, review the Netlify preview linked from the pull request. Merge to the production branch only after approval.
