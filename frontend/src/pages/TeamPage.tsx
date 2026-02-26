import { useParams } from '@tanstack/react-router';
import { useState } from 'react';
import { useGetTeam, useGetTeamSeasonsByTeam, useGetRosterByTeamAndSeason, useGetGamesByTeam, useGetAllPlayers, useGetHighlightsBySeason, useGetTeamGameStatsByTeam } from '../hooks/useQueries';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Link } from '@tanstack/react-router';
import GameCard from '../components/GameCard';
import VideoEmbed from '../components/VideoEmbed';
import { useGetAllTeams } from '../hooks/useQueries';
import { GameStatus, RosterStatus } from '../backend';

export default function TeamPage() {
  const { id } = useParams({ from: '/teams/$id' });
  const teamId = BigInt(id);
  const { data: team } = useGetTeam(teamId);
  const { data: teamSeasons = [] } = useGetTeamSeasonsByTeam(teamId);
  const [selectedSeasonId, setSelectedSeasonId] = useState<string>(teamSeasons[0]?.season_id.toString() || '');

  const seasonId = selectedSeasonId ? BigInt(selectedSeasonId) : null;
  const { data: roster = [] } = useGetRosterByTeamAndSeason(teamId, seasonId);
  const { data: games = [] } = useGetGamesByTeam(teamId);
  const { data: players = [] } = useGetAllPlayers();
  const { data: highlights = [] } = useGetHighlightsBySeason(seasonId);
  const { data: teamStats = [] } = useGetTeamGameStatsByTeam(teamId);
  const { data: allTeams = [] } = useGetAllTeams();

  const seasonGames = games.filter((g) => g.season_id === seasonId);
  const finalGames = seasonGames.filter((g) => g.status === GameStatus.final_);
  const teamHighlights = highlights.filter((h) => h.team_ids.some((tid) => tid === teamId));

  const currentTeamSeason = teamSeasons.find((ts) => ts.season_id === seasonId);

  const totalStats = teamStats.reduce(
    (acc, stat) => ({
      points: acc.points + Number(stat.points),
      rebounds: acc.rebounds + Number(stat.rebounds),
      assists: acc.assists + Number(stat.assists),
      games: acc.games + 1,
    }),
    { points: 0, rebounds: 0, assists: 0, games: 0 }
  );

  if (!team) {
    return (
      <div className="container py-12">
        <div className="text-center text-muted-foreground">Team not found</div>
      </div>
    );
  }

  return (
    <div className="container py-12">
      <div
        className="rounded-lg p-8 mb-8"
        style={{
          background: `linear-gradient(135deg, ${team.primary_color}20 0%, ${team.secondary_color}20 100%)`,
          borderLeft: `4px solid ${team.primary_color}`,
        }}
      >
        <div className="flex items-center gap-6">
          <img
            src={team.logo_url || '/assets/generated/team-placeholder.dim_256x256.png'}
            alt={team.name}
            className="w-24 h-24 object-contain"
          />
          <div>
            <h1 className="text-4xl font-bold mb-2">{team.name}</h1>
            <p className="text-xl text-muted-foreground mb-2">{team.city}</p>
            {currentTeamSeason && (
              <div className="text-sm">
                <span className="font-semibold">Coach:</span> {currentTeamSeason.coach_name} •{' '}
                <span className="font-semibold">Home Court:</span> {currentTeamSeason.home_court}
              </div>
            )}
          </div>
        </div>
      </div>

      {teamSeasons.length > 0 && (
        <div className="mb-6">
          <label className="text-sm font-medium mb-2 block">Season</label>
          <select
            value={selectedSeasonId}
            onChange={(e) => setSelectedSeasonId(e.target.value)}
            className="w-48 h-10 px-3 rounded-md border border-input bg-background"
          >
            {teamSeasons.map((ts) => (
              <option key={ts.season_id.toString()} value={ts.season_id.toString()}>
                Season {ts.season_id.toString()}
              </option>
            ))}
          </select>
        </div>
      )}

      <Tabs defaultValue="roster" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="roster">Roster</TabsTrigger>
          <TabsTrigger value="schedule">Schedule</TabsTrigger>
          <TabsTrigger value="stats">Team Stats</TabsTrigger>
          <TabsTrigger value="results">Results</TabsTrigger>
          <TabsTrigger value="highlights">Highlights</TabsTrigger>
        </TabsList>

        <TabsContent value="roster">
          <Card>
            <CardHeader>
              <CardTitle>Team Roster</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Jersey</TableHead>
                    <TableHead>Player</TableHead>
                    <TableHead>Position</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {roster.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                        No roster data available
                      </TableCell>
                    </TableRow>
                  ) : (
                    roster.map((r) => {
                      const player = players.find((p) => p.id === r.player_id);
                      return (
                        <TableRow key={r.id.toString()}>
                          <TableCell className="font-bold">#{r.jersey_number.toString()}</TableCell>
                          <TableCell>
                            {player ? (
                              <Link to="/players/$id" params={{ id: player.id.toString() }} className="hover:text-primary">
                                {player.first_name} {player.last_name}
                              </Link>
                            ) : (
                              'Unknown Player'
                            )}
                          </TableCell>
                          <TableCell>{player?.position || '-'}</TableCell>
                          <TableCell>
                            <span className={r.status === RosterStatus.active ? 'text-green-600' : 'text-orange-600'}>
                              {r.status === RosterStatus.active ? 'Active' : 'Injured'}
                            </span>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedule">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {seasonGames.length === 0 ? (
              <div className="col-span-2 text-center py-12 text-muted-foreground">No games scheduled</div>
            ) : (
              seasonGames.map((game) => {
                const homeTeam = allTeams.find((t) => t.id === game.home_team_id);
                const awayTeam = allTeams.find((t) => t.id === game.away_team_id);
                return <GameCard key={game.id.toString()} game={game} homeTeam={homeTeam || null} awayTeam={awayTeam || null} />;
              })
            )}
          </div>
        </TabsContent>

        <TabsContent value="stats">
          <Card>
            <CardHeader>
              <CardTitle>Season Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                  <div className="text-3xl font-bold">{totalStats.points}</div>
                  <div className="text-sm text-muted-foreground">Total Points</div>
                  <div className="text-sm text-muted-foreground">
                    {totalStats.games > 0 ? (totalStats.points / totalStats.games).toFixed(1) : '0.0'} PPG
                  </div>
                </div>
                <div>
                  <div className="text-3xl font-bold">{totalStats.rebounds}</div>
                  <div className="text-sm text-muted-foreground">Total Rebounds</div>
                  <div className="text-sm text-muted-foreground">
                    {totalStats.games > 0 ? (totalStats.rebounds / totalStats.games).toFixed(1) : '0.0'} RPG
                  </div>
                </div>
                <div>
                  <div className="text-3xl font-bold">{totalStats.assists}</div>
                  <div className="text-sm text-muted-foreground">Total Assists</div>
                  <div className="text-sm text-muted-foreground">
                    {totalStats.games > 0 ? (totalStats.assists / totalStats.games).toFixed(1) : '0.0'} APG
                  </div>
                </div>
                <div>
                  <div className="text-3xl font-bold">{totalStats.games}</div>
                  <div className="text-sm text-muted-foreground">Games Played</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="results">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {finalGames.length === 0 ? (
              <div className="col-span-2 text-center py-12 text-muted-foreground">No results available</div>
            ) : (
              finalGames.map((game) => {
                const homeTeam = allTeams.find((t) => t.id === game.home_team_id);
                const awayTeam = allTeams.find((t) => t.id === game.away_team_id);
                return <GameCard key={game.id.toString()} game={game} homeTeam={homeTeam || null} awayTeam={awayTeam || null} />;
              })
            )}
          </div>
        </TabsContent>

        <TabsContent value="highlights">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {teamHighlights.length === 0 ? (
              <div className="col-span-2 text-center py-12 text-muted-foreground">No highlights available</div>
            ) : (
              teamHighlights.map((highlight) => (
                <Card key={highlight.id.toString()}>
                  <CardHeader>
                    <CardTitle className="text-lg">{highlight.clip_title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <VideoEmbed url={highlight.clip_url} title={highlight.clip_title} />
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
