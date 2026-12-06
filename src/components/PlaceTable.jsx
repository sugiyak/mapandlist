import { useEffect, useRef } from 'react';
import Table from 'react-bootstrap/Table';
import { reviewsUrl } from '../details';
import { formatDistance, formatDuration } from '../places';

// a link inside a row opens its page without also selecting the row
const OutLink = ({ href, label, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} onClick={(e) => e.stopPropagation()}>{children}</a>
);

export default function PlaceTable({ places, selectedId, loadingTimes, loadingDetails, onSelect }) {
  const box = useRef(null);

  // choosing a marker on the map brings its row into view
  useEffect(() => {
    box.current?.querySelector('.table-primary')?.scrollIntoView({ block: 'nearest' });
  }, [selectedId]);

  return (
    <div className="results" ref={box}>
      <Table striped hover className="mb-0">
        <thead>
          <tr>
            <th scope="col">No.</th>
            <th scope="col">Place</th>
            <th scope="col">Genre</th>
            <th scope="col">Hours</th>
            <th scope="col">Travel</th>
          </tr>
        </thead>
        <tbody>
          {places.map((place) => (
            <tr key={place.id} className={place.id === selectedId ? 'table-primary' : undefined} onClick={() => onSelect(place)}>
              <td>{place.number}</td>
              <td>
                <button type="button" className="place-name" aria-pressed={place.id === selectedId}>{place.name}</button>
                <small>{place.address}</small>
                {place.features.length > 0 && <small className="features">{place.features.join(' · ')}</small>}
                <small className="links">
                  <OutLink href={reviewsUrl(place)} label={`Reviews of ${place.name} on Google Maps`}>Reviews</OutLink>
                  {place.website && <OutLink href={place.website} label={`Website of ${place.name}`}>Website</OutLink>}
                </small>
              </td>
              <td>{loadingDetails ? '…' : place.genres.join(', ')}</td>
              <td className="hours">
                {loadingDetails ? '…' : place.hours.length ? place.hours.map((line, i) => <div key={i}>{line}</div>) : <span className="unknown">–</span>}
              </td>
              <td className="travel">
                {loadingTimes ? '…' : <><strong>{formatDuration(place.duration)}</strong><small>{formatDistance(place.distance)}</small></>}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
