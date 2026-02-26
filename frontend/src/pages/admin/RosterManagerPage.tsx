import { useState } from 'react';
import { useGetRosterBySeason, useGetAllSeasons, useGetAllTeams, useGetAllPlayers, useCreateRoster, useDeleteRoster } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
import SeasonSelector from '../../components/SeasonSelector';
import { RosterStatus } from '../../backend';

export default function RosterManagerPage() {
  const { data: seasons = [] } = useGetAllSeasons();
  const { data: teams = [] } = useGetAllTeams();
  const { data: players = [] } = useGetAllPlayers();
  const createRoster = useCreateRoster();
  const deleteRoster = useDeleteRoster();

  const [selectedSeasonId, setSelectedSeasonId] = useState<string>(seasons[0]?.id.toString() || '');
  const seasonId = selectedSeasonId ? BigInt(selectedSeasonId) : null;
  const { data: roster = [] } = useGetRosterBySeason(seasonId);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [rosterForm, setRosterForm] = useState({
    team_id: '',
    player_id: '',
    jersey_number: '',
    status: RosterStatus.active,
  });

  const handleCreateRoster = async () => {
    if (!seasonId) return;
    try {
      const newId = BigInt(Date.now());
      await createRoster.mutateAsync({
        id: newId,
        season_id: seasonId,
        team_id: BigInt(rosterForm.team_id),
        player_id: BigInt(rosterForm.player_id),
        jersey_number: BigInt(rosterForm.jersey_number),
        status: rosterForm.status,
      });
      toast.success('Roster entry created successfully');
      setDialogOpen(false);
      setRosterForm({ team_id: '', player_id: '', jersey_number: '', status: RosterStatus.active });
    } catch (error) {
      toast.error('Failed to create roster entry');
      console.error(error);
    }
  };

  const handleDeleteRoster = async (id: bigint) => {
    if (!confirm('Are you sure you want to delete this roster entry?')) return;
    try {
      await deleteRoster.mutateAsync(id);
      toast.success('Roster entry deleted successfully');
    } catch (error) {
      toast.error('Failed to delete roster entry');
      console.error(error);
    }
  };

  const groupedRoster = roster.reduce((acc, r) => {
    const key = r.team_id.toString();
    if (!acc[key]) acc[key] = [];
    acc[key].push(r);
    return acc;
  }, {} as Record<string, typeof roster>);

  return (
    <div className="container py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">Roster Manager</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>Add Player to Roster</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Player to Roster</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="team">Team</Label>
                <Select value={rosterForm.team_id} onValueChange={(value) => setRosterForm({ ...rosterForm, team_id: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select team" />
                  </SelectTrigger>
                  <SelectContent>
                    {teams.map((team) => (
                      <SelectItem key={team.id.toString()} value={team.id.toString()}>
                        {team.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="player">Player</Label>
                <Select value={rosterForm.player_id} onValueChange={(value) => setRosterForm({ ...rosterForm, player_id: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select player" />
                  </SelectTrigger>
                  <SelectContent>
                    {players.map((player) => (
                      <SelectItem key={player.id.toString()} value={player.id.toString()}>
                        {player.first_name} {player.last_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="jersey">Jersey Number</Label>
                <Input
                  id="jersey"
                  type="number"
                  value={rosterForm.jersey_number}
                  onChange={(e) => setRosterForm({ ...rosterForm, jersey_number: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={rosterForm.status} onValueChange={(value: RosterStatus) => setRosterForm({ ...rosterForm, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={RosterStatus.active}>Active</SelectItem>
                    <SelectItem value={RosterStatus.injured}>Injured</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleCreateRoster} className="w-full" disabled={createRoster.isPending}>
                {createRoster.isPending ? 'Adding...' : 'Add to Roster'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <SeasonSelector value={selectedSeasonId} onChange={setSelectedSeasonId} className="w-48 mb-8" />

      <div className="space-y-6">
        {Object.entries(groupedRoster).map(([teamId, teamRoster]) => {
          const team = teams.find((t) => t.id.toString() === teamId);
          return (
            <Card key={teamId}>
              <CardHeader>
                <CardTitle>{team?.name || 'Unknown Team'}</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Jersey</TableHead>
                      <TableHead>Player</TableHead>
                      <TableHead>Position</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {teamRoster.map((r) => {
                      const player = players.find((p) => p.id === r.player_id);
                      return (
                        <TableRow key={r.id.toString()}>
                          <TableCell>#{r.jersey_number.toString()}</TableCell>
                          <TableCell>
                            {player ? `${player.first_name} ${player.last_name}` : 'Unknown'}
                          </TableCell>
                          <TableCell>{player?.position || '-'}</TableCell>
                          <TableCell>
                            <span className={r.status === RosterStatus.active ? 'text-green-600' : 'text-orange-600'}>
                              {r.status === RosterStatus.active ? 'Active' : 'Injured'}
                            </span>
                          </TableCell>
                          <TableCell>
                            <Button variant="destructive" size="sm" onClick={() => handleDeleteRoster(r.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
