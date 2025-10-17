// src/types.ts
export type Status = 'Active' | 'Inactive' | 'Pending';
export type Source = 'Admin Add' | 'Landing Page';
export interface Contact {
  id: string;
  name: string;
  email: string;
  status: Status;
  channels: string[];
  mobile: string;
  whatsapp: string;
  country: string;
  createdAt: string; // ISO string
  tags?: string[];
  segment?: string;
  domain?: string;
  source?: Source;
}
export type ColumnKey = 'status' | 'channels' | 'mobile' | 'whatsapp' | 'country' | 'created';
export interface ColumnsState {
  order: ColumnKey[];
  visible: Record<ColumnKey, boolean>;
}
