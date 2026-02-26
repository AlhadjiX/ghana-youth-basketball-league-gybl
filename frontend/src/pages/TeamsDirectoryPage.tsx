import { useState } from 'react';
import { useGetAllTeams } from '../hooks/useQueries';
import { Card, CardContent } from '../components/ui/card';
import { Link } from '@tanstack/react-router';
import SearchInput from '../components/SearchInput';

export default function TeamsDirectoryPage() {
  const { data: teams = [] } = useGetAllTeams();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTeams = teams.filter((team) =>
    team.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    team.city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="container py-12">
      <h1 className="text-4xl font-bold mb-8">Teams</h1>

      <SearchInput
        value={searchQuery}
        onChange={setSearchQuery}
        placeholder="Search teams..."
        className="max-w-md mb-8"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredTeams.length === 0 ? (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            No teams found
          </div>
        ) : (
          filteredTeams.map((team) => (
            <Link key={team.id.toString()} to="/teams/$id" params={{ id: team.id.toString() }}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardContent className="p-6 flex flex-col items-center text-center">
                  <img
                    src={team.logo_url || '/assets/generated/team-placeholder.dim_256x256.png'}
                    alt={team.name}
                    className="w-24 h-24 object-contain mb-4"
                  />
                  <h3 className="font-bold text-lg mb-1">{team.name}</h3>
                  <p className="text-sm text-muted-foreground">{team.city}</p>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
