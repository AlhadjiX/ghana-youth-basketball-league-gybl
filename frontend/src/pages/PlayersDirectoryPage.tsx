import { useState } from 'react';
import { useGetAllPlayers, useGetAllTeams, useGetAllSeasons, useGetRosterBySeason } from '../hooks/useQueries';
import { Card, CardContent } from '../components/ui/card';
import { Link } from '@tanstack/react-router';
import SearchInput from '../components/SearchInput';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';

export default function PlayersDirectoryPage() {
  const { data: players = [] } = useGetAllPlayers();
  const { data: teams = [] } = useGetAllTeams();
  const { data: seasons = [] } = useGetAllSeasons();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTeamId, setSelectedTeamId] = useState<string>('all');
  const [selectedSeasonId, setSelectedSeasonId] = useState<string>('all');

  const seasonId = selectedSeasonId !== 'all' ? BigInt(selectedSeasonId) : null;
  const { data: roster = [] } = useGetRosterBySeason(seasonId);

  const filteredPlayers = players.filter((player) => {
    const fullName = `${player.first_name} ${player.last_name}`.toLowerCase();
    if (!fullName.includes(searchQuery.toLowerCase())) return false;

    if (selectedTeamId !== 'all') {
      const teamId = BigInt(selectedTeamId);
      const playerInTeam = roster.some((r) => r.player_id === player.id && r.team_id === teamId);
      if (!playerInTeam) return false;
    }

    if (selectedSeasonId !== 'all') {
      const playerInSeason = roster.some((r) => r.player_id === player.id);
      if (!playerInSeason) return false;
    }

    return true;
  });

  return (
    <div className="container py-12">
      <h1 className="text-4xl font-bold mb-8">Players</h1>

      <div className="flex flex-wrap gap-4 mb-8">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search players..."
          className="flex-1 min-w-[200px] max-w-md"
        />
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
        <Select value={selectedSeasonId} onValueChange={setSelectedSeasonId}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Seasons" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Seasons</SelectItem>
            {seasons.map((season) => (
              <SelectItem key={season.id.toString()} value={season.id.toString()}>
                {season.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredPlayers.length === 0 ? (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            No players found
          </div>
        ) : (
          filteredPlayers.map((player) => (
            <Link key={player.id.toString()} to="/players/$id" params={{ id: player.id.toString() }}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardContent className="p-6 flex flex-col items-center text-center">
                  <img
                    src={player.photo_url || '/assets/generated/player-placeholder.dim_400x400.png'}
                    alt={`${player.first_name} ${player.last_name}`}
                    className="w-24 h-24 rounded-full object-cover mb-4"
                  />
                  <h3 className="font-bold text-lg mb-1">
                    {player.first_name} {player.last_name}
                  </h3>
                  <p className="text-sm text-muted-foreground">{player.position}</p>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
