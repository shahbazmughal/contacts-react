import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CONTACTS } from "./mockData";
import { ContactDrawer } from "./components/ContactDrawer";

export function ContactsListPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const selectedId = params.get("contactId");
  const onClose = () => navigate({ pathname: "/", search: "" });

  return (
    <div className="space-y-6">
      {/* ... your new top UI remains here ... */}

      <ul className="space-y-3">
        {CONTACTS.slice(0, 10).map((c) => (
          <li key={c.id} className="rounded-xl border bg-white p-4 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-slate-200 grid place-items-center font-semibold">
                {c.firstName[0]}
              </div>
              <div>
                <div className="font-medium">{c.firstName} {c.lastName}</div>
                <div className="text-xs text-slate-500">{c.email}</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-xs px-2 py-1 rounded-full border ${
                c.status === "Active" ? "bg-green-50 border-green-200 text-green-700" :
                c.status === "Pending" ? "bg-yellow-50 border-yellow-200 text-yellow-700" :
                "bg-slate-50 border-slate-200 text-slate-700"
              }`}>{c.status}</span>
              <button
                onClick={() => {
                  const p = new URLSearchParams(location.search);
                  p.set("contactId", c.id);
                  navigate({ pathname: "/", search: p.toString() });
                }}
                className="text-sm rounded-lg border px-3 py-1.5 hover:bg-slate-50"
              >
                View
              </button>
              <Link to={`/contacts/${c.id}`} className="text-sm rounded-lg border px-3 py-1.5 hover:bg-slate-50">
                Details
              </Link>
            </div>
          </li>
        ))}
      </ul>

      <ContactDrawer contactId={selectedId} onClose={onClose} />
    </div>
  );
}