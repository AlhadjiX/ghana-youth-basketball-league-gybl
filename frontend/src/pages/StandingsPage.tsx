import { useState, useMemo } from 'react';
import { useGetAllActiveSeasons, useGetDivisionsBySeason, useGetGamesBySeason, useGetAllTeams } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Link } from '@tanstack/react-router';
import SeasonSelector from '../components/SeasonSelector';
import { GameStatus } from '../backend';

interface StandingsRow {
  teamId: bigint;
  teamName: string;
  teamLogo: string;
  gp: number;
  w: number;
  l: number;
  pct: string;
  pf: number;
  pa: number;
  diff: number;
  streak: string;
  last5: string;
}

export default function StandingsPage() {
  const { data: activeSeasons = [] } = useGetAllActiveSeasons();
  const [selectedSeasonId, setSelectedSeasonId] = useState<string>(activeSeasons[0]?.id.toString() || '');
  const [selectedDivisionId, setSelectedDivisionId] = useState<string>('all');

  const seasonId = selectedSeasonId ? BigInt(selectedSeasonId) : null;
  const { data: divisions = [] } = useGetDivisionsBySeason(seasonId);
  const { data: games = [] } = useGetGamesBySeason(seasonId);
  const { data: teams = [] } = useGetAllTeams();

  const standings = useMemo(() => {
    const finalGames = games.filter((g) => g.status === GameStatus.final_);
    const teamStats = new Map<string, StandingsRow>();

    finalGames.forEach((game) => {
      const homeTeam = teams.find((t) => t.id === game.home_team_id);
      const awayTeam = teams.find((t) => t.id === game.away_team_id);

      if (!homeTeam || !awayTeam) return;

      // Filter by division if selected
      if (selectedDivisionId !== 'all' && game.division_id.toString() !== selectedDivisionId) return;

      // Initialize home team stats
      if (!teamStats.has(game.home_team_id.toString())) {
        teamStats.set(game.home_team_id.toString(), {
          teamId: game.home_team_id,
          teamName: homeTeam.name,
          teamLogo: homeTeam.logo_url,
          gp: 0,
          w: 0,
          l: 0,
          pct: '0.000',
          pf: 0,
          pa: 0,
          diff: 0,
          streak: '',
          last5: '',
        });
      }

      // Initialize away team stats
      if (!teamStats.has(game.away_team_id.toString())) {
        teamStats.set(game.away_team_id.toString(), {
          teamId: game.away_team_id,
          teamName: awayTeam.name,
          teamLogo: awayTeam.logo_url,
          gp: 0,
          w: 0,
          l: 0,
          pct: '0.000',
          pf: 0,
          pa: 0,
          diff: 0,
          streak: '',
          last5: '',
        });
      }

      const homeStats = teamStats.get(game.home_team_id.toString())!;
      const awayStats = teamStats.get(game.away_team_id.toString())!;

      // Update stats
      homeStats.gp++;
      awayStats.gp++;
      homeStats.pf += Number(game.home_score);
      homeStats.pa += Number(game.away_score);
      awayStats.pf += Number(game.away_score);
      awayStats.pa += Number(game.home_score);

      if (game.home_score > game.away_score) {
        homeStats.w++;
        awayStats.l++;
      } else {
        awayStats.w++;
        homeStats.l++;
      }

      homeStats.diff = homeStats.pf - homeStats.pa;
      awayStats.diff = awayStats.pf - awayStats.pa;
      homeStats.pct = homeStats.gp > 0 ? (homeStats.w / homeStats.gp).toFixed(3) : '0.000';
      awayStats.pct = awayStats.gp > 0 ? (awayStats.w / awayStats.gp).toFixed(3) : '0.000';
    });

    return Array.from(teamStats.values()).sort((a, b) => parseFloat(b.pct) - parseFloat(a.pct));
  }, [games, teams, selectedDivisionId]);

  return (
    <div className="container py-12">
      <h1 className="text-4xl font-bold mb-8">Standings</h1>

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
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Team Standings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>Team</TableHead>
                  <TableHead className="text-center">GP</TableHead>
                  <TableHead className="text-center">W</TableHead>
                  <TableHead className="text-center">L</TableHead>
                  <TableHead className="text-center">PCT</TableHead>
                  <TableHead className="text-center">PF</TableHead>
                  <TableHead className="text-center">PA</TableHead>
                  <TableHead className="text-center">DIFF</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {standings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                      No standings data available for this season
                    </TableCell>
                  </TableRow>
                ) : (
                  standings.map((row, idx) => (
                    <TableRow key={row.teamId.toString()}>
                      <TableCell className="font-medium">{idx + 1}</TableCell>
                      <TableCell>
                        <Link to="/teams/$id" params={{ id: row.teamId.toString() }}>
                          <div className="flex items-center gap-3 hover:text-primary cursor-pointer">
                            <img
                              src={row.teamLogo || '/assets/generated/team-placeholder.dim_256x256.png'}
                              alt={row.teamName}
                              className="w-8 h-8 object-contain"
                            />
                            <span className="font-semibold">{row.teamName}</span>
                          </div>
                        </Link>
                      </TableCell>
                      <TableCell className="text-center">{row.gp}</TableCell>
                      <TableCell className="text-center">{row.w}</TableCell>
                      <TableCell className="text-center">{row.l}</TableCell>
                      <TableCell className="text-center font-semibold">{row.pct}</TableCell>
                      <TableCell className="text-center">{row.pf}</TableCell>
                      <TableCell className="text-center">{row.pa}</TableCell>
                      <TableCell className={`text-center font-semibold ${row.diff > 0 ? 'text-green-600' : row.diff < 0 ? 'text-red-600' : ''}`}>
                        {row.diff > 0 ? '+' : ''}
                        {row.diff}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
