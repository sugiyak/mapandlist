import { useEffect, useRef, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import ProgressBar from 'react-bootstrap/ProgressBar';
import { Download } from 'react-bootstrap-icons';
import { findOrigin, findPlaces, getRoute, getTags, getTravelTimes } from './api';
import { downloadCsv } from './csv';
import { countGenres, sortPlaces, toDetails } from './details';
import ListOptions from './components/ListOptions';
import PlaceMap from './components/PlaceMap';
import PlaceTable from './components/PlaceTable';
import SearchBox from './components/SearchBox';
import TravelModes from './components/TravelModes';

const START = { lat: 47.6038, lng: -122.3301, label: 'Seattle, Washington, United States' };
const EXAMPLES = ['Restaurants', 'Coffee', 'Museums', 'Parks'];

export default function App() {
  const [origin, setOrigin] = useState(START);
  const [originText, setOriginText] = useState(START.label);
  const [query, setQuery] = useState('');
  const [places, setPlaces] = useState([]);
  const [tags, setTags] = useState(null); // OpenStreetMap tags by place id, null while loading
  const [genre, setGenre] = useState(''); // '' shows every genre
  const [order, setOrder] = useState('nearest');
  const [mode, setMode] = useState('car');
  const [selectedId, setSelectedId] = useState(null);
  const [route, setRoute] = useState(null);
  const [loading, setLoading] = useState(null); // 'search', 'times' or null
  const [message, setMessage] = useState(null);

  // Starting a new search cancels the one before it, so an old answer can't replace a newer one
  const search = useRef(null);
  const line = useRef(null);
  useEffect(() => () => { search.current?.abort(); line.current?.abort(); }, []);

  async function run(work) {
    search.current?.abort();
    line.current?.abort();
    const { signal } = (search.current = new AbortController());
    setMessage(null);
    setRoute(null);
    setSelectedId(null);
    try {
      await work(signal);
    } catch (error) {
      if (!signal.aborted) {
        setMessage(error.name === 'TimeoutError' || error instanceof TypeError
          ? 'The map service did not answer. Please try again.' : error.message);
      }
    } finally {
      if (!signal.aborted) setLoading(null);
    }
  }

  // The list is still useful without the details, so it doesn't wait for them
  async function loadTags(list, signal) {
    try {
      const found = await getTags(list, signal);
      if (!signal.aborted) setTags(found);
    } catch {
      if (signal.aborted) return;
      setTags({});
      setMessage('Could not load genres and opening hours. Travel times still work.');
    }
  }

  async function loadTimes(from, list, by, signal) {
    setLoading('times');
    if (!tags || list !== places) loadTags(list, signal);
    setPlaces(list.map((p) => ({ ...p, distance: undefined, duration: undefined })));
    const times = await getTravelTimes(from, list, by, signal);
    if (!signal.aborted) setPlaces(list.map((p, i) => ({ ...p, ...times[i] })));
  }

  async function loadPlaces(text, from, signal) {
    setLoading('search');
    setPlaces([]);
    setTags(null);
    setGenre('');
    const list = await findPlaces(text, from, signal);
    if (signal.aborted) return;
    if (!list.length) {
      setMessage(`Nothing found for “${text}” within 10 km. Try another word or starting point.`);
      return;
    }
    await loadTimes(from, list, mode, signal);
  }

  function searchPlaces(text) {
    const wanted = text.trim();
    if (wanted) run((signal) => loadPlaces(wanted, origin, signal));
  }

  function moveOrigin(next, signal) {
    setOrigin(next);
    setOriginText(next.label);
    return query.trim() ? loadPlaces(query.trim(), next, signal) : setPlaces([]);
  }

  function searchOrigin(text) {
    const wanted = text.trim();
    if (!wanted) return;
    run(async (signal) => {
      setLoading('search');
      const found = await findOrigin(wanted, signal);
      if (signal.aborted) return;
      if (found) await moveOrigin(found, signal);
      else setMessage(`Could not find “${wanted}”.`);
    });
  }

  function locateMe() {
    if (!navigator.geolocation) return setMessage('This browser cannot share your location.');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => run((signal) => moveOrigin({ lat: coords.latitude, lng: coords.longitude, label: 'My location' }, signal)),
      () => setMessage('Your location is not available. Type a starting point instead.'),
    );
  }

  function changeMode(next) {
    setMode(next);
    if (places.length) run((signal) => loadTimes(origin, places, next, signal));
  }

  async function selectPlace(place) {
    line.current?.abort();
    setRoute(null);
    if (place.id === selectedId) return setSelectedId(null);
    setSelectedId(place.id);
    const { signal } = (line.current = new AbortController());
    try {
      const points = await getRoute(origin, place, mode, signal);
      if (!signal.aborted) setRoute(points);
    } catch {
      if (!signal.aborted) setMessage(`Could not load the route to ${place.name}.`);
    }
  }

  function changeGenre(next) {
    line.current?.abort();
    setRoute(null);
    setSelectedId(null);
    setGenre(next);
  }

  const detailed = places.map((p) => ({ ...p, ...toDetails(tags?.[p.id] ?? {}, p.type) }));
  const shown = genre ? detailed.filter((p) => p.genres.includes(genre)) : detailed;
  const sorted = sortPlaces(shown, order);

  return (
    <>
      <PlaceMap origin={origin} places={shown} selectedId={selectedId} route={route} onSelect={selectPlace} />
      <main className="panel">
        <h1 className="visually-hidden">Mapper</h1>
        <SearchBox label="Starting point" placeholder="Starting point" value={originText}
          onChange={setOriginText} onSearch={searchOrigin} onLocate={locateMe} />
        <SearchBox label="What to find" placeholder="What to find, e.g. restaurants or sushi" value={query}
          onChange={setQuery} onSearch={searchPlaces} busy={loading === 'search'} />

        {!places.length && !loading && (
          <div className="examples">
            {EXAMPLES.map((word) => (
              <Button key={word} size="sm" variant="light" onClick={() => { setQuery(word); run((signal) => loadPlaces(word, origin, signal)); }}>
                {word}
              </Button>
            ))}
          </div>
        )}

        {message && <Alert variant="warning" dismissible onClose={() => setMessage(null)}>{message}</Alert>}

        {places.length > 0 && (
          <>
            <TravelModes mode={mode} onChange={changeMode} />
            <ListOptions genres={tags ? countGenres(detailed) : []} total={places.length}
              genre={genre} onGenre={changeGenre} order={order} onOrder={setOrder} />
            {loading === 'times' && <ProgressBar animated now={100} label="Calculating travel times…" />}
            <PlaceTable places={sorted} selectedId={selectedId} loadingTimes={loading === 'times'} loadingDetails={!tags} onSelect={selectPlace} />
            <Button variant="success" className="download" disabled={loading !== null || !tags} onClick={() => downloadCsv(sorted)}>
              <Download aria-hidden="true" /> Download for Excel (CSV)
            </Button>
          </>
        )}
      </main>
    </>
  );
}
