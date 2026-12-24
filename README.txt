World Travel Guide (PWA)
1. Copy your own imgs/ and vid/ folders in, and the tab logo is already in src/logo.png.
   Keep imgs/cover.jpg and vid/coverrtropical.mp4 and the other photos you already use.
2. Open it from a web server, not by double-clicking: https hosting (GitHub Pages, Vercel, Netlify)
   or locally with   npx serve   /   python -m http.server 8000   then http://localhost:8000/
3. Windows (Chrome/Edge): click the install icon in the address bar or the blue "Install app" button.
   Android (Chrome): menu > Install app, or the blue "Install app" button.

4. Destination photos (Pexels / Unsplash)
   - Open guide.js and find TRAVEL_PHOTO_KEYS near the destination photo section.
   - Add an Unsplash Access Key from https://unsplash.com/developers in guide.js > TRAVEL_PHOTO_KEYS.unsplash. Non-Zimbabwe city galleries now try Unsplash first; Pexels is the fallback.
   - Zimbabwe keeps its existing Pexels-first behaviour. The Victoria Falls slider also includes the new sunset photograph.
   - Ecuador now includes a Galápagos Islands gallery with three verified Unsplash photographs. Argentina now includes Ushuaia; Brazil now includes Foz do Iguaçu / Iguazu Falls.
   - These hand-picked destination photographs load without an API key. To search Unsplash automatically for all the other city entries, add your Unsplash Access Key.
   - Wikimedia Commons category searching is not used because it can return unrelated images. Wikipedia article lead images are only a last-resort fallback.
   - Pexels API keys placed in browser JavaScript are visible to visitors. For a public production site, use a small serverless proxy to keep the Pexels key private.
   - Pexels video page links are videos, not still-image URLs; use the photo search API for the two gallery images.

5. Save ALL Unsplash photos once (recommended, removes the 50-requests-per-hour limit)
   A free Demo key allows only 50 Unsplash requests per hour for the whole website, and there are ~600 city
   photo slots. So the photos are downloaded once into data/photos.js and the site reads them from there.
   - Install Node.js 18+ (nodejs.org), open a terminal in this folder, then run:
       PowerShell:  $env:UNSPLASH_ACCESS_KEY="YOUR_ACCESS_KEY"; node tools/build-photos.mjs
       cmd:         set UNSPLASH_ACCESS_KEY=YOUR_ACCESS_KEY && node tools/build-photos.mjs
   - Use the Access Key, never the Secret Key. It waits automatically when the hourly limit is reached, and
     you can stop it any time (Ctrl+C) and run it again: it continues where it stopped.
   - On a Demo key it takes many hours (~50 searches per hour). In your Unsplash developer dashboard you can
     apply for Production (5000/hour, free), then it finishes in a few minutes.
   - Options: --only=Barbados,Kenya   --refresh   --no-wait   --limit=40
   - Commit/upload data/photos.js together with the rest of the site. Photographer credit is shown on every photo.
   - Hand-picked photos (CURATED_UNSPLASH_PHOTOS in guide.js, COUNTRY_PHOTOS in home.js) always win.
   - The home slider no longer searches Unsplash live (SLIDER_LIVE_UNSPLASH = false in home.js) because one
     continent click used 20-50 requests. Until photos.js is built it uses Wikipedia photos for capitals.

6. Offline photos and background video (v27)
   - offline-photos.js tells sw.js to save every photo the page shows plus its full-screen version, so tapping a
     photo works offline in the website and in the APK. Open a country once while online and it is saved.
   - vid/coverrtropical.mp4 is now 720p (about 6.7 MB instead of 25 MB). It is saved on first play and also plays offline.
   - TravelGuide.apk only opens countrytravelguide.vercel.app (Trusted Web Activity), so deploying the site updates the app.
     No new APK is needed.
   - The Iceland slides (Reykjavik, Jokulsarlon) now use Unsplash photos, so no local files are needed.

7. Greenland (v28)
   - Added as a full guide under North America (data/namerica.js), plus its summary, regions, languages, holidays and borders
     in data/summaries.js, regions.js, languages.js, holidays.js and borders.js, and a Nuuk slider photo in home.js.
   - Canada's borders line now mentions the Hans Island border with Greenland.

8. Android app (World Travel Guide, standalone)
   - The app bundles these same files inside the APK (assets/www). After changing the website files, the APK must be rebuilt.
   - Inside the app the background is an animated picture (vid/coverrtropical.webp) that the real video replaces if it starts.
