export type Status = "Active" | "Inactive" | "Pending";
export type Channel = "Email" | "SMS" | "WhatsApp";
export type Source = "Admin Add" | "Landing Page";
export type Contact = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: Status;
  channels: Channel[];
  mobile: string;
  whatsapp: string;
  country: string;
  createdAt: string; // ISO
  domain: string;
  source: Source;
  tags?: string[];
};