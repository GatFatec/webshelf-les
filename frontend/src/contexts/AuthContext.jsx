import { createContext, useContext, useState, useCallback } from 'react';
import { login as apiLogin, registrar as apiRegistrar, buscarCliente } from '../services/authService';
import { listarCuponsCliente } from '../services/couponService';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);
const STORAGE_KEY = 'webshelf_user';

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(loadStoredUser);

  const loadCoupons = useCallback(async (userId) => {
    if (!userId) return [];
    try {
      const list = await listarCuponsCliente(userId);
      return (list || []).map(c => {
        // Formata a data de expiração
        let expDate = '—';
        if (c.validTo) {
          const d = new Date(c.validTo);
          expDate = d.toLocaleDateString('pt-BR');
        }

        return {
          code: c.code,
          desc: c.description || (c.discountType === 'PERCENTAGE' || c.discountType === 'PERCENTUAL' ? c.discount + '% de desconto' : 'R$' + parseFloat(c.discount).toFixed(2) + ' de desconto'),
          exp: expDate,
          couponType: c.couponType || 'PROMOTIONAL',
          type: (c.discountType === 'PERCENTAGE' || c.discountType === 'PERCENTUAL') ? 'pct' : 'val',
          disc: (c.discountType === 'PERCENTAGE' || c.discountType === 'PERCENTUAL') ? c.discount / 100 : parseFloat(c.discount),
        };
      });
    } catch { return []; }
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      const cl = await apiLogin(email, password);
      const coupons = await loadCoupons(cl.id);
      const user = {
        id: cl.id,
        name: cl.name,
        email: cl.email,
        rank: cl.rank || 'Bronze',
        balance: cl.balance || 0,
        cpf: cl.cpf || '',
        phoneDdd: cl.phoneDdd || '',
        phoneNumber: cl.phoneNumber || '',
        avatarPhoto: cl.avatarPhoto || '',
        profileBannerPhoto: cl.profileBannerPhoto || '',
        coupons,
      };
      setCurrentUser(user);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      toast.success('Login realizado com sucesso!');
      return user;
    } catch (e) {
      toast.error(e.message || 'E-mail ou senha incorretos');
      throw e;
    }
  }, [loadCoupons]);

  const register = useCallback(async (data) => {
    try {
      const cl = await apiRegistrar(data);
      const user = {
        id: cl.id,
        name: cl.name,
        email: cl.email,
        rank: cl.rank || 'Bronze',
        balance: cl.balance || 0,
        avatarPhoto: cl.avatarPhoto || '',
        profileBannerPhoto: cl.profileBannerPhoto || '',
        coupons: [],
      };
      setCurrentUser(user);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      toast.success('Cadastro realizado! Bem-vindo(a) à WebShelf!');
      return user;
    } catch (e) {
      toast.error(e.message || 'Erro ao cadastrar. Verifique os dados.');
      throw e;
    }
  }, []);

  const refreshUser = useCallback(async () => {
    if (!currentUser?.id) return;
    try {
      const cl = await buscarCliente(currentUser.id);
      setCurrentUser(prev => ({ ...prev, ...cl }));
    } catch { /* silently fail */ }
  }, [currentUser]);

  const updateUser = useCallback((patch) => {
    setCurrentUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev, ...patch };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    localStorage.removeItem(STORAGE_KEY);
    toast('Você saiu da sua conta', { icon: '👋' });
  }, []);

  return (
    <AuthContext.Provider value={{ currentUser, login, register, logout, refreshUser, updateUser, loadCoupons }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
