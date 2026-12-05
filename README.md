# ServiLink: Frontend (React + Vite)

Front-end for ServiLink, the Arabic-first (RTL) home-services marketplace. This is the **Stage 2 shell**: tooling, tokens, routing, RTL/LTR and the API layer. No real screens are built yet.

## Stack
- React + Vite, JavaScript (no TypeScript)
- `react-router-dom` for routing, `lucide-react` for icons
- Plain CSS + CSS Modules (no Tailwind, no UI framework)

## Run
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build into dist/
```

## Environment
Copy `.env.example` to `.env` (already done once):

| Variable | Meaning |
|---|---|
| `VITE_API_BASE_URL` | Backend API base URL, no trailing slash |
| `VITE_USE_MOCKS` | `true` = services return data from `src/services/mock/` |

## Structure
```
src/
  assets/        logo (from 03 - Assets/Logo), icons, images
  components/
    common/      Button, PagePlaceholder
    forms/       (empty: form specs are still DRAFT)
    navigation/  TopNav (temporary shell header)
    layout/      Container
  layouts/       MainLayout (header + <Outlet/>)
  pages/         Landing, Auth, Customer, Provider, Admin (placeholders)
  routes/        AppRoutes.jsx, paths.js
  services/      config.js, apiClient.js (fetch helpers), catalogService.js, mock/
  hooks/         useLocale, useAsync
  context/       LocaleContext (lang + dir on <html>)
  styles/        tokens.css (design tokens), global.css
  utils/         format.js (Intl numbers/dates), classNames.js
```

## Design sources
- **Tokens:** `styles/tokens.css` mirrors `../02 - Developer Handoff/Design Tokens/ServiLink_Design_Tokens.json`. Change the handoff first, then this file.
- **Visual reference:** the PNGs in `../04 - Exported Screens/` (newest logo, centred icons, soft shadows). The SVGs in `01 - Figma Design` still have the old logo and positions.
- **Fonts:** Cairo for all Arabic UI; Inter for the `ServiLink` wordmark and numbers (`.num` class), and as the body font when `lang="en"`.

## RTL / LTR
`LocaleProvider` sets `<html lang dir>` (default `ar` / `rtl`) and saves the choice in `localStorage`. Use `useLocale()` to read or toggle it. Use logical CSS properties (`margin-inline-start`, `padding-inline`, `inset-inline-end`) and add `icon-directional` to arrows/chevrons so they mirror in RTL.

## Expansion modules (desktop, Dec 2026)
Built from `../02 - Developer Handoff/ServiLink_Expansion_Desktop_Handoff.md`. Data comes from `services/expansionService.js` (mocks in `services/mock/expansion.js`).

| Module | Routes |
|---|---|
| Rewards (30–35) | `/customer/rewards`, `/customer/rewards/r/:rewardId` (+ confirm modal → success), `/customer/rewards/history`, `/customer/rewards/coupons`, `/customer/rewards/levels` |
| Roadside (40–47) | `/roadside` (steps 40 → 45), `/roadside/:id/track`, `/roadside/:id` |
| Community (50–56) | `/community`, `/community/discover`, `/community/joined`, `/community/c/:id`, `/community/new`, `/community/posts/:postId` (+ `/edit`), `/community/members/:memberId` |
| Companies | Register: provider → «فرد / شركة» step. Company profile with «اطلب عرض سعر» modal (`/providers/p7?quote=1`). Company dashboard and editor appear when the provider is a company. |
| Admin (A7–A17) | `/admin/rewards/:tab` (overview, rules, transactions, disputes, coupons, partners, levels, redemptions), `/admin/communities`, `/admin/moderation`, `/admin/categories`, `/admin/roadside`, and a «الشركات» tab on `/admin/users` |

- **Designed states:** add `?demo=` to see them. Use `empty` or `error` on `/customer/rewards` and `/community`. Use `denied`, `none` or `error` on `/roadside`.
- **Company demo account:** sign in as a provider with an email that starts with `company`.
- **Landing page:** four new sections. **Customer dashboard:** a points card. **Notifications:** four new types.

## Open items (from the handoff)
- Component states, validation, motion, responsive breakpoints: **draft**, pending designer approval.
- No tablet (768–1023) frames.
- No exported icon set (use `lucide-react` as the closest match until the designer names one).
- No API contract: endpoint paths in `services/` are placeholders.
- Numerals: undecided; all numbers go through `utils/format.js` so it is one switch.
