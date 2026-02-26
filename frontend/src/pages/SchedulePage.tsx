import { useState } from 'react';
import { useGetAllActiveSeasons, useGetDivisionsBySeason, useGetGamesBySeason, useGetAllTeams } from '../hooks/useQueries';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import GameCard from '../components/GameCard';
import SeasonSelector from '../components/SeasonSelector';

export default function SchedulePage() {
  const { data: activeSeasons = [] } = useGetAllActiveSeasons();
  const [selectedSeasonId, setSelectedSeasonId] = useState<string>(activeSeasons[0]?.id.toString() || '');
  const [selectedDivisionId, setSelectedDivisionId] = useState<string>('all');
  const [selectedTeamId, setSelectedTeamId] = useState<string>('all');

  const seasonId = selectedSeasonId ? BigInt(selectedSeasonId) : null;
  const { data: divisions = [] } = useGetDivisionsBySeason(seasonId);
  const { data: games = [] } = useGetGamesBySeason(seasonId);
  const { data: teams = [] } = useGetAllTeams();

  const filteredGames = games.filter((game) => {
    if (selectedDivisionId !== 'all' && game.division_id.toString() !== selectedDivisionId) return false;
    if (selectedTeamId !== 'all') {
      const teamId = BigInt(selectedTeamId);
      if (game.home_team_id !== teamId && game.away_team_id !== teamId) return false;
    }
    return true;
  });

  const sortedGames = [...filteredGames].sort((a, b) => Number(a.date_time - b.date_time));

  return (
    <div className="container py-12">
      <h1 className="text-4xl font-bold mb-8">Schedule & Results</h1>

      <div className="flex flex-wrap gap-4 mb-8">
        <SeasonSelector value={selectedSeasonId} onChange={setSelectedSeasonId} className="w-48" />
        <Select value={selectedDivisionId} onValueChange={setSelectedDivisionId}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Divisions" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Divisions</SelectItem>
            {divisions.map((division) => (
              <SelectItem key={division.id.toString()} value={division.id.toString()}>
                {division.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={selectedTeamId} onValueChange={setSelectedTeamId}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Teams" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Teams</SelectItem>
            {teams.map((team) => (
              <SelectItem key={team.id.toString()} value={team.id.toString()}>
                {team.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sortedGames.length === 0 ? (
          <div className="col-span-2 text-center py-12 text-muted-foreground">
            No games found for the selected filters
          </div>
        ) : (
          sortedGames.map((game) => {
            const homeTeam = teams.find((t) => t.id === game.home_team_id);
            const awayTeam = teams.find((t) => t.id === game.away_team_id);
            return <GameCard key={game.id.toString()} game={game} homeTeam={homeTeam || null} awayTeam={awayTeam || null} />;
          })
        )}
      </div>
    </div>
  );
}
