# ♻️ Wastelle: Smart Waste Collection & Recycling Platform

Households and businesses can request waste pickups, track them, pay online and see how their waste was recycled. A waste management company manages collection, sorting and recycling through role-based dashboards.

> This repository is the **Next.js frontend**. It talks to a separate **Express.js + MongoDB** backend: [Wastelle-server](https://github.com/prottoym/Wastelle-server).

**Live site:** https://wastelle-client.vercel.app

---

## ✨ Features

### Public website
- Responsive navbar (auth-aware) with a **light / dark mode** switch, and a complete footer
- Home page: hero, dynamic waste categories, why choose us, how it works, recycling awareness, sorting do's and don'ts, FAQ
- `/services` and `/waste-categories` pages fed from the database (nothing hardcoded)
- Category details modal with accepted examples and price per kg
- **AI waste assistant** chatbot (answered by the Express backend)

### Three user roles
| Role | Home route | What they do |
| --- | --- | --- |
| **Customer** | `/dashboard` | Request pickups, track status, pay fees, view recycling results |
| **Operator** | `/operator/dashboard` | Schedule pickups, record actual weight, record recycling, complete requests |
| **Admin** | `/admin/dashboard` | Manage categories, operators, areas and requests; view analytics |

### Highlights
- 🔐 **Better Auth** with email/password and Google sign-in, MongoDB adapter, JWT sent as `Authorization: Bearer <token>`
- 🛡️ Role-based route protection (proxy redirect + client role guard) and unauthorized / access-denied pages
- 🧾 Multi-step pickup request form with live fee estimate
- 💳 Payment flow where the result page never trusts the redirect: it shows the status the backend verified with the gateway
- 📊 Recharts dashboards (monthly requests and revenue, category distribution, recycled vs non-recycled, status distribution, area stats, recycling center performance)
- 🔎 Search, filter, sort and pagination on tables
- 🔔 In-app notifications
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
- A MongoDB database (the **same database** the backend uses)
- The [Wastelle backend](https://github.com/prottoym/Wastelle-server) running
- Google OAuth credentials (only for Google sign-in)

### Install

```bash
git clone https://github.com/prottoym/Wastelle-client.git
cd Wastelle-client
npm install
```

### Environment variables

Create a `.env` file in the project root. It is git-ignored: **never commit it**.

```env
# Express backend base URL (include /api)
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Better Auth
BETTER_AUTH_SECRET=<long-random-string>
BETTER_AUTH_URL=http://localhost:3000

# MongoDB (Better Auth stores users here). Must match the backend.
MONGODB_URI=<your-mongodb-connection-string>
MONGODB_DB=<database-name>

# Google sign-in (optional)
GOOGLE_CLIENT_ID=<your-google-client-id>
GOOGLE_CLIENT_SECRET=<your-google-client-secret>
```

Google OAuth redirect URI: `{BETTER_AUTH_URL}/api/auth/callback/google`
(add both `http://localhost:3000/...` and your deployed URL in Google Cloud Console).

### Run

```bash
npm run dev      # development  -> http://localhost:3000
npm run build    # production build
npm start        # run the production build
npm run lint     # lint
```

Start the **backend first**, then the frontend.

---

## 👤 Roles and the first admin

- **Public registration always creates a Customer.** Users can never choose or change their role.
- **Admin:** run the seed script in the **backend** repo (it creates a login or promotes an existing account):
  ```bash
  npm run seed:admin
  ```
  (set `ADMIN_EMAIL`, and `ADMIN_PASSWORD` if the account does not exist yet, in the backend `.env`).
- **Operators:** can only be created by an Admin from `/admin/operators`.

---

## 🔄 Collection workflow

```
REQUESTED → APPROVED → SCHEDULED → COLLECTED → AWAITING_PAYMENT → PAID → COMPLETED
```
Alternative statuses: `REJECTED` (admin) and `CANCELLED` (before collection).
Payment status is separate: `UNPAID`, `PENDING`, `PAID`, `FAILED`.

1. Customer submits a request (estimated weights, saved unit prices)
2. Admin approves and assigns an operator (or rejects with a reason)
3. Operator confirms the pickup schedule
4. Operator records actual weights; the **backend** calculates the final fee: `Σ (actual weight × saved price per kg)`
5. Customer pays through the gateway; only a server-verified payment marks it `PAID`
6. Operator records recyclable and non-recyclable weights (their sum must equal the collected weight) and completes the request

---

## 🎨 Customizing

- **Hero photo:** put your picture at `public/images/hero.jpg` (landscape, about 4:3). If the file is missing, the built-in illustration is shown.
- **Dark mode:** the choice is saved in the browser; colors are defined in `src/app/globals.css` (`:root` and `.dark`).
- **Brand name and time slots:** `src/lib/constants.ts`.

---

## ☁️ Deploying to Vercel

1. Deploy the **backend** first and note its URL.
2. In the frontend Vercel project, add the environment variables above:
   - `NEXT_PUBLIC_API_URL` = `https://<your-backend>.vercel.app/api`
   - `BETTER_AUTH_URL` = `https://<your-frontend>.vercel.app`
   - plus `BETTER_AUTH_SECRET`, `MONGODB_URI`, `MONGODB_DB`, Google keys
3. In the backend Vercel project set `FRONTEND_URL` and `BETTER_AUTH_URL` to the frontend URL, and `BACKEND_URL` to the backend URL.
4. Deploy with `vercel --prod`. **Redeploy after changing any environment variable** (`NEXT_PUBLIC_*` values are baked in at build time).
5. MongoDB Atlas → Network Access must allow `0.0.0.0/0` (Vercel IPs change). Do not mark the entry as temporary.
6. Add the deployed Google callback URL in Google Cloud Console.

> On Windows, deploy with `vercel --prod` only. Do **not** use `vercel build`, it needs symlink permission and fails with `EPERM`.

---

## 🛠 Troubleshooting

### Site, API or database works on Wi-Fi but not on mobile data

Some mobile carriers (and some ISPs) block or slow certain DNS records, ports and domains. This is a network limit, not a code bug.

| Symptom | Cause | Fix |
| --- | --- | --- |
| `queryTxt ETIMEOUT` / `ENOTFOUND` when connecting to MongoDB | Carrier DNS blocks the `mongodb+srv` (SRV/TXT) lookup | Use a VPN, or use the non-SRV `mongodb://host1,host2,host3/?tls=true&authSource=admin` connection string |
| `ERR_CONNECTION_TIMED_OUT` on `*.vercel.app` | ISP/carrier drops connections to some Vercel IPs | Use a VPN, change DNS, or add a custom domain |
| Requests show `(failed)` after about 20 seconds | Same network block | Same fixes |
| `npm install` timeouts | Registry blocked or slow | VPN or Wi-Fi |

Fixes, easiest first:
1. **Use a VPN** (for example Cloudflare WARP). It fixes DNS and blocking in one step, also on mobile data.
2. Switch to **Wi-Fi / broadband**.
3. Set DNS to `1.1.1.1` and `8.8.8.8` (Wi-Fi properties), restart the browser, and run `ipconfig /flushdns` on Windows.
4. Restart the router, or try a mobile hotspot from another carrier.
5. Backend only: set `MONGODB_DNS_SERVERS=8.8.8.8,1.1.1.1` in the backend `.env`.
6. For public users, connect a **custom domain** in Vercel (Project → Settings → Domains); it is blocked far less often than `vercel.app`.

### Other common problems

| Problem | Fix |
| --- | --- |
| Login works but pages show no data | `NEXT_PUBLIC_API_URL` wrong, or backend `FRONTEND_URL` does not match the frontend URL (CORS). Redeploy after changing |
| `401` on dashboard API calls | Backend `BETTER_AUTH_URL` must be the **frontend** URL |
| Login fails with `Topology is closed` / server selection timeout | Atlas Network Access does not allow your IP (use `0.0.0.0/0`, permanent) |
| Google button does nothing | Missing `GOOGLE_CLIENT_ID/SECRET`, or redirect URI not added in Google Cloud Console |
| Image upload fails | Backend Cloudinary keys are wrong or missing |
| AI chat says it could not respond | Backend AI key or model name is wrong. Check the backend logs |
| Payment cannot start | Check the SSLCommerz store ID and password on the backend |
| Page still old after an env change | Redeploy, then hard refresh (`Ctrl+Shift+R`) |

---

## 📁 Project structure

```
src/
  app/
    (public)/        Home, About, Services, Waste Categories, Privacy, Terms
    (auth)/          Login, Register
    dashboard/       Customer dashboard
    operator/        Operator dashboard
    admin/           Admin dashboard
    api/auth/        Better Auth route handler
  components/
    ui/              shadcn/ui components
    layout/          Navbar, dashboard shell, role guard, notification bell
    shared/          Tables, charts, forms, status badges, image upload, theme toggle
    home/            Hero image and illustration
    requests/        Status timeline, request items table
    ai/              Chatbot widget
  hooks/             use-query, use-role
  lib/               auth, auth-client, api (Bearer token), validations (Zod), constants, format
  types/             Shared TypeScript types
  proxy.ts           Redirects unauthenticated users to /login
public/images/       hero.jpg (your hero photo)
```

---

## 🔌 API contract

The frontend expects the Express API at `NEXT_PUBLIC_API_URL`. Responses use `{ success, message?, data }`. Paginated lists return `data = { items, meta: { page, limit, total, totalPages } }`.

| Area | Endpoints |
| --- | --- |
| Public | `GET /categories`, `GET /areas`, `POST /ai/chat` |
| Any user | `GET/PATCH /users/me`, `GET /notifications`, `PATCH /notifications/read-all`, `PATCH /notifications/:id/read`, `POST /uploads/image`, `GET /recycling-centers` |
| Customer | `GET /customer/stats`, `POST /requests`, `GET /requests/my`, `GET /requests/:id`, `PATCH /requests/:id/cancel`, `POST /payments/session`, `GET /payments/my` |
| Operator | `GET /operator/stats`, `GET /operator/requests[/:id]`, `PATCH /operator/requests/:id/{schedule,collect,recycling,complete}` |
| Admin | `GET /admin/stats`, `GET /admin/requests[/:id]`, `PATCH /admin/requests/:id/{approve,reassign,reject,cancel}`, categories / areas / operators CRUD |

The backend verifies the JWT with Better Auth's JWKS (`{BETTER_AUTH_URL}/api/auth/jwks`), enforces roles and ownership on every route, calculates fees, and verifies payments with the gateway server-side. Full details are in the backend README.

---

## 🔒 Security notes

- Never commit your `.env` file or any API keys. If a key is ever shared by mistake, delete it and create a new one.
- Frontend route guards are a convenience; **the Express API is the real security boundary**.
- Payment status is always read from the backend, never from the redirect URL.

---

## 📄 License

For learning and portfolio use. Add your own license here if needed (for example MIT).
