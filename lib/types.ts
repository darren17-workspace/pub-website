export type Product = {
  id: string;
  name: string;
  category: string; // matches a Category slug
  size: string;
  price: number; // in cents, e.g. 22999 = R229.99
  wasPrice?: number; // full price in cents, only while discounted
  special?: string; // the "Save R..." tag, only while discounted
  image: string;
  inStock: boolean;
  brand: string;
};

export type PubEvent = {
  id: string;
  title: string;
  date: string; // ISO format, e.g. "2026-12-20"
  time?: string; // optional, e.g. "2PM to 2AM"
  location?: string; // optional, e.g. "Palm Ridge Ext 10, Open Space"
  description: string;
  image: string;
  entryFee?: string; // optional text, e.g. "R150" or "Free"
  ticketUrl?: string; // optional https link
  ended?: boolean; // true once the end time has passed
};

export type Category = {
  slug: string;
  name: string;
};