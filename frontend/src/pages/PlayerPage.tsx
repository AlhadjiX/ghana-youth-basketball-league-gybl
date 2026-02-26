import { useParams } from '@tanstack/react-router';
import { useState, useMemo } from 'react';
import { useGetPlayer, useGetRosterBySeason, useGetPlayerGameStatsByPlayer, useGetAllSeasons, useGetAllTeams, useGetHighlightsBySeason, useGetGame } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import VideoEmbed from '../components/VideoEmbed';
import { format } from 'date-fns';

export default function PlayerPage() {
  const { id } = useParams({ from: '/players/$id' });
  const playerId = BigInt(id);
  const { data: player } = useGetPlayer(playerId);
  const { data: allSeasons = [] } = useGetAllSeasons();
  const { data: playerStats = [] } = useGetPlayerGameStatsByPlayer(playerId);
  const { data: teams = [] } = useGetAllTeams();

  const playerSeasons = useMemo(() => {
    const seasonIds = new Set(playerStats.map((s) => s.game_id));
    return allSeasons.filter((season) => {
      return playerStats.some((stat) => {
        // This is simplified - in production you'd need to join with games table
        return true;
      });
    });
  }, [allSeasons, playerStats]);

  const [selectedSeasonId, setSelectedSeasonId] = useState<string>(playerSeasons[0]?.id.toString() || '');
  const seasonId = selectedSeasonId ? BigInt(selectedSeasonId) : null;
  const { data: roster = [] } = useGetRosterBySeason(seasonId);
  const { data: highlights = [] } = useGetHighlightsBySeason(seasonId);

  const playerRoster = roster.find((r) => r.player_id === playerId);
  const currentTeam = playerRoster ? teams.find((t) => t.id === playerRoster.team_id) : null;

  const seasonStats = useMemo(() => {
    const stats = playerStats;
    const totalGames = stats.length;
    const totals = stats.reduce(
      (acc, stat) => ({
        points: acc.points + Number(stat.points),
        rebounds: acc.rebounds + Number(stat.rebounds),
        assists: acc.assists + Number(stat.assists),
        steals: acc.steals + Number(stat.steals),
        blocks: acc.blocks + Number(stat.blocks),
        minutes: acc.minutes + Number(stat.minutes),
        fgMade: acc.fgMade + Number(stat.fg_made),
        fgAtt: acc.fgAtt + Number(stat.fg_att),
        threeMade: acc.threeMade + Number(stat.three_made),
        threeAtt: acc.threeAtt + Number(stat.three_att),
        ftMade: acc.ftMade + Number(stat.ft_made),
        ftAtt: acc.ftAtt + Number(stat.ft_att),
      }),
      {
        points: 0,
        rebounds: 0,
        assists: 0,
        steals: 0,
        blocks: 0,
        minutes: 0,
        fgMade: 0,
        fgAtt: 0,
        threeMade: 0,
        threeAtt: 0,
        ftMade: 0,
        ftAtt: 0,
      }
    );

    return {
      gamesPlayed: totalGames,
      ppg: totalGames > 0 ? (totals.points / totalGames).toFixed(1) : '0.0',
      rpg: totalGames > 0 ? (totals.rebounds / totalGames).toFixed(1) : '0.0',
      apg: totalGames > 0 ? (totals.assists / totalGames).toFixed(1) : '0.0',
      spg: totalGames > 0 ? (totals.steals / totalGames).toFixed(1) : '0.0',
      bpg: totalGames > 0 ? (totals.blocks / totalGames).toFixed(1) : '0.0',
      mpg: totalGames > 0 ? (totals.minutes / totalGames).toFixed(1) : '0.0',
      fgPct: totals.fgAtt > 0 ? ((totals.fgMade / totals.fgAtt) * 100).toFixed(1) : '0.0',
      threePct: totals.threeAtt > 0 ? ((totals.threeMade / totals.threeAtt) * 100).toFixed(1) : '0.0',
      ftPct: totals.ftAtt > 0 ? ((totals.ftMade / totals.ftAtt) * 100).toFixed(1) : '0.0',
      totalPoints: totals.points,
      totalRebounds: totals.rebounds,
      totalAssists: totals.assists,
    };
  }, [playerStats]);

  const recentGames = playerStats.slice(-5).reverse();
  const playerHighlights = highlights.filter((h) => h.player_ids.some((pid) => pid === playerId));

  if (!player) {
    return (
      <div className="container py-12">
        <div className="text-center text-muted-foreground">Player not found</div>
      </div>
    );
  }

  const age = player.dob ? Math.floor((Date.now() - Number(player.dob) / 1000000) / (365.25 * 24 * 60 * 60 * 1000)) : null;

  return (
    <div className="container py-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
        <div className="md:col-span-1">
          <Card>
            <CardContent className="p-6">
              <img
                src={player.photo_url || '/assets/generated/player-placeholder.dim_400x400.png'}
                alt={`${player.first_name} ${player.last_name}`}
                className="w-full aspect-square rounded-lg object-cover mb-4"
              />
              <h1 className="text-2xl font-bold mb-2">
                {player.first_name} {player.last_name}
              </h1>
              {currentTeam && (
                <p className="text-muted-foreground mb-4">
                  {currentTeam.name} • #{playerRoster?.jersey_number.toString()}
                </p>
              )}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Position:</span>
                  <span className="font-semibold">{player.position}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Height:</span>
                  <span className="font-semibold">{player.height}</span>
                </div>
                {age && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Age:</span>
                    <span className="font-semibold">{age}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Hometown:</span>
                  <span className="font-semibold">{player.hometown}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">School:</span>
                  <span className="font-semibold">{player.school}</span>
                </div>
              </div>
              {player.bio && (
                <div className="mt-4 pt-4 border-t">
                  <p className="text-sm text-muted-foreground">{player.bio}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2 space-y-6">
          {playerSeasons.length > 0 && (
            <div>
              <label className="text-sm font-medium mb-2 block">Season</label>
              <select
                value={selectedSeasonId}
                onChange={(e) => setSelectedSeasonId(e.target.value)}
                className="w-48 h-10 px-3 rounded-md border border-input bg-background"
              >
                {playerSeasons.map((season) => (
                  <option key={season.id.toString()} value={season.id.toString()}>
                    {season.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Season Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
                <div>
                  <div className="text-3xl font-bold">{seasonStats.ppg}</div>
                  <div className="text-sm text-muted-foreground">PPG</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">{seasonStats.rpg}</div>
                  <div className="text-sm text-muted-foreground">RPG</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">{seasonStats.apg}</div>
                  <div className="text-sm text-muted-foreground">APG</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">{seasonStats.gamesPlayed}</div>
                  <div className="text-sm text-muted-foreground">Games</div>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">FG%:</span>
                  <span className="font-semibold">{seasonStats.fgPct}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">3P%:</span>
                  <span className="font-semibold">{seasonStats.threePct}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">FT%:</span>
                  <span className="font-semibold">{seasonStats.ftPct}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">SPG:</span>
                  <span className="font-semibold">{seasonStats.spg}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">BPG:</span>
                  <span className="font-semibold">{seasonStats.bpg}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">MPG:</span>
                  <span className="font-semibold">{seasonStats.mpg}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Games</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-center">MIN</TableHead>
                    <TableHead className="text-center">PTS</TableHead>
                    <TableHead className="text-center">REB</TableHead>
                    <TableHead className="text-center">AST</TableHead>
                    <TableHead className="text-center">FG</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentGames.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        No recent games
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentGames.map((stat) => (
                      <TableRow key={stat.id.toString()}>
                        <TableCell>Recent</TableCell>
                        <TableCell className="text-center">{stat.minutes.toString()}</TableCell>
                        <TableCell className="text-center font-semibold">{stat.points.toString()}</TableCell>
                        <TableCell className="text-center">{stat.rebounds.toString()}</TableCell>
                        <TableCell className="text-center">{stat.assists.toString()}</TableCell>
                        <TableCell className="text-center">
                          {stat.fg_made.toString()}/{stat.fg_att.toString()}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {playerHighlights.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Highlights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-6">
                  {playerHighlights.map((highlight) => (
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
      </div>
    </div>
  );
}
