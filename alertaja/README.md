# AlertaJá (React + banco local)

React + Vite, sem Tailwind e sem dependências do Figma Make.
Os dados ficam no **IndexedDB** do navegador (banco `alertaja`), sem backend.

## Como rodar
```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

## Banco local (`src/db/`)
- `db.ts` – wrapper do IndexedDB (stores: `products`, `movements`, `settings`)
- `seed.ts` – dados de demonstração na primeira execução (datas relativas a hoje)
- `useStore.ts` – hook com as operações e o cálculo de status de validade

Para limpar os dados: DevTools → Application → IndexedDB → `alertaja` → Delete database.

## O que já usa o banco
Produtos (cadastrar, buscar, filtrar, excluir), Alertas (derivados da validade; resolver e dar baixa),
Painel (números e gráfico calculados) e Configurações da loja.

## Ainda estático (mockup original)
Corredores, Relatórios, Usuários e Login.
