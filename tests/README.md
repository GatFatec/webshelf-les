# 🎯 Guia de Uso - Testes Melhorados WEBSHELF

## ✨ Novidades

Os testes foram refatorados para oferecer **opções completas de execução**:

- ✅ **Menu de Seleção**: Escolha qual teste rodar (01-09 ou completo)
- ✅ **Pré-requisitos**: Mostra requisitos antes de cada teste
- ✅ Modo **Automático**: Executa sequência até ao teste selecionado
- ✅ Modo **Manual**: Executa apenas o teste selecionado
- ✅ **API Integration**: Busca dados reais do backend

---

## 📋 Pré-requisitos

1. **Python 3.8+** instalado
2. **Servidor Backend** rodando em `http://localhost:8080`
3. **Servidor Frontend** rodando em `http://localhost:5173`
4. **PostgreSQL** com o usuário de teste criado via backend/API

**Credenciais de teste:**
- Email: `teste@gmail.com`
- Senha: `Teste@123`

---

## 🚀 Instalação de Dependências

```bash
cd "c:\Users\Gastao\Downloads\Projeto LES WEBSHELF_V3\Projeto LES WEBSHELF"

pip install -r tests/requirements.txt
```

---

## 🎮 Executar os Testes

### Opção 1: Fluxo Completo (Recomendado)

```bash
python tests/run_test.py
```

Será exibido um menu para escolher qual teste executar.

### Opção 2: Teste Específico via Unittest

```bash
# Login
python -m unittest tests.test_order_registration.TestOrderRegistration.test_01_login_customer -v

# Adicionar livros
python -m unittest tests.test_order_registration.TestOrderRegistration.test_02_add_book_to_cart -v

# E assim por diante...
```

---

## 💡 Fluxo de Execução

### Passo 1: Menu de Seleção de Teste

```
======================================================================
SELEÇÃO DO TESTE - WEBSHELF
======================================================================

Qual teste você deseja executar?

TESTES INDIVIDUAIS:
  1  - Teste 01: Login do Cliente
  2  - Teste 02: Adicionar Livro(s) ao Carrinho
  3  - Teste 03: Checkout e Pagamento
  4  - Teste 04: Selecionar Endereço de Entrega
  5  - Teste 05: Selecionar Forma de Pagamento
  6  - Teste 06: Preencher Detalhes do Cartão
  7  - Teste 07: Completar Pedido
  8  - Teste 08: Verificar Sucesso do Pedido
  9  - Teste 09: Verificar Data de Entrega Prevista

FLUXO COMPLETO:
  0  - Executar Fluxo Completo (do 01 ao 09)

======================================================================

Escolha uma opção (0-9): 5
✓ Teste 05: Selecionar Forma de Pagamento selecionado
```

### Passo 2: Visualizar Pré-requisitos

```
======================================================================
PRÉ-REQUISITOS - Teste 05: Selecionar Forma de Pagamento
======================================================================

Para executar este teste, você precisa:
  1. Estar na página de checkout
  2. Ter selecionado um endereço de entrega
  3. Ter no mínimo 1 livro no carrinho

======================================================================
```

### Passo 3: Escolher Modo de Execução

```
======================================================================
MODO DE EXECUÇÃO - SELECIONE UMA OPÇÃO
======================================================================
1 - Teste Automático (executa pré-requisitos automaticamente)
2 - Teste Manual (pede inputs no terminal)
======================================================================

Escolha uma opção (1 ou 2): 1

✓ Modo AUTOMÁTICO selecionado
```

---

## 🔄 Modo Automático vs Manual

### Modo Automático (Opção 1)
- ✅ Executa sequência de testes automaticamente
- ✅ Se você selecionar teste 5, ele executa: 1 → 2 → 3 → 4 → 5
- ✅ Usa dados padrão automaticamente
- ✅ Ideal para testar rápido

**Exemplo: Executar até Teste 5**
```
1. Login automático (teste@gmail.com / teste1233)
2. Adiciona livro automaticamente (primeiro disponível)
3. Vai para checkout automaticamente
4. Seleciona endereço padrão automaticamente
5. Você escolhe o método de pagamento (ou usa cartão automático)
```

### Modo Manual (Opção 2)
- ✅ Executa apenas o teste selecionado
- ✅ Você fornece inputs manualmente
- ✅ Presume que você já fez os pré-requisitos manualmente
- ✅ Ideal para testar um cenário específico

**Exemplo: Executar apenas Teste 5 (Manual)**
```
⚠️ IMPORTANTE: Você precisa estar:
  1. Na página de checkout
  2. Com um endereço selecionado
  3. Com 1+ livro no carrinho

Após isso, o teste pede:
  Qual método de pagamento? 1/2/3 (Cartão/Boleto/Pix)
```

---

## 📊 Exemplos Práticos

### Exemplo 1: Testar Menu de Pagamento (Modo Automático)

```bash
python tests/test_order_registration.py
```

Responda:
```
Escolha uma opção (0-9): 5
Escolha uma opção (1 ou 2): 1
```

Resultado:
- ✅ Executa login automático
- ✅ Adiciona livro automaticamente
- ✅ Vai para checkout
- ✅ Seleciona endereço
- ✅ Mostra menu: qual método de pagamento deseja?

---

### Exemplo 2: Testar Dados do Cartão (Modo Manual)

Você está na tela de checkout com tudo pronto.

```bash
python tests/test_order_registration.py
```

Responda:
```
Escolha uma opção (0-9): 6
```

Pré-requisitos exibidos:
```
Para executar este teste, você precisa:
  1. Estar na página de checkout
  2. Ter preenchido todos os dados do cartão
  3. Ter no mínimo 1 livro no carrinho
```

```
Escolha uma opção (1 ou 2): 2
```

Resultado:
- O teste assume que você já está no checkout
- Pede dados do cartão manualmente:
  ```
  Número do cartão: 4532015112830366
  Bandeira (VISA/MASTERCARD): VISA
  Nome do titular: SEU NOME
  Mês de expiração (MM): 12
  Ano de expiração (YYYY): 2025
  CVV: 123
  ```

---

### Exemplo 3: Fluxo Completo

```bash
python tests/test_order_registration.py
```

Responda:
```
Escolha uma opção (0-9): 0
Escolha uma opção (1 ou 2): 1
```

Resultado:
- ✅ Executa do teste 01 ao 09 completamente
- ✅ Tudo automático
- ✅ Cria um pedido com sucesso

---

## 🔧 Configuração Personalizada

Edite `test_utils.py` para mudar:

```python
# Credenciais padrão
class TestConfig:
    def __init__(self):
        self.default_email = "teste@gmail.com"      # ← Alterar aqui
        self.default_password = "teste1233"         # ← Alterar aqui
        self.api_url = "http://localhost:8080/api"  # ← API URL
```

---

## 🐛 Troubleshooting

### "Usuário de teste não existe"
- Crie o usuário de teste no backend/API com:
  - Email: `teste@gmail.com`
  - Senha: `Teste@123`

### "Nenhum livro disponível"
- Verifique se o backend está rodando
- Verifique se há livros cadastrados

### "Erro de conexão com a API"
```bash
# Verificar se backend está rodando
curl http://localhost:8080/api/books
```

### "Teste pulado"
- Significa que em modo manual, você não selecionou aquele teste
- Ou em modo automático, você selecionou um teste anterior

---

## 📁 Estrutura de Arquivos

```
tests/
├── run_test.py                     # Runner com menu interativo
├── test_order_registration.py      # Testes principais
├── test_utils.py                   # Classes de utilidade
├── requirements.txt                # Dependências
├── README.md                       # Este guia
└── QUICK_START.md                  # Guia rápido
```

---

**Versão:** 2.0 | **Última atualização:** 25/04/2026
