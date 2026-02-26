import { useState } from 'react';
import { useGetGamesBySeason, useGetAllSeasons, useGetAllTeams, useGetDivisionsBySeason, useCreateGame, useUpdateGame, useDeleteGame } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
import SeasonSelector from '../../components/SeasonSelector';
import GameCard from '../../components/GameCard';
import { GameStatus } from '../../backend';

export default function GameManagerPage() {
  const { data: seasons = [] } = useGetAllSeasons();
  const { data: teams = [] } = useGetAllTeams();
  const [selectedSeasonId, setSelectedSeasonId] = useState<string>(seasons[0]?.id.toString() || '');
  const seasonId = selectedSeasonId ? BigInt(selectedSeasonId) : null;
  const { data: divisions = [] } = useGetDivisionsBySeason(seasonId);
  const { data: games = [] } = useGetGamesBySeason(seasonId);
  const createGame = useCreateGame();
  const updateGame = useUpdateGame();
  const deleteGame = useDeleteGame();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [gameForm, setGameForm] = useState({
    division_id: '',
    date_time: '',
    location: '',
    home_team_id: '',
    away_team_id: '',
    status: GameStatus.scheduled,
    home_score: '0',
    away_score: '0',
  });

  const handleCreateGame = async () => {
    if (!seasonId) return;
    try {
      const newId = BigInt(Date.now());
      await createGame.mutateAsync({
        id: newId,
        season_id: seasonId,
        division_id: BigInt(gameForm.division_id),
        date_time: BigInt(new Date(gameForm.date_time).getTime() * 1000000),
        location: gameForm.location,
        home_team_id: BigInt(gameForm.home_team_id),
        away_team_id: BigInt(gameForm.away_team_id),
        status: gameForm.status,
        home_score: BigInt(gameForm.home_score),
        away_score: BigInt(gameForm.away_score),
      });
      toast.success('Game created successfully');
      setDialogOpen(false);
      setGameForm({
        division_id: '',
        date_time: '',
        location: '',
        home_team_id: '',
        away_team_id: '',
        status: GameStatus.scheduled,
        home_score: '0',
        away_score: '0',
      });
    } catch (error) {
      toast.error('Failed to create game');
      console.error(error);
    }
  };

  const handleDeleteGame = async (id: bigint) => {
    if (!confirm('Are you sure you want to delete this game?')) return;
    try {
      await deleteGame.mutateAsync(id);
      toast.success('Game deleted successfully');
    } catch (error) {
      toast.error('Failed to delete game');
      console.error(error);
    }
  };

  return (
    <div className="container py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">Game Manager</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>Create Game</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Game</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="division">Division</Label>
                <Select value={gameForm.division_id} onValueChange={(value) => setGameForm({ ...gameForm, division_id: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select division" />
                  </SelectTrigger>
                  <SelectContent>
                    {divisions.map((division) => (
                      <SelectItem key={division.id.toString()} value={division.id.toString()}>
                        {division.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="date_time">Date & Time</Label>
                <Input
                  id="date_time"
                  type="datetime-local"
                  value={gameForm.date_time}
                  onChange={(e) => setGameForm({ ...gameForm, date_time: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={gameForm.location}
                  onChange={(e) => setGameForm({ ...gameForm, location: e.target.value })}
                  placeholder="e.g., Accra Sports Stadium"
                />
              </div>
              <div>
                <Label htmlFor="home_team">Home Team</Label>
                <Select value={gameForm.home_team_id} onValueChange={(value) => setGameForm({ ...gameForm, home_team_id: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select home team" />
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
                <Label htmlFor="away_team">Away Team</Label>
                <Select value={gameForm.away_team_id} onValueChange={(value) => setGameForm({ ...gameForm, away_team_id: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select away team" />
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
                <Label htmlFor="status">Status</Label>
                <Select value={gameForm.status} onValueChange={(value: GameStatus) => setGameForm({ ...gameForm, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={GameStatus.scheduled}>Scheduled</SelectItem>
                    <SelectItem value={GameStatus.live}>Live</SelectItem>
                    <SelectItem value={GameStatus.final_}>Final</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {(gameForm.status === GameStatus.live || gameForm.status === GameStatus.final_) && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="home_score">Home Score</Label>
                    <Input
                      id="home_score"
                      type="number"
                      value={gameForm.home_score}
                      onChange={(e) => setGameForm({ ...gameForm, home_score: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="away_score">Away Score</Label>
                    <Input
                      id="away_score"
                      type="number"
                      value={gameForm.away_score}
                      onChange={(e) => setGameForm({ ...gameForm, away_score: e.target.value })}
                    />
                  </div>
                </div>
              )}
              <Button onClick={handleCreateGame} className="w-full" disabled={createGame.isPending}>
                {createGame.isPending ? 'Creating...' : 'Create Game'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <SeasonSelector value={selectedSeasonId} onChange={setSelectedSeasonId} className="w-48 mb-8" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {games.map((game) => {
          const homeTeam = teams.find((t) => t.id === game.home_team_id);
          const awayTeam = teams.find((t) => t.id === game.away_team_id);
          return (
            <div key={game.id.toString()} className="relative">
              <GameCard game={game} homeTeam={homeTeam || null} awayTeam={awayTeam || null} />
              <Button
                variant="destructive"
                size="sm"
                className="absolute top-2 right-2"
                onClick={() => handleDeleteGame(game.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
