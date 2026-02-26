import { useState } from 'react';
import { useGetAllTeams, useCreateTeam, useUpdateTeam, useDeleteTeam } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { toast } from 'sonner';
import { Trash2, Edit } from 'lucide-react';
import SearchInput from '../../components/SearchInput';

export default function TeamManagerPage() {
  const { data: teams = [] } = useGetAllTeams();
  const createTeam = useCreateTeam();
  const updateTeam = useUpdateTeam();
  const deleteTeam = useDeleteTeam();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [teamForm, setTeamForm] = useState({
    name: '',
    city: '',
    logo_url: '',
    primary_color: '#FF6B35',
    secondary_color: '#004E89',
  });

  const filteredTeams = teams.filter((team) =>
    team.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    team.city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateTeam = async () => {
    try {
      const newId = BigInt(Date.now());
      await createTeam.mutateAsync({
        id: newId,
        ...teamForm,
      });
      toast.success('Team created successfully');
      setDialogOpen(false);
      setTeamForm({ name: '', city: '', logo_url: '', primary_color: '#FF6B35', secondary_color: '#004E89' });
    } catch (error) {
      toast.error('Failed to create team');
      console.error(error);
    }
  };

  const handleDeleteTeam = async (id: bigint) => {
    if (!confirm('Are you sure you want to delete this team?')) return;
    try {
      await deleteTeam.mutateAsync(id);
      toast.success('Team deleted successfully');
    } catch (error) {
      toast.error('Failed to delete team');
      console.error(error);
    }
  };

  return (
    <div className="container py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">Team Manager</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>Create Team</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Team</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Team Name</Label>
                <Input
                  id="name"
                  value={teamForm.name}
                  onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })}
                  placeholder="e.g., Accra Warriors"
                />
              </div>
              <div>
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={teamForm.city}
                  onChange={(e) => setTeamForm({ ...teamForm, city: e.target.value })}
                  placeholder="e.g., Accra"
                />
              </div>
              <div>
                <Label htmlFor="logo_url">Logo URL</Label>
                <Input
                  id="logo_url"
                  value={teamForm.logo_url}
                  onChange={(e) => setTeamForm({ ...teamForm, logo_url: e.target.value })}
                  placeholder="https://..."
                />
                {teamForm.logo_url && (
                  <img
                    src={teamForm.logo_url}
                    alt="Logo preview"
                    className="mt-2 w-16 h-16 object-contain"
                    onError={(e) => {
                      e.currentTarget.src = '/assets/generated/team-placeholder.dim_256x256.png';
                    }}
                  />
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="primary_color">Primary Color</Label>
                  <Input
                    id="primary_color"
                    type="color"
                    value={teamForm.primary_color}
                    onChange={(e) => setTeamForm({ ...teamForm, primary_color: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="secondary_color">Secondary Color</Label>
                  <Input
                    id="secondary_color"
                    type="color"
                    value={teamForm.secondary_color}
                    onChange={(e) => setTeamForm({ ...teamForm, secondary_color: e.target.value })}
                  />
                </div>
              </div>
              <Button onClick={handleCreateTeam} className="w-full" disabled={createTeam.isPending}>
                {createTeam.isPending ? 'Creating...' : 'Create Team'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <SearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Search teams..." className="max-w-md mb-8" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTeams.map((team) => (
          <Card key={team.id.toString()}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <img
                    src={team.logo_url || '/assets/generated/team-placeholder.dim_256x256.png'}
                    alt={team.name}
                    className="w-12 h-12 object-contain"
                  />
                  <div>
                    <CardTitle>{team.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">{team.city}</p>
                  </div>
                </div>
                <Button variant="destructive" size="sm" onClick={() => handleDeleteTeam(team.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <div className="flex-1 h-8 rounded" style={{ backgroundColor: team.primary_color }} />
                <div className="flex-1 h-8 rounded" style={{ backgroundColor: team.secondary_color }} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
