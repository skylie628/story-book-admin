'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Image from 'next/image';
import { storiesService } from '@/services/api/stories';
import { adminService } from '@/services/api/admin';
import { Story, Page } from '@/types/models';

export default function EditStoryPage() {
  const router = useRouter();
  const params = useParams();
  const storyId = params.id as string;

  const [story, setStory] = useState<Story | null>(null);
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Story form
  const [storyForm, setStoryForm] = useState({
    title: '',
    coverImageUrl: '',
    readingMinutes: 5,
    language: 'en',
  });

  // Page form
  const [showPageForm, setShowPageForm] = useState(false);
  const [editingPage, setEditingPage] = useState<Page | null>(null);
  const [pageForm, setPageForm] = useState({
    pageNumber: 1,
    imageUrl: '',
    textContent: '',
    audioUrl: '',
  });

  useEffect(() => {
    loadStory();
  }, [storyId]);

  async function loadStory() {
    try {
      setLoading(true);
      const [storyData, pagesData] = await Promise.all([
        storiesService.getById(storyId),
        storiesService.getPages(storyId),
      ]);

      setStory(storyData);
      setPages(pagesData.sort((a, b) => a.pageNumber - b.pageNumber));
      setStoryForm({
        title: storyData.title,
        coverImageUrl: storyData.coverImageUrl,
        readingMinutes: storyData.readingMinutes,
        language: storyData.language || 'en',
      });
    } catch (err: any) {
      alert('Failed to load story: ' + err.message);
      router.push('/admin/stories');
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateStory(e: React.FormEvent) {
    e.preventDefault();
    try {
      setSaving(true);
      await adminService.updateStory(storyId, storyForm);
      alert('Story updated successfully!');
      await loadStory();
    } catch (err: any) {
      alert('Failed to update story: ' + err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSavePage(e: React.FormEvent) {
    e.preventDefault();
    try {
      setSaving(true);
      if (editingPage) {
        // Update existing page
        await adminService.updatePage(storyId, editingPage.id, pageForm);
        alert('Page updated successfully!');
      } else {
        // Create new page
        await adminService.createPage(storyId, pageForm);
        alert('Page created successfully!');
      }
      await loadStory();
      setShowPageForm(false);
      setEditingPage(null);
      resetPageForm();
    } catch (err: any) {
      alert('Failed to save page: ' + err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeletePage(pageId: string) {
    if (!confirm('Are you sure you want to delete this page?')) return;

    try {
      await adminService.deletePage(storyId, pageId);
      alert('Page deleted successfully!');
      await loadStory();
    } catch (err: any) {
      alert('Failed to delete page: ' + err.message);
    }
  }

  function openNewPageForm() {
    setEditingPage(null);
    setPageForm({
      pageNumber: pages.length + 1,
      imageUrl: '',
      textContent: '',
      audioUrl: '',
    });
    setShowPageForm(true);
  }

  function openEditPageForm(page: Page) {
    setEditingPage(page);
    setPageForm({
      pageNumber: page.pageNumber,
      imageUrl: page.imageUrl,
      textContent: page.textContent,
      audioUrl: page.audioUrl || '',
    });
    setShowPageForm(true);
  }

  function resetPageForm() {
    setPageForm({
      pageNumber: pages.length + 1,
      imageUrl: '',
      textContent: '',
      audioUrl: '',
    });
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">📚</div>
          <p className="text-xl text-gray-300">Loading story...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Edit Story</h1>
          <p className="text-gray-400">{story?.title}</p>
        </div>
        <button
          onClick={() => router.push('/admin/stories')}
          className="px-6 py-3 bg-slate-700 text-white rounded-lg font-semibold hover:bg-slate-600 transition-all"
        >
          ← Back to Stories
        </button>
      </div>

      {/* Story Details Form */}
      <div className="bg-slate-800/50 rounded-2xl border border-slate-700 p-8">
        <h2 className="text-2xl font-bold text-white mb-6">Story Details</h2>
        <form onSubmit={handleUpdateStory} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Title</label>
              <input
                type="text"
                value={storyForm.title}
                onChange={(e) => setStoryForm({ ...storyForm, title: e.target.value })}
                className="w-full px-4 py-3 rounded-lg bg-slate-700 border border-slate-600 text-white focus:border-purple-500 focus:outline-none"
                style={{ color: '#ffffff' }}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Reading Minutes</label>
              <input
                type="number"
                min="1"
                value={storyForm.readingMinutes}
                onChange={(e) => setStoryForm({ ...storyForm, readingMinutes: Number(e.target.value) })}
                className="w-full px-4 py-3 rounded-lg bg-slate-700 border border-slate-600 text-white focus:border-purple-500 focus:outline-none"
                style={{ color: '#ffffff' }}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Cover Image URL</label>
              <input
                type="url"
                value={storyForm.coverImageUrl}
                onChange={(e) => setStoryForm({ ...storyForm, coverImageUrl: e.target.value })}
                className="w-full px-4 py-3 rounded-lg bg-slate-700 border border-slate-600 text-white focus:border-purple-500 focus:outline-none"
                style={{ color: '#ffffff' }}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Language</label>
              <select
                value={storyForm.language}
                onChange={(e) => setStoryForm({ ...storyForm, language: e.target.value })}
                className="w-full px-4 py-3 rounded-lg bg-slate-700 border border-slate-600 text-white focus:border-purple-500 focus:outline-none"
                style={{ color: '#ffffff' }}
              >
                <option value="en">English</option>
                <option value="vi">Vietnamese</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="id">Indonesian</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-all disabled:opacity-50"
          >
            {saving ? 'Saving...' : '💾 Save Story Details'}
          </button>
        </form>
      </div>

      {/* Pages Management */}
      <div className="bg-slate-800/50 rounded-2xl border border-slate-700 p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Story Pages ({pages.length})</h2>
          <button
            onClick={openNewPageForm}
            className="px-6 py-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 transition-all"
          >
            ➕ Add New Page
          </button>
        </div>

        {/* Page Form */}
        {showPageForm && (
          <form onSubmit={handleSavePage} className="mb-8 p-6 bg-slate-700/50 rounded-xl border border-slate-600 space-y-4">
            <h3 className="text-xl font-bold text-white mb-4">
              {editingPage ? `Edit Page ${editingPage.pageNumber}` : 'New Page'}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">Page Number</label>
                <input
                  type="number"
                  min="1"
                  value={pageForm.pageNumber}
                  onChange={(e) => setPageForm({ ...pageForm, pageNumber: Number(e.target.value) })}
                  className="w-full px-4 py-3 rounded-lg bg-slate-600 border border-slate-500 text-white focus:border-purple-500 focus:outline-none"
                  style={{ color: '#ffffff' }}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">Image URL</label>
                <input
                  type="url"
                  value={pageForm.imageUrl}
                  onChange={(e) => setPageForm({ ...pageForm, imageUrl: e.target.value })}
                  placeholder="https://example.com/page.jpg"
                  className="w-full px-4 py-3 rounded-lg bg-slate-600 border border-slate-500 text-white focus:border-purple-500 focus:outline-none"
                  style={{ color: '#ffffff' }}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Text Content</label>
              <textarea
                value={pageForm.textContent}
                onChange={(e) => setPageForm({ ...pageForm, textContent: e.target.value })}
                rows={4}
                placeholder="Once upon a time..."
                className="w-full px-4 py-3 rounded-lg bg-slate-600 border border-slate-500 text-white focus:border-purple-500 focus:outline-none resize-none"
                style={{ color: '#ffffff' }}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Audio URL (Optional)</label>
              <input
                type="url"
                value={pageForm.audioUrl}
                onChange={(e) => setPageForm({ ...pageForm, audioUrl: e.target.value })}
                placeholder="https://example.com/audio.mp3"
                className="w-full px-4 py-3 rounded-lg bg-slate-600 border border-slate-500 text-white focus:border-purple-500 focus:outline-none"
                style={{ color: '#ffffff' }}
              />
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={() => {
                  setShowPageForm(false);
                  setEditingPage(null);
                  resetPageForm();
                }}
                className="px-6 py-3 bg-slate-600 text-white rounded-lg font-semibold hover:bg-slate-500 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 transition-all disabled:opacity-50"
              >
                {saving ? 'Saving...' : (editingPage ? '💾 Update Page' : '✨ Create Page')}
              </button>
            </div>
          </form>
        )}

        {/* Pages List */}
        {pages.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <div className="text-6xl mb-4">📄</div>
            <p className="text-lg mb-4">No pages yet</p>
            <button
              onClick={openNewPageForm}
              className="px-6 py-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 transition-all"
            >
              Add First Page
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pages.map((page) => (
              <div key={page.id} className="bg-slate-700/50 rounded-xl border border-slate-600 overflow-hidden group">
                <div className="relative aspect-[3/4] bg-slate-800">
                  <Image
                    src={page.imageUrl}
                    alt={`Page ${page.pageNumber}`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                  <div className="absolute top-2 left-2 bg-purple-600 text-white px-3 py-1 rounded-full text-sm font-bold">
                    Page {page.pageNumber}
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-gray-300 text-sm line-clamp-3 mb-4">{page.textContent}</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditPageForm(page)}
                      className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-all"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => handleDeletePage(page.id)}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-all"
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
    </div>
  );
}

