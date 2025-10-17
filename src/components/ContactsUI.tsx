// src/components/ContactsUI.tsx
import React from 'react';
import type { ColumnKey, ColumnsState, Contact } from '../types';
import { DEFAULT_COLUMNS, formatDateTime, loadColumnsState, sampleContacts, saveColumnsState, sanitizeColumns, unique } from '../utils';
import ContactRow from './ContactRow';
import AddContactDrawer from './AddContactDrawer';
import ViewContactDrawer from './ViewContactDrawer';
import ColumnsMenu from './ColumnsMenu';
import Dropdown from './Dropdown';
import '../styles/contacts.css';

type Filters = {
  segments: Set<string>;
  domains: Set<string>;
  statuses: Set<string>;
  sources: Set<string>;
};

const PAGE_SIZE = 10;

export default function ContactsUI() {
  const [contacts, setContacts] = React.useState<Contact[]>(() => sampleContacts());
  const [query, setQuery] = React.useState('');
  const [selectMode, setSelectMode] = React.useState(false);
  const [selected, setSelected] = React.useState<Record<string, boolean>>({});
  const [columns, setColumns] = React.useState<ColumnsState>(() => loadColumnsState());
  const [columnsOpen, setColumnsOpen] = React.useState(false);

  const [addOpen, setAddOpen] = React.useState(false);
  const [viewOpen, setViewOpen] = React.useState(false);
  const [viewing, setViewing] = React.useState<Contact | null>(null);

  const [filters, setFilters] = React.useState<Filters>({ segments:new Set(), domains:new Set(), statuses:new Set(), sources:new Set() });
  const [page, setPage] = React.useState(1);

  // reset page on data/filter/search changes
  React.useEffect(()=>{ setPage(1); }, [
    query,
    JSON.stringify(Array.from(filters.segments)),
    JSON.stringify(Array.from(filters.domains)),
    JSON.stringify(Array.from(filters.statuses)),
    JSON.stringify(Array.from(filters.sources)),
    contacts.length
  ]);

  const filtered = React.useMemo(() => {
    const q = query.toLowerCase().trim();
    let list = contacts;
    if (q) list = list.filter(c => JSON.stringify(c).toLowerCase().includes(q));
    list = list.filter(c => {
      const segOk = filters.segments.size ? filters.segments.has(c.segment || '') : true;
      const domOk = filters.domains.size ? filters.domains.has(c.domain || '') : true;
      const statOk = filters.statuses.size ? filters.statuses.has(c.status) : true;
      const srcOk = filters.sources.size ? filters.sources.has(c.source || '') : true;
      return segOk && domOk && statOk && srcOk;
    });
    return list;
  }, [contacts, query, filters]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const startIdx = (page - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

  const segments = unique(contacts.map(c=>c.segment || '').filter(Boolean));
  const domains  = unique(contacts.map(c=>c.domain || '').filter(Boolean));
  const sources  = unique(contacts.map(c=>c.source || '').filter(Boolean));

  const columnsOrdered: ColumnKey[] = React.useMemo(() => sanitizeColumns(columns).order, [columns]);

  function toggleAll(on: boolean) {
    const map: Record<string, boolean> = { ...selected };
    for (const c of pageItems) map[c.id] = on;
    setSelected(map);
  }
  function selectionCount() { return filtered.filter(c => selected[c.id]).length; }
  function onCreate(c: Contact) { setContacts(prev => [c, ...prev]); }
  function onDelete(id: string) { setContacts(list => list.filter(x => x.id !== id)); setSelected(sel => { const n={...sel}; delete n[id]; return n; }); }
  function onUpdate(contact: Contact) { setContacts(list => list.map(x => x.id === contact.id ? contact : x)); setViewing(contact); }

  function toggleFilter(kind: keyof Filters, value: string) {
    setFilters(prev => {
      const next: Filters = { segments: new Set(prev.segments), domains: new Set(prev.domains), statuses: new Set(prev.statuses), sources: new Set(prev.sources) };
      const set = next[kind];
      set.has(value) ? set.delete(value) : set.add(value);
      return next;
    });
  }

  function goTo(p:number){
    const total = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (p < 1) p = 1; if (p > total) p = total; setPage(p);
  }

  // inline icons (stroke currentColor) for menu items
  const I = {
    tag: (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-slate-500"><path d="M20 12l-8 8-8-8V4h8l8 8z" stroke="currentColor" strokeWidth="1.6" /><circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"/></svg>),
    unsubscribe: (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-slate-500"><path d="M2 12h20M6 6l12 12" stroke="currentColor" strokeWidth="1.6"/></svg>),
    status: (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-slate-500"><path d="M4 12l4 4 12-12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>),
    domain: (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-slate-500"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6"/><path d="M3 12h18M12 3a15 15 0 010 18M12 3a15 15 0 000 18" stroke="currentColor" strokeWidth="1.2"/></svg>),
    export: (<svg width="16" height="16" viewBox="0 0 24 24" className="text-slate-500" fill="none"><path d="M12 3v12m0 0l-4-4m4 4l4-4M4 20h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>),
    delete: (<svg width="16" height="16" viewBox="0 0 24 24" className="text-red-500" fill="none"><path d="M16 9v10H8V9m8-4h-5l-1 1H5v2h14V6h-4z" stroke="currentColor" strokeWidth="1.4"/></svg>),
    filter: (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-slate-400"><path d="M3 6h18M7 12h10M10 18h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>),
    globe: (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-slate-400"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.4"/><path d="M3 12h18M12 3a15 15 0 010 18M12 3a15 15 0 000 18" stroke="currentColor" strokeWidth="1"/></svg>),
    shield: (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-slate-400"><path d="M12 3l8 4v6c0 5-4 7-8 8-4-1-8-3-8-8V7l8-4z" stroke="currentColor" strokeWidth="1.4"/></svg>),
    spark: (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-slate-400"><path d="M12 2l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5z" stroke="currentColor" strokeWidth="1.4"/></svg>),
  };

  return (
    <main className="w-full max-w-[1318px] mx-auto my-12">
      <section className="backdrop-blur bg-white border rounded-2xl p-6 mb-8 shadow-xl border-t-4 border-slate-200">
        <div className="text-[1.1rem] font-bold flex items-center gap-2 text-slate-900">Summary <span title="This is the total count compared to last month" className="cursor-help">ⓘ</span></div>
        <p className="text-slate-500 text-sm mt-1 mb-5">Contact counts are cumulative to date • Compared to last month</p>
        <div className="grid grid-cols-4 gap-4">
          {([
            { label: 'Total contacts', value: contacts.length, tone:'green', diff:'↑ 250%' },
            { label: 'Subscribed', value: contacts.filter(c=>c.status==='Active').length, tone:'green', diff:'↑ 250%' },
            { label: 'Non-Subscribed', value: contacts.filter(c=>c.status!=='Active').length, tone:'gray', diff:'--' },
            { label: 'Unsubscribed', value: contacts.filter(c=>c.status==='Inactive').length, tone:'red', diff:'↑ 10%' }
          ] as const).map((s,i)=>(
            <div key={i} className="bg-[#f7f8fa] p-4 rounded-xl border">
              <label className="block text-sm text-slate-500 mb-1">{s.label}</label>
              <div className="text-2xl font-bold leading-none mb-1 text-slate-900">{s.value}</div>
              <span className={`inline-flex px-3 py-0.5 rounded-full text-xs font-semibold ${s.tone==='green'?'bg-emerald-100 text-emerald-700':s.tone==='gray'?'bg-slate-100 text-slate-600':'bg-amber-100 text-amber-800'}`}>{s.diff}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">View/Search Contacts</h2>
        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              className="bg-white border rounded-xl h-[45px] px-3 flex items-center"
              onClick={()=>setColumnsOpen(v=>!v)}
              aria-haspopup="true"
              aria-expanded={columnsOpen}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" className="mr-1.5">
                <path d="M5 6h14M5 12h14M5 18h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                <circle cx="9" cy="6" r="2" fill="currentColor"/>
                <circle cx="15" cy="12" r="2" fill="currentColor"/>
                <circle cx="11" cy="18" r="2" fill="currentColor"/>
              </svg>
              Columns
              <span className={`ml-2 transition-transform ${columnsOpen ? 'rotate-180' : ''}`}>▾</span>
            </button>
            {columnsOpen && (
              <div className="absolute right-0 mt-2 z-20" onMouseLeave={()=>setColumnsOpen(false)}>
                <ColumnsMenu state={columns} onApply={(s)=>{ setColumns(s); setColumnsOpen(false); }} />
              </div>
            )}
          </div>

          <Dropdown label={<>Bulk actions</>}>
            <div className="flex flex-col gap-2 min-w-[240px]">
              <button className="text-left hover:bg-slate-50 px-2 py-2 rounded-md flex items-center gap-2 whitespace-nowrap">{I.tag} Bulk Assign Tags</button>
              <button className="text-left hover:bg-slate-50 px-2 py-2 rounded-md flex items-center gap-2 whitespace-nowrap">{I.unsubscribe} Bulk Unsubscribe</button>
              <button className="text-left hover:bg-slate-50 px-2 py-2 rounded-md flex items-center gap-2 whitespace-nowrap">{I.status} Bulk Update Status</button>
              <button className="text-left hover:bg-slate-50 px-2 py-2 rounded-md flex items-center gap-2 whitespace-nowrap">{I.domain} Bulk Update Domain</button>
              <button className="text-left hover:bg-slate-50 px-2 py-2 rounded-md flex items-center gap-2 whitespace-nowrap">{I.export} Bulk Export Contacts</button>
              <button onClick={()=>{
                const ids = Object.entries(selected).filter(([,v])=>v).map(([id])=>id);
                setContacts(list => list.filter(c => !ids.includes(c.id)));
                setSelected({});
              }} className="text-left hover:bg-red-50 px-2 py-2 rounded-md flex items-center gap-2 whitespace-nowrap text-red-600">{I.delete} Bulk Delete Contacts</button>
            </div>
          </Dropdown>

          <button onClick={()=>setAddOpen(true)} className="h-[45px] px-4 rounded-xl text-white bg-blue-600 hover:bg-blue-700 shadow-[0_6px_14px_rgba(37,99,235,.25)]">Add contact</button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-lg border flex flex-wrap gap-4 items-center mb-4">
        <div className="flex-1 min-w-[260px]">
          <input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search contact..." className="w-full h-[45px] rounded-md border px-3"/>
        </div>
        <a className="inline-flex items-center gap-2 h-[45px] px-3 rounded-xl border text-blue-600 shadow-sm" href="#" onClick={(e)=>{e.preventDefault(); setSelectMode(v=>!v); if (!selectMode) setSelected({});}}>
          <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 11l3 3 5-5"/><path d="M22 11.5V16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h11.5"/>
          </svg>
          Select rows
        </a>

        <Dropdown align="left" label={<>Segments</>}>
          {segments.length ? segments.map(seg => (
            <label key={seg} className="flex items-center gap-2 px-1 py-1 whitespace-nowrap">
              <span className="inline-flex w-4 h-4 items-center justify-center">{I.filter}</span>
              <input type="checkbox" checked={filters.segments.has(seg)} onChange={()=>toggleFilter('segments', seg)} />
              <span>{seg}</span>
            </label>
          )) : <div className="text-slate-500">No segments</div>}
        </Dropdown>

        <Dropdown align="left" label={<>Domains</>}>
          {domains.length ? domains.map(dom => (
            <label key={dom} className="flex items-center gap-2 px-1 py-1 whitespace-nowrap">
              <span className="inline-flex w-4 h-4 items-center justify-center">{I.globe}</span>
              <input type="checkbox" checked={filters.domains.has(dom)} onChange={()=>toggleFilter('domains', dom)} />
              <span>{dom}</span>
            </label>
          )) : <div className="text-slate-500">No domains</div>}
        </Dropdown>

        <Dropdown align="left" label={<>Status</>}>
          {(['Active','Inactive','Pending'] as const).map(s => (
            <label key={s} className="flex items-center gap-2 px-1 py-1 whitespace-nowrap">
              <span className="inline-flex w-4 h-4 items-center justify-center">{I.shield}</span>
              <input type="checkbox" checked={filters.statuses.has(s)} onChange={()=>toggleFilter('statuses', s)} />
              <span>{s === 'Active' ? 'Subscribed' : s}</span>
            </label>
          ))}
        </Dropdown>

        <Dropdown align="left" label={<>Source</>}>
          {sources.length ? sources.map(src => (
            <label key={src} className="flex items-center gap-2 px-1 py-1 whitespace-nowrap">
              <span className="inline-flex w-4 h-4 items-center justify-center">{I.spark}</span>
              <input type="checkbox" checked={filters.sources.has(src)} onChange={()=>toggleFilter('sources', src)} />
              <span>{src}</span>
            </label>
          )) : <div className="text-slate-500">No sources</div>}
        </Dropdown>
      </div>

      {selectMode && (
        <>
          <div className="bg-white border rounded-xl p-3 mb-2 flex items-center justify-between text-sm">
            <div><span>{selectionCount()} of {filtered.length} selected</span></div>
            <div className="flex items-center gap-2">
              <a href="#" onClick={(e)=>{e.preventDefault(); toggleAll(true);}} className="text-blue-600">Select All (page)</a>
              <span className="text-slate-300">|</span>
              <a href="#" onClick={(e)=>{e.preventDefault(); toggleAll(false);}} className="text-blue-600">Unselect All (page)</a>
              <span className="text-slate-300">|</span>
              <a href="#" onClick={(e)=>{e.preventDefault(); setSelectMode(false); setSelected({});}} className="text-blue-600">Cancel</a>
            </div>
          </div>
        </>
      )}

      <div className="mt-6">
        {pageItems.map(c => (
          <ContactRow
            key={c.id}
            contact={c}
            columns={columnsOrdered}
            visible={columns.visible}
            selectMode={selectMode}
            selected={!!selected[c.id]}
            onToggleSelect={(on)=> setSelected(prev => ({...prev, [c.id]: on}))}
            onView={()=>{ setViewing(c); setViewOpen(true); }}
            onDelete={()=>onDelete(c.id)}
          />
        ))}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-6 bg-white border rounded-xl p-3 shadow-sm">
        <div className="text-sm">
          <small>Showing {filtered.length ? (startIdx+1) : 0}-{Math.min(startIdx + pageItems.length, filtered.length)} of {filtered.length} records</small>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={()=>goTo(1)} className="px-2 py-1 border rounded-md">«</button>
          <button onClick={()=>goTo(page-1)} className="px-2 py-1 border rounded-md">‹</button>
          {Array.from({length: totalPages}, (_,i)=>i+1).map(n => (
            <button key={n} onClick={()=>goTo(n)} className={`px-2 py-1 border rounded-md ${page===n?'bg-blue-600 text-white':''}`}>{n}</button>
          ))}
          <button onClick={()=>goTo(page+1)} className="px-2 py-1 border rounded-md">›</button>
          <button onClick={()=>goTo(totalPages)} className="px-2 py-1 border rounded-md">»</button>
        </div>
      </div>

      <AddContactDrawer open={addOpen} onClose={()=>setAddOpen(false)} onCreate={onCreate} />
      <ViewContactDrawer open={viewOpen} contact={viewing} onClose={()=>setViewOpen(false)} onUpdate={onUpdate} />
    </main>
  );
}
