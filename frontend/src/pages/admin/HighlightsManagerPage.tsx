import { useState } from 'react';
import { useGetHighlightsBySeason, useGetAllSeasons, useGetAllTeams, useGetAllPlayers, useGetGamesBySeason, useCreateHighlight, useDeleteHighlight } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
import SeasonSelector from '../../components/SeasonSelector';
import VideoEmbed from '../../components/VideoEmbed';

export default function HighlightsManagerPage() {
  const { data: seasons = [] } = useGetAllSeasons();
  const { data: teams = [] } = useGetAllTeams();
  const { data: players = [] } = useGetAllPlayers();
  const [selectedSeasonId, setSelectedSeasonId] = useState<string>(seasons[0]?.id.toString() || '');
  const seasonId = selectedSeasonId ? BigInt(selectedSeasonId) : null;
  const { data: games = [] } = useGetGamesBySeason(seasonId);
  const { data: highlights = [] } = useGetHighlightsBySeason(seasonId);
  const createHighlight = useCreateHighlight();
  const deleteHighlight = useDeleteHighlight();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [highlightForm, setHighlightForm] = useState({
    game_id: '',
    clip_title: '',
    clip_url: '',
    team_ids: [] as string[],
    player_ids: [] as string[],
  });

  const handleCreateHighlight = async () => {
    if (!seasonId) return;
    try {
      const newId = BigInt(Date.now());
      await createHighlight.mutateAsync({
        id: newId,
        season_id: seasonId,
        game_id: highlightForm.game_id ? BigInt(highlightForm.game_id) : undefined,
        clip_title: highlightForm.clip_title,
        clip_url: highlightForm.clip_url,
        team_ids: highlightForm.team_ids.map((id) => BigInt(id)),
        player_ids: highlightForm.player_ids.map((id) => BigInt(id)),
        created_at: BigInt(Date.now() * 1000000),
      });
      toast.success('Highlight created successfully');
      setDialogOpen(false);
      setHighlightForm({ game_id: '', clip_title: '', clip_url: '', team_ids: [], player_ids: [] });
    } catch (error) {
      toast.error('Failed to create highlight');
      console.error(error);
    }
  };

  const handleDeleteHighlight = async (id: bigint) => {
    if (!confirm('Are you sure you want to delete this highlight?')) return;
    try {
      await deleteHighlight.mutateAsync(id);
      toast.success('Highlight deleted successfully');
    } catch (error) {
      toast.error('Failed to delete highlight');
      console.error(error);
    }
  };

  return (
    <div className="container py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">Highlights Manager</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>Create Highlight</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Highlight</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="clip_title">Title</Label>
                <Input
                  id="clip_title"
                  value={highlightForm.clip_title}
                  onChange={(e) => setHighlightForm({ ...highlightForm, clip_title: e.target.value })}
                  placeholder="e.g., Amazing Dunk by Player"
                />
              </div>
              <div>
                <Label htmlFor="clip_url">Video URL</Label>
                <Input
                  id="clip_url"
                  value={highlightForm.clip_url}
                  onChange={(e) => setHighlightForm({ ...highlightForm, clip_url: e.target.value })}
                  placeholder="YouTube, Twitter, or Instagram URL"
                />
              </div>
              {highlightForm.clip_url && (
                <div>
                  <Label>Preview</Label>
                  <VideoEmbed url={highlightForm.clip_url} title={highlightForm.clip_title} />
                </div>
              )}
              <div>
                <Label htmlFor="game">Game (Optional)</Label>
                <Select value={highlightForm.game_id} onValueChange={(value) => setHighlightForm({ ...highlightForm, game_id: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select game (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {games.map((game) => (
                      <SelectItem key={game.id.toString()} value={game.id.toString()}>
                        Game {game.id.toString()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleCreateHighlight} className="w-full" disabled={createHighlight.isPending}>
                {createHighlight.isPending ? 'Creating...' : 'Create Highlight'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <SeasonSelector value={selectedSeasonId} onChange={setSelectedSeasonId} className="w-48 mb-8" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {highlights.map((highlight) => (
          <Card key={highlight.id.toString()}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <CardTitle className="text-lg">{highlight.clip_title}</CardTitle>
                <Button variant="destructive" size="sm" onClick={() => handleDeleteHighlight(highlight.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <VideoEmbed url={highlight.clip_url} title={highlight.clip_title} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
