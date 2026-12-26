# Maison Portrait: home, shop and photo booth

The Maison Portrait site, rebuilt as a normal project so it can grow. It has three parts:

- **Home** (`/`): her brand page. Her sign reads from top to bottom: COME IN and BE YOU greet, then the last two lines are the two ways in. **Take three** opens the photo booth, **Keep them** opens the shop.
- **Photo booth** (`/booth`): the online booth. It runs in the visitor's browser. No photo is uploaded anywhere.
- **Shop** (`/shop`): the keychain for an instant print and the archive book for strips. Products, prices, stock and orders live in Shopify, and buyers pay on Shopify's checkout. See [The shop](#the-shop-shopify).

There is no server of our own to pay for.

## Pages

| Address | Page |
|---|---|
| `/` | Home. On the first visit of a session her logo writes itself in, her face drawing turns into place, then the sign and the two doors appear |
| `/booth` | The photo booth (its front page is her booth facade with ENTER) |
| `/shop` | The shop |
| `/shop/keychain`, `/shop/archive-book` | One product. Any product handle from Shopify works here |
| `/birthday`, `/new-year`, `/christmas` | The booth, started on that occasion |
| `/liwa` | Her Liwa booth (see below) |
| `/?event=...` | A private booth for an event (old links keep working) |

The booth's front page has a back arrow to the home page, and after a guest saves her photos the save sheet offers the keychain. A private event link and the Liwa booth stand on their own: no way home, no shop. Any other address shows a "This page is not here" page.

The home page and the shop load first and light; the booth's code (camera, looks, prints) loads only when someone heads to the booth, and the home page fetches it ahead of time while the guest reads.

## Run it

```
npm install
npm run dev      # http://localhost:5173
npm run build    # makes the dist folder for hosting
npm run deploy   # builds and publishes to Cloudflare (needs .env, see below)
```

The camera only works on `localhost` or on an `https://` address. To test on a real phone, put the site online first.

## Hosting (Cloudflare)

The site is hosted on Cloudflare as static files (Workers Static Assets, free plan). The settings are in `wrangler.jsonc`. The booth's domain, maisonportraite.com, is registered at Namecheap, and its nameservers point to Cloudflare. Her older domain, maisonportrait.com (no "e"), is registered at Name.com and still shows the old booth on Netlify. Moving it needs her Name.com login. The domain is switched on in `wrangler.jsonc` (the `routes` lines). There's no database: photos stay on the guest's phone, and the shop's products and orders are kept by Shopify.

Everything runs in its own Cloudflare account, made for Maison Portrait. `npm run deploy` reads the account ID and token from `.env` (copy `.env.example`), and it stops if they are missing. That way it never publishes with a Cloudflare login that another project left on the computer. Keep `.env` private.

The code is in the private GitHub repo `maisonportrait/maisonportrait`. Connect it in Cloudflare (Workers & Pages > Import a repository, build command `npm run build`, deploy command `npx wrangler deploy`), and every push to `main` goes live by itself. `.node-version` makes Cloudflare build with Node 22.

`netlify.toml` is left from the first demo and is not used by Cloudflare.

## The shop (Shopify)

Shopify keeps the products, prices, stock, orders and customers. The site shows the products in her design, keeps the bag on the buyer's phone, and when she taps **Checkout** it hands the bag to Shopify's own checkout page, where she pays through Shopify Payments. Shopify works out delivery and sends the order emails. A headless shop must check out on Shopify's page; that is Shopify's rule, and it is also the safest place to take card payments.

**Coming soon (now).** At the owner's request the shop shows the products with no prices and says "Coming soon"; there is no bag button and nothing can be bought. To open it, set `SHOP_OPEN` to `true` in `src/config/shop.ts` and push.

**Preview.** Once open, until Shopify is connected, the shop shows the two products with ink drawings in her style, sample prices (AED 35 and AED 95) and sample colours. A line at the top of every shop page says they are samples, and the bag's button reads "Checkout opens soon".

**To connect it** (once the Shopify account is open):

1. Shopify admin > Sales channels > add **Headless** (free) > Create storefront > Storefront API. Copy the **public** access token. Never use the private token: the site is public.
2. Put the token and the shop's `.myshopify.com` address in `src/config/shop.ts`, then push. Nothing else changes in the code.
3. Give the products the handles the site expects, `keychain` and `archive-book` (Products > the product > Search engine listing > URL handle), and make them available on the Headless channel. Any other product on that channel shows in the shop too, after these two.
4. In Shopify: add her product photos (the drawings step aside as soon as a product has a photo), prices, and options such as colours (a colour can have its own photo; choosing it shows that photo), plus shipping rates, taxes and her policies.
5. Shopify Payments in the UAE needs a trade licence or freelancer permit, an Emirates ID and an AED bank account. Until it is set up, Shopify's checkout cannot take real payments.

The site keeps its own short line under each product's name and the "Holds" detail (`src/shop/catalog.ts`); the name, description, photos, prices and stock come from Shopify. A colour that is sold out shows crossed out, and its button reads "Sold out". When a buyer comes back after paying, her bag empties itself.

## Occasion cards

Occasions switch themselves on. Nobody has to remember to do it.

| Occasion | Runs |
|---|---|
| Christmas | 6 to 25 Dec |
| New Year | 27 Dec to 2 Jan |
| Birthday | always there |
| Liwa | only from its link, `/liwa` (her event, 21 Dec to 2 Jan) |

While an occasion runs, the landing page shows its greeting, the editor opens on the Occasion tab, and that occasion comes first with a "Now" tag. Guests can still pick any other occasion, or Everyday.

In the Stickers, Emoji and Words trays the occasions always come first, in the same order as the Occasion tab: the one running today first, then Christmas, Birthday, New Year, then the everyday groups. A row of buttons above the tray jumps to each group.

### New Year

While New Year runs (27 Dec to 2 Jan) the whole booth is dressed in black and gold: gold lights across the top, real fireworks going off on the right and the left of the booth (rockets that climb and burst into gold sparks, drawn live in `src/ui/fireworks.ts`) and a gold ENTER button (`src/ui/NewYear.tsx`). For people whose phone asks for less motion, the fireworks stand still. Her Liwa sign stays on the booth until 2 January.

Three styles, each as a one-photo card (1080×1920, the size of a story) and as a strip paper: **Black & Gold**, **Pearl & Gold** and **Rose Gold**. Each has HAPPY NEW YEAR, the Arabic greeting, gold fireworks on the right and the left of the photos, gold light along the edges and a big shiny year. The year changes by itself. They are drawn in code in `src/engine/party.ts` and `src/engine/cards.ts`, so there are no picture files.

Eighteen full-colour New Year stickers (the year in gold and rose gold, Happy New Year, fireworks, a sparkler, a midnight clock, a disco ball and more, with the balloon stickers last in the tray), and eight New Year looks: Gold Sparkle (the booth starts on it), Gold Hour, Gold Confetti, Pearl Glow, Glam B&W, Rose Glow, Disco Lights and Pink Confetti. The sparkles, the confetti and the disco lights move in the live camera and are frozen into the photo.

### Birthday cards

The Birthday occasion opens on two cards before its strip papers. A card holds one photo; when the guest took more than one, a row of small pictures under the papers picks which one.

- **Starlight:** her striped frame with the drape and gold stars (`public/papers/birthday-frame.jpg`). "Happy Birthday" sits at the top in the script font and her logo at the bottom. The photo shows through the torn window, cut by `public/papers/birthday-frame-window.png`. Size 1080×1920, the same as an Instagram story.
- **Ace of hearts:** a playing card with the photo inside a lace heart and "Lucky to Have You" in the script font. Size 1200×1680.

Both are drawn in `src/engine/cards.ts`. The script font is Waiting for the Sunrise (Google Fonts, SIL Open Font Licence), the closest free match to her logo lettering. To use her own font, add its file and change `SCRIPT` in that file. Cards have their own words, so the caption and date are not printed on them.

### Flash

The flash button on the camera screen turns the whole phone screen warm white for about two thirds of a second while the photo is taken, the way Snapchat does for selfies. With the back camera, on phones that allow it (mostly Android), the real torch is used instead. A web page cannot raise the phone's brightness setting, so the light is as bright as the guest's brightness is set.

### The dressed booth (Christmas)

An occasion with a `scene` dresses the whole booth while it runs. Only Christmas has one so far:

- **Landing page:** her booth as a lit boutique on a snowy night. A starry pine-green sky, baubles swaying from the top of the screen, a pine forest on the horizon and snowy ground with warm light spilling from the door. On the booth: snow on the roof, the lamps and the step, a garland with twinkling lights and a red bow, fairy lights down both sides, a decorated tree either side of the door with gifts at its foot, a wreath around her gold star, and a Santa hat on her face drawing. Tapping anywhere shakes loose a puff of gold sparkles, and warm light floods out when the curtains open.
- **Camera permission and "creating your portraits":** the same night sky, snow and decorations.
- **Camera screen:** a Christmas row of looks comes first, with Snowfall, Snow Day and Candlelight. Snow falls live on the guest's face and is frozen into the photo. The booth starts on Snowfall, which is her B&W with snow.
- **Card:** the booth starts on the Christmas card. One tap on Everyday goes back to her normal print.

A private event link (`?event=`) is never dressed for the season. To turn the scene off, delete `scene` and `look` from the Christmas block in `src/config/occasions.ts`. The decorations are in `src/ui/Festive.tsx`.

### Liwa (her event at Mezair'ah Fort)

A booth of its own for Maison Portrait in Liwa, opened from `maisonportraite.com/liwa`. Put that link in the QR code at the stand. The everyday booth has none of its looks, papers or stickers. While the event runs, the main site advertises it with her poster (see [Her event on the site](#her-event-on-the-site)).

- **Landing page:** her poster (`public/papers/liwa-poster.jpg`) fills the phone, with the stars twinkling, the big gold star breathing and the lamp inside the booth glowing. ENTER (or a tap on the booth's doorway) walks the guest into the booth.
- **Camera permission and "creating your portraits":** the green night sky with gold stars over pink and lavender dunes. The permission page ends on her diamond border; on "creating your portraits" the booth wears the arched wood sign from the poster.
- **Camera screen:** a Liwa row of looks comes first: Desert Gold (the booth starts on it), Rose Dune and Desert Night. No Christmas looks on this link.
- **Card "In Liwa":** her poster with the guest's photo big on a cream instant print, and "Liwa, 25 December" written on it in the script font (the day the photo was taken). At the owner's request the print covers her event text (at PROJECT*2, the dates, the fort and the hours); "Maison Portrait", "IN LIWA" and "A little desert memory." stay readable. Size 1080×1920.
- **Strip papers:** Desert night, Pink sand and Booth print, each with "A little desert memory", "MEZAIR'AH FORT · LIWA" and her diamond border along the bottom.
- **Stickers, Emoji and Words:** a Liwa group comes first: desert star, palm, dates, fort, dunes; palm, horse and moon emoji; Liwa words in English and Arabic.

After the event the link keeps working. To take it down, delete the Liwa block in `src/config/occasions.ts`. The Liwa screens are in `src/ui/Liwa.tsx`.

Links the owner can use:

```
https://maisonportraite.com/liwa                      her Liwa booth (for the QR code at the stand)
https://maisonportraite.com/birthday                  start on the Birthday cards whatever the date
https://maisonportraite.com/booth?date=2027-12-02     see what the booth will look like on that day
https://maisonportraite.com/?event=Sara%20%26%20Tom&sub=12%20June%202027    private booth for an event
https://maisonportraite.com/shop/keychain             straight to the keychain (for an Instagram story)
```

Occasion ids: `christmas`, `birthday`, `new-year`, `liwa`. Any id works as `/id` or as `/booth?occasion=id`. An old `?occasion=` link with an id that no longer exists simply opens the normal booth.

### Her event on the site

While her Liwa event runs (21 December to 2 January), every visitor sees her poster:

- **Home page:** once per visit, after the intro, her poster rises over the page like a story, coming out top first like a print from the booth. Under it are the days and hours, **Get directions** (Google Maps to Mezair'ah Fort, from where the guest is) and **Liwa booth** (`/liwa`). The close button, the phone's back button and Escape all close it, and the guest stays on the site. A dark green card under the two doors opens it again.
- **Shop pages:** a line at the top, "Now in Liwa, until 2 January", opens the poster.
- **Booth front:** the same line is painted on the booth's sign board; a tap opens the poster.
- **Last day:** the words change to "Last day today" and "Last day in Liwa today".
- **After 2 January:** all of it disappears by itself. Private event links and `/liwa` never show it.

Everything about it is in `src/config/promo.ts`: name, place, dates, hours, poster and map link. For her next event, change those lines and add the poster to `public/papers` (about 900 px wide, plus a 320 px copy). To take it down early, set `PROMO` to `null`. To see it as on another day: `/?date=2027-01-02` (last day) or `/?date=2027-01-03` (after the event).

## Add things without touching the engine

| To add | Edit | What to do |
|---|---|---|
| An occasion | `src/config/occasions.ts` | Copy one block: dates, greeting, papers, stickers, words, emoji |
| A photo look | `src/config/looks.ts` | Copy a line and change the numbers. The booth offers Classics (B&W, Color, Sepia), Popular (Clarendon, Gingham, Lark and seven more classic Instagram filters, with the values of the open-source project [CSSgram](https://github.com/una/CSSgram), MIT licence) and City (Paris, Abu Dhabi and ten more, our own settings in the style of the Instagram city filters), plus Christmas in season and Liwa on the Liwa link. Keep `public/third-party-licenses.txt` online while the Popular filters are used |
| A print layout | `src/config/layouts.ts` | Add a line with the photo count and sizes |
| An everyday paper | `src/config/frames.ts` | Add a line with the colours. For a picture paper (Guépard, Zèbre and the others), put the picture in `public/papers`, a small copy in `public/papers/thumbs`, and add a line to `PICTURE_PAPERS` with `image` |
| A sticker | `src/config/stickers.ts` | Add the SVG, or a picture in `public/brand` |
| A GIF template | `src/engine/motion.ts` | Add it to `TEMPLATES` and to `plan` |

## Look-over pages

These pages show everything at once, to check a change before it goes live. They are not linked from the site.

```
/?sheet=occasions                 every occasion card on every paper
/?sheet=occasions&only=birthday&layout=instant
/?sheet=occasions&only=liwa       the Liwa card and papers
/?sheet=papers                    the everyday papers
/?sheet=stickers                  every sticker
/?sheet=motion                    three frames of every GIF template
```

## Where things are

- `src/App.tsx` picks the page from the address; `src/router.tsx` changes pages in place, with a soft cross-fade where the phone supports it.
- `src/site` holds the home page, the top bar with the bag, the footer, the "not here" page and her event poster (`EventPoster.tsx`). `src/site.css` styles them and the shop, phone first.
- `src/shop` holds the shop: the pages, the bag, the drawings of the products (`Art.tsx`), the preview catalog (`catalog.ts`) and the Shopify connection (`shopify.ts`). The connection settings are in `src/config/shop.ts`.
- `src/BoothApp.tsx` runs the photo booth, screen by screen.
- `src/engine/filter.ts` draws every look with one WebGL shader. The live camera preview and the saved photo use the same code.
- `src/engine/compose.ts` builds the print and the Instagram story picture.
- `src/engine/ornaments.ts` draws the occasion decorations (lanterns, bunting, flowers, garlands, fireworks, balloons).
- `src/engine/motion.ts` makes the GIFs and the videos.
- `src/ui/Festive.tsx` draws the seasonal decorations for the dressed booth (snow, garland, wreath, gifts, Santa hat).
- `src/ui/Liwa.tsx` draws the Liwa landing page (her poster) and the dunes.
- `src/screens` holds the screens: landing, camera permission, booth, developing, studio, save sheet.
- `src/engine/cards.ts` draws the two Birthday cards and the Liwa card.
- `public/brand` holds her logo and drawings, taken from the live site. Replace them with the original files when she sends them. The `.webp` copies are lighter versions for the screen; the saved prints use the full-size PNGs.
- `public/papers` holds the picture papers, the Starlight frame and her Liwa poster. Zèbre is drawn by us. The others come from pictures the owner sent; make sure she has the right to print them before selling prints.

## Before it goes live

- Ask the owner to read every Arabic greeting and word in `src/config/occasions.ts`. They were written with care, but she is the native speaker and it is her name on the card.
- Test on a real iPhone and a real Android phone, including from the Instagram link.
- Shop: her product photos, real prices and colours, the size of print the keychain holds, how many strips the archive book holds, delivery (UAE only? cost? pickup at events?) and her return policy, all entered in Shopify. Then place one test order with Shopify's test mode before opening the shop.
