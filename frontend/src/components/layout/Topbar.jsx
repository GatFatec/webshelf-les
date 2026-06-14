import { useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import Icon from '../ui/Icon';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';

export default function Topbar({ onSearch }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartCount } = useCart();
  const { currentUser } = useAuth();
  const [searchVal, setSearchVal] = useState('');

  const isActive = (path) => location.pathname === path;

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate(`/catalog?q=${encodeURIComponent(searchVal.trim())}`);
    }
  };

  return (
    <div className="topbar">
      <div className="logo-wrap" onClick={() => navigate('/')}>
        <div className="logo-sq">WS</div>
        <div className="logo-txt">WebShelf</div>
      </div>
      <form className="searchbar" onSubmit={handleSearch}>
        <input
          placeholder="Buscar quadrinhos, mangás, autores..."
          value={searchVal}
          onChange={e => setSearchVal(e.target.value)}
        />
        <span className="search-icon"><Icon id="search" size={15} /></span>
      </form>
      <div className="topbar-actions">
        <button className={`tbtn${isActive('/') ? ' active-nav' : ''}`} onClick={() => navigate('/')}>
          <Icon id="home" /> Home
        </button>
        <button className={`tbtn${isActive('/catalog') ? ' active-nav' : ''}`} onClick={() => navigate('/catalog')}>
          <Icon id="book" /> Catálogo
        </button>
        <button className={`tbtn${isActive('/wishlist') ? ' active-nav' : ''}`} onClick={() => navigate('/wishlist')}>
          <Icon id="heart" />
        </button>
        <button className={`tbtn${isActive('/profile') || isActive('/login') ? ' active-nav' : ''}`}
          onClick={() => navigate(currentUser ? '/profile' : '/login')}>
          <Icon id="user" />
          {currentUser ? (
            <span className="topbar-user-pill">
              <span>{currentUser.name.split(' ')[0]}</span>
              <span className="topbar-user-balance">R${Number(currentUser.balance || 0).toFixed(2).replace('.', ',')}</span>
            </span>
          ) : 'Login'}
        </button>
        <button className="tbtn cart-btn" onClick={() => navigate('/cart')}>
          <Icon id="cart" />
          {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
        </button>
      </div>
    </div>
  );
}
