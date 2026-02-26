import Text "mo:core/Text";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";

actor {
  include MixinStorage();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    name : Text;
    email : ?Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public type Season = {
    id : Nat;
    name : Text;
    start_date : Time.Time;
    end_date : Time.Time;
    is_active : Bool;
  };

  public type Division = {
    id : Nat;
    season_id : Nat;
    name : Text;
    rules_json : Text;
  };

  public type Team = {
    id : Nat;
    name : Text;
    city : Text;
    logo_url : Text;
    primary_color : Text;
    secondary_color : Text;
  };

  public type TeamSeason = {
    id : Nat;
    team_id : Nat;
    season_id : Nat;
    division_id : Nat;
    coach_name : Text;
    home_court : Text;
  };

  public type Player = {
    id : Nat;
    first_name : Text;
    last_name : Text;
    dob : Time.Time;
    height : Text;
    position : Text;
    hometown : Text;
    school : Text;
    bio : Text;
    photo_url : Text;
  };

  public type RosterStatus = {
    #active;
    #injured;
  };

  public type Roster = {
    id : Nat;
    season_id : Nat;
    team_id : Nat;
    player_id : Nat;
    jersey_number : Nat;
    status : RosterStatus;
  };

  public type GameStatus = {
    #scheduled;
    #live;
    #final;
  };

  public type Game = {
    id : Nat;
    season_id : Nat;
    division_id : Nat;
    date_time : Time.Time;
    location : Text;
    home_team_id : Nat;
    away_team_id : Nat;
    status : GameStatus;
    home_score : Nat;
    away_score : Nat;
  };

  public type PlayerGameStats = {
    id : Nat;
    game_id : Nat;
    player_id : Nat;
    team_id : Nat;
    minutes : Nat;
    points : Nat;
    rebounds : Nat;
    assists : Nat;
    steals : Nat;
    blocks : Nat;
    fg_made : Nat;
    fg_att : Nat;
    three_made : Nat;
    three_att : Nat;
    ft_made : Nat;
    ft_att : Nat;
    turnovers : Nat;
    fouls : Nat;
  };

  public type TeamGameStats = {
    id : Nat;
    game_id : Nat;
    team_id : Nat;
    points : Nat;
    rebounds : Nat;
    assists : Nat;
  };

  public type HighlightClip = {
    id : Nat;
    season_id : Nat;
    game_id : ?Nat;
    clip_title : Text;
    clip_url : Text;
    team_ids : [Nat];
    player_ids : [Nat];
    created_at : Time.Time;
  };

  let seasons = Map.empty<Nat, Season>();
  let divisions = Map.empty<Nat, Division>();
  let teams = Map.empty<Nat, Team>();
  let teamSeasons = Map.empty<Nat, TeamSeason>();
  let players = Map.empty<Nat, Player>();
  let rosters = Map.empty<Nat, Roster>();
  let games = Map.empty<Nat, Game>();
  let playerGameStats = Map.empty<Nat, PlayerGameStats>();
  let teamGameStats = Map.empty<Nat, TeamGameStats>();
  let highlightClips = Map.empty<Nat, HighlightClip>();
  let coachAssignments = Map.empty<Principal, Nat>();

  func isCoachOfTeam(caller : Principal, team_id : Nat) : Bool {
    switch (coachAssignments.get(caller)) {
      case (?assigned_team_id) { assigned_team_id == team_id };
      case null { false };
    };
  };

  func canModifyTeam(caller : Principal, team_id : Nat) : Bool {
    AccessControl.isAdmin(accessControlState, caller) or isCoachOfTeam(caller, team_id);
  };

  func getTeamsFromGame(game_id : Nat) : ?(Nat, Nat) {
    switch (games.get(game_id)) {
      case (?game) { ?(game.home_team_id, game.away_team_id) };
      case null { null };
    };
  };

  func canModifyGame(caller : Principal, game_id : Nat) : Bool {
    if (AccessControl.isAdmin(accessControlState, caller)) {
      return true;
    };
    switch (getTeamsFromGame(game_id)) {
      case (?(home_team_id, away_team_id)) {
        isCoachOfTeam(caller, home_team_id) or isCoachOfTeam(caller, away_team_id);
      };
      case null { false };
    };
  };

  public query func getAllSeasons() : async [Season] {
    seasons.values().toArray();
  };

  public query func getAllActiveSeasons() : async [Season] {
    let filtered = seasons.values().toArray().filter(func(season) { season.is_active });
    filtered;
  };

  public query func getSeason(id : Nat) : async ?Season {
    seasons.get(id);
  };

  public shared ({ caller }) func createSeason(season : Season) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create seasons");
    };
    if (seasons.containsKey(season.id)) {
      Runtime.trap("Season already exists");
    };
    seasons.add(season.id, season);
  };

  public shared ({ caller }) func updateSeason(season : Season) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update seasons");
    };
    if (not seasons.containsKey(season.id)) {
      Runtime.trap("Season not found");
    };
    seasons.add(season.id, season);
  };

  public shared ({ caller }) func deleteSeason(id : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete seasons");
    };
    seasons.remove(id);
  };

  public query func getDivisionsBySeason(season_id : Nat) : async [Division] {
    let filtered = divisions.values().toArray().filter(func(division) { division.season_id == season_id });
    filtered;
  };

  public query func getDivision(id : Nat) : async ?Division {
    divisions.get(id);
  };

  public shared ({ caller }) func createDivision(division : Division) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create divisions");
    };
    if (divisions.containsKey(division.id)) {
      Runtime.trap("Division already exists");
    };
    divisions.add(division.id, division);
  };

  public shared ({ caller }) func updateDivision(division : Division) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update divisions");
    };
    if (not divisions.containsKey(division.id)) {
      Runtime.trap("Division not found");
    };
    divisions.add(division.id, division);
  };

  public shared ({ caller }) func deleteDivision(id : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete divisions");
    };
    divisions.remove(id);
  };

  public query func getAllTeams() : async [Team] {
    teams.values().toArray();
  };

  public query func getTeam(id : Nat) : async ?Team {
    teams.get(id);
  };

  public shared ({ caller }) func createTeam(team : Team) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create teams");
    };
    if (teams.containsKey(team.id)) {
      Runtime.trap("Team already exists");
    };
    teams.add(team.id, team);
  };

  public shared ({ caller }) func updateTeam(team : Team) : async () {
    if (not canModifyTeam(caller, team.id)) {
      Runtime.trap("Unauthorized: Only admins or assigned coaches can update teams");
    };
    if (not teams.containsKey(team.id)) {
      Runtime.trap("Team not found");
    };
    teams.add(team.id, team);
  };

  public shared ({ caller }) func deleteTeam(id : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete teams");
    };
    teams.remove(id);
  };

  public shared ({ caller }) func assignCoachToTeam(coach : Principal, team_id : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can assign coaches");
    };
    if (not teams.containsKey(team_id)) {
      Runtime.trap("Team not found");
    };
    coachAssignments.add(coach, team_id);
  };

  public shared ({ caller }) func removeCoachAssignment(coach : Principal) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can remove coach assignments");
    };
    coachAssignments.remove(coach);
  };

  public query ({ caller }) func getCoachAssignment(coach : Principal) : async ?Nat {
    if (caller != coach and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own assignment");
    };
    coachAssignments.get(coach);
  };

  public query func getTeamSeasonsByTeam(team_id : Nat) : async [TeamSeason] {
    let filtered = teamSeasons.values().toArray().filter(func(ts) { ts.team_id == team_id });
    filtered;
  };

  public query func getTeamSeasonsBySeason(season_id : Nat) : async [TeamSeason] {
    let filtered = teamSeasons.values().toArray().filter(func(ts) { ts.season_id == season_id });
    filtered;
  };

  public shared ({ caller }) func createTeamSeason(teamSeason : TeamSeason) : async () {
    if (not canModifyTeam(caller, teamSeason.team_id)) {
      Runtime.trap("Unauthorized: Only admins or assigned coaches can create team seasons");
    };
    if (teamSeasons.containsKey(teamSeason.id)) {
      Runtime.trap("TeamSeason already exists");
    };
    teamSeasons.add(teamSeason.id, teamSeason);
  };

  public shared ({ caller }) func updateTeamSeason(teamSeason : TeamSeason) : async () {
    if (not canModifyTeam(caller, teamSeason.team_id)) {
      Runtime.trap("Unauthorized: Only admins or assigned coaches can update team seasons");
    };
    if (not teamSeasons.containsKey(teamSeason.id)) {
      Runtime.trap("TeamSeason not found");
    };
    teamSeasons.add(teamSeason.id, teamSeason);
  };

  public shared ({ caller }) func deleteTeamSeason(id : Nat) : async () {
    switch (teamSeasons.get(id)) {
      case (?ts) {
        if (not canModifyTeam(caller, ts.team_id)) {
          Runtime.trap("Unauthorized: Only admins or assigned coaches can delete team seasons");
        };
        teamSeasons.remove(id);
      };
      case null {
        Runtime.trap("TeamSeason not found");
      };
    };
  };

  public query func getAllPlayers() : async [Player] {
    players.values().toArray();
  };

  public query func getPlayer(id : Nat) : async ?Player {
    players.get(id);
  };

  public shared ({ caller }) func createPlayer(player : Player) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only admins and coaches can create players");
    };
    if (players.containsKey(player.id)) {
      Runtime.trap("Player already exists");
    };
    players.add(player.id, player);
  };

  public shared ({ caller }) func updatePlayer(player : Player) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only admins and coaches can update players");
    };
    if (not players.containsKey(player.id)) {
      Runtime.trap("Player not found");
    };
    players.add(player.id, player);
  };

  public shared ({ caller }) func deletePlayer(id : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only admins and coaches can delete players");
    };
    players.remove(id);
  };

  public query func getRosterByTeamAndSeason(team_id : Nat, season_id : Nat) : async [Roster] {
    let filtered = rosters.values().toArray().filter(func(r) {
      r.team_id == team_id and r.season_id == season_id
    });
    filtered;
  };

  public query func getRosterBySeason(season_id : Nat) : async [Roster] {
    let filtered = rosters.values().toArray().filter(func(r) { r.season_id == season_id });
    filtered;
  };

  public shared ({ caller }) func createRoster(roster : Roster) : async () {
    if (not canModifyTeam(caller, roster.team_id)) {
      Runtime.trap("Unauthorized: Only admins or assigned coaches can create roster entries");
    };
    if (rosters.containsKey(roster.id)) {
      Runtime.trap("Roster entry already exists");
    };
    rosters.add(roster.id, roster);
  };

  public shared ({ caller }) func updateRoster(roster : Roster) : async () {
    if (not canModifyTeam(caller, roster.team_id)) {
      Runtime.trap("Unauthorized: Only admins or assigned coaches can update roster entries");
    };
    if (not rosters.containsKey(roster.id)) {
      Runtime.trap("Roster entry not found");
    };
    rosters.add(roster.id, roster);
  };

  public shared ({ caller }) func deleteRoster(id : Nat) : async () {
    switch (rosters.get(id)) {
      case (?r) {
        if (not canModifyTeam(caller, r.team_id)) {
          Runtime.trap("Unauthorized: Only admins or assigned coaches can delete roster entries");
        };
        rosters.remove(id);
      };
      case null {
        Runtime.trap("Roster entry not found");
      };
    };
  };

  public query func getGamesBySeason(season_id : Nat) : async [Game] {
    let filtered = games.values().toArray().filter(func(g) { g.season_id == season_id });
    filtered;
  };

  public query func getGamesByTeam(team_id : Nat) : async [Game] {
    let filtered = games.values().toArray().filter(func(g) {
      g.home_team_id == team_id or g.away_team_id == team_id
    });
    filtered;
  };

  public query func getGame(id : Nat) : async ?Game {
    games.get(id);
  };

  public shared ({ caller }) func createGame(game : Game) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only admins and coaches can create games");
    };
    if (games.containsKey(game.id)) {
      Runtime.trap("Game already exists");
    };
    games.add(game.id, game);
  };

  public shared ({ caller }) func updateGame(game : Game) : async () {
    if (not canModifyGame(caller, game.id)) {
      Runtime.trap("Unauthorized: Only admins or coaches of participating teams can update games");
    };
    if (not games.containsKey(game.id)) {
      Runtime.trap("Game not found");
    };
    games.add(game.id, game);
  };

  public shared ({ caller }) func deleteGame(id : Nat) : async () {
    if (not canModifyGame(caller, id)) {
      Runtime.trap("Unauthorized: Only admins or coaches of participating teams can delete games");
    };
    games.remove(id);
  };

  public query func getPlayerGameStatsByGame(game_id : Nat) : async [PlayerGameStats] {
    let filtered = playerGameStats.values().toArray().filter(func(s) { s.game_id == game_id });
    filtered;
  };

  public query func getPlayerGameStatsByPlayer(player_id : Nat) : async [PlayerGameStats] {
    let filtered = playerGameStats.values().toArray().filter(func(s) { s.player_id == player_id });
    filtered;
  };

  public shared ({ caller }) func createPlayerGameStats(stats : PlayerGameStats) : async () {
    if (not canModifyGame(caller, stats.game_id)) {
      Runtime.trap("Unauthorized: Only admins or coaches of participating teams can create stats");
    };
    if (playerGameStats.containsKey(stats.id)) {
      Runtime.trap("Player game stats already exist");
    };
    playerGameStats.add(stats.id, stats);
  };

  public shared ({ caller }) func updatePlayerGameStats(stats : PlayerGameStats) : async () {
    if (not canModifyGame(caller, stats.game_id)) {
      Runtime.trap("Unauthorized: Only admins or coaches of participating teams can update stats");
    };
    if (not playerGameStats.containsKey(stats.id)) {
      Runtime.trap("Player game stats not found");
    };
    playerGameStats.add(stats.id, stats);
  };

  public shared ({ caller }) func deletePlayerGameStats(id : Nat) : async () {
    switch (playerGameStats.get(id)) {
      case (?stats) {
        if (not canModifyGame(caller, stats.game_id)) {
          Runtime.trap("Unauthorized: Only admins or coaches of participating teams can delete stats");
        };
        playerGameStats.remove(id);
      };
      case null {
        Runtime.trap("Player game stats not found");
      };
    };
  };

  public query func getTeamGameStatsByGame(game_id : Nat) : async [TeamGameStats] {
    let filtered = teamGameStats.values().toArray().filter(func(s) { s.game_id == game_id });
    filtered;
  };

  public query func getTeamGameStatsByTeam(team_id : Nat) : async [TeamGameStats] {
    let filtered = teamGameStats.values().toArray().filter(func(s) { s.team_id == team_id });
    filtered;
  };

  public shared ({ caller }) func createTeamGameStats(stats : TeamGameStats) : async () {
    if (not canModifyGame(caller, stats.game_id)) {
      Runtime.trap("Unauthorized: Only admins or coaches of participating teams can create team stats");
    };
    if (teamGameStats.containsKey(stats.id)) {
      Runtime.trap("Team game stats already exist");
    };
    teamGameStats.add(stats.id, stats);
  };

  public shared ({ caller }) func updateTeamGameStats(stats : TeamGameStats) : async () {
    if (not canModifyGame(caller, stats.game_id)) {
      Runtime.trap("Unauthorized: Only admins or coaches of participating teams can update team stats");
    };
    if (not teamGameStats.containsKey(stats.id)) {
      Runtime.trap("Team game stats not found");
    };
    teamGameStats.add(stats.id, stats);
  };

  public shared ({ caller }) func deleteTeamGameStats(id : Nat) : async () {
    switch (teamGameStats.get(id)) {
      case (?stats) {
        if (not canModifyGame(caller, stats.game_id)) {
          Runtime.trap("Unauthorized: Only admins or coaches of participating teams can delete team stats");
        };
        teamGameStats.remove(id);
      };
      case null {
        Runtime.trap("Team game stats not found");
      };
    };
  };

  public query func getHighlightsBySeason(season_id : Nat) : async [HighlightClip] {
    let filtered = highlightClips.values().toArray().filter(func(h) { h.season_id == season_id });
    filtered;
  };

  public query func getHighlightsByGame(game_id : Nat) : async [HighlightClip] {
    let filtered = highlightClips.values().toArray().filter(func(h) {
      switch (h.game_id) {
        case (?gid) { gid == game_id };
        case null { false };
      };
    });
    filtered;
  };

  public query func getHighlight(id : Nat) : async ?HighlightClip {
    highlightClips.get(id);
  };

  public shared ({ caller }) func createHighlight(highlight : HighlightClip) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only admins and coaches can create highlights");
    };
    if (highlightClips.containsKey(highlight.id)) {
      Runtime.trap("Highlight already exists");
    };
    highlightClips.add(highlight.id, highlight);
  };

  public shared ({ caller }) func updateHighlight(highlight : HighlightClip) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only admins and coaches can update highlights");
    };
    if (not highlightClips.containsKey(highlight.id)) {
      Runtime.trap("Highlight not found");
    };
    highlightClips.add(highlight.id, highlight);
  };

  public shared ({ caller }) func deleteHighlight(id : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only admins and coaches can delete highlights");
    };
    highlightClips.remove(id);
  };
};
