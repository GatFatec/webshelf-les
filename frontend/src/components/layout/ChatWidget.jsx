import { useState, useRef, useEffect } from 'react';
import Icon from '../ui/Icon';
import { askGemini } from '../../services/geminiService';
import { useAuth } from '../../contexts/AuthContext';

const FALLBACK_RESPONSES = [
  { kw: ['frete', 'envio', 'entrega', 'prazo'], r: 'Frete grátis para compras acima de R$100! SP Capital: 1-2 dias úteis. Outros estados: 3-7 dias.' },
  { kw: ['troca', 'devolução', 'devolver', 'trocar'], r: 'Você tem 7 dias corridos após o recebimento para solicitar troca ou devolução. Produto deve estar lacrado.' },
  { kw: ['pagamento', 'pagar', 'pix', 'cartão', 'parcel'], r: 'Aceitamos cartão de crédito (até 12x), PIX (5% de desconto) e cupons de troca. Pode dividir em 2 cartões!' },
  { kw: ['cupom', 'desconto', 'promoção'], r: 'Use PROMO10 para 10% ou PROMO20 para 20% de desconto na sua próxima compra!' },
  { kw: ['mangá', 'manga', 'anime', 'japonês'], r: 'Temos uma seleção incrível de mangás: Shonen, Shojo, Seinen e muito mais!' },
  { kw: ['marvel', 'dc', 'herói', 'super-herói', 'quadrinho'], r: 'Grandes títulos de Marvel e DC disponíveis! De clássicos a lançamentos recentes.' },
  { kw: ['conta', 'perfil', 'cadastro', 'login'], r: 'Crie sua conta grátis para rastrear pedidos e acumular pontos no programa de fidelidade!' },
  { kw: ['fidelidade', 'platinum', 'gold', 'silver', 'bronze'], r: 'Programa de fidelidade: Bronze → Silver → Gold → Platinum. Platinum tem frete grátis!' },
];

const INITIAL_MESSAGES = [{
  from: 'bot',
  text: 'Oi! Sou a Shelfy 📚 sua assistente de quadrinhos e mangás da WebShelf! Posso ajudar com catálogo, pedidos, pagamentos e muito mais. Como posso te ajudar hoje?',
}];
const STORAGE_MESSAGES  = 'webshelf_chat_messages';
const STORAGE_HISTORY   = 'webshelf_chat_history';

function loadSession(key, fallback) {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

// ── Mascote Shelfy — Teia de Aranha ────────────────────────────────────────
function ShelfyAvatar({ size = 36 }) {
  const c = 50; // centro
  const r1 = 10, r2 = 20, r3 = 30, r4 = 42; // raios dos anéis
  // 8 direções (0°, 45°, 90°, 135°, 180°, 225°, 270°, 315°)
  const angles = Array.from({ length: 8 }, (_, i) => (i * 45 * Math.PI) / 180);
  const pt = (r, a) => [c + r * Math.cos(a - Math.PI / 2), c + r * Math.sin(a - Math.PI / 2)];
  const stroke = '#a78bfa';
  const sw = 3.5;

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
      {/* Fundo circular roxo — r=50 preenche todo o viewBox */}
      <circle cx={c} cy={c} r="50" fill="#1e1b4b"/>

      {/* Raios do centro até as pontas */}
      {angles.map((a, i) => {
        const [x, y] = pt(r4, a);
        return <line key={`ray-${i}`} x1={c} y1={c} x2={x} y2={y} stroke={stroke} strokeWidth={sw} strokeLinecap="round"/>;
      })}

      {/* Anel 1 */}
      {angles.map((a, i) => {
        const [x1, y1] = pt(r1, a);
        const [x2, y2] = pt(r1, angles[(i + 1) % 8]);
        return <line key={`r1-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth={sw} strokeLinecap="round"/>;
      })}

      {/* Anel 2 */}
      {angles.map((a, i) => {
        const [x1, y1] = pt(r2, a);
        const [x2, y2] = pt(r2, angles[(i + 1) % 8]);
        return <line key={`r2-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth={sw} strokeLinecap="round"/>;
      })}

      {/* Anel 3 */}
      {angles.map((a, i) => {
        const [x1, y1] = pt(r3, a);
        const [x2, y2] = pt(r3, angles[(i + 1) % 8]);
        return <line key={`r3-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth={sw} strokeLinecap="round"/>;
      })}

      {/* Anel 4 (externo) */}
      {angles.map((a, i) => {
        const [x1, y1] = pt(r4, a);
        const [x2, y2] = pt(r4, angles[(i + 1) % 8]);
        return <line key={`r4-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth={sw} strokeLinecap="round"/>;
      })}

      {/* Ponto central */}
      <circle cx={c} cy={c} r="3.5" fill={stroke}/>
    </svg>
  );
}

// Ícones de expand/compress (não existem no sprite)
const ExpandIcon = () => (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor">
    <path d="M1.5 1h4v1.5H3v2.5H1.5V1zm9 0H15v4h-1.5V3h-2.5V1.5zM1.5 10.5H3V13h2.5v1.5H1.5v-4zm10 2.5v-2.5H13V15h-4v-1.5h2.5z"/>
  </svg>
);
const CompressIcon = () => (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor">
    <path d="M5 1v3.5H1.5V3H3V1H5zm6 0h2v2h1.5v1.5H11V1zm-6 9.5H1.5V9H3v2H5v1.5zm6 0V13h-2v1.5h3.5V11H13v-.5z"/>
  </svg>
);

// ── Componente principal ───────────────────────────────────────────────────
export default function ChatWidget() {
  const { currentUser } = useAuth();
  const [open, setOpen]             = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [size, setSize]             = useState({ w: 340, h: 460 });
  const [messages, setMessages]     = useState(() => loadSession(STORAGE_MESSAGES, INITIAL_MESSAGES));
  const [input, setInput]           = useState('');
  const [loading, setLoading]       = useState(false);
  const [history, setHistory]       = useState(() => loadSession(STORAGE_HISTORY, []));

  const messagesRef  = useRef(null);
  const resizing     = useRef(false);
  const resizeOrigin = useRef({ x: 0, y: 0, w: 0, h: 0 });

  // Persiste conversa na sessão
  useEffect(() => { sessionStorage.setItem(STORAGE_MESSAGES, JSON.stringify(messages)); }, [messages]);
  useEffect(() => { sessionStorage.setItem(STORAGE_HISTORY,  JSON.stringify(history));  }, [history]);

  // Auto-scroll
  useEffect(() => {
    if (messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, [messages, open, loading]);

  // Drag-to-resize — o handle fica no canto superior-esquerdo do painel
  useEffect(() => {
    function onMouseMove(e) {
      if (!resizing.current) return;
      const { x, y, w, h } = resizeOrigin.current;
      setSize({
        w: Math.max(280, Math.min(window.innerWidth  - 60,  w + (x - e.clientX))),
        h: Math.max(320, Math.min(window.innerHeight - 120, h + (y - e.clientY))),
      });
    }
    function onMouseUp() {
      resizing.current = false;
      document.body.style.userSelect = '';
    }
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup',   onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup',   onMouseUp);
    };
  }, []);

  function startResize(e) {
    resizing.current = true;
    resizeOrigin.current = { x: e.clientX, y: e.clientY, w: size.w, h: size.h };
    document.body.style.userSelect = 'none';
    e.preventDefault();
    e.stopPropagation();
  }

  // Enviar mensagem
  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setMessages(prev => [...prev, { from: 'user', text }]);
    setInput('');
    setLoading(true);
    try {
      const reply = await askGemini(text, history, currentUser?.id ?? null);
      setHistory(prev => [
        ...prev,
        { role: 'user',  parts: [{ text }] },
        { role: 'model', parts: [{ text: reply }] },
      ]);
      setMessages(prev => [...prev, { from: 'bot', text: reply }]);
    } catch (err) {
      console.error('[Chat]', err);
      setMessages(prev => [...prev, { from: 'bot', text: `⚠️ ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => { if (e.key === 'Enter' && !loading) sendMessage(); };

  const btnStyle = { background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', padding: '4px 5px', borderRadius: '5px', display: 'flex', alignItems: 'center', transition: 'color 0.15s' };

  return (
    <>
      {open && (
        <div
          className={`chatbot-panel${fullscreen ? ' chatbot-fullscreen' : ''}`}
          style={!fullscreen ? { width: size.w, height: size.h } : undefined}
        >
          {/* Handle de redimensionamento — canto superior-esquerdo */}
          {!fullscreen && (
            <div className="chatbot-resize-handle" onMouseDown={startResize} title="Redimensionar" />
          )}

          {/* Cabeçalho */}
          <div className="chatbot-header">
            <div className="chatbot-avatar-wrap">
              <ShelfyAvatar size={36} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="chatbot-name">Shelfy</div>
              <div className="chatbot-status" style={{ color: loading ? 'var(--yellow)' : undefined }}>
                {loading ? 'Digitando...' : 'Online agora'}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
              <button
                style={btnStyle}
                title={fullscreen ? 'Restaurar tamanho' : 'Tela cheia'}
                onClick={() => setFullscreen(f => !f)}
              >
                {fullscreen ? <CompressIcon /> : <ExpandIcon />}
              </button>
              <button style={btnStyle} title="Fechar" onClick={() => setOpen(false)}>
                <Icon id="x" size={14} />
              </button>
            </div>
          </div>

          {/* Mensagens */}
          <div className="chatbot-messages" ref={messagesRef}>
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg ${m.from}`}>{m.text}</div>
            ))}
            {loading && (
              <div className="chat-msg bot chatbot-typing">
                <span/><span/><span/>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="chatbot-input">
            <input
              placeholder="Pergunte à Shelfy..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              disabled={loading}
            />
            <button className="chatbot-send" onClick={sendMessage} disabled={loading}>
              <Icon id="send" size={14} />
            </button>
          </div>
        </div>
      )}

      {/* FAB — mostra a Shelfy quando fechado */}
      <button
        className="chatbot-fab"
        onClick={() => setOpen(o => !o)}
        title={open ? 'Fechar chat' : 'Falar com a Shelfy'}
      >
        {open
          ? <Icon id="x" size={20} />
          : <ShelfyAvatar size={34} />}
      </button>
    </>
  );
}
