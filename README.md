# GeoApp MVP (GIS 3D)

MVP for a 3D GIS platform focused on surface + subsurface technical projects.

## Stack

- Frontend: React + Vite + TypeScript + Zustand + CesiumJS
- Backend scaffold: FastAPI + PostgreSQL/PostGIS (not implemented)

## Run the frontend

```
npm install
npm run dev
```

## Cesium assets

If Cesium World Terrain is not loading, set an access token:

```
VITE_CESIUM_TOKEN=your_token_here
```

## Models

Place `.glb` files in `public/models` and load them with **Add Model**.

## Project JSON

- **Save Project** downloads the full scene to JSON.
- **Load Project** restores the saved scene from JSON.

## Backend scaffold

See `backend/README.md` for the placeholder FastAPI setup.

## Future improvements

- Object snapping, gizmos, and drag handles
- Better editing UI for vertices and model transforms
- Layer visibility toggles and grouping
- Persist projects in PostgreSQL/PostGIS
- Auth and multi-user collaboration
