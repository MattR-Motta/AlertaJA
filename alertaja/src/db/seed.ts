import { getAll, put, saveSettings, uid, type Product } from "./db";

const iso = (offsetDays: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
};

// Datas relativas a hoje, para a demonstração sempre ter alertas ativos.
const demo: Omit<Product, "id" | "createdAt">[] = [
  { code: "7891025100564", name: "Leite Integral Piracanjuba", category: "Laticínios", aisle: "C02 · P03", qty: 15, price: 5.49, lot: "LT-8821", mfg: iso(-90), expiry: iso(0) },
  { code: "7894900011517", name: "Iogurte Natural Nestlé", category: "Frios", aisle: "C02 · P01", qty: 40, price: 3.99, lot: "IG-2210", mfg: iso(-20), expiry: iso(3) },
  { code: "7896004000859", name: "Presunto Cozido Fatiado", category: "Frios", aisle: "C01 · P04", qty: 8, price: 12.9, lot: "PR-0457", mfg: iso(-15), expiry: iso(7) },
  { code: "7891000100103", name: "Café Torrado Tradicional", category: "Mercearia", aisle: "C05 · P02", qty: 62, price: 16.5, lot: "CF-1190", mfg: iso(-60), expiry: iso(90) },
  { code: "7891150060135", name: "Suco de Laranja Integral", category: "Bebidas", aisle: "C04 · P01", qty: 0, price: 9.9, lot: "SJ-3302", mfg: iso(-30), expiry: iso(10) },
  { code: "7891515000122", name: "Queijo Minas Frescal", category: "Laticínios", aisle: "C02 · P02", qty: 12, price: 18.9, lot: "QM-7741", mfg: iso(-10), expiry: iso(5) },
];

export async function seedIfEmpty() {
  if ((await getAll<Product>("products")).length > 0) return;
  const now = new Date().toISOString();
  for (const p of demo) await put("products", { ...p, id: uid(), createdAt: now });
  await saveSettings({ name: "Mercado Bom Vizinho", cnpj: "12.345.678/0001-90", email: "contato@mercadobom.com.br", phone: "(11) 3333-4455", address: "Av. Paulista, 1200", city: "São Paulo, SP" });
}
