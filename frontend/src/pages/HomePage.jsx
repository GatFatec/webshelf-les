import { useNavigate } from 'react-router-dom';
import { useCallback, useEffect, useRef, useState } from 'react';
import Layout from '../components/layout/Layout';
import ProductCard from '../components/product/ProductCard';
import Icon from '../components/ui/Icon';
import { useProducts } from '../contexts/ProductsContext';
import { CAT_COLOR, CAT_LOGO, CAT_EMOJI } from '../data/categories';
import { fetchBestSellers } from '../services/bookService';

const mapBestSeller = (b) => ({
  id: b.id,
  title: b.title,
  author: b.author,
  price: Number(b.price),
  cover: b.coverUrl,
  badge: b.badge,
  soldQty: b.soldQty,
  cat: b.category || '',
  desc: b.synopsis || '',
  pages: b.pages || '',
  year: b.publicationYear || '',
});

export default function HomePage() {
  const navigate = useNavigate();
  const { products, categories } = useProducts();

  const hot = products.filter(p => p.badge === 'hot').slice(0, 6);
  const newest = products.filter(p => p.badge === 'new').slice(0, 6);
  const onSale = products.filter(p => p.badge === 'sale').slice(0, 6);

  const seedFallback = [...products]
    .filter(p => p.badge === 'hot')
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 5)
    .map(p => ({ ...p, soldQty: null }));

  const [bestSellers, setBestSellers] = useState(null);
  useEffect(() => {
    if (products.length > 0 && bestSellers === null) setBestSellers(seedFallback);
  }, [products]);
  useEffect(() => {
    fetchBestSellers(5)
      .then(data => { if (data?.length) setBestSellers(data.map(mapBestSeller)); })
      .catch(() => {});
  }, []);

  const sellers = bestSellers || [];
  const loopBooks = sellers.length > 1
    ? [sellers[sellers.length - 1], ...sellers, sellers[0]]
    : sellers;
  const [heroIndex, setHeroIndex] = useState(1);
  const [enableTransition, setEnableTransition] = useState(true);
  const windowRef = useRef(null);
  const [windowW, setWindowW] = useState(560);
  const CARD_W = 260;
  const GAP = 42;
  const STEP = CARD_W + GAP;

  useEffect(() => {
    const el = windowRef.current;
    if (!el) return;
    const ro = new ResizeObserver(entries => setWindowW(entries[0].contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (sellers.length <= 1) return undefined;
    const loopLen = sellers.length + 2;
    const timer = setInterval(() => {
      setHeroIndex(current => {
        if (current + 1 >= loopLen) {
          setEnableTransition(false);
          requestAnimationFrame(() => requestAnimationFrame(() => setEnableTransition(true)));
          return 1;
        }
        return current + 1;
      });
    }, 6000);
    return () => clearInterval(timer);
  }, [sellers.length]);

  const activeBook = sellers.length > 0
    ? sellers[(heroIndex - 1 + sellers.length) % sellers.length]
    : null;

  const goToHero = targetIndex => {
    if (sellers.length <= 1) return;
    setEnableTransition(true);
    setHeroIndex(targetIndex);
  };

  return (
    <Layout>
      <div className="page home-page">
        <section className="hero-section fade-in">
          <div className="hero-copy">
            {activeBook ? (
              <>
                <div className="hero-cat-tag">{activeBook.cat}</div>
                <h1>{activeBook.title}</h1>
                <p className="hero-desc">{activeBook.desc}</p>
                <div className="hero-meta-row">
                  <span className="hero-price-big">R${Number(activeBook.price || 0).toFixed(2).replace('.', ',')}</span>
                  <span className="hero-stars-pill"><Icon id="star" size={12} /> {Number(activeBook.rating || 0).toFixed(1)}</span>
                </div>
                <div className="hero-actions">
                  <button className="btn-primary" onClick={() => navigate(`/product/${activeBook.id}`)}>
                    <Icon id="cart" size={13} /> Comprar agora
                  </button>
                  <button className="btn-ghost" onClick={() => navigate('/catalog')}>
                    Ver catálogo <Icon id="arrow-right" size={12} />
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="hero-cat-tag">Quadrinhos &amp; Mangás</div>
                <h1>Seu universo de quadrinhos</h1>
                <p className="hero-desc">Explore centenas de títulos de Marvel, DC, mangás e graphic novels com curadoria premium.</p>
                <div className="hero-actions">
                  <button className="btn-primary" onClick={() => navigate('/catalog')}>
                    Ver catálogo <Icon id="arrow-right" size={13} />
                  </button>
                </div>
              </>
            )}
          </div>

          {activeBook && (
            <div className="hero-book-meta">
              <div className="hero-book-meta-item">
                <span className="hero-book-meta-val">{activeBook.pages}</span>
                <span className="hero-book-meta-label">páginas</span>
              </div>
              <div className="hero-book-meta-sep" />
              <div className="hero-book-meta-item">
                <span className="hero-book-meta-val">{activeBook.year}</span>
                <span className="hero-book-meta-label">ano</span>
              </div>
              <div className="hero-book-meta-sep" />
              <div className="hero-book-meta-item">
                <span className="hero-book-meta-val">{products.length}</span>
                <span className="hero-book-meta-label">títulos</span>
              </div>
            </div>
          )}

          {activeBook && (
            <div className="hero-carousel">
              <div className="hero-carousel-row">
                <button className="hero-carousel-nav left" type="button" onClick={() => goToHero(heroIndex - 1)} aria-label="Livro anterior">
                  <Icon id="arrow-left" size={14} />
                </button>

                <div className="hero-carousel-window" ref={windowRef}>
                  <div
                    className="hero-carousel-track"
                    style={{
                      transform: `translateX(calc(-${heroIndex * STEP}px + ${(windowW - CARD_W) / 2}px))`,
                      transition: enableTransition ? 'transform 0.45s ease' : 'none',
                    }}
                    onTransitionEnd={() => {
                      if (sellers.length <= 1) return;
                      if (heroIndex === 0) {
                        setEnableTransition(false);
                        setHeroIndex(sellers.length);
                        requestAnimationFrame(() => requestAnimationFrame(() => setEnableTransition(true)));
                      } else if (heroIndex === sellers.length + 1) {
                        setEnableTransition(false);
                        setHeroIndex(1);
                        requestAnimationFrame(() => requestAnimationFrame(() => setEnableTransition(true)));
                      }
                    }}
                  >
                    {loopBooks.map((book, index) => {
                      const isActive = index === heroIndex;
                      return (
                        <button
                          key={`${book.id}-${index}`}
                          className={`hero-carousel-card${isActive ? ' active' : ''}`}
                          type="button"
                          onClick={() => navigate(`/product/${book.id}`)}
                        >
                          <div className="hero-carousel-cover-wrap">
                            {book.cover
                              ? <img className="hero-carousel-cover" src={book.cover} alt={book.title} />
                              : <div className="hero-carousel-cover fallback"><Icon id="book" size={48} /></div>
                            }
                          </div>
                          <div className="hero-carousel-body">
                            <div className="hero-carousel-badge">🔥 Mais vendido</div>
                            <div className="hero-carousel-title">{book.title}</div>
                            <div className="hero-carousel-author">{book.author}</div>
                            <div className="hero-carousel-meta">
                              <span className="hero-carousel-price">R${Number(book.price || 0).toFixed(2).replace('.', ',')}</span>
                              <span className="hero-carousel-rating">🔥 {book.soldQty ?? 0} vendidos</span>
                            </div>
                            <div className="hero-carousel-sub">Clique para abrir o destaque do catálogo</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button className="hero-carousel-nav right" type="button" onClick={() => goToHero(heroIndex + 1)} aria-label="Próximo livro">
                  <Icon id="arrow-right" size={14} />
                </button>
              </div>

              <div className="hero-carousel-dots" aria-label="Seleção do carrossel">
                {sellers.map((book, index) => (
                  <button
                    key={book.id}
                    type="button"
                    className={`hero-carousel-dot${heroIndex === index + 1 ? ' active' : ''}`}
                    onClick={() => goToHero(index + 1)}
                    aria-label={`Ver ${book.title}`}
                  />
                ))}
              </div>
            </div>
          )}
        </section>

      </div>

      {/* Mais Vendidos */}
      {hot.length > 0 && (
        <div className="section fade-in">
          <div className="section-header">
            <div className="section-title">
              <span>🔥</span>
              <span>MAIS VENDIDOS</span>
            </div>
            <button className="see-all" onClick={() => navigate('/catalog?badge=hot')}>
              Ver todos <Icon id="arrow-right" size={11} />
            </button>
          </div>
          <div className="product-grid">
            {hot.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}

      {/* Banner */}
      <div className="banner-strip fade-in">
        <div>
          <h3>PROGRAMA DE FIDELIDADE</h3>
          <p>Acumule pontos em cada compra e suba de nível: Bronze → Silver → Gold → Platinum</p>
        </div>
        <button className="btn-primary" onClick={() => navigate('/login')}>
          🏆 Participar
        </button>
      </div>

      {/* Categorias */}
      <div className="section fade-in">
        <div className="section-header">
          <div className="section-title">
            <span>📚</span>
            <span>CATEGORIAS</span>
          </div>
        </div>
        <div className="cat-grid">
          {categories.map(cat => (
            <div key={cat} className="cat-card" onClick={() => navigate(`/catalog?cat=${encodeURIComponent(cat)}`)}>
              <div className="cat-card-icon">
                {CAT_LOGO[cat]
                  ? <img src={CAT_LOGO[cat]} alt={cat} style={{ height: '28px', width: 'auto', objectFit: 'contain' }} />
                  : <span style={{ fontSize: '32px', lineHeight: 1 }}>{CAT_EMOJI[cat] || '📖'}</span>
                }
              </div>
              <div className="cat-card-name">{cat}</div>
              <div className="cat-card-count">{products.filter(p => p.cat === cat).length} títulos</div>
            </div>
          ))}
        </div>
      </div>

      {/* Lançamentos */}
      {newest.length > 0 && (
        <div className="section fade-in">
          <div className="section-header">
            <div className="section-title">
              <span>✨</span>
              <span>LANÇAMENTOS</span>
            </div>
            <button className="see-all" onClick={() => navigate('/catalog?badge=new')}>
              Ver todos <Icon id="arrow-right" size={11} />
            </button>
          </div>
          <div className="product-grid">
            {newest.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}

      {/* Promoções */}
      {onSale.length > 0 && (
        <div className="section fade-in">
          <div className="section-header">
            <div className="section-title">
              <span>🏷️</span>
              <span>PROMOÇÕES</span>
            </div>
            <button className="see-all" onClick={() => navigate('/catalog?badge=sale')}>
              Ver todos <Icon id="arrow-right" size={11} />
            </button>
          </div>
          <div className="product-grid">
            {onSale.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
    </Layout>
  );
}
