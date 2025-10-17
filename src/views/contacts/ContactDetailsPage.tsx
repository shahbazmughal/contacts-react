import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CONTACTS } from "./mockData";
import type { Contact } from "./types";
import "./view2.css";

type Props =
  | { mode: "page"; contact?: never }
  | { mode: "drawer"; contact: Contact };

type TabKey = "info" | "metrics" | "activity" | "tags";

declare global {
  interface Window {
    am4core?: any;
    am4maps?: any;
    am4themes_animated?: any;
    am4geodata_worldLow?: any;
  }
}

export function ContactDetailsPage(props: Props) {
  const params = useParams();
  const isPage = props.mode === "page";
  const contact: Contact | undefined =
    props.mode === "drawer" ? props.contact : CONTACTS.find((c) => c.id === params.id);

  const [active, setActive] = useState<TabKey>("info");
  const infoRef = useRef<HTMLDivElement>(null);
  const metricsRef = useRef<HTMLDivElement>(null);
  const activityRef = useRef<HTMLDivElement>(null);
  const tagsRef = useRef<HTMLDivElement>(null);
  const chartDivRef = useRef<HTMLDivElement>(null);

  const initials = useMemo(() => {
    if (!contact) return "";
    return `${contact.firstName?.[0] ?? ""}${contact.lastName?.[0] ?? ""}`.toUpperCase();
  }, [contact]);

  useEffect(() => {
    if (!chartDivRef.current || active !== "metrics") return;

    let disposed = false;

    const scripts = [
      "https://cdn.amcharts.com/lib/4/core.js",
      "https://cdn.amcharts.com/lib/4/maps.js",
      "https://cdn.amcharts.com/lib/4/themes/animated.js",
      "https://cdn.amcharts.com/lib/4/geodata/worldLow.js",
    ];

    const loadScript = (src: string) =>
      new Promise<void>((resolve, reject) => {
        const s = document.createElement("script");
        s.src = src;
        s.async = true;
        s.onload = () => resolve();
        s.onerror = () => reject(new Error(`Failed to load ${src}`));
        document.body.appendChild(s);
      });

    (async () => {
      try {
        for (const src of scripts) {
          const exists = Array.from(document.scripts).some((el) => el.src.includes(src));
          if (!exists) await loadScript(src);
        }
        if (disposed) return;

        const { am4core, am4maps, am4themes_animated, am4geodata_worldLow } = window;
        if (!am4core || !am4maps || !am4themes_animated || !am4geodata_worldLow) return;
        am4core.useTheme(am4themes_animated);
        const chart = am4core.create(chartDivRef.current!, am4maps.MapChart);
        chart.geodata = am4geodata_worldLow;
        chart.projection = new am4maps.projections.Miller();

        const polygonSeries = chart.series.push(new am4maps.MapPolygonSeries());
        polygonSeries.useGeodata = true;
        polygonSeries.exclude = ["AQ"];

        const polygonTemplate = polygonSeries.mapPolygons.template;
        polygonTemplate.tooltipText = "{name}: {value.value.formatNumber('#.0')} visits";
        polygonTemplate.strokeOpacity = 0.8;

        polygonSeries.heatRules.push({
          property: "fill",
          target: polygonSeries.mapPolygons.template,
          min: am4core.color("#f0f4ff"),
          max: am4core.color("#3b82f6"),
        });

        polygonSeries.data = [
          { id: "US", value: 1500 },
          { id: "CA", value: 500 },
          { id: "DE", value: 120 },
          { id: "GB", value: 80 },
          { id: "IN", value: 300 },
          { id: "BR", value: 100 },
        ];

        chart.zoomControl = new am4maps.ZoomControl();

        return () => {
          disposed = true;
          if (chart) chart.dispose();
        };
      } catch {
        // non-critical
      }
    })();

    return () => {
      disposed = true;
    };
  }, [active]);

  useEffect(() => {
    const target =
      active === "info" ? infoRef.current :
      active === "metrics" ? metricsRef.current :
      active === "activity" ? activityRef.current :
      tagsRef.current;
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [active]);

  if (!contact) {
    return <div className="text-sm text-slate-600">Contact not found.</div>;
  }

  const statusClass = `status-${contact.status}`;

  return (
    <div className="container">
      {isPage && (
        <Link to="/" className="back-link">
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
            <path
              fill="#2563eb"
              d="M15.7 5.7a1 1 0 0 1 0 1.4L10.4 12l5.3 4.9a1 1 0 0 1-1.4 1.4l-6-5.6a1 1 0 0 1 0-1.4l6-5.6a1 1 0 0 1 1.4 0Z"
            />
          </svg>
          Back to Contacts List
        </Link>
      )}

      <div className="profile-layout">
        {/* LEFT PANEL */}
        <aside className="left-panel">
          <div className="contact-header">
            <div className="avatar-lg" id="avatarText">{initials}</div>
            <div className="contact-name">
              {contact.firstName} {contact.lastName}
            </div>
            <div className="contact-email">{contact.email ?? "N/A"}</div>
            <div className="actions-row">
              <button className="btn btn-primary" onClick={() => { /* hook up edit */ }}>
                <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
                Edit
              </button>
              <button className="btn btn-secondary" onClick={() => { /* hook up delete */ }}>
                <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 6 6 18M6 6l12 12"></path>
                </svg>
                Delete
              </button>
            </div>
          </div>

          <div className="contact-metadata">
            <div className="metadata-item">
              <span className="metadata-label">Status</span>
              <span className={`metadata-value status-badge ${statusClass}`}>{contact.status}</span>
            </div>
            <div className="metadata-item">
              <span className="metadata-label">Date Added</span>
              <span className="metadata-value">{contact.createdAt ?? "N/A"}</span>
            </div>
            <div className="metadata-item">
              <span className="metadata-label">Domain</span>
              <span className="metadata-value">{contact.email?.split("@")[1] ?? "N/A"}</span>
            </div>
            <div className="metadata-item">
              <span className="metadata-label">Source</span>
              <span className="metadata-value">Landing Page</span>
            </div>
            <div className="metadata-item">
              <span className="metadata-label">Channels</span>
              <div className="metadata-value">
                <span className="channel-badge">Email</span>
                <span className="channel-badge">SMS</span>
              </div>
            </div>
          </div>
        </aside>

        {/* RIGHT PANEL */}
        <section className="right-panel">
          <div className="tab-navigation" id="tabNav">
            <button className={`tab-button ${active === "info" ? "active" : ""}`} onClick={() => setActive("info")} data-tab="info">Contact Info</button>
            <button className={`tab-button ${active === "metrics" ? "active" : ""}`} onClick={() => setActive("metrics")} data-tab="metrics">Metrics & Geo</button>
            <button className={`tab-button ${active === "activity" ? "active" : ""}`} onClick={() => setActive("activity")} data-tab="activity">Activity Log</button>
            <button className={`tab-button ${active === "tags" ? "active" : ""}`} onClick={() => setActive("tags")} data-tab="tags">Tags & Segments</button>
          </div>

          <div className="tab-container">
            {/* INFO */}
            <div id="tab-info" ref={infoRef} className={`tab-content ${active === "info" ? "active-content" : ""}`}>
              <div className="card">
                <div className="card-title">Personal Details</div>
                <div className="detail-grid">
                  <Detail label="First Name" value={contact.firstName} />
                  <Detail label="Last Name" value={contact.lastName} />
                  <Detail label="Mobile Number" value={contact.phone ?? "N/A"} />
                  <Detail label="WhatsApp Number" value={contact.whatsapp ?? "N/A"} />
                  <Detail label="Country" value={contact.country ?? "N/A"} />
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

            {/* METRICS */}
            <div id="tab-metrics" ref={metricsRef} className={`tab-content ${active === "metrics" ? "active-content" : ""}`}>
              <div className="card">
                <div className="card-title">Engagement Metrics (Last 30 Days)</div>
                <div className="metrics-grid">
                  <Metric label="Emails Sent" value="120" change="+15%" tone="positive" />
                  <Metric label="Open Rate" value="45.2%" change="+5.1%" tone="positive" />
                  <Metric label="Click Rate" value="8.9%" change="-2.2%" tone="negative" />
                  <Metric label="Hard Bounces" value="0" change="N/A" tone="neutral" />
                </div>
              </div>

              <div className="card">
                <div className="card-title">Geographic Activity Map (Last Year)</div>
                <div id="chartdiv" ref={chartDivRef} />
              </div>
            </div>

            {/* ACTIVITY */}
            <div id="tab-activity" ref={activityRef} className={`tab-content ${active === "activity" ? "active-content" : ""}`}>
              <div className="card">
                <div className="card-title">Timeline History</div>
                <ul className="activity-log">
                  <Log time="10/16/25 10:20AM" action={<span>Opened email: <strong>"Your October Newsletter"</strong></span>} />
                  <Log time="10/16/25 09:15AM" action={<span>Sent SMS: "Check out our new feature!"</span>} />
                  <Log time="10/15/25 04:30PM" action={<span className="log-action error">Bounced from email: "Important Security Update"</span>} raw />
                  <Log time="10/10/25 11:45AM" action={<span>Clicked link: <strong>"Pricing page link"</strong></span>} />
                  <Log time="10/01/25 08:00AM" action={<span>Subscribed via <strong>Landing Page: Q4 Promotion</strong></span>} />
                </ul>
              </div>
            </div>

            {/* TAGS */}
            <div id="tab-tags" ref={tagsRef} className={`tab-content ${active === "tags" ? "active-content" : ""}`}>
              <div className="card">
                <div className="card-title">
                  Tags
                  <button className="btn btn-secondary" style={{ fontSize: "0.9rem", padding: "6px 12px" }}>
                    Manage Tags
                  </button>
                </div>
                <div className="tags-container">
                  <span className="channel-badge" style={{ background: "#dbeafe", color: "#1e40af" }}>High Value</span>
                  <span className="channel-badge" style={{ background: "#fae8ff", color: "#9333ea" }}>NPS Promoter</span>
                  <span className="channel-badge" style={{ background: "#fefce8", color: "#a16207" }}>A/B Test Group B</span>
                  <span className="channel-badge">Email Verified</span>
                  <span className="channel-badge">US Contact</span>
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
          </div>
        </section>
      </div>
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
      <div className={`metric-change ${tone}`}>{change}</div>
    </div>
  );
}

function Log({ time, action, raw = false }: { time: string; action: React.ReactNode; raw?: boolean }) {
  return (
    <li className="log-item">
      <div className="log-time">{time}</div>
      <div className={`log-action${raw ? "" : ""}`}>{action}</div>
    </li>
  );
}

