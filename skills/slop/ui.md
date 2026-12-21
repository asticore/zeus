<!-- zeus-slop-ignore-file -->
# UI slop

Start from the project's own design system: its tokens, components, fonts and spacing scale.
Invent a look only when the project has none, and then pick it on purpose and write it down
in `.zeus/memory/decisions.md`.

| Id | Slop | Do instead |
|----|------|------------|
| U1 | Default AI palette: indigo, violet or purple to pink gradients (`#6366f1`, `#8b5cf6`, `#a855f7`, `#ec4899`, `from-indigo-500 to-pink-500`), gradient text on headings | Use the brand colors. One accent color. Flat fills unless the brand uses gradients. |
| U2 | One font (often Inter) at one weight, no type scale | Choose a type scale (for example 1.25 ratio) and 2 to 3 weights. Headings and body must differ. |
| U3 | Emoji as icons, in headings, buttons or nav | Use the project's icon set, or none. |
| U4 | Template hero (review): centered "Unlock the power of X", two buttons, three feature cards with icons, a "Trusted by" logo strip | Lead with what the product does for this user, in their words. Lay out the page from the content. |
| U5 | Effects everywhere: glass blur, neon glow, large shadows, `rounded-2xl` on every box | Use effects only where they carry meaning, such as elevation for a menu. |
| U6 | Fake content: lorem ipsum, "John Doe", "Acme", invented stats ("10,000+ users"), testimonials, logos | Use real content, or mark placeholders clearly and list them in the report. |
| U7 | Missing states (review): no empty, loading, error or disabled state; hover-only actions | Design every state. Each action must work by touch and keyboard. |
| U8 | Arbitrary values: `mt-[13px]`, one-off hex colors, random spacing | Use the spacing and color tokens. |
| U9 | Accessibility gaps: text contrast under 4.5:1 (3:1 for large text), `div` with `onClick`, images without `alt`, inputs without labels, `outline: none` with no focus style, targets under 24 by 24 CSS px | Use native elements. Visible focus. Meet WCAG 2.2 AA. |
| U10 | Motion that delays content: fade-in on scroll for every section, parallax, autoplay | Show content at once. Respect `prefers-reduced-motion`. |
| U11 | Hype copy: unlock, supercharge, revolutionize, seamless, elevate, empower, next-level, game-changing | Say what it does, plainly. Specific verbs on buttons: "Download invoice", not "Get started". |

## Check

- `scripts/visual-check.mjs` for screenshots, then micro model `critic`.
- `scripts/web-check.mjs` for accessibility and Core Web Vitals (see `skills/web`).
