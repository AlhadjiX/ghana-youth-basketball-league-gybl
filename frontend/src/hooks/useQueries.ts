import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type {
  Season,
  Division,
  Team,
  TeamSeason,
  Player,
  Roster,
  Game,
  PlayerGameStats,
  TeamGameStats,
  HighlightClip,
  UserProfile,
  UserRole,
} from '../backend';

export function useGetAllSeasons() {
  const { actor, isFetching } = useActor();

  return useQuery<Season[]>({
    queryKey: ['seasons'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllSeasons();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllActiveSeasons() {
  const { actor, isFetching } = useActor();

  return useQuery<Season[]>({
    queryKey: ['activeSeasons'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllActiveSeasons();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetDivisionsBySeason(seasonId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Division[]>({
    queryKey: ['divisions', seasonId?.toString()],
    queryFn: async () => {
      if (!actor || !seasonId) return [];
      return actor.getDivisionsBySeason(seasonId);
    },
    enabled: !!actor && !isFetching && seasonId !== null,
  });
}

export function useGetAllTeams() {
  const { actor, isFetching } = useActor();

  return useQuery<Team[]>({
    queryKey: ['teams'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllTeams();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetTeam(id: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Team | null>({
    queryKey: ['team', id?.toString()],
    queryFn: async () => {
      if (!actor || !id) return null;
      return actor.getTeam(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useGetTeamSeasonsByTeam(teamId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<TeamSeason[]>({
    queryKey: ['teamSeasons', teamId?.toString()],
    queryFn: async () => {
      if (!actor || !teamId) return [];
      return actor.getTeamSeasonsByTeam(teamId);
    },
    enabled: !!actor && !isFetching && teamId !== null,
  });
}

export function useGetAllPlayers() {
  const { actor, isFetching } = useActor();

  return useQuery<Player[]>({
    queryKey: ['players'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPlayers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetPlayer(id: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Player | null>({
    queryKey: ['player', id?.toString()],
    queryFn: async () => {
      if (!actor || !id) return null;
      return actor.getPlayer(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useGetRosterBySeason(seasonId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Roster[]>({
    queryKey: ['roster', seasonId?.toString()],
    queryFn: async () => {
      if (!actor || !seasonId) return [];
      return actor.getRosterBySeason(seasonId);
    },
    enabled: !!actor && !isFetching && seasonId !== null,
  });
}

export function useGetRosterByTeamAndSeason(teamId: bigint | null, seasonId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Roster[]>({
    queryKey: ['roster', teamId?.toString(), seasonId?.toString()],
    queryFn: async () => {
      if (!actor || !teamId || !seasonId) return [];
      return actor.getRosterByTeamAndSeason(teamId, seasonId);
    },
    enabled: !!actor && !isFetching && teamId !== null && seasonId !== null,
  });
}

export function useGetGamesBySeason(seasonId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Game[]>({
    queryKey: ['games', seasonId?.toString()],
    queryFn: async () => {
      if (!actor || !seasonId) return [];
      return actor.getGamesBySeason(seasonId);
    },
    enabled: !!actor && !isFetching && seasonId !== null,
  });
}

export function useGetGamesByTeam(teamId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Game[]>({
    queryKey: ['gamesByTeam', teamId?.toString()],
    queryFn: async () => {
      if (!actor || !teamId) return [];
      return actor.getGamesByTeam(teamId);
    },
    enabled: !!actor && !isFetching && teamId !== null,
  });
}

export function useGetGame(id: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Game | null>({
    queryKey: ['game', id?.toString()],
    queryFn: async () => {
      if (!actor || !id) return null;
      return actor.getGame(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useGetPlayerGameStatsByGame(gameId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<PlayerGameStats[]>({
    queryKey: ['playerGameStats', gameId?.toString()],
    queryFn: async () => {
      if (!actor || !gameId) return [];
      return actor.getPlayerGameStatsByGame(gameId);
    },
    enabled: !!actor && !isFetching && gameId !== null,
  });
}

export function useGetPlayerGameStatsByPlayer(playerId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<PlayerGameStats[]>({
    queryKey: ['playerGameStatsByPlayer', playerId?.toString()],
    queryFn: async () => {
      if (!actor || !playerId) return [];
      return actor.getPlayerGameStatsByPlayer(playerId);
    },
    enabled: !!actor && !isFetching && playerId !== null,
  });
}

export function useGetTeamGameStatsByTeam(teamId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<TeamGameStats[]>({
    queryKey: ['teamGameStats', teamId?.toString()],
    queryFn: async () => {
      if (!actor || !teamId) return [];
      return actor.getTeamGameStatsByTeam(teamId);
    },
    enabled: !!actor && !isFetching && teamId !== null,
  });
}

export function useGetHighlightsBySeason(seasonId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<HighlightClip[]>({
    queryKey: ['highlights', seasonId?.toString()],
    queryFn: async () => {
      if (!actor || !seasonId) return [];
      return actor.getHighlightsBySeason(seasonId);
    },
    enabled: !!actor && !isFetching && seasonId !== null,
  });
}

export function useGetHighlightsByGame(gameId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<HighlightClip[]>({
    queryKey: ['highlightsByGame', gameId?.toString()],
    queryFn: async () => {
      if (!actor || !gameId) return [];
      return actor.getHighlightsByGame(gameId);
    },
    enabled: !!actor && !isFetching && gameId !== null,
  });
}

export function useCreateSeason() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (season: Season) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createSeason(season);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seasons'] });
      queryClient.invalidateQueries({ queryKey: ['activeSeasons'] });
    },
  });
}

export function useUpdateSeason() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (season: Season) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateSeason(season);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seasons'] });
      queryClient.invalidateQueries({ queryKey: ['activeSeasons'] });
    },
  });
}

export function useDeleteSeason() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteSeason(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seasons'] });
      queryClient.invalidateQueries({ queryKey: ['activeSeasons'] });
    },
  });
}

export function useCreateDivision() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (division: Division) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createDivision(division);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['divisions'] });
    },
  });
}

export function useUpdateDivision() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (division: Division) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateDivision(division);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['divisions'] });
    },
  });
}

export function useDeleteDivision() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteDivision(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['divisions'] });
    },
  });
}

export function useCreateTeam() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (team: Team) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createTeam(team);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
    },
  });
}

export function useUpdateTeam() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (team: Team) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateTeam(team);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
    },
  });
}

export function useDeleteTeam() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteTeam(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
    },
  });
}

export function useCreatePlayer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (player: Player) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createPlayer(player);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
    },
  });
}

export function useUpdatePlayer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (player: Player) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updatePlayer(player);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
    },
  });
}

export function useDeletePlayer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deletePlayer(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
    },
  });
}

export function useCreateRoster() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (roster: Roster) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createRoster(roster);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roster'] });
    },
  });
}

export function useUpdateRoster() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (roster: Roster) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateRoster(roster);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roster'] });
    },
  });
}

export function useDeleteRoster() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteRoster(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roster'] });
    },
  });
}

export function useCreateGame() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (game: Game) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createGame(game);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['games'] });
    },
  });
}

export function useUpdateGame() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (game: Game) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateGame(game);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['games'] });
    },
  });
}

export function useDeleteGame() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteGame(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['games'] });
    },
  });
}

export function useCreatePlayerGameStats() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (stats: PlayerGameStats) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createPlayerGameStats(stats);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playerGameStats'] });
    },
  });
}

export function useUpdatePlayerGameStats() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (stats: PlayerGameStats) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updatePlayerGameStats(stats);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playerGameStats'] });
    },
  });
}

export function useCreateTeamGameStats() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (stats: TeamGameStats) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createTeamGameStats(stats);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teamGameStats'] });
    },
  });
}

export function useUpdateTeamGameStats() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (stats: TeamGameStats) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateTeamGameStats(stats);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teamGameStats'] });
    },
  });
}

export function useCreateHighlight() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (highlight: HighlightClip) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createHighlight(highlight);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['highlights'] });
    },
  });
}

export function useUpdateHighlight() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (highlight: HighlightClip) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateHighlight(highlight);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['highlights'] });
    },
  });
}

export function useDeleteHighlight() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteHighlight(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['highlights'] });
    },
  });
}

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useGetCallerUserRole() {
  const { actor, isFetching } = useActor();

  return useQuery<UserRole>({
    queryKey: ['currentUserRole'],
    queryFn: async () => {
      if (!actor) return 'guest' as UserRole;
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCoachAssignment() {
  const { actor, isFetching } = useActor();

  return useQuery<bigint | null>({
    queryKey: ['coachAssignment'],
    queryFn: async () => {
      if (!actor) return null;
      const principal = await actor.getCallerUserRole();
      if (principal === 'guest') return null;
      return actor.getCoachAssignment(await actor.getCallerUserRole() as any);
    },
    enabled: !!actor && !isFetching,
  });
}
