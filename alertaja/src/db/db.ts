// Camada de banco de dados local (IndexedDB), sem dependências externas.
export type Product = {
  id: string;
  code: string;
  name: string;
  category: string;
  aisle: string; // ex: "C02 · P03"
  qty: number;
  price: number;
  lot: string;
  mfg: string; // ISO yyyy-mm-dd
  expiry: string; // ISO yyyy-mm-dd
  resolvedAt?: string; // alerta marcado como resolvido
  createdAt: string;
};

export type Movement = { id: string; productId: string; name: string; qty: number; value: number; kind: "baixa" | "descarte"; at: string };
export type StoreSettings = { name: string; cnpj: string; email: string; phone: string; address: string; city: string };

type StoreName = "products" | "movements" | "settings";
const DB_NAME = "alertaja";
const DB_VERSION = 1;

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        db.createObjectStore("products", { keyPath: "id" });
        db.createObjectStore("movements", { keyPath: "id" });
        db.createObjectStore("settings", { keyPath: "key" });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

async function tx<T>(store: StoreName, mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = run(db.transaction(store, mode).objectStore(store));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));

export const getAll = <T,>(store: StoreName) => tx<T[]>(store, "readonly", (s) => s.getAll() as IDBRequest<T[]>);
export const put = (store: StoreName, value: unknown) => tx(store, "readwrite", (s) => s.put(value));
export const remove = (store: StoreName, key: string) => tx(store, "readwrite", (s) => s.delete(key));

export async function getSettings(): Promise<StoreSettings | null> {
  const row = await tx<{ key: string; value: StoreSettings } | undefined>("settings", "readonly", (s) => s.get("store"));
  return row?.value ?? null;
}
export const saveSettings = (value: StoreSettings) => put("settings", { key: "store", value });

export async function resetDatabase() {
  const db = await openDb();
  await Promise.all(
    (["products", "movements", "settings"] as StoreName[]).map(
      (n) => new Promise<void>((res, rej) => { const r = db.transaction(n, "readwrite").objectStore(n).clear(); r.onsuccess = () => res(); r.onerror = () => rej(r.error); }),
    ),
  );
}
