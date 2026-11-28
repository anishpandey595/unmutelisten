# Unmute — Confidential Peer Listening Space (India, 18+ Only)

**Unmute** is a free (₹0), non-clinical peer-listening initiative for 18+ students and young professionals in India. Visitors can book a 40-minute audio-only or camera-optional call to talk through exam pressure, breakups, loneliness, family expectations, or career confusion—without lectures or judgment.

## Why This Repository Is Public (DPDP Act, 2023 Transparency)

Trust matters when you are having a hard day. Keeping the entire website source code public lets anyone inspect exactly what runs in their browser:

- **Zero analytics or ad trackers**: No Google Analytics, Meta Pixel, Hotjar, or telemetry scripts.
- **Zero tracking cookies**: Only an optional browser `localStorage` key (`unmute_theme`) is stored locally if you toggle the *Late Evening* dark theme.
- **Zero external font requests**: Uses native system typography so third-party font CDNs never log your IP address.
- **Strict Consent-First Booking Gate**: All 4 confirmation checkboxes (18+ age verification, non-clinical peer-support boundary, crisis helpline acknowledgment, and DPDP data-minimization consent) start unchecked. The booking iframe stays hidden and unloaded (no network request is made to Cal.com / Google Forms) until all 4 boxes are manually ticked.

## Tech Stack

Zero build step—ready to deploy statically on **GitHub Pages**, **Vercel**, or **Cloudflare Pages** at ₹0:

- **HTML5 & Semantic Landmarks**: Accessible structure, SEO/Open Graph tags, and tap-to-call crisis helplines.
- **Modular CSS (`styles.css`)**: Warm Off-White / Deep Teal / Soft Sage palette, optional Calm Dark (*Late Evening*) mode, glassmorphic header, reading progress bar, and `@media (prefers-reduced-motion: reduce)` accessibility support.
- **Vanilla JavaScript (`app.js` & `config.js`)**: Single-file configuration hydration, 4-checkbox DPDP Consent Gate, accessible FAQ accordion, mobile drawer, 2D visual-only waveform toggle, 4-4-4-4 60-second calm breather widget, scroll reveals, and subtle 3D card tilt on desktop hover.
- **Three.js Ambient Hero (`scene3d.js`)**: Non-blocking WebGL translucent breathing orb + dust particles loaded from jsDelivr (`three@0.149.0`), paused automatically via `IntersectionObserver` and `visibilitychange`, with graceful fallback to a 2D CSS gradient.

## Quick Setup

1. Open `config.js` and replace the 5 constants at the top of the file:
   - `BRAND_EMAIL`
   - `CAL_EMBED_URL`
   - `CAL_DIRECT_URL`
   - `INSTAGRAM_URL`
   - `FEEDBACK_FORM_URL`
2. Deploy the folder directly to GitHub Pages or Vercel (no `npm install` or build command needed).

## Disclaimer & Scope Boundaries

- **Non-Clinical Initiative (Mental Healthcare Act, 2017)**: Unmute is an independent, student-run peer-listening space—**not** therapy, counselling, psychotherapy, medical advice, diagnosis, or a "mental health establishment."
- **18+ Only (DPDP Act, 2023)**: Sessions are strictly for adults aged 18 and older.
- **Not a Crisis Service**: If you or someone you know is in immediate distress or thinking about self-harm, please call India's free 24×7 helplines immediately:
  - **Tele-MANAS (Govt. of India)**: `14416` or `1-800-891-4416`
  - **Kiran Helpline (Govt. of India)**: `1800-599-0019`
  - **iCall (TISS)**: `022-25521111`
  - **Vandrevala Foundation**: `+91 9999 666 555`
  - **Emergency (Police / Ambulance)**: `112`
