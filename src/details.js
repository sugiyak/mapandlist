// Turns a place's OpenStreetMap tags into the details shown for comparing places. No network calls here.

const DAYS = { Mo: 'Mon', Tu: 'Tue', We: 'Wed', Th: 'Thu', Fr: 'Fri', Sa: 'Sat', Su: 'Sun', PH: 'Holidays', SH: 'School holidays' };

const YES = ['yes', 'only', 'designated'];
const FEATURES = [
  ['diet:vegetarian', YES, 'Vegetarian'],
  ['diet:vegan', YES, 'Vegan'],
  ['diet:halal', YES, 'Halal'],
  ['diet:kosher', YES, 'Kosher'],
  ['diet:gluten_free', YES, 'Gluten-free'],
  ['outdoor_seating', YES, 'Outdoor seating'],
  ['takeaway', YES, 'Takeaway'],
  ['reservation', ['required'], 'Reservation needed'],
  ['fee', ['no'], 'Free entry'],
  ['fee', ['yes'], 'Paid entry'],
  ['internet_access', ['wlan', 'yes'], 'Wi-Fi'],
  ['wheelchair', YES, 'Wheelchair access'],
];

const readable = (word) => {
  const text = word.replaceAll('_', ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

// 'pizza;ice_cream' -> ['Pizza', 'Ice cream']. Without a cuisine, the kind of place is the genre.
export function genresOf(tags, type) {
  const genres = (tags.cuisine ?? '').split(/[;,]/).map(readable).filter(Boolean);
  return genres.length ? [...new Set(genres)] : [readable(type)];
}

// 'Mo-Fr 10:30-16:00; Su off' -> ['Mon–Fri 10:30–16:00', 'Sun closed']
export function hoursOf(text) {
  if (!text) return [];
  if (text.trim() === '24/7') return ['Open 24 hours'];
  return text
    // a new rule starts after ';' or '||', or after ',' when a day follows a time
    .split(/;|\|\||(?<=\d),\s*(?=(?:Mo|Tu|We|Th|Fr|Sa|Su|PH|SH)\b)/)
    .map((rule) => rule
      .replace(/\bMo-Su\b/g, 'Daily')
      .replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH|SH)\b/g, (day) => DAYS[day])
      .replace(/\b(off|closed)\b/g, 'closed')
      // closing after midnight can be written as 26:00, meaning 02:00
      .replace(/\b2[5-9]:/g, (hour) => `0${parseInt(hour, 10) - 24}:`)
      .replace(/\s*-\s*/g, '–')
      .replace(/,\s*/g, ', ')
      .replaceAll('"', '')
      .trim())
    .filter(Boolean);
}

// Anyone can edit the map, so only real web addresses become links
export function websiteOf(tags) {
  const text = (tags.website ?? tags['contact:website'] ?? '').split(';')[0].trim();
  const address = /^[a-z][a-z\d+.-]*:/i.test(text) ? text : `https://${text}`;
  if (!URL.canParse(address)) return null;
  const { protocol, hostname, href } = new URL(address);
  return ['http:', 'https:'].includes(protocol) && hostname.includes('.') ? href : null;
}

export function toDetails(tags, type) {
  return {
    genres: genresOf(tags, type),
    hours: hoursOf(tags.opening_hours),
    features: FEATURES.filter(([key, values]) => values.includes(tags[key])).map(([, , label]) => label),
    website: websiteOf(tags),
  };
}

// Opens the place in Google Maps, where its star rating and reviews are. Needs no API key.
export const reviewsUrl = (place) =>
  `https://www.google.com/maps/search/?${new URLSearchParams({ api: 1, query: [place.name, place.address].filter(Boolean).join(', ') })}`;

// Every genre in the list with how many places have it, most common first
export function countGenres(places) {
  const counts = new Map();
  places.forEach((p) => p.genres.forEach((genre) => counts.set(genre, (counts.get(genre) ?? 0) + 1)));
  return [...counts].sort(([a, x], [b, y]) => y - x || a.localeCompare(b));
}

const orders = {
  nearest: (a, b) => a.number - b.number,
  // places without a route go last
  fastest: (a, b) => (a.duration ?? Infinity) - (b.duration ?? Infinity) || a.number - b.number,
  name: (a, b) => a.name.localeCompare(b.name),
};

export const sortPlaces = (places, order) => [...places].sort(orders[order]);
