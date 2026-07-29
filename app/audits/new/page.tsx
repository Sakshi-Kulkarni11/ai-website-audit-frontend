'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import toast from 'react-hot-toast';
import { auditAPI } from '@/services/api';

type FormData = { url: string; email: string; name: string };

function NewAuditContent() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<FormData>({ url: '', email: '', name: '' });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.url.trim()) {
      toast.error('Please enter a website URL');
      return;
    }
    setLoading(true);
    try {
      const response = await auditAPI.createAudit({
        url: formData.url.trim(),
        email: formData.email || undefined,
        name: formData.name || undefined,
      });
      if (response.success) {
        toast.success('Audit started! Redirecting to results...');
        setTimeout(() => {
          router.push(`/audits/${response.auditId}`);
        }, 1000);
      } else {
        toast.error('Failed to start audit');
      }
    } catch (error: any) {
      console.error('Audit creation error:', error);
      toast.error(error.response?.data?.message || 'Failed to create audit');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <section className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">Create New Audit</h1>
          <p className="text-xl text-gray-600">Enter your website URL and we'll analyze it with AI to provide comprehensive insights.</p>
        </div>
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="label">Website URL <span className="text-red-500">*</span></label>
              <input type="url" name="url" value={formData.url} onChange={handleChange} placeholder="https://example.com" className="input" disabled={loading} />
              <p className="text-sm text-gray-500 mt-2">Enter the URL of the website you want to audit</p>
            </div>
            <div>
              <label className="label">Email (Optional)</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="your@email.com" className="input" disabled={loading} />
              <p className="text-sm text-gray-500 mt-2">We'll send you a link to view your audit results</p>
            </div>
            <div>
              <label className="label">Website Name (Optional)</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="My Awesome Website" className="input" disabled={loading} />
              <p className="text-sm text-gray-500 mt-2">A friendly name to identify this audit</p>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex gap-3">
                <div className="flex-shrink-0">
                  <svg className="w-5 h-5 text-blue-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="text-sm text-blue-800">
                  <p className="font-medium">What will we analyze?</p>
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>Website content and structure</li>
                    <li>SEO metrics and optimization</li>
                    <li>User experience (UX)</li>
                    <li>Page performance</li>
                    <li>Security aspects</li>
                    <li>Competitor analysis</li>
                  </ul>
                </div>
              </div>
            </div>
            <button type="submit" disabled={loading} className={`btn btn-primary w-full py-3 text-lg font-medium ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}>
              {loading ? <span className="flex items-center justify-center gap-2"><span className="animate-spin">⚡</span>Starting Audit...</span> : 'Start Audit'}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}

export default function NewAuditPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <NewAuditContent />
    </div>
  );
}
