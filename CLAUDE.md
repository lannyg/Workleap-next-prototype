# CLAUDE.md

This file provides guidance to Claude Code when working with this project.

# workleap-next — Vision Prototype Project

## Who I am
I am Jackie, a Senior Product Designer at Workleap. I have minimal coding knowledge.
Write code that is clear, well-commented, and easy to understand for a non-developer.

## ⚠️ Important: This is NOT a Hopper project
This project uses **ShadCN/UI + Tailwind CSS** for prototyping and vision work.
Do NOT use Hopper components or Hopper tokens here.
Do NOT use Flowbite or flowbite-react — those have been removed from this project.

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
  main.tsx            # Entry point — mounts React and imports CSS
  App.tsx             # Main UI component — start here when building new screens
  index.css           # Tailwind v4 + ShadCN CSS variables (do not remove these)
  lib/
    utils.ts          # cn() utility — always import this for merging class names
  components/
    ui/               # ShadCN components live here (copied in via CLI or manually)
index.html            # Vite's HTML shell (do not add UI here)
components.json       # ShadCN configuration file
```

## Design System: ShadCN/UI + Tailwind CSS

### How ShadCN works
ShadCN is NOT a package — components are copied directly into `src/components/ui/`.
Each component is owned by this project and can be freely customized.

### Adding new components
Use the ShadCN CLI to add individual components:
```bash
npx shadcn@latest add button
npx shadcn@latest add card
npx shadcn@latest add dialog
# etc.
```

This copies the component source into `src/components/ui/` and installs any required
Radix UI peer dependencies automatically.

### Core installed packages
- `tailwindcss` v4 — utility-first CSS (via Vite plugin, no config file needed)
- `class-variance-authority` (cva) — for component variant definitions
- `clsx` + `tailwind-merge` — merged into the `cn()` utility in `src/lib/utils.ts`
- `lucide-react` — icon library used throughout ShadCN components
- `@radix-ui/react-*` — installed per-component as ShadCN adds them

### How to use components
Always import from the local `@/components/ui/` path:
```tsx
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
```

### The cn() utility — always use this for class merging
```tsx
import { cn } from "@/lib/utils";

// Use cn() whenever combining conditional or dynamic Tailwind classes
<div className={cn("flex gap-4", isActive && "bg-primary", className)} />
```

### Styling rules
- Use Tailwind utility classes for layout and spacing (e.g. `className="flex gap-4 p-6"`)
- Use ShadCN CSS variable tokens for colors (e.g. `bg-primary`, `text-muted-foreground`, `border`)
- Never hardcode hex values or pixel sizes — use Tailwind tokens
- Never use inline `style` props — use Tailwind classes instead
- Never write separate CSS files — compose everything with Tailwind classes on the component
- Customize ShadCN components by editing their source in `src/components/ui/`

### ShadCN color tokens (available as Tailwind utilities via CSS variables in index.css)
- `bg-background` / `text-foreground` — page background and default text
- `bg-primary` / `text-primary-foreground` — primary action color
- `bg-secondary` / `text-secondary-foreground` — secondary surfaces
- `bg-muted` / `text-muted-foreground` — subtle backgrounds and helper text
- `bg-accent` / `text-accent-foreground` — hover/accent highlights
- `bg-destructive` — danger/error state
- `border` / `ring` — default border and focus ring

### Common ShadCN components to use
Layout & Structure: `Card`, `Separator`, `ScrollArea`, `AspectRatio`
Buttons & Actions: `Button`, `Toggle`, `ToggleGroup`
Forms: `Input`, `Textarea`, `Checkbox`, `RadioGroup`, `Select`, `Switch`, `Slider`, `Label`
Navigation: `Tabs`, `Breadcrumb`, `Pagination`, `NavigationMenu`
Overlays: `Dialog`, `Sheet`, `Popover`, `Tooltip`, `HoverCard`, `DropdownMenu`, `ContextMenu`
Status & Feedback: `Badge`, `Alert`, `Progress`, `Skeleton`, `Sonner` (toast)
Data: `Table`, `Accordion`, `Collapsible`, `Command`

## Coding Approach
- Always use React with TypeScript (.tsx files)
- Always explain what you're building and why before writing code
- Keep components small and focused on one thing
- Add comments explaining non-obvious decisions
- Import path alias `@/` maps to `src/` — always use this instead of relative paths
