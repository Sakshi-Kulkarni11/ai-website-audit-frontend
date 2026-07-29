'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Header from '@/components/Header';
import ScoreBadge from '@/components/ScoreBadge';
import LoadingScreen from '@/components/LoadingScreen';
import toast from 'react-hot-toast';
import { auditAPI, AuditDetails } from '@/services/api';
import Link from 'next/link';

const steps = ['Scraping Website', 'Analyzing Brand', 'Finding Competitors', 'Comparing Results', 'Generating Report'];

export default function AuditDetailPage() {
  const { id } = useParams();
  const [audit, setAudit] = useState<AuditDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);
  const [activeTab, setActiveTab] = useState<'overview' | 'seo' | 'competitors' | 'report'>('overview');

  useEffect(() => {
    const fetchAudit = async () => {
      if (!id) return;
      try {
        const auditData = await auditAPI.getAudit(id as string);
        setAudit(auditData);
        if (auditData.status === 'processing') {
          setCurrentStep(Math.min(4, Math.floor(Math.random() * 5)));
        } else if (auditData.status === 'completed') {
          setCurrentStep(5);
        }
        if (auditData.status === 'completed') {
          setLoading(false);
        }
      } catch (error: any) {
        console.error('Error fetching audit:', error);
        toast.error('Failed to load audit');
        setLoading(false);
      }
    };

    const pollInterval = setInterval(() => {
      fetchAudit();
    }, 2000);

    return () => clearInterval(pollInterval);
  }, [id]);

  if (loading || !audit) {
    return (
      <LoadingScreen
        message={audit?.status === 'failed' ? 'Audit Failed' : 'Analyzing Your Website'}
        progress={currentStep * 20}
        steps={steps}
        currentStep={currentStep}
      />
    );
  }

  if (audit.status === 'failed') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
        <Header />
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <div className="text-6xl mb-4">❌</div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Audit Failed</h1>
            <p className="text-lg text-gray-600 mb-8">Unfortunately, we couldn't complete the audit. Please try again with a different URL.</p>
            <Link href="/audits/new" className="btn btn-primary inline-block">
              Start New Audit
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const { aiAnalysis, competitors, auditReport, scrapedData } = audit;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <Header />
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">{scrapedData?.title}</h1>
              <p className="text-gray-600 mt-2">{audit.websiteUrl}</p>
            </div>
            <Link href="/audits/new" className="btn btn-primary">
              New Audit
            </Link>
          </div>

          {aiAnalysis && (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 bg-white rounded-lg p-6 shadow-md">
              <div className="flex flex-col items-center">
                <ScoreBadge score={aiAnalysis.overallScore} size="md" />
                <p className="text-xs text-gray-500 text-center mt-2">Overall</p>
              </div>
              <div className="flex flex-col items-center">
                <ScoreBadge score={aiAnalysis.seoScore} size="sm" />
                <p className="text-xs text-gray-500 text-center mt-2">SEO</p>
              </div>
              <div className="flex flex-col items-center">
                <ScoreBadge score={aiAnalysis.uxScore} size="sm" />
                <p className="text-xs text-gray-500 text-center mt-2">UX</p>
              </div>
              <div className="flex flex-col items-center">
                <ScoreBadge score={aiAnalysis.performanceScore} size="sm" />
                <p className="text-xs text-gray-500 text-center mt-2">Performance</p>
              </div>
              <div className="flex flex-col items-center">
                <ScoreBadge score={aiAnalysis.securityScore} size="sm" />
                <p className="text-xs text-gray-500 text-center mt-2">Security</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-4 border-b border-gray-200 mb-8 overflow-x-auto">
          {(['overview', 'seo', 'competitors', 'report'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 font-medium border-b-2 transition-colors capitalize whitespace-nowrap ${
                activeTab === tab ? 'border-sky-500 text-sky-600' : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && aiAnalysis && (
          <div className="space-y-8">
            <div className="card">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Brand Summary</h2>
              <p className="text-gray-700 leading-relaxed">{aiAnalysis.brandSummary}</p>
            </div>

            {aiAnalysis.strengths && aiAnalysis.strengths.length > 0 && (
              <div className="card bg-green-50 border-green-200">
                <h3 className="text-xl font-bold text-green-900 mb-4">✓ Strengths</h3>
                <ul className="space-y-2">
                  {aiAnalysis.strengths.map((strength, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="text-green-600 flex-shrink-0">✓</span>
                      <span className="text-gray-800">{strength}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {aiAnalysis.weaknesses && aiAnalysis.weaknesses.length > 0 && (
              <div className="card bg-red-50 border-red-200">
                <h3 className="text-xl font-bold text-red-900 mb-4">✗ Weaknesses</h3>
                <ul className="space-y-2">
                  {aiAnalysis.weaknesses.map((weakness, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="text-red-600 flex-shrink-0">✗</span>
                      <span className="text-gray-800">{weakness}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {aiAnalysis.improvements && aiAnalysis.improvements.length > 0 && (
              <div className="card bg-blue-50 border-blue-200">
                <h3 className="text-xl font-bold text-blue-900 mb-4">💡 Recommended Improvements</h3>
                <ul className="space-y-2">
                  {aiAnalysis.improvements.map((improvement, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="text-blue-600 flex-shrink-0">→</span>
                      <span className="text-gray-800">{improvement}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {activeTab === 'seo' && scrapedData?.seo && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Object.entries(scrapedData.seo).map(([key, value]) => (
                <div key={key} className="card">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-gray-900 capitalize">{key.replace(/([A-Z])/g, ' $1')}</h4>
                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${value ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {value ? 'Yes' : 'No'}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {scrapedData.links && (
              <div className="card">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Link Analysis</h3>
                <div className="grid grid-cols-3 gap-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-sky-600">{scrapedData.links.internal}</p>
                    <p className="text-gray-600 text-sm">Internal Links</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-blue-600">{scrapedData.links.external}</p>
                    <p className="text-gray-600 text-sm">External Links</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-purple-600">{scrapedData.links.total}</p>
                    <p className="text-gray-600 text-sm">Total Links</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'competitors' && (
          <div className="space-y-6">
            {competitors && competitors.length > 0 ? (
              <>
                <p className="text-gray-600">Found {competitors.length} direct competitors</p>
                {competitors.map((competitor) => (
                  <div key={competitor.id} className="card">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">{competitor.name}</h3>
                        <a href={competitor.website} target="_blank" rel="noopener noreferrer" className="text-sky-600 hover:underline text-sm">
                          {competitor.website}
                        </a>
                      </div>
                    </div>

                    {competitor.description && <p className="text-gray-700 mb-4">{competitor.description}</p>}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {competitor.strengths && competitor.strengths.length > 0 && (
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Strengths</h4>
                          <ul className="space-y-1">
                            {competitor.strengths.map((s, i) => (
                              <li key={i} className="text-sm text-gray-700 flex gap-2">
                                <span className="text-green-600">✓</span> {s}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {competitor.weaknesses && competitor.weaknesses.length > 0 && (
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Weaknesses</h4>
                          <ul className="space-y-1">
                            {competitor.weaknesses.map((w, i) => (
                              <li key={i} className="text-sm text-gray-700 flex gap-2">
                                <span className="text-red-600">✗</span> {w}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <div className="card text-center py-12">
                <p className="text-gray-600">No competitors found yet.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'report' && auditReport && (
          <div className="space-y-6">
            <div className="card">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Audit Summary</h2>
              <div className="prose prose-sm max-w-none prose-headings:text-gray-900 prose-p:text-gray-700">
                <p className="whitespace-pre-wrap">{auditReport.summary}</p>
              </div>
            </div>

            {auditReport.recommendations && (
              <div className="card">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Recommendations</h2>
                <div className="space-y-6">
                  {Object.entries(auditReport.recommendations).map(([category, items]: [string, any]) => (
                    <div key={category}>
                      <h3 className="text-lg font-bold text-gray-900 mb-3 capitalize">
                        {category.replace(/([A-Z])/g, ' $1')}
                      </h3>
                      <ul className="space-y-2">
                        {(Array.isArray(items) ? items : [items]).map((item, i) => {
                          // Handle both string items and objects with text property
                          const itemText = typeof item === 'string' ? item : (item?.text || JSON.stringify(item));
                          return (
                            <li key={i} className="flex gap-3 text-gray-700">
                              <span className="text-sky-600 flex-shrink-0">→</span>
                              {itemText}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
