import { useState } from 'react';
import { useGetGamesBySeason, useGetAllSeasons, useGetRosterByTeamAndSeason, useGetAllPlayers, useCreatePlayerGameStats, useCreateTeamGameStats } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { toast } from 'sonner';
import SeasonSelector from '../../components/SeasonSelector';

export default function StatsEntryPage() {
  const { data: seasons = [] } = useGetAllSeasons();
  const [selectedSeasonId, setSelectedSeasonId] = useState<string>(seasons[0]?.id.toString() || '');
  const seasonId = selectedSeasonId ? BigInt(selectedSeasonId) : null;
  const { data: games = [] } = useGetGamesBySeason(seasonId);
  const { data: players = [] } = useGetAllPlayers();
  const createPlayerGameStats = useCreatePlayerGameStats();
  const createTeamGameStats = useCreateTeamGameStats();

  const [selectedGameId, setSelectedGameId] = useState<string>('');
  const selectedGame = games.find((g) => g.id.toString() === selectedGameId);

  const { data: homeRoster = [] } = useGetRosterByTeamAndSeason(
    selectedGame?.home_team_id || null,
    seasonId
  );
  const { data: awayRoster = [] } = useGetRosterByTeamAndSeason(
    selectedGame?.away_team_id || null,
    seasonId
  );

  const [homeStats, setHomeStats] = useState<Record<string, any>>({});
  const [awayStats, setAwayStats] = useState<Record<string, any>>({});

  const handleSaveStats = async () => {
    if (!selectedGame) return;

    try {
      // Save home team stats
      for (const [playerId, stats] of Object.entries(homeStats)) {
        if (stats.points || stats.rebounds || stats.assists) {
          const newId = BigInt(Date.now() + Math.random() * 1000);
          await createPlayerGameStats.mutateAsync({
            id: newId,
            game_id: selectedGame.id,
            player_id: BigInt(playerId),
            team_id: selectedGame.home_team_id,
            minutes: BigInt(stats.minutes || 0),
            points: BigInt(stats.points || 0),
            rebounds: BigInt(stats.rebounds || 0),
            assists: BigInt(stats.assists || 0),
            steals: BigInt(stats.steals || 0),
            blocks: BigInt(stats.blocks || 0),
            fg_made: BigInt(stats.fg_made || 0),
            fg_att: BigInt(stats.fg_att || 0),
            three_made: BigInt(stats.three_made || 0),
            three_att: BigInt(stats.three_att || 0),
            ft_made: BigInt(stats.ft_made || 0),
            ft_att: BigInt(stats.ft_att || 0),
            turnovers: BigInt(stats.turnovers || 0),
            fouls: BigInt(stats.fouls || 0),
          });
        }
      }

      // Save away team stats
      for (const [playerId, stats] of Object.entries(awayStats)) {
        if (stats.points || stats.rebounds || stats.assists) {
          const newId = BigInt(Date.now() + Math.random() * 1000);
          await createPlayerGameStats.mutateAsync({
            id: newId,
            game_id: selectedGame.id,
            player_id: BigInt(playerId),
            team_id: selectedGame.away_team_id,
            minutes: BigInt(stats.minutes || 0),
            points: BigInt(stats.points || 0),
            rebounds: BigInt(stats.rebounds || 0),
            assists: BigInt(stats.assists || 0),
            steals: BigInt(stats.steals || 0),
            blocks: BigInt(stats.blocks || 0),
            fg_made: BigInt(stats.fg_made || 0),
            fg_att: BigInt(stats.fg_att || 0),
            three_made: BigInt(stats.three_made || 0),
            three_att: BigInt(stats.three_att || 0),
            ft_made: BigInt(stats.ft_made || 0),
            ft_att: BigInt(stats.ft_att || 0),
            turnovers: BigInt(stats.turnovers || 0),
            fouls: BigInt(stats.fouls || 0),
          });
        }
      }

      toast.success('Stats saved successfully');
      setHomeStats({});
      setAwayStats({});
    } catch (error) {
      toast.error('Failed to save stats');
      console.error(error);
    }
  };

  return (
    <div className="container py-12">
      <h1 className="text-4xl font-bold mb-8">Stats Entry</h1>

      <div className="flex flex-wrap gap-4 mb-8">
        <SeasonSelector value={selectedSeasonId} onChange={setSelectedSeasonId} className="w-48" />
        <Select value={selectedGameId} onValueChange={setSelectedGameId}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="Select game" />
          </SelectTrigger>
          <SelectContent>
            {games.map((game) => (
              <SelectItem key={game.id.toString()} value={game.id.toString()}>
                Game {game.id.toString()} - {new Date(Number(game.date_time) / 1000000).toLocaleDateString()}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {selectedGame && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Home Team Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {homeRoster.map((r) => {
                  const player = players.find((p) => p.id === r.player_id);
                  if (!player) return null;
                  return (
                    <div key={r.id.toString()} className="grid grid-cols-6 gap-2 items-center">
                      <div className="col-span-2 font-semibold">
                        {player.first_name} {player.last_name}
                      </div>
                      <Input
                        type="number"
                        placeholder="PTS"
                        value={homeStats[player.id.toString()]?.points || ''}
                        onChange={(e) =>
                          setHomeStats({
                            ...homeStats,
                            [player.id.toString()]: { ...homeStats[player.id.toString()], points: e.target.value },
                          })
                        }
                      />
                      <Input
                        type="number"
                        placeholder="REB"
                        value={homeStats[player.id.toString()]?.rebounds || ''}
                        onChange={(e) =>
                          setHomeStats({
                            ...homeStats,
                            [player.id.toString()]: { ...homeStats[player.id.toString()], rebounds: e.target.value },
                          })
                        }
                      />
                      <Input
                        type="number"
                        placeholder="AST"
                        value={homeStats[player.id.toString()]?.assists || ''}
                        onChange={(e) =>
                          setHomeStats({
                            ...homeStats,
                            [player.id.toString()]: { ...homeStats[player.id.toString()], assists: e.target.value },
                          })
                        }
                      />
                      <Input
                        type="number"
                        placeholder="MIN"
                        value={homeStats[player.id.toString()]?.minutes || ''}
                        onChange={(e) =>
                          setHomeStats({
                            ...homeStats,
                            [player.id.toString()]: { ...homeStats[player.id.toString()], minutes: e.target.value },
                          })
                        }
                      />
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Away Team Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {awayRoster.map((r) => {
                  const player = players.find((p) => p.id === r.player_id);
                  if (!player) return null;
                  return (
                    <div key={r.id.toString()} className="grid grid-cols-6 gap-2 items-center">
                      <div className="col-span-2 font-semibold">
                        {player.first_name} {player.last_name}
                      </div>
                      <Input
                        type="number"
                        placeholder="PTS"
                        value={awayStats[player.id.toString()]?.points || ''}
                        onChange={(e) =>
                          setAwayStats({
                            ...awayStats,
                            [player.id.toString()]: { ...awayStats[player.id.toString()], points: e.target.value },
                          })
                        }
                      />
                      <Input
                        type="number"
                        placeholder="REB"
                        value={awayStats[player.id.toString()]?.rebounds || ''}
                        onChange={(e) =>
                          setAwayStats({
                            ...awayStats,
                            [player.id.toString()]: { ...awayStats[player.id.toString()], rebounds: e.target.value },
                          })
                        }
                      />
                      <Input
                        type="number"
                        placeholder="AST"
                        value={awayStats[player.id.toString()]?.assists || ''}
                        onChange={(e) =>
                          setAwayStats({
                            ...awayStats,
                            [player.id.toString()]: { ...awayStats[player.id.toString()], assists: e.target.value },
                          })
                        }
                      />
                      <Input
                        type="number"
                        placeholder="MIN"
                        value={awayStats[player.id.toString()]?.minutes || ''}
                        onChange={(e) =>
                          setAwayStats({
                            ...awayStats,
                            [player.id.toString()]: { ...awayStats[player.id.toString()], minutes: e.target.value },
                          })
                        }
                      />
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Button onClick={handleSaveStats} className="w-full" disabled={createPlayerGameStats.isPending}>
            {createPlayerGameStats.isPending ? 'Saving...' : 'Save Stats'}
          </Button>
        </div>
      )}
    </div>
  );
}
