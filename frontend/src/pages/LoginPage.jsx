import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Layout from '../components/layout/Layout';
import Icon from '../components/ui/Icon';
import { useAuth } from '../contexts/AuthContext';
import { isValidCPF, isValidPhone, validatePasswordRules } from '../utils/validators';
import { formatPhone, formatCPF, onlyDigits } from '../utils/format';

export default function LoginPage() {
  const [tab, setTab] = useState('login');
  const { login, register } = useAuth();
  const navigate = useNavigate();

  // Login state
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');

  // Register state
  const [regName, setRegName]     = useState('');
  const [regGender, setRegGender] = useState('');
  const [regEmail, setRegEmail]   = useState('');
  const [regCPF, setRegCPF]       = useState('');
  const [regBirth, setRegBirth]   = useState('');
  const [regPhone, setRegPhone]   = useState('');
  const [regPass, setRegPass]     = useState('');
  const [regPass2, setRegPass2]   = useState('');
  const [loading, setLoading]     = useState(false);

  // Password checklist
  const pwChecks = {
    len: (regPass || '').length >= 8,
    up:  /[A-Z]/.test(regPass),
    low: /[a-z]/.test(regPass),
    spc: /[^A-Za-z0-9]/.test(regPass),
  };

  async function handleLogin(e) {
    e.preventDefault();
    if (!email || !pass) return;
    setLoading(true);
    try {
      await login(email, pass);
      navigate('/profile');
    } catch { /* toast shown in context */ } finally { setLoading(false); }
  }

  async function handleRegister(e) {
    e.preventDefault();
    const cpfClean = onlyDigits(regCPF);
    if (!regName || !regEmail || !regPass) { toast.error('Preencha todos os campos obrigatórios'); return; }
    if (!isValidCPF(cpfClean)) { toast.error('CPF inválido'); return; }
    if (!isValidPhone(regPhone)) { toast.error('Telefone inválido'); return; }
    if (regPass !== regPass2) { toast.error('As senhas não conferem'); return; }
    const pw = validatePasswordRules(regPass);
    if (!pw.ok) { toast.error('Senha inválida: ' + pw.errors.join(', ')); return; }
    const phoneDigits = onlyDigits(regPhone);
    setLoading(true);
    try {
      await register({
        name: regName,
        email: regEmail,
        cpf: cpfClean,
        birthDate: regBirth || undefined,
        gender: regGender || undefined,
        phoneType: 'CELULAR',
        phoneDdd: phoneDigits.slice(0, 2),
        phoneNumber: phoneDigits.slice(2),
        password: regPass,
        confirmPassword: regPass2,
      });
      navigate('/profile');
    } catch { /* toast shown in context */ } finally { setLoading(false); }
  }

  return (
    <Layout>
      <div className="auth-wrap fade-in">
        <div className="auth-box">
          <div className="auth-logo"><Icon id="book" size={48} /></div>
          <div className="auth-title">WebShelf</div>
          <div className="auth-sub">{tab === 'login' ? 'Entre para acessar seu universo geek' : 'Crie sua conta grátis'}</div>
          <div className="auth-tabs">
            <button className={`auth-tab${tab === 'login' ? ' active' : ''}`} onClick={() => setTab('login')}>Entrar</button>
            <button className={`auth-tab${tab === 'register' ? ' active' : ''}`} onClick={() => setTab('register')}>Cadastrar</button>
          </div>

          {tab === 'login' ? (
            <form onSubmit={handleLogin}>
              <div className="input-group">
                <label>E-mail</label>
                <input type="email" placeholder="seu@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <div className="input-group">
                <label>Senha</label>
                <input type="password" placeholder="••••••••" value={pass} onChange={e => setPass(e.target.value)} required />
              </div>
              <div style={{ textAlign: 'right', marginBottom: '14px' }}>
                <span style={{ fontSize: '11px', color: 'var(--muted)', cursor: 'pointer' }}>Esqueci minha senha</span>
              </div>
              <button className="btn-auth" type="submit" disabled={loading}>
                <Icon id="rocket" size={14} /> {loading ? 'Entrando...' : 'Entrar'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="input-group">
                  <label>Nome</label>
                  <input placeholder="Seu nome" value={regName} onChange={e => setRegName(e.target.value)} required />
                </div>
                <div className="input-group">
                  <label>Gênero</label>
                  <select value={regGender} onChange={e => setRegGender(e.target.value)}>
                    <option value="">Selecione</option>
                    <option>Masculino</option>
                    <option>Feminino</option>
                    <option>Outro</option>
                    <option>Prefiro não dizer</option>
                  </select>
                </div>
                <div className="input-group">
                  <label>E-mail</label>
                  <input type="email" placeholder="seu@email.com" value={regEmail} onChange={e => setRegEmail(e.target.value)} required />
                </div>
                <div className="input-group">
                  <label>CPF</label>
                  <input
                    placeholder="000.000.000-00"
                    value={regCPF}
                    onChange={e => setRegCPF(formatCPF(e.target.value))}
                    maxLength={14}
                    required
                  />
                </div>
                <div className="input-group">
                  <label>Data de Nasc.</label>
                  <input type="date" value={regBirth} onChange={e => setRegBirth(e.target.value)} />
                </div>
                <div className="input-group">
                  <label>Telefone</label>
                  <input
                    placeholder="(11) 90000-0000"
                    value={regPhone}
                    onChange={e => setRegPhone(formatPhone(e.target.value))}
                    maxLength={15}
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label>Senha</label>
                <input
                  type="password"
                  placeholder="Mín. 8 chars, maiúsc., especial"
                  value={regPass}
                  onChange={e => setRegPass(e.target.value)}
                  required
                />
                {regPass && (
                  <div style={{ marginTop: '7px', padding: '9px 11px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: '8px' }}>
                    <div style={{ fontSize: '10px', color: 'var(--muted)', marginBottom: '5px', fontWeight: 600 }}>Requisitos da senha:</div>
                    {[
                      [pwChecks.len, 'Mínimo 8 caracteres'],
                      [pwChecks.up,  'Uma letra maiúscula'],
                      [pwChecks.low, 'Uma letra minúscula'],
                      [pwChecks.spc, 'Um caractere especial (!@#$...)'],
                    ].map(([ok, txt]) => (
                      <div key={txt} style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '3px', color: ok ? 'var(--green)' : 'var(--muted)' }}>
                        <span style={{ fontSize: '13px' }}>{ok ? '●' : '○'}</span> {txt}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="input-group">
                <label>Confirmar Senha</label>
                <input type="password" placeholder="Repita a senha" value={regPass2} onChange={e => setRegPass2(e.target.value)} required />
              </div>

              <div style={{ background: 'rgba(0,180,216,0.08)', border: '1px solid rgba(0,180,216,0.2)', borderRadius: '8px', padding: '10px 13px', fontSize: '11px', color: 'var(--muted2)', marginBottom: '12px', display: 'flex', alignItems: 'flex-start', gap: '7px' }}>
                <Icon id="pin" size={14} style={{ color: 'var(--blue)', flexShrink: 0, marginTop: '1px' }} />
                <span><strong style={{ color: 'var(--blue)' }}>Endereço obrigatório:</strong> após o cadastro você será solicitado a informar pelo menos 1 endereço de entrega e 1 de cobrança.</span>
              </div>

              <button className="btn-auth" type="submit" disabled={loading}>
                <Icon id="check" size={14} /> {loading ? 'Cadastrando...' : 'Criar Conta'}
              </button>
            </form>
          )}

          <div className="auth-divider">ou</div>
          <div style={{ textAlign: 'center', fontSize: '12px', color: 'var(--muted2)' }}>
            {tab === 'login' ? (
              <span>Não tem conta? <button onClick={() => setTab('register')} style={{ background: 'none', border: 'none', color: 'var(--yellow)', fontWeight: 700, cursor: 'pointer' }}>Cadastre-se</button></span>
            ) : (
              <span>Já tem conta? <button onClick={() => setTab('login')} style={{ background: 'none', border: 'none', color: 'var(--yellow)', fontWeight: 700, cursor: 'pointer' }}>Entrar</button></span>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
