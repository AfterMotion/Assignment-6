# VoltGrid Client (Frontend)

React + TypeScript + Redux Toolkit (RTK Query) + Tailwind CSS frontend for the Electric Gadgets Management Dashboard.

## Technology Stack

- **React 18** + **TypeScript** + **Vite**
- **Redux Toolkit** & **RTK Query** (`createApi`, tag-based cache invalidation, `refetchOnFocus`, `refetchOnReconnect`)
- **React Router DOM v7**
- **Tailwind CSS v4**
- **Recharts** for Daily/Weekly/Monthly/Yearly revenue charts
- **Lucide React** icons & **Sonner** toast notifications

## Environment Variables

Create `client/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Scripts

- `npm run dev` - Start development server on port 5173
- `npm run typecheck` - Run TypeScript type checks
- `npm run build` - Build production bundle into `dist/`
- `npm run preview` - Preview production build locally
