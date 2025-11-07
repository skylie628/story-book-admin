import Link from 'next/link';

export function AdminHeader() {
  return (
    <header className="border-b border-purple-700 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="mx-auto max-w-7xl px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <span className="text-3xl">📚</span>
              <h1 className="text-2xl font-bold text-white">
                StoryBook <span className="text-purple-400">Admin</span>
              </h1>
            </Link>
            
            <nav className="hidden md:flex items-center gap-4">
              <Link
                href="/"
                className="px-4 py-2 rounded-lg font-semibold text-gray-300 hover:bg-purple-800/50 hover:text-white transition-all"
              >
                📊 Dashboard
              </Link>
              <Link
                href="/stories"
                className="px-4 py-2 rounded-lg font-semibold text-gray-300 hover:bg-purple-800/50 hover:text-white transition-all"
              >
                📖 Stories
              </Link>
              <Link
                href="/import"
                className="px-4 py-2 rounded-lg font-semibold text-gray-300 hover:bg-purple-800/50 hover:text-white transition-all"
              >
                📤 Import
              </Link>
              <Link
                href="/stories/new"
                className="px-4 py-2 rounded-lg font-semibold bg-purple-600 text-white hover:bg-purple-700 transition-all"
              >
                ➕ New Story
              </Link>
            </nav>
          </div>
          
          <div className="flex items-center gap-4">
            <a
              href={process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000'}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-lg font-semibold text-gray-300 hover:bg-slate-800 transition-all"
            >
              🏠 View Site
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}

