import { Badge } from './ui/badge';
import { GameStatus } from '../backend';

interface GameStatusBadgeProps {
  status: GameStatus;
}

export default function GameStatusBadge({ status }: GameStatusBadgeProps) {
  const getVariant = () => {
    switch (status) {
      case GameStatus.final_:
        return 'default';
      case GameStatus.live:
        return 'destructive';
      case GameStatus.scheduled:
        return 'secondary';
      default:
        return 'secondary';
    }
  };

  const getLabel = () => {
    switch (status) {
      case GameStatus.final_:
        return 'Final';
      case GameStatus.live:
        return 'Live';
      case GameStatus.scheduled:
        return 'Scheduled';
      default:
        return status;
    }
  };

  return <Badge variant={getVariant()}>{getLabel()}</Badge>;
}
