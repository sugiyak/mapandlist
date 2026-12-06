import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import InputGroup from 'react-bootstrap/InputGroup';
import Spinner from 'react-bootstrap/Spinner';
import { Crosshair, Search, XLg } from 'react-bootstrap-icons';

export default function SearchBox({ label, placeholder, value, onChange, onSearch, onLocate, busy }) {
  return (
    <Form role="search" aria-label={label} onSubmit={(e) => { e.preventDefault(); onSearch(value); }}>
      <InputGroup className="search-box">
        <Form.Control aria-label={label} placeholder={placeholder} value={value} maxLength={120}
          onChange={(e) => onChange(e.target.value)} />
        {onLocate && (
          <Button variant="light" aria-label="Use my location" title="Use my location" onClick={onLocate}><Crosshair /></Button>
        )}
        {value && (
          <Button variant="light" aria-label={`Clear: ${label}`} onClick={() => onChange('')}><XLg /></Button>
        )}
        <Button type="submit" aria-label={`Search: ${label}`}>
          {busy ? <Spinner size="sm" /> : <Search />}
        </Button>
      </InputGroup>
    </Form>
  );
}
