// lib/accountSamples.ts
// TEMPORARY DEMO DATA. Delete this file when Supabase is connected.

export type OrderStatus =
  | "new"
  | "confirmed"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type OrderItem = { name: string; qty: number; unitPriceCents: number };

export type SampleOrder = {
  id: string;
  ref: string;
  placedAt: string; // ISO date and time
  status: OrderStatus;
  address: string;
  items: OrderItem[];
};

export const sampleProfile = {
  firstName: "Thabo",
  surname: "Nkosi",
  email: "thabo@example.com",
  phone: "0712345678",
  dob: "1990-01-01",
};

export const sampleAddresses = [
  {
    id: "a1",
    label: "Home",
    address: "12345 Example Street, Palmridge Ext 10, Katlehong",
  },
];

export const sampleOrders: SampleOrder[] = [
  {
    id: "o3",
    ref: "PUB-1003",
    placedAt: "2026-12-06T19:40:00+02:00",
    status: "out_for_delivery",
    address: "12345 Example Street, Palmridge Ext 10, Katlehong",
    items: [
      { name: "Sample Lager 6 x 340ml", qty: 2, unitPriceCents: 11900 },
      { name: "Sample Cider 4 x 440ml", qty: 1, unitPriceCents: 9500 },
    ],
  },
  {
    id: "o2",
    ref: "PUB-1002",
    placedAt: "2026-11-29T21:15:00+02:00",
    status: "delivered",
    address: "12345 Example Street, Palmridge Ext 10, Katlehong",
    items: [{ name: "Sample Brandy 750ml", qty: 1, unitPriceCents: 21900 }],
  },
  {
    id: "o1",
    ref: "PUB-1001",
    placedAt: "2026-11-15T18:05:00+02:00",
    status: "cancelled",
    address: "12345 Example Street, Palmridge Ext 10, Katlehong",
    items: [{ name: "Sample Whisky 750ml", qty: 1, unitPriceCents: 29900 }],
  },
];