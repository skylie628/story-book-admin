'use client';

import { useState } from 'react';
import { AdminHeader } from '@/components/AdminHeader';

interface ImportStats {
  storyId: string;
  title: string;
  pagesCreated: number;
  filesCreated: {
    images: number;
    audio: number;
  };
  totalSize: number;
  duration: number;
}

export default function ImportPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState('');
  const [result, setResult] = useState<ImportStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.name.endsWith('.json')) {
        setError('Please select a JSON file');
        return;
      }
      setSelectedFile(file);
      setError(null);
      setResult(null);
    }
  };

  const handleImport = async () => {
    if (!selectedFile) return;

    try {
      setImporting(true);
      setError(null);
      setProgress('Reading file...');

      // Read file
      const text = await selectedFile.text();
      const data = JSON.parse(text);

      setProgress('Validating data...');

      // Basic validation
      if (!data.story || !data.story.title || !data.story.scenes) {
        throw new Error('Invalid file format. Missing required fields.');
      }

      setProgress(`Importing "${data.story.title}"...`);
      setProgress(`Processing ${data.story.scenes.length} scenes...`);

      // Send to backend
      const startTime = Date.now();
      const response = await fetch('http://localhost:4000/api/import/story', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: text,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Import failed');
      }

      const resultData = await response.json();
      const duration = (Date.now() - startTime) / 1000;

      setProgress('Import completed!');
      setResult({
        storyId: resultData.data.id,
        title: resultData.data.title,
        pagesCreated: resultData.data.pagesCount || data.story.scenes.length,
        filesCreated: {
          images: (data.story.scenes.length || 0) + (data.story.characters?.length || 0) + 1,
          audio: data.audioCache?.length || 0,
        },
        totalSize: selectedFile.size,
        duration,
      });

      // Clear file input
      setSelectedFile(null);
      const fileInput = document.getElementById('file-input') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

    } catch (err: any) {
      setError(err.message || 'Failed to import story');
      setProgress('');
    } finally {
      setImporting(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const formatDuration = (seconds: number) => {
    if (seconds < 60) return seconds.toFixed(1) + 's';
    return (seconds / 60).toFixed(1) + 'm';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <AdminHeader />

      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className="space-y-8">
          {/* Header */}
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Import Story</h1>
            <p className="text-gray-400">Upload a JSON file to import a complete story with images and audio</p>
          </div>

          {/* Upload Area */}
          <div className="bg-slate-800/50 rounded-2xl border-2 border-dashed border-slate-700 p-12">
            <div className="text-center space-y-4">
              <div className="text-6xl">📤</div>
              
              <div>
                <label
                  htmlFor="file-input"
                  className="cursor-pointer inline-block px-6 py-3 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-all"
                >
                  Choose JSON File
                </label>
                <input
                  id="file-input"
                  type="file"
                  accept=".json"
                  onChange={handleFileSelect}
                  className="hidden"
                  disabled={importing}
                />
              </div>

              {selectedFile && (
                <div className="mt-4 p-4 bg-slate-700/50 rounded-lg inline-block">
                  <p className="text-white font-semibold">{selectedFile.name}</p>
                  <p className="text-gray-400 text-sm">{formatFileSize(selectedFile.size)}</p>
                </div>
              )}

              <p className="text-gray-500 text-sm">
                Supports storybook JSON files with images and audio
              </p>
            </div>
          </div>

          {/* Import Button */}
          {selectedFile && !importing && !result && (
            <div className="text-center">
              <button
                onClick={handleImport}
                className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-bold text-lg hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg"
              >
                🚀 Start Import
              </button>
            </div>
          )}

          {/* Progress */}
          {importing && (
            <div className="bg-slate-800/50 rounded-2xl border border-slate-700 p-8">
              <div className="text-center space-y-4">
                <div className="text-6xl animate-bounce">⏳</div>
                <h3 className="text-2xl font-bold text-white">Importing Story...</h3>
                <p className="text-gray-400">{progress}</p>
                <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-purple-600 to-pink-600 animate-pulse" style={{ width: '100%' }}></div>
                </div>
                <p className="text-sm text-gray-500">This may take a few minutes for large files...</p>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="bg-red-900/20 border-2 border-red-500 rounded-2xl p-6">
              <div className="flex items-start gap-4">
                <div className="text-4xl">❌</div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-red-400 mb-2">Import Failed</h3>
                  <p className="text-gray-300">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Success Result */}
          {result && (
            <div className="bg-gradient-to-br from-green-900/20 to-emerald-900/20 border-2 border-green-500 rounded-2xl p-8">
              <div className="text-center space-y-6">
                <div className="text-6xl">✅</div>
                <h3 className="text-3xl font-bold text-green-400">Import Successful!</h3>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                  <div className="bg-slate-800/50 rounded-xl p-4">
                    <p className="text-gray-400 text-sm mb-1">Pages Created</p>
                    <p className="text-2xl font-bold text-white">{result.pagesCreated}</p>
                  </div>
                  <div className="bg-slate-800/50 rounded-xl p-4">
                    <p className="text-gray-400 text-sm mb-1">Images</p>
                    <p className="text-2xl font-bold text-white">{result.filesCreated.images}</p>
                  </div>
                  <div className="bg-slate-800/50 rounded-xl p-4">
                    <p className="text-gray-400 text-sm mb-1">Audio Files</p>
                    <p className="text-2xl font-bold text-white">{result.filesCreated.audio}</p>
                  </div>
                  <div className="bg-slate-800/50 rounded-xl p-4">
                    <p className="text-gray-400 text-sm mb-1">Duration</p>
                    <p className="text-2xl font-bold text-white">{formatDuration(result.duration)}</p>
                  </div>
                </div>

                <div className="bg-slate-800/50 rounded-xl p-4">
                  <p className="text-gray-400 text-sm mb-2">Story Title</p>
                  <p className="text-xl font-bold text-white">{result.title}</p>
                  <p className="text-gray-500 text-sm mt-1">ID: {result.storyId}</p>
                </div>

                <div className="flex gap-4 justify-center mt-6">
                  <a
                    href={`/stories/${result.storyId}/edit`}
                    className="px-6 py-3 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-all"
                  >
                    ✏️ Edit Story
                  </a>
                  <a
                    href="/stories"
                    className="px-6 py-3 bg-slate-700 text-white rounded-lg font-bold hover:bg-slate-600 transition-all"
                  >
                    📚 View All Stories
                  </a>
                  <button
                    onClick={() => setResult(null)}
                    className="px-6 py-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 transition-all"
                  >
                    📤 Import Another
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="bg-slate-800/30 rounded-2xl border border-slate-700 p-6">
            <h3 className="text-xl font-bold text-white mb-4">📋 How to Import</h3>
            <ol className="space-y-3 text-gray-300">
              <li className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-600 text-white text-sm flex items-center justify-center font-bold">1</span>
                <span>Prepare your JSON file with the story data, including scenes, characters, images (base64), and audio</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-600 text-white text-sm flex items-center justify-center font-bold">2</span>
                <span>Click "Choose JSON File" and select your file (can be large, up to 500MB supported)</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-600 text-white text-sm flex items-center justify-center font-bold">3</span>
                <span>Click "Start Import" and wait for the process to complete (may take 1-2 minutes for large files)</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-600 text-white text-sm flex items-center justify-center font-bold">4</span>
                <span>Once complete, you can edit the story or view it in the story list</span>
              </li>
            </ol>
          </div>

          {/* Template Link */}
          <div className="bg-blue-900/20 border border-blue-500 rounded-2xl p-6">
            <div className="flex items-start gap-4">
              <div className="text-3xl">💡</div>
              <div>
                <h3 className="text-lg font-bold text-blue-400 mb-2">Need a Template?</h3>
                <p className="text-gray-300 mb-3">
                  Check the sample template file to see the expected JSON format.
                </p>
                <a
                  href="/import template/storybook_project 3.json"
                  download
                  className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all text-sm"
                >
                  📥 Download Sample Template
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

