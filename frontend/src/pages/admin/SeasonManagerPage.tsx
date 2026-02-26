import { useState } from 'react';
import { useGetAllSeasons, useGetDivisionsBySeason, useCreateSeason, useUpdateSeason, useDeleteSeason, useCreateDivision, useUpdateDivision, useDeleteDivision } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Checkbox } from '../../components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { toast } from 'sonner';
import { Trash2, Edit } from 'lucide-react';
import type { Season, Division } from '../../backend';

export default function SeasonManagerPage() {
  const { data: seasons = [] } = useGetAllSeasons();
  const createSeason = useCreateSeason();
  const updateSeason = useUpdateSeason();
  const deleteSeason = useDeleteSeason();
  const createDivision = useCreateDivision();
  const updateDivision = useUpdateDivision();
  const deleteDivision = useDeleteDivision();

  const [seasonDialogOpen, setSeasonDialogOpen] = useState(false);
  const [editingSeason, setEditingSeason] = useState<Season | null>(null);
  const [seasonForm, setSeasonForm] = useState({
    name: '',
    start_date: '',
    end_date: '',
    is_active: false,
  });

  const [divisionDialogOpen, setDivisionDialogOpen] = useState(false);
  const [selectedSeasonId, setSelectedSeasonId] = useState<bigint | null>(null);
  const [divisionForm, setDivisionForm] = useState({
    name: '',
    rules_json: '{}',
  });

  const handleCreateSeason = async () => {
    try {
      const newId = BigInt(Date.now());
      await createSeason.mutateAsync({
        id: newId,
        name: seasonForm.name,
        start_date: BigInt(new Date(seasonForm.start_date).getTime() * 1000000),
        end_date: BigInt(new Date(seasonForm.end_date).getTime() * 1000000),
        is_active: seasonForm.is_active,
      });
      toast.success('Season created successfully');
      setSeasonDialogOpen(false);
      setSeasonForm({ name: '', start_date: '', end_date: '', is_active: false });
    } catch (error) {
      toast.error('Failed to create season');
      console.error(error);
    }
  };

  const handleDeleteSeason = async (id: bigint) => {
    if (!confirm('Are you sure you want to delete this season?')) return;
    try {
      await deleteSeason.mutateAsync(id);
      toast.success('Season deleted successfully');
    } catch (error) {
      toast.error('Failed to delete season');
      console.error(error);
    }
  };

  const handleCreateDivision = async () => {
    if (!selectedSeasonId) return;
    try {
      const newId = BigInt(Date.now());
      await createDivision.mutateAsync({
        id: newId,
        season_id: selectedSeasonId,
        name: divisionForm.name,
        rules_json: divisionForm.rules_json,
      });
      toast.success('Division created successfully');
      setDivisionDialogOpen(false);
      setDivisionForm({ name: '', rules_json: '{}' });
    } catch (error) {
      toast.error('Failed to create division');
      console.error(error);
    }
  };

  return (
    <div className="container py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">Season Manager</h1>
        <Dialog open={seasonDialogOpen} onOpenChange={setSeasonDialogOpen}>
          <DialogTrigger asChild>
            <Button>Create Season</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Season</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Season Name</Label>
                <Input
                  id="name"
                  value={seasonForm.name}
                  onChange={(e) => setSeasonForm({ ...seasonForm, name: e.target.value })}
                  placeholder="e.g., 2026"
                />
              </div>
              <div>
                <Label htmlFor="start_date">Start Date</Label>
                <Input
                  id="start_date"
                  type="date"
                  value={seasonForm.start_date}
                  onChange={(e) => setSeasonForm({ ...seasonForm, start_date: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="end_date">End Date</Label>
                <Input
                  id="end_date"
                  type="date"
                  value={seasonForm.end_date}
                  onChange={(e) => setSeasonForm({ ...seasonForm, end_date: e.target.value })}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="is_active"
                  checked={seasonForm.is_active}
                  onCheckedChange={(checked) => setSeasonForm({ ...seasonForm, is_active: checked as boolean })}
                />
                <Label htmlFor="is_active">Active Season</Label>
              </div>
              <Button onClick={handleCreateSeason} className="w-full" disabled={createSeason.isPending}>
                {createSeason.isPending ? 'Creating...' : 'Create Season'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-6">
        {seasons.map((season) => (
          <SeasonCard
            key={season.id.toString()}
            season={season}
            onDelete={handleDeleteSeason}
            onAddDivision={(seasonId) => {
              setSelectedSeasonId(seasonId);
              setDivisionDialogOpen(true);
            }}
          />
        ))}
      </div>

      <Dialog open={divisionDialogOpen} onOpenChange={setDivisionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Division</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="div_name">Division Name</Label>
              <Input
                id="div_name"
                value={divisionForm.name}
                onChange={(e) => setDivisionForm({ ...divisionForm, name: e.target.value })}
                placeholder="e.g., U16 Boys East"
              />
            </div>
            <Button onClick={handleCreateDivision} className="w-full" disabled={createDivision.isPending}>
              {createDivision.isPending ? 'Creating...' : 'Create Division'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SeasonCard({
  season,
  onDelete,
  onAddDivision,
}: {
  season: Season;
  onDelete: (id: bigint) => void;
  onAddDivision: (seasonId: bigint) => void;
}) {
  const { data: divisions = [] } = useGetDivisionsBySeason(season.id);

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center gap-2">
            {season.name}
            {season.is_active && <span className="text-sm bg-green-100 text-green-800 px-2 py-1 rounded">Active</span>}
          </CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => onAddDivision(season.id)}>
              Add Division
            </Button>
            <Button variant="destructive" size="sm" onClick={() => onDelete(season.id)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4 text-sm text-muted-foreground">
          {new Date(Number(season.start_date) / 1000000).toLocaleDateString()} -{' '}
          {new Date(Number(season.end_date) / 1000000).toLocaleDateString()}
        </div>
        {divisions.length > 0 && (
          <div>
            <h4 className="font-semibold mb-2">Divisions:</h4>
            <div className="space-y-2">
              {divisions.map((division) => (
                <div key={division.id.toString()} className="flex justify-between items-center p-2 bg-muted rounded">
                  <span>{division.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
