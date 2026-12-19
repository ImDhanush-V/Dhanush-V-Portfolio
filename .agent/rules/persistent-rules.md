---
description: Dhanush V Portfolio — Section 15 Persistent Workspace Rules
alwaysApply: true
---

# Persistent Portfolio Build Rules (Section 15)

- **Plan before code:** Wait for explicit user approval at Phase 0 (audit + plan) and at the canonical-character pick before writing application code or running destructive/final asset extraction.
- **Zero fabricated content:** Never invent content, clients, metrics, awards, testimonials, emails, or URLs. All unverified or missing data lives in data files (`src/data/*.ts` or `app/constants/*.ts`), visibly marked `TODO`.
- **No baked-in text or garbled board artefacts:** Rebuild every headline, label, icon label, and button as real HTML/CSS/SVG. Never crop text-bearing pixels or AI-garbled board fragments into the site.
- **No third-party characters; log every asset:** Never search for, download, or draw copyrighted characters from existing anime, games, or films. Every asset (cropped, generated, or CC0 internet texture/audio) must be logged in `docs/ASSET_INVENTORY.md` and `assets.manifest.json` with source, licence, resolution, transparency, scene, and type. Reject any asset with unclear licence.
- **Single motion spine & GPU-safe transforms:** Maintain one scene registry and one master timeline; clean up GSAP/ScrollTrigger/Lenis contexts cleanly (no duplicate triggers on HMR). Animate only `transform`, `opacity`, and `clip-path` (plus shader uniforms).
- **Reduced motion & mobile fallbacks are part of "done":** Every scene and interaction must support `prefers-reduced-motion: reduce` (no Lenis, pinning, parallax, or petals; stills instead of video) and mobile viewports (`375px` / `768px` / `1440px`), keyboard navigation, and accessible focus states.
- **Browser-verified claims only:** Never claim a scene, transition, or milestone works without running the dev server in the browser and capturing a recording + screenshots (testing forward and reverse scroll, anchors, keyboard-only navigation, reduced motion, console errors, and performance).
