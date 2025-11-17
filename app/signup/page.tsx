'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function SignUpPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    country: '',
    university: '',
    userType: 'technical' as 'technical' | 'non-technical',
    bio: '',
    // Non-technical fields
    projectIdea: '',
    projectTimeline: '',
    equityOffering: '',
    willingToPay: false,
    // Technical fields
    skills: '',
    previousProjects: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const payload: any = {
        email: formData.email,
        password: formData.password,
        name: formData.name,
        country: formData.country,
        university: formData.university,
        userType: formData.userType,
        bio: formData.bio,
      };

      if (formData.userType === 'non-technical') {
        payload.projectIdea = formData.projectIdea;
        payload.projectTimeline = formData.projectTimeline;
        payload.equityOffering = formData.equityOffering;
        payload.willingToPay = formData.willingToPay;
      } else {
        payload.skills = formData.skills.split(',').map(s => s.trim()).filter(Boolean);
        payload.previousProjects = formData.previousProjects.split('\n').map(s => s.trim()).filter(Boolean);
      }

      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to sign up');
      }

      login(data.token, data.user);
      router.push('/app');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative">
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

      <div className="max-w-2xl w-full p-8 rounded-2xl shadow-2xl" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--card-border)' }}>
        <h1 className="text-4xl font-bold mb-2 text-center">Join Coupling</h1>
        <p className="text-center mb-8 opacity-75">Create your account and start collaborating</p>

        {error && (
          <div className="mb-4 p-4 rounded-lg bg-red-500/10 border border-red-500 text-red-500">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div>
            <label className="block mb-2 font-medium">Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 rounded-lg"
              style={{ backgroundColor: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--foreground)' }}
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">Email</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 rounded-lg"
              style={{ backgroundColor: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--foreground)' }}
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">Password</label>
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-3 rounded-lg"
              style={{ backgroundColor: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--foreground)' }}
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">Country</label>
            <input
              type="text"
              required
              value={formData.country}
              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
              className="w-full px-4 py-3 rounded-lg"
              style={{ backgroundColor: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--foreground)' }}
              placeholder="e.g., United States, Canada, United Kingdom"
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">University</label>
            <input
              type="text"
              required
              value={formData.university}
              onChange={(e) => setFormData({ ...formData, university: e.target.value })}
              className="w-full px-4 py-3 rounded-lg"
              style={{ backgroundColor: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--foreground)' }}
              placeholder="e.g., Stanford University, MIT"
            />
          </div>

          {/* User Type */}
          <div>
            <label className="block mb-2 font-medium">I am...</label>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, userType: 'technical' })}
                className="flex-1 py-3 px-4 rounded-lg font-medium transition-all"
                style={{
                  backgroundColor: formData.userType === 'technical' ? 'var(--primary)' : 'var(--card-bg)',
                  border: `2px solid ${formData.userType === 'technical' ? 'var(--primary)' : 'var(--card-border)'}`,
                  color: formData.userType === 'technical' ? 'white' : 'var(--foreground)',
                }}
              >
                Technical (Engineer/Developer)
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, userType: 'non-technical' })}
                className="flex-1 py-3 px-4 rounded-lg font-medium transition-all"
                style={{
                  backgroundColor: formData.userType === 'non-technical' ? 'var(--primary)' : 'var(--card-bg)',
                  border: `2px solid ${formData.userType === 'non-technical' ? 'var(--primary)' : 'var(--card-border)'}`,
                  color: formData.userType === 'non-technical' ? 'white' : 'var(--foreground)',
                }}
              >
                Non-Technical (Idea Maker)
              </button>
            </div>
          </div>

          <div>
            <label className="block mb-2 font-medium">Bio</label>
            <textarea
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="w-full px-4 py-3 rounded-lg"
              style={{ backgroundColor: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--foreground)' }}
              rows={3}
              placeholder="Tell us about yourself..."
            />
          </div>

          {/* Conditional Fields */}
          {formData.userType === 'non-technical' ? (
            <>
              <div>
                <label className="block mb-2 font-medium">Project Idea (Required)</label>
                <textarea
                  required
                  value={formData.projectIdea}
                  onChange={(e) => setFormData({ ...formData, projectIdea: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg"
                  style={{ backgroundColor: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--foreground)' }}
                  rows={4}
                  placeholder="Describe your project idea in detail..."
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">Project Timeline (Required)</label>
                <input
                  type="text"
                  required
                  value={formData.projectTimeline}
                  onChange={(e) => setFormData({ ...formData, projectTimeline: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg"
                  style={{ backgroundColor: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--foreground)' }}
                  placeholder="e.g., 3 months, 6 weeks"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">Equity Offering</label>
                <input
                  type="text"
                  value={formData.equityOffering}
                  onChange={(e) => setFormData({ ...formData, equityOffering: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg"
                  style={{ backgroundColor: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--foreground)' }}
                  placeholder="e.g., 10%, 15-20%"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="willingToPay"
                  checked={formData.willingToPay}
                  onChange={(e) => setFormData({ ...formData, willingToPay: e.target.checked })}
                  className="w-5 h-5"
                />
                <label htmlFor="willingToPay" className="font-medium">I'm willing to pay for development</label>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block mb-2 font-medium">Skills (comma-separated)</label>
                <input
                  type="text"
                  value={formData.skills}
                  onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg"
                  style={{ backgroundColor: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--foreground)' }}
                  placeholder="e.g., React, Python, Node.js, UI/UX Design"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">Previous Projects (one per line)</label>
                <textarea
                  value={formData.previousProjects}
                  onChange={(e) => setFormData({ ...formData, previousProjects: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg"
                  style={{ backgroundColor: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--foreground)' }}
                  rows={4}
                  placeholder="E-commerce website using React and Node.js&#10;Mobile app for fitness tracking&#10;AI chatbot for customer service"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4 rounded-full text-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            style={{ backgroundColor: 'var(--primary)', color: 'white' }}
          >
            {isLoading ? 'Creating Account...' : 'Sign Up'}
          </button>

          <p className="text-center opacity-75">
            Already have an account?{' '}
            <Link href="/signin" className="font-semibold" style={{ color: 'var(--primary)' }}>
              Sign In
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
