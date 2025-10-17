
// src/components/ColumnsMenu.tsx
import React, {useMemo, useRef, useState} from 'react';
import type { ColumnKey, ColumnsState } from '../types';
import { sanitizeColumns, saveColumnsState } from '../utils';

const LABELS: Record<ColumnKey,string> = {
  status:'Status', channels:'Channels', mobile:'Mobile', whatsapp:'WhatsApp', country:'Country', created:'Created At'
};

type Props = {
  state: ColumnsState;
  onApply: (state: ColumnsState)=>void;
};

export default function ColumnsMenu({ state, onApply }: Props) {
  const [local, setLocal] = useState<ColumnsState>(state);
  const listRef = useRef<HTMLUListElement>(null);

  function onToggle(key: ColumnKey) {
    setLocal(s => ({...s, visible: {...s.visible, [key]: !s.visible[key]}}));
  }

  function onDragStart(e: React.DragEvent<HTMLLIElement>, key: ColumnKey) {
    e.dataTransfer.setData('text/plain', key);
  }
  function onDragOver(e: React.DragEvent<HTMLLIElement>) {
    e.preventDefault();
  }
  function onDrop(e: React.DragEvent<HTMLLIElement>, overKey: ColumnKey) {
    const key = e.dataTransfer.getData('text/plain') as ColumnKey;
    if (!key || key === overKey) return;
    setLocal(s => {
      const order = s.order.filter(k => k !== key);
      const idx = order.indexOf(overKey);
      order.splice(idx, 0, key);
      return { ...s, order };
    });
  }

  function apply() {
    const clean = sanitizeColumns(local);
    saveColumnsState(clean);
    onApply(clean);
  }

  function cancel() {
    setLocal(state);
  }

  return (
    <div className="w-80 p-3 rounded-xl border border-slate-200 shadow-xl bg-white">
      <div className="flex items-center justify-between pl-2 pt-1 mb-1">
        <div className="font-semibold">Columns</div>
      </div>
      <div className="text-slate-600 text-sm mb-2 pl-3">Drag to reorder the fields shown in each row.</div>
      <ul ref={listRef} className="space-y-1">
        {local.order.map((key) => (
          <li
            key={key}
            draggable
            onDragStart={(e)=>onDragStart(e,key)}
            onDragOver={onDragOver}
            onDrop={(e)=>onDrop(e,key)}
            className="flex items-center justify-between px-2 py-2 rounded-lg hover:bg-slate-50 cursor-grab"
          >
            <label className="flex items-center gap-3 text-sm">
              <input
                type="checkbox"
                className="h-4 w-4"
                checked={!!local.visible[key]}
                onChange={()=>onToggle(key)}
              />
              <span>{LABELS[key]}</span>
            </label>
            <span className="drag-handle select-none pr-1" aria-hidden="true" />
          </li>
        ))}
      </ul>
      <div className="flex justify-end gap-2 mt-3">
        <button onClick={apply} className="btn btn-primary h-9 px-3 rounded-md text-white bg-blue-600 hover:bg-blue-700">Apply</button>
        <button onClick={cancel} className="h-9 px-3 rounded-md border border-slate-200">Cancel</button>
      </div>
    </div>
  );
}
