import type { PubEvent, Product } from "./types";

export const sampleEvents: PubEvent[] = [
  {
    id: "mzansi-lifestyle",
    title: "Mzansi Lifestyle (3rd Annual Event)",
    date: "2026-12-05",
    time: "2PM to 2AM",
    location: "Palm Ridge Ext 10, Open Space",
    description:
      "Pastel colours theme. Tickets sold at the venue and Computicket.",
    image: "/events/mzansi-lifestyle.jpg",
    entryFee: "R150",
  },
];

// Photo path from the product id. Pass "jpg" or "webp" if a file isn't a png.
const photo = (id: string, ext: "png" | "jpg" | "webp" = "png") =>
  `/products/${id}.${ext}`;

// Real brand names, placeholder sizes and prices
export const sampleProducts: Product[] = [
  { id: "johnnie-walker-red", name: "Johnnie Walker Red Label", brand: "johnnie-walker", category: "whisky", size: "750ml", price: 229.99, special: "Save R20", image: photo("johnnie-walker-red"), inStock: true },
  { id: "jameson", name: "Jameson Irish Whiskey", brand: "jameson", category: "whisky", size: "750ml", price: 299.99, image: photo("jameson"), inStock: true },
  { id: "smirnoff", name: "Smirnoff Vodka", brand: "smirnoff", category: "vodka", size: "750ml", price: 179.99, image: photo("smirnoff"), inStock: true },
  { id: "absolut", name: "Absolut Vodka", brand: "absolut", category: "vodka", size: "750ml", price: 269.99, special: "Special", image: photo("absolut"), inStock: true },
  { id: "richelieu", name: "Richelieu Brandy", brand: "richelieu", category: "brandy", size: "750ml", price: 159.99, image: photo("richelieu"), inStock: false },
  { id: "klipdrift", name: "Klipdrift Premium Brandy", brand: "klipdrift", category: "brandy", size: "750ml", price: 189.99, image: photo("klipdrift"), inStock: true },
  { id: "gordons", name: "Gordon's London Dry Gin", brand: "gordons", category: "gin", size: "750ml", price: 219.99, image: photo("gordons"), inStock: true },
  { id: "bombay-sapphire", name: "Bombay Sapphire Gin", brand: "bombay-sapphire", category: "gin", size: "750ml", price: 329.99, image: photo("bombay-sapphire"), inStock: true },
  { id: "castle-lager", name: "Castle Lager", brand: "castle", category: "beer", size: "6 x 340ml", price: 109.99, image: photo("castle-lager"), inStock: true },
  { id: "heineken", name: "Heineken", brand: "heineken", category: "beer", size: "6 x 330ml", price: 129.99, special: "2 for R250", image: photo("heineken"), inStock: true },
  { id: "savanna-dry", name: "Savanna Dry Cider", brand: "savanna", category: "cider", size: "6 x 330ml", price: 114.99, image: photo("savanna-dry"), inStock: true },
  { id: "four-cousins", name: "Four Cousins Sweet Red", brand: "four-cousins", category: "wine", size: "750ml", price: 64.99, image: photo("four-cousins"), inStock: true },
];