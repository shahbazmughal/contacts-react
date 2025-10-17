
// src/components/AddContactDrawer.tsx
import React, { useState } from 'react';
import type { Contact } from '../types';
import { cryptoRandomId } from '../utils';

type Props = {
  open: boolean;
  onClose: () => void;
  onCreate: (c: Contact)=>void;
};

export default function AddContactDrawer({ open, onClose, onCreate }: Props) {
  const [loading, setLoading] = useState(false);
  const [domain, setDomain] = useState('');
  const [email, setEmail] = useState('');
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [phone, setPhone] = useState('');

  async function submit() {
    if (!domain || !first) return;
    setLoading(true);
    await new Promise(r=>setTimeout(r, 600)); // mimic loader
    const name = [first, last].filter(Boolean).join(' ').trim() || first;
    onCreate({
      id: cryptoRandomId(),
      name,
      email,
      status: 'Active',
      channels: ['Email'],
      mobile: phone || '—',
      whatsapp: phone || '—',
      country: 'USA',
      createdAt: new Date().toISOString(),
      tags: []
    });
    setLoading(false);
    onClose();
    // reset
    setDomain(''); setEmail(''); setFirst(''); setLast(''); setPhone('');
  }

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 drawer-overlay flex justify-end items-stretch bg-black/40">
      <div className="h-full w-[min(560px,92vw)] bg-white shadow-2xl border-l rounded-l-2xl translate-x-0 transition-transform animate-pop flex flex-col">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-gray-900">Add a contact</h3>
              <p className="text-sm text-gray-600 mt-1">Fill in the details below to add a new contact to your audience. Required fields are marked with an asterisk.</p>
            </div>
            <button className="text-3xl text-slate-400" onClick={onClose} title="Close">×</button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {loading ? (
            <div className="grid place-items-center h-40">
              <div className="h-8 w-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
            </div>
          ) : (
            <>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Select Domain <span className="text-red-500">*</span></label>
                <select value={domain} onChange={e=>setDomain(e.target.value)} className="w-full h-11 border rounded-md px-3">
                  <option value="">Select domain</option>
                  <option value="amirniko.com">amirniko.com</option>
                  <option value="sam420.online">sam420.online</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
                <input value={email} onChange={e=>setEmail(e.target.value)} type="email" placeholder="e.g. example@email.com" className="w-full h-11 rounded-md border px-3"/>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">First Name <span className="text-red-500">*</span></label>
                <input value={first} onChange={e=>setFirst(e.target.value)} type="text" placeholder="e.g. John" className="w-full h-11 rounded-md border px-3"/>
                {!first && <small className="text-red-500">This field is required.</small>}
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Last Name</label>
                <input value={last} onChange={e=>setLast(e.target.value)} type="text" placeholder="e.g. Doe" className="w-full h-11 rounded-md border px-3"/>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mobile Number</label>
                <input value={phone} onChange={e=>setPhone(e.target.value)} type="tel" placeholder="e.g. +1234567890" className="w-full h-11 rounded-md border px-3"/>
              </div>
            </>
          )}
        </div>
        <div className="p-6 border-t flex justify-between">
          <button onClick={submit} className="btn btn-primary h-9 min-w-[96px] text-white bg-blue-600 hover:bg-blue-700 rounded-md">Add contact</button>
        </div>
      </div>
    </div>
  );
}
