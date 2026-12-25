# Maison Portrait photo booth

The Maison Portrait online photo booth, rebuilt as a normal project so it can grow.
Everything runs in the visitor's browser. No photo is uploaded anywhere and there is no server to pay for.

## Run it

```
npm install
npm run dev      # http://localhost:5173
npm run build    # makes the dist folder for hosting
npm run deploy   # builds and publishes to Cloudflare (needs .env, see below)
```

The camera only works on `localhost` or on an `https://` address. To test on a real phone, put the site online first.

## Hosting (Cloudflare)

The site is hosted on Cloudflare as static files (Workers Static Assets, free plan). The settings are in `wrangler.jsonc`. The booth's domain, maisonportraite.com, is registered at Namecheap, and its nameservers point to Cloudflare. Her older domain, maisonportrait.com (no "e"), is registered at Name.com and still shows the old booth on Netlify. Moving it needs her Name.com login. Until the domain is switched on in `wrangler.jsonc` (the `routes` lines), the booth is published only on its free workers.dev address. There's no database: photos stay on the guest's phone.

Everything runs in its own Cloudflare account, made for Maison Portrait. `npm run deploy` reads the account ID and token from `.env` (copy `.env.example`), and it stops if they are missing. That way it never publishes with a Cloudflare login that another project left on the computer. Keep `.env` private.

The code is in the private GitHub repo `maisonportrait/maisonportrait`. Connect it in Cloudflare (Workers & Pages > Import a repository, build command `npm run build`, deploy command `npx wrangler deploy`), and every push to `main` goes live by itself. `.node-version` makes Cloudflare build with Node 22.

`netlify.toml` is left from the first demo and is not used by Cloudflare.

## Occasion cards

Occasions switch themselves on. Nobody has to remember to do it.

| Occasion | Runs |
|---|---|
| Christmas | 6 to 26 Dec |
| New Year | 27 Dec to 2 Jan |
| Birthday | always there |
| Liwa | only from its link, `/liwa` (her event, 21 Dec to 2 Jan) |

While an occasion runs, the landing page shows its greeting, the editor opens on the Occasion tab, and that occasion comes first with a "Now" tag. Guests can still pick any other occasion, or Everyday.

In the Stickers, Emoji and Words trays the occasions always come first, in the order Christmas, Birthday, New Year, then the everyday groups. A row of buttons above the tray jumps to each group.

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

A booth of its own for Maison Portrait in Liwa, opened from `maisonportrait.com/liwa`. Put that link in the QR code at the stand. The main site does not show Liwa at all: no looks, papers or sticker group.

- **Landing page:** her poster (`public/papers/liwa-poster.jpg`) fills the phone, with the stars twinkling, the big gold star breathing and the lamp inside the booth glowing. ENTER (or a tap on the booth's doorway) walks the guest into the booth.
- **Camera permission and "creating your portraits":** the green night sky with gold stars over pink and lavender dunes. The permission page ends on her diamond border; on "creating your portraits" the booth wears the arched wood sign from the poster.
- **Camera screen:** a Liwa row of looks comes first: Desert Gold (the booth starts on it), Rose Dune and Desert Night. No Christmas looks on this link.
- **Card "In Liwa":** her whole poster with the guest's photo on a cream instant print, standing in front of the booth, and "Liwa, 25 December" written on it in the script font (the day the photo was taken). Every line of the poster, PROJECT*2 included, stays readable. Size 1080×1920.
- **Strip papers:** Desert night, Pink sand and Booth print, each with "A little desert memory", "MEZAIR'AH FORT · LIWA" and her diamond border along the bottom.
- **Stickers, Emoji and Words:** a Liwa group comes first: desert star, palm, dates, fort, dunes; palm, horse and moon emoji; Liwa words in English and Arabic.

After the event the link keeps working. To take it down, delete the Liwa block in `src/config/occasions.ts`. The Liwa screens are in `src/ui/Liwa.tsx`.

Links the owner can use:

```
https://maisonportrait.com/liwa                   her Liwa booth (for the QR code at the stand)
https://maisonportrait.com/?occasion=birthday     start on the Birthday cards whatever the date
https://maisonportrait.com/?date=2027-12-02       see what the booth will look like on that day
https://maisonportrait.com/?event=Sara%20%26%20Tom&sub=12%20June%202027    private booth for an event
```

Occasion ids: `christmas`, `birthday`, `new-year`, `liwa`. Any id works as `?occasion=id` or as `/id`. An old link with an id that no longer exists simply opens the normal booth.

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

- `src/engine/filter.ts` draws every look with one WebGL shader. The live camera preview and the saved photo use the same code.
- `src/engine/compose.ts` builds the print and the Instagram story picture.
- `src/engine/ornaments.ts` draws the occasion decorations (lanterns, bunting, flowers, garlands, fireworks, balloons).
- `src/engine/motion.ts` makes the GIFs and the videos.
- `src/ui/Festive.tsx` draws the seasonal decorations for the dressed booth (snow, garland, wreath, gifts, Santa hat).
- `src/ui/Liwa.tsx` draws the Liwa landing page (her poster) and the dunes.
- `src/screens` holds the screens: landing, camera permission, booth, developing, studio, save sheet.
- `src/engine/cards.ts` draws the two Birthday cards and the Liwa card.
- `public/brand` holds her logo and drawings, taken from the live site. Replace them with the original files when she sends them.
- `public/papers` holds the picture papers, the Starlight frame and her Liwa poster. Zèbre is drawn by us. The others come from pictures the owner sent; make sure she has the right to print them before selling prints.

## Before it goes live

- Ask the owner to read every Arabic greeting and word in `src/config/occasions.ts`. They were written with care, but she is the native speaker and it is her name on the card.
- Test on a real iPhone and a real Android phone, including from the Instagram link.
