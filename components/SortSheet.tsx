import type { SortKey } from '../data/types';
import { RadioRow } from './Radio';
import { Sheet } from './Sheet';

const options: { id: SortKey; label: string }[] = [
  { id: 'recommended', label: 'Recommended' },
  { id: 'price', label: 'Lowest price' },
  { id: 'rating', label: 'Highest rated' },
  { id: 'beach', label: 'Closest to the beach' },
];

type Props = { isOpen: boolean; value: SortKey; onChange: (value: SortKey) => void; onClose: () => void };

export function SortSheet({ isOpen, value, onChange, onClose }: Props) {
  return (
    <Sheet isOpen={isOpen} onClose={onClose} title="Sort" detent="medium">
      {options.map((option) => (
        <RadioRow
          key={option.id}
          label={option.label}
          isInSheet
          isSelected={option.id === value}
          onPress={() => {
            onChange(option.id);
            onClose();
          }}
        />
      ))}
    </Sheet>
  );
}
