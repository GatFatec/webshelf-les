import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Icon from '../components/ui/Icon';
import { useProducts } from '../contexts/ProductsContext';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products } = useProducts();
  const { addToCart } = useCart();
  const { toggleWish, isWished } = useWishlist();
  const [qty, setQty] = useState(1);

  const product = products.find(p => String(p.id) === String(id));
  const wished = product ? isWished(product.id) : false;

  if (!product) {
    return (
      <Layout>
        <div className="empty-state">
          <div className="empty-icon"><Icon id="book" size={56} /></div>
          <div className="empty-title">Produto não encontrado</div>
          <button className="btn-primary" style={{ marginTop: '16px' }} onClick={() => navigate('/catalog')}>
            Voltar ao catálogo
          </button>
        </div>
      </Layout>
    );
  }

  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : null;

  return (
    <Layout>
      <div className="section fade-in">
        <button className="btn-sm" style={{ marginBottom: '20px' }} onClick={() => navigate(-1)}>
          <Icon id="arrow-left" size={11} /> Voltar
        </button>
        <div className="pd-grid">
          <div>
            <div className="pd-cover">
              {product.cover ? (
                <img src={product.cover} alt={product.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '14px' }}
                  onError={e => { e.target.style.display = 'none'; }} />
              ) : (
                <Icon id="book" size={80} style={{ opacity: 0.15 }} />
              )}
            </div>
          </div>
          <div>
            <div className="pd-category">{product.cat}</div>
            <div className="pd-title">{product.title}</div>
            <div className="pd-author">por {product.author}</div>
            <div className="pd-price-wrap">
              <span className="pd-price">R${product.price.toFixed(2).replace('.', ',')}</span>
              {product.oldPrice && <span className="pd-price-old">R${product.oldPrice.toFixed(2).replace('.', ',')}</span>}
              {discount && <span className="pd-price-badge">-{discount}%</span>}
            </div>

            {/* Meta */}
            <div className="pd-meta">
              {product.genre && <span className="pd-meta-chip"><Icon id="tag" size={11} />{product.genre}</span>}
              {product.edition && <span className="pd-meta-chip"><Icon id="bookmark" size={11} />{product.edition}</span>}
              {product.pages && <span className="pd-meta-chip"><Icon id="file" size={11} />{product.pages} págs.</span>}
              {product.year && <span className="pd-meta-chip"><Icon id="calendar" size={11} />{product.year}</span>}
              {product.rating && (
                <span className="pd-meta-chip" style={{ color: 'var(--yellow)' }}>
                  <Icon id="star" size={11} />{product.rating}
                </span>
              )}
            </div>

            {product.desc && <div className="pd-desc">{product.desc}</div>}

            {/* Qty */}
            <div className="pd-qty">
              <label>Quantidade:</label>
              <div className="qty-ctrl">
                <button className="qty-btn" onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                <span className="qty-val">{qty}</span>
                <button className="qty-btn" onClick={() => setQty(q => Math.min(20, q + 1))}>+</button>
              </div>
            </div>

            <div className="pd-stock">
              {product.stock > 5
                ? <span className="stock-ok"><Icon id="check" size={12} /> Em estoque ({product.stock} un.)</span>
                : product.stock > 0
                ? <span className="stock-low"><Icon id="warn" size={12} /> Últimas unidades ({product.stock} restantes)</span>
                : <span style={{ color: 'var(--red)' }}><Icon id="xcircle" size={12} /> Indisponível</span>
              }
            </div>

            <div className="pd-actions" style={{ marginTop: '16px' }}>
              <button
                className="btn-cart"
                disabled={product.stock === 0}
                onClick={() => addToCart(product, qty)}
              >
                <Icon id="cart" size={14} /> Adicionar ao Carrinho
              </button>
              <button className="btn-wish" onClick={() => toggleWish(product.id)}>
                <Icon id={wished ? 'heart-fill' : 'heart'} size={16} style={{ color: wished ? 'var(--red)' : undefined }} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
