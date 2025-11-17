'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { UserWithoutPassword } from '@/lib/auth';
import Link from 'next/link';

interface Match {
  match: {
    id: string;
    user1Id: string;
    user2Id: string;
    createdAt: string;
  };
  otherUser: UserWithoutPassword;
}

export default function MatchesPage() {
  const { user, token, logout, isLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/signin');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user && token) {
      fetchMatches();
    }
  }, [user, token]);

  const fetchMatches = async () => {
    try {
      const response = await fetch('/api/matches', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setMatches(data.matches || []);
    } catch (error) {
      console.error('Failed to fetch matches:', error);
    } finally {
      setLoading(false);
    }
  };

  if (isLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="p-4 flex justify-between items-center" style={{ borderBottom: '1px solid var(--card-border)' }}>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--primary)' }}>Coupling</h1>
        <div className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="px-3 py-2 rounded-lg text-sm font-medium"
            style={{
              backgroundColor: 'var(--card-bg)',
              border: '1px solid var(--card-border)',
            }}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <Link
            href="/app"
            className="px-4 py-2 rounded-lg font-medium"
            style={{
              backgroundColor: 'var(--card-bg)',
              border: '1px solid var(--card-border)',
            }}
          >
            🔍 Discover
          </Link>
          <button
            onClick={logout}
            className="px-4 py-2 rounded-lg font-medium"
            style={{
              backgroundColor: 'var(--card-bg)',
              border: '1px solid var(--card-border)',
            }}
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 p-4 md:p-8">
        <h2 className="text-3xl font-bold mb-6">Your Matches</h2>

        {matches.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">💔</div>
            <h3 className="text-2xl font-bold mb-2">No matches yet</h3>
            <p className="opacity-75 mb-6">Start swiping to find your perfect collaborator!</p>
            <Link
              href="/app"
              className="inline-block px-6 py-3 rounded-full font-semibold"
              style={{ backgroundColor: 'var(--primary)', color: 'white' }}
            >
              Start Swiping
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {matches.map((match) => (
              <Link
                key={match.match.id}
                href={`/app/chat?userId=${match.otherUser.id}`}
                className="p-6 rounded-2xl hover:shadow-xl transition-all cursor-pointer"
                style={{
                  backgroundColor: 'var(--card-bg)',
                  border: '1px solid var(--card-border)',
                }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold mb-1">{match.otherUser.name}</h3>
                    <p className="opacity-75 text-sm">{match.otherUser.university}</p>
                    <p className="opacity-60 text-xs">{match.otherUser.country}</p>
                  </div>
                  <div
                    className="px-3 py-1 rounded-full text-xs font-semibold"
                    style={{
                      backgroundColor: match.otherUser.userType === 'technical' ? 'var(--primary)' : 'var(--secondary)',
                      color: 'white',
                    }}
                  >
                    {match.otherUser.userType === 'technical' ? '💻' : '💡'}
                  </div>
                </div>

                {match.otherUser.bio && (
                  <p className="opacity-75 text-sm mb-4 line-clamp-2">{match.otherUser.bio}</p>
                )}

                {match.otherUser.userType === 'technical' ? (
                  <>
                    {match.otherUser.skills && match.otherUser.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4">
                        {match.otherUser.skills.slice(0, 3).map((skill, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 rounded-full text-xs"
                            style={{ backgroundColor: 'var(--accent)', color: 'var(--foreground)' }}
                          >
                            {skill}
                          </span>
                        ))}
                        {match.otherUser.skills.length > 3 && (
                          <span className="px-2 py-1 text-xs opacity-60">
                            +{match.otherUser.skills.length - 3} more
                          </span>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {match.otherUser.projectIdea && (
                      <p className="opacity-75 text-sm line-clamp-2 mb-2">
                        💡 {match.otherUser.projectIdea}
                      </p>
                    )}
                  </>
                )}

                <div
                  className="mt-4 pt-4 text-sm font-medium text-center"
                  style={{ borderTop: '1px solid var(--card-border)', color: 'var(--primary)' }}
                >
                  💬 Open Chat
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
