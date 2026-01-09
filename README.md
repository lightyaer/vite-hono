# Vite + Hono + oRPC Todo App

A full-stack TypeScript todo application with:

- **Vite** - Fast frontend build tool with React
- **Hono** - Lightweight, ultrafast web framework for the API
- **oRPC** - End-to-end type-safe RPC for full-stack TypeScript

## Project Structure

```
src/
├── client/          # React frontend
│   ├── App.tsx      # Main todo component
│   ├── main.tsx     # React entry point
│   ├── orpc.ts      # oRPC client setup
│   └── styles.css   # Styling
├── server/          # Hono backend
│   ├── index.ts     # Server entry point
│   └── router.ts    # oRPC router with todo procedures
└── shared/          # Shared types
    └── contract.ts  # Zod schemas for type safety
```

## Development

```bash
# Install dependencies
npm install

# Start dev server (client + API on same port)
npm run dev
```

Open [http://localhost:5034](http://localhost:5034) - Both Vite and Hono run on the same port.

## Production

```bash
# Build for production
npm run build

# Start production server
npm run start
```

The production server serves both the static React app and the API from port 5034.

## Features

- ✅ Create, toggle, and delete todos
- ✅ Full-stack type safety with oRPC
- ✅ React Query for data fetching and caching
- ✅ Beautiful dark theme UI
- ✅ In-memory storage (todos persist during server runtime)

## Tech Stack

- **Frontend**: React 18, TanStack Query, Vite
- **Backend**: Hono, Node.js
- **Type Safety**: oRPC, Zod, TypeScript

