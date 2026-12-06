const columns = [
  ['No.', (p) => p.number],
  ['Name', (p) => p.name],
  ['Genre', (p) => p.genres.join(', ')],
  ['Address', (p) => p.address],
  ['Distance (km)', (p) => (p.distance == null ? '' : (p.distance / 1000).toFixed(2))],
  ['Duration (min)', (p) => (p.duration == null ? '' : Math.max(1, Math.round(p.duration / 60)))],
  ['Opening hours', (p) => p.hours.join('; ')],
  ['Good to know', (p) => p.features.join(', ')],
  ['Website', (p) => p.website],
  ['Latitude', (p) => p.lat],
  ['Longitude', (p) => p.lng],
];

function cell(value) {
  let text = String(value ?? '');
  // place names come from a public map: stop Excel from running one as a formula
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function toCsv(places) {
  const rows = [columns.map(([title]) => title), ...places.map((p) => columns.map(([, get]) => get(p)))];
  return rows.map((row) => row.map(cell).join(',')).join('\r\n');
}

export function downloadCsv(places) {
  // the first character (a byte order mark) tells Excel the file is UTF-8, so Japanese names stay readable
  const url = URL.createObjectURL(new Blob(['﻿', toCsv(places)], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'places.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
