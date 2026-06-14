import { useNavigate, useSearchParams } from 'react-router-dom';
import { useProducts } from '../../contexts/ProductsContext';

export default function CategoryNav() {
  const { categories } = useProducts();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeCat = searchParams.get('cat') || '';

  const handleClick = (cat) => {
    if (cat === activeCat) navigate('/catalog');
    else navigate(`/catalog?cat=${encodeURIComponent(cat)}`);
  };

  return (
    <nav className="cat-nav">
      <button
        className={`cat-pill${activeCat === '' ? ' active' : ''}`}
        onClick={() => navigate('/catalog')}
      >
        Todos
      </button>
      {categories.map(cat => (
        <button
          key={cat}
          className={`cat-pill${activeCat === cat ? ' active' : ''}`}
          onClick={() => handleClick(cat)}
        >
          {cat}
        </button>
      ))}
    </nav>
  );
}
