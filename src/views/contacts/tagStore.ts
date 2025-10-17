// WHY: Persist tags per contact id with simple localStorage map.
export type TagsMap = Record<string, string[]>;

const KEY = "contactTags";

function read(): TagsMap {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; }
}
function write(map: TagsMap) { try { localStorage.setItem(KEY, JSON.stringify(map)); } catch {} }

export function getTags(id: string, fallback: string[] = []): string[] {
  const m = read();
  return (m[id] && Array.isArray(m[id]) ? m[id] : fallback).slice(0, 50);
}

export function setTags(id: string, tags: string[]) {
  const m = read();
  m[id] = Array.from(new Set(tags.map(t => t.trim()).filter(Boolean))).slice(0, 50);
  write(m);
}

export function addTag(id: string, tag: string) {
  const cur = getTags(id);
  setTags(id, [...cur, tag]);
}

export function removeTag(id: string, tag: string) {
  const cur = getTags(id);
  setTags(id, cur.filter(t => t.toLowerCase() !== tag.toLowerCase()));
}

export function clearTags(id: string) {
  const m = read();
  delete m[id];
  write(m);
}