# Mapper

**[Try it live](https://sugiyak.github.io/mapandlist/)**

Find up to 20 places at once, compare how far each one is, and download the list for Excel.

1. Pick a starting point (type one, or use your location).
2. Search for a kind of place ("restaurants") or a name ("sushi"), within 10 km.
3. Switch between driving, cycling and walking to compare distances and times.
4. Click a place to see the route, or download the whole table as a CSV file.

## How it works

A React app with no backend and no API keys. The browser calls three free services built on OpenStreetMap data:

| Service | Used for |
|---|---|
| [OpenStreetMap](https://www.openstreetmap.org) | Map images |
| [Photon](https://photon.komoot.io) | Finding places and addresses |
| [OSRM by FOSSGIS](https://routing.openstreetmap.de) | Travel times (one request for all 20 places) and routes |

They are shared public services meant for light use, so an answer can take around 10 seconds at busy times.

The first version used the Google Maps API. Version 1.0 moved to OpenStreetMap so the app runs without billing or keys.

## Run it

```bash
npm install
npm run dev
```

`npm test` runs the tests. Every push to `master` publishes the app to GitHub Pages.
