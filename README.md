# devsurafel.github.io

Personal portfolio of **Surafel Diriba**, software engineer and founder of QEE Technologies. Live at **[devsurafel.github.io](https://devsurafel.github.io)**.

[![Deploy to GitHub Pages](https://github.com/DevSurafel/devsurafel.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/DevSurafel/devsurafel.github.io/actions/workflows/deploy.yml)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Edge_Function-3FCF8E?logo=supabase&logoColor=white)

## Overview

A single-page portfolio built with React, TypeScript and Tailwind CSS. It presents my background, experience, projects, skills and certifications, and has a contact form backed by a Supabase Edge Function that stores messages and sends an e-mail notification. Every push to `main` is type-checked, built and deployed to GitHub Pages by GitHub Actions.

## Features

- **Sections:** hero with typed-text animation, about, experience timeline, projects, skills, certifications, contact.
- **Project showcase:** projects live in one data file (`src/data/projects.ts`); cards have a gradient banner, tech-stack chips and "Live Demo" / "Source Code" buttons, with filters for Web, AI / ML and Systems & Bots.
- **Dark / light theme:** follows the OS preference on the first visit and remembers the visitor's choice in `localStorage`.
- **Contact form:** client-side validation; messages go to the `send-contact-email` Edge Function. If the Supabase env vars are not set (for example in a fork), the form falls back to opening the visitor's mail client.
- **Hardened Edge Function:** method check, input validation and length limits, HTML escaping of user input in the notification e-mail, `reply_to` set to the sender, and no internal error details leaked to the client.
- **Résumé download** served from `public/assets/resume/Surafel_Resume.pdf` (URL: `https://devsurafel.github.io/assets/resume/Surafel_Resume.pdf`).
- **Scroll progress bar, active-section nav highlighting, reveal-on-scroll sections.**

## How it works

```mermaid
flowchart LR
    V[Visitor] -->|HTTPS| P[GitHub Pages<br/>static React build]
    P -->|supabase.functions.invoke| F[Edge Function<br/>send-contact-email]
    F -->|insert| DB[(contact_messages<br/>RLS: insert only)]
    F -->|notification| R[Resend e-mail API]
    G[push to main] --> A[GitHub Actions<br/>typecheck + build] --> P
```

## Tech stack

| Layer | Tools |
| --- | --- |
| UI | React 18, TypeScript, Tailwind CSS, lucide-react icons, Devicon logos |
| Build | Vite 7 (SWC React plugin) |
| Backend | Supabase Edge Function (Deno), Postgres table with row level security, Resend |
| CI/CD | GitHub Actions, GitHub Pages |

## Getting started

Requirements: Node.js 20+ and npm.

```bash
git clone https://github.com/DevSurafel/devsurafel.github.io.git
cd devsurafel.github.io
npm ci
cp .env.example .env   # optional, only needed for the contact form backend
npm run dev            # http://localhost:8080
```

### Environment variables

Front end (`.env`, see `.env.example`; in CI they come from repository secrets):

| Variable | Description |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase anon / publishable key (safe for the browser) |

Edge Function secrets (set with `supabase secrets set ...`, never committed):

| Variable | Description |
| --- | --- |
| `EXTERNAL_SUPABASE_URL` | URL of the project that holds `contact_messages` |
| `EXTERNAL_SUPABASE_SERVICE_ROLE_KEY` | Service role key used only inside the function |
| `RESEND_API_KEY` | Resend API key for the notification e-mail (optional) |
| `CONTACT_TO_EMAIL` | Inbox that receives notifications (optional, has a default) |

When the function runs in the same project as the `contact_messages` table, the `EXTERNAL_*` secrets aren't needed. `VITE_CONTACT_URL` points the form at the function. `.github/workflows/keepalive.yml` makes a small request every six hours so the free Supabase project isn't paused.

### Telegram notifications (optional)

The `notify-visit` Edge Function sends a Telegram message for each visit and each tracked click. Run `bash scripts/setup-telegram.sh` to save the bot token to `supabase/functions/.env` (ignored by git) and publish the function, then build with `VITE_NOTIFY_URL` set to its address. Visits are saved in `visit_events` (country, city, device, source; no IP address, deleted after a year) and summarised every Monday. Visitor IP addresses are used only for an approximate location lookup and rate limiting; they are not logged, stored or sent to Telegram.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` / `npm run lint` | Strict TypeScript check of the app and the build config |

## Project structure

```
.
├── .github/workflows/deploy.yml   # typecheck, build and deploy to GitHub Pages
├── public/assets/                 # favicon set, avatar, résumé PDF
├── src/
│   ├── components/
│   │   ├── layout/                # Navbar, Footer
│   │   ├── sections/              # Hero, About, Experience, Projects, Skills, Certifications, Contact
│   │   ├── ui/                    # ProjectCard, SkillCard, TypedText, ScrollProgress, SectionWrapper
│   │   └── hooks/useInView.ts
│   ├── data/projects.ts           # project list shown on the site
│   ├── integrations/supabase/     # typed Supabase client
│   └── index.css                  # theme tokens and component styles
└── supabase/
    ├── functions/send-contact-email/
    └── migrations/                # contact_messages table + RLS policies
```

## Updating content

- **Projects:** edit `src/data/projects.ts` (title, description, icon, gradient, tools, category, links).
- **Experience:** edit the `experiences` array in `src/components/sections/Experience.tsx`.
- **Résumé:** replace `public/assets/resume/Surafel_Resume.pdf` and keep the file name so existing links keep working.

## Roadmap

- Project detail pages with screenshots
- Spam protection (rate limit or captcha) on the contact function
- Lighthouse / accessibility check in CI

## Acknowledgements

- Technology logos from [Devicon](https://devicon.dev/), icons from [Lucide](https://lucide.dev/).

## License

No open-source license has been chosen yet; all rights reserved. Feel free to read the code for learning purposes.

## Author

**Surafel Diriba**

- GitHub: [@DevSurafel](https://github.com/DevSurafel)
- Portfolio: [devsurafel.github.io](https://devsurafel.github.io)
- LinkedIn: [Surafel-Diriba](https://linkedin.com/in/Surafel-Diriba)
