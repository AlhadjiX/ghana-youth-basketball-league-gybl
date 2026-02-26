import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useGetAllSeasons } from '../hooks/useQueries';

interface SeasonSelectorProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export default function SeasonSelector({ value, onChange, className }: SeasonSelectorProps) {
  const { data: seasons = [], isLoading } = useGetAllSeasons();

  if (isLoading) {
    return <div className="h-10 w-32 bg-muted animate-pulse rounded-md" />;
  }

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className={className}>
        <SelectValue placeholder="Select season" />
      </SelectTrigger>
      <SelectContent>
        {seasons.map((season) => (
          <SelectItem key={season.id.toString()} value={season.id.toString()}>
            {season.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
