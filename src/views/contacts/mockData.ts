import type { Contact, Status, Channel, Source } from "./types";

const NAMES = [
  "Alice Brown","Bob Carter","Clara Davis","David Evans","Eva Foster","Frank Green",
  "Grace Hill","Harry Irwin","Ivy Jones","Jack King","Kara Lane","Liam Moore",
  "Mia Nolan","Noah Ortiz","Olivia Park","Pablo Quinn","Quincy Reed","Rosa Stone",
  "Sam Turner","Tina Underwood","Uma Valdez","Vera White","Will Xu","Yara Young","Zane Zhao","Abel Cruz",
];

const COUNTRIES = ["USA","Canada","UK","Germany","India","Italy","Brazil","Spain","Pakistan","France"];
const DOMAINS = ["domain1.com","domain2.com","example.com","sample.co","demo.dev"];
const STATUS: Status[] = ["Active","Inactive","Pending"];
const SOURCES: Source[] = ["Admin Add","Landing Page"];
const CHANS: Channel[][] = [
  ["Email","SMS"],["SMS"],["WhatsApp"],["Email"],["Email","WhatsApp"],["SMS","WhatsApp"],
  ["Email"],["WhatsApp"],["Email","SMS"],["WhatsApp"],
];

const now = new Date();
function minusMinutes(d: Date, mins: number) { return new Date(d.getTime() - mins*60000); }

export const CONTACTS: Contact[] = Array.from({ length: 26 }).map((_, i) => {
  const [firstName, lastName] = NAMES[i].split(" ");
  const status = STATUS[i % STATUS.length];
  const channels = CHANS[i % CHANS.length];
  const country = COUNTRIES[i % COUNTRIES.length];
  const email = `${firstName.toLowerCase()}@example.com`;
  const domain = email.split("@")[1];
  const createdAt = minusMinutes(now, (i+1) * (8 + (i % 7))).toISOString();
  return {
    id: String(i + 1),
    firstName, lastName, email, status,
    channels, country, domain,
    mobile: `+1 10${(10101010 + i).toString()}`,
    whatsapp: `+1 10${(10101010 + i).toString()}`,
    createdAt,
    source: SOURCES[i % SOURCES.length],
    tags: i % 3 === 0 ? ["vip"] : [],
  };
});