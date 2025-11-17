'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './context/AuthContext';
import { useTheme } from './context/ThemeContext';
import Link from 'next/link';

export default function Home() {
  const { user, isLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      router.push('/app');
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative">
      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        className="absolute top-6 right-6 px-4 py-2 rounded-lg text-sm font-medium"
        style={{
          backgroundColor: 'var(--card-bg)',
          border: '1px solid var(--card-border)',
          color: 'var(--foreground)',
        }}
      >
        {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
      </button>

      {/* Main Content */}
      <div className="max-w-4xl w-full text-center">
        <h1 className="text-6xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"
          style={{
            backgroundImage: theme === 'dark'
              ? 'linear-gradient(to right, #9c27b0, #ce93d8)'
              : 'linear-gradient(to right, #e91e63, #ff4081)'
          }}
        >
          Coupling
        </h1>

        <p className="text-2xl md:text-3xl mb-4 opacity-90">
          Connect. Collaborate. Create.
        </p>

        <p className="text-lg md:text-xl mb-12 opacity-75 max-w-2xl mx-auto">
          The platform that connects ambitious students to build amazing projects together.
          Match technical talent with innovative ideas.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
          <Link
            href="/signup"
            className="px-8 py-4 rounded-full text-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 min-w-[200px]"
            style={{
              backgroundColor: 'var(--primary)',
              color: 'white',
            }}
          >
            Get Started
          </Link>

          <Link
            href="/signin"
            className="px-8 py-4 rounded-full text-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 min-w-[200px]"
            style={{
              backgroundColor: 'var(--card-bg)',
              border: '2px solid var(--primary)',
              color: 'var(--foreground)',
            }}
          >
            Sign In
          </Link>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-16">
          <div className="p-6 rounded-2xl" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--card-border)' }}>
            <div className="text-4xl mb-4">🎯</div>
            <h3 className="text-xl font-bold mb-2">Find Your Match</h3>
            <p className="opacity-75">Swipe through profiles and connect with students who complement your skills</p>
          </div>

          <div className="p-6 rounded-2xl" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--card-border)' }}>
            <div className="text-4xl mb-4">💡</div>
            <h3 className="text-xl font-bold mb-2">Build Together</h3>
            <p className="opacity-75">Turn ideas into reality by collaborating with technical and non-technical students</p>
          </div>

          <div className="p-6 rounded-2xl" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--card-border)' }}>
            <div className="text-4xl mb-4">🚀</div>
            <h3 className="text-xl font-bold mb-2">Launch Projects</h3>
            <p className="opacity-75">Create portfolio-worthy projects and gain real-world experience</p>
          </div>
        </div>
      </div>
    </div>
  );
}
