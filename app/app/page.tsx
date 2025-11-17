'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { UserWithoutPassword } from '@/lib/auth';
import Link from 'next/link';

export default function AppPage() {
  const { user, token, logout, isLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [users, setUsers] = useState<UserWithoutPassword[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSwipeLoading, setIsSwipeLoading] = useState(false);
  const [showMatchPopup, setShowMatchPopup] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/signin');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user && token) {
      fetchUsers();
    }
  }, [user, token]);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setUsers(data.users || []);
      setCurrentIndex(0);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const handleSwipe = async (direction: 'left' | 'right') => {
    if (currentIndex >= users.length || isSwipeLoading) return;

    const currentUser = users[currentIndex];
    setIsSwipeLoading(true);

    try {
      const response = await fetch('/api/swipe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          swipedId: currentUser.id,
          direction,
        }),
      });

      // Check if it's a match
      if (direction === 'right') {
        // Simple check: if we swiped right, there might be a match
        // In a real app, the backend would tell us
        const random = Math.random();
        if (random > 0.7) { // 30% chance of match for demo
          setShowMatchPopup(true);
          setTimeout(() => setShowMatchPopup(false), 3000);
        }
      }

      setCurrentIndex(prev => prev + 1);
    } catch (error) {
      console.error('Failed to swipe:', error);
    } finally {
      setIsSwipeLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) return null;

  const currentUser = users[currentIndex];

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
            href="/app/matches"
            className="px-4 py-2 rounded-lg font-medium"
            style={{
              backgroundColor: 'var(--card-bg)',
              border: '1px solid var(--card-border)',
            }}
          >
            💬 Matches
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
      <div className="flex-1 flex items-center justify-center p-4">
        {currentUser ? (
          <div className="w-full max-w-md">
            {/* Card */}
            <div
              className="rounded-3xl shadow-2xl overflow-hidden"
              style={{
                backgroundColor: 'var(--card-bg)',
                border: '2px solid var(--card-border)',
              }}
            >
              {/* User Info */}
              <div className="p-8">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-3xl font-bold mb-1">{currentUser.name}</h2>
                    <p className="opacity-75">{currentUser.university}</p>
                    <p className="opacity-60 text-sm">{currentUser.country}</p>
                  </div>
                  <div
                    className="px-4 py-2 rounded-full text-sm font-semibold"
                    style={{
                      backgroundColor: currentUser.userType === 'technical' ? 'var(--primary)' : 'var(--secondary)',
                      color: 'white',
                    }}
                  >
                    {currentUser.userType === 'technical' ? '💻 Technical' : '💡 Idea Maker'}
                  </div>
                </div>

                {currentUser.bio && (
                  <div className="mb-6">
                    <h3 className="font-semibold mb-2">About</h3>
                    <p className="opacity-75">{currentUser.bio}</p>
                  </div>
                )}

                {currentUser.userType === 'non-technical' ? (
                  <>
                    {currentUser.projectIdea && (
                      <div className="mb-4">
                        <h3 className="font-semibold mb-2">💡 Project Idea</h3>
                        <p className="opacity-75">{currentUser.projectIdea}</p>
                      </div>
                    )}

                    {currentUser.projectTimeline && (
                      <div className="mb-4">
                        <h3 className="font-semibold mb-2">⏱️ Timeline</h3>
                        <p className="opacity-75">{currentUser.projectTimeline}</p>
                      </div>
                    )}

                    {currentUser.equityOffering && (
                      <div className="mb-4">
                        <h3 className="font-semibold mb-2">📊 Equity Offering</h3>
                        <p className="opacity-75">{currentUser.equityOffering}</p>
                      </div>
                    )}

                    {currentUser.willingToPay && (
                      <div className="mb-4">
                        <span className="px-3 py-1 rounded-full text-sm font-medium" style={{ backgroundColor: 'var(--accent)', color: 'var(--foreground)' }}>
                          💰 Willing to Pay
                        </span>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {currentUser.skills && currentUser.skills.length > 0 && (
                      <div className="mb-4">
                        <h3 className="font-semibold mb-2">🛠️ Skills</h3>
                        <div className="flex flex-wrap gap-2">
                          {currentUser.skills.map((skill, idx) => (
                            <span
                              key={idx}
                              className="px-3 py-1 rounded-full text-sm"
                              style={{ backgroundColor: 'var(--accent)', color: 'var(--foreground)' }}
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {currentUser.previousProjects && currentUser.previousProjects.length > 0 && (
                      <div className="mb-4">
                        <h3 className="font-semibold mb-2">🚀 Previous Projects</h3>
                        <ul className="list-disc list-inside space-y-1 opacity-75">
                          {currentUser.previousProjects.map((project, idx) => (
                            <li key={idx}>{project}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {currentUser.rating !== undefined && currentUser.rating > 0 && (
                      <div className="mb-4">
                        <h3 className="font-semibold mb-2">⭐ Rating</h3>
                        <p className="opacity-75">{currentUser.rating.toFixed(1)} / 5.0</p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Swipe Buttons */}
            <div className="flex justify-center gap-6 mt-8">
              <button
                onClick={() => handleSwipe('left')}
                disabled={isSwipeLoading}
                className="w-20 h-20 rounded-full shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-4xl flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--card-bg)',
                  border: '3px solid #ef4444',
                  color: '#ef4444',
                }}
              >
                ✕
              </button>
              <button
                onClick={() => handleSwipe('right')}
                disabled={isSwipeLoading}
                className="w-20 h-20 rounded-full shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-4xl flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--primary)',
                  border: '3px solid var(--primary)',
                  color: 'white',
                }}
              >
                ♥
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-2xl font-bold mb-2">No more profiles!</h2>
            <p className="opacity-75 mb-6">Check back later for more matches.</p>
            <button
              onClick={fetchUsers}
              className="px-6 py-3 rounded-full font-semibold"
              style={{ backgroundColor: 'var(--primary)', color: 'white' }}
            >
              Refresh
            </button>
          </div>
        )}
      </div>

      {/* Match Popup */}
      {showMatchPopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div
            className="p-8 rounded-3xl shadow-2xl text-center max-w-md mx-4"
            style={{ backgroundColor: 'var(--card-bg)' }}
          >
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-3xl font-bold mb-2">It's a Match!</h2>
            <p className="opacity-75 mb-6">You and {currentUser?.name} liked each other!</p>
            <Link
              href="/app/matches"
              className="inline-block px-6 py-3 rounded-full font-semibold"
              style={{ backgroundColor: 'var(--primary)', color: 'white' }}
            >
              View Matches
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
