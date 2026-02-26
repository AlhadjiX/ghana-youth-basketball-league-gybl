import { Link } from '@tanstack/react-router';
import type { Game, Team } from '../backend';
import { Card, CardContent } from './ui/card';
import GameStatusBadge from './GameStatusBadge';
import { format } from 'date-fns';

interface GameCardProps {
  game: Game;
  homeTeam: Team | null;
  awayTeam: Team | null;
}

export default function GameCard({ game, homeTeam, awayTeam }: GameCardProps) {
  const gameDate = new Date(Number(game.date_time) / 1000000);

  return (
    <Link to="/games/$id" params={{ id: game.id.toString() }}>
      <Card className="hover:shadow-lg transition-shadow cursor-pointer">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm text-muted-foreground">{format(gameDate, 'MMM d, yyyy • h:mm a')}</div>
            <GameStatusBadge status={game.status} />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex-1 flex items-center gap-3">
              <img
                src={homeTeam?.logo_url || '/assets/generated/team-placeholder.dim_256x256.png'}
                alt={homeTeam?.name || 'Home Team'}
                className="w-12 h-12 object-contain"
              />
              <div className="flex-1">
                <div className="font-semibold">{homeTeam?.name || 'TBD'}</div>
                <div className="text-sm text-muted-foreground">{homeTeam?.city}</div>
              </div>
              {game.status === 'final' && <div className="text-2xl font-bold">{game.home_score.toString()}</div>}
            </div>

            <div className="text-muted-foreground font-medium">vs</div>

            <div className="flex-1 flex items-center gap-3 flex-row-reverse">
              <img
                src={awayTeam?.logo_url || '/assets/generated/team-placeholder.dim_256x256.png'}
                alt={awayTeam?.name || 'Away Team'}
                className="w-12 h-12 object-contain"
              />
              <div className="flex-1 text-right">
                <div className="font-semibold">{awayTeam?.name || 'TBD'}</div>
                <div className="text-sm text-muted-foreground">{awayTeam?.city}</div>
              </div>
              {game.status === 'final' && <div className="text-2xl font-bold">{game.away_score.toString()}</div>}
            </div>
          </div>

          <div className="mt-4 text-sm text-muted-foreground flex items-center gap-2">
            <span>📍</span>
            <span>{game.location}</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
