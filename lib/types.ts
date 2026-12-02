export type Product = {
  id: string;
  name: string;
  category: string; // matches a Category slug
  size: string;
  price: number; // required
  special?: string; // optional
  image: string;
  inStock: boolean;
};

export type PubEvent = {
  id: string;
  title: string;
  date: string; // ISO format, e.g. "2026-12-20"
  time?: string; // optional, e.g. "2PM to 2AM"
  location?: string; // optional, e.g. "Palm Ridge Ext 10, Open Space"
  description: string;
  image: string;
  entryFee?: string; // optional text, e.g. "R150"
};

export type Category = {
  slug: string;
  name: string;
};