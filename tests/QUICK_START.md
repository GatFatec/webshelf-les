# ⚡ Quick Start - Testes WEBSHELF

## 🚀 Setup Inicial (uma vez só)

```bash
# 1. Instalar dependências
pip install -r requirements.txt
```

## ▶️ Rodar Testes

```bash
# Executar testes com menu interativo
python run_test.py
```

Você verá:
```
SELEÇÃO DO TESTE
1-9: Testes individuais
0:   Fluxo completo

Depois: Escolha Automático (1) ou Manual (2)
```

---

## 📋 Estrutura da Pasta

```
tests/
├── run_test.py                    ← Runner com menu interativo
├── test_order_registration.py     ← Testes principais
├── test_utils.py                  ← Classes auxiliares
├── requirements.txt               ← Dependências
├── README.md                       ← Documentação completa
├── QUICK_START.md                 ← Este arquivo
└── .gitignore                      ← Ignora cache
```

---

## 🔑 Credenciais Padrão

```
Email:  teste@gmail.com
Senha:  Teste@123
```

---

## 🆘 Erros Comuns

| Erro | Solução |
|------|---------|
| `ModuleNotFoundError: No module named 'selenium'` | `pip install -r requirements.txt` |
| `Connection refused` | Certifique-se que backend/frontend estão rodando |
| Usuário não existe | Crie o usuário de teste pelo backend/API com email `teste@gmail.com` |

---

## 📖 Documentação Completa

Veja `README.md` para guia detalhado com exemplos.

---

**Última atualização:** 25/04/2026
