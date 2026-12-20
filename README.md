# ♻️ Wastelle — Smart Waste Collection & Recycling Platform

A full-featured **frontend** for a smart waste collection and recycling platform. Households and businesses can request waste pickups, track them, pay online and see how their waste was recycled. A waste management company manages collection, sorting and recycling through role-based dashboards.

> This repository contains the **Next.js frontend**. It talks to a separate **Express.js + MongoDB** backend (see [API contract](#-api-contract)).

---

## ✨ Features

### Public website
- Responsive navbar (auth-aware) and complete footer (X logo, contact info, policy links)
- Home page: hero, dynamic waste categories, why choose us, how it works, recycling awareness, sorting do's and don'ts, FAQ
- `/services` and `/waste-categories` pages fed from the same database collection the admin manages (no hardcoded data)
- Category details modal with accepted examples and price per kg
- **AI waste assistant** chatbot (Gemini via the Express backend)

### Three user roles
| Role | Home route | What they do |
| --- | --- | --- |
| **Customer** | `/dashboard` | Request pickups, track status, pay fees, view recycling results |
| **Operator** | `/operator/dashboard` | Schedule pickups, record actual weight, record recycling, complete requests |
| **Admin** | `/admin/dashboard` | Manage categories, operators, areas and requests; view analytics |

### Highlights
- 🔐 **Better Auth** with email/password and Google sign-in, MongoDB adapter, JWT sent as `Authorization: Bearer <token>`
- 🛡️ Role-based route protection (proxy redirect + client role guard) and an unauthorized / access-denied flow
- 🧾 Multi-step pickup request form with live fee estimate
- 💳 Payment flow where the success page never trusts the redirect: it shows the status the backend verified with the gateway
- 📊 Recharts dashboards (monthly requests and revenue, category distribution, recycled vs non-recycled, status distribution, area stats, recycling center performance)
- 🔎 Search, filter, sort and pagination on tables
- 🔔 In-app notifications (API polling)
- 🖼️ Image upload with type and size validation (Cloudinary through the backend)
- ⏳ Skeleton loaders, custom 404 / 500 / 401 / 403 pages, confirmation dialogs for destructive actions
- 📱 Fully responsive: mobile, tablet and desktop

---

## 🧰 Tech stack

- **Framework:** Next.js (App Router) + TypeScript
- **Styling / UI:** Tailwind CSS + shadcn/ui (Radix UI)
- **Animation:** Framer Motion
- **Auth:** Better Auth (MongoDB adapter, JWT plugin, Google OAuth)
- **Forms and validation:** React Hook Form + Zod
- **Charts:** Recharts
- **Icons / toasts:** Lucide, Sonner

---

## 🚀 Getting started

### Prerequisites
- Node.js 20+
- A MongoDB database
- The Wastelle Express API running (see below)
- Google OAuth credentials (for Google sign-in)

### Install

```bash
git clone <your-repo-url>
cd <your-repo-folder>
npm install
```

### Environment variables

Create a `.env` file in the project root (it is git-ignored and **not** included in the repo):

```env
# Express backend base URL
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Better Auth
BETTER_AUTH_SECRET=<long-random-string>
BETTER_AUTH_URL=http://localhost:3000

# MongoDB (Better Auth stores users here)
MONGODB_URI=<your-mongodb-connection-string>
MONGODB_DB=<database-name>        # optional

# Google sign-in
GOOGLE_CLIENT_ID=<your-google-client-id>
GOOGLE_CLIENT_SECRET=<your-google-client-secret>
```

Google OAuth redirect URI: `{BETTER_AUTH_URL}/api/auth/callback/google`

### Run

```bash
npm run dev      # development  -> http://localhost:3000
npm run build    # production build
npm start        # run production build
npm run lint     # lint
```

---

## 👤 Roles and the first admin

- **Public registration always creates a Customer.** The `role` field cannot be set or changed by users.
- **Admin:** create the first admin through a secure initial setup: set `role: "admin"` on that user directly in the MongoDB `user` collection.
- **Operators:** can only be created by an Admin from `/admin/operators`.

---

## 🔄 Collection workflow

```
REQUESTED → APPROVED → SCHEDULED → COLLECTED → AWAITING_PAYMENT → PAID → COMPLETED
```
Alternative statuses: `REJECTED` (admin) and `CANCELLED` (before collection).
Payment status is separate: `UNPAID`, `PENDING`, `PAID`, `FAILED`.

1. Customer submits a request (estimated weights, saved unit prices, `REQUESTED` / `UNPAID`)
2. Admin approves and assigns an operator (or rejects with a reason)
3. Operator confirms the pickup schedule
4. Operator records actual weights; the **backend** calculates the final fee: `Σ (actual weight × saved price per kg)`
5. Customer pays through the gateway; only a server-verified payment marks it `PAID`
6. Operator records recyclable and non-recyclable weights (their sum must equal the collected weight) and completes the request

---

## 📁 Project structure

```
app/
  (public)/        Home, About, Services, Waste Categories, Privacy, Terms (navbar + footer)
  (auth)/          Login, Register
  dashboard/       Customer dashboard
  operator/        Operator dashboard
  admin/           Admin dashboard
  api/auth/        Better Auth route handler
  access-denied/ unauthorized/ not-found.tsx error.tsx loading.tsx
components/
  ui/              shadcn/ui components
  layout/          Navbar, Footer, dashboard shell, role guard, notification bell
  shared/          Tables helpers, charts, forms, status badges, image upload ...
  requests/        Status timeline, request items table
  ai/              Chatbot widget
hooks/             use-query, use-role
lib/               auth, auth-client, api (Bearer token), validations (Zod), constants, format
types/             Shared TypeScript types
proxy.ts           Redirects unauthenticated users to /login
```

---

## 🔌 API contract

The frontend expects the Express API at `NEXT_PUBLIC_API_URL`. Responses use `{ success, message?, data }`. Paginated lists return `data = { items, meta: { page, limit, total, totalPages } }`.

| Area | Endpoints |
| --- | --- |
| Public | `GET /categories?active=true` |
| Any user | `GET/PATCH /users/me`, `GET /notifications`, `PATCH /notifications/read-all`, `PATCH /notifications/:id/read`, `POST /uploads/image`, `POST /ai/chat` |
| Customer | `GET /customer/stats`, `GET /areas?active=true`, `POST /requests`, `GET /requests/my`, `GET /requests/:id`, `PATCH /requests/:id/cancel`, `POST /payments/session`, `GET /payments/my` |
| Operator | `GET /operator/stats`, `GET /operator/requests[/:id]`, `PATCH /operator/requests/:id/{schedule,collect,recycling,complete}`, `GET /recycling-centers` |
| Admin | `GET /admin/stats`, `GET /admin/requests[/:id]`, `PATCH /admin/requests/:id/{approve,reassign,reject,cancel}`, categories / areas / operators CRUD |

The Express backend must verify the JWT (using Better Auth's JWKS at `{BETTER_AUTH_URL}/api/auth/jwks`), enforce roles and ownership on every route, calculate fees, and verify payments with the gateway server-side.

---

## 🔒 Security notes

- Never commit your `.env` file.
- Frontend route guards are a convenience; **the Express API is the real security boundary** and must re-check role and ownership on every request.
- Payment status is always read from the backend, never from the redirect URL.

---

## 📄 License

Add your license here (for example MIT).
