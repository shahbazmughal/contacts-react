
// src/components/TagsModal.tsx
import React, { useState } from 'react';

type Props = {
  open: boolean;
  onClose: () => void;
  value: string[];
  onChange: (tags: string[]) => void;
};

export default function TagsModal({ open, onClose, value, onChange }: Props) {
  const [tags, setTags] = useState<string[]>(value);
  const [newTag, setNewTag] = useState('');

  React.useEffect(()=>{ setTags(value); }, [value]);

  function addTag() {
    const t = newTag.trim();
    if (!t) return;
    if (!tags.includes(t)) setTags([...tags, t]);
    setNewTag('');
  }
  function removeTag(t: string) {
    setTags(tags.filter(x => x !== t));
  }
  function save() {
    onChange(tags);
    onClose();
  }

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] bg-black/45 flex items-center justify-center">
      <div className="w-[560px] max-w-[calc(100%-32px)] rounded-xl bg-white shadow-2xl animate-pop">
        <div className="flex items-center justify-between p-4 border-b">
          <div className="font-medium text-lg">Manage Tags</div>
          <button className="text-slate-500" onClick={onClose} title="Close">✕</button>
        </div>
        <div className="p-4">
          <div className="text-slate-600 text-sm mb-2">Edit, remove or add tags</div>
          <div className="flex flex-wrap gap-2">
            {tags.map(t => (
              <span key={t} className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm bg-slate-100 border border-slate-200">
                {t}
                <button onClick={()=>removeTag(t)} className="text-slate-500 hover:text-slate-700" title="Remove">×</button>
              </span>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <input
              value={newTag}
              onChange={e=>setNewTag(e.target.value)}
              placeholder="Add new tag"
              className="h-10 w-full rounded-md border border-slate-300 px-3"
            />
            <button onClick={addTag} className="h-10 px-3 rounded-md border">Add</button>
          </div>
        </div>
        <div className="p-4 border-t flex justify-end gap-2">
          <button onClick={onClose} className="h-10 px-3 rounded-md">Cancel</button>
          <button onClick={save} className="h-10 px-3 rounded-md text-white bg-blue-600 hover:bg-blue-700">Update Tags</button>
        </div>
      </div>
    </div>
  );
}
