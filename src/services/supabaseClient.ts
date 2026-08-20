import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { ResumeData } from '../types/resume';
import { PortfolioData } from '../types/portfolio';
import { User } from '../types/user';

const SUPABASE_CONFIG_KEY = 'novacv_supabase_config';

interface SupabaseConfig {
  url?: string;
  anonKey?: string;
}

let supabaseInstance: SupabaseClient | null = null;

export const getSupabaseConfig = (): SupabaseConfig => {
  try {
    const saved = localStorage.getItem(SUPABASE_CONFIG_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    // fallback
  }

  return {
    url: (import.meta as any).env?.VITE_SUPABASE_URL || '',
    anonKey: (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '',
  };
};

export const saveSupabaseConfig = (config: SupabaseConfig) => {
  localStorage.setItem(SUPABASE_CONFIG_KEY, JSON.stringify(config));
  if (config.url && config.anonKey) {
    supabaseInstance = createClient(config.url, config.anonKey);
  } else {
    supabaseInstance = null;
  }
};

export const getSupabase = (): SupabaseClient | null => {
  if (supabaseInstance) return supabaseInstance;

  const config = getSupabaseConfig();
  if (config.url && config.anonKey) {
    try {
      supabaseInstance = createClient(config.url, config.anonKey);
      return supabaseInstance;
    } catch (e) {
      console.warn('Failed to initialize Supabase client:', e);
    }
  }
  return null;
};

// Database helper functions
export const dbService = {
  // Resumes
  async saveResume(resume: ResumeData, userId?: string): Promise<boolean> {
    const supabase = getSupabase();
    if (!supabase || !userId) {
      // LocalStorage fallback
      return false;
    }

    try {
      const { error } = await supabase.from('resumes').upsert({
        id: resume.id,
        user_id: userId,
        title: resume.title,
        data: resume,
        updated_at: new Date().toISOString(),
      });
      return !error;
    } catch (e) {
      console.error('Failed to save resume to Supabase:', e);
      return false;
    }
  },

  async getResumes(userId?: string): Promise<ResumeData[] | null> {
    const supabase = getSupabase();
    if (!supabase || !userId) return null;

    try {
      const { data, error } = await supabase
        .from('resumes')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });

      if (error || !data) return null;
      return data.map((item: any) => item.data);
    } catch (e) {
      console.error('Failed to get resumes from Supabase:', e);
      return null;
    }
  },

  async deleteResume(id: string): Promise<boolean> {
    const supabase = getSupabase();
    if (!supabase) return false;
    try {
      const { error } = await supabase.from('resumes').delete().eq('id', id);
      return !error;
    } catch (e) {
      return false;
    }
  },

  // Portfolios
  async savePortfolio(portfolio: PortfolioData, userId?: string): Promise<boolean> {
    const supabase = getSupabase();
    if (!supabase || !userId) return false;

    try {
      const { error } = await supabase.from('portfolios').upsert({
        id: portfolio.id,
        user_id: userId,
        title: portfolio.title,
        slug: portfolio.slug,
        data: portfolio,
        updated_at: new Date().toISOString(),
      });
      return !error;
    } catch (e) {
      return false;
    }
  },

  async getPortfolios(userId?: string): Promise<PortfolioData[] | null> {
    const supabase = getSupabase();
    if (!supabase || !userId) return null;

    try {
      const { data, error } = await supabase
        .from('portfolios')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });

      if (error || !data) return null;
      return data.map((item: any) => item.data);
    } catch (e) {
      return null;
    }
  },

  async deletePortfolio(id: string): Promise<boolean> {
    const supabase = getSupabase();
    if (!supabase) return false;
    try {
      const { error } = await supabase.from('portfolios').delete().eq('id', id);
      return !error;
    } catch (e) {
      return false;
    }
  },
};
