'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AdminHeader } from '@/components/AdminHeader';
import { storiesService } from '@/services/api/stories';

interface DashboardStats {
  totalStories: number;
  totalViews: number;
  recentStories: any[];
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalStories: 0,
    totalViews: 0,
    recentStories: [],
  });
  const [loading, setLoading] = useState(true);

  async function loadStats() {
    try {
      setLoading(true);
      const stories = await storiesService.getAll(1, 100);
      const totalStories = stories.meta.total;
      const totalViews = stories.data.reduce((sum, s) => sum + s.viewCount, 0);
      
      setStats({
        totalStories,
        totalViews,
        recentStories: stories.data.slice(0, 5),
      });
    } catch (err) {
      console.error('Failed to load stats:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(storyId: string, storyTitle: string) {
    const confirmMessage = `⚠️ WARNING: This will permanently delete "${storyTitle}" and ALL associated data:\n\n` +
      `• Story from database\n` +
      `• All pages and content\n` +
      `• Cover image and character images\n` +
      `• All audio files\n` +
      `• User bookmarks for this story\n` +
      `• Reading history for this story\n\n` +
      `This action CANNOT be undone!\n\n` +
      `Type "DELETE" to confirm:`;
    
    const confirmation = prompt(confirmMessage);
    
    if (confirmation !== 'DELETE') {
      if (confirmation !== null) {
        alert('Deletion cancelled. You must type "DELETE" exactly to confirm.');
      }
      return;
    }

    try {
      await storiesService.delete(storyId);
      alert('✅ Story and all associated media deleted successfully!');
      // Reload the dashboard stats
      loadStats();
    } catch (err: any) {
      alert('❌ Failed to delete story: ' + err.message);
    }
  }

  useEffect(() => {
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <AdminHeader />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="text-6xl mb-4 animate-bounce">📊</div>
            <p className="text-xl text-gray-300">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <AdminHeader />
      
      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="space-y-8">
          {/* Page Title */}
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Admin Dashboard</h1>
            <p className="text-gray-400">Manage your storybook content</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Total Stories */}
            <div className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-2xl p-6 border border-purple-500 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-200 text-sm font-semibold mb-1">Total Stories</p>
                  <p className="text-4xl font-bold text-white">{stats.totalStories}</p>
                </div>
                <div className="text-5xl opacity-50">📚</div>
              </div>
            </div>

            {/* Total Views */}
            <div className="bg-gradient-to-br from-pink-600 to-pink-800 rounded-2xl p-6 border border-pink-500 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-pink-200 text-sm font-semibold mb-1">Total Views</p>
                  <p className="text-4xl font-bold text-white">{stats.totalViews.toLocaleString()}</p>
                </div>
                <div className="text-5xl opacity-50">👀</div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-6 border border-blue-500 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-200 text-sm font-semibold mb-3">Quick Actions</p>
                  <div className="flex gap-2">
                  <Link
                    href="/stories/new"
                    className="inline-block px-4 py-2 bg-white text-blue-700 rounded-lg font-bold text-sm hover:bg-blue-50 transition-all"
                  >
                    ➕ Create Story
                  </Link>
                    <Link
                      href="/import"
                      className="inline-block px-4 py-2 bg-white text-blue-700 rounded-lg font-bold text-sm hover:bg-blue-50 transition-all"
                    >
                      📤 Import JSON
                    </Link>
                  </div>
                </div>
                <div className="text-5xl opacity-50">⚡</div>
              </div>
            </div>
          </div>

          {/* Recent Stories */}
          <div className="bg-slate-800/50 rounded-2xl border border-slate-700 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Recent Stories</h2>
              <Link
                href="/stories"
                className="text-purple-400 hover:text-purple-300 font-semibold transition-colors"
              >
                View All →
              </Link>
            </div>

            {stats.recentStories.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📖</div>
                <p className="text-gray-400 mb-4">No stories yet</p>
                <Link
                  href="/stories/new"
                  className="inline-block px-6 py-3 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-all"
                >
                  Create Your First Story
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {stats.recentStories.map((story) => (
                  <div
                    key={story.id}
                    className="p-4 bg-slate-700/50 rounded-xl border border-slate-600 hover:border-purple-500 transition-all"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-white">
                          {story.title}
                        </h3>
                        <p className="text-sm text-gray-400 mt-1">
                          👀 {story.viewCount} views · ⏰ {story.readingMinutes} min
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Link
                          href={`/stories/${story.id}/edit`}
                          className="px-4 py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-all"
                        >
                          ✏️ Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(story.id, story.title)}
                          className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-all"
                          title="Delete story and all media"
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
