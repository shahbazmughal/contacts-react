// FILE: src/views/contacts/ContactDetailsPageV2.tsx
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { Contact } from "./types";
import { CONTACTS } from "./mockData";
import { getTags as loadTags, setTags as persistTags } from "./tagStore";
import "./view2.css";

type TabKey = "info" | "metrics_geo" | "activity" | "tags_segments";
type Props = { mode: "page"; contact?: never } | { mode: "drawer"; contact: Contact };

// amCharts globals (loaded via CDN on demand)
declare global {
  interface Window {
    am4core?: any;
    am4maps?: any;
    am4themes_animated?: any;
    am4geodata_worldLow?: any;
  }
}

export function ContactDetailsPageV2(props: Props) {
  const isPage = props.mode === "page";
  const params = useParams();
  const contact: Contact | undefined =
    props.mode === "drawer" ? props.contact : CONTACTS.find((c) => c.id === params.id);

  const [active, setActive] = useState<TabKey>("info");
  const refs = {
    info: useRef<HTMLDivElement>(null),
    metrics_geo: useRef<HTMLDivElement>(null),
    activity: useRef<HTMLDivElement>(null),
    tags_segments: useRef<HTMLDivElement>(null),
  };

  // Tags (persist per-contact)
  const [tags, setTagsState] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  const [tagsModalOpen, setTagsModalOpen] = useState(false);
  useEffect(() => {
    if (!contact) return;
    setTagsState(loadTags(contact.id, contact.tags ?? []));
  }, [contact?.id]);
  const updateTags = (next: string[]) => {
    if (!contact) return;
    const clean = Array.from(new Set(next.map((t) => t.trim()).filter(Boolean))).slice(0, 50);
    persistTags(contact.id, clean);
    setTagsState(clean);
  };

  // Map
  const chartDivRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (active !== "metrics_geo" || !chartDivRef.current) return;
    let disposed = false;

    const load = (src: string) =>
      new Promise<void>((res, rej) => {
        if ([...document.scripts].some((s) => s.src.includes(src))) return res();
        const el = document.createElement("script");
        el.src = src; el.async = true; el.onload = () => res(); el.onerror = () => rej(new Error(src));
        document.body.appendChild(el);
      });

    (async () => {
      try {
        await load("https://cdn.amcharts.com/lib/4/core.js");
        await load("https://cdn.amcharts.com/lib/4/maps.js");
        await load("https://cdn.amcharts.com/lib/4/themes/animated.js");
        await load("https://cdn.amcharts.com/lib/4/geodata/worldLow.js");
        if (disposed) return;

        const { am4core, am4maps, am4themes_animated, am4geodata_worldLow } = window;
        am4core.useTheme(am4themes_animated);

        const chart = am4core.create(chartDivRef.current!, am4maps.MapChart);
        chart.geodata = am4geodata_worldLow;
        chart.projection = new am4maps.projections.Miller();

        const series = chart.series.push(new am4maps.MapPolygonSeries());
        series.useGeodata = true;
        series.exclude = ["AQ"];
        series.data = [
          { id: "US", value: 1500 },
          { id: "CA", value: 500 },
          { id: "DE", value: 120 },
          { id: "GB", value: 80 },
          { id: "IN", value: 300 },
          { id: "BR", value: 100 },
          { id: "FR", value: 90 },
        ];

        const tmpl = series.mapPolygons.template;
        tmpl.tooltipText = "{name}: {value}";
        series.heatRules.push({
          target: tmpl,
          property: "fill",
          min: am4core.color("#eef2ff"),
          max: am4core.color("#2563eb"),
        });

        chart.zoomControl = new am4maps.ZoomControl();

        // cleanup when tab changes/unmount
        const cleanup = () => { try { chart.dispose(); } catch {} };
        (chartDivRef.current as any).__dispose = cleanup;
      } catch {
        // non-critical
      }
    })();

    return () => {
      disposed = true;
      const d = (chartDivRef.current as any)?.__dispose;
      if (typeof d === "function") d();
    };
  }, [active]);

  // Smooth-scroll to active section
  useEffect(() => {
    const el =
      active === "info"
        ? refs.info.current
        : active === "metrics_geo"
        ? refs.metrics_geo.current
        : active === "activity"
        ? refs.activity.current
        : refs.tags_segments.current;
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [active]);

  if (!contact) return <div className="text-sm text-slate-600">Contact not found.</div>;

  const initials = useMemo(
    () => `${contact.firstName?.[0] ?? ""}${contact.lastName?.[0] ?? ""}`.toUpperCase(),
    [contact]
  );
  const statusClass = `status-${contact.status}`;

  return (
    <div className="container">
      {isPage && (
        <Link to="/" className="back-link">
          <svg width="16" height="16" viewBox="0 0 24 24"><path fill="#2563eb" d="M15.7 5.7a1 1 0 0 1 0 1.4L10.4 12l5.3 4.9a1 1 0 0 1-1.4 1.4l-6-5.6a1 1 0 0 1 0-1.4l6-5.6a1 1 0 0 1 1.4 0Z"/></svg>
          Back to Contacts List
        </Link>
      )}

      <div className="profile-layout">
        {/* LEFT PROFILE CARD */}
        <aside className="left-panel">
          <div className="contact-header">
            <div className="avatar-lg">{initials}</div>
            <div className="contact-name">{contact.firstName} {contact.lastName}</div>
            <div className="contact-email">{contact.email ?? "—"}</div>
            <div className="actions-row">
              <button className="btn btn-primary">Edit</button>
              <button className="btn btn-secondary">Delete</button>
            </div>
          </div>

          <div className="contact-metadata">
            <div className="metadata-item"><span className="metadata-label">Status</span><span className={`metadata-value status-badge ${statusClass}`}>{contact.status}</span></div>
            <div className="metadata-item"><span className="metadata-label">Date Added</span><span className="metadata-value">{contact.createdAt ?? "—"}</span></div>
            <div className="metadata-item"><span className="metadata-label">Domain</span><span className="metadata-value">{contact.email?.split("@")[1] ?? "—"}</span></div>
            <div className="metadata-item"><span className="metadata-label">Source</span><span className="metadata-value">{contact.source ?? "Landing Page"}</span></div>
            <div className="metadata-item"><span className="metadata-label">Country</span><span className="metadata-value">{contact.country ?? "—"}</span></div>
            <div className="metadata-item">
              <span className="metadata-label">Channels</span>
              <div className="metadata-value">
                <span className="channel-badge">Email</span>
                <span className="channel-badge">SMS</span>
                <span className="channel-badge">WhatsApp</span>
              </div>
            </div>
          </div>
        </aside>

        {/* RIGHT CONTENT */}
        <section className="right-panel">
          <div className="tab-navigation">
            <button className={`tab-button ${active === "info" ? "active" : ""}`} onClick={() => setActive("info")}>Contact Info</button>
            <button className={`tab-button ${active === "metrics_geo" ? "active" : ""}`} onClick={() => setActive("metrics_geo")}>Metrics & Geo</button>
            <button className={`tab-button ${active === "activity" ? "active" : ""}`} onClick={() => setActive("activity")}>Activity Log</button>
            <button className={`tab-button ${active === "tags_segments" ? "active" : ""}`} onClick={() => setActive("tags_segments")}>Tags & Segments</button>
          </div>

          {/* Contact Info */}
          <div ref={refs.info} className={`tab-content ${active === "info" ? "active-content" : ""}`}>
            <div className="card">
              <div className="card-title">Personal Details</div>
              <div className="detail-grid">
                <Detail label="First Name" value={contact.firstName} />
                <Detail label="Last Name" value={contact.lastName} />
                <Detail label="Mobile Number" value={contact.phone ?? "—"} />
                <Detail label="WhatsApp Number" value={contact.whatsapp ?? "+1 1010101010"} />
                <Detail label="Country" value={contact.country ?? "—"} />
                <Detail label="Timezone" value={"EST (UTC-5)"} />
                <Detail label="Gender" value={"Female"} />
                <Detail label="Birthdate" value={"05/20/1990"} />
              </div>
            </div>

            <div className="card">
              <div className="card-title">Custom Fields</div>
              <div className="detail-grid">
                <Detail label="Preferred Product" value="Marketing Pro" />
                <Detail label="Account Tier" value="Premium" />
                <Detail label="Last Survey Score" value="8/10" />
              </div>
            </div>
          </div>

          {/* Metrics & Geo */}
          <div ref={refs.metrics_geo} className={`tab-content ${active === "metrics_geo" ? "active-content" : ""}`}>
            <div className="card">
              <div className="card-title">Engagement Metrics (Last 30 Days)</div>
              <div className="metrics-grid">
                <Metric label="Emails Sent" value="120" change="+15%" tone="positive" />
                <Metric label="Open Rate" value="45.2%" change="+5.1%" tone="positive" />
                <Metric label="Click Rate" value="8.9%" change="-2.2%" tone="negative" />
                <Metric label="Hard Bounces" value="0" change="—" tone="neutral" />
              </div>
            </div>

            <div className="card">
              <div className="card-title">Geographic Activity Map (Last Year)</div>
              <div id="chartdiv" ref={chartDivRef} style={{ width: "100%", height: 420, background: "#f7f9fc", borderRadius: 12 }} />
            </div>
          </div>

          {/* Activity */}
          <div ref={refs.activity} className={`tab-content ${active === "activity" ? "active-content" : ""}`}>
            <div className="card">
              <div className="card-title">Timeline History</div>
              <ul className="activity-log">
                <Log time="10/16/25 10:20AM" text='Opened email: "Your October Newsletter"' />
                <Log time="10/16/25 09:15AM" text='Sent SMS: "Check out our new feature!"' />
                <Log time="10/15/25 04:30PM" text='Bounced from email: "Important Security Update"' tone="error" />
                <Log time="10/10/25 11:45AM" text='Clicked link: "Pricing page link"' />
                <Log time="10/01/25 08:00AM" text='Subscribed via "Landing Page: Q4 Promotion"' />
              </ul>
            </div>
          </div>

          {/* Tags & Segments */}
          <div ref={refs.tags_segments} className={`tab-content ${active === "tags_segments" ? "active-content" : ""}`}>
            <div className="card">
              <div className="card-title">
                Tags
                <button className="btn btn-secondary" style={{ fontSize: "0.9rem", padding: "6px 12px" }} onClick={() => setTagsModalOpen(true)}>
                  Manage Tags
                </button>
              </div>
              <div className="tags-container" style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                {tags.length ? (
                  tags.map((t) => (
                    <span key={t} className="channel-badge" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                      {t}
                      <button
                        aria-label={`Remove ${t}`}
                        onClick={() => updateTags(tags.filter((x) => x.toLowerCase() !== t.toLowerCase()))}
                        style={{ border: "none", background: "transparent", color: "#6b7280", cursor: "pointer" }}
                      >
                        ×
                      </button>
                    </span>
                  ))
                ) : (
                  <span className="text-slate-500">No tags</span>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const v = newTag.trim();
                    if (!v) return;
                    if (tags.some((t) => t.toLowerCase() === v.toLowerCase())) { setNewTag(""); return; }
                    updateTags([...tags, v]);
                    setNewTag("");
                  }}
                  style={{ display: "flex", gap: 8 }}
                >
                  <input
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="Add a tag"
                    maxLength={30}
                    className="border rounded-md px-3 py-2 text-sm"
                  />
                  <button className="btn btn-primary" type="submit" style={{ padding: "6px 12px" }}>Add</button>
                </form>
              </div>
            </div>

            <div className="card">
              <div className="card-title">Segments</div>
              <ul className="activity-log" style={{ listStyleType: "disc", paddingLeft: 20 }}>
                <li className="log-item" style={{ borderBottom: "none", padding: "10px 0" }}>Engaged Users (Last 30 days)</li>
                <li className="log-item" style={{ borderBottom: "none", padding: "10px 0" }}>US Customers - Marketing Pro Tier</li>
              </ul>
            </div>
          </div>
        </section>
      </div>

      {/* Manage Tags modal */}
      {tagsModalOpen && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setTagsModalOpen(false)} />
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl border shadow-xl w-[min(520px,92vw)]">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <h3 className="font-semibold">Manage Tags</h3>
              <button className="rounded-full border w-8 h-8" onClick={() => setTagsModalOpen(false)}>✕</button>
            </div>
            <div className="p-4 space-y-4">
              {tags.length ? (
                <ul className="space-y-2">
                  {tags.map((t) => (
                    <li key={t} className="flex items-center justify-between">
                      <span className="px-2 py-1 rounded-full bg-indigo-50 text-indigo-700 text-sm">{t}</span>
                      <button className="text-red-600 text-sm" onClick={() => updateTags(tags.filter((x) => x !== t))}>Remove</button>
                    </li>
                  ))}
                </ul>
              ) : <div className="text-slate-500 text-sm">No tags yet</div>}

              <div className="flex gap-2">
                <input
                  className="border rounded-md px-3 py-2 text-sm flex-1"
                  placeholder="New tag (Enter)"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const v = newTag.trim();
                      if (!v || tags.some((t) => t.toLowerCase() === v.toLowerCase())) return;
                      updateTags([...tags, v]); setNewTag("");
                    }
                  }}
                />
                <button className="btn btn-primary" onClick={() => {
                  const v = newTag.trim();
                  if (!v || tags.some((t) => t.toLowerCase() === v.toLowerCase())) return;
                  updateTags([...tags, v]); setNewTag("");
                }}>Add</button>
              </div>
            </div>
            <div className="flex items-center justify-between px-4 py-3 border-t">
              <button className="btn btn-secondary" onClick={() => updateTags([])}>Clear all</button>
              <button className="btn btn-primary" onClick={() => setTagsModalOpen(false)}>Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="detail-item">
      <div className="detail-label">{label}</div>
      <div className="detail-value">{value}</div>
    </div>
  );
}

function Metric({ label, value, change, tone }: { label: string; value: string; change: string; tone: "positive" | "negative" | "neutral" }) {
  return (
    <div className={`metric-box ${tone !== "positive" ? "secondary" : ""}`}>
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}</div>
      <div className={`metric-change ${tone}`}>{tone === "neutral" ? "—" : (tone === "positive" ? "↑ " : "↓ ") }{tone === "neutral" ? "" : change.replace(/[↑↓]\s?/, "")}</div>
    </div>
  );
}

function Log({ time, text, tone }: { time: string; text: string; tone?: "error" | "normal" }) {
  return (
    <li className="log-item">
      <div className="log-time">{time}</div>
      <div className={`log-action ${tone === "error" ? "error" : ""}`}>{text}</div>
    </li>
  );
}

// default export for router use
export default ContactDetailsPageV2;
