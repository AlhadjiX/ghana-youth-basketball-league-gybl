import { useState } from 'react';
import { useGetAllPlayers, useCreatePlayer, useUpdatePlayer, useDeletePlayer } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
import SearchInput from '../../components/SearchInput';

export default function PlayerManagerPage() {
  const { data: players = [] } = useGetAllPlayers();
  const createPlayer = useCreatePlayer();
  const deletePlayer = useDeletePlayer();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [playerForm, setPlayerForm] = useState({
    first_name: '',
    last_name: '',
    dob: '',
    height: '',
    position: 'Guard',
    hometown: '',
    school: '',
    bio: '',
    photo_url: '',
  });

  const filteredPlayers = players.filter((player) =>
    `${player.first_name} ${player.last_name}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreatePlayer = async () => {
    try {
      const newId = BigInt(Date.now());
      await createPlayer.mutateAsync({
        id: newId,
        first_name: playerForm.first_name,
        last_name: playerForm.last_name,
        dob: BigInt(new Date(playerForm.dob).getTime() * 1000000),
        height: playerForm.height,
        position: playerForm.position,
        hometown: playerForm.hometown,
        school: playerForm.school,
        bio: playerForm.bio,
        photo_url: playerForm.photo_url,
      });
      toast.success('Player created successfully');
      setDialogOpen(false);
      setPlayerForm({
        first_name: '',
        last_name: '',
        dob: '',
        height: '',
        position: 'Guard',
        hometown: '',
        school: '',
        bio: '',
        photo_url: '',
      });
    } catch (error) {
      toast.error('Failed to create player');
      console.error(error);
    }
  };

  const handleDeletePlayer = async (id: bigint) => {
    if (!confirm('Are you sure you want to delete this player?')) return;
    try {
      await deletePlayer.mutateAsync(id);
      toast.success('Player deleted successfully');
    } catch (error) {
      toast.error('Failed to delete player');
      console.error(error);
    }
  };

  return (
    <div className="container py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">Player Manager</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>Create Player</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Player</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="first_name">First Name</Label>
                  <Input
                    id="first_name"
                    value={playerForm.first_name}
                    onChange={(e) => setPlayerForm({ ...playerForm, first_name: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="last_name">Last Name</Label>
                  <Input
                    id="last_name"
                    value={playerForm.last_name}
                    onChange={(e) => setPlayerForm({ ...playerForm, last_name: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="dob">Date of Birth</Label>
                <Input
                  id="dob"
                  type="date"
                  value={playerForm.dob}
                  onChange={(e) => setPlayerForm({ ...playerForm, dob: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="height">Height</Label>
                  <Input
                    id="height"
                    value={playerForm.height}
                    onChange={(e) => setPlayerForm({ ...playerForm, height: e.target.value })}
                    placeholder="e.g., 6'2&quot;"
                  />
                </div>
                <div>
                  <Label htmlFor="position">Position</Label>
                  <Select value={playerForm.position} onValueChange={(value) => setPlayerForm({ ...playerForm, position: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Guard">Guard</SelectItem>
                      <SelectItem value="Forward">Forward</SelectItem>
                      <SelectItem value="Center">Center</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="hometown">Hometown</Label>
                <Input
                  id="hometown"
                  value={playerForm.hometown}
                  onChange={(e) => setPlayerForm({ ...playerForm, hometown: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="school">School</Label>
                <Input
                  id="school"
                  value={playerForm.school}
                  onChange={(e) => setPlayerForm({ ...playerForm, school: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="photo_url">Photo URL</Label>
                <Input
                  id="photo_url"
                  value={playerForm.photo_url}
                  onChange={(e) => setPlayerForm({ ...playerForm, photo_url: e.target.value })}
                  placeholder="https://..."
                />
                {playerForm.photo_url && (
                  <img
                    src={playerForm.photo_url}
                    alt="Photo preview"
                    className="mt-2 w-16 h-16 rounded-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = '/assets/generated/player-placeholder.dim_400x400.png';
                    }}
                  />
                )}
              </div>
              <div>
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={playerForm.bio}
                  onChange={(e) => setPlayerForm({ ...playerForm, bio: e.target.value })}
                  rows={3}
                />
              </div>
              <Button onClick={handleCreatePlayer} className="w-full" disabled={createPlayer.isPending}>
                {createPlayer.isPending ? 'Creating...' : 'Create Player'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <SearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Search players..." className="max-w-md mb-8" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPlayers.map((player) => (
          <Card key={player.id.toString()}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <img
                    src={player.photo_url || '/assets/generated/player-placeholder.dim_400x400.png'}
                    alt={`${player.first_name} ${player.last_name}`}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <CardTitle>
                      {player.first_name} {player.last_name}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">{player.position}</p>
                  </div>
                </div>
                <Button variant="destructive" size="sm" onClick={() => handleDeletePlayer(player.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-sm space-y-1">
                <div>
                  <span className="text-muted-foreground">Height:</span> {player.height}
                </div>
                <div>
                  <span className="text-muted-foreground">School:</span> {player.school}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
