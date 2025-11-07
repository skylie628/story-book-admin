'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { storiesService } from '@/services/api/stories';
import { Story } from '@/types/models';

export default function AdminStoriesPage() {
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadStories();
  }, []);

  async function loadStories() {
    try {
      setLoading(true);
      const data = await storiesService.getAll(1, 100);
      setStories(data.data);
    } catch (err: any) {
      setError(err.message || 'Failed to load stories');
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
      setStories(stories.filter(s => s.id !== storyId));
      alert('✅ Story and all associated media deleted successfully!');
    } catch (err: any) {
      alert('❌ Failed to delete story: ' + err.message);
    }
  }

  const filteredStories = stories.filter(story =>
    story.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">📚</div>
          <p className="text-xl text-gray-300">Loading stories...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="text-6xl mb-4">😕</div>
          <p className="text-xl text-red-400 mb-4">{error}</p>
          <button
            onClick={loadStories}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-all"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Manage Stories</h1>
          <p className="text-gray-400">{stories.length} total stories</p>
        </div>
        <Link
          href="/admin/stories/new"
          className="px-6 py-3 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-all shadow-lg"
        >
          ➕ Create New Story
        </Link>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <input
          type="text"
          placeholder="Search stories..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-3 pl-12 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
          style={{ color: '#ffffff' }}
        />
        <span className="absolute left-4 top-3.5 text-xl">🔍</span>
      </div>

      {/* Stories Grid */}
      {filteredStories.length === 0 ? (
        <div className="text-center py-12 bg-slate-800/50 rounded-2xl border border-slate-700">
          <div className="text-6xl mb-4">📖</div>
          <p className="text-gray-400 mb-4">
            {searchQuery ? 'No stories match your search' : 'No stories yet'}
          </p>
          {!searchQuery && (
            <Link
              href="/admin/stories/new"
              className="inline-block px-6 py-3 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-all"
            >
              Create Your First Story
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStories.map((story) => (
            <div
              key={story.id}
              className="bg-slate-800/50 rounded-2xl border border-slate-700 overflow-hidden hover:border-purple-500 transition-all group"
            >
              {/* Cover Image */}
              <div className="relative aspect-[3/4] bg-gradient-to-br from-purple-900 to-slate-900">
                <Image
                  src={story.coverImageUrl}
                  alt={story.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              {/* Story Info */}
              <div className="p-4">
                <h3 className="text-xl font-bold text-white mb-2 line-clamp-2">
                  {story.title}
                </h3>
                <div className="flex items-center gap-4 text-sm text-gray-400 mb-4">
                  <span>👀 {story.viewCount}</span>
                  <span>⏰ {story.readingMinutes} min</span>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Link
                    href={`/admin/stories/${story.id}/edit`}
                    className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg font-semibold text-center hover:bg-purple-700 transition-all"
                  >
                    ✏️ Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(story.id, story.title)}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-all"
                    title="Delete story and all media"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

