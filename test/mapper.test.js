import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tagsFor } from '../src/categories.js';
import { toCsv } from '../src/csv.js';
import { countGenres, reviewsUrl, sortPlaces, toDetails } from '../src/details.js';
import { boxAround, distanceBetween, formatDistance, formatDuration, toPlaces } from '../src/places.js';

const origin = { lat: 47.6, lng: -122.33 };
const feature = (id, name, lat, lng, extra = {}) => ({
  properties: { osm_type: 'N', osm_id: id, osm_key: 'amenity', osm_value: 'fast_food', name, ...extra },
  geometry: { coordinates: [lng, lat] },
});

test('kinds of places are recognised, names are not', () => {
  assert.deepEqual(tagsFor(' Restaurants '), ['amenity:restaurant']);
  assert.equal(tagsFor('sushi'), null);
});

test('places are sorted by distance, numbered, and cleaned up', () => {
  const places = toPlaces([
    feature(1, 'Far', 47.65, -122.33),
    feature(2, 'Near', 47.601, -122.33, { housenumber: '12', street: 'Pine St', city: 'Seattle', state: 'WA', postcode: '98101' }),
    feature(3, 'Near', 47.6011, -122.33),
    feature(4, undefined, 47.6, -122.33),
  ], origin);
  assert.deepEqual(places.map((p) => [p.number, p.name]), [[1, 'Near'], [2, 'Far']]);
  assert.equal(places[0].address, '12 Pine St, Seattle, WA 98101');
  assert.equal(places[0].type, 'fast food');
});

test('at most 20 places are kept', () => {
  const many = Array.from({ length: 40 }, (_, i) => feature(i, `Place ${i}`, 47.6 + i / 1000, -122.33));
  assert.equal(toPlaces(many, origin).length, 20);
});

test('distances', () => {
  assert.ok(Math.abs(distanceBetween({ lat: 0, lng: 0 }, { lat: 0, lng: 1 }) - 111195) < 10);
  const [west, south, east, north] = boxAround(origin, 10).split(',').map(Number);
  assert.ok(west < origin.lng && east > origin.lng && south < origin.lat && north > origin.lat);
});

test('distance and time are readable, also when there is no route', () => {
  assert.equal(formatDistance(6306), '6.3 km (3.9 mi)');
  assert.equal(formatDuration(1920), '32 min');
  assert.equal(formatDuration(3900), '1 h 5 min');
  assert.equal(formatDuration(5), '1 min');
  assert.equal(formatDistance(null), '–');
  assert.equal(formatDuration(null), '–');
});

test('CSV quotes commas and quotes, and disarms formulas', () => {
  const [, row1, row2] = toCsv([
    { number: 1, name: 'Joe "JJ", Bar', genres: ['Pizza', 'Bar'], hours: ['Mon–Fri 10:00–16:00', 'Sun closed'], features: ['Vegan'], website: 'https://joe.example/', address: '1 A St, Seattle', distance: 1234, duration: 600, lat: 47.6, lng: -122.33 },
    { number: 2, name: '=HYPERLINK("x")', genres: ['Cafe'], hours: [], features: [], website: null, address: '', distance: null, duration: null, lat: 1, lng: 2 },
  ]).split('\r\n');
  assert.equal(row1, '1,"Joe ""JJ"", Bar","Pizza, Bar","1 A St, Seattle",1.23,10,Mon–Fri 10:00–16:00; Sun closed,Vegan,https://joe.example/,47.6,-122.33');
  assert.equal(row2, `2,"'=HYPERLINK(""x"")",Cafe,,,,,,,1,2`);
});

test('OpenStreetMap tags become readable details', () => {
  const details = toDetails({
    cuisine: 'pizza;ice_cream;pizza',
    opening_hours: 'Mo-Th,Su 11:00-14:30,17:00-22:00; Fr off',
    'diet:vegan': 'yes', 'diet:halal': 'no', outdoor_seating: 'yes', fee: 'no',
    website: 'www.example.com/menu',
  }, 'restaurant');
  assert.deepEqual(details, {
    genres: ['Pizza', 'Ice cream'],
    hours: ['Mon–Thu, Sun 11:00–14:30, 17:00–22:00', 'Fri closed'],
    features: ['Vegan', 'Outdoor seating', 'Free entry'],
    website: 'https://www.example.com/menu',
  });
  assert.deepEqual(toDetails({ opening_hours: 'Mo 11:30-14:30,17:30-26:00, Tu-Fr 11:30-24:00' }, 'restaurant').hours,
    ['Mon 11:30–14:30, 17:30–02:00', 'Tue–Fri 11:30–24:00']);
  assert.deepEqual(toDetails({ opening_hours: '24/7' }, 'fast food').hours, ['Open 24 hours']);
  assert.deepEqual(toDetails({}, 'fast food'), { genres: ['Fast food'], hours: [], features: [], website: null });
});

test('only real web addresses become links', () => {
  for (const website of ['javascript:alert(1)', 'data:text/html,x', 'none', '']) {
    assert.equal(toDetails({ website }, 'cafe').website, null);
  }
  assert.equal(new URL(reviewsUrl({ name: 'A&B', address: '1 Pine St' })).searchParams.get('query'), 'A&B, 1 Pine St');
});

test('genres are counted and places sorted', () => {
  const places = [
    { number: 1, name: 'C', genres: ['Pizza'], duration: null },
    { number: 2, name: 'A', genres: ['Ramen', 'Pizza'], duration: 300 },
    { number: 3, name: 'B', genres: ['Ramen', 'Curry'], duration: 100 },
  ];
  assert.deepEqual(countGenres(places), [['Pizza', 2], ['Ramen', 2], ['Curry', 1]]);
  const order = (by) => sortPlaces(places, by).map((p) => p.number);
  assert.deepEqual([order('nearest'), order('fastest'), order('name')], [[1, 2, 3], [3, 2, 1], [2, 3, 1]]);
});
