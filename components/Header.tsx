'use client';

import Link from 'next/link';

export default function Header() {
  return (
    <header className="bg-white shadow-sm">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-sky-500 to-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">A</span>
              </div>
              <span className="text-xl font-bold text-gray-900">AuditAI</span>
            </Link>
          </div>

          <div className="flex items-center gap-6">
            <Link href="/audits" className="text-gray-600 hover:text-gray-900 font-medium">
              History
            </Link>
            <Link
              href="/audits/new"
              className="px-4 py-2 bg-gradient-to-r from-sky-500 to-blue-600 text-white rounded-lg font-medium hover:shadow-lg transition-shadow"
            >
              New Audit
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
