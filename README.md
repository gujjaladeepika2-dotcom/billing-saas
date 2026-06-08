# Role-Based SaaS Billing Portal

A MERN starter for a SaaS billing portal with JWT auth, role-based API access, MongoDB models, a React dashboard, Tailwind UI, pricing plans, invoices, and deployment notes.

## Features

- Express backend APIs
- JWT register/login/me authentication
- Admin, finance, and user roles
- MongoDB models for users, plans, subscriptions, and invoices
- Protected billing dashboard API
- Role-gated plan creation and subscription changes
- Admin dashboard can create new plans
- React frontend with Tailwind UI
- Dashboard metrics, pricing plans, invoice list, and role matrix

## Run Locally

1. Copy environment values:

```powershell
Copy-Item .env.example .env
```

2. Install root backend dependencies:

```powershell
npm install
```

3. Install client dependencies:

```powershell
npm --prefix client install
```

4. Start MongoDB locally, then run the API:

```powershell
npm run dev
```

5. Start the React app in another terminal:

```powershell
npm run client
```

API: `http://localhost:5000`

React: `http://localhost:5173`
Static demo portal: `http://localhost:5000/demo`
## API Routes

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/billing/plans`
- `GET /api/billing/dashboard`
- `POST /api/billing/plans` admin only
- `PUT /api/billing/subscription` admin and finance only
- `GET /api/portal` demo portal data
- `POST /api/checkout` demo billing actions

## Deployment

1. Build the React client:

```powershell
npm --prefix client run build
```

2. Set production environment variables:

```text
PORT=5000
MONGO_URI=<your MongoDB Atlas URI>
JWT_SECRET=<long random secret>
CLIENT_URL=<your deployed frontend URL>
```

3. Deploy the Express app to Render, Railway, Fly.io, or a VPS.

## GitHub Push

```powershell
git init
git add .
git commit -m "Add role-based SaaS billing portal MERN starter"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```
