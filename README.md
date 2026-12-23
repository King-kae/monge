# Monge 🍔

A multi-vendor food ordering platform. Vendors register their business and manage food categories and menus. Customers browse vendors, add items to a cart, and place orders.

**Live demo:** [your-vercel-url] · **API docs (Swagger):** [your-render-url]/docs

> The API runs on a free tier and sleeps when idle. The first request can take 30–60 seconds to wake it.

## Features
- Role-based accounts: customer, vendor and admin
- JWT authentication with route guards and role checks
- Vendor onboarding, categories and menu management *(in progress)*
- Browse and search vendors and menus *(planned)*
- Cart, checkout and order tracking *(planned)*
- Paystack payments with webhook verification *(planned)*

## Tech stack
| Layer | Tech |
|---|---|
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS |
| Backend | NestJS, TypeScript, REST API, Swagger |
| Database | MongoDB Atlas, Mongoose |
| Auth | JWT, Passport, bcrypt |
| Hosting | Vercel (web), Render (API) |

## Project structure
```
monge/
  apps/
    web/   Next.js frontend
    api/   NestJS backend
```

## Design decisions
- **Order items are stored as snapshots** (name and price at purchase time), so later menu edits never change past orders.
- **Prices are integers in kobo** to avoid floating-point errors.
- **Totals are calculated on the server** from database prices, never from client input.
- **Role checks run in NestJS guards**, and vendors can only modify their own business data.

## Run locally
Requirements: Node.js 20+, a MongoDB Atlas connection string.

**API**
```bash
cd apps/api
cp .env.example .env     # fill in your values
npm install
npm run start:dev        # http://localhost:4000, docs at /docs
```

**Web**
```bash
cd apps/web
npm install
npm run dev              # http://localhost:3000
```

### Environment variables
`apps/api/.env`
```
PORT=4000
MONGODB_URI=
JWT_SECRET=
WEB_URL=http://localhost:3000
```
`apps/web/.env.local`
```
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
```

## Roadmap
- [x] Project setup, schemas, JWT auth with roles
- [ ] Vendor onboarding and menu management
- [ ] Customer browsing, cart and checkout
- [ ] Vendor order management
- [ ] Paystack payments
- [ ] Tests and CI

## Author
**Kayode Raimi**: [Portfolio](https://kingkae.aarivi.com) · [LinkedIn](#) · [X](#)
