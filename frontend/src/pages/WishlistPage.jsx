import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import ProductCard from '../components/product/ProductCard';
import Icon from '../components/ui/Icon';
import { useWishlist } from '../contexts/WishlistContext';
import { useProducts } from '../contexts/ProductsContext';

export default function WishlistPage() {
  const { wishlist } = useWishlist();
  const { products } = useProducts();
  const navigate = useNavigate();
  const wished = products.filter(p => wishlist.includes(p.id));

  return (
    <Layout>
      <div className="section fade-in">
        <div className="section-header">
          <div className="section-title">
            <Icon id="heart-fill" size={18} style={{ color: 'var(--red)' }} />
            <span>MEUS FAVORITOS</span>
          </div>
        </div>
        {wished.length > 0 ? (
          <div className="product-grid">
            {wished.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon"><Icon id="heart" size={56} /></div>
            <div className="empty-title">Lista vazia</div>
            <div className="empty-sub">Adicione itens aos favoritos nas páginas de produto</div>
            <button className="btn-primary" style={{ marginTop: '16px' }} onClick={() => navigate('/catalog')}>
              <Icon id="book" size={14} /> Explorar Catálogo
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
}
