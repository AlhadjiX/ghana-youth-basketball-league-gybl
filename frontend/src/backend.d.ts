import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Player {
    id: bigint;
    bio: string;
    dob: Time;
    height: string;
    photo_url: string;
    school: string;
    hometown: string;
    first_name: string;
    last_name: string;
    position: string;
}
export interface UserProfile {
    name: string;
    email?: string;
}
export interface TeamSeason {
    id: bigint;
    coach_name: string;
    season_id: bigint;
    team_id: bigint;
    home_court: string;
    division_id: bigint;
}
export type Time = bigint;
export interface Game {
    id: bigint;
    status: GameStatus;
    season_id: bigint;
    home_team_id: bigint;
    date_time: Time;
    away_score: bigint;
    division_id: bigint;
    home_score: bigint;
    location: string;
    away_team_id: bigint;
}
export interface Roster {
    id: bigint;
    player_id: bigint;
    status: RosterStatus;
    season_id: bigint;
    team_id: bigint;
    jersey_number: bigint;
}
export interface Division {
    id: bigint;
    season_id: bigint;
    name: string;
    rules_json: string;
}
export interface TeamGameStats {
    id: bigint;
    assists: bigint;
    rebounds: bigint;
    team_id: bigint;
    game_id: bigint;
    points: bigint;
}
export interface Season {
    id: bigint;
    name: string;
    end_date: Time;
    start_date: Time;
    is_active: boolean;
}
export interface PlayerGameStats {
    id: bigint;
    player_id: bigint;
    fouls: bigint;
    steals: bigint;
    three_made: bigint;
    three_att: bigint;
    assists: bigint;
    rebounds: bigint;
    minutes: bigint;
    fg_att: bigint;
    team_id: bigint;
    turnovers: bigint;
    game_id: bigint;
    blocks: bigint;
    fg_made: bigint;
    ft_att: bigint;
    ft_made: bigint;
    points: bigint;
}
export interface HighlightClip {
    id: bigint;
    clip_title: string;
    team_ids: Array<bigint>;
    season_id: bigint;
    clip_url: string;
    created_at: Time;
    game_id?: bigint;
    player_ids: Array<bigint>;
}
export interface Team {
    id: bigint;
    secondary_color: string;
    city: string;
    name: string;
    logo_url: string;
    primary_color: string;
}
export enum GameStatus {
    final_ = "final",
    scheduled = "scheduled",
    live = "live"
}
export enum RosterStatus {
    active = "active",
    injured = "injured"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    assignCoachToTeam(coach: Principal, team_id: bigint): Promise<void>;
    createDivision(division: Division): Promise<void>;
    createGame(game: Game): Promise<void>;
    createHighlight(highlight: HighlightClip): Promise<void>;
    createPlayer(player: Player): Promise<void>;
    createPlayerGameStats(stats: PlayerGameStats): Promise<void>;
    createRoster(roster: Roster): Promise<void>;
    createSeason(season: Season): Promise<void>;
    createTeam(team: Team): Promise<void>;
    createTeamGameStats(stats: TeamGameStats): Promise<void>;
    createTeamSeason(teamSeason: TeamSeason): Promise<void>;
    deleteDivision(id: bigint): Promise<void>;
    deleteGame(id: bigint): Promise<void>;
    deleteHighlight(id: bigint): Promise<void>;
    deletePlayer(id: bigint): Promise<void>;
    deletePlayerGameStats(id: bigint): Promise<void>;
    deleteRoster(id: bigint): Promise<void>;
    deleteSeason(id: bigint): Promise<void>;
    deleteTeam(id: bigint): Promise<void>;
    deleteTeamGameStats(id: bigint): Promise<void>;
    deleteTeamSeason(id: bigint): Promise<void>;
    getAllActiveSeasons(): Promise<Array<Season>>;
    getAllPlayers(): Promise<Array<Player>>;
    getAllSeasons(): Promise<Array<Season>>;
    getAllTeams(): Promise<Array<Team>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCoachAssignment(coach: Principal): Promise<bigint | null>;
    getDivision(id: bigint): Promise<Division | null>;
    getDivisionsBySeason(season_id: bigint): Promise<Array<Division>>;
    getGame(id: bigint): Promise<Game | null>;
    getGamesBySeason(season_id: bigint): Promise<Array<Game>>;
    getGamesByTeam(team_id: bigint): Promise<Array<Game>>;
    getHighlight(id: bigint): Promise<HighlightClip | null>;
    getHighlightsByGame(game_id: bigint): Promise<Array<HighlightClip>>;
    getHighlightsBySeason(season_id: bigint): Promise<Array<HighlightClip>>;
    getPlayer(id: bigint): Promise<Player | null>;
    getPlayerGameStatsByGame(game_id: bigint): Promise<Array<PlayerGameStats>>;
    getPlayerGameStatsByPlayer(player_id: bigint): Promise<Array<PlayerGameStats>>;
    getRosterBySeason(season_id: bigint): Promise<Array<Roster>>;
    getRosterByTeamAndSeason(team_id: bigint, season_id: bigint): Promise<Array<Roster>>;
    getSeason(id: bigint): Promise<Season | null>;
    getTeam(id: bigint): Promise<Team | null>;
    getTeamGameStatsByGame(game_id: bigint): Promise<Array<TeamGameStats>>;
    getTeamGameStatsByTeam(team_id: bigint): Promise<Array<TeamGameStats>>;
    getTeamSeasonsBySeason(season_id: bigint): Promise<Array<TeamSeason>>;
    getTeamSeasonsByTeam(team_id: bigint): Promise<Array<TeamSeason>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    removeCoachAssignment(coach: Principal): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateDivision(division: Division): Promise<void>;
    updateGame(game: Game): Promise<void>;
    updateHighlight(highlight: HighlightClip): Promise<void>;
    updatePlayer(player: Player): Promise<void>;
    updatePlayerGameStats(stats: PlayerGameStats): Promise<void>;
    updateRoster(roster: Roster): Promise<void>;
    updateSeason(season: Season): Promise<void>;
    updateTeam(team: Team): Promise<void>;
    updateTeamGameStats(stats: TeamGameStats): Promise<void>;
    updateTeamSeason(teamSeason: TeamSeason): Promise<void>;
}
