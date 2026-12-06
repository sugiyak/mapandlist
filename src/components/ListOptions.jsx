import Form from 'react-bootstrap/Form';

export default function ListOptions({ genres, total, genre, onGenre, order, onOrder }) {
  return (
    <div className="list-options">
      <Form.Select aria-label="Genre" value={genre} onChange={(e) => onGenre(e.target.value)} disabled={genres.length < 2}>
        <option value="">All genres ({total})</option>
        {genres.map(([name, count]) => <option key={name} value={name}>{name} ({count})</option>)}
      </Form.Select>
      <Form.Select aria-label="Sort by" value={order} onChange={(e) => onOrder(e.target.value)}>
        <option value="nearest">Nearest first</option>
        <option value="fastest">Fastest to reach</option>
        <option value="name">Name</option>
      </Form.Select>
    </div>
  );
}
