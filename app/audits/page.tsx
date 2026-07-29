'use client';

import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import { auditAPI, AuditDetails } from '@/services/api';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function AuditsPage() {
  const [audits, setAudits] = useState<AuditDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'processing' | 'completed' | 'failed'>('all');

  useEffect(() => {
    const fetchAudits = async () => {
      try {
        setError(null);
        console.log('📍 Fetching audits from API...');
        const data = await auditAPI.listAudits();
        console.log('✅ Audits fetched:', data);
        setAudits(data || []);
        if (!data || data.length === 0) {
          console.warn('⚠️ No audits returned from API');
        }
      } catch (error: any) {
        console.error('❌ Error fetching audits:', error);
        setError(error.message || 'Failed to load audits');
        toast.error('Failed to load audits');
        setAudits([]);
      } finally {
        setLoading(false);
      }
    };
    fetchAudits();
  }, []);

  const filteredAudits = audits.filter(audit => (filter === 'all' ? true : audit.status === filter));

  const getStatusBadge = (status: string) => {
    const badges: Record<string, string> = { 
      processing: 'bg-blue-100 text-blue-800', 
      completed: 'bg-green-100 text-green-800', 
      failed: 'bg-red-100 text-red-800',
      pending: 'bg-yellow-100 text-yellow-800'
    };
    return badges[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <Header />
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Audit History</h1>
            <p className="text-gray-600 mt-2">View all your previous website audits</p>
          </div>
          <Link href="/audits/new" className="btn btn-primary">
            New Audit
          </Link>
        </div>

        <div className="flex gap-2 mb-8 flex-wrap">
          {['all', 'processing', 'completed', 'failed'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status as any)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors capitalize ${
                filter === status ? 'bg-sky-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {error && (
          <div className="card bg-red-50 border border-red-200 mb-6">
            <p className="text-red-800">❌ Error: {error}</p>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin">⚡</div>
            <p className="text-gray-600 mt-4">Loading audits...</p>
          </div>
        ) : filteredAudits.length === 0 ? (
          <div className="card text-center py-12">
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">
              {audits.length === 0 ? 'No audits yet' : `No ${filter} audits found`}
            </h3>
            <p className="text-gray-600 mb-6">
              {audits.length === 0 
                ? 'Start your first audit to see results here' 
                : `No ${filter} audits found. Try a different filter.`}
            </p>
            <Link href="/audits/new" className="btn btn-primary inline-block">
              Create Audit
            </Link>
          </div>
        ) : (
          <div>
            <p className="text-sm text-gray-600 mb-4">
              Showing {filteredAudits.length} of {audits.length} audits
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredAudits.map((audit) => (
                <Link key={audit.id} href={`/audits/${audit.id}`} className="card hover:shadow-lg transition-shadow cursor-pointer">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        {audit.scrapedData?.title || new URL(audit.websiteUrl).hostname}
                      </h3>
                      <p className="text-gray-600 text-sm truncate">{audit.websiteUrl}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ml-2 ${getStatusBadge(audit.status)}`}>
                      {audit.status}
                    </span>
                  </div>

                  {audit.aiAnalysis && (
                    <div className="mb-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">Overall Score</span>
                        <span className="text-lg font-bold text-sky-600">{audit.aiAnalysis.overallScore}/100</span>
                      </div>
                    </div>
                  )}

                  <div className="text-xs text-gray-500">
                    Created on {new Date(audit.createdAt).toLocaleDateString()}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
