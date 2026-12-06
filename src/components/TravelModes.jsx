import ToggleButton from 'react-bootstrap/ToggleButton';
import ToggleButtonGroup from 'react-bootstrap/ToggleButtonGroup';
import { Bicycle, CarFrontFill, PersonWalking } from 'react-bootstrap-icons';

const modes = [
  { value: 'car', label: 'Drive', Icon: CarFrontFill },
  { value: 'bike', label: 'Cycle', Icon: Bicycle },
  { value: 'foot', label: 'Walk', Icon: PersonWalking },
];

export default function TravelModes({ mode, onChange }) {
  return (
    <ToggleButtonGroup type="radio" name="mode" value={mode} onChange={onChange} className="modes" aria-label="Travel by">
      {modes.map(({ value, label, Icon }) => (
        <ToggleButton key={value} id={`mode-${value}`} value={value} variant={mode === value ? 'primary' : 'light'}>
          <Icon aria-hidden="true" /> {label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
