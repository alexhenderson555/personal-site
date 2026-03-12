# Design Style Guide

## Color Tokens

### Backgrounds
| Token | Value | Usage |
|-------|-------|-------|
| `bg-primary` | `#0a0a0a` | Page background |
| `bg-surface` | `#111111` | Cards, elevated containers |
| `bg-surface-hover` | `#1a1a1a` | Card hover state |
| `bg-muted` | `#18181b` | Code blocks, subtle sections |

### Text
| Token | Value | Tailwind | Usage |
|-------|-------|----------|-------|
| `text-primary` | `#fafafa` | `text-zinc-50` | Headings, primary text |
| `text-secondary` | `#a1a1aa` | `text-zinc-400` | Body text, descriptions |
| `text-muted` | `#71717a` | `text-zinc-500` | Captions, timestamps |

### Borders
| Token | Value | Tailwind | Usage |
|-------|-------|----------|-------|
| `border-default` | `#262626` | `border-zinc-800` | Card borders, dividers |
| `border-hover` | `#3f3f46` | `border-zinc-700` | Hover states |

### Accent
| Token | Value | Tailwind | Usage |
|-------|-------|----------|-------|
| `accent` | `#3b82f6` | `text-blue-500` | Links, CTAs, highlights |
| `accent-hover` | `#60a5fa` | `text-blue-400` | Link hover |

## Typography

- **Font family:** Inter (load via `next/font/google`)
- **Fallback:** system-ui, -apple-system, sans-serif

| Element | Size | Weight | Tailwind |
|---------|------|--------|----------|
| H1 | 48px / 3rem | Bold | `text-5xl font-bold tracking-tight` |
| H2 | 30px / 1.875rem | Bold | `text-3xl font-bold tracking-tight` |
| H3 | 24px / 1.5rem | Semibold | `text-2xl font-semibold` |
| Body | 16px / 1rem | Normal | `text-base leading-relaxed` |
| Small | 14px / 0.875rem | Normal | `text-sm` |
| Caption | 12px / 0.75rem | Medium | `text-xs font-medium` |

## Spacing System

Base unit: 4px. Use Tailwind's spacing scale.

| Usage | Value | Tailwind |
|-------|-------|----------|
| Section vertical padding | 80px / 128px | `py-20 md:py-32` |
| Container max width | 1024px | `max-w-5xl` |
| Container horizontal padding | 24px | `px-6` |
| Card internal padding | 24px | `p-6` |
| Between cards | 24px | `gap-6` |
| Between sections | 64px | `space-y-16` |

## Component Patterns

### Card
```html
<div class="bg-zinc-900 border border-zinc-800 rounded-xl p-6 
            hover:border-zinc-700 transition-colors duration-200">
```

### Button (Primary)
```html
<button class="bg-blue-500 hover:bg-blue-600 text-white 
               px-4 py-2 rounded-lg font-medium transition-colors duration-200">
```

### Button (Ghost)
```html
<button class="text-zinc-400 hover:text-zinc-50 
               px-4 py-2 rounded-lg font-medium transition-colors duration-200">
```

### Tag / Badge
```html
<span class="px-2 py-1 text-xs rounded-md bg-zinc-800 text-zinc-400">
```

### Link
```html
<a class="text-blue-500 hover:text-blue-400 underline underline-offset-4 
          transition-colors duration-200">
```

## Motion

- Default transition: `transition-colors duration-200`
- Card hover: `transition-all duration-200`
- Page entry: fade in + slight translateY (use framer-motion if needed)
- Keep all animations under 300ms
- Prefer CSS transitions over JS animations

## Responsive Breakpoints

| Breakpoint | Width | Usage |
|-----------|-------|-------|
| Default | < 768px | Mobile (single column) |
| `md:` | >= 768px | Tablet (2 columns) |
| `lg:` | >= 1024px | Desktop (3 columns, wider spacing) |

## Imagery

- Project screenshots: 16:9 aspect ratio, rounded-xl corners
- Use `next/image` with proper width/height for optimization
- Placeholder: subtle gradient or solid zinc-900 while loading
