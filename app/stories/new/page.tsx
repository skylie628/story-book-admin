'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminService } from '@/services/api/admin';

export default function NewStoryPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    coverImageUrl: '',
    readingMinutes: 5,
    language: 'en',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.coverImageUrl) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      const story = await adminService.createStory(formData);
      alert('Story created successfully!');
      router.push(`/admin/stories/${story.id}/edit`);
    } catch (err: any) {
      alert('Failed to create story: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">Create New Story</h1>
        <p className="text-gray-400">Fill in the details to create a new story</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-slate-800/50 rounded-2xl border border-slate-700 p-8 space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              Story Title <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., The Little Dragon's Adventure"
              className="w-full px-4 py-3 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              style={{ color: '#ffffff' }}
              required
            />
          </div>

          {/* Cover Image URL */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              Cover Image URL <span className="text-red-400">*</span>
            </label>
            <input
              type="url"
              value={formData.coverImageUrl}
              onChange={(e) => setFormData({ ...formData, coverImageUrl: e.target.value })}
              placeholder="https://example.com/cover.jpg"
              className="w-full px-4 py-3 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              style={{ color: '#ffffff' }}
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Recommended size: 600x800px (3:4 aspect ratio)
            </p>
            {formData.coverImageUrl && (
              <div className="mt-4 max-w-xs">
                <p className="text-sm text-gray-400 mb-2">Preview:</p>
                <div className="aspect-[3/4] bg-slate-700 rounded-lg overflow-hidden">
                  <img
                    src={formData.coverImageUrl}
                    alt="Cover preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Reading Minutes */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              Estimated Reading Time (minutes) <span className="text-red-400">*</span>
            </label>
            <input
              type="number"
              min="1"
              max="60"
              value={formData.readingMinutes}
              onChange={(e) => setFormData({ ...formData, readingMinutes: Number(e.target.value) })}
              className="w-full px-4 py-3 rounded-lg bg-slate-700 border border-slate-600 text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              style={{ color: '#ffffff' }}
              required
            />
          </div>

          {/* Language */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              Language <span className="text-red-400">*</span>
            </label>
            <select
              value={formData.language}
              onChange={(e) => setFormData({ ...formData, language: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-slate-700 border border-slate-600 text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              style={{ color: '#ffffff' }}
              required
            >
              <option value="en">English</option>
              <option value="vi">Vietnamese (Tiếng Việt)</option>
              <option value="es">Spanish (Español)</option>
              <option value="fr">French (Français)</option>
              <option value="id">Indonesian (Bahasa Indonesia)</option>
            </select>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-3 bg-slate-700 text-white rounded-lg font-semibold hover:bg-slate-600 transition-all"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            {loading ? 'Creating...' : '✨ Create Story'}
          </button>
        </div>
      </form>

      {/* Helper Text */}
      <div className="mt-8 p-6 bg-blue-900/30 border border-blue-700 rounded-xl">
        <h3 className="text-lg font-bold text-blue-300 mb-2">📝 Next Steps</h3>
        <p className="text-gray-300 text-sm">
          After creating the story, you'll be able to add pages with images, text, and audio to bring your story to life!
        </p>
      </div>
    </div>
  );
}

