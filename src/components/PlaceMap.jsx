import { useEffect } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Polyline, TileLayer, Tooltip, ZoomControl, useMap } from 'react-leaflet';

const pin = (className, text = '') =>
  L.divIcon({
    className: `pin ${className}`,
    html: `<svg viewBox="0 0 32 44" aria-hidden="true"><path d="M16 1C7.7 1 1 7.7 1 16c0 11 15 27 15 27s15-16 15-27C31 7.7 24.3 1 16 1z"/></svg><span>${text}</span>`,
    iconSize: [32, 44],
    iconAnchor: [16, 43],
    tooltipAnchor: [0, -40],
  });

const originPin = pin('pin-origin', '●');

// Keeps everything visible, leaving room for the panel that covers the left side on wide screens
function FitView({ origin, places, route }) {
  const map = useMap();
  // travel times arriving should not move the map, so only a different set of places counts as a change
  const ids = places.map((p) => p.id).join();

  useEffect(() => {
    const points = route ?? [origin, ...places].map(({ lat, lng }) => [lat, lng]);
    const panel = window.innerWidth > 800 ? document.querySelector('.panel').getBoundingClientRect().right : 0;
    if (points.length === 1) map.setView(points[0], 13);
    else map.fitBounds(points, { paddingTopLeft: [panel + 40, 60], paddingBottomRight: [40, 40], maxZoom: 16 });
  }, [map, origin, ids, route]);

  useEffect(() => {
    const watcher = new ResizeObserver(() => map.invalidateSize());
    watcher.observe(map.getContainer());
    return () => watcher.disconnect();
  }, [map]);

  return null;
}

export default function PlaceMap({ origin, places, selectedId, route, onSelect }) {
  return (
    <MapContainer className="map" center={origin} zoom={13} zoomControl={false}>
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | Search: <a href="https://photon.komoot.io">Photon</a>, <a href="https://nominatim.org">Nominatim</a> | Routes: <a href="https://routing.openstreetmap.de/about.html">FOSSGIS OSRM</a>'
      />
      <ZoomControl position="bottomright" />
      <FitView origin={origin} places={places} route={route} />
      {route && <Polyline positions={route} pathOptions={{ color: '#0d6efd', weight: 6, opacity: 0.8 }} />}
      <Marker position={origin} icon={originPin} title="Starting point" alt="Starting point" />
      {places.map((place) => (
        <Marker
          key={place.id}
          position={place}
          icon={pin(place.id === selectedId ? 'pin-selected' : '', place.number)}
          alt={`${place.number}. ${place.name}`}
          zIndexOffset={place.id === selectedId ? 1000 : 0}
          eventHandlers={{ click: () => onSelect(place) }}
        >
          <Tooltip direction="top">{place.name}</Tooltip>
        </Marker>
      ))}
    </MapContainer>
  );
}
