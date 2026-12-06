import { useEffect, useRef } from 'react';
import Table from 'react-bootstrap/Table';
import { formatDistance, formatDuration } from '../places';

export default function PlaceTable({ places, selectedId, loadingTimes, onSelect }) {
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
            <th scope="col">Name</th>
            <th scope="col">Address</th>
            <th scope="col">Distance</th>
            <th scope="col">Time</th>
          </tr>
        </thead>
        <tbody>
          {places.map((place) => (
            <tr key={place.id} className={place.id === selectedId ? 'table-primary' : undefined} onClick={() => onSelect(place)}>
              <td>{place.number}</td>
              <td>
                <button type="button" className="place-name" aria-pressed={place.id === selectedId}>{place.name}</button>
                <small>{place.type}</small>
              </td>
              <td>{place.address}</td>
              <td>{loadingTimes ? '…' : formatDistance(place.distance)}</td>
              <td className="text-nowrap">{loadingTimes ? '…' : formatDuration(place.duration)}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
