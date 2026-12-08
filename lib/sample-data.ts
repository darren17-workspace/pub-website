import type { PubEvent, Product } from "./types";

export const sampleEvents: PubEvent[] = [
  {
    id: "mzansi-lifestyle",
    title: "Mzansi Lifestyle (3rd Annual Event)",
    date: "2026-12-05",
    time: "2PM to 2AM",
    location: "Palm Ridge Ext 10, Open Space",
    description:
      "Tickets sold at the venue, Computickets and walk'ins at the pub prior the event",
    image: "/events/mzansi-lifestyle.jpg",
    entryFee: "150",
  },
];

const img = "/products/black-label.png";

// Real brand names, placeholder sizes and prices
export const sampleProducts: Product[] = [
  { id: "johnnie-walker-red", name: "Johnnie Walker Red Label", category: "whisky", size: "750ml", price: 22999, special: "Save R20", image: img, inStock: true },
  { id: "jameson", name: "Jameson Irish Whiskey", category: "whisky", size: "750ml", price: 29999, image: img, inStock: true },
  { id: "smirnoff", name: "Smirnoff Vodka", category: "vodka", size: "750ml", price: 17999, image: img, inStock: true },
  { id: "absolut", name: "Absolut Vodka", category: "vodka", size: "750ml", price: 26999, special: "Special", image: img, inStock: true },
  { id: "richelieu", name: "Richelieu Brandy", category: "brandy", size: "750ml", price: 15999, image: img, inStock: false },
  { id: "klipdrift", name: "Klipdrift Premium Brandy", category: "brandy", size: "750ml", price: 18999, image: img, inStock: true },
  { id: "gordons", name: "Gordon's London Dry Gin", category: "gin", size: "750ml", price: 21999, image: img, inStock: true },
  { id: "bombay-sapphire", name: "Bombay Sapphire Gin", category: "gin", size: "750ml", price: 32999, image: img, inStock: true },
  { id: "castle-lager", name: "Castle Lager", category: "beer", size: "6 x 340ml", price: 10999, image: img, inStock: true },
  { id: "heineken", name: "Heineken", category: "beer", size: "6 x 330ml", price: 12999, special: "2 for R250", image: img, inStock: true },
  { id: "savanna-dry", name: "Savanna Dry Cider", category: "cider", size: "6 x 330ml", price: 11499, image: img, inStock: true },
  { id: "four-cousins", name: "Four Cousins Sweet Red", category: "wine", size: "750ml", price: 6499, image: img, inStock: true },
];