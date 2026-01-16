# Stack Research

**Domain:** Personal finance / expense tracking web app
**Researched:** 2026-01-16
**Confidence:** HIGH

## Executive Summary

For a personal finance web app with Google Sheets integration deployed on Vercel, the recommended stack is **Next.js 16 + Auth.js v5 + google-spreadsheet + Tailwind CSS v4**. This combination provides:

- Native Vercel deployment optimization
- Built-in Google OAuth with refresh token management
- Clean Google Sheets API wrapper with OAuth support
- Modern, performant styling with minimal configuration

The stack prioritizes **simplicity and data ownership** -- the user's financial data stays in their Google Sheet, while the app provides categorization and visualization.

---

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| **Next.js** | 16.1.x | Framework | Vercel-native, Turbopack stable (10x faster dev), React 19.2 features, App Router with stable caching APIs. Default choice for Vercel deployment. |
| **React** | 19.2.x | UI Library | Ships with Next.js 16. Server Components stable, Activity API for background rendering, View Transitions for smooth UX. |
| **TypeScript** | 5.8.x | Language | Next.js 16 requires TS 5.1+. Version 5.8 has improved ESM support and better performance. |
| **Auth.js (next-auth)** | 5.x (beta.25+) | Authentication | Google OAuth with refresh token management built-in. Handles token refresh automatically for Sheets API access. |
| **google-spreadsheet** | 5.0.x | Google Sheets API | Clean wrapper around Google Sheets v4 API. Supports OAuth tokens (not just service accounts). Much simpler than raw `googleapis`. |
| **Tailwind CSS** | 4.0.x | Styling | CSS-first config, no tailwind.config.js needed. 5x faster builds, 100x faster incremental. Native Vite plugin included. |
| **Supabase** | 2.90.x | Database (optional) | Only if persistence needed for categorization rules. User transaction data stays in Google Sheets per requirements. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| **Zod** | 4.3.x | Schema validation | Validate transaction data, categorization rules, API inputs. 14x faster parsing than v3, 57% smaller bundle. |
| **TanStack Query** | 5.90.x | Server state | Cache Google Sheets data client-side. Handles refetching, background updates. 20% smaller than v4. |
| **Recharts** | 3.0.x | Charts | Monthly spending visualizations. React-native, SVG-based, simpler API than Victory. Good for basic bar/pie charts. |
| **shadcn/ui** | latest | UI Components | Copy-paste Radix-based components. Accessible, unstyled, customizable. Use for buttons, inputs, modals, data tables. |
| **date-fns** | 3.x | Date utilities | Format transaction dates, group by month. Tree-shakeable, 14x faster than dayjs. |
| **clsx** + **tailwind-merge** | latest | Class utilities | Conditional Tailwind classes in components. |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| **ESLint** | Linting | Use `eslint-config-next/core-web-vitals` with flat config. Note: `next lint` removed in Next.js 16, use `eslint` directly. |
| **Prettier** | Formatting | Version 3.8.x. Use with `prettier-plugin-tailwindcss` for class sorting. |
| **Vitest** | Testing | 10-20x faster than Jest in watch mode. Native ESM/TypeScript. Jest-compatible API. |
| **@testing-library/react** | Component testing | Standard React testing library. |

---

## Installation

```bash
# Core framework
npm install next@latest react@latest react-dom@latest

# Authentication (Google OAuth)
npm install next-auth@beta

# Google Sheets integration
npm install google-spreadsheet google-auth-library

# Database (optional - only if storing categorization rules)
npm install @supabase/supabase-js

# Styling
npm install tailwindcss @tailwindcss/vite

# UI Components (via shadcn CLI)
npx shadcn@latest init

# Data & Validation
npm install zod @tanstack/react-query recharts date-fns clsx tailwind-merge

# Dev dependencies
npm install -D typescript @types/node @types/react @types/react-dom
npm install -D eslint @eslint/js eslint-config-next prettier prettier-plugin-tailwindcss
npm install -D vitest @testing-library/react @vitejs/plugin-react jsdom
```

---

## Key Configuration

### Auth.js v5 Setup (auth.ts)

```typescript
import NextAuth from "next-auth"
import Google from "next-auth/providers/google"

export const { auth, handlers, signIn, signOut } = NextAuth({
  providers: [
    Google({
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",      // Get refresh token
          response_type: "code",
          scope: "openid email profile https://www.googleapis.com/auth/spreadsheets.readonly"
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account }) {
      // Persist access_token and refresh_token
      if (account) {
        token.access_token = account.access_token
        token.refresh_token = account.refresh_token
        token.expires_at = account.expires_at
      }
      return token
    },
    async session({ session, token }) {
      session.access_token = token.access_token
      return session
    },
  },
})
```

### Google Sheets Access (with OAuth token)

```typescript
import { GoogleSpreadsheet } from 'google-spreadsheet'

// Use OAuth token from session (not service account)
const doc = new GoogleSpreadsheet(sheetId, {
  token: session.access_token
})

await doc.loadInfo()
const sheet = doc.sheetsByIndex[0]
const rows = await sheet.getRows()
```

### Environment Variables

```bash
# Auth.js v5 uses AUTH_ prefix
AUTH_SECRET=           # Generate with: openssl rand -base64 32
AUTH_GOOGLE_ID=        # From Google Cloud Console
AUTH_GOOGLE_SECRET=    # From Google Cloud Console

# Supabase (optional)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

---

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| **Next.js 16** | Next.js 15.5 | If team not ready for proxy.ts migration or React 19.2 features |
| **Auth.js v5** | Clerk, Auth0 | If you want managed auth service. Adds cost, vendor lock-in. |
| **google-spreadsheet** | Raw googleapis | If you need advanced Sheets features (conditional formatting, etc.) |
| **Tailwind CSS v4** | Tailwind v3 | If using component libraries that require v3 compatibility |
| **Recharts 3** | Victory | If you need more chart customization. Victory has steeper learning curve. |
| **Recharts 3** | Chart.js | If you need Canvas rendering for mobile performance. |
| **Vitest** | Jest | If team is experienced with Jest. Vitest is faster but Jest has larger ecosystem. |
| **date-fns** | dayjs | If migrating from moment.js. dayjs has same API as moment. |
| **Supabase** | Firebase | If you need more Google ecosystem integration. Supabase has better DX. |
| **Supabase** | None | If all categorization rules can live in user's Google Sheet (recommended for simplicity) |

---

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| **Raw googleapis** | Giant auto-generated module. Awkward API, poor docs. Overkill for Sheets-only access. | google-spreadsheet wrapper |
| **NextAuth v4** | End of life. v5 has better Google OAuth support, simpler configuration. | Auth.js v5 (next-auth@beta) |
| **Moment.js** | Deprecated, massive bundle size (329kb). | date-fns (tree-shakeable) |
| **Create React App** | Deprecated. No server components, poor Vercel integration. | Next.js App Router |
| **Tailwind CSS v3** | Requires tailwind.config.js, slower builds, needs autoprefixer separately. | Tailwind v4 (CSS-first) |
| **Jest** | Slow in watch mode, complex ESM configuration with Next.js. | Vitest (10-20x faster) |
| **Service Account for Sheets** | User must share their sheet with service account email. Poor UX. | OAuth flow (user grants access to their own sheets) |
| **AI categorization** | Requirement says regex-only. Adds cost, latency, complexity. | Regex pattern matching |
| **Storing transactions in Supabase** | Requirement says user data stays in their Sheet. Privacy concern. | Read-only from user's Google Sheet |

---

## Architecture Notes

### Data Flow

```
User's Google Sheet (source of truth)
         |
         v
    OAuth Token (from Auth.js)
         |
         v
    google-spreadsheet (read transactions)
         |
         v
    Categorization Engine (regex rules)
         |
         v
    React Query (cache categorized data)
         |
         v
    Recharts (visualize spending)
```

### Storage Strategy

| Data | Storage | Rationale |
|------|---------|-----------|
| Transactions | User's Google Sheet | Data ownership requirement |
| Categorization rules | Supabase OR Google Sheet | User choice. Could be separate "Rules" sheet. |
| User preferences | Supabase | Category hierarchies, display settings |
| Session/tokens | Auth.js (JWT) | Stateless, Vercel-compatible |

### Why NOT Store Transactions

Per requirements: "User data stays in their Google Sheet -- app reads, doesn't store raw transactions."

Benefits:
- No data sync issues
- User controls their data
- No PII in your database
- Simpler GDPR compliance
- User can edit in Sheets directly

---

## Version Compatibility Matrix

| Package | Minimum | Recommended | Notes |
|---------|---------|-------------|-------|
| Node.js | 20.9 | 22.x LTS | Next.js 16 dropped Node 18 |
| Next.js | 16.0 | 16.1.x | Turbopack stable |
| React | 19.0 | 19.2.x | Ships with Next.js 16 |
| TypeScript | 5.1 | 5.8.x | Next.js requirement |
| next-auth | 5.0.0-beta.25 | latest beta | Google OAuth refresh tokens |
| google-spreadsheet | 5.0 | 5.0.x | OAuth token support |
| Tailwind | 4.0 | 4.0.x | Vite plugin included |
| Zod | 4.0 | 4.3.x | TS 5.5+ required |
| TanStack Query | 5.0 | 5.90.x | React 18+ required |

---

## Sources

### HIGH Confidence (Official Documentation)
- [Next.js 16 Blog](https://nextjs.org/blog/next-16) - Release notes, features
- [Next.js 16.1 Blog](https://nextjs.org/blog/next-16-1) - Latest stable release
- [Auth.js Migration Guide](https://authjs.dev/getting-started/migrating-to-v5) - v5 configuration
- [Auth.js Google Provider](https://authjs.dev/getting-started/providers/google) - OAuth setup
- [Tailwind CSS v4 Blog](https://tailwindcss.com/blog/tailwindcss-v4) - CSS-first config
- [Zod v4 Release Notes](https://zod.dev/v4) - Performance improvements
- [TanStack Query Docs](https://tanstack.com/query/latest) - v5 features
- [google-spreadsheet GitHub](https://github.com/theoephraim/node-google-spreadsheet) - OAuth examples

### MEDIUM Confidence (Verified Multiple Sources)
- [React 19.2 Blog](https://react.dev/blog/2025/10/01/react-19-2) - Activity API, View Transitions
- [TypeScript 5.8 Announcement](https://devblogs.microsoft.com/typescript/announcing-typescript-5-8/) - ESM improvements
- [Recharts 3.0 Migration](https://github.com/recharts/recharts/wiki/3.0-migration-guide) - State management rewrite
- [Supabase JS Releases](https://github.com/supabase/supabase-js/releases) - Version 2.90.x
- [Best React Chart Libraries 2025](https://blog.logrocket.com/best-react-chart-libraries-2025/) - Recharts recommendation
- [Vitest vs Jest 2025](https://medium.com/@ruverd/jest-vs-vitest-which-test-runner-should-you-use-in-2025-5c85e4f2bda9) - Performance comparison

### LOW Confidence (Single Source / Community)
- [ESLint 9 Flat Config with Next.js](https://medium.com/@mdnoushadsiddiqi/fixing-next-js-eslint-errors-with-flat-config-in-eslint-9-f622d4570af0) - Configuration patterns

---

*Stack research for: Cashflow Analysis - Personal finance web app*
*Researched: 2026-01-16*
*Next step: Run `/gsd:create-roadmap` to create phase structure*
