import { RouterProvider, createRouter, createRoute, createRootRoute } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import StandingsPage from './pages/StandingsPage';
import SchedulePage from './pages/SchedulePage';
import TeamsDirectoryPage from './pages/TeamsDirectoryPage';
import PlayersDirectoryPage from './pages/PlayersDirectoryPage';
import TeamPage from './pages/TeamPage';
import PlayerPage from './pages/PlayerPage';
import GamePage from './pages/GamePage';
import AdminDashboard from './pages/AdminDashboard';
import SeasonManagerPage from './pages/admin/SeasonManagerPage';
import TeamManagerPage from './pages/admin/TeamManagerPage';
import PlayerManagerPage from './pages/admin/PlayerManagerPage';
import RosterManagerPage from './pages/admin/RosterManagerPage';
import GameManagerPage from './pages/admin/GameManagerPage';
import StatsEntryPage from './pages/admin/StatsEntryPage';
import HighlightsManagerPage from './pages/admin/HighlightsManagerPage';

const rootRoute = createRootRoute({
  component: Layout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});

const standingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/standings',
  component: StandingsPage,
});

const scheduleRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/schedule',
  component: SchedulePage,
});

const teamsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/teams',
  component: TeamsDirectoryPage,
});

const teamRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/teams/$id',
  component: TeamPage,
});

const playersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/players',
  component: PlayersDirectoryPage,
});

const playerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/players/$id',
  component: PlayerPage,
});

const gameRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/games/$id',
  component: GamePage,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  component: AdminDashboard,
});

const adminSeasonsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/seasons',
  component: SeasonManagerPage,
});

const adminTeamsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/teams',
  component: TeamManagerPage,
});

const adminPlayersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/players',
  component: PlayerManagerPage,
});

const adminRosterRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/roster',
  component: RosterManagerPage,
});

const adminGamesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/games',
  component: GameManagerPage,
});

const adminStatsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/stats',
  component: StatsEntryPage,
});

const adminHighlightsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/highlights',
  component: HighlightsManagerPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  standingsRoute,
  scheduleRoute,
  teamsRoute,
  teamRoute,
  playersRoute,
  playerRoute,
  gameRoute,
  adminRoute,
  adminSeasonsRoute,
  adminTeamsRoute,
  adminPlayersRoute,
  adminRosterRoute,
  adminGamesRoute,
  adminStatsRoute,
  adminHighlightsRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}
