// Free OpenStreetMap services. None of them needs an API key.
//   Photon (komoot):  finds places by name or kind
//   Nominatim (OSMF): genre, opening hours and other details of those places
//   OSRM (FOSSGIS):   travel times and routes
import { tagsFor } from './categories.js';
import { boxAround, toPlaces } from './places.js';

const PHOTON = 'https://photon.komoot.io';
const NOMINATIM = 'https://nominatim.openstreetmap.org';
const OSRM = 'https://routing.openstreetmap.de';
const SEARCH_KM = 10;

// Answers are kept until the page is closed: switching back to a travel mode is instant,
// and the free services get fewer requests
const answers = new Map();

async function getJson(url, signal) {
  if (answers.has(url)) return answers.get(url);
  const timeout = AbortSignal.timeout(25000);
  const response = await fetch(url, { signal: signal ? AbortSignal.any([signal, timeout]) : timeout });
  if (response.status === 429) throw new Error('The free map service is busy. Please wait a moment and try again.');
  if (!response.ok) throw new Error('The map service did not answer. Please try again.');
  const answer = await response.json();
  answers.set(url, answer);
  return answer;
}

export async function findOrigin(query, signal) {
  const { features } = await getJson(`${PHOTON}/api/?${new URLSearchParams({ q: query, limit: 1 })}`, signal);
  if (!features.length) return null;
  const { properties: p, geometry } = features[0];
  const [lng, lat] = geometry.coordinates;
  const label = [...new Set([p.name ?? [p.housenumber, p.street].filter(Boolean).join(' '), p.city, p.state, p.country])];
  return { lat, lng, label: label.filter(Boolean).join(', ') };
}

export async function findPlaces(query, origin, signal) {
  const params = new URLSearchParams({ lat: origin.lat, lon: origin.lng, limit: 40 });
  const tags = tagsFor(query);
  if (tags) {
    params.set('radius', SEARCH_KM);
    tags.forEach((tag) => params.append('osm_tag', tag));
  } else {
    params.set('q', query);
    params.set('bbox', boxAround(origin, SEARCH_KM));
  }
  const { features } = await getJson(`${PHOTON}/${tags ? 'reverse' : 'api/'}?${params}`, signal);
  return toPlaces(features, origin);
}

// One request for every place at once. Returns { place id: its OpenStreetMap tags }.
// Nominatim allows one request a second for the whole site, so call this once per search, never while typing:
// https://operations.osmfoundation.org/policies/nominatim/
export async function getTags(places, signal) {
  const params = new URLSearchParams({ osm_ids: places.map((p) => p.id).join(), format: 'jsonv2', extratags: 1, addressdetails: 0 });
  const found = await getJson(`${NOMINATIM}/lookup?${params}`, signal);
  return Object.fromEntries(found.map((p) => [`${p.osm_type[0].toUpperCase()}${p.osm_id}`, p.extratags ?? {}]));
}

const coordinates = (points) => points.map(({ lng, lat }) => `${lng.toFixed(5)},${lat.toFixed(5)}`).join(';');

// One request for every place at once. Returns [{ distance (m), duration (s) }], null where there is no way.
export async function getTravelTimes(origin, places, mode, signal) {
  const url = `${OSRM}/routed-${mode}/table/v1/driving/${coordinates([origin, ...places])}?sources=0&annotations=duration,distance`;
  const { distances, durations } = await getJson(url, signal);
  return places.map((_, i) => ({ distance: distances[0][i + 1], duration: durations[0][i + 1] }));
}

// The line to draw on the map, as [lat, lng] points
export async function getRoute(origin, place, mode, signal) {
  const url = `${OSRM}/routed-${mode}/route/v1/driving/${coordinates([origin, place])}?overview=full&geometries=geojson`;
  const { routes } = await getJson(url, signal);
  return routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
}
