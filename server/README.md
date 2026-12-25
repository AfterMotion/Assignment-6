# VoltGrid Server (Backend API)

Modular Express + TypeScript + Mongoose + JWT + Zod backend for the Electric Gadgets Management Dashboard.

## Modular Architecture

```text
src/
  app.ts
  server.ts
  app/
    config/         # Environment & MongoDB connection (with dev embedded fallback)
    errors/         # AppError & global Zod/Mongoose/JWT error handler
    middlewares/    # JWT auth guard & Zod request validator
    modules/
      auth/         # Register, login, profile
      gadget/       # CRUD, 10+ filter query builder, bulk delete
      sale/         # Checkout transactions, zero-stock cleanup, period analytics
    routes/         # API route registry
    seed/           # Initial Manager/User accounts, gadgets, and sales records
    utils/          # catchAsync & standardized sendResponse
```

## Environment Variables

Create `server/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/voltgrid-gadgets
USE_MEMORY_DB=auto
JWT_ACCESS_SECRET=replace_with_a_strong_random_secret
JWT_ACCESS_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

## Scripts

- `npm run dev` - Start development server with `tsx watch`
- `npm run typecheck` - Run TypeScript type checks
- `npm run build` - Compile TypeScript to `dist/`
- `npm start` - Run compiled production server
