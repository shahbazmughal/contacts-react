// FILE: src/views/contacts/ContactsListPageV2.tsx
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import type { Contact, Status, Source } from "./types";
import { CONTACTS } from "./mockData";
import { ContactDrawer } from "./components/ContactDrawer";
import "./list-v2.css"; // why: match your latest UI styles

type SortKey = "name" | "createdAt" | "status";
type ColumnKey = "status" | "channels" | "mobile" | "whatsapp" | "country" | "created";

const DEFAULT_VISIBLE: Record<ColumnKey, boolean> = {
  status: true,
  channels: true,
  mobile: true,
  whatsapp: false,
  country: true,
  created: true,
};
const DEFAULT_ORDER: ColumnKey[] = [
  "status",
  "channels",
  "mobile",
  "whatsapp",
  "country",
  "created",
];

// why: persist user prefs
function useLocalStorage<T>(key: string, initial: T) {
  const [state, set] = useState<T>(() => {
    try {
      const v = localStorage.getItem(key);
      return v ? (JSON.parse(v) as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {}
  }, [key, state]);
  return [state, set] as const;
}

const countryFlag = (c: string) => {
  const map: Record<string, string> = {
    usa: "🇺🇸",
    "united states": "🇺🇸",
    canada: "🇨🇦",
    uk: "🇬🇧",
    "united kingdom": "🇬🇧",
    germany: "🇩🇪",
    india: "🇮🇳",
    italy: "🇮🇹",
    brazil: "🇧🇷",
    spain: "🇪🇸",
    pakistan: "🇵🇰",
    france: "🇫🇷",
  };
  return map[c.toLowerCase()] ?? "🏳️";
};

export function ContactsListPageV2() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  // UI state
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<{
    segments: string[];
    domains: string[];
    status: Status[];
    source: Source[];
  }>({
    segments: [],
    domains: [],
    status: [],
    source: [],
  });
  const [sortBy, setSortBy] = useState<SortKey>("createdAt");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectMode, setSelectMode] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [visibleCols, setVisibleCols] = useLocalStorage<Record<ColumnKey, boolean>>(
    "columnsVisible",
    DEFAULT_VISIBLE
  );
  const [columnOrder, setColumnOrder] = useLocalStorage<ColumnKey[]>(
    "columnsOrder",
    DEFAULT_ORDER
  );
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [filterMenu, setFilterMenu] = useState<null | "segments" | "domains" | "status" | "source">(null);

  const selectedId = params.get("contactId");
  const onCloseDrawer = () => navigate({ pathname: "/", search: "" });

  // Data
  const all = CONTACTS;

  // Filter → Search
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((c) => {
      if (q) {
        const hay = `${c.firstName} ${c.lastName} ${c.email} ${c.country} ${c.mobile} ${c.whatsapp}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filters.domains.length && !filters.domains.includes(c.domain)) return false;
      if (filters.status.length && !filters.status.includes(c.status)) return false;
      if (filters.source.length && !filters.source.includes(c.source)) return false;
      return true;
    });
  }, [all, query, filters]);

  // Sort
  const sorted = useMemo(() => {
    const arr = [...filtered];
    arr.sort((a, b) => {
      if (sortBy === "name") {
        const an = `${a.firstName} ${a.lastName}`.toLowerCase();
        const bn = `${b.firstName} ${b.lastName}`.toLowerCase();
        return an.localeCompare(bn);
      }
      if (sortBy === "status") return a.status.localeCompare(b.status);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    return arr;
  }, [filtered, sortBy]);

  // Pagination
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  useEffect(() => {
    if (page > totalPages) setPage(1);
  }, [page, totalPages]);

  const start = (page - 1) * pageSize;
  const end = Math.min(start + pageSize, total);
  const pageRows = sorted.slice(start, end);

  // Selection
  const toggleRow = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  const clearSel = () => setSelected(new Set());
  const selectAllPage = () => setSelected(new Set(pageRows.map((r) => r.id)));

  // Close menus on outside/Esc
  const closeAllMenus = () => {
    setColumnsOpen(false);
    setBulkOpen(false);
    setFilterMenu(null);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeAllMenus();
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest?.(".dropdown")) closeAllMenus();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);

  // Columns drag + rule: WhatsApp must follow Mobile
  const dragKey = useRef<ColumnKey | null>(null);
  const onDragStart = (k: ColumnKey) => (dragKey.current = k);
  const onDragOver = (k: ColumnKey, e: React.DragEvent) => {
    e.preventDefault();
    const from = dragKey.current;
    if (!from || from === k) return;
    const arr = [...columnOrder];
    const i = arr.indexOf(from);
    const j = arr.indexOf(k);
    if (i < 0 || j < 0) return;
    arr.splice(i, 1);
    arr.splice(j, 0, from);
    setColumnOrder(enforceWhatsappAfterMobile(arr));
    dragKey.current = from;
  };
  const enforceWhatsappAfterMobile = (order: ColumnKey[]) => {
    const copy = order.filter((x) => x !== "whatsapp");
    const iMob = copy.indexOf("mobile");
    copy.splice(iMob >= 0 ? iMob + 1 : copy.length, 0, "whatsapp");
    return copy;
  };

  const colLabel = (k: ColumnKey) =>
    ({ status: "Status", channels: "Channels", mobile: "Mobile", whatsapp: "WhatsApp", country: "Country", created: "Created At" }[
      k
    ]);

  return (
    <div className="container mx-auto">
      {/* Summary */}
      <section className="summary-box">
        <div className="summary-header">
          <span>Summary</span>
          <span title="Total counts compared to last month" className="info-icon">
            ⓘ
          </span>
        </div>
        <p className="summary-subtext">Contact counts are cumulative to date • Compared to last month</p>
        <div className="summary-stats">
          {[
            { label: "Total contacts", value: 26, badge: "↑ 250%", tone: "green" },
            { label: "Subscribed", value: 18, badge: "↑ 250%", tone: "green" },
            { label: "Non-Subscribed", value: 6, badge: "--", tone: "gray" },
            { label: "Unsubscribed", value: 2, badge: "↑ 10%", tone: "red" },
          ].map((s) => (
            <div key={s.label} className="stat">
              <label>{s.label}</label>
              <div className="stat-value">{s.value}</div>
              <span className={`badge ${s.tone}`}>{s.badge}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Header actions */}
      <div className="header-actions">
        <h2>View/Search Contacts</h2>
        <div className="right-controls">
          {/* Columns */}
          <div className={`dropdown ${columnsOpen ? "open" : ""}`}>
            <button
              className="dropdown-btn columns-btn"
              onClick={(e) => {
                e.stopPropagation();
                setColumnsOpen((v) => !v);
              }}
            >
              <span style={{ marginRight: 6 }}>⚙️</span> Columns
            </button>
            <div className="dropdown-content columns-menu" role="menu" aria-hidden={!columnsOpen}>
              <div className="columns-header">
                <div className="title">Columns</div>
                <button className="columns-close" onClick={() => setColumnsOpen(false)} title="Close">
                  ×
                </button>
              </div>
              <div className="columns-help">Drag to reorder. Uncheck to hide.</div>
              <ul className="columns-list" id="columnsList">
                {columnOrder.map((k) => (
                  <li key={k} className="col-item" draggable onDragStart={() => onDragStart(k)} onDragOver={(e) => onDragOver(k, e)}>
                    <label
                      style={{ display: "flex", alignItems: "center", gap: 8, margin: 0, flex: 1, padding: "5px 12px" }}
                    >
                      <input
                        type="checkbox"
                        className="col-vis"
                        checked={visibleCols[k] !== false}
                        onChange={(e) => setVisibleCols((v) => ({ ...v, [k]: e.target.checked }))}
                      />
                      <span className="name">{colLabel(k)}</span>
                    </label>
                    <span className="drag-handle">⋮⋮</span>
                  </li>
                ))}
              </ul>
              <div className="columns-actions">
                <button className="btn apply" onClick={() => setColumnsOpen(false)}>
                  Apply
                </button>
                <button
                  className="btn ghost"
                  onClick={() => {
                    setVisibleCols(DEFAULT_VISIBLE);
                    setColumnOrder(DEFAULT_ORDER);
                  }}
                >
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Bulk actions */}
          <div className={`dropdown ${bulkOpen ? "open" : ""}`}>
            <button
              className="dropdown-btn"
              onClick={(e) => {
                e.stopPropagation();
                setBulkOpen((v) => !v);
              }}
            >
              Bulk actions
            </button>
            <div className="dropdown-content menu-list">
              {[
                "Bulk Assign Tags",
                "Bulk Unsubscribe",
                "Bulk Update Status",
                "Bulk Update Domain",
                "Bulk Export Contacts",
                "Bulk Delete Contacts",
              ].map((label, i) => (
                <label key={i} className={label.includes("Delete") ? "danger" : ""}>
                  {label}
                </label>
              ))}
            </div>
          </div>

          <button className="button-primary" onClick={() => alert("Add contact (hook up form next)")}>
            Add contact
          </button>
        </div>
      </div>

      {/* Filter bar */}
      <div className="filter-bar">
        <div className="search">
          <div className="dropdown input-group">
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              type="text"
              placeholder="Search contact..."
            />
          </div>
        </div>
        <div className="filters">
          <a
            className="select-rows"
            onClick={() => {
              setSelectMode((v) => !v);
              if (selectMode) clearSel();
            }}
          >
            <svg viewBox="0 0 24 24" width="18" height="18">
              <path d="M9 11l3 3 5-5" />
              <path d="M22 11.5V16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h11.5" />
            </svg>{" "}
            Select rows
          </a>

          {(["segments", "domains", "status", "source"] as const).map((key) => (
            <div key={key} className={`dropdown ${filterMenu === key ? "open" : ""}`}>
              <button
                className="dropdown-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setFilterMenu(filterMenu === key ? null : key);
                }}
              >
                {key[0].toUpperCase() + key.slice(1)}
              </button>
              <div className="dropdown-content">
                {key === "domains" &&
                  Array.from(new Set(all.map((c) => c.domain))).map((d) => (
                    <label key={d}>
                      <input
                        type="checkbox"
                        checked={filters.domains.includes(d)}
                        onChange={(e) =>
                          setFilters((f) => ({
                            ...f,
                            domains: e.target.checked ? [...f.domains, d] : f.domains.filter((x) => x !== d),
                          }))
                        }
                      />{" "}
                      {d}
                    </label>
                  ))}
                {key === "status" &&
                  (["Active", "Inactive", "Pending"] as Status[]).map((s) => (
                    <label key={s}>
                      <input
                        type="checkbox"
                        checked={filters.status.includes(s)}
                        onChange={(e) =>
                          setFilters((f) => ({
                            ...f,
                            status: e.target.checked ? [...f.status, s] : f.status.filter((x) => x !== s),
                          }))
                        }
                      />{" "}
                      {s}
                    </label>
                  ))}
                {key === "source" &&
                  (["Admin Add", "Landing Page"] as Source[]).map((s) => (
                    <label key={s}>
                      <input
                        type="checkbox"
                        checked={filters.source.includes(s)}
                        onChange={(e) =>
                          setFilters((f) => ({
                            ...f,
                            source: e.target.checked ? [...f.source, s] : f.source.filter((x) => x !== s),
                          }))
                        }
                      />{" "}
                      {s}
                    </label>
                  ))}
                {key === "segments" &&
                  ["First segment", "Second segment"].map((s) => (
                    <label key={s}>
                      <input
                        type="checkbox"
                        checked={filters.segments.includes(s)}
                        onChange={(e) =>
                          setFilters((f) => ({
                            ...f,
                            segments: e.target.checked ? [...f.segments, s] : f.segments.filter((x) => x !== s),
                          }))
                        }
                      />{" "}
                      {s}
                    </label>
                  ))}
              </div>
            </div>
          ))}

          {/* Sort */}
          <div className="dropdown">
            <button className="dropdown-btn">Sort</button>
            <div className="dropdown-content menu-list">
              {(["createdAt", "name", "status"] as SortKey[]).map((k) => (
                <label key={k} onClick={() => setSortBy(k)}>
                  {k === "createdAt" ? "Newest" : k[0].toUpperCase() + k.slice(1)}
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Selection toolbars */}
      {!selectMode ? (
        <div className="selection-hint" style={{ display: "none" }} />
      ) : selected.size === 0 ? (
        <div className="selection-hint">
          <div className="left">
            <span>{`0 of ${total} selected`}</span>
          </div>
          <div className="right">
            <a onClick={selectAllPage}>Select All</a>
            <span className="sep">|</span>
            <a onClick={() => setSelectMode(false)}>Cancel</a>
          </div>
        </div>
      ) : (
        <div className="selection-actions">
          <div className="left">
            <strong>{selected.size}</strong> selected
          </div>
          <div className="actions-group">
            <a className="bulk-link">Domain</a>
            <a className="bulk-link">Status</a>
            <a className="bulk-link">Channel</a>
            <a className="bulk-link">Country</a>
            <a className="bulk-link">TimeZone</a>
            <a className="bulk-link">Export</a>
            <a className="bulk-link danger">Delete</a>
          </div>
          <a className="clear-link" onClick={clearSel}>
            Clear selection
          </a>
        </div>
      )}

      {/* Rows */}
      <div id="contactsTable">
        {pageRows.map((c) => {
          const initial = c.firstName[0];
          const statusClass = c.status === "Active" ? "success" : c.status === "Inactive" ? "inactive" : "pending";
          return (
            <div key={c.id} className="contact-row">
              {selectMode && (
                <label className="row-check">
                  <input type="checkbox" checked={selected.has(c.id)} onChange={() => toggleRow(c.id)} />
                </label>
              )}
              <div className="contact-info">
                <div className="avatar">{initial}</div>
                <div className="contact-name">
                  <strong>
                    {c.firstName} {c.lastName}
                  </strong>
                  <small>{c.email || "—"}</small>
                </div>
              </div>

              {/* dynamic fields */}
              {columnOrder.map(
                (k) =>
                  visibleCols[k] !== false && (
                    <div key={k} className="field">
                      <label>{colLabel(k)}</label>
                      {k === "status" && <div className={`badge ${statusClass}`}>{c.status}</div>}
                      {k === "channels" && (
                        <div className="channel-labels">
                          {c.channels.map((ch) => (
                            <span key={ch} className="badge inactive">
                              {ch}
                            </span>
                          ))}
                        </div>
                      )}
                      {k === "mobile" && <span>{c.mobile || "—"}</span>}
                      {k === "whatsapp" && <span>{c.whatsapp || "—"}</span>}
                      {k === "country" && (
                        <span className="country">
                          <span style={{ marginRight: 6 }}>{countryFlag(c.country)}</span>
                          {c.country}
                        </span>
                      )}
                      {k === "created" && <span>{formatDateTime(c.createdAt)}</span>}
                    </div>
                  )
              )}

              <div className="actions">
                <button
                  title="View"
                  onClick={() => {
                    const p = new URLSearchParams(location.search);
                    p.set("contactId", c.id);
                    navigate({ pathname: "/", search: p.toString() });
                  }}
                >
                  👁️
                </button>
                <Link to={`/contacts/${c.id}`}>
                  <button title="Details">🔎</button>
                </Link>
                <button title="Delete" onClick={() => confirm(`Delete ${c.firstName}?`) && alert("Deleted (wire API next)")}>
                  🗑️
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      <div className="pagination">
        <div className="page-size">
          <small>Show</small>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
          >
            {[10, 25, 50].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <small>entries</small>
        </div>
        <div className="pagination-controls">
          <small>{`Showing ${total === 0 ? 0 : start + 1} to ${end} of ${total} records`}</small>
          <button disabled={page === 1} onClick={() => setPage(1)}>
            &laquo;
          </button>
          {Array.from({ length: totalPages }).map((_, i) => (
            <button key={i} className={page === i + 1 ? "active" : ""} onClick={() => setPage(i + 1)}>
              {i + 1}
            </button>
          ))}
          <button disabled={page === totalPages} onClick={() => setPage(totalPages)}>
            &raquo;
          </button>
        </div>
      </div>

      <ContactDrawer contactId={selectedId} onClose={onCloseDrawer} />
    </div>
  );
}

function formatDateTime(iso: string) {
  const d = new Date(iso);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const yy = String(d.getFullYear()).slice(-2);
  let h = d.getHours();
  const am = h < 12 ? "AM" : "PM";
  h = h % 12 || 12;
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${mm}/${dd}/${yy} ${h}:${min}${am}`;
}

// default export for router use
export default ContactsListPageV2;
