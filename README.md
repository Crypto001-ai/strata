<h1 align="center">STRATA</h1>

<p align="center"><em>Time, laid bare.</em></p>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#deployment">Deployment</a>
</p>

![STRATA landing page hero with the midnight-navy mechanical watch and the headline "Time, laid bare."](docs/screenshot.png)

## Overview

**STRATA** is a concept landing page for a fictional luxury mechanical watch brand. The design is dark and precise, like a watchmaking launch page: near-black studio backgrounds, warm white type, a muted gold accent and a bold sans-serif display face with italic serif highlights. The page tells a scroll-driven story: a cinematic hero, a pinned sequence that zooms into the open heart of the dial, opens out the movement so the gears turn and the balance wheel beats, then pulls back to the finished watch, followed by a craft section, specifications, a closing statement and a footer with an interest form.

It is a single-page site written in plain HTML, CSS and JavaScript. Vite handles development and bundling, GSAP and ScrollTrigger drive the animation, and Lenis provides smooth scrolling. The watch is shown with photorealistic studio renders. The edges of the hero render are feathered into transparency so the watch blends into the dark page without a visible background rectangle.

## Features

- **Hero intro:** the headline "Time, laid bare." reveals line by line, the supporting copy and buttons fade up, and the watch rises and settles into place.
- **Hero parallax:** as you scroll away from the hero, the copy and the watch move at different speeds.
- **Photorealistic renders:** a front view of the whole watch and a macro view of the movement with its gear train, bridges, jewels and balance wheel.
- **Pinned movement sequence:** the movement section pins for about 5.6 viewport heights of scrolling (about 4.6 on mobile) while a scrubbed sequence follows the scroll:
  - the finished watch settles into the centre of the screen,
  - the camera pushes in for a **macro zoom** on the open-heart aperture at nine o'clock,
  - the aperture opens into a circular window that grows to reveal the full movement, while the dial fades into the studio black,
  - inside the movement, the **gear train turns**, with neighbouring wheels rotating in opposite directions, and the **balance wheel oscillates** back and forth like a ticking escapement,
  - short labels point out the gear train, the Geneva-striped bridges, the ruby jewels and the balance wheel,
  - the movement then closes back into the open heart and the camera pulls out to the **finished watch**,
  - a four-step indicator (The watch, Macro zoom, Movement, Finished), a short caption and a beat meter follow the progress.
  The movement is composited live on a Canvas 2D element from layered studio renders (the base movement, seven individually rotating brass gear sprites, an oscillating balance wheel sprite and a static foreground bridge layer). The gear train and balance wheel tick continuously while visible and also accelerate with scroll progress, while the zoom and portal sequence plays backwards cleanly when you scroll up.
- **Craft:** four detail cards covering the open-heart dial, the midnight sunburst finish, the decorated bridges and the brushed steel case.
- **Specifications:** the movement render beside a table of concept specifications.
- **Scroll-revealed statement:** the words of "Beneath every second, a hundred small parts move as one." brighten and rise into place with the scroll.
- **Interest form:** client-side email validation with a live status message. Nothing is sent or stored.
- **Navigation:** a fixed header that hides when scrolling down and returns when scrolling up or when it receives keyboard focus. In-page links scroll smoothly. A thin gold progress bar at the top of the page tracks how far you have scrolled.
- **Smooth scrolling:** Lenis smooth scrolling is synced to the GSAP ticker and to ScrollTrigger.

## Tech stack

| Area | Tools |
| --- | --- |
| Markup | Semantic HTML5 with ARIA attributes |
| Styling | Hand-written CSS with custom properties, `clamp()`, `svh` units and media queries |
| Scripting | Vanilla JavaScript (ES modules), no UI framework |
| Animation | [GSAP](https://gsap.com/) 3 with the ScrollTrigger plugin |
| Smooth scroll | [Lenis](https://github.com/darkroomengineering/lenis) |
| Fonts | Self-hosted with [Fontsource](https://fontsource.org/): Space Grotesk Variable and Instrument Serif |
| Graphics | Photorealistic studio renders exported as WebP, layered Canvas 2D gear and balance sprites for the movement, plus an SVG favicon |
| Build tool | [Vite](https://vite.dev/) 8 |

## Project structure

```
strata/
├── docs/
│   └── screenshot.png      # README screenshot
├── public/
│   ├── favicon.svg         # Site icon
│   └── og.png              # Social preview image (1200 × 630)
├── src/
│   ├── assets/
│   │   ├── watch.webp      # Front view of the watch
│   │   ├── mv-base.webp    # Full movement base render
│   │   ├── mv-front.webp   # Static rhodium bridges, screws and ruby jewels
│   │   ├── mv-gear-0…6.webp # Individual rotating brass gear sprites
│   │   └── mv-balance.webp # Oscillating balance wheel sprite
│   ├── main.js             # Smooth scroll, hero intro, movement sequence, reveals, form
│   └── styles.css          # All page styles and responsive rules
├── index.html              # Page markup and meta tags
├── vite.config.js          # Vite config (relative base path)
├── package.json
├── package-lock.json
├── LICENSE
└── README.md
```

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) **20.19+ or 22.12+** (required by Vite 8)
- npm (bundled with Node.js)
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/Crypto001-ai/strata.git
cd strata

# Install dependencies
npm install
```

### Development

```bash
npm run dev
```

Open the local URL printed in the terminal (by default http://127.0.0.1:5173).

### Production build

```bash
npm run build     # outputs the static site to dist/
npm run preview   # serves dist/ locally to check the build
```

## Deployment

The Vite config sets `base: "./"`, so the built files in `dist/` use relative paths and work from a domain root or any subfolder.

### Vercel

1. Import this repository into Vercel.
2. Vercel detects **Vite** automatically. Keep these settings:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Click **Deploy**.

### Other static hosts

Run `npm run build` and upload the **contents** of the `dist/` folder (not the folder itself) to your host, for example Netlify, GitHub Pages or a `public_html` directory. No server-side code is needed.

## Accessibility and performance

- **Reduced motion:** when the visitor has `prefers-reduced-motion: reduce` turned on, the intro and scroll animations are skipped, smooth scrolling is disabled and the movement section is not pinned. It shows the finished watch and the movement side by side as static images.
- **Keyboard and screen readers:** a "Skip to content" link, visible focus outlines, a labelled navigation, a labelled email field and a live region for form messages.
- The movement stage is decorative and hidden from assistive technology with `aria-hidden`.
- **No JavaScript:** the page shows the static finished watch and movement images, so the content stays readable.
- **Images:** the renders are compressed WebP files with explicit width and height. The hero image loads with high priority, and later images load lazily.
- **Fonts:** only the needed subsets are bundled, as `woff2` (with `woff` fallbacks).
- **Responsive:** layouts adapt for tablets and phones. On phones, the step indicator moves to the bottom left and the labels stay inside the screen.

## Credits

- **Watch renders:** studio renders of the STRATA watch concept, provided for this design study.
- **Fonts** (via Fontsource): [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk) and [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif), both under the SIL Open Font License.
- **Libraries:** [GSAP](https://gsap.com/) and [Lenis](https://github.com/darkroomengineering/lenis).
- **Build tool:** [Vite](https://vite.dev/).

## License

The source code is released under the [MIT License](LICENSE). The font files keep their own SIL Open Font License.

## Disclaimer

STRATA is a fictional brand created as a design concept. It is not a real company or product, nothing on the site is for sale, the specifications describe the concept design only, and the form does not send or store anything.