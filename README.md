# Pokémon Collections

A full-stack web application for creating and managing Pokémon collections. Browse all Pokémon from the PokéAPI, build custom lists, and share them via JSON files.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | NestJS, TypeScript |
| Database | MongoDB, Mongoose |
| Styling | Tailwind CSS, CSS custom properties |
| Infrastructure | Docker, Docker Compose |

## Setup

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- MongoDB: localhost:27017

No additional configuration required.

## Project Structure

```
pokemon-collections/
├── backend/
│   ├── src/
│   │   ├── lists/          # List CRUD — controller, service, schema, DTO
│   │   ├── pokemon/        # PokeAPI proxy — controller, service
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/            # API client (typed fetch wrapper)
│   │   ├── components/     # Button, Input, Card, TypeBadge, PageGlow
│   │   ├── hooks/          # useDeviceId
│   │   ├── pages/          # HomePage, CreatePage, ListDetailPage
│   │   └── main.tsx
│   ├── Dockerfile
│   └── package.json
└── docker-compose.yml
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/pokemon` | Paginated list with full details (`?offset=0&limit=40`) |
| GET | `/pokemon/names` | All 1302 Pokémon names + IDs (lightweight) |
| GET | `/pokemon/:name` | Single Pokémon details by name |
| GET | `/lists?deviceId=` | All lists for a device |
| GET | `/lists/:id` | Single list by ID |
| POST | `/lists` | Create a new list |
| DELETE | `/lists/:id` | Delete a list |

## Architecture Decisions

### NestJS (Backend)
Chosen for its structured, modular architecture and built-in support for validation via `class-validator`. Decorators make DTOs and validation rules declarative and easy to maintain. The module system (PokemonModule, ListsModule) keeps concerns cleanly separated.

### React + Vite (Frontend)
Vite provides near-instant HMR and fast production builds. React's component model fits the UI perfectly — reusable cards, sticky panels, and shared design tokens via CSS custom properties. No heavy state management library needed for this scope.

### MongoDB (Database)
Pokémon list data is naturally JSON-shaped (nested arrays, flexible Pokémon entries), making MongoDB a natural fit. No rigid schema migrations are needed as the data structure evolves. Mongoose adds schema validation and typed queries on top.

### deviceId in localStorage
Simple device-based ownership without requiring user authentication. A UUID v4 is generated on first load and persisted in `localStorage`. All list operations are scoped to this ID, giving users their own view without a login flow.

### JSON File Format
Human-readable and easy to parse. The format mirrors the internal data model exactly, making upload/download straightforward with no transformation logic. Users can inspect and edit files manually if needed.

### Pokémon Catalogue Search Strategy
On page load, two requests fire in parallel:
1. First 40 Pokémon with full details (sprite, weight, types) — displayed immediately
2. All 1302 names + IDs in a single lightweight request — used as a search index

A `Map<id, PokemonEntry>` cache accumulates details over time. When the user searches, names are filtered client-side across all 1302 instantly. Pokémon already in the cache are shown immediately; missing details are fetched on demand and cached for future queries.

This approach balances fast initial render, full search coverage across all 1302 Pokémon, and minimal redundant network requests.
