# CLAUDE.md

This file provides guidance to Claude Code when working with this project.

# workleap-next — Vision Prototype Project

## Who I am
I am Jackie, a Senior Product Designer at Workleap. I have minimal coding knowledge.
Write code that is clear, well-commented, and easy to understand for a non-developer.

## ⚠️ Important: This is NOT a Hopper project
This project uses **Flowbite + Tailwind CSS** for prototyping and vision work.
Do NOT use Hopper components or Hopper tokens here.

## Commands

```bash
npm run dev      # Start local dev server at http://localhost:5173
npm run build    # Build for production (output in dist/)
npm run preview  # Preview the production build locally
```

> **npm cache note:** If `npm install` fails with an EACCES error, run it as:
> `npm install --cache /tmp/npm-cache-workleap`

## Project Structure

```
src/
  main.tsx      # Entry point — mounts React and imports CSS
  App.tsx       # Main UI component — start here when building new screens
  index.css     # Tailwind + Flowbite imports (do not remove these)
index.html      # Vite's HTML shell (do not add UI here)
```

## Design System: Flowbite + Tailwind CSS

### Installed packages
- `tailwindcss` v4 — utility-first CSS framework
- `@tailwindcss/vite` — Tailwind v4 Vite plugin (replaces tailwind.config.js)
- `flowbite` — Flowbite component styles and JS
- `flowbite-react` — React components built on Flowbite

### How to use components
Import directly from `flowbite-react`:
```tsx
import { Button, Card, Navbar } from "flowbite-react";
```

### Styling rules
- Use Tailwind utility classes for layout and spacing (e.g. `className="flex gap-4 p-6"`)
- Use Flowbite React components instead of building from scratch
- Never use inline `style` props — use Tailwind classes instead
- Never write separate CSS files — put everything in Tailwind classes on the component

## Coding Approach
- Always use React with TypeScript (.tsx files)
- Always explain what you're building and why before writing code
- Keep components small and focused on one thing
- Add comments explaining non-obvious decisions
