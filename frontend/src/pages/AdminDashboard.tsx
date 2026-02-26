import { Link } from '@tanstack/react-router';
import { Card, CardContent } from '../components/ui/card';
import { Calendar, Trophy, Users, UserCircle, ClipboardList, BarChart3, Video, Settings } from 'lucide-react';
import { useGetCallerUserRole } from '../hooks/useQueries';

export default function AdminDashboard() {
  const { data: userRole } = useGetCallerUserRole();
  const isAdmin = userRole === 'admin';

  const tiles = [
    { title: 'Seasons', icon: Calendar, path: '/admin/seasons', adminOnly: true },
    { title: 'Teams', icon: Trophy, path: '/admin/teams', adminOnly: false },
    { title: 'Players', icon: Users, path: '/admin/players', adminOnly: false },
    { title: 'Roster', icon: ClipboardList, path: '/admin/roster', adminOnly: false },
    { title: 'Games', icon: Settings, path: '/admin/games', adminOnly: false },
    { title: 'Stats Entry', icon: BarChart3, path: '/admin/stats', adminOnly: false },
    { title: 'Highlights', icon: Video, path: '/admin/highlights', adminOnly: false },
  ];

  const visibleTiles = tiles.filter((tile) => !tile.adminOnly || isAdmin);

  return (
    <div className="container py-12">
      <h1 className="text-4xl font-bold mb-8">Admin Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {visibleTiles.map((tile) => (
          <Link key={tile.path} to={tile.path}>
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardContent className="p-6 flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center mb-4">
                  <tile.icon className="h-8 w-8 text-orange-600" />
                </div>
                <h3 className="font-bold text-lg">{tile.title}</h3>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
