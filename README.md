# Abhay S Ingale | Cybersecurity & VAPT Portfolio

Personal portfolio website for **Abhay S Ingale** (MCA Student | Aspiring VAPT / Penetration Tester). Built to present hands-on web/API security projects, RAG/LLM security research, Hack The Box and PortSwigger write-ups, certifications, and a resume-style Reader View with a calm, cyber-editorial design in both dark and light themes.

## Highlights

- **Cybersecurity-first layout:** deep carbon obsidian + phosphor emerald dark theme and layered sage-stone + forest-emerald light theme (`tokens.css`).
- **Interactive Hero:**
  - Zero-dependency WebGL 2 `CursorGrid` background with hover trails, click pulses, static CSS fallback, and `prefers-reduced-motion` support (sleeps at 0% GPU/CPU when idle).
  - Horizontal scratch-off foil `ScratchCard` revealing rotating security jokes, myth busts, facts, mini-challenges (with answer toggles), and practical tips.
- **Projects showcase:** pinned/stacked cards with smooth scroll-scrub transitions, category filter bar (`All`, `AI Security`, `Recon / Tooling`, `Full-Stack`), and case-study modal.
- **Write-ups & Notes carousel:** draggable arc gallery (`ArcGallery`) with momentum snapping, keyboard navigation, and topic/platform filters:
  - **Machines:** Hack The Box (`Fuse`, `Bastion`, `Devel`) and TryHackMe slots.
  - **PortSwigger Labs:** pinned Authentication README plus labs grouped by attack scenario.
  - **Reader modal:** safe JSX markdown renderer (no `dangerouslySetInnerHTML`), copyable code blocks, custom scrollbar, reading progress bar, and hoverable Notion-style heading index.
- **Reader View (Resume Mode):** clean 5-section resume view (`About Me`, `Projects`, `Experience`, `Skills`, `Education & Certifications`) with a sticky quick-jump bar, `SpotlightCard` focus, and native scrolling.
- **About & Arsenal:** 4-column skills matrix, SecurityBoat Community volunteer experience card, education, certifications (Cisco Ethical Hacker, HTB Cyber Apocalypse CTF 2026, HackerRank React), and security practice tracker.

## Security Hardening

- **Strict CSP & HTTP headers** in [`netlify.toml`](./netlify.toml):
  - `script-src 'self'`, `img-src 'self' data:`, `worker-src 'none'`, `object-src 'none'`, `frame-ancestors 'none'`, `upgrade-insecure-requests`.
  - `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, `X-Permitted-Cross-Domain-Policies`, and restricted `Permissions-Policy`.
  - Immutable caching for `/assets/*` and `no-cache, must-revalidate` for `/index.html`.
- **Safe Markdown rendering** in [`src/components/BlogPostModal.tsx`](./src/components/BlogPostModal.tsx): renders pure React JSX (never `dangerouslySetInnerHTML`), validates URLs via the standard `URL` parser (`https:`, `http:`, `mailto:` only; blocks control characters, backslashes, and protocol-relative paths), adds `rel="noopener noreferrer"` on all external links, and sets `referrerPolicy="no-referrer"` on markdown images.
- **Build & dev defaults** in [`vite.config.ts`](./vite.config.ts): dev server bound to `localhost` and production source maps disabled (`sourcemap: false`).

## Tech Stack

- **UI & Framework:** React 19, TypeScript, Vite 6
- **Design System & Motion:** Meta Astryx (`@astryxdesign/core`, `@astryxdesign/theme-neutral`), GSAP + ScrollTrigger, Lenis smooth scroll, Lucide icons
- **Interactive Visuals:** Custom `CursorGrid` (WebGL 2), `SpotlightCard`, `ArcGallery`, HTML5 Canvas `ScratchCard`
- **Fonts:** Geist, IBM Plex Serif, JetBrains Mono
- **Deployment:** GitHub -> Netlify

## Project Structure

```text
├── public/
│   ├── favicon.svg
│   └── writeups/portswigger/   # Screenshot assets for PortSwigger write-ups
├── src/
│   ├── assets/                 # Project imagery, custom animated logo.gif, community logo
│   ├── components/             # Hero, ScratchCard, CursorGrid, StackedProjects, ArcGallery,
│   │                           # BlogSection, BlogPostModal, ReaderView, AboutSection, etc.
│   ├── data/
│   │   ├── portfolio.ts        # Central profile, projects, skills, certs, and post metadata
│   │   └── writeups/           # Full markdown write-ups (HTB & PortSwigger labs)
│   ├── styles/
│   │   ├── tokens.css          # Dark & light semantic theme tokens
│   │   ├── global.css          # @layer reset and typography helpers
│   │   └── components.css      # Component and responsive styles
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── netlify.toml
└── vite.config.ts
```

## Local Development

```bash
# Install dependencies
npm install

# Start local dev server (http://localhost:5173)
npm run dev

# Type-check and build for production
npm run build

# Preview production build locally
npm run preview
```

## Updating Content

- Profile, links, projects, skills, experience, certifications, and research notes live in [`src/data/portfolio.ts`](./src/data/portfolio.ts).
- Machine and lab write-ups live in [`src/data/writeups/`](./src/data/writeups/) with images placed in `public/writeups/`.
- Theme colors and typography tokens live in [`src/styles/tokens.css`](./src/styles/tokens.css).

## Connect

- **GitHub:** [github.com/Abhay6291](https://github.com/Abhay6291)
- **LinkedIn:** [linkedin.com/in/abhay-ingale1](https://www.linkedin.com/in/abhay-ingale1)
