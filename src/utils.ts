// src/utils.ts
import type { Contact, ColumnsState, ColumnKey, Status } from './types';

export function formatDateTime(date: string | number | Date): string {
  const d = new Date(date);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(-2);
  let h = d.getHours();
  const am = h < 12 ? 'AM' : 'PM';
  h = h % 12; if (h === 0) h = 12;
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${mm}/${dd}/${yy} ${h}:${min}${am}`;
}

export function statusBadgeTone(status: Status): string {
  if (status === 'Active') return 'bg-emerald-100 text-emerald-700';
  if (status === 'Pending') return 'bg-amber-100 text-amber-800';
  return 'bg-slate-100 text-slate-600';
}

export function getCountryFlagCode(country: string): string | null {
  const c = (country || '').toString().trim().toLowerCase();
  const map: Record<string, string> = {
    usa:'us','united states':'us','us':'us',
    canada:'ca',
    uk:'gb','united kingdom':'gb','britain':'gb',
    germany:'de',
    india:'in',
    italy:'it',
    brazil:'br',
    spain:'es',
    pakistan:'pk',
    france:'fr',
  };
  return map[c] || null;
}

export function cryptoRandomId(): string {
  return 'id-' + Math.random().toString(36).slice(2,10);
}

export const DEFAULT_COLUMNS: ColumnsState = {
  order: ['status','channels','mobile','whatsapp','country','created'],
  visible: { status:true, channels:true, mobile:true, whatsapp:false, country:true, created:true }
};

export function loadColumnsState(storageKey='contacts.columns'): ColumnsState {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return DEFAULT_COLUMNS;
    const parsed = JSON.parse(raw) as ColumnsState;
    return sanitizeColumns(parsed);
  } catch {
    return DEFAULT_COLUMNS;
  }
}

export function saveColumnsState(state: ColumnsState, storageKey='contacts.columns') {
  localStorage.setItem(storageKey, JSON.stringify(sanitizeColumns(state)));
}

export function sanitizeColumns(state: ColumnsState): ColumnsState {
  const keys: ColumnKey[] = ['status','channels','mobile','whatsapp','country','created'];
  let order = state.order.filter(k => keys.includes(k));
  for (const k of keys) if (!order.includes(k)) order.push(k);
  // enforce WhatsApp after Mobile
  order = order.filter(k => k !== 'whatsapp');
  const mobileIdx = order.indexOf('mobile');
  order.splice(mobileIdx >= 0 ? mobileIdx + 1 : order.length, 0, 'whatsapp');
  return { order, visible: { ...DEFAULT_COLUMNS.visible, ...state.visible } };
}

export function initialAvatar(name: string): string {
  return (name || '--').trim().charAt(0).toUpperCase() || '-';
}

// Generate 26 deterministic contacts
export function sampleContacts(): Contact[] {
  const firsts = ['Alice','Bob','Clara','David','Eva','Frank','Grace','Harry','Ivy','Jack','Kara','Leo','Mia','Noah','Olivia','Paul','Quinn','Rex','Sana','Tom','Uma','Vik','Walt','Xena','Yara','Zack'];
  const lasts =  ['Brown','Carter','Davis','Evans','Foster','Green','Hill','Irwin','Jones','King','Lane','Morris','Ng','Olsen','Price','Quick','Reed','Stone','Tariq','Ulrich','Ueda','Valdez','Wong','Xu','Young','Zane'];
  const countries = ['USA','Canada','UK','Germany','India','Italy','Brazil','Spain','Pakistan','France'];
  const domains = ['domain1.com','domain2.com'];
  const segments = ['First segment','Second segment'];
  const sources = ['Admin Add','Landing Page'] as const;
  const statuses: Status[] = ['Active','Inactive','Pending'];

  let t = Date.now();
  const list: Contact[] = [];
  for (let i=0;i<26;i++){
    const f = firsts[i % firsts.length];
    const l = lasts[i % lasts.length];
    const name = `${f} ${l}`;
    const email = `${f.toLowerCase()}${l[0].toLowerCase()}@example.com`;
    const status = statuses[i % statuses.length];
    const channels = (i % 3 === 0) ? ['Email','SMS'] : (i % 3 === 1) ? ['SMS'] : ['WhatsApp'];
    const phone = `+1 ${String(1010101010 + i*12345).slice(0,10)}`;
    list.push({
      id: cryptoRandomId(),
      name,
      email,
      status,
      channels,
      mobile: phone,
      whatsapp: phone,
      country: countries[i % countries.length],
      createdAt: new Date(t - i*45*60*1000).toISOString(),
      tags: i % 4 === 0 ? ['vip'] : i % 5 === 0 ? ['lead'] : [],
      segment: segments[i % segments.length],
      domain: domains[i % domains.length],
      source: sources[i % sources.length],
    });
  }
  return list;
}

export function unique<T>(arr: T[]): T[] { return Array.from(new Set(arr)); }
