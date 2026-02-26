import { useParams } from '@tanstack/react-router';
import { useGetGame, useGetTeam, useGetPlayerGameStatsByGame, useGetAllPlayers, useGetHighlightsByGame } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import GameStatusBadge from '../components/GameStatusBadge';
import VideoEmbed from '../components/VideoEmbed';
import { format } from 'date-fns';
import { Link } from '@tanstack/react-router';
import { GameStatus } from '../backend';

export default function GamePage() {
  const { id } = useParams({ from: '/games/$id' });
  const gameId = BigInt(id);
  const { data: game } = useGetGame(gameId);
  const { data: homeTeam } = useGetTeam(game?.home_team_id || null);
  const { data: awayTeam } = useGetTeam(game?.away_team_id || null);
  const { data: playerStats = [] } = useGetPlayerGameStatsByGame(gameId);
  const { data: players = [] } = useGetAllPlayers();
  const { data: highlights = [] } = useGetHighlightsByGame(gameId);

  if (!game) {
    return (
      <div className="container py-12">
        <div className="text-center text-muted-foreground">Game not found</div>
      </div>
    );
  }

  const gameDate = new Date(Number(game.date_time) / 1000000);
  const homeStats = playerStats.filter((s) => s.team_id === game.home_team_id);
  const awayStats = playerStats.filter((s) => s.team_id === game.away_team_id);

  const homeTeamTotals = homeStats.reduce(
    (acc, stat) => ({
      points: acc.points + Number(stat.points),
      rebounds: acc.rebounds + Number(stat.rebounds),
      assists: acc.assists + Number(stat.assists),
    }),
    { points: 0, rebounds: 0, assists: 0 }
  );

  const awayTeamTotals = awayStats.reduce(
    (acc, stat) => ({
      points: acc.points + Number(stat.points),
      rebounds: acc.rebounds + Number(stat.rebounds),
      assists: acc.assists + Number(stat.assists),
    }),
    { points: 0, rebounds: 0, assists: 0 }
  );

  return (
    <div className="container py-12">
      <Card className="mb-8">
        <CardContent className="p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="text-sm text-muted-foreground">{format(gameDate, 'EEEE, MMMM d, yyyy • h:mm a')}</div>
            <GameStatusBadge status={game.status} />
          </div>

          <div className="flex items-center justify-between gap-8">
            <div className="flex-1 flex flex-col items-center text-center">
              <img
                src={homeTeam?.logo_url || '/assets/generated/team-placeholder.dim_256x256.png'}
                alt={homeTeam?.name || 'Home Team'}
                className="w-24 h-24 object-contain mb-4"
              />
              <Link to="/teams/$id" params={{ id: game.home_team_id.toString() }}>
                <h2 className="text-2xl font-bold hover:text-primary cursor-pointer">{homeTeam?.name || 'TBD'}</h2>
              </Link>
              <p className="text-muted-foreground">{homeTeam?.city}</p>
              {game.status === GameStatus.final_ && <div className="text-5xl font-bold mt-4">{game.home_score.toString()}</div>}
            </div>

            <div className="text-2xl font-bold text-muted-foreground">VS</div>

            <div className="flex-1 flex flex-col items-center text-center">
              <img
                src={awayTeam?.logo_url || '/assets/generated/team-placeholder.dim_256x256.png'}
                alt={awayTeam?.name || 'Away Team'}
                className="w-24 h-24 object-contain mb-4"
              />
              <Link to="/teams/$id" params={{ id: game.away_team_id.toString() }}>
                <h2 className="text-2xl font-bold hover:text-primary cursor-pointer">{awayTeam?.name || 'TBD'}</h2>
              </Link>
              <p className="text-muted-foreground">{awayTeam?.city}</p>
              {game.status === GameStatus.final_ && <div className="text-5xl font-bold mt-4">{game.away_score.toString()}</div>}
            </div>
          </div>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            <span>📍 {game.location}</span>
          </div>
        </CardContent>
      </Card>

      {game.status === GameStatus.final_ && (
        <>
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Team Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-sm text-muted-foreground mb-2">{homeTeam?.name}</div>
                  <div className="text-2xl font-bold">{homeTeamTotals.points}</div>
                  <div className="text-xs text-muted-foreground">Points</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground mb-2">Stats</div>
                  <div className="text-sm">
                    <div>Points</div>
                    <div>Rebounds</div>
                    <div>Assists</div>
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground mb-2">{awayTeam?.name}</div>
                  <div className="text-2xl font-bold">{awayTeamTotals.points}</div>
                  <div className="text-xs text-muted-foreground">Points</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <Card>
              <CardHeader>
                <CardTitle>{homeTeam?.name} Box Score</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Player</TableHead>
                        <TableHead className="text-center">MIN</TableHead>
                        <TableHead className="text-center">PTS</TableHead>
                        <TableHead className="text-center">REB</TableHead>
                        <TableHead className="text-center">AST</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {homeStats.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                            No stats available
                          </TableCell>
                        </TableRow>
                      ) : (
                        homeStats.map((stat) => {
                          const player = players.find((p) => p.id === stat.player_id);
                          return (
                            <TableRow key={stat.id.toString()}>
                              <TableCell>
                                {player ? (
                                  <Link to="/players/$id" params={{ id: player.id.toString() }} className="hover:text-primary">
                                    {player.first_name} {player.last_name}
                                  </Link>
                                ) : (
                                  'Unknown'
                                )}
                              </TableCell>
                              <TableCell className="text-center">{stat.minutes.toString()}</TableCell>
                              <TableCell className="text-center font-semibold">{stat.points.toString()}</TableCell>
                              <TableCell className="text-center">{stat.rebounds.toString()}</TableCell>
                              <TableCell className="text-center">{stat.assists.toString()}</TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{awayTeam?.name} Box Score</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Player</TableHead>
                        <TableHead className="text-center">MIN</TableHead>
                        <TableHead className="text-center">PTS</TableHead>
                        <TableHead className="text-center">REB</TableHead>
                        <TableHead className="text-center">AST</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {awayStats.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                            No stats available
                          </TableCell>
                        </TableRow>
                      ) : (
                        awayStats.map((stat) => {
                          const player = players.find((p) => p.id === stat.player_id);
                          return (
                            <TableRow key={stat.id.toString()}>
                              <TableCell>
                                {player ? (
                                  <Link to="/players/$id" params={{ id: player.id.toString() }} className="hover:text-primary">
                                    {player.first_name} {player.last_name}
                                  </Link>
                                ) : (
                                  'Unknown'
                                )}
                              </TableCell>
                              <TableCell className="text-center">{stat.minutes.toString()}</TableCell>
                              <TableCell className="text-center font-semibold">{stat.points.toString()}</TableCell>
                              <TableCell className="text-center">{stat.rebounds.toString()}</TableCell>
                              <TableCell className="text-center">{stat.assists.toString()}</TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {highlights.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Game Highlights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {highlights.map((highlight) => (
                <div key={highlight.id.toString()}>
                  <h4 className="font-semibold mb-2">{highlight.clip_title}</h4>
                  <VideoEmbed url={highlight.clip_url} title={highlight.clip_title} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
