// Words that mean "any place of this kind", and the OpenStreetMap tags for them.
// Anything not listed here is searched by name instead.
const categories = [
  { words: ['restaurant', 'restaurants', 'food', 'レストラン'], tags: ['amenity:restaurant'] },
  { words: ['cafe', 'cafes', 'café', 'cafés', 'coffee', 'coffee shop', 'coffee shops', 'カフェ'], tags: ['amenity:cafe'] },
  { words: ['fast food'], tags: ['amenity:fast_food'] },
  { words: ['bar', 'bars', 'pub', 'pubs'], tags: ['amenity:bar', 'amenity:pub'] },
  { words: ['bakery', 'bakeries'], tags: ['shop:bakery'] },
  { words: ['hotel', 'hotels', 'motel', 'motels', 'ホテル'], tags: ['tourism:hotel', 'tourism:motel'] },
  { words: ['museum', 'museums', '美術館', '博物館'], tags: ['tourism:museum'] },
  { words: ['park', 'parks', '公園'], tags: ['leisure:park'] },
  { words: ['gym', 'gyms'], tags: ['leisure:fitness_centre'] },
  { words: ['supermarket', 'supermarkets', 'grocery', 'groceries', 'grocery store', 'grocery stores', 'スーパー'], tags: ['shop:supermarket'] },
  { words: ['pharmacy', 'pharmacies', 'drugstore', 'drugstores'], tags: ['amenity:pharmacy'] },
  { words: ['hospital', 'hospitals', '病院'], tags: ['amenity:hospital'] },
  { words: ['library', 'libraries', '図書館'], tags: ['amenity:library'] },
  { words: ['school', 'schools'], tags: ['amenity:school'] },
  { words: ['bank', 'banks'], tags: ['amenity:bank'] },
  { words: ['gas', 'gas station', 'gas stations'], tags: ['amenity:fuel'] },
  { words: ['cinema', 'cinemas', 'movie theater', 'movie theaters'], tags: ['amenity:cinema'] },
];

export function tagsFor(query) {
  const word = query.trim().toLowerCase();
  return categories.find((c) => c.words.includes(word))?.tags ?? null;
}
