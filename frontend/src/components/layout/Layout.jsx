import Topbar from './Topbar';
import Footer from './Footer';

export default function Layout({ children, hideNav }) {
  return (
    <div className="page-wrapper">
      <Topbar />
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
