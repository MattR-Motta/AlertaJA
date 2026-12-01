import { useCallback, useEffect, useState } from "react";
import { getAll, getSettings, put, remove, saveSettings, uid, type Movement, type Product, type StoreSettings } from "./db";
import { seedIfEmpty } from "./seed";

export type Status = { label: string; kind: "danger" | "orange" | "yellow" | "success"; days: number };

export function daysUntil(expiry: string) {
  const [y, m, d] = expiry.split("-").map(Number);
  const target = new Date(y, m - 1, d).getTime();
  const t = new Date();
  return Math.round((target - new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime()) / 86400000);
}

export function statusOf(p: Product): Status {
  const days = daysUntil(p.expiry);
  if (p.qty === 0) return { label: "Sem estoque", kind: "danger", days };
  if (days <= 0) return { label: "Vencido", kind: "danger", days };
  if (days <= 3) return { label: `Crítico · ${days} dia${days > 1 ? "s" : ""}`, kind: "orange", days };
  if (days <= 7) return { label: `Atenção · ${days} dias`, kind: "yellow", days };
  return { label: "Em dia", kind: "success", days };
}

export const formatDate = (iso: string) => { const [y, m, d] = iso.split("-"); return `${d}/${m}/${y}`; };
export const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function useStore() {
  const [products, setProducts] = useState<Product[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [ready, setReady] = useState(false);

  const reload = useCallback(async () => {
    setProducts((await getAll<Product>("products")).sort((a, b) => a.expiry.localeCompare(b.expiry)));
    setMovements(await getAll<Movement>("movements"));
    setSettings(await getSettings());
  }, []);

  useEffect(() => { seedIfEmpty().then(reload).then(() => setReady(true)); }, [reload]);

  const addProduct = async (data: Omit<Product, "id" | "createdAt">) => { await put("products", { ...data, id: uid(), createdAt: new Date().toISOString() }); await reload(); };
  const deleteProduct = async (id: string) => { await remove("products", id); await reload(); };
  const resolveAlert = async (p: Product) => { await put("products", { ...p, resolvedAt: new Date().toISOString() }); await reload(); };
  // "Dar baixa": registra a movimentação e zera o estoque do lote
  const writeOff = async (p: Product) => {
    await put("movements", { id: uid(), productId: p.id, name: p.name, qty: p.qty, value: p.qty * p.price, kind: "baixa", at: new Date().toISOString() });
    await put("products", { ...p, qty: 0, resolvedAt: new Date().toISOString() });
    await reload();
  };
  const updateSettings = async (s: StoreSettings) => { await saveSettings(s); await reload(); };

  return { ready, products, movements, settings, addProduct, deleteProduct, resolveAlert, writeOff, updateSettings };
}
export type Store = ReturnType<typeof useStore>;
