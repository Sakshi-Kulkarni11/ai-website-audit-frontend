import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface AuditDetails {
  id: string;
  websiteUrl: string;
  status: 'processing' | 'completed' | 'failed';
  createdAt: string;
  scrapedData?: {
    title: string;
    description: string;
    keywords: string;
    headings: string[];
    links: {
      internal: number;
      external: number;
      total: number;
    };
    seo: {
      hasMetaDescription: boolean;
      hasMetaKeywords: boolean;
      hasOpenGraph: boolean;
      hasMobileViewport: boolean;
      hasTitle: boolean;
    };
  };
  aiAnalysis?: {
    overallScore: number;
    seoScore: number;
    uxScore: number;
    performanceScore: number;
    securityScore: number;
    brandSummary: string;
    strengths: string[];
    weaknesses: string[];
    improvements: string[];
  };
  competitors?: Array<{
    id: string;
    name: string;
    website: string;
    description?: string;
    strengths: string[];
    weaknesses: string[];
  }>;
  auditReport?: {
    summary: string;
    recommendations: {
      [key: string]: string | string[];
    };
  };
}

export const auditAPI = {
  async createAudit(data: {
    url: string;
    email?: string;
    name?: string;
  }): Promise<{ success: boolean; auditId: string }> {
    try {
      const response = await axios.post(`${API_BASE_URL}/audits`, data);
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  async getAudit(id: string): Promise<AuditDetails> {
    try {
      const response = await axios.get(`${API_BASE_URL}/audits/${id}`);
      // API returns { success: true, data: {...} }
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Get audit error:', error);
      throw error;
    }
  },

  async listAudits(filters?: {
    email?: string;
    status?: string;
  }): Promise<AuditDetails[]> {
    try {
      const response = await axios.get(`${API_BASE_URL}/audits`, { params: filters });
      // API returns { success: true, data: [...], pagination: {...} }
      return response.data.data || response.data || [];
    } catch (error: any) {
      console.error('List audits error:', error);
      return [];
    }
  },

  async deleteAudit(id: string): Promise<{ success: boolean }> {
    try {
      const response = await axios.delete(`${API_BASE_URL}/audits/${id}`);
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },
};
