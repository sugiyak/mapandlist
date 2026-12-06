# Mapper

**[Try it live](https://sugiyak.github.io/mapandlist/)**

Compare nearby places without Google Maps. Mapper lists up to 20 places side by side with their genre, opening hours and travel time, and exports the list for Excel. It uses open data and needs no account.

1. Pick a starting point (type one, or use your location).
2. Search for a kind of place ("restaurants") or a name ("sushi"), within 10 km.
3. Compare genre, opening hours and extras such as vegan options or free entry. Filter by genre and sort the list.
4. Switch between driving, cycling and walking to compare distances and times.
5. Click a place to see the route, open its reviews on Google Maps, or download the list as a CSV file.

## How it works

A React app with no backend and no API keys. The browser calls four free services built on OpenStreetMap data:

| Service | Used for |
|---|---|
| [OpenStreetMap](https://www.openstreetmap.org) | Map images |
| [Photon](https://photon.komoot.io) | Finding places and addresses |
| [Nominatim](https://nominatim.org) | Genre, opening hours and other details (one request per search) |
| [OSRM by FOSSGIS](https://routing.openstreetmap.de) | Travel times (one request for all 20 places) and routes |

They are shared public services meant for light use, so an answer can take around 10 seconds at busy times. Nominatim's [usage policy](https://operations.osmfoundation.org/policies/nominatim/) allows at most one request per second for the whole site and no search-as-you-type. A busier site would need its own server or a paid service.

The details are only as complete as OpenStreetMap: volunteers add them, so some places have no hours or genre. OpenStreetMap has no star ratings, so each place links to its Google Maps page instead.

The first version used the Google Maps API. Version 1.0 moved to OpenStreetMap so the app runs without billing or keys.

## Run it

```bash
npm install
npm run dev
```

`npm test` runs the tests. Every push to `master` publishes the app to GitHub Pages.
