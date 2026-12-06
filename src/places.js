// Helpers that turn the map services' answers into what the app shows. No network calls here.

export const MAX_PLACES = 20;

const toRad = (deg) => (deg * Math.PI) / 180;

// straight-line distance in metres
export function distanceBetween(a, b) {
  const h =
    Math.sin(toRad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(toRad(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

// west,south,east,north around a point
export function boxAround({ lat, lng }, km) {
  const dLat = km / 111.32;
  const dLng = km / (111.32 * Math.max(Math.cos(toRad(lat)), 0.01));
  return [lng - dLng, lat - dLat, lng + dLng, lat + dLat].map((n) => n.toFixed(5)).join(',');
}

export function addressOf(p) {
  const street = [p.housenumber, p.street].filter(Boolean).join(' ');
  const region = [p.state, p.postcode].filter(Boolean).join(' ');
  return [street, p.city ?? p.town ?? p.village ?? p.district, region].filter(Boolean).join(', ');
}

// nearest named places first, without the duplicates OpenStreetMap sometimes has for one business
export function toPlaces(features, origin) {
  const found = [];
  features
    .filter((f) => f.properties.name)
    .map(({ properties: p, geometry }) => {
      const [lng, lat] = geometry.coordinates;
      return {
        id: `${p.osm_type}${p.osm_id}`,
        name: p.name,
        type: (p.osm_value === 'yes' ? p.osm_key : p.osm_value).replaceAll('_', ' '),
        address: addressOf(p),
        lat,
        lng,
      };
    })
    .sort((a, b) => distanceBetween(origin, a) - distanceBetween(origin, b))
    .forEach((place) => {
      const isDuplicate = found.some((f) => f.name === place.name && distanceBetween(f, place) < 60);
      if (!isDuplicate) found.push(place);
    });
  return found.slice(0, MAX_PLACES).map((place, i) => ({ ...place, number: i + 1 }));
}

export function formatDistance(metres) {
  if (metres == null) return '–';
  return `${(metres / 1000).toFixed(1)} km (${(metres / 1609.344).toFixed(1)} mi)`;
}

export function formatDuration(seconds) {
  if (seconds == null) return '–';
  const minutes = Math.max(1, Math.round(seconds / 60));
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}
