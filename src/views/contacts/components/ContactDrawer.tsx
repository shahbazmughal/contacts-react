// FILE: src/views/contacts/components/ContactDrawer.tsx
// WHY: Polished right-side drawer + integrated Tags management.
import { Fragment, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { CONTACTS } from "../mockData";
import type { Contact } from "../types";
import "./drawer.css";
import { getTags, setTags, clearTags } from "../tagStore";

type DrawerProps = { contactId: string | null; onClose: () => void };

export function ContactDrawer({ contactId, onClose }: DrawerProps) {
  const contact = useMemo<Contact | null>(
    () => CONTACTS.find((c) => c.id === (contactId ?? "")) ?? null,
    [contactId]
  );
  const [newTag, setNewTag] = useState("");
  const [manageOpen, setManageOpen] = useState(false);

  if (!contactId || !contact) return null;

  // tags state persisted by id
  const [tags, setTagsState] = useState<string[]>(() => getTags(contact.id, contact.tags ?? []));
  const sync = (next: string[]) => { setTags(contact.id, next); setTagsState(next); };

  const statusClass =
    contact.status === "Active" ? "chip success" :
    contact.status === "Pending" ? "chip warning" : "chip muted";

  return createPortal(
    <Fragment>
      <div className="cd-overlay" onClick={onClose} />
      <aside className="cd-panel" role="dialog" aria-modal="true" aria-label="Contact details">
        {/* Header */}
        <div className="cd-header">
          <button className="cd-icon-btn" onClick={onClose} aria-label="Close">×</button>
        </div>

        {/* Body */}
        <div className="cd-body">
          {/* Profile card */}
          <section className="cd-card">
            <div className="cd-profile">
              <div className="cd-avatar">{`${contact.firstName[0]}${contact.lastName[0]}`.toUpperCase()}</div>
              <div className="cd-name">{contact.firstName} {contact.lastName}</div>
              <div className="cd-email">{contact.email ?? "N/A"}</div>
              <div className="cd-actions">
                <button className="cd-btn primary">Edit</button>
                <button className="cd-btn ghost">Delete</button>
              </div>
            </div>

            <div className="cd-meta">
              <div className="cd-row">
                <span className="cd-label">Status</span>
                <span className={statusClass}>{contact.status}</span>
              </div>
              <div className="cd-row">
                <span className="cd-label">Date Added</span>
                <span className="cd-value">{contact.createdAt ?? "N/A"}</span>
              </div>
              <div className="cd-row">
                <span className="cd-label">Domain</span>
                <span className="cd-value">{contact.email?.split("@")[1] ?? "N/A"}</span>
              </div>
              <div className="cd-row">
                <span className="cd-label">Country</span>
                <span className="cd-value">{contact.country ?? "N/A"}</span>
              </div>
              <div className="cd-row">
                <span className="cd-label">Channels</span>
                <span className="cd-chips">
                  {["Email","SMS","WhatsApp"].map(ch => (
                    <span key={ch} className="chip muted">{ch}</span>
                  ))}
                </span>
              </div>
            </div>
          </section>

          {/* Engagement snapshot (compact) */}
          <section className="cd-kpis">
            {[
              { label: "Emails Sent", value: "120", delta: "+15%" },
              { label: "Open Rate", value: "45.2%", delta: "+5.1%" },
              { label: "Clicks", value: "8.9%", delta: "-2.2%" },
            ].map(k => (
              <div key={k.label} className="cd-kpi">
                <div className="cd-kpi-value">{k.value}</div>
                <div className="cd-kpi-label">{k.label}</div>
                <div className={`cd-kpi-delta ${k.delta.startsWith("+") ? "up" : k.delta.startsWith("-") ? "down" : ""}`}>{k.delta}</div>
              </div>
            ))}
          </section>

          {/* Contact info */}
          <section className="cd-card">
            <div className="cd-card-title">Contact Information</div>
            <div className="cd-grid">
              <Field label="Email Address" value={contact.email ?? "N/A"} />
              <Field label="First Name" value={contact.firstName} />
              <Field label="Last Name" value={contact.lastName} />
              <Field label="Phone Number" value={contact.phone ?? "N/A"} />
              <Field label="WhatsApp Number" value={contact.whatsapp ?? "N/A"} />
              <Field label="Country" value={contact.country ?? "N/A"} />
            </div>
          </section>

          {/* Tags management */}
          <section className="cd-card">
            <div className="cd-card-title">
              <span>Tags</span>
              <button className="cd-link" onClick={() => setManageOpen(true)}>Manage Tags</button>
            </div>

            <div className="cd-tags">
              {tags.length ? tags.map(t => (
                <span key={t} className="chip tag">
                  {t}
                  <button aria-label={`Remove ${t}`} onClick={() => sync(tags.filter(x => x.toLowerCase() !== t.toLowerCase()))}>×</button>
                </span>
              )) : <span className="cd-empty">No tags</span>}

              <form className="cd-tag-form" onSubmit={(e) => {
                e.preventDefault();
                const v = newTag.trim();
                if (!v) return;
                if (tags.some(t => t.toLowerCase() === v.toLowerCase())) { setNewTag(""); return; }
                const next = [...tags, v].slice(0, 50);
                sync(next);
                setNewTag("");
              }}>
                <input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="Add a tag"
                  maxLength={30}
                />
                <button className="cd-btn primary" type="submit">Add</button>
              </form>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="cd-footer">
          <button className="cd-btn primary wide" onClick={() => window.location.assign(`/contacts/${contact.id}`)}>
            View Details
          </button>
        </div>

        {/* Manage Tags modal */}
        {manageOpen && (
          <div className="cd-modal" role="dialog" aria-modal="true" aria-label="Manage Tags">
            <div className="cd-modal-card">
              <div className="cd-modal-head">
                <h3>Manage Tags</h3>
                <button className="cd-icon-btn" onClick={() => setManageOpen(false)}>×</button>
              </div>
              <div className="cd-modal-body">
                {tags.length ? (
                  <ul className="cd-tag-list">
                    {tags.map(t => (
                      <li key={t}>
                        <span className="chip tag">{t}</span>
                        <button className="cd-link danger" onClick={() => sync(tags.filter(x => x !== t))}>Remove</button>
                      </li>
                    ))}
                  </ul>
                ) : <div className="cd-empty">No tags yet</div>}
                <div className="cd-modal-form">
                  <input
                    placeholder="New tag (Enter)"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        const v = newTag.trim();
                        if (!v) return;
                        if (!tags.some(t => t.toLowerCase() === v.toLowerCase())) sync([...tags, v]);
                        setNewTag("");
                      }
                    }}
                  />
                  <button className="cd-btn primary" onClick={() => {
                    const v = newTag.trim();
                    if (!v) return;
                    if (!tags.some(t => t.toLowerCase() === v.toLowerCase())) sync([...tags, v]);
                    setNewTag("");
                  }}>Add</button>
                </div>
              </div>
              <div className="cd-modal-foot">
                <button className="cd-btn ghost" onClick={() => { clearTags(contact.id); setTagsState([]); }}>Clear all</button>
                <button className="cd-btn primary" onClick={() => setManageOpen(false)}>Done</button>
              </div>
            </div>
            <div className="cd-modal-backdrop" onClick={() => setManageOpen(false)} />
          </div>
        )}
      </aside>
    </Fragment>,
    document.body
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="cd-field">
      <div className="cd-field-label">{label}</div>
      <div className="cd-field-value">{value}</div>
    </div>
  );
}

