import { useNavigate } from 'react-router-dom';

export default function Footer() {
  const navigate = useNavigate();
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-col">
          <h4>WebShelf</h4>
          <a onClick={() => navigate('/')}>Home</a>
          <a onClick={() => navigate('/catalog')}>Catálogo</a>
          <a onClick={() => navigate('/faq')}>FAQ</a>
        </div>
        <div className="footer-col">
          <h4>Minha Conta</h4>
          <a onClick={() => navigate('/profile')}>Meu Perfil</a>
          <a onClick={() => navigate('/profile?tab=orders')}>Meus Pedidos</a>
          <a onClick={() => navigate('/returns')}>Trocas & Devoluções</a>
        </div>
        <div className="footer-col">
          <h4>Suporte</h4>
          <a onClick={() => navigate('/faq')}>Central de Ajuda</a>
          <a>contato@webshelf.com.br</a>
          <a>(11) 4000-0000</a>
        </div>
        <div className="footer-col">
          <h4>Pagamentos</h4>
          <a>Visa · Mastercard · Amex</a>
          <a>PIX · Boleto</a>
          <a>Parcelamento em até 12x</a>
        </div>
      </div>
      <div className="footer-bottom">
        <span className="footer-logo">WebShelf</span>
        <span className="footer-copy">© 2025 WebShelf — Todos os direitos reservados</span>
      </div>
    </footer>
  );
}
