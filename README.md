# Dhanush V. — Interactive Manga Portfolio

An interactive 3D anime/manga developer portfolio built with **Next.js 16 (Static Export)**, **React Three Fiber / Three.js**, **GSAP (ScrollTrigger + Flip)**, **Lenis**, and **Tailwind CSS**.

## Sections
- **3D Entrance & Hallway** — B&W manga gallery doorway with crimson slash motif leading into a walkable 4-door corridor (`PROJECTS`, `PROFILE`, `SKILLS`, `LETTER`) and 4 spaced anime quote paintings.
- **Projects (`/episodes`)** — Scroll-scrubbed showcase featuring live builds (**GenMCQ AI**, **ChefNet**, **SIP-Wise**, **SMOG Dog**) plus clean resume case studies for private institutional work (**SJMC Automation**, **CBME Multicentre Study**).
- **Profile (`/profile`)** — Editorial hero with casual hover quips, full-color **Organised Chaos** GSAP Flip desk, **`What I Actually Do`** pinned showcase, **`Off The Screen`** 6-card gallery, and split-screen playable **Journey In Motion** mini-game synced to the resume timeline.
- **Skills (`/skills`)** — Interactive stack & workflow labs.
- **Letter (`/letter`)** — Contact room.

## Local Development
```bash
npm install
npm run dev
```

## Build & Verify
```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Deploy to GitHub Pages
A zero-secret workflow is included at `.github/workflows/deploy.yml`:
1. Push this repo to GitHub on branch `main`.
2. Open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. The site builds `./out` automatically with the right `NEXT_PUBLIC_BASE_PATH` and publishes live.
