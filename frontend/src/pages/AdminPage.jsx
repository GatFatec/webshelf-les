import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList } from 'recharts';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Icon from '../components/ui/Icon';
import { useProducts } from '../contexts/ProductsContext';
import { useAuth } from '../contexts/AuthContext';
import { adminLogin, verificarAdminSession, logoutAdmin } from '../services/adminService';
import { listarCuponsAdmin } from '../services/couponService';
import { bloquearCPF as blockCPFAdmin, desbloquearCPF, listarCustomersAdmin } from '../services/customerAdminService';
import { request } from '../services/api';
import { STATUS_LABELS, STATUS_CLASS } from '../data/coupons';
import toast from 'react-hot-toast';

const ADMIN_TABS = [
  { id: 'dashboard', icon: 'chart-bar', label: 'Dashboard' },
  { id: 'sales',     icon: 'dollar',    label: 'Vendas' },
  { id: 'orders',    icon: 'clipboard', label: 'Pedidos' },
  { id: 'returns',   icon: 'refresh',   label: 'Trocas' },
  { id: 'products',  icon: 'warehouse',  label: 'Produtos' },
  { id: 'customers', icon: 'users',     label: 'Clientes' },
  { id: 'coupons',   icon: 'ticket',    label: 'Cupons' },
  { id: 'ai',        icon: 'zap',       label: 'IA & Insights' },
  { id: 'reports',   icon: 'trend',     label: 'Relatórios' },
];

const RANK_COLORS = { Bronze: '#cd7f32', Silver: '#c0c0c0', Gold: 'var(--yellow)', Platinum: '#e5e4e2' };

const DEMO_CUSTOMERS = [
  { id: 1, name: 'Ana Silva',     email: 'ana.silva@email.com',     cpf: '111.222.333-44', orders: 12, spent: 1840.50, balance: 80.00,  rank: 'Gold',     active: true },
  { id: 2, name: 'Carlos Souza',  email: 'carlos.souza@email.com',  cpf: '222.333.444-55', orders: 7,  spent: 620.00,  balance: 15.00,  rank: 'Silver',   active: true },
  { id: 3, name: 'Maria Lima',    email: 'maria.lima@email.com',    cpf: '333.444.555-66', orders: 3,  spent: 189.70,  balance: 0.00,   rank: 'Bronze',   active: false },
  { id: 4, name: 'Pedro Rocha',   email: 'pedro.rocha@email.com',   cpf: '444.555.666-77', orders: 21, spent: 4200.00, balance: 125.50, rank: 'Platinum', active: true },
  { id: 5, name: 'Juliana Costa', email: 'juliana.costa@email.com', cpf: '555.666.777-88', orders: 9,  spent: 980.30,  balance: 30.00,  rank: 'Gold',     active: true },
  { id: 6, name: 'Rafael Mendes', email: 'rafael.mendes@email.com', cpf: '666.777.888-99', orders: 2,  spent: 67.80,   balance: 0.00,   rank: 'Bronze',   active: false },
];

const DEMO_RETURNS = [
  { id: 'RT-0021', order: '#WS-4756', customer: 'Bruno Alves',    product: 'Berserk Vol.41',       type: 'exchange', reason: 'Produto com defeito de impressão', status: 'pending',   date: '02/01/2025', value: 'R$58,90' },
  { id: 'RT-0022', order: '#WS-4802', customer: 'Ana Silva',      product: 'Chainsaw Man Vol.15',   type: 'refund',   reason: 'Produto diferente do anunciado',   status: 'in_review', date: '12/01/2025', value: 'R$31,90' },
  { id: 'RT-0023', order: '#WS-4821', customer: 'Pedro Rocha',    product: 'One Piece Vol.105',     type: 'exchange', reason: 'Embalagem violada',                 status: 'approved',  date: '18/01/2025', value: 'R$34,90' },
  { id: 'RT-0019', order: '#WS-4682', customer: 'Juliana Costa',  product: 'Vagabond Vol.37',       type: 'refund',   reason: 'Arrependimento',                   status: 'refunded',  date: '15/12/2024', value: 'R$54,90' },
  { id: 'RT-0014', order: '#WS-4620', customer: 'Carlos Souza',   product: 'One Piece Vol.103',     type: 'exchange', reason: 'Páginas rasgadas',                  status: 'rejected',  date: '10/11/2024', value: 'R$32,90' },
];


// ── Cores por categoria ────────────────────────────────────────────────────────
const CAT_COLORS = {
  'Marvel Comics':  '#ef4444',
  'DC Comics':      '#3b82f6',
  'Mangá Shonen':   '#f59e0b',
  'Seinen':         '#8b5cf6',
  'Independente':   '#10b981',
  'Mangá Shojo':    '#ec4899',
  'Clássicos':      '#94a3b8',
  'Horror':         '#a16207',
};
const MONTH_LABELS = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];

function fmtMonth(ym) {
  const [yr, mo] = ym.split('-');
  return `${MONTH_LABELS[parseInt(mo)-1]}/${yr.slice(2)}`;
}
function defaultFrom() {
  const d = new Date(); d.setMonth(d.getMonth() - 13);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
}
function defaultTo() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
}

// ── MonthPicker ────────────────────────────────────────────────────────────────
function MonthPicker({ value, onChange }) {
  const [open, setOpen]         = useState(false);
  const [viewYear, setViewYear] = useState(() => parseInt(value.split('-')[0]));
  const ref = useRef(null);

  useEffect(() => {
    function onDown(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const selYear = parseInt(value.split('-')[0]);
  const selMo   = parseInt(value.split('-')[1]);

  function pick(mo) {
    onChange(`${viewYear}-${String(mo).padStart(2,'0')}`);
    setOpen(false);
  }

  const btnBase = {
    background: 'none', border: 'none', cursor: 'pointer', borderRadius: '6px',
    fontSize: '11px', padding: '6px 0', transition: 'background 0.12s', width: '100%',
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button onClick={() => { setViewYear(selYear); setOpen(o => !o); }} style={{
        background: open ? 'var(--card2)' : 'var(--card2)', border: '1px solid var(--border2)',
        borderRadius: '8px', color: 'var(--fg)', padding: '5px 11px', fontSize: '12px',
        cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', whiteSpace: 'nowrap',
        outline: open ? '2px solid #6d28d9' : 'none', outlineOffset: '1px',
      }}>
        <Icon id="calendar" size={11} />
        {MONTH_LABELS[selMo - 1]} de {selYear}
      </button>

      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 6px)', left: 0, zIndex: 300,
          background: 'var(--card)', border: '1px solid var(--border2)',
          borderRadius: '12px', padding: '12px 10px', width: '190px',
          boxShadow: '0 16px 40px rgba(0,0,0,0.55)',
        }}>
          {/* Navegação de ano */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <button onClick={() => setViewYear(y => y - 1)} style={{
              ...btnBase, width: 28, height: 28, padding: 0, fontSize: '16px',
              color: 'var(--muted2)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>‹</button>
            <span style={{ fontWeight: 700, fontSize: '13px', color: 'var(--fg)' }}>{viewYear}</span>
            <button onClick={() => setViewYear(y => y + 1)} style={{
              ...btnBase, width: 28, height: 28, padding: 0, fontSize: '16px',
              color: 'var(--muted2)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>›</button>
          </div>

          {/* Grade de meses */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '3px' }}>
            {MONTH_LABELS.map((m, i) => {
              const mo = i + 1;
              const isSel = viewYear === selYear && mo === selMo;
              return (
                <button key={m} onClick={() => pick(mo)} style={{
                  ...btnBase,
                  background: isSel ? '#6d28d9' : 'transparent',
                  color: isSel ? '#fff' : 'var(--fg)',
                  fontWeight: isSel ? 700 : 400,
                  borderRadius: '6px',
                }}>
                  {m}
                </button>
              );
            })}
          </div>

          {/* Atalho "este mês" */}
          <div style={{ borderTop: '1px solid var(--border2)', marginTop: '10px', paddingTop: '8px', display: 'flex', justifyContent: 'flex-end' }}>
            <button onClick={() => {
              const d = new Date();
              setViewYear(d.getFullYear());
              onChange(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`);
              setOpen(false);
            }} style={{ ...btnBase, width: 'auto', padding: '4px 10px', color: '#8b5cf6', fontWeight: 600, fontSize: '11px' }}>
              Este mês
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Tooltip customizado do gráfico ─────────────────────────────────────────────
function ChartTooltip({ active, payload, label, chartData, months, hoveredCat }) {
  if (!active || !payload?.length) return null;

  const monthIdx = months ? months.findIndex(m => fmtMonth(m) === label) : -1;
  const rawMonth = monthIdx >= 0 ? months[monthIdx] : null;

  // Mostra só a série mais próxima do cursor
  const entries = hoveredCat
    ? payload.filter(p => p.name === hoveredCat)
    : [...payload].sort((a, b) => b.value - a.value);

  if (!entries.length) return null;

  return (
    <div style={{
      background: 'var(--card)', border: '1px solid var(--border2)', borderRadius: '10px',
      padding: '10px 14px', fontSize: '11px', boxShadow: '0 10px 28px rgba(0,0,0,0.5)',
      minWidth: '200px', maxWidth: '300px',
    }}>
      <div style={{ fontWeight: 700, marginBottom: '8px', color: 'var(--muted2)', fontSize: '12px',
        borderBottom: '1px solid var(--border2)', paddingBottom: '6px' }}>
        {label}
      </div>
      {entries.map(p => {
        const seriesItem = chartData?.series?.find(s => s.category === p.name);
        const books = (rawMonth && seriesItem?.booksByMonth?.[rawMonth]) || [];
        return (
          <div key={p.name} style={{ marginBottom: books.length > 0 ? '8px' : '4px' }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between', gap: '14px',
              color: p.color, alignItems: 'center',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: p.color, display: 'inline-block', flexShrink: 0 }} />
                <span style={{ opacity: 0.9 }}>{p.name}</span>
              </div>
              <span style={{ fontWeight: 700 }}>{p.value} <span style={{ opacity: 0.6, fontWeight: 400 }}>unid.</span></span>
            </div>
            {books.length > 0 && (
              <div style={{ marginLeft: '12px', marginTop: '4px', borderLeft: `2px solid ${p.color}30`, paddingLeft: '7px' }}>
                {books.map((b, i) => (
                  <div key={i} style={{
                    display: 'flex', justifyContent: 'space-between', gap: '8px',
                    fontSize: '10px', color: 'var(--muted2)', padding: '1px 0',
                  }}>
                    <span style={{ opacity: 0.85, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.title}</span>
                    <span style={{ fontWeight: 600, color: p.color, opacity: 0.75, flexShrink: 0 }}>{b.units}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Dashboard ──────────────────────────────────────────────────
function DashboardTab() {
  const [chartData,    setChartData]    = useState(null);
  const [chartLoading, setChartLoading] = useState(true);
  const [fromMonth,    setFromMonth]    = useState(defaultFrom);
  const [toMonth,      setToMonth]      = useState(defaultTo);
  const [visibleCats,  setVisibleCats]  = useState(null);
  const [hoveredCat,   setHoveredCat]   = useState(null);
  const [kpis,         setKpis]         = useState(null);

  useEffect(() => {
    setChartLoading(true);
    Promise.all([
      request(`/api/admin/sales-by-category?from=${fromMonth}&to=${toMonth}`),
      request(`/api/admin/dashboard-kpis?from=${fromMonth}&to=${toMonth}`),
    ])
      .then(([chartResp, kpisResp]) => {
        setChartData(chartResp);
        setVisibleCats(new Set(chartResp.categories));
        setKpis(kpisResp);
      })
      .catch(() => { setChartData(null); setKpis(null); })
      .finally(() => setChartLoading(false));
  }, [fromMonth, toMonth]);

  function toggleCat(cat) {
    setVisibleCats(prev => {
      const s = new Set(prev);
      if (s.has(cat)) { if (s.size > 1) s.delete(cat); }
      else s.add(cat);
      return s;
    });
  }

  // Transforma dados para o formato do Recharts: [{month:'Mai/25', 'Marvel Comics':8, ...}, ...]
  const chartPoints = useMemo(() => {
    if (!chartData?.months) return [];
    const { months, series } = chartData;
    return months.map((m, i) => {
      const pt = { month: fmtMonth(m) };
      series.forEach(s => { pt[s.category] = s.data[i] || 0; });
      return pt;
    });
  }, [chartData]);

  // Categorias ordenadas por volume total (maior → menor) para a legenda fazer sentido
  const sortedCats = useMemo(() => {
    if (!chartData?.series) return [];
    return [...chartData.series]
      .sort((a, b) => b.data.reduce((s, v) => s + v, 0) - a.data.reduce((s, v) => s + v, 0))
      .map(s => s.category);
  }, [chartData]);

  const allOn = sortedCats.length > 0 && sortedCats.every(c => visibleCats?.has(c));

  function toggleAll() {
    setVisibleCats(allOn ? new Set([sortedCats[0]]) : new Set(sortedCats));
  }

  const activeSeries = useMemo(() => {
    if (!chartData?.series) return [];
    // Preserva a ordem de sortedCats para consistência com a legenda
    return sortedCats
      .map(cat => chartData.series.find(s => s.category === cat))
      .filter(s => s && (visibleCats ? visibleCats.has(s.category) : true));
  }, [chartData, visibleCats, sortedCats]);

  // Máximo do eixo Y para o domain explícito
  const yMax = useMemo(() => {
    if (!chartPoints.length || !activeSeries.length) return 10;
    const vals = chartPoints.flatMap(pt => activeSeries.map(s => pt[s.category] || 0));
    const raw = Math.max(1, ...vals);
    return Math.ceil(raw / 5) * 5;
  }, [chartPoints, activeSeries]);

  return (
    <div>
      {/* ── KPIs ─────────────────────────────────────────────── */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label"><Icon id="dollar" size={12} /> Receita no Período</div>
          <div className="stat-val" style={{ color: 'var(--green)' }}>
            {kpis ? `R$${(kpis.revenue / 1000).toFixed(1)}k` : '—'}
          </div>
          <div className="stat-sub" style={{ color: 'var(--muted)' }}>
            {kpis ? `R$${kpis.revenue.toFixed(2).replace('.', ',')}` : 'carregando...'}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label"><Icon id="clipboard" size={12} /> Pedidos</div>
          <div className="stat-val" style={{ color: 'var(--blue)' }}>
            {kpis ? kpis.orders : '—'}
          </div>
          <div className="stat-sub" style={{ color: 'var(--muted)' }}>
            {kpis ? `no período selecionado` : 'carregando...'}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label"><Icon id="users" size={12} /> Clientes Compradores</div>
          <div className="stat-val" style={{ color: 'var(--purple)' }}>
            {kpis ? kpis.activeCustomers : '—'}
          </div>
          <div className="stat-sub" style={{ color: 'var(--muted)' }}>
            {kpis ? `compraram no período` : 'carregando...'}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label"><Icon id="trend" size={12} /> Ticket Médio</div>
          <div className="stat-val" style={{ color: 'var(--yellow)' }}>
            {kpis ? `R$${kpis.avgTicket.toFixed(2).replace('.', ',')}` : '—'}
          </div>
          <div className="stat-sub" style={{ color: 'var(--muted)' }}>
            {kpis ? `por pedido` : 'carregando...'}
          </div>
        </div>
      </div>

      {/* ── Gráfico ───────────────────────────────────────────── */}
      <div className="chart-wrap" style={{ marginBottom: '18px' }}>

        {/* Cabeçalho: título + filtros de período + botão CSV */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
          <div className="chart-title" style={{ fontSize: '13px' }}>
            <Icon id="trend" size={14} /> Vendas por Categoria por Mês
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <MonthPicker value={fromMonth} onChange={setFromMonth} />
            <span style={{ color: 'var(--muted)', fontSize: '13px' }}>→</span>
            <MonthPicker value={toMonth} onChange={setToMonth} />
            <button className="btn-sm" title="Exportar CSV para Power BI"
              onClick={() => window.open(`/api/admin/sales-export.csv?from=${fromMonth}&to=${toMonth}`, '_blank')}
              style={{ padding: '5px 11px' }}>
              <Icon id="file" size={10} /> CSV
            </button>
          </div>
        </div>

        {/* Filtros de categoria — ordenados por volume (maior → menor) */}
        {sortedCats.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px', alignItems: 'center' }}>

            {/* Botão "Todas / Limpar" */}
            <button onClick={toggleAll} style={{
              display: 'flex', alignItems: 'center', gap: '5px',
              background: allOn ? '#6d28d922' : 'transparent',
              border: `1px solid ${allOn ? '#6d28d9' : 'var(--border2)'}`,
              borderRadius: '20px', padding: '4px 12px',
              fontSize: '11px', cursor: 'pointer',
              color: allOn ? '#8b5cf6' : 'var(--muted)',
              fontWeight: 600, transition: 'all 0.14s', outline: 'none',
            }}>
              {allOn ? '✕ Limpar' : '✓ Todas'}
            </button>

            <span style={{ width: 1, height: 18, background: 'var(--border2)', margin: '0 2px', flexShrink: 0 }} />

            {sortedCats.map(cat => {
              const on = visibleCats ? visibleCats.has(cat) : true;
              const c  = CAT_COLORS[cat] || '#888';
              return (
                <button key={cat} onClick={() => toggleCat(cat)} style={{
                  display: 'flex', alignItems: 'center', gap: '6px',
                  background: on ? `${c}18` : 'transparent',
                  border: `1px solid ${on ? c + '90' : 'var(--border2)'}`,
                  borderRadius: '20px', padding: '4px 12px 4px 8px',
                  fontSize: '11px', cursor: 'pointer',
                  color: on ? c : 'var(--muted)',
                  fontWeight: on ? 600 : 400,
                  opacity: on ? 1 : 0.45,
                  transition: 'all 0.14s', outline: 'none',
                }}>
                  <span style={{
                    width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                    background: on ? c : 'var(--muted2)',
                    boxShadow: on ? `0 0 0 3px ${c}30` : 'none',
                    transition: 'all 0.14s',
                  }} />
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        {/* Área do gráfico */}
        {chartLoading ? (
          <div style={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)', fontSize: '13px' }}>
            Carregando dados...
          </div>
        ) : chartPoints.length === 0 ? (
          <div style={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)', fontSize: '13px' }}>
            Sem dados no período selecionado
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart
              data={chartPoints}
              margin={{ top: 36, right: 8, bottom: 0, left: -18 }}
              onMouseLeave={() => setHoveredCat(null)}
            >
              <CartesianGrid stroke="rgba(255,255,255,0.045)" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 10, fill: 'var(--muted)', fontFamily: 'inherit' }}
                axisLine={false} tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={[0, yMax]}
                tick={{ fontSize: 9, fill: 'var(--muted)', fontFamily: 'inherit' }}
                axisLine={false} tickLine={false}
                width={32}
              />
              <Tooltip
                content={(props) => <ChartTooltip {...props} chartData={chartData} months={chartData?.months} hoveredCat={hoveredCat} />}
                cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1, strokeDasharray: '4 3' }}
              />
              {activeSeries.map(s => {
                const color = CAT_COLORS[s.category] || '#888';
                return (
                  <Line
                    key={s.category}
                    type="monotone"
                    dataKey={s.category}
                    stroke={color}
                    strokeWidth={hoveredCat === s.category ? 3 : 2}
                    strokeOpacity={hoveredCat && hoveredCat !== s.category ? 0.35 : 1}
                    dot={{ r: 3, strokeWidth: 2, stroke: 'var(--bg)', fill: color }}
                    activeDot={(props) => (
                      <g>
                        {/* círculo transparente grande = área de clique fácil (36px de diâmetro) */}
                        <circle cx={props.cx} cy={props.cy} r={18}
                          fill="transparent" stroke="none"
                          onMouseEnter={() => setHoveredCat(s.category)} />
                        {/* círculo visual */}
                        <circle cx={props.cx} cy={props.cy} r={hoveredCat === s.category ? 6 : 4}
                          fill={color} stroke="var(--bg)" strokeWidth={2}
                          onMouseEnter={() => setHoveredCat(s.category)} />
                      </g>
                    )}
                    isAnimationActive={false}
                    onMouseEnter={() => setHoveredCat(s.category)}
                  >
                    <LabelList
                      dataKey={s.category}
                      content={(lp) => {
                        if (hoveredCat !== s.category || !lp.value) return null;
                        const val = String(lp.value);
                        const lw = Math.max(val.length * 6 + 12, 26);
                        return (
                          <g>
                            <rect x={lp.x - lw / 2} y={lp.y - 22} width={lw} height={16} rx={4} fill={color} opacity={0.92} />
                            <text x={lp.x} y={lp.y - 14} textAnchor="middle" dominantBaseline="middle" fill="#fff" fontSize={10} fontWeight="700">{val}</text>
                          </g>
                        );
                      }}
                    />
                  </Line>
                );
              })}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ── Tabelas ───────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div className="tbl-card">
          <div className="tbl-header"><div className="tbl-title"><Icon id="flame" size={14} /> Top Produtos</div></div>
          <table className="data-table"><thead><tr><th>Produto</th><th>Vendas</th><th>Receita</th></tr></thead>
            <tbody>
              {kpis?.topProducts?.length
                ? kpis.topProducts.map((p, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: 700, fontSize: '11px' }}>{p.title}</td>
                      <td>{p.sales}</td>
                      <td style={{ color: 'var(--yellow)', fontWeight: 700 }}>R${Number(p.revenue).toFixed(2).replace('.', ',')}</td>
                    </tr>
                  ))
                : <tr><td colSpan={3} style={{ color: 'var(--muted)', textAlign: 'center' }}>Sem dados no período</td></tr>
              }
            </tbody>
          </table>
        </div>
        <div className="tbl-card">
          <div className="tbl-header"><div className="tbl-title"><Icon id="users" size={14} /> Melhores Clientes</div></div>
          <table className="data-table"><thead><tr><th>Cliente</th><th>Pedidos</th><th>Total</th></tr></thead>
            <tbody>
              {kpis?.topCustomers?.length
                ? kpis.topCustomers.map((cl, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: 700, fontSize: '11px' }}>{cl.name}</td>
                      <td>{cl.orders}</td>
                      <td style={{ color: 'var(--yellow)', fontWeight: 700 }}>R${Number(cl.spent).toFixed(2).replace('.', ',')}</td>
                    </tr>
                  ))
                : <tr><td colSpan={3} style={{ color: 'var(--muted)', textAlign: 'center' }}>Sem dados no período</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Customers Tab ──────────────────────────────────────────────
function CustomersTab() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [blockCpf, setBlockCpf] = useState('');
  const [blockReason, setBlockReason] = useState('');

  function loadCustomers() {
    setLoading(true);
    request('/api/clientes')
      .then(data => setCustomers(data || []))
      .catch(() => setCustomers(DEMO_CUSTOMERS))
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadCustomers(); }, []);

  async function handleToggleStatus(id, currentlyActive) {
    const novoStatus = currentlyActive ? 'INATIVO' : 'ATIVO';
    try {
      await request(`/api/clientes/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: novoStatus }),
      });
      setCustomers(prev => prev.map(c => c.id === id ? { ...c, active: !currentlyActive } : c));
      toast.success(currentlyActive ? 'Cliente inativado!' : 'Cliente ativado!');
    } catch {
      toast.error('Erro ao alterar status do cliente');
    }
  }

  async function handleBlock() {
    if (!blockCpf) { toast.error('Informe o CPF'); return; }
    try {
      await blockCPFAdmin(blockCpf.replace(/\D/g, ''), blockReason || 'Bloqueio administrativo');
      toast.success('CPF bloqueado!');
      setBlockCpf(''); setBlockReason('');
    } catch { toast.error('Erro ao bloquear CPF'); }
  }

  const q = search.toLowerCase();
  const filtered = customers.filter(c =>
    !q ||
    c.name?.toLowerCase().includes(q) ||
    c.email?.toLowerCase().includes(q) ||
    c.cpf?.includes(q)
  );

  if (loading) return <div style={{ color: 'var(--muted)', fontSize: '12px' }}>Carregando...</div>;

  return (
    <>
      <div className="tbl-card" style={{ marginBottom: '16px' }}>
        <div className="tbl-header">
          <div className="tbl-title"><Icon id="users" size={14} /> Clientes ({filtered.length})</div>
          <input
            className="form-input"
            placeholder="Buscar nome, e-mail ou CPF..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ padding: '5px 10px', fontSize: '11px', width: '220px' }}
          />
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Nome</th><th>E-mail</th><th>CPF</th><th>Saldo</th><th>Rank</th><th>Status</th><th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0
              ? <tr><td colSpan={7} style={{ color: 'var(--muted)', textAlign: 'center', padding: '20px' }}>Nenhum cliente encontrado</td></tr>
              : filtered.map(cl => (
                <tr key={cl.id}>
                  <td style={{ fontWeight: 700 }}>{cl.name}</td>
                  <td style={{ color: 'var(--muted2)', fontSize: '11px' }}>{cl.email}</td>
                  <td style={{ color: 'var(--muted)', fontSize: '11px' }}>{cl.cpf || '—'}</td>
                  <td style={{ fontSize: '11px', fontWeight: 700, color: 'var(--blue)' }}>
                    R${Number(cl.balance || 0).toFixed(2).replace('.', ',')}
                  </td>
                  <td><span style={{ fontSize: '10px', fontWeight: 700, color: RANK_COLORS[cl.rank] || '#888' }}>{cl.rank || '—'}</span></td>
                  <td>
                    <span style={{
                      fontSize: '10px', fontWeight: 700, padding: '2px 7px', borderRadius: '5px',
                      background: cl.active ? 'rgba(78,204,163,0.12)' : 'rgba(107,114,128,0.12)',
                      color: cl.active ? 'var(--green)' : 'var(--muted)'
                    }}>
                      {cl.active ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '3px' }}>
                      {cl.active
                        ? <button className="btn-sm danger" title="Inativar cliente" onClick={() => handleToggleStatus(cl.id, true)}>
                            <Icon id="ban" size={10} /> Inativar
                          </button>
                        : <button className="btn-sm success" title="Ativar cliente" onClick={() => handleToggleStatus(cl.id, false)}>
                            <Icon id="check" size={10} /> Ativar
                          </button>
                      }
                    </div>
                  </td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>
      <div className="tbl-card">
        <div className="tbl-header"><div className="tbl-title"><Icon id="ban" size={14} /> Bloquear CPF</div></div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', padding: '8px 0' }}>
          <input className="form-input" placeholder="CPF (000.000.000-00)" value={blockCpf} onChange={e => setBlockCpf(e.target.value)} style={{ padding: '6px 10px', fontSize: '11px', width: '180px' }} />
          <input className="form-input" placeholder="Motivo" value={blockReason} onChange={e => setBlockReason(e.target.value)} style={{ padding: '6px 10px', fontSize: '11px', flex: 1 }} />
          <button className="btn-sm danger" onClick={handleBlock}><Icon id="ban" size={10} /> Bloquear</button>
        </div>
      </div>
    </>
  );
}

// ── Coupons Tab ────────────────────────────────────────────────
function AdminCouponsTab() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listarCuponsAdmin()
      .then(data => setCoupons(data || []))
      .catch(() => setCoupons([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ color: 'var(--muted)', fontSize: '12px' }}>Carregando...</div>;

  return (
    <div className="tbl-card">
      <div className="tbl-header"><div className="tbl-title"><Icon id="ticket" size={14} /> Cupons ({coupons.length})</div></div>
      {coupons.length === 0
        ? <div style={{ color: 'var(--muted)', fontSize: '12px', padding: '16px 0' }}>Nenhum cupom cadastrado.</div>
        : <table className="data-table">
          <thead><tr><th>Código</th><th>Tipo</th><th>Desconto</th><th>Descr.</th><th>Validade</th><th>Status</th></tr></thead>
          <tbody>
            {coupons.map(c => (
              <tr key={c.id || c.code}>
                <td style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, color: 'var(--yellow)' }}>{c.code}</td>
                <td style={{ fontSize: '11px' }}>{c.discountType || c.type || '—'}</td>
                <td style={{ fontWeight: 700 }}>{c.discount}{(c.discountType || '').includes('PERC') ? '%' : ''}</td>
                <td style={{ fontSize: '11px', color: 'var(--muted2)' }}>{c.description || '—'}</td>
                <td style={{ fontSize: '11px', color: 'var(--muted)' }}>{c.expirationDate || '—'}</td>
                <td><span style={{ fontSize: '10px', padding: '2px 7px', borderRadius: '5px', background: c.active !== false ? 'rgba(78,204,163,0.12)' : 'rgba(107,114,128,0.12)', color: c.active !== false ? 'var(--green)' : 'var(--muted)', fontWeight: 700 }}>{c.active !== false ? 'Ativo' : 'Inativo'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    </div>
  );
}

// ── Returns Tab ────────────────────────────────────────────────
const RETURN_STATUS_DISPLAY = {
  'EM_TROCA':         { label: 'Solicitada',         cls: 's-processing' },
  'TROCA_AUTORIZADA': { label: 'Aguard. Devolução',  cls: 's-approved'   },
  'TROCADO':          { label: 'Concluída',           cls: 's-delivered'  },
  'TROCA_NEGADA':     { label: 'Negada',              cls: 's-exchange'   },
};

const EXCHANGE_STATUSES = ['EM_TROCA', 'TROCA_AUTORIZADA', 'TROCADO', 'TROCA_NEGADA'];

function ReturnsAdminTab() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  function loadReturns() {
    setLoading(true);
    request('/api/orders')
      .then(data => {
        const all = data || [];
        setOrders(all.filter(o => EXCHANGE_STATUSES.includes((o.status || '').toUpperCase())));
      })
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadReturns(); }, []);

  async function patchStatus(orderId, status) {
    return request(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async function handleAccept(orderId) {
    try {
      await patchStatus(orderId, 'TROCA_AUTORIZADA');
      toast.success('Troca autorizada! Aguardando devolução do produto.');
      loadReturns();
    } catch {
      toast.error('Erro ao autorizar troca');
    }
  }

  async function handleConfirmReceived(orderId) {
    try {
      await patchStatus(orderId, 'TROCADO');
      toast.success('Recebimento confirmado! Cupom de troca gerado para o cliente.');
      loadReturns();
    } catch {
      toast.error('Erro ao confirmar recebimento');
    }
  }

  async function handleDeny(orderId) {
    try {
      await patchStatus(orderId, 'TROCA_NEGADA');
      toast.success('Troca negada.');
      loadReturns();
    } catch {
      toast.error('Erro ao negar troca');
    }
  }

  if (loading) return <div style={{ color: 'var(--muted)', fontSize: '12px' }}>Carregando...</div>;

  return (
    <div className="tbl-card">
      <div className="tbl-header">
        <div className="tbl-title"><Icon id="refresh" size={14} /> Trocas & Devoluções ({orders.length})</div>
        <button className="btn-sm" onClick={loadReturns}><Icon id="refresh" size={10} /> Atualizar</button>
      </div>
      {orders.length === 0
        ? <div style={{ color: 'var(--muted)', fontSize: '12px', padding: '16px 0' }}>Nenhuma solicitação de troca/devolução encontrada.</div>
        : <table className="data-table">
          <thead><tr><th>Pedido</th><th>Cliente</th><th>Total</th><th>Pagamento</th><th>Status</th><th>Data</th><th>Ações Admin</th></tr></thead>
          <tbody>
            {orders.map(o => {
              const st = (o.status || '').toUpperCase();
              const disp = RETURN_STATUS_DISPLAY[st] || { label: o.status, cls: 's-processing' };
              return (
                <tr key={o.id}>
                  <td style={{ fontWeight: 700, color: 'var(--yellow)', fontSize: '11px' }}>#WS-{String(o.id).padStart(4, '0')}</td>
                  <td style={{ fontSize: '11px', fontWeight: 700 }}>{o.customerName || o.customerId || '—'}</td>
                  <td style={{ fontWeight: 700, color: 'var(--yellow)' }}>R${(o.total || 0).toFixed(2).replace('.', ',')}</td>
                  <td style={{ fontSize: '11px' }}>{o.paymentMethod || '—'}</td>
                  <td><span className={`order-status ${disp.cls}`}>{disp.label}</span></td>
                  <td style={{ fontSize: '11px', color: 'var(--muted)' }}>{o.createdAt ? new Date(o.createdAt).toLocaleDateString('pt-BR') : '—'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '3px', flexWrap: 'wrap' }}>
                      {st === 'EM_TROCA' && (
                        <>
                          <button className="btn-sm success" title="Autorizar troca e aguardar devolução" onClick={() => handleAccept(o.id)}>
                            <Icon id="check" size={10} /> Aceitar
                          </button>
                          <button className="btn-sm danger" title="Negar a solicitação de troca" onClick={() => handleDeny(o.id)}>
                            <Icon id="ban" size={10} /> Negar
                          </button>
                        </>
                      )}
                      {st === 'TROCA_AUTORIZADA' && (
                        <>
                          <button className="btn-sm" title="Confirmar recebimento do produto devolvido — gera cupom de troca" onClick={() => handleConfirmReceived(o.id)}>
                            <Icon id="check" size={10} /> Confirmar Recebimento
                          </button>
                          <button className="btn-sm danger" title="Recusar a troca após autorização" onClick={() => handleDeny(o.id)}>
                            <Icon id="ban" size={10} /> Recusar
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      }
    </div>
  );
}

// ── Products Tab ───────────────────────────────────────────────
function ProductsTab({ products }) {
  const [search, setSearch] = useState('');
  const filtered = (products || []).filter(p => !search || p.title?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="tbl-card">
      <div className="tbl-header">
        <div className="tbl-title"><Icon id="warehouse" size={14} /> Produtos ({filtered.length})</div>
        <input className="form-input" placeholder="Buscar produto..." value={search} onChange={e => setSearch(e.target.value)} style={{ padding: '5px 10px', fontSize: '11px', width: '200px' }} />
      </div>
      <table className="data-table">
        <thead><tr><th>Produto</th><th>Autor</th><th>Categoria</th><th>Preço</th><th>Estoque</th></tr></thead>
        <tbody>
          {filtered.map(p => (
            <tr key={p.id}>
              <td style={{ fontWeight: 700, fontSize: '11px' }}>{p.title}</td>
              <td style={{ fontSize: '11px', color: 'var(--muted2)' }}>{p.author}</td>
              <td style={{ fontSize: '11px' }}>{p.cat}</td>
              <td style={{ fontWeight: 700, color: 'var(--yellow)' }}>R${p.price?.toFixed(2).replace('.', ',')}</td>
              <td>
                <span style={{ fontSize: '10px', fontWeight: 700, color: p.stock > 5 ? 'var(--green)' : p.stock > 0 ? 'var(--orange)' : 'var(--red)' }}>
                  {p.stock || 0}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── AI Tab ─────────────────────────────────────────────────────
function AITab({ products }) {
  const insights = [
    { icon: 'trend', color: 'var(--yellow)', title: 'Alta Demanda', text: 'Berserk Vol.41 e One Piece Vol.105 estão com alta procura. Considere reposição de estoque.' },
    { icon: 'users', color: 'var(--purple)', title: 'Segmento VIP', text: '23% dos clientes Gold/Platinum respondem por 61% da receita. Campanhas personalizadas têm alto ROI.' },
    { icon: 'tag', color: 'var(--green)', title: 'Cupons Efetivos', text: 'Cupons de 15% têm conversão 2x maior que cupons de 10%. Ajuste sua estratégia de promoções.' },
    { icon: 'refresh', color: 'var(--orange)', title: 'Padrão de Trocas', text: '40% das trocas ocorrem em produtos da categoria Mangá. Revisar processo de embalagem.' },
    { icon: 'star', color: 'var(--blue)', title: 'Retenção', text: 'Clientes que compram 3+ vezes têm LTV 5x maior. Campanhas de reengajamento pós-2ª compra são recomendadas.' },
  ];

  return (
    <div>
      <div style={{ fontFamily: "'Bangers',cursive", fontSize: '18px', letterSpacing: '2px', marginBottom: '14px', color: 'var(--purple)', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Icon id="zap" size={16} style={{ color: 'var(--purple)' }} /> IA & INSIGHTS
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: '12px' }}>
        {insights.map((ins, i) => (
          <div key={i} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <Icon id={ins.icon} size={16} style={{ color: ins.color }} />
              <span style={{ fontWeight: 700, fontSize: '13px' }}>{ins.title}</span>
            </div>
            <div style={{ fontSize: '12px', color: 'var(--muted2)', lineHeight: 1.6 }}>{ins.text}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Reports Tab ────────────────────────────────────────────────
function ReportsTab() {
  const reports = [
    { label: 'Relatório de Vendas - Janeiro 2025', size: '245 KB', date: '31/01/2025' },
    { label: 'Relatório de Clientes - Q4 2024',    size: '182 KB', date: '31/12/2024' },
    { label: 'Análise de Estoque - Janeiro 2025',  size: '98 KB',  date: '28/01/2025' },
    { label: 'Relatório de Trocas - 2024',         size: '134 KB', date: '31/12/2024' },
  ];
  return (
    <div className="tbl-card">
      <div className="tbl-header"><div className="tbl-title"><Icon id="trend" size={14} /> Relatórios</div></div>
      {reports.map((r, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border2)' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '12px' }}>{r.label}</div>
            <div style={{ fontSize: '10px', color: 'var(--muted)' }}>{r.date} · {r.size}</div>
          </div>
          <button className="btn-sm" onClick={() => toast.success('Download iniciado (simulado)')}><Icon id="save" size={10} /> Baixar</button>
        </div>
      ))}
    </div>
  );
}

// ── Sales Tab ──────────────────────────────────────────────────
function SalesTab() {
  const rows = Array.from({ length: 12 }, (_, i) => {
    const statuses = ['delivered', 'transit', 'processing', 'approved'];
    const pays = ['Visa', 'Mastercard', 'PIX', 'Elo'];
    const s = statuses[i % statuses.length];
    const sub = 80 + (i + 1) * 15;
    const disc = i % 3 === 0 ? sub * 0.1 : 0;
    const total = sub - disc + 12.90;
    const cust = DEMO_CUSTOMERS[i % DEMO_CUSTOMERS.length];
    return { id: `#WS-${4820 + i}`, customer: cust.name, sub, disc, total, pay: pays[i % pays.length], status: s };
  });

  return (
    <div className="tbl-card">
      <div className="tbl-header"><div className="tbl-title"><Icon id="dollar" size={14} /> Registro de Vendas</div></div>
      <table className="data-table">
        <thead><tr><th>Pedido</th><th>Cliente</th><th>Subtotal</th><th>Desconto</th><th>Total</th><th>Pagamento</th><th>Status</th></tr></thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.id}>
              <td style={{ fontWeight: 700, color: 'var(--yellow)', fontSize: '11px' }}>{r.id}</td>
              <td style={{ fontSize: '11px' }}>{r.customer}</td>
              <td style={{ fontSize: '11px' }}>R${r.sub.toFixed(2).replace('.', ',')}</td>
              <td style={{ fontSize: '11px', color: r.disc > 0 ? 'var(--red)' : 'var(--muted)' }}>{r.disc > 0 ? `-R$${r.disc.toFixed(2).replace('.', ',')}` : '—'}</td>
              <td style={{ fontWeight: 700, color: 'var(--yellow)', fontSize: '11px' }}>R${r.total.toFixed(2).replace('.', ',')}</td>
              <td style={{ fontSize: '11px' }}>{r.pay}</td>
              <td><span className={`order-status ${STATUS_CLASS[r.status] || ''}`}>{STATUS_LABELS[r.status] || r.status}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Orders Tab ────────────────────────────────────────────────
const ORDER_STATUS_DISPLAY = {
  'FINALIZADO':          { label: 'Ag. Envio',        cls: 's-processing' },
  'EM_PROCESSAMENTO':    { label: 'Processando',      cls: 's-processing' },
  'AGUARDANDO_PAGAMENTO':{ label: 'Ag. Pagamento',    cls: 's-processing' },
  'PENDING':             { label: 'Processando',      cls: 's-processing' },
  'EM_TRANSPORTE':       { label: 'Em Trânsito',      cls: 's-transit'    },
  'ENTREGUE':            { label: 'Entregue',         cls: 's-delivered'  },
  'EM_TROCA':            { label: 'Em Troca',         cls: 's-exchange'   },
  'TROCA_AUTORIZADA':    { label: 'Troca Autorizada', cls: 's-approved'   },
  'TROCADO':             { label: 'Trocado',          cls: 's-delivered'  },
  'TROCA_NEGADA':        { label: 'Troca Negada',     cls: 's-exchange'   },
};

const INITIAL_STATUSES = ['FINALIZADO', 'EM_PROCESSAMENTO', 'AGUARDANDO_PAGAMENTO', 'PENDING'];

function OrdersTab() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  function loadOrders() {
    setLoading(true);
    request('/api/orders')
      .then(data => setOrders(data || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadOrders(); }, []);

  async function handleSetInTransit(orderId) {
    try {
      await request(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'EM_TRANSPORTE' }),
      });
      toast.success('Pedido marcado como Em Trânsito!');
      loadOrders();
    } catch {
      toast.error('Erro ao atualizar status');
    }
  }

  async function handleConfirmDelivery(orderId) {
    try {
      await request(`/api/orders/${orderId}/complete`, { method: 'PUT', body: JSON.stringify({}) });
      toast.success('Entrega confirmada!');
      loadOrders();
    } catch {
      toast.error('Erro ao confirmar entrega');
    }
  }

  const q = search.toLowerCase();
  const filtered = orders.filter(o =>
    !q ||
    String(o.id).includes(q) ||
    (o.customerName || '').toLowerCase().includes(q) ||
    (o.status || '').toLowerCase().includes(q)
  );

  if (loading) return <div style={{ color: 'var(--muted)', fontSize: '12px' }}>Carregando...</div>;

  return (
    <div className="tbl-card">
      <div className="tbl-header">
        <div className="tbl-title"><Icon id="clipboard" size={14} /> Todos os Pedidos ({filtered.length})</div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <input
            className="form-input"
            placeholder="Buscar ID, cliente, status..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ padding: '5px 10px', fontSize: '11px', width: '220px' }}
          />
          <button className="btn-sm" onClick={loadOrders}><Icon id="refresh" size={10} /> Atualizar</button>
        </div>
      </div>
      {filtered.length === 0
        ? <div style={{ color: 'var(--muted)', fontSize: '12px', padding: '16px 0' }}>Nenhum pedido encontrado.</div>
        : <table className="data-table">
          <thead><tr><th>ID</th><th>Cliente</th><th>Total</th><th>Pagamento</th><th>Status</th><th>Data</th><th>Ações Admin</th></tr></thead>
          <tbody>
            {filtered.map(o => {
              const st = (o.status || '').toUpperCase();
              const disp = ORDER_STATUS_DISPLAY[st] || { label: o.status || '—', cls: 's-processing' };
              return (
                <tr key={o.id}>
                  <td style={{ fontWeight: 700, color: 'var(--yellow)', fontSize: '11px' }}>#WS-{String(o.id).padStart(4, '0')}</td>
                  <td style={{ fontSize: '11px' }}>{o.customerName || o.customerId || '—'}</td>
                  <td style={{ fontWeight: 700, color: 'var(--yellow)' }}>R${(o.total || 0).toFixed(2).replace('.', ',')}</td>
                  <td style={{ fontSize: '11px' }}>{o.paymentMethod || '—'}</td>
                  <td><span className={`order-status ${disp.cls}`}>{disp.label}</span></td>
                  <td style={{ fontSize: '11px', color: 'var(--muted)' }}>{o.createdAt ? new Date(o.createdAt).toLocaleDateString('pt-BR') : '—'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '3px', flexWrap: 'wrap' }}>
                      {INITIAL_STATUSES.includes(st) && (
                        <button className="btn-sm" title="Confirmar pagamento e enviar produto" onClick={() => handleSetInTransit(o.id)}>
                          <Icon id="truck" size={10} /> Em Trânsito
                        </button>
                      )}
                      {st === 'EM_TRANSPORTE' && (
                        <button className="btn-sm success" title="Confirmar que o cliente recebeu o produto" onClick={() => handleConfirmDelivery(o.id)}>
                          <Icon id="check" size={10} /> Confirmar Entrega
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      }
    </div>
  );
}

// ── Main AdminPage ─────────────────────────────────────────────
export default function AdminPage() {
  const [adminAuthed, setAdminAuthed] = useState(false);
  const [passInput, setPassInput] = useState('');
  const [passErr, setPassErr] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const { products } = useProducts();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // Verificar se já tem sessão admin no carregamento
  useEffect(() => {
    verificarAdminSession()
      .then(() => setAdminAuthed(true))
      .catch(() => setAdminAuthed(false));
  }, []);

  async function submitPass() {
    if (!passInput) { toast.error('Informe a senha'); return; }
    setAuthLoading(true);
    try {
      await adminLogin(passInput);
      setAdminAuthed(true);
      toast.success('Acesso de admin concedido!');
      setPassInput('');
    } catch (e) {
      setPassErr('Senha de admin incorreta. Tente novamente.');
      setPassInput('');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogoutAdmin() {
    try {
      await logoutAdmin();
      setAdminAuthed(false);
      navigate('/profile');
    } catch {
      setAdminAuthed(false);
    }
  }

  // ✅ Login screen se não autenticado
  if (!adminAuthed) {
    return (
      <Layout>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
          <div style={{ background: 'var(--card)', border: '1px solid var(--border2)', borderRadius: '16px', padding: '32px 28px', width: '340px', maxWidth: '90vw' }}>
            <div style={{ fontFamily: "'Bangers',cursive", fontSize: '22px', letterSpacing: '2px', color: 'var(--red)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <Icon id="shield" size={20} /> ACESSO RESTRITO
            </div>
            <div style={{ fontSize: '12px', color: 'var(--muted2)', marginBottom: '18px' }}>Painel exclusivo para administradores. Autenticação via backend requerida.</div>
            <div className="input-group">
              <label>Senha de Administrador</label>
              <input type="password" placeholder="Digite a senha" value={passInput}
                onChange={e => { setPassInput(e.target.value); setPassErr(''); }}
                onKeyDown={e => e.key === 'Enter' && submitPass()} autoFocus />
            </div>
            {passErr && <div style={{ fontSize: '11px', color: 'var(--red)', marginTop: '6px' }}>{passErr}</div>}
            <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
              <button className="btn-secondary" style={{ flex: 1, padding: '10px', borderRadius: '9px' }} onClick={() => navigate('/profile')}>Cancelar</button>
              <button className="btn-primary" style={{ flex: 1, background: 'var(--red)' }} onClick={submitPass} disabled={authLoading}><Icon id="lock" size={13} /> {authLoading ? 'Verificando...' : 'Entrar'}</button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  function renderTab() {
    switch (activeTab) {
      case 'dashboard': return <DashboardTab />;
      case 'sales':     return <SalesTab />;
      case 'orders':    return <OrdersTab />;
      case 'returns':   return <ReturnsAdminTab />;
      case 'products':  return <ProductsTab products={products} />;
      case 'customers': return <CustomersTab />;
      case 'coupons':   return <AdminCouponsTab />;
      case 'ai':        return <AITab products={products} />;
      case 'reports':   return <ReportsTab />;
      default:          return null;
    }
  }

  return (
    <Layout>
      <div className="admin-wrap fade-in">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', gridColumn: '1 / -1' }}>
          <div className="admin-badge"><Icon id="shield" size={11} /> ADMIN</div>
          <button className="btn-secondary" style={{ fontSize: '12px' }} onClick={handleLogoutAdmin}>
            <Icon id="logout" size={12} /> Sair do Admin
          </button>
        </div>
        <div className="admin-sidebar">
          <nav>
            {ADMIN_TABS.map(t => (
              <button key={t.id} className={`pmenu-item${activeTab === t.id ? ' active' : ''}`} onClick={() => setActiveTab(t.id)}>
                <span className="pmenu-icon"><Icon id={t.icon} size={14} /></span> {t.label}
              </button>
            ))}
          </nav>
        </div>
        <div id="adminContent" style={{ overflow: 'auto', minWidth: 0 }}>
          {renderTab()}
        </div>
      </div>
    </Layout>
  );
}
