
// src/components/ViewContactDrawer.tsx
import React, { useState } from 'react';
import type { Contact } from '../types';
import { formatDateTime, initialAvatar, statusBadgeTone } from '../utils';
import TagsModal from './TagsModal';

type Props = {
  open: boolean;
  contact: Contact | null;
  onClose: () => void;
  onUpdate: (c: Contact)=>void;
};

export default function ViewContactDrawer({ open, contact, onClose, onUpdate }: Props) {
  const [tagsOpen, setTagsOpen] = useState(false);
  if (!open || !contact) return null;
  const tone = statusBadgeTone(contact.status);

  return (
    <div className="fixed inset-0 z-50 drawer-overlay flex justify-end items-stretch bg-black/40">
      <div className="h-full w-[min(560px,92vw)] bg-white shadow-2xl border-l rounded-l-2xl translate-x-0 transition-transform animate-pop flex flex-col">
        <div className="p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="w-20 h-20 rounded-full grid place-items-center bg-gray-900 text-white text-3xl font-medium shadow-lg ring-4 ring-white">{initialAvatar(contact.name)}</div>
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-gray-900">{contact.name}</h3>
              <div className="flex items-center gap-3 text-slate-600 text-sm mt-1">
                <span>Created on {formatDateTime(contact.createdAt)}</span>
                <span className={`inline-flex px-3 py-1 rounded-full text-sm font-semibold ${tone}`}>{contact.status}</span>
              </div>
            </div>
            <button className="h-8 w-8 grid place-items-center rounded-md border" onClick={onClose} aria-label="Close">✕</button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-6">
          <div className="px-6">
            <div className="bg-white border rounded-xl shadow-md p-4">
              <div className="font-medium mb-4 text-[1.1rem]">Contact Information</div>
              <div className="grid grid-cols-1 gap-3 text-sm">
                <div><label className="block text-slate-500 text-xs">Email Address</label><div className="font-semibold">{contact.email || '—'}</div></div>
                <div><label className="block text-slate-500 text-xs">First Name</label><div className="font-semibold">{contact.name.split(' ')[0]}</div></div>
                <div><label className="block text-slate-500 text-xs">Last Name</label><div className="font-semibold">{contact.name.split(' ').slice(1).join(' ') || '—'}</div></div>
                <div><label className="block text-slate-500 text-xs">Phone Number</label><div className="font-semibold">{contact.mobile || '—'}</div></div>
                <div><label className="block text-slate-500 text-xs">WhatsApp Number</label><div className="font-semibold">{contact.whatsapp || '—'}</div></div>
                <div><label className="block text-slate-500 text-xs">Country</label><div className="font-semibold">{contact.country || '—'}</div></div>
              </div>
            </div>

            <div className="bg-white border rounded-xl shadow-md p-4 mt-5">
              <div className="flex items-center justify-between">
                <div className="text-[1.05rem] font-medium">Tags</div>
                <button onClick={()=>setTagsOpen(true)} className="text-blue-600 text-sm">Manage Tags</button>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {(contact.tags && contact.tags.length ? contact.tags : ['(no tags)']).map((t, i) => (
                  <span key={i} className="inline-flex px-3 py-1 rounded-full text-sm bg-slate-100 border">{t}</span>
                ))}
                <button onClick={()=>setTagsOpen(true)} className="text-blue-600 text-sm">Add a tag</button>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 border-t">
          <button className="w-full h-10 rounded-none bg-blue-600 hover:bg-blue-700 text-white">View Details</button>
        </div>
      </div>

      <TagsModal
        open={tagsOpen}
        onClose={()=>setTagsOpen(false)}
        value={contact.tags || []}
        onChange={(tags)=> onUpdate({ ...contact, tags })}
      />
    </div>
  );
}
