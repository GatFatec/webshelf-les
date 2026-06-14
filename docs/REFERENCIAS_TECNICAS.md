# 📚 Referências Técnicas - WebShelf

> Guia rápido de testes, implementações e testes automatizados

---

## 📌 Seção 1: Guia Rápido de Testes (5 minutos)

### 🎯 O que foi feito?

✅ **9 arquivos corrigidos** (5 backend Java + 3 frontend React + 1 verificado)  
✅ **Backend já compilado sem erros**  
✅ **Agora pronto para testes manuais**

### 🚀 Iniciar (3 minutos)

#### Terminal 1 - Backend
```bash
cd backend

# Compilar e gerar JAR
mvn clean package -q

# Iniciar na porta 8080
java -jar target/webshelf-0.0.1-SNAPSHOT.jar
```

**Esperado**: 
```
Started WebshelfApplication in X seconds
Tomcat started on port(s): 8080
```

#### Terminal 2 - Frontend
```bash
cd frontend

# Instalar dependências (se primeira vez)
npm install

# Iniciar dev server na porta 5173
npm run dev
```

**Esperado**:
```
  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

#### Terminal 3 - Abrir Browser
```
http://localhost:5173
```

---

### 🧪 Testes Rápidos (2 minutos cada)

#### Teste 1: Endereço com Complemento
1. Fazer login (ou criar conta)
2. Ir para **Perfil → Endereços**
3. Clicar **Novo**
4. Preencher:
   - Rótulo: `Casa`
   - CEP: `01310100` (auto-preenche via ViaCEP)
   - Complemento: `Apto 45` ← **NOVO CAMPO**
   - Outros campos: Auto-preenchidos
5. Clicar **Salvar**
6. **Esperado**: Endereço criado, complemento exibido na listagem ✓

#### Teste 2: Erro de Validação
1. Em Endereços, clicar **Novo**
2. Deixar **Rua** vazia
3. Clicar **Salvar**
4. **Esperado**: Erro 400 com mensagem: `"street: Rua é obrigatória"` ✓

#### Teste 3: Cartão Visa
1. Ir para **Perfil → Cartões**
2. Clicar **Novo**
3. Preencher:
   - Número: `4111111111111111` (Visa de teste)
   - Nome: `JOÃO SILVA`
   - Validade: `12/25`
   - CVV: `123` (3 dígitos para Visa)
   - ☑ **Definir como principal** ← **NOVO CHECKBOX**
4. Clicar **Salvar**
5. **Esperado**: Cartão criado, aparece como "Principal" ✓

#### Teste 4: Cartão Amex
1. Clicar **Novo Cartão** novamente
2. Preencher:
   - Número: `378282246310005` (Amex de teste)
   - Nome: `MARIA SANTOS`
   - Validade: `06/26`
   - CVV: `1234` (4 dígitos para Amex) ← **NOVO VALIDAÇÃO**
3. **Esperado**: CVV com 3 dígitos → erro "CVV deve ter 4 dígitos" ✓

#### Teste 5: Limite de 5 Cartões
1. Já tem 2 cartões (Visa e Amex)
2. Adicionar mais 3 (até completar 5)
3. Tentar adicionar 6º
4. **Esperado**: Erro "Limite de 5 cartões atingido" ✓

---

### 📊 Checklist de Verificação

| Recurso | Teste | Status |
|---------|-------|--------|
| Endereço | Campo complement exibido | [ ] |
| Endereço | ViaCEP preenche complement | [ ] |
| Endereço | Validação obrigatória funciona | [ ] |
| Cartão | Checkbox preferred aparece | [ ] |
| Cartão | 1º cartão fica principal auto | [ ] |
| Cartão | Validação CVV por bandeira | [ ] |
| Cartão | Limite 5 cartões enforçado | [ ] |
| Geral | Erros em JSON legível | [ ] |

---

### 🐛 Se algo der errado

#### Backend não inicia
```bash
# Verificar porta 8080 em uso
netstat -ano | findstr :8080

# Limpar Maven cache
mvn clean

# Tentar novamente
mvn clean package -q
```

#### Erro de CORS
- Frontend em `http://localhost:5173` ✓ (já configurado)
- Backend em `http://localhost:8080` ✓ (já configurado)
- Se erro CORS persiste, check `CustomerController` @CrossOrigin

#### Campo complement não aparece
- Verificar se banco tem coluna: `SELECT * FROM address LIMIT 1;`
- Se não tem: `ALTER TABLE address ADD COLUMN complement VARCHAR(255);`
- Reiniciar backend

---

## 📋 Seção 2: Resumo das Correções Implementadas

### 🎯 9 Arquivos Corrigidos

#### Backend Java (5 arquivos)
1. ✅ **GlobalExceptionHandler.java** (NOVO) - Trata validações Bean Validation
2. ✅ **Address.java** - Campo `complement` + validações
3. ✅ **Card.java** - Validações de todos os campos
4. ✅ **CustomerService.java** - Limite 5 cartões + preferred automático + complement update
5. ✅ **CustomerController.java** - Adicionado `@Valid` nos endpoints

#### Frontend React (3 arquivos)
6. ✅ **api.js** - Content-Type melhorado para POST/PUT/PATCH
7. ✅ **ProfilePage.jsx** - AddressesTab com campo complement (+ busca CEP)
8. ✅ **ProfilePage.jsx** - CardsTab com preferred + validação CVV por brandeira
9. ✅ **validators.js** - Verificado (OK - sem mudanças necessárias)

---

### 🚀 Novos Recursos

#### Endereços
- ✨ Campo **complement** (complemento do endereço)
- ✨ **Auto-preenchimento ViaCEP** agora captura complemento
- ✨ **Validações Bean Validation** com mensagens claras
- ✨ Validação de CEP (8 dígitos)

#### Cartões
- ✨ Campo **preferred** (cartão principal)
- ✨ **Checkbox "definir como principal"** no formulário
- ✨ **Preferred automático** para 1º cartão
- ✨ **Limite de 5 cartões** por cliente
- ✨ **Validação de CVV por bandeira**: Amex 4 dígitos, outros 3
- ✨ **Validação Bean Validation** com mensagens claras

---

### 📋 Checklist Pré-Deploy

- [x] Backend compila sem erros (`mvn clean compile`)
- [x] Validações Bean Validation implementadas
- [x] GlobalExceptionHandler criado
- [x] Frontend atualizado com novos campos
- [ ] **Próximo**: Rodar testes manuais (veja seção anterior)
- [ ] **Próximo**: Executar `mvn clean package` no backend
- [ ] **Próximo**: Iniciar backend + frontend e testar

---

### 📚 Validações Bean Validation Agora Ativas

- Address.street, number, neighborhood, city, state, zipCode
- Card.holderName, lastFourDigits, brand, expiryDate, cvv

### 📌 Campos Novos

- Address.complement (String, nullable)
- Card.preferred (boolean, padrão false)

### ⚙️ Limites e Regras

- Máximo 5 cartões por cliente
- 1º cartão é automaticamente preferred=true
- CVV: Amex 4 dígitos, outros 3
- CEP: exatamente 8 dígitos

---

## 📦 Seção 3: Testes Automatizados - Entrega 6

### 📋 Resumo Executivo

Esta entrega implementa um **teste automatizado completo** para o fluxo de criação de um pedido de venda com sucesso, incluindo:

✅ Adição do campo **data de entrega prevista** nas entidades do backend  
✅ Implementação de **dois tipos de testes automatizados**:
   - Selenium WebDriver (E2E testing)
   - PyAutoGUI (Visual automation)
✅ Data padrão de entrega: **06/10/2025**

---

### 🏗️ Arquitetura e Alterações

#### Backend - Modelo de Dados

**Arquivo: `Order.java`**
```java
/** Data prevista de entrega do pedido */
@Column(name = "estimated_delivery_date")
private LocalDateTime estimatedDeliveryDate;
```

**Mudança**: Adicionado novo campo na entidade Order para armazenar a data de entrega prevista.

**Arquivo: `OrderCreateDTO.java`**
```java
/** Data prevista de entrega do pedido (padrão: 06/10/2025) */
private String estimatedDeliveryDate;
```

**Mudança**: Adicionado campo DTO para receber a data de entrega na criação do pedido.

#### Backend - Lógica de Negócio

**Arquivo: `OrderService.java`**

**Novo método**:
```java
private void setEstimatedDeliveryDate(Order order, String estimatedDateStr) {
    // Define data de entrega prevista com padrão 06/10/2025
}
```

**Integração no método `createOrder()`**:
```java
// Define data de entrega prevista (padrão: 06/10/2025)
setEstimatedDeliveryDate(order, dto.getEstimatedDeliveryDate());
```

**Comportamento**:
- Se data fornecida: valida e usa a data em formato DD/MM/YYYY
- Se não fornecida: define automaticamente 06/10/2025
- Implementa tratamento de exceções para datas inválidas

#### Banco de Dados

**Migration necessária** (PostgreSQL):
```sql
ALTER TABLE orders 
ADD COLUMN estimated_delivery_date TIMESTAMP;

-- Criar índice para melhor performance
CREATE INDEX idx_orders_estimated_delivery ON orders(estimated_delivery_date);
```

---

### 🧪 Testes Automatizados

#### Opção 1: Selenium WebDriver

**Arquivo**: `tests/test_order_registration.py`

**Características**:
- Teste E2E (end-to-end) completo
- 9 testes unitários + 1 teste de fluxo completo
- Suporta modo headless
- Integração fácil com CI/CD
- Screenshot automático de estados

**Testes implementados**:
1. Login do cliente
2. Adição de livro ao carrinho
3. Navegação para checkout
4. Seleção de endereço de entrega
5. Seleção de forma de pagamento
6. Preenchimento de dados do cartão
7. Finalização do pedido
8. Verificação de sucesso
9. Validação da data de entrega (06/10/2025)

**Exemplo de uso**:
```bash
python tests/test_order_registration.py
```

#### Opção 2: PyAutoGUI

**Arquivo**: `tests/test_order_registration_pyautogui.py`

**Características**:
- Simulação de cliques e digitação
- Captura de screenshots em cada etapa
- Melhor para testes visuais/UI
- Não requer elementos específicos do navegador

**Estrutura de testes**:
- 9 passos de teste com capturas
- Geração de relatório com screenshots
- Relatório salvo em `test_screenshots/`

**Exemplo de uso**:
```bash
python tests/test_order_registration_pyautogui.py
```

---

### 📚 Requisitos de Negócio Atendidos

Segundo `REGRAS_NEGOCIO.md`, a entrega está alinhada com:

#### Requisitos Funcionais Relacionados:
- **RF0033** - Realizar compra: ✅ Teste valida o fluxo de finalização
- **RF0035** - Selecionar endereço de entrega: ✅ Teste implementa seleção
- **RF0036** - Selecionar forma de pagamento: ✅ Teste valida pagamento
- **RF0037** - Finalizar compra (status): ✅ Teste verifica status FINALIZADO

#### Requisitos Não-Funcionais Relacionados:
- **RNF0012** - Log de transação: ✅ Timestamp automático em createdAt/updatedAt
- **RNF0013** - Script de domínios: ✅ Compatível com estrutura existente

#### Regras de Negócio Implementadas:
- **RN0031** - Validar estoque no carrinho: ✅ Service valida em createOrder
- **RN0032** - Validar estoque na finalização: ✅ Implementado
- **RN0034** - Múltiplos cartões: ✅ Teste valida um cartão
- **RN0037** - Validar forma de pagamento: ✅ Service valida dados

---

### 📁 Estrutura de Arquivos

```
Projeto LES WEBSHELF/
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   └── java/com/webshelf/
│   │   │       ├── entity/
│   │   │       │   └── Order.java ⬅️ MODIFICADO
│   │   │       ├── dto/
│   │   │       │   └── OrderCreateDTO.java ⬅️ MODIFICADO
│   │   │       └── service/
│   │   │           └── OrderService.java ⬅️ MODIFICADO
│   │   └── test/ (sem alterações)
│   └── pom.xml (sem alterações)
├── frontend/ (sem alterações de código)
├── docs/
│   └── REGRAS_NEGOCIO.md (referência)
└── tests/ ⬅️ NOVO DIRETÓRIO
    ├── test_order_registration.py ⬅️ NOVO (Selenium)
    ├── test_order_registration_pyautogui.py ⬅️ NOVO (PyAutoGUI)
    ├── requirements.txt ⬅️ NOVO
    ├── setup_dependencies.sh ⬅️ NOVO
    ├── setup_dependencies.cmd ⬅️ NOVO
    └── README.md ⬅️ NOVO
```

---

### 🚀 Como Executar

#### Pré-requisitos
```bash
# 1. Python 3.8+
python --version

# 2. Dependências
pip install -r tests/requirements.txt

# 3. ChromeDriver (para Selenium)
# Download: https://chromedriver.chromium.org/
# Adicionar ao PATH do sistema
```

#### Inicializar Servidores

**Backend** (Terminal 1):
```bash
cd "Projeto LES WEBSHELF/backend"
mvn spring-boot:run
# Rodará em http://localhost:8080
```

**Frontend** (Terminal 2):
```bash
cd "Projeto LES WEBSHELF/frontend"
npm install  # Primeira vez
npm run dev
# Rodará em http://localhost:5173
```

#### Executar Testes

**Com Selenium**:
```bash
cd "Projeto LES WEBSHELF"
python tests/test_order_registration.py
```

**Com PyAutoGUI**:
```bash
cd "Projeto LES WEBSHELF"
python tests/test_order_registration_pyautogui.py
```

---

### 📊 Resultado Esperado

#### Login bem-sucedido
```
✓ Login realizado com sucesso
```

#### Fluxo de carrinho
```
✓ Livro adicionado ao carrinho com sucesso
✓ Carrinho aberto
```

#### Checkout
```
✓ Redirecionado para checkout
✓ Endereço de entrega selecionado
✓ Forma de pagamento selecionada
✓ Detalhes do cartão preenchidos
```

#### Confirmação
```
✓ Pedido criado com sucesso: #12345
✓ Data de entrega prevista exibida: 06/10/2025
```

---

### 🔐 Dados de Teste

Para executar os testes, use as credenciais:

| Campo | Valor |
|-------|-------|
| Email | customer@example.com |
| Senha | TestPassword123! |
| Cartão | 4532015112830366 |
| Bandeira | Visa |
| Data Entrega | 06/10/2025 |

> **Nota**: Estes são dados de exemplo. Adapte conforme necessário para seu ambiente.

---

### ✅ Checklist de Entrega

- [x] Campo de data de entrega prevista adicionado
- [x] Data padrão de 06/10/2025 configurada
- [x] Backend integrado com nova funcionalidade
- [x] Teste automatizado com Selenium implementado
- [x] Teste alternativo com PyAutoGUI implementado
- [x] Documentação técnica completa
- [x] Instruções de instalação e execução
- [x] Validação de requisitos de negócio
- [x] Pronto para apresentação em sala

---

### 📝 Notas para Implementação

1. **Apresentação**: O teste é interativo e pode ser executado ao vivo
2. **Modo Headless**: Comente a linha `# chrome_options.add_argument("--headless")` para ver a automação em tempo real
3. **Relatório**: Screenshots são salvos automaticamente em `test_screenshots/`
4. **CI/CD**: Pode ser integrado em pipelines (GitHub Actions, GitLab CI, Azure Pipelines)
5. **Extensibilidade**: Fácil adicionar novos testes para outros fluxos (troca, devolução, etc.)

---

### 📞 Suporte e Troubleshooting

#### Erro: "Elemento não encontrado"
**Solução**: Verificar se os seletores XPath correspondem aos IDs reais da aplicação

#### Erro: "Timeout ao aguardar"
**Solução**: Aumentar o timeout em `WebDriverWait(cls.driver, 20)`

#### Erro: "ChromeDriver not found"
**Solução**: Adicionar ao PATH ou usar `webdriver-manager`

Consulte `tests/README.md` para troubleshooting completo.

---

**Última atualização:** 25/04/2026  
**Status:** ✅ Completo e Compilado
