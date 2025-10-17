
// src/components/ContactRow.tsx
import React from 'react';
import type { ColumnKey, Contact } from '../types';
import { formatDateTime, getCountryFlagCode, initialAvatar, statusBadgeTone } from '../utils';

type Props = {
  contact: Contact;
  columns: ColumnKey[];
  visible: Record<ColumnKey, boolean>;
  selectMode: boolean;
  selected: boolean;
  onToggleSelect: (checked: boolean)=>void;
  onView: ()=>void;
  onDelete: ()=>void;
};

export default function ContactRow({ contact, columns, visible, selectMode, selected, onToggleSelect, onView, onDelete }: Props) {
  const flag = getCountryFlagCode(contact.country);
  return (
    <div className="bg-white border rounded-xl p-4 mb-4 flex items-center justify-between hover:shadow-lg hover:-translate-y-px transition transform border-slate-200">
      <label className={`mr-3 w-6 flex-shrink-0 ${selectMode ? 'flex' : 'hidden'} items-center justify-center`}>
        <input type="checkbox" className="h-4 w-4" checked={selected} onChange={e=>onToggleSelect(e.target.checked)} />
      </label>

      <div className="flex items-center gap-3 w-[22%]">
        <div className="w-11 h-11 rounded-xl grid place-items-center font-semibold text-[1.1rem] text-slate-900 bg-indigo-100">{initialAvatar(contact.name)}</div>
        <div>
          <strong className="block">{contact.name}</strong>
          <small className="text-slate-500">{contact.email || ''}</small>
        </div>
      </div>

      {columns.map((key) => {
        if (!visible[key]) return null;
        return (
          <div key={key} className="text-sm w-[13%]">
            <label className="block text-[11px] uppercase tracking-wide text-slate-400 mb-0.5">
              {key === 'status' ? 'Status'
              : key === 'channels' ? 'Channels'
              : key === 'mobile' ? 'Mobile'
              : key === 'whatsapp' ? 'WhatsApp'
              : key === 'country' ? 'Country'
              : 'Created At'}
            </label>

            {key === 'status' && (
              <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${statusBadgeTone(contact.status)}`}>{contact.status}</span>
            )}
            {key === 'channels' && (
              <div className="flex flex-wrap gap-1">
                {contact.channels.map(ch => (
                  <span key={ch} className="inline-flex px-2 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">{ch}</span>
                ))}
              </div>
            )}
            {key === 'mobile' && <span>{contact.mobile}</span>}
            {key === 'whatsapp' && <span>{contact.whatsapp}</span>}
            {key === 'country' && (
              <span className="inline-flex items-center gap-1">
                {flag ? <img src={`https://cdn.jsdelivr.net/gh/lipis/flag-icons/flags/4x3/${flag}.svg`} alt={contact.country} className="w-[14px] h-[14px] object-cover"/> : null}
                {contact.country}
              </span>
            )}
            {key === 'created' && <span>{formatDateTime(contact.createdAt)}</span>}
          </div>
        );
      })}

      <div className="w-[125px] text-right flex items-center justify-end gap-2">
        <button onClick={onView} title="View" className="w-8 h-8 grid place-items-center rounded-md border bg-slate-50">
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current text-slate-600">
            <path d="M12 4.5C7 4.5 2.73 8.11 1 12c1.73 3.89 6 7.5 11 7.5s9.27-3.61 11-7.5c-1.73-3.89-6-7.5-11-7.5zm0 13c-2.49 0-4.5-2.01-4.5-4.5S9.51 8.5 12 8.5s4.5 2.01 4.5 4.5S14.49 17.5 12 17.5z"/>
          </svg>
        </button>
        <button onClick={onDelete} title="Delete" className="w-8 h-8 grid place-items-center rounded-md border bg-slate-50">
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current text-red-500">
            <path d="M16 9v10H8V9h8m-1.5-6h-5l-1 1H5v2h14V4h-4.5l-1-1z"/>
          </svg>
        </button>
      </div>
    </div>
  );
}
