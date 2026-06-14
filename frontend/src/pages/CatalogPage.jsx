import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import ProductCard from '../components/product/ProductCard';
import Icon from '../components/ui/Icon';
import { useProducts } from '../contexts/ProductsContext';
import { CAT_COLOR } from '../data/categories';

const PRICE_RANGES = [
  { label: 'Todos',           value: 'all'    },
  { label: 'Até R$ 30',       value: '0-30'   },
  { label: 'R$ 30 – 60',      value: '30-60'  },
  { label: 'Acima de R$ 60',  value: '60-999' },
];

export default function CatalogPage() {
  const { products, categories } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();

  const [sortBy,     setSortBy]     = useState('relevance');
  const [priceRange, setPriceRange] = useState('all');
  const [selCats,    setSelCats]    = useState([]);

  const q     = searchParams.get('q')     || '';
  const badge = searchParams.get('badge') || '';

  function toggleCat(cat) {
    setSelCats(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  }

  function clearAll() {
    setSearchParams({});
    setSelCats([]);
    setPriceRange('all');
    setSortBy('relevance');
  }

  const filtered = useMemo(() => {
    let list = [...products];

    // Busca por texto
    if (q) list = list.filter(p =>
      p.title.toLowerCase().includes(q.toLowerCase()) ||
      p.author.toLowerCase().includes(q.toLowerCase())
    );

    // Badge (lançamento / hot / promoção)
    if (badge) list = list.filter(p => p.badge === badge);

    // Categorias (checkboxes)
    if (selCats.length > 0) list = list.filter(p => selCats.includes(p.cat));

    // Faixa de preço
    if (priceRange !== 'all') {
      const [min, max] = priceRange.split('-').map(Number);
      list = list.filter(p => p.price >= min && p.price <= max);
    }

    // Ordenação
    if      (sortBy === 'price-asc')  list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sortBy === 'new')        list = list.filter(p => p.badge === 'new').concat(list.filter(p => p.badge !== 'new'));
    else if (sortBy === 'name')       list.sort((a, b) => a.title.localeCompare(b.title));

    return list;
  }, [products, q, badge, selCats, priceRange, sortBy]);

  const hasFilters = q || badge || selCats.length > 0 || priceRange !== 'all';

  return (
    <Layout>
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '210px 1fr', minHeight: 0 }}>

        {/* ── Sidebar de Filtros ── */}
        <div style={{ background: 'var(--panel)', borderRight: '1px solid var(--border)', padding: '18px', overflowY: 'auto' }}>
          <div style={{ fontFamily: "'Bangers',cursive", fontSize: '15px', letterSpacing: '1.5px', color: 'var(--yellow)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '7px' }}>
            <Icon id="filter" size={14} /> FILTROS
          </div>

          {/* Categorias */}
          <div style={{ fontSize: '10.5px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '7px' }}>Categoria</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
            {categories.map(cat => {
              const color = CAT_COLOR[cat] || 'var(--yellow)';
              const checked = selCats.includes(cat);
              return (
                <label key={cat} style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '12px', color: checked ? 'var(--text)' : 'var(--muted2)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCat(cat)}
                    style={{ accentColor: color, flexShrink: 0 }}
                  />
                  <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: color, display: 'inline-block', flexShrink: 0 }} />
                    {cat}
                  </span>
                </label>
              );
            })}
          </div>

          {/* Faixa de Preço */}
          <div style={{ fontSize: '10.5px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '7px' }}>Faixa de Preço</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
            {PRICE_RANGES.map(r => (
              <label key={r.value} style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '12px', color: priceRange === r.value ? 'var(--text)' : 'var(--muted2)', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="price"
                  value={r.value}
                  checked={priceRange === r.value}
                  onChange={() => setPriceRange(r.value)}
                  style={{ accentColor: 'var(--yellow)' }}
                />
                {r.label}
              </label>
            ))}
          </div>

          {/* Ordenar */}
          <div style={{ fontSize: '10.5px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '7px' }}>Ordenar por</div>
          <select
            className="form-select"
            style={{ width: '100%', fontSize: '12px' }}
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
          >
            <option value="relevance">Mais Relevantes</option>
            <option value="price-asc">Menor Preço</option>
            <option value="price-desc">Maior Preço</option>
            <option value="new">Lançamentos</option>
            <option value="name">Nome A-Z</option>
          </select>

          {hasFilters && (
            <button className="btn-sm danger" style={{ width: '100%', justifyContent: 'center', marginTop: '14px' }} onClick={clearAll}>
              <Icon id="x" size={10} /> Limpar filtros
            </button>
          )}
        </div>

        {/* ── Grid de Produtos ── */}
        <div style={{ padding: '22px', overflowY: 'auto' }} className="fade-in">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ fontFamily: "'Bangers',cursive", fontSize: '18px', letterSpacing: '2px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Icon id="book" size={16} /> CATÁLOGO
              <span style={{ color: 'var(--muted)', fontSize: '13px', fontFamily: 'Nunito', fontWeight: 700, letterSpacing: 0 }}>
                ({filtered.length} {filtered.length === 1 ? 'título' : 'títulos'})
              </span>
            </div>

            {/* Chips de filtro ativos */}
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {q     && <span style={{ background: 'rgba(255,255,255,0.05)', padding: '3px 10px', borderRadius: '10px', border: '1px solid var(--border2)', fontSize: '11px' }}>"{q}"</span>}
              {badge && <span style={{ background: 'rgba(255,255,255,0.05)', padding: '3px 10px', borderRadius: '10px', border: '1px solid var(--border2)', fontSize: '11px' }}>{badge === 'new' ? 'Lançamentos' : badge === 'hot' ? 'Mais vendidos' : 'Promoções'}</span>}
            </div>
          </div>

          {filtered.length > 0 ? (
            <div className="product-grid">
              {filtered.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon"><Icon id="search" size={56} /></div>
              <div className="empty-title">Nenhum resultado</div>
              <div className="empty-sub">Tente outros filtros ou limpe a seleção</div>
              <button className="btn-primary" style={{ marginTop: '16px' }} onClick={clearAll}>
                <Icon id="refresh" size={14} /> Ver todos
              </button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
