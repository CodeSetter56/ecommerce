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

- Source Serif 4 headings, Geist UI text and Geist Mono/tabular numbers.
- Light theme: linen #F7F4EE, porcelain #FFFDFA, charcoal #242B27, forest #254D40, terracotta #A64E34; muted text #626B63; strong input border #827E72.
- Dark theme: #171D19 background, #222B25 surface, #F4F1E8 text, #A9CFB6 primary, #E6A287 accent.
- 4px spacing rhythm; 1320px effective maximum content width on desktop; 16/32/48px side padding by breakpoint.
- Compact 6–12px component corners, 16px dialog/hero corners, quiet shadows.
- 44px minimum button target, visible focus, responsive cards, reduced-motion support.
- Catalogue grid 1/2/3/4 columns at 360/768/1024/1440px respectively.
- Hero includes the first actual returned catalogue product if one exists, without labelling it as popular or inventing an offer.
- The API has no image, category, shipping, review or discount fields. The text-first interface uses only actual records and does not display stock photography as product imagery.

## Routes

| Route | UI |
| --- | --- |
| / | Editorial hero, actual product count, responsive catalogue, loading/empty/error states |
| /products/[id] | Product details, price, real stock, original add-to-cart, cart link |
| /cart | Responsive items, original quantity and remove controls, summary, price-availability handling |
| /checkout | Review, original order payload and result-based feedback |
| /login | Original email/password, submitting state, error feedback |
| /register | Original email/username/password and validation attributes |
| /orders/me | Customer order cards, totals, statuses and product-name lookup |
| /admin | Registered users, responsive table/list, existing admin links |
| /admin/products/new | Original name, description, cents and stock fields |
| /admin/orders | Admin order list, links and totals |
| /admin/orders/[id] | Buyer ID, items, total and original status actions |
| unmatched routes | Accessible custom 404 |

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

- Production Next.js build: passed with an isolated local test-backend base URL.
- TypeScript: passed; ESLint: passed with no source warnings/errors.
- Vitest: 7 test files, 19 tests passed (including all 10 original tests).
- Chromium (isolated QA backend using the original unit test fixtures): checked all 11 routes plus unmatched-route UI at 360, 768, 1024 and 1440px. 48 route/viewport checks, no page-level horizontal overflow and no unexpected browser console errors or runtime exceptions.
- Browser interaction checks passed: buyer login → add to cart → quantity change → checkout → order history; admin mark-as-paid status transition; dark-to-light theme switch; mobile drawer Escape dismissal and focus restoration.
- Expected unauthenticated HTTP 401 responses are part of the original session protocol, not browser runtime failures.
- The browser test backend, test screenshots and browser-only installation are not included in the production frontend. The original and regression Vitest fixtures remain only within the test suite. Live backend behavior and actual catalogue appearance still need acceptance testing with your own backend.
- npm may report an upstream peer-version warning between the pre-existing React ESLint plugin and ESLint 10; the project lint command itself passed. Node types have been aligned to the installed Node 24/Vitest toolchain without changing app behavior.
