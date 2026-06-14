import { useNavigate } from 'react-router-dom';
import Icon from '../ui/Icon';
import { useCart } from '../../contexts/CartContext';
import { useWishlist } from '../../contexts/WishlistContext';
import { formatMoneyBRL } from '../../utils/format';

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWish, isWished } = useWishlist();
  const wished = isWished(product.id);

  const badgeClass = { new: 'badge-new', hot: 'badge-hot', sale: 'badge-sale' };

  return (
    <div className="product-card fade-in" onClick={() => navigate(`/product/${product.id}`)}>
      <div className="product-cover" style={{ background: 'var(--card2)' }}>
        {product.cover ? (
          <img
            src={product.cover}
            alt={product.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={e => { e.target.style.display = 'none'; }}
          />
        ) : (
          <Icon id="book" size={40} style={{ opacity: 0.2 }} />
        )}
        {product.badge && (
          <span className={`product-badge ${badgeClass[product.badge] || ''}`}>
            {product.badge === 'new' ? 'Novo' : product.badge === 'hot' ? 'Hot' : 'Sale'}
          </span>
        )}
        <button
          className="wish-btn-card"
          onClick={e => { e.stopPropagation(); toggleWish(product.id); }}
          style={{ color: wished ? 'var(--red)' : 'var(--muted2)' }}
        >
          <Icon id={wished ? 'heart-fill' : 'heart'} size={12} />
        </button>
      </div>
      <div className="product-info">
        <div className="product-title">{product.title}</div>
        <div className="product-author">{product.author}</div>
        {(product.edition || product.year) && (
          <div style={{ fontSize: '10px', color: 'var(--muted)', marginBottom: '4px', marginTop: '2px' }}>
            {product.edition && <span>{product.edition}</span>}
            {product.edition && product.year && <span> • </span>}
            {product.year && <span>{product.year}</span>}
          </div>
        )}
        <div className="product-bottom">
          <div>
            <span className="product-price">R${product.price.toFixed(2).replace('.', ',')}</span>
            {product.oldPrice && (
              <span className="product-price-old">R${product.oldPrice.toFixed(2).replace('.', ',')}</span>
            )}
          </div>
          <button
            className="add-cart-btn"
            onClick={e => { e.stopPropagation(); addToCart(product); }}
          >
            <Icon id="plus" size={12} />
          </button>
        </div>
      </div>
    </div>
  );
}
