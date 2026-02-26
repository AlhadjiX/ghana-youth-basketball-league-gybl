import { useGetAllActiveSeasons, useGetHighlightsBySeason, useGetGamesBySeason, useGetAllTeams, useGetAllPlayers } from '../hooks/useQueries';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '../components/ui/carousel';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import VideoEmbed from '../components/VideoEmbed';
import GameCard from '../components/GameCard';
import { Link } from '@tanstack/react-router';
import { Trophy, Calendar, Users } from 'lucide-react';
import { useMemo } from 'react';
import { GameStatus } from '../backend';

export default function HomePage() {
  const { data: activeSeasons = [] } = useGetAllActiveSeasons();
  const currentSeason = activeSeasons[0];
  const { data: highlights = [] } = useGetHighlightsBySeason(currentSeason?.id || null);
  const { data: games = [] } = useGetGamesBySeason(currentSeason?.id || null);
  const { data: teams = [] } = useGetAllTeams();
  const { data: players = [] } = useGetAllPlayers();

  const finalGames = games.filter((g) => g.status === GameStatus.final_).sort((a, b) => Number(b.date_time - a.date_time));
  const upcomingGames = games
    .filter((g) => g.status === GameStatus.scheduled)
    .sort((a, b) => Number(a.date_time - b.date_time))
    .slice(0, 10);
  const latestResults = finalGames.slice(0, 10);

  const topPlayers = useMemo(() => {
    return {
      points: players.slice(0, 5),
      rebounds: players.slice(0, 5),
      assists: players.slice(0, 5),
    };
  }, [players]);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section
        className="relative h-[400px] md:h-[500px] bg-cover bg-center"
        style={{ backgroundImage: 'url(/assets/generated/hero-basketball.dim_1920x600.png)' }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 to-black/40" />
        <div className="relative container h-full flex flex-col justify-center">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">Ghana Youth Basketball League</h1>
          <p className="text-xl md:text-2xl text-white/90 mb-8">
            {currentSeason ? `${currentSeason.name} Season` : 'Building the Future of Basketball'}
          </p>
          <div className="flex flex-wrap gap-4">
            <Link to="/standings">
              <button className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-3 rounded-full font-semibold transition-colors">
                View Standings
              </button>
            </Link>
            <Link to="/schedule">
              <button className="bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-full font-semibold backdrop-blur-sm transition-colors border border-white/20">
                See Schedule
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="flex items-center gap-4 p-6">
              <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center">
                <Trophy className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{teams.length}</div>
                <div className="text-sm text-muted-foreground">Active Teams</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 p-6">
              <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{players.length}</div>
                <div className="text-sm text-muted-foreground">Registered Players</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 p-6">
              <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{games.length}</div>
                <div className="text-sm text-muted-foreground">Games This Season</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Featured Highlights */}
      {highlights.length > 0 && (
        <section className="container py-12">
          <h2 className="text-3xl font-bold mb-8">Featured Highlights</h2>
          <Carousel className="w-full">
            <CarouselContent>
              {highlights.slice(0, 5).map((highlight) => (
                <CarouselItem key={highlight.id.toString()} className="md:basis-1/2 lg:basis-1/3">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">{highlight.clip_title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <VideoEmbed url={highlight.clip_url} title={highlight.clip_title} />
                    </CardContent>
                  </Card>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </section>
      )}

      {/* Latest Results */}
      {latestResults.length > 0 && (
        <section className="container py-12">
          <h2 className="text-3xl font-bold mb-8">Latest Results</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {latestResults.slice(0, 6).map((game) => {
              const homeTeam = teams.find((t) => t.id === game.home_team_id);
              const awayTeam = teams.find((t) => t.id === game.away_team_id);
              return <GameCard key={game.id.toString()} game={game} homeTeam={homeTeam || null} awayTeam={awayTeam || null} />;
            })}
          </div>
        </section>
      )}

      {/* Upcoming Games */}
      {upcomingGames.length > 0 && (
        <section className="container py-12">
          <h2 className="text-3xl font-bold mb-8">Upcoming Games</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {upcomingGames.slice(0, 6).map((game) => {
              const homeTeam = teams.find((t) => t.id === game.home_team_id);
              const awayTeam = teams.find((t) => t.id === game.away_team_id);
              return <GameCard key={game.id.toString()} game={game} homeTeam={homeTeam || null} awayTeam={awayTeam || null} />;
            })}
          </div>
        </section>
      )}

      {/* Top Players */}
      {players.length > 0 && (
        <section className="container py-12">
          <h2 className="text-3xl font-bold mb-8">Top Players</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Points Leaders</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topPlayers.points.map((player, idx) => (
                    <Link key={player.id.toString()} to="/players/$id" params={{ id: player.id.toString() }}>
                      <div className="flex items-center gap-3 hover:bg-muted/50 p-2 rounded-lg transition-colors cursor-pointer">
                        <div className="text-lg font-bold text-muted-foreground w-6">{idx + 1}</div>
                        <img
                          src={player.photo_url || '/assets/generated/player-placeholder.dim_400x400.png'}
                          alt={`${player.first_name} ${player.last_name}`}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div className="flex-1">
                          <div className="font-semibold">
                            {player.first_name} {player.last_name}
                          </div>
                          <div className="text-sm text-muted-foreground">{player.position}</div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Rebounds Leaders</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topPlayers.rebounds.map((player, idx) => (
                    <Link key={player.id.toString()} to="/players/$id" params={{ id: player.id.toString() }}>
                      <div className="flex items-center gap-3 hover:bg-muted/50 p-2 rounded-lg transition-colors cursor-pointer">
                        <div className="text-lg font-bold text-muted-foreground w-6">{idx + 1}</div>
                        <img
                          src={player.photo_url || '/assets/generated/player-placeholder.dim_400x400.png'}
                          alt={`${player.first_name} ${player.last_name}`}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div className="flex-1">
                          <div className="font-semibold">
                            {player.first_name} {player.last_name}
                          </div>
                          <div className="text-sm text-muted-foreground">{player.position}</div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Assists Leaders</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topPlayers.assists.map((player, idx) => (
                    <Link key={player.id.toString()} to="/players/$id" params={{ id: player.id.toString() }}>
                      <div className="flex items-center gap-3 hover:bg-muted/50 p-2 rounded-lg transition-colors cursor-pointer">
                        <div className="text-lg font-bold text-muted-foreground w-6">{idx + 1}</div>
                        <img
                          src={player.photo_url || '/assets/generated/player-placeholder.dim_400x400.png'}
                          alt={`${player.first_name} ${player.last_name}`}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div className="flex-1">
                          <div className="font-semibold">
                            {player.first_name} {player.last_name}
                          </div>
                          <div className="text-sm text-muted-foreground">{player.position}</div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      )}
    </div>
  );
}
