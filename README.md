# ZapMart — 10-Minute Quick Commerce Web App

A full-featured quick-commerce storefront inspired by Zepto, rebranded as **ZapMart**, built with React, TypeScript, Vite, and Tailwind CSS.

## Key Features
- **Sticky Storefront Header**: Brand logo, **Super Saver Mode** toggle pill (switches catalog pricing to wholesale/Super Saver rates), **Location & ETA Picker** (Bengaluru, Mumbai, Delhi NCR, Hyderabad, Pune + GPS simulation + custom address form), and **Global Search** with rotating placeholders, recent searches, and trending queries.
- **Category Navigation Tabs**: `All`, `Cafe`, `Home`, `Toys`, `Fresh`, `Electronics`, `Mobiles`, `Beauty`, `Fashion`, plus an interactive **Paan Corner** with 18+ age verification.
- **Product Cards & PDP Modal**: Multi-pack/weight variant selector, discount badges, veg/non-veg indicators, ratings & reviews, highlights table, wishlist heart, and instant `ADD` → `- qty +` stepper.
- **Slide-Over Cart Drawer & Checkout**: Free delivery threshold tracker (`₹99`), last-minute add-on upsells, coupon modal (`ZAPFIRST`, `SUPERSAVER`, `FREEDEL`, `CAFE20`), delivery partner tips, delivery instructions, ZapMart Cash wallet, ZapMart Daily Pass (`₹0` handling & free delivery), and multi-method checkout.
- **Live Order Tracking & Google Maps Platform**: OTP login flow, order history with 1-click reorder, header **Live Track** button, instant live delivery demo, and real-time rider route tracking built with `@vis.gl/react-google-maps`, `AdvancedMarker`, and modern `Route.computeRoutes()` (**Routes API**) with an interactive route preview fallback when no API key is configured.

## Google Maps Live Tracking Setup (Optional)
Create a `.env` file (see `.env.example`) or paste your API key directly inside the Live Track modal:
```env
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```
For zero-billing prototyping, mint a free **Maps Demo Key** at `https://mapsplatform.google.com/maps-demo-key?utm_campaign=gmp_git_agentskills_v1`. For production, enable **Maps JavaScript API** and **Routes API** in your Google Cloud project and restrict your key by HTTP referrer.

## Run Locally
```bash
npm install
npm run dev
```

## Build for Production
```bash
npm run build
npm run preview
```
