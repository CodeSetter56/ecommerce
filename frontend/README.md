# E-commerce — Editorial Commerce frontend

Complete redesign of the existing Next.js App Router storefront and admin UI. The original 11 page routes, API endpoints, cookie-based authentication, data contracts, cart storage key, checkout payload, and order actions are retained. This archive includes all source files, not a partial patch.

## Setup

Use Node.js 24 and npm (the project has one canonical npm lockfile). From the extracted directory:

```bash
npm ci
cp .env.example .env.local
```

Edit `.env.local` and configure **your existing backend's HTTP(S) base URL**. The example localhost port is illustrative; use the actual backend URL without adding the frontend's /api rewrite prefix. No backend or real product images were supplied with the original archive.

```bash
npm run dev
```

Open http://localhost:3000.

For a production build with the real backend environment configured:

```bash
npm run build
npm start
```

## Dependencies and copyable components

Sonner is the only new production dependency (already included in package.json and package-lock.json). The dev dependency @types/node was aligned to Node 24 to resolve the existing Vitest peer-version conflict. ESLint remains on its existing 10.x major.

If applying the change manually to the old project:
```bash
npm install -D @types/node@^24
npm install sonner
```

The fully implemented shadcn-style local primitives are in src/components/ui/ (Button, Card, Input, Label, Sheet, DropdownMenu, Skeleton, Badge, Separator); no additional shadcn CLI commands or copied snippets are needed. Radix and Lucide were already installed. CSS and IntersectionObserver provide the motion; no new animation library is required. The three self-hosted fonts are configured with next/font.

## Design system

- White storefront with indigo (#5552C4) actions, grey product tiles, Geist type, light and dark themes.
- Home: hero with a rotating product carousel (pauses on hover, focus, the pause button and reduced motion), stock filter pills, paginated grid.
- Product: gallery, quantity, Add to cart, Buy now, Description/Details tabs, related products.
- Admin: sidebar layout; `/admin/products` is a searchable, sortable, paginated table with CSV export.
- Images are placeholders. The API has no image field: change `src/lib/product-image.ts` when it does.
- Not shown because the API has no data for them: ratings, reviews, discounts, colours, categories, wishlist, shipping or warranty claims, newsletter.

## Source layout

`app/`, `components/`, `lib/` and `__tests__/` exist both at the root and in `src/`. Next.js takes routes from the root `app/`, while `@/` imports resolve to `src/`. Keep the two copies identical, or remove the root copies.

## Fixes

1. Invalid rewrite without BACKEND_BASE_URL now reports a descriptive setup error, and normalizes one trailing slash.
2. Removed the unused OrderOut import.
3. Logged-out visitors to admin/orders receive the existing access-restriction message instead of a permanent blank page.
4. Fixed the self-referencing sans-font variable and root title template.
5. Removed invalid nested button/link markup.
6. Replaced the off-screen nav drawer with keyboard-accessible Radix Sheet, focus restoration and Escape support; added accessible account/admin menus and skip link.
7. Added logout error handling, action-result Sonner feedback and readable inline form errors; added disabled/pending styles and labelled live status.
8. Increased control sizes to at least 44px, corrected card/form spacing and updated responsive layouts to avoid page overflow.
9. Added skeletons, empty states, themed 404 and recoverable error UI.
10. Moved Vitest configuration to explicit ESM (vitest.config.mts).
11. Limited 401 retry to one attempt after the existing deduplicated refresh.
12. Unavailable cart/checkout product data no longer appears to be zero-priced; checkout is disabled until all item prices are available. Existing order payload and server-side price validation remain intact.
13. User-specific order/user query keys are scoped by user ID; private caches are removed after a successful session change.
14. Server catalogue fetches now distinguish actual empty responses, product 404s and backend failures.
15. Cart persistence failure no longer crashes the in-memory cart when storage is blocked/full.
16. Node types updated to resolve the existing Vitest peer-version conflict; npm lockfile is canonical, so the stale pnpm lockfile is omitted.

## Regression checks

```bash
npm run typecheck    # configured backend environment required by Next typegen
npm run lint
npm test
npm run build       # configured backend environment required
```

Four original test files are retained without modifying the 10 original assertions. Additional tests cover token retry bounds, catalogue failure distinctions, checkout protection, admin access denial, and private cache clearing.

## Real-backend acceptance checklist

- Set BACKEND_BASE_URL to your actual backend, then browse its real catalogue and product detail pages (including out-of-stock and unknown-product cases).
- Login/register/logout using real accounts, including rejected credentials and network failure.
- Reload a populated cart; increment/decrement quantities and remove a line. Verify stock caps and cents-based USD totals.
- Place an order and verify the original items payload, cart clearing, and navigation to /orders/me. Try insufficient stock and unavailable catalogue cases.
- Sign in with an admin account and confirm registered users, create-product fields, order listings and the existing status transitions.
- Switch between two different accounts in the same browser; verify no old order data is shown.
- Check keyboard navigation, focus, drawer Escape, dark/light theme and reduced motion.
- Review long names, long descriptions, buyer IDs and email addresses at 360, 768, 1024 and 1440px.

No payment gateway or shipping feature was present in the original frontend; no such feature is added. Deployment is not performed and backend availability must be validated against the real service.

## Verification completed for this delivery

See VERIFICATION.md. The real backend was not available.
