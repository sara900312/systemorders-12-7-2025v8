/**
 * Store Type Definitions
 * Types for store management system
 */

export interface Store {
  id: string;
  name: string;
  password?: string;
  created_at?: string;
  owner_email?: string | null;
}

export interface CreateStoreRequest {
  name: string;
  password: string;
  owner_email?: string | null;
}

export interface CreateStoreResponse {
  success: boolean;
  store_id?: string;
  message?: string;
  error?: string;
}

export interface StoreAuthData {
  id: string;
  name: string;
  project: 'pc' | 'beauty';
}

export interface StoreLoginRequest {
  name: string;
  password: string;
  project: 'pc' | 'beauty';
}

export interface FetchStoresResult {
  stores: Store[];
  error: string | null;
}

export interface FetchStoreByIdResult {
  store: Store | null;
  error: string | null;
}

export type ProjectType = 'pc' | 'beauty';

export const PROJECT_NAMES: Record<ProjectType, string> = {
  pc: 'نظام الحواسيب والإلكترونيات',
  beauty: 'نظام الجمال والعناية الشخصية'
};

export const PROJECT_URLS: Record<ProjectType, string> = {
  pc: 'https://wkzjovhlljeaqzoytpeb.supabase.co',
  beauty: 'https://ykyzviqwscrjjkucorlp.supabase.co'
};

export const PROJECT_ANON_KEYS: Record<ProjectType, string> = {
  pc: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndrempvdmhsbGplYXF6b3l0cGViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDkwNDY2MjIsImV4cCI6MjA2NDYyMjYyMn0.mx8PnQJaMochaPbjYUmwzlVNIULM05LUDBIM7OFFjZ8',
  beauty: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlreXp2aXF3c2NyamprdWNvcmxwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2NzA1NjcsImV4cCI6MjA3OTI0NjU2N30.sXpyumNFfZ_bqqZt28LOQQjDM040y7R-9-jIXy_KIps'
};
