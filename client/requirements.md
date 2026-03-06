## Packages
framer-motion | Page transitions, staggering animations, and cyber-themed reveals
react-leaflet | Map visualization for IP lookups
leaflet | Core map library required by react-leaflet
@types/leaflet | TypeScript definitions for Leaflet

## Notes
The backend API exposes various OSINT endpoints under /api/lookup/*
Responses are expected to be JSON. If map coordinates (lat/lon) are present in the IP lookup response, they will be mapped.
