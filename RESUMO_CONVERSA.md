# Resumo da Conversa - Testes Automatizados WEBSHELF

## 🎯 Problema Inicial
O usuário pediu melhorias nos testes automatizados com os seguintes requisitos:
1. Menu de seleção de testes (teste 1-9 ou fluxo completo)
2. Opção de modo automático ou manual para entrada de dados
3. Exibição de pré-requisitos antes de cada teste
4. Limpeza de tela após cada entrada
5. **Importante:** O navegador não deveria fechar a cada teste, mas voltar ao menu

## ✅ Soluções Implementadas

### 1. **Menu de Seleção de Testes**
- Criado sistema de menu interativo em `test_utils.py` (classe `TestConfig`)
- Opções: Teste 01-09 ou Fluxo Completo (0)
- Mostra pré-requisitos de cada teste
- Permite seleção de modo (automático ou manual)

### 2. **Loop Persistente do Navegador**
- Refatorado `run_test.py` para manter o navegador aberto entre testes
- **Antes:** Navegador fechava após cada teste
- **Depois:** Volta ao menu e permite rodar outro teste sem fechar

### 3. **Reutilização de Sessão**
- Criado método `_perform_login()` que verifica se já está logado
- Se já está logado (detecta que URL não contém "login"), pula o login
- Próximos testes reutilizam a mesma sessão

### 4. **Problemas Resolvidos**

#### Problema: Login não funcionava com XPath `contains(text())`
**Causa:** O botão tinha um SVG dentro, então o texto estava em nó child
**Solução:** Seletor que procura por `type="submit"` primeiro, depois pela classe `btn-auth`

#### Problema: API de Login funcionava, mas frontend falhava
**Diagnóstico:** Implementado script `test_login_detailed.py` para testar API diretamente
**Resultado:** ✅ API retorna 200 com sucesso, problema era no frontend/formulário

#### Problema: Teste 02 pulava quando selecionado após teste 01
**Causa:** Lógica de `should_run_test()` muito restritiva + teste 02 chamando teste 01
**Solução:** 
- Simplificada lógica de `should_run_test()`
- Criado método `_perform_login()` reutilizável
- Testes agora chamam `_perform_login()` em vez de chamar outro teste

#### Problema: Teste 01 pulava login na primeira execução
**Causa:** localStorage/sessionStorage retinha dados de sessão anterior
**Solução:** `setUp()` agora limpa:
- Cookies com `delete_all_cookies()`
- localStorage com `window.localStorage.clear()`
- sessionStorage com `window.sessionStorage.clear()`

## 📁 Arquivos Modificados/Criados

### Criados:
1. **test_utils.py**
   - `TestConfig` - Gerencia seleção de testes, pré-requisitos e modo
   - `ApiClient` - Cliente HTTP para requisições à API
   - `InputManager` - Gerencia entrada manual/automática de dados
   - Funções helper de print formatado

2. **run_test.py** (refatorado)
   - `initialize_driver()` - Inicializa navegador Chrome
   - `run_test_loop()` - Loop principal que volta ao menu após cada teste
   - Mantém navegador aberto entre testes
   - Mostra seleções ativas e status dos testes

3. **test_login_detailed.py**
   - Script de diagnóstico para testar login via API
   - Mostra resposta do servidor e status HTTP
   - Identifica se problema é frontend ou backend

### Modificados:
1. **test_order_registration.py**
   - `test_01_login_customer()` - Simplificado para chamar `_perform_login()`
   - `_perform_login()` - Novo método que:
     - Verifica se já está logado
     - Se sim, pula login com mensagem "Já logado!"
     - Se não, faz login completo
   - `test_02_add_book_to_cart()` - Agora chama `_perform_login()` em vez de `test_01_login_customer()`
   - `should_run_test()` - Lógica simplificada
   - `setUp()` - Agora limpa localStorage/sessionStorage

## 🔑 Credenciais de Teste
```
Email: teste@gmail.com
Senha: Teste@123
```
- Criadas via API (que faz hash corretamente)
- Scripts disponíveis: `create_user_api.py`, `reset_test_user.py`

## 🚀 Como Usar

### Executar testes:
```bash
cd "c:\Users\Gastao\Downloads\Projeto LES WEBSHELF_V3\Projeto LES WEBSHELF\tests"
python run_test.py
```

### Menu:
1. Selecione teste (0-9)
2. Selecione modo (1=automático, 2=manual)
3. Teste executa
4. Pressione ENTER para voltar ao menu
5. Selecione próximo teste (reutiliza sessão logada)

## 📊 Estado Atual

### ✅ Funcionando:
- Menu de seleção
- Modo automático e manual
- Login via API (status 200)
- Navegador persistente entre testes
- Reutilização de sessão logada

### ⚠️ Em Investigação:
- Teste 01 pulando login na primeira execução (localStorage/sessionStorage)
- Necessário testar setUp() com limpeza de storage

### ❓ Próximos Passos:
1. Testar se teste 01 agora faz login corretamente
2. Testar teste 02 e verificar se reutiliza sessão
3. Implementar lógica de login para outros testes (03-09)
4. Testar fluxo completo (teste 0)

## 📝 Notas Importantes

### Credenciais:
- Sempre criadas via API (em `create_user_api.py`)
- CPF válido: `11144477735`
- Senha deve ter: maiúscula, minúscula, caractere especial, 8+ chars

### Login:
- Botão de login: `<button type="submit" class="btn-auth">`
- Após login bem-sucedido: URL muda para `/profile` ou outra página
- API retorna dados do usuário (id, email, rank, etc)

### Debug:
- Habilitar logs do navegador (já feito em run_test.py)
- Usar `test_login_detailed.py` para testar API
- DevTools do navegador: F12 → Console/Network para diagnóstico

## 🔧 Comandos Úteis

```bash
# Testar login via API
python test_login_detailed.py

# Criar/resetar usuário de teste
python reset_test_user.py

# Criar novo usuário
python create_user_api.py

# Rodar testes
python run_test.py
```

## 📋 Estrutura de Testes
```
test_01: Login do Cliente
test_02: Adicionar Livro(s) ao Carrinho
test_03: Checkout e Pagamento
test_04: Selecionar Endereço de Entrega
test_05: Selecionar Forma de Pagamento
test_06: Preencher Detalhes do Cartão
test_07: Completar Pedido
test_08: Verificar Sucesso do Pedido
test_09: Verificar Data de Entrega Prevista
test_complete: Fluxo Completo (01-09)
```

## 💡 Lições Aprendidas

1. **XPath com SVG**: Cuidado ao usar `contains(text())` se o texto está dentro de elementos aninhados
2. **Seletores flexíveis**: Usar múltiplas estratégias de busca (type, class, text)
3. **Limpeza de sessão**: Limpar localStorage e sessionStorage, não apenas cookies
4. **Reutilização de código**: Extrair lógica em métodos privados (`_perform_login()`) evita duplicação
5. **API vs Frontend**: Sempre testar a API separadamente para identificar onde está o problema
6. **Navegador persistente**: Permite reutilização de sessão e experiência melhor

---

**Status Final:** Sistema de testes refatorado com menu persistente, modo automático/manual, e reutilização de sessão logada.
