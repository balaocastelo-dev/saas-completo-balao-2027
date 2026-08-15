export type DemoProduct = {
  id: string;
  name: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  badge?: string;
};

export const DEMO_PRODUCTS: DemoProduct[] = [
  {
    id: "note-gamer-01",
    name: "Notebook Gamer Fictício 15.6\" RTX (demo)",
    category: "Notebooks",
    price: 6499900,
    compareAtPrice: 6999900,
    badge: "Mais vendido",
  },
  {
    id: "pc-office-01",
    name: "PC Montado Office Fictício i5 8GB (demo)",
    category: "Hardware",
    price: 219900,
  },
  {
    id: "mouse-gamer-01",
    name: "Mouse Gamer Fictício RGB (demo)",
    category: "Periféricos",
    price: 8990,
    compareAtPrice: 12990,
  },
  {
    id: "ssd-01",
    name: "SSD Fictício 1TB NVMe (demo)",
    category: "Hardware",
    price: 34990,
  },
  {
    id: "note-semin-01",
    name: "Notebook Seminovo Fictício i7 (demo)",
    category: "Seminovos",
    price: 289900,
    badge: "Seminovo",
  },
  {
    id: "teclado-01",
    name: "Teclado Mecânico Fictício ABNT2 (demo)",
    category: "Periféricos",
    price: 24990,
  },
];

export function formatBRL(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}
