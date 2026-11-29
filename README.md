# Beyond the Hills: Bandarban

An interactive, documentary-style 12-slide presentation for a four-speaker informative speech:
*Bandarban: People, Culture, Heritage & Untold Stories.*

Plain HTML, CSS and JavaScript. No build step, no frameworks.

## Presenting
Open the GitHub Pages link (or `index.html`) and press **F** for full screen.

| Key | Action |
|---|---|
| → · Space · PageDown · Enter | Next slide; its photos & text then appear by themselves |
| ← · PageUp · Backspace | Previous slide |
| A | Switch between auto-play and one-click-per-reveal |
| Shift + → / ← | Jump a whole slide |
| O / Esc | Overview of all slides |
| H | Hide/show "Photo needed" labels |
| B or . | Black screen |
| ? | Help |

Wireless clickers work too (they send PageDown/PageUp). One click per slide: the slide's reveals then play automatically (speed is `autoPace` in `js/config.js`). The only extra click is the closing quote on slide 12. The dots next to the slide number show the reveal progress. Link to a specific slide with `#7` or a specific step with `#7.2`.

| Speaker | Slides |
|---|---|
| 1: Geography & Natural Landscape | 01 Beyond the Hills · 02 Where Is Bandarban? · 03 Rivers, Climate & Jhum |
| 2: People & Cultural Diversity | 04 Many Communities · 05 Marma & Sangrai · 06 Mro, Tripura, Bawm & Chakma |
| 3: Tourism & Architectural Heritage | 07 Buddha Dhatu Jadi · 08 Natural Wonders · 09 Nafakhum |
| 4: Food, History & Stereotypes | 10 Taste of Bandarban · 11 U. K. Ching Marma · 12 Beyond the Stereotypes |

## Editing
- **Replace a photo:** overwrite the file in `assets/img/sXX/` with the same filename. See `IMAGE_INVENTORY.md` for every slot, including the empty ones waiting for photos.
- **Move a photo's focal point:** in `index.html`, change `data-pos="50% 30%"` (x% y%) on that `<figure>`.
- **Speaker names:** `js/config.js`.
- **Text:** edit it directly in `index.html`. Each slide is a `<section>` with a comment header.
- **Reveal order:** `data-step="N"` says on which click an element appears (0 = with the slide).

## Folder layout
```
index.html          all 12 slides
css/style.css       design system + per-slide layouts
js/config.js        speaker names, photo-hint setting
js/main.js          navigation, reveals, image loading
assets/img/s01…s12  photos, one folder per slide
IMAGE_INVENTORY.md  every photo: source, slide, role, crop
CREDITS.md          image credits & licences
```

## Run locally
```
python -m http.server 5600
```
Then open http://localhost:5600

## Deploy to GitHub Pages
1. Push to GitHub (`main` branch).
2. Repo → **Settings → Pages** → Source: *Deploy from a branch* → `main` / `(root)` → Save.
3. After about a minute the site is live at `https://<user>.github.io/<repo>/`.
Every later push to `main` updates the site automatically.
