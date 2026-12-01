import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import type { Product } from "./db/db";
import { useStore, statusOf, formatDate, brl, type Store } from "./db/useStore";

const isActiveAlert = (p: Product) => p.qty > 0 && !p.resolvedAt && statusOf(p).kind !== "success";
const aisleLabel = (a: string) => { const m = a.match(/C0?(\d+) · P0?(\d+)/); return m ? `Corredor ${m[1]}, Posição ${m[2]}` : a; };
const AISLES = Array.from({ length: 6 }, (_, c) => Array.from({ length: 4 }, (_, p) => `C0${c + 1} · P0${p + 1}`)).flat();
const CATEGORIES = ["Laticínios", "Frios", "Mercearia", "Bebidas", "Hortifruti", "Higiene & Limpeza"];

type IconName =
  | "grid" | "box" | "bell" | "map" | "chart" | "users" | "settings"
  | "search" | "plus" | "filter" | "chevron" | "trend" | "clock"
  | "alert" | "layers" | "more" | "edit" | "trash" | "scan" | "x"
  | "check" | "download" | "calendar" | "shield" | "logout" | "menu"
  | "arrow" | "eye" | "key" | "sliders" | "spark";

const paths: Record<IconName, ReactNode> = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  box: <><path d="m21 8-9 5-9-5 9-5 9 5Z" /><path d="m3 8 9 5 9-5v8l-9 5-9-5V8Z" /><path d="M12 13v8" /></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  map: <><path d="m3 6 5-3 8 3 5-3v15l-5 3-8-3-5 3V6Z" /><path d="M8 3v15M16 6v15" /></>,
  chart: <><path d="M4 19V9M10 19V5M16 19v-7M22 19V3" /><path d="M2 19h22" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 .6 1.7 1.7 0 0 0-.4 1.1V21H9.6v-.09A1.7 1.7 0 0 0 8.5 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.6-1H3v-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-.6 1.7 1.7 0 0 0 .4-1.1V3h4v.09A1.7 1.7 0 0 0 15.5 4.6a1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.4 9a1.7 1.7 0 0 0 1.6 1h.09v4H21a1.7 1.7 0 0 0-1.6 1Z" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  plus: <path d="M12 5v14M5 12h14" />, filter: <path d="M4 5h16M7 12h10M10 19h4" />,
  chevron: <path d="m9 18 6-6-6-6" />, trend: <path d="m3 17 6-6 4 4 8-9" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  alert: <><path d="M10.3 3.6 2.2 18a2 2 0 0 0 1.7 3h16.2a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4M12 17h.01" /></>,
  layers: <><path d="m12 2 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 17l9 5 9-5" /></>,
  more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></>,
  trash: <><path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v6M14 11v6" /></>,
  scan: <><path d="M3 8V4h4M17 4h4v4M21 16v4h-4M7 20H3v-4" /><path d="M7 9v6M10 9v6M14 9v6M17 9v6" /></>,
  x: <path d="m6 6 12 12M18 6 6 18" />, check: <path d="m5 12 4 4L19 6" />,
  download: <><path d="M12 3v12M7 10l5 5 5-5" /><path d="M5 21h14" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></>,
  logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M14 3h6v18h-6" /></>,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />, arrow: <path d="m5 12 5 5L20 7" />,
  eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></>,
  key: <><circle cx="8" cy="15" r="4" /><path d="m11 12 9-9M16 4l4 4" /></>,
  sliders: <><path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h7M15 18h5" /><circle cx="16" cy="6" r="2" /><circle cx="8" cy="12" r="2" /><circle cx="13" cy="18" r="2" /></>,
  spark: <><path d="m12 3 1.2 3.8L17 8l-3.8 1.2L12 13l-1.2-3.8L7 8l3.8-1.2L12 3Z" /><path d="m19 14 .7 2.3L22 17l-2.3.7L19 20l-.7-2.3L16 17l2.3-.7L19 14Z" /></>,
};

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function Button({ children, variant = "primary", icon, onClick, type = "button" }: { children: ReactNode; variant?: "primary" | "secondary" | "danger" | "warning" | "ghost"; icon?: IconName; onClick?: () => void; type?: "button" | "submit" }) {
  return <button type={type} className={`btn btn-${variant}`} onClick={onClick}>{icon && <Icon name={icon} size={18} />}<span>{children}</span></button>;
}

function IconButton({ icon, label, onClick, badge }: { icon: IconName; label: string; onClick?: () => void; badge?: string }) {
  return <button className="icon-btn" aria-label={label} onClick={onClick}><Icon name={icon} />{badge && <span className="notify-badge">{badge}</span>}</button>;
}

function Field({ label, placeholder, type = "text", icon, value, onChange, required }: { label: string; placeholder: string; type?: string; icon?: IconName; value?: string; onChange?: (v: string) => void; required?: boolean }) {
  return <label className="field"><span>{label}</span><div className="input-wrap">{icon && <Icon name={icon} size={18} />}<input type={type} placeholder={placeholder} value={value} required={required} onChange={onChange && (e => onChange(e.target.value))} /></div></label>;
}

function SelectField({ label, children, value, onChange, required }: { label: string; children: ReactNode; value?: string; onChange?: (v: string) => void; required?: boolean }) {
  return <label className="field"><span>{label}</span><div className="input-wrap"><select value={value} required={required} onChange={onChange && (e => onChange(e.target.value))}>{children}</select><Icon name="chevron" size={16} /></div></label>;
}

function Badge({ product }: { product: Product }) {
  const st = statusOf(product);
  return <span className={`badge badge-${st.kind}`}><i></i>{st.label}</span>;
}

const navItems: { id: string; label: string; icon: IconName }[] = [
  { id: "dashboard", label: "Visão geral", icon: "grid" },
  { id: "products", label: "Produtos", icon: "box" },
  { id: "alerts", label: "Validades & Alertas", icon: "bell" },
  { id: "aisles", label: "Corredores", icon: "map" },
  { id: "reports", label: "Relatórios", icon: "chart" },
  { id: "users", label: "Usuários", icon: "users" },
  { id: "settings", label: "Configurações", icon: "settings" },
];

function PageTitle({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description: string; actions?: ReactNode }) {
  return <div className="page-title"><div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h1>{title}</h1><p>{description}</p></div>{actions && <div className="page-actions">{actions}</div>}</div>;
}

function StatCard({ icon, label, value, trend, tone = "blue" }: { icon: IconName; label: string; value: string; trend: string; tone?: string }) {
  return <article className={`stat-card tone-${tone}`}><div className="stat-top"><span className="stat-icon"><Icon name={icon} /></span><span className="trend"><Icon name="trend" size={14} />{trend}</span></div><strong>{value}</strong><p>{label}</p></article>;
}

function Dashboard({ goTo, store }: { goTo: (id: string) => void; store: Store }) {
  const ps = store.products;
  const sts = ps.map(statusOf);
  const total = ps.reduce((a, p) => a + p.qty, 0);
  const count = (k: string) => ps.filter((p, i) => p.qty > 0 && sts[i].kind === k).length;
  const ok = count("success"), warn = count("yellow"), crit = count("orange"), exp = ps.filter((p, i) => p.qty > 0 && sts[i].kind === "danger").length;
  const n = Math.max(1, ok + warn + crit + exp);
  const pct = (v: number) => (v / n) * 100;
  const a1 = pct(ok), a2 = a1 + pct(warn), a3 = a2 + pct(crit);
  const donut = `conic-gradient(var(--green) 0 ${a1}%, var(--yellow) ${a1}% ${a2}%, var(--orange) ${a2}% ${a3}%, var(--red) ${a3}%)`;
  const fmtPct = (v: number) => pct(v).toFixed(1).replace(".", ",") + "%";
  const todayStr = new Date().toISOString().slice(0, 10);
  const createdToday = ps.filter(p => p.createdAt.slice(0, 10) === todayStr).length;
  const resolvedToday = ps.filter(p => p.resolvedAt?.slice(0, 10) === todayStr).length;
  const savedToday = store.movements.filter(m => m.at.slice(0, 10) === todayStr).reduce((a, m) => a + m.value, 0);
  const urgent = ps.filter(isActiveAlert);
  const eyebrow = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }).toUpperCase();
  return <>
    <PageTitle eyebrow={eyebrow} title="Bom dia, Ricardo" description="Aqui está o panorama do estoque da sua loja hoje." actions={<Button icon="plus" onClick={() => goTo("products")}>Cadastrar produto</Button>} />
    <section className="stats-grid">
      <StatCard icon="box" label="Produtos em estoque" value={total.toLocaleString("pt-BR")} trend={`${ps.length} lotes`} />
      <StatCard icon="clock" label="Próximos do vencimento" value={String(warn + crit)} trend="até 7 dias" tone="yellow" />
      <StatCard icon="alert" label="Produtos vencidos" value={String(exp)} trend="vencidos" tone="red" />
      <StatCard icon="layers" label="Lotes em alerta ativo" value={String(urgent.length)} trend="pendentes" tone="orange" />
    </section>
    <section className="dashboard-grid">
      <article className="panel validity-panel">
        <div className="panel-head"><div><h2>Status de validade</h2><p>Distribuição do estoque atual</p></div><button className="text-action">Últimos 30 dias <Icon name="chevron" size={14} /></button></div>
        <div className="donut-wrap">
          <div className="donut" style={{ background: donut }}><div><strong>{ok + warn + crit + exp}</strong><span>lotes</span></div></div>
          <div className="legend">
            <div><i className="dot green"></i><span>Em dia</span><strong>{ok}</strong><small>{fmtPct(ok)}</small></div>
            <div><i className="dot yellow"></i><span>Atenção</span><strong>{warn}</strong><small>{fmtPct(warn)}</small></div>
            <div><i className="dot orange"></i><span>Crítico</span><strong>{crit}</strong><small>{fmtPct(crit)}</small></div>
            <div><i className="dot red"></i><span>Vencido</span><strong>{exp}</strong><small>{fmtPct(exp)}</small></div>
          </div>
        </div>
      </article>
      <article className="panel activity-panel">
        <div className="panel-head"><div><h2>Resumo de hoje</h2><p>Atividades operacionais</p></div><span className="live-dot">Ao vivo</span></div>
        <div className="activity-list">
          <div><span className="mini-icon blue"><Icon name="scan" size={18} /></span><p><strong>{createdToday} produtos</strong><small>cadastrados ou atualizados</small></p></div>
          <div><span className="mini-icon green"><Icon name="check" size={18} /></span><p><strong>{resolvedToday} alertas</strong><small>marcados como resolvidos</small></p></div>
          <div><span className="mini-icon orange"><Icon name="alert" size={18} /></span><p><strong>{brl(savedToday)}</strong><small>em perdas evitadas hoje</small></p></div>
        </div>
        <button className="insight"><Icon name="spark" size={19} /><span><strong>Insight AlertaJá</strong><small>Você evitou 18% mais perdas esta semana.</small></span><Icon name="chevron" size={16} /></button>
      </article>
    </section>
    <article className="panel table-panel">
      <div className="panel-head"><div><h2>Próximos do vencimento</h2><p>Itens que exigem atenção imediata</p></div><button className="text-action" onClick={() => goTo("alerts")}>Ver todos <Icon name="chevron" size={14} /></button></div>
      <ProductTable store={store} rows={urgent.slice(0, 4)} compact />
    </article>
  </>;
}

function ProductTable({ rows, store, compact = false }: { rows: Product[]; store: Store; compact?: boolean }) {
  return <div className="table-scroll"><table className="data-table"><thead><tr><th>Produto</th>{!compact && <th>Código de barras</th>}<th>Categoria</th><th>Localização</th><th>Estoque</th><th>Validade</th><th>Status</th><th></th></tr></thead>
    <tbody>{rows.map((p) => <tr key={p.id} className={statusOf(p).label === "Vencido" ? "critical-row" : ""}><td><div className="product-cell"><span className="product-thumb">{p.name.slice(0, 2).toUpperCase()}</span><strong>{p.name}</strong></div></td>{!compact && <td className="mono">{p.code}</td>}<td>{p.category}</td><td>{p.aisle}</td><td><strong>{p.qty}</strong> un.</td><td>{formatDate(p.expiry)}</td><td><Badge product={p} /></td><td><IconButton icon="trash" label="Excluir produto" onClick={() => { if (confirm(`Excluir "${p.name}"?`)) store.deleteProduct(p.id); }} /></td></tr>)}{rows.length === 0 && <tr><td colSpan={8} style={{ textAlign: "center", padding: 32, color: "var(--muted)" }}>Nenhum produto encontrado.</td></tr>}</tbody>
  </table></div>;
}

function Products({ openModal, store }: { openModal: () => void; store: Store }) {
  const [filter, setFilter] = useState("Todos");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  let rows = store.products.filter(p => !q || p.name.toLowerCase().includes(q) || p.code.includes(q));
  if (filter === "Próximos de vencer") rows = rows.filter(p => p.qty > 0 && ["orange", "yellow"].includes(statusOf(p).kind));
  if (filter === "Vencidos") rows = rows.filter(p => statusOf(p).label === "Vencido");
  if (filter === "Por corredor") rows = [...rows].sort((a, b) => a.aisle.localeCompare(b.aisle));
  if (filter === "Por categoria") rows = [...rows].sort((a, b) => a.category.localeCompare(b.category));
  const expiredCount = store.products.filter(p => statusOf(p).label === "Vencido").length;
  return <>
    <PageTitle title="Gestão de produtos" description="Cadastre, encontre e acompanhe todos os itens do estoque." actions={<Button icon="plus" onClick={openModal}>Cadastrar produto</Button>} />
    <article className="panel products-panel">
      <div className="toolbar">
        <div className="search-box"><Icon name="search" size={19} /><input placeholder="Buscar por produto ou código de barras..." value={query} onChange={e => setQuery(e.target.value)} /></div>
        <Button variant="secondary" icon="filter">Filtros avançados</Button>
      </div>
      <div className="chips">{["Todos", "Por corredor", "Por categoria", "Próximos de vencer", "Vencidos"].map((f) => <button key={f} onClick={() => setFilter(f)} className={filter === f ? "active" : ""}>{f}{f === "Vencidos" && <span>{expiredCount}</span>}</button>)}</div>
      <ProductTable store={store} rows={rows} />
      <div className="pagination"><span>Mostrando {rows.length} de {store.products.length} produtos</span></div>
    </article>
  </>;
}

function Alerts({ store }: { store: Store }) {
  const list = store.products.filter(p => statusOf(p).kind !== "success" && (p.qty > 0 || p.resolvedAt)).sort((a, b) => Number(!!a.resolvedAt) - Number(!!b.resolvedAt));
  const active = list.filter(isActiveAlert);
  const dayCount = (min: number, max: number) => active.filter(p => { const d = statusOf(p).days; return d >= min && d <= max; }).length;
  const resolvedCount = store.products.filter(p => p.resolvedAt).length;
  const levelOf = (p: Product) => { const k = statusOf(p).kind; return k === "danger" ? "critical" : k === "orange" ? "orange" : "yellow"; };
  const labelOf = (p: Product) => { const k = statusOf(p).kind; return k === "danger" ? "Crítico" : k === "orange" ? "Alta prioridade" : "Atenção"; };
  const titleOf = (p: Product) => { const d = statusOf(p).days; return d <= 0 ? `${p.name} — lote ${p.lot} vencido` : `${p.name} vence em ${d} dia${d > 1 ? "s" : ""}`; };
  return <>
    <PageTitle title="Central de alertas" description="Priorize ações e reduza perdas por vencimento." actions={<Button variant="secondary" icon="sliders">Configurar alertas</Button>} />
    <section className="alert-summary"><div><span className="summary-icon danger"><Icon name="alert" /></span><p><strong>{dayCount(-9999, 0)}</strong><small>Críticos hoje</small></p></div><div><span className="summary-icon orange"><Icon name="clock" /></span><p><strong>{dayCount(1, 3)}</strong><small>Até 3 dias</small></p></div><div><span className="summary-icon yellow"><Icon name="calendar" /></span><p><strong>{dayCount(4, 7)}</strong><small>Até 7 dias</small></p></div><div><span className="summary-icon green"><Icon name="check" /></span><p><strong>{resolvedCount}</strong><small>Resolvidos</small></p></div></section>
    <div className="content-split">
      <article className="panel alert-feed">
        <div className="panel-head"><div><h2>Alertas ativos</h2><p>Ordenados por prioridade e prazo</p></div><span className="count-pill">{active.length} pendentes</span></div>
        {list.length === 0 && <p style={{ padding: 24, color: "var(--muted)" }}>Nenhum alerta no momento. Tudo em dia!</p>}
        {list.map(p => {
          const done = !!p.resolvedAt; return <div className={`alert-item level-${levelOf(p)} ${done ? "resolved" : ""}`} key={p.id}>
            <span className="alert-level"><Icon name={done ? "check" : "alert"} size={20} /></span>
            <div className="alert-copy"><div><span className={`priority priority-${levelOf(p)}`}>{done ? "Resolvido" : labelOf(p)}</span><small>Validade: {formatDate(p.expiry)}</small></div><h3>{titleOf(p)}</h3><p>{p.qty} unidades · {aisleLabel(p.aisle)}</p>
              {!done && <div className="alert-actions"><Button variant="secondary" icon="check" onClick={() => store.resolveAlert(p)}>Marcar resolvido</Button><Button variant="ghost" icon="trend" onClick={() => { if (confirm(`Dar baixa em ${p.qty} un. de "${p.name}"?`)) store.writeOff(p); }}>Dar baixa</Button><Button variant="ghost" icon="map" onClick={() => alert(aisleLabel(p.aisle))}>Ver localização</Button></div>}
            </div>
          </div>;
        })}
      </article>
      <aside className="panel alert-rules"><div className="panel-head"><div><h2>Regras automáticas</h2><p>Notificações ativas</p></div></div>
        {["Vencimento no dia", "Até 3 dias", "Até 7 dias", "Estoque zerado"].map((r, i) => <div className="rule" key={r}><span className={`rule-dot r${i}`}></span><div><strong>{r}</strong><small>{i === 0 ? "Instantâneo" : "Todos os dias às 07:00"}</small></div><span className="switch on"><i></i></span></div>)}
      </aside>
    </div>
  </>;
}

const aisleData = [
  { n: "01", name: "Frios & Embutidos", products: 284, alerts: 12, fill: 72 },
  { n: "02", name: "Laticínios", products: 346, alerts: 21, fill: 86 },
  { n: "03", name: "Hortifruti", products: 192, alerts: 8, fill: 64 },
  { n: "04", name: "Bebidas", products: 418, alerts: 4, fill: 78 },
  { n: "05", name: "Mercearia", products: 631, alerts: 2, fill: 92 },
  { n: "06", name: "Higiene & Limpeza", products: 357, alerts: 0, fill: 68 },
];
function Aisles() {
  return <>
    <PageTitle title="Corredores & categorias" description="Visualize a ocupação e os alertas por área da loja." actions={<Button icon="plus">Novo corredor</Button>} />
    <div className="aisle-overview"><div><Icon name="map" /><span><strong>8 corredores</strong><small>24 posições mapeadas</small></span></div><div className="occupancy"><span>Ocupação total</span><strong>78%</strong><div><i></i></div></div></div>
    <section className="aisle-grid">{aisleData.map((a) => <article className="aisle-card" key={a.n}><div className="aisle-visual"><span>{a.n}</span><div className="shelves"><i></i><i></i><i></i></div></div><div className="aisle-title"><div><span>CORREDOR {a.n}</span><h3>{a.name}</h3></div><IconButton icon="more" label="Opções" /></div><div className="aisle-metrics"><span><strong>{a.products}</strong> produtos</span><span className={a.alerts ? "has-alert" : ""}><strong>{a.alerts}</strong> em alerta</span></div><div className="capacity"><div><i style={{ width: `${a.fill}%` }}></i></div><span>{a.fill}% ocupado</span></div><button className="card-link">Ver produtos deste corredor <Icon name="chevron" size={15} /></button></article>)}</section>
  </>;
}

function Reports() {
  return <>
    <PageTitle title="Relatórios & insights" description="Transforme dados do estoque em decisões mais inteligentes." actions={<><Button variant="secondary" icon="download">Exportar CSV</Button><Button icon="download">Exportar PDF</Button></>} />
    <article className="panel report-filters"><div className="filter-title"><Icon name="sliders" /><div><h2>Parâmetros do relatório</h2><p>Refine os dados exibidos abaixo</p></div></div><div className="filter-fields"><Field label="Período" placeholder="01 Jun — 18 Jun 2025" icon="calendar" /><SelectField label="Categoria"><option>Todas as categorias</option></SelectField><SelectField label="Status de validade"><option>Todos os status</option></SelectField><Button>Aplicar filtros</Button></div></article>
    <section className="report-kpis"><div><small>Perdas evitadas</small><strong>R$ 18.420</strong><span className="positive">+24,6% vs. mês anterior</span></div><div><small>Itens recuperados</small><strong>1.248 un.</strong><span className="positive">+18,2% vs. mês anterior</span></div><div><small>Descarte total</small><strong>R$ 3.840</strong><span className="negative">-12,8% vs. mês anterior</span></div></section>
    <article className="panel chart-panel"><div className="panel-head"><div><h2>Perdas evitadas x descartes</h2><p>Histórico dos últimos 6 meses em R$</p></div><div className="chart-legend"><span><i className="blue"></i>Perdas evitadas</span><span><i className="red"></i>Descartes</span></div></div>
      <div className="bar-chart"><div className="y-labels"><span>20k</span><span>15k</span><span>10k</span><span>5k</span><span>0</span></div>{[55, 64, 70, 62, 83, 92].map((h, i) => <div className="bar-group" key={i}><div className="bars"><i className="bar blue" style={{ height: `${h}%` }}></i><i className="bar red" style={{ height: `${Math.max(15, 38 - i * 4)}%` }}></i></div><span>{["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"][i]}</span></div>)}</div>
    </article>
  </>;
}

const userData = [
  { name: "Ricardo Mendes", email: "ricardo@mercadobom.com.br", role: "Administrador", initials: "RM", active: "Agora" },
  { name: "Mariana Alves", email: "mariana@mercadobom.com.br", role: "Gerente", initials: "MA", active: "Há 12 min" },
  { name: "João Vitor", email: "joao@mercadobom.com.br", role: "Funcionário", initials: "JV", active: "Hoje, 08:21" },
  { name: "Carla Dias", email: "carla@mercadobom.com.br", role: "Funcionário", initials: "CD", active: "Ontem, 17:44" },
];
function Users() {
  const [permissions, setPermissions] = useState(false);
  return <>
    <PageTitle title="Usuários & permissões" description="Gerencie acessos e responsabilidades da sua equipe." actions={<Button icon="plus">Convidar usuário</Button>} />
    <section className="role-cards"><div><span className="role-icon admin"><Icon name="shield" /></span><p><strong>1 Administrador</strong><small>Acesso completo ao sistema</small></p></div><div><span className="role-icon manager"><Icon name="users" /></span><p><strong>2 Gerentes</strong><small>Gestão operacional e relatórios</small></p></div><div><span className="role-icon employee"><Icon name="box" /></span><p><strong>8 Funcionários</strong><small>Operações de estoque</small></p></div></section>
    <article className="panel users-panel"><div className="panel-head"><div><h2>Equipe cadastrada</h2><p>11 usuários ativos</p></div><Button variant="secondary" icon="shield" onClick={() => setPermissions(true)}>Configurar permissões</Button></div>
      <div className="table-scroll"><table className="data-table"><thead><tr><th>Usuário</th><th>Cargo</th><th>Último acesso</th><th>Status</th><th>Ações</th></tr></thead><tbody>{userData.map(u => <tr key={u.email}><td><div className="user-cell"><span>{u.initials}</span><p><strong>{u.name}</strong><small>{u.email}</small></p></div></td><td><span className={`role-badge ${u.role.toLowerCase()}`}>{u.role}</span></td><td>{u.active}</td><td><span className="active-status"><i></i>Ativo</span></td><td><div className="row-actions"><Button variant="ghost" icon="key">Redefinir senha</Button><IconButton icon="more" label="Mais" /></div></td></tr>)}</tbody></table></div>
    </article>
    {permissions && <Modal title="Permissões por papel" subtitle="Defina o que cada nível de acesso pode visualizar e editar." onClose={() => setPermissions(false)}><div className="permission-list">{["Cadastrar e editar produtos", "Dar baixa em produtos", "Resolver alertas", "Visualizar relatórios", "Gerenciar usuários"].map((p, i) => <div key={p}><span>{p}</span>{["Admin", "Gerente", "Funcionário"].map((r, j) => <label key={r}><input type="checkbox" defaultChecked={j === 0 || (j === 1 && i < 4) || (j === 2 && i < 3)} /><span>{r}</span></label>)}</div>)}</div><div className="modal-actions"><Button variant="secondary" onClick={() => setPermissions(false)}>Cancelar</Button><Button onClick={() => setPermissions(false)}>Salvar permissões</Button></div></Modal>}
  </>;
}

function Settings({ store }: { store: Store }) {
  const [f, setF] = useState(store.settings ?? { name: "", cnpj: "", email: "", phone: "", address: "", city: "" });
  const [saved, setSaved] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => { setSaved(false); setF(prev => ({ ...prev, [k]: v })); };
  return <><PageTitle title="Configurações" description="Personalize sua loja, notificações e preferências." /><div className="settings-layout"><aside className="settings-nav">{["Dados da loja", "Notificações", "Regras de validade", "Integrações", "Segurança"].map((x, i) => <button className={i === 0 ? "active" : ""} key={x}><Icon name={["box", "bell", "clock", "layers", "shield"][i] as IconName} />{x}</button>)}</aside><article className="panel settings-form"><div className="panel-head"><div><h2>Dados da loja</h2><p>Informações usadas nos relatórios e comunicações</p></div></div><div className="form-grid"><Field label="Nome da loja" placeholder="Mercado Bom Vizinho" value={f.name} onChange={set("name")} /><Field label="CNPJ" placeholder="12.345.678/0001-90" value={f.cnpj} onChange={set("cnpj")} /><Field label="E-mail operacional" placeholder="contato@mercadobom.com.br" value={f.email} onChange={set("email")} /><Field label="Telefone" placeholder="(11) 3333-4455" value={f.phone} onChange={set("phone")} /><Field label="Endereço" placeholder="Av. Paulista, 1200" value={f.address} onChange={set("address")} /><Field label="Cidade / Estado" placeholder="São Paulo, SP" value={f.city} onChange={set("city")} /></div><div className="modal-actions">{saved && <small style={{ alignSelf: "center", color: "var(--green)", fontWeight: 600 }}>Alterações salvas</small>}<Button onClick={async () => { await store.updateSettings(f); setSaved(true); }}>Salvar alterações</Button></div></article></div></>;
}

function Modal({ title, subtitle, onClose, children }: { title: string; subtitle: string; onClose: () => void; children: ReactNode }) {
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal" onMouseDown={e => e.stopPropagation()}><div className="modal-head"><div><h2>{title}</h2><p>{subtitle}</p></div><IconButton icon="x" label="Fechar" onClick={onClose} /></div>{children}</div></div>;
}

function ProductModal({ onClose, store }: { onClose: () => void; store: Store }) {
  const [f, setF] = useState({ code: "", name: "", category: "", aisle: "", qty: "", price: "", lot: "", mfg: "", expiry: "" });
  const set = (k: keyof typeof f) => (v: string) => setF(prev => ({ ...prev, [k]: v }));
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await store.addProduct({ code: f.code.trim(), name: f.name.trim(), category: f.category, aisle: f.aisle, qty: Math.max(0, Number(f.qty) || 0), price: Number(f.price.replace(",", ".")) || 0, lot: f.lot.trim(), mfg: f.mfg, expiry: f.expiry });
    onClose();
  };
  return <Modal title="Cadastrar novo produto" subtitle="Preencha os dados para adicionar o item ao estoque." onClose={onClose}>
    <form onSubmit={submit}>
      <div className="scanner"><span><Icon name="scan" size={25} /></span><div><strong>Leia o código de barras</strong><small>Use o leitor (ele digita no campo abaixo) ou digite o código manualmente</small></div></div>
      <div className="form-grid">
        <Field label="Código de barras" placeholder="Ex: 7891025100564" icon="scan" value={f.code} onChange={set("code")} required />
        <Field label="Nome do produto" placeholder="Ex: Leite Integral 1L" value={f.name} onChange={set("name")} required />
        <SelectField label="Categoria" value={f.category} onChange={set("category")} required><option value="">Selecione a categoria</option>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</SelectField>
        <SelectField label="Corredor / Posição" value={f.aisle} onChange={set("aisle")} required><option value="">Selecione a localização</option>{AISLES.map(a => <option key={a} value={a}>{aisleLabel(a).replace(", ", " · ")}</option>)}</SelectField>
        <Field label="Quantidade" placeholder="0" type="number" value={f.qty} onChange={set("qty")} required />
        <Field label="Preço unitário" placeholder="0,00" value={f.price} onChange={set("price")} />
        <Field label="Número do lote" placeholder="Ex: LT-8821" value={f.lot} onChange={set("lot")} />
        <Field label="Data de fabricação" placeholder="dd/mm/aaaa" type="date" value={f.mfg} onChange={set("mfg")} />
        <Field label="Data de validade" placeholder="dd/mm/aaaa" type="date" value={f.expiry} onChange={set("expiry")} required />
      </div>
      <div className="modal-actions"><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit">Salvar produto</Button></div>
    </form>
  </Modal>;
}

function Login({ onEnter }: { onEnter: () => void }) {
  const [role, setRole] = useState("Gerente");
  return <div className="login-page"><section className="login-brand"><div className="brand-logo light"><Logo /></div><div className="brand-message"><span className="eyebrow light">GESTÃO INTELIGENTE DE ESTOQUE</span><h1>Menos perdas.<br />Mais controle.</h1><p>Monitore validades, antecipe riscos e proteja a margem do seu negócio em um só lugar.</p></div><div className="login-proof"><div><strong>+R$ 2,4 mi</strong><span>em perdas evitadas</span></div><div><strong>98,2%</strong><span>de alertas atendidos</span></div></div></section><main className="login-form-wrap"><div className="mobile-login-logo"><Logo /></div><form className="login-card" onSubmit={e => { e.preventDefault(); onEnter(); }}><span className="welcome-icon"><Icon name="spark" size={24} /></span><h2>Bem-vindo de volta</h2><p>Entre com seus dados para acessar o AlertaJá.</p><div className="role-selector"><span>Perfil de acesso</span><div>{["Admin", "Gerente", "Funcionário"].map(r => <button type="button" className={role === r ? "active" : ""} onClick={() => setRole(r)} key={r}>{r}</button>)}</div></div><Field label="E-mail ou usuário" placeholder="nome@empresa.com.br" /><Field label="Senha" placeholder="Digite sua senha" type="password" /><div className="forgot"><label><input type="checkbox" /> Lembrar de mim</label><button type="button">Esqueci minha senha</button></div><Button type="submit">Entrar no sistema <Icon name="chevron" size={17} /></Button><small className="login-help">Precisa de ajuda? <button type="button">Fale com o suporte</button></small></form></main></div>;
}

function Logo() {
  return <><span className="logo-mark"><Icon name="alert" size={21} /><i></i></span><span>Alerta<strong>Já</strong></span></>;
}

export default function App() {
  const store = useStore();
  const alertCount = store.products.filter(isActiveAlert).length;
  const [page, setPage] = useState("dashboard");
  const [mobileNav, setMobileNav] = useState(false);
  const [productModal, setProductModal] = useState(false);
  const [loggedIn, setLoggedIn] = useState(true);
  const current = useMemo(() => navItems.find(n => n.id === page)?.label || "Visão geral", [page]);
  if (!loggedIn) return <Login onEnter={() => setLoggedIn(true)} />;
  if (!store.ready) return null;
  const renderPage = () => {
    if (page === "dashboard") return <Dashboard goTo={setPage} store={store} />;
    if (page === "products") return <Products openModal={() => setProductModal(true)} store={store} />;
    if (page === "alerts") return <Alerts store={store} />;
    if (page === "aisles") return <Aisles />;
    if (page === "reports") return <Reports />;
    if (page === "users") return <Users />;
    if (page === "settings") return <Settings store={store} />;
  };
  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? "open" : ""}`}><div className="logo"><Logo /></div><nav><span className="nav-label">MENU PRINCIPAL</span>{navItems.map(item => <button key={item.id} className={page === item.id ? "active" : ""} onClick={() => { setPage(item.id); setMobileNav(false) }}><Icon name={item.icon} /><span>{item.label}</span>{item.id === "alerts" && alertCount > 0 && <b>{alertCount}</b>}</button>)}</nav><div className="sidebar-support"><span><Icon name="spark" size={18} /></span><p><strong>Precisa de ajuda?</strong><small>Acesse a central de suporte</small></p><Icon name="chevron" size={15} /></div><button className="sidebar-user" onClick={() => setLoggedIn(false)}><span>RM</span><p><strong>Ricardo Mendes</strong><small>Administrador</small></p><Icon name="logout" size={18} /></button></aside>
    {mobileNav && <button className="nav-overlay" onClick={() => setMobileNav(false)} aria-label="Fechar menu"></button>}
    <div className="app-main"><header className="topbar"><div className="mobile-head"><IconButton icon="menu" label="Abrir menu" onClick={() => setMobileNav(true)} /><span>{current}</span></div><div className="global-search"><Icon name="search" size={18} /><input placeholder="Buscar produtos, lotes, categorias..." /><kbd>⌘ K</kbd></div><div className="top-actions"><IconButton icon="bell" label="Notificações" badge={alertCount > 0 ? String(alertCount) : undefined} /><span className="divider"></span><button className="profile-button"><span>RM</span><p><strong>Ricardo Mendes</strong><small>Administrador</small></p><Icon name="chevron" size={14} /></button></div></header><main className="content">{renderPage()}</main></div>
    <nav className="bottom-nav">{navItems.slice(0, 5).map(item => <button key={item.id} className={page === item.id ? "active" : ""} onClick={() => setPage(item.id)}><Icon name={item.icon} /><span>{item.id === "dashboard" ? "Início" : item.label.split(" ")[0]}</span>{item.id === "alerts" && <i></i>}</button>)}</nav>
    {productModal && <ProductModal onClose={() => setProductModal(false)} store={store} />}
  </div>;
}
