'use client';

import { Suspense, useEffect, useState, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { UserWithoutPassword } from '@/lib/auth';
import Link from 'next/link';

interface Message {
  id: string;
  matchId: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
  read: boolean;
}

function ChatContent() {
  const { user, token, logout, isLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const searchParams = useSearchParams();
  const otherUserId = searchParams.get('userId');

  const [otherUser, setOtherUser] = useState<UserWithoutPassword | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [matchId, setMatchId] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/signin');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user && token && otherUserId) {
      fetchMatchAndMessages();
    }
  }, [user, token, otherUserId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchMatchAndMessages = async () => {
    try {
      // First get all matches to find the match with this user
      const matchesResponse = await fetch('/api/matches', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const matchesData = await matchesResponse.json();
      const match = matchesData.matches?.find(
        (m: any) => m.otherUser.id === otherUserId
      );

      if (!match) {
        router.push('/app/matches');
        return;
      }

      setOtherUser(match.otherUser);
      setMatchId(match.match.id);

      // Fetch messages
      const messagesResponse = await fetch(`/api/messages?matchId=${match.match.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const messagesData = await messagesResponse.json();
      setMessages(messagesData.messages || []);
    } catch (error) {
      console.error('Failed to fetch chat data:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !otherUserId) return;

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          receiverId: otherUserId,
          content: newMessage,
        }),
      });

      const data = await response.json();
      setMessages([...messages, data.message]);
      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  // Auto-refresh messages every 3 seconds
  useEffect(() => {
    if (!matchId || !token) return;

    const interval = setInterval(async () => {
      try {
        const response = await fetch(`/api/messages?matchId=${matchId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        setMessages(data.messages || []);
      } catch (error) {
        console.error('Failed to refresh messages:', error);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [matchId, token]);

  if (isLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!user || !otherUser) return null;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="p-4 flex justify-between items-center" style={{ borderBottom: '1px solid var(--card-border)' }}>
        <div className="flex items-center gap-4">
          <Link href="/app/matches" className="text-2xl">←</Link>
          <div>
            <h1 className="text-xl font-bold">{otherUser.name}</h1>
            <p className="text-sm opacity-75">{otherUser.university}</p>
          </div>
        </div>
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

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-4">👋</div>
            <h3 className="text-xl font-bold mb-2">Start the conversation!</h3>
            <p className="opacity-75">Say hello to {otherUser.name}</p>
          </div>
        ) : (
          messages.map((message) => {
            const isOwn = message.senderId === user.id;
            return (
              <div
                key={message.id}
                className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className="max-w-[70%] px-4 py-3 rounded-2xl"
                  style={{
                    backgroundColor: isOwn ? 'var(--primary)' : 'var(--card-bg)',
                    color: isOwn ? 'white' : 'var(--foreground)',
                    border: isOwn ? 'none' : '1px solid var(--card-border)',
                  }}
                >
                  <p>{message.content}</p>
                  <p className="text-xs mt-1 opacity-75">
                    {new Date(message.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={sendMessage}
        className="p-4"
        style={{ borderTop: '1px solid var(--card-border)' }}
      >
        <div className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 px-4 py-3 rounded-full"
            style={{
              backgroundColor: 'var(--input-bg)',
              border: '1px solid var(--input-border)',
              color: 'var(--foreground)',
            }}
          />
          <button
            type="submit"
            disabled={!newMessage.trim()}
            className="px-6 py-3 rounded-full font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              backgroundColor: 'var(--primary)',
              color: 'white',
            }}
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    }>
      <ChatContent />
    </Suspense>
  );
}
