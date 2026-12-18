# Marina Bay Sands

A front-end recreation of Marina Bay Sands in Singapore: the bayfront hotel, the dining room, the shoppes, and the experiences gathered under “Above Beyond.” This is an independent study of the site’s structure and tone. It is not the official property, and it does not take reservations.

## Pages

| Page | What it holds |
| --- | --- |
| `index.html` | The arrival: stories, an atlas of flavour, iconic experiences, the season, and the shop |
| `stay.html` | Rooms and the hotel |
| `dine.html` | Dining |
| `shop.html` | The shoppes |
| `experiences.html` | Bayfront experiences |
| `offers.html` | What is on this season |

Navigation, the overlay header, and the footer are shared across the six pages. Imagery and copy are composed for the recreation.

## Stack

Static HTML and Tailwind CSS 4. Outfit and Cormorant Garamond are self-hosted in `assets/fonts`, so the type does not depend on a third-party stylesheet. Motion and the header live in `assets/js/main.js`.

`assets/css/output.css` is already built. Opening a page does not require Node.

## Run

Open `index.html` in a browser. Links between the six pages are relative, so a local static server is optional:

```bash
python3 -m http.server 8765
```

Then visit `http://localhost:8765`.

Rebuild after changing utilities or `assets/css/input.css`:

```bash
npm install
npm run build
```

`npm run dev` watches and rebuilds.

## Layout

```
index.html
stay.html
dine.html
shop.html
experiences.html
offers.html
assets/css/input.css     Tailwind source
assets/css/output.css    built stylesheet
assets/js/main.js        header, menus, motion
assets/fonts/            self-hosted type
assets/images/           photography for the recreation
```

## Notes

Forms and booking buttons stay on the page. There is no account, no payment, and no connection to Marina Bay Sands.
