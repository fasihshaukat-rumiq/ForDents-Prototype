# For Dents — homepage prototype

UI/UX prototype for **For Dents** ("By Dents, For Dents"), a dentist-led one-stop shop for dentists opening, buying or expanding a practice.

> Prototype only. Prices, timelines, contact details and other values marked with an amber **Sample** tag are illustrative, not confirmed. Photos and clips are stock stand-ins (Unsplash, Pexels). The site is set to `noindex`.

## Pages

| Route | What it is |
| --- | --- |
| `/home` | The final homepage (separate phone and desktop designs) |
| `/heroes` | Four hero options side by side for review |
| `/a` `/b` `/c` `/d` | Earlier design directions, kept for comparison |
| `/styleguide` | Colours, type, buttons, cards and icons with the current settings |

Add `?demo=1` to any page to hide the Dev Tools button for presenting (`?demo=0` brings it back). Alt+D opens Dev Tools.

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000/home.

## Stack

Next.js 16 (App Router), React 19, Tailwind CSS v4, Motion, lucide-react.
