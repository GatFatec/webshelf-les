# Especificação de Endpoints - Backend & Frontend

## 1. CLIENTES

### 1.1 Listar clientes (com paginação e filtros)
```
GET /api/clientes?page=1&limit=10&nome=João&email=&cpf=&status=Ativo
```

**Response (200):**
```json
{
  "content": [
    {
      "id": 1,
      "uniqueCode": "CUST0001",
      "name": "João Silva",
      "email": "joao@email.com",
      "cpf": "11144477735",
      "phone": {
        "type": "Celular",
        "ddd": "11",
        "number": "999999999"
      },
      "status": "ATIVO",
      "bloqueado": false,
      "motivoBloqueio": null,
      "createdAt": "2026-03-21T14:30:00Z",
      "totalPurchases": 5,
      "rankingLevel": "BRONZE"
    }
  ],
  "totalPages": 2,
  "totalElements": 12,
  "currentPage": 0
}
```

### 1.2 Obter cliente por ID
```
GET /api/clientes/{id}
```

**Response (200):**
```json
{
  "id": 1,
  "uniqueCode": "CUST0001",
  "name": "João Silva",
  "email": "joao@email.com",
  "cpf": "11144477735",
  "phone": {
    "type": "Celular",
    "ddd": "11",
    "number": "999999999"
  },
  "status": "ATIVO",
  "bloqueado": false,
  "createdAt": "2026-03-21T14:30:00Z",
  "totalPurchases": 5,
  "rankingDiscount": 0,
  "rankingLevel": "BRONZE"
}
```

### 1.3 Criar cliente
```
POST /api/clientes
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "João Silva",
  "email": "joao@email.com",
  "cpf": "11144477735",
  "phone": {
    "type": "Celular",
    "ddd": "11",
    "number": "999999999"
  },
  "password": "Senha123!"
}
```

**Response (201):**
```json
{
  "id": 1,
  "uniqueCode": "CUST0001",
  "name": "João Silva",
  "email": "joao@email.com",
  "cpf": "11144477735",
  "phone": {
    "type": "Celular",
    "ddd": "11",
    "number": "999999999"
  },
  "status": "ATIVO",
  "bloqueado": false,
  "createdAt": "2026-03-21T14:30:00Z",
  "totalPurchases": 0,
  "rankingLevel": "BRONZE",
  "rankingDiscount": 0
}
```

**Erros:**
- 400: CPF inválido
- 409: CPF já cadastrado
- 409: E-mail já cadastrado

### 1.4 Atualizar cliente
```
PATCH /api/clientes/{id}
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "João Silva Correia",
  "email": "joao.correia@email.com",
  "cpf": "11144477735",
  "phone": {
    "type": "Celular",
    "ddd": "11",
    "number": "988888888"
  },
  "password": "NovaSenha123!"
}
```

**Notes:**
- Campo `password` é opcional
- Se vazio, não altera a senha
- Sem modificar `createdAt`

**Response (200):**
```json
{
  "id": 1,
  "uniqueCode": "CUST0001",
  "name": "João Silva Correia",
  "email": "joao.correia@email.com",
  "cpf": "11144477735",
  "phone": {
    "type": "Celular",
    "ddd": "11",
    "number": "988888888"
  },
  "status": "ATIVO",
  "bloqueado": false,
  "createdAt": "2026-03-21T14:30:00Z",
  "totalPurchases": 5,
  "rankingLevel": "BRONZE"
}
```

### 1.5 Ativar/Inativar cliente
```
PATCH /api/clientes/{id}/status
Content-Type: application/json
```

**Request Body:**
```json
{
  "status": "ATIVO"
}
```

Valores válidos: `"ATIVO"` | `"INATIVO"`

**Response (200):**
```json
{
  "id": 1,
  "name": "João Silva",
  "status": "INATIVO",
  "bloqueado": false
}
```

### 1.6 Bloquear/Desbloquear cliente
```
PATCH /api/clientes/{id}/bloquear
Content-Type: application/json
```

**Request Body (bloquear):**
```json
{
  "acao": "BLOQUEAR",
  "motivo": "Fraude detectada"
}
```

**Request Body (desbloquear):**
```json
{
  "acao": "DESBLOQUEAR"
}
```

**Response (200):**
```json
{
  "id": 1,
  "name": "João Silva",
  "status": "ATIVO",
  "bloqueado": true,
  "motivoBloqueio": "Fraude detectada"
}
```

---

## 2. PEDIDOS E TROCAS

### 2.1 Listar pedidos do cliente
```
GET /api/clientes/{customerId}/pedidos
```

**Response (200):**
```json
[
  {
    "id": 1001,
    "codigo": "PED001",
    "dataPedido": "2026-03-15T10:00:00Z",
    "entregueEm": "2026-03-20T14:30:00Z",
    "status": "ENTREGUE",
    "total": 156.80,
    "items": [
      {
        "id": 1,
        "title": "Amazing Spider-Man #47",
        "quantity": 2,
        "price": 42.90
      }
    ],
    "prazoTroca": "2026-03-27T14:30:00Z"
  }
]
```

### 2.2 Solicitar troca
```
POST /api/pedidos/{pedidoId}/trocas
Content-Type: application/json
```

**Request Body:**
```json
{
  "motivoTroca": "DEFEITO",
  "descricao": "Capa amassada",
  "fotoUrl": null
}
```

Motivos válidos:
- `DEFEITO`
- `TAMANHO`
- `COR`
- `OUTRO`

**Response (201):**
```json
{
  "id": 1,
  "pedidoId": 1001,
  "motivoTroca": "DEFEITO",
  "descricao": "Capa amassada",
  "dataSolicitacao": "2026-03-24T15:45:00Z",
  "status": "PENDENTE",
  "statusRetorno": "AGUARDANDO_ENVIO"
}
```

---

## 3. CUPONS

### 3.1 Validar cupom
```
POST /api/cupons/validar/{codigo}
Content-Type: application/json
```

**Request Body:**
```json
{
  "customerId": 1,
  "subtotal": 150.00
}
```

**Response (200):**
```json
{
  "code": "PROMO10",
  "tipo": "PERCENTUAL",
  "valor": 10,
  "discount": 15.00,
  "validoAte": "2026-12-31T23:59:59Z",
  "usoRestante": 9,
  "usoMaximo": 10
}
```

**Erros:**
- 400: Cupom inválido
- 410: Cupom expirado
- 400: Subtotal abaixo do mínimo
- 429: Limite de uso atingido para este cliente

### 3.2 Listar cupons (Admin)
```
GET /api/admin/cupons?status=ATIVO&page=1&limit=20
```

**Response (200):**
```json
{
  "content": [
    {
      "id": 1,
      "code": "PROMO10",
      "tipo": "PERCENTUAL",
      "valor": 10,
      "validoAte": "2026-12-31T23:59:59Z",
      "usoMaximoGlobal": 100,
      "usoGlobal": 45,
      "usoMaximoPorCliente": 10,
      "status": "ATIVO",
      "criadoEm": "2026-03-01T00:00:00Z"
    }
  ],
  "totalElements": 5,
  "totalPages": 1
}
```

### 3.3 Criar cupom (Admin)
```
POST /api/admin/cupons
Content-Type: application/json
```

**Request Body:**
```json
{
  "code": "PROMO10",
  "tipo": "PERCENTUAL",
  "valor": 10,
  "validoAte": "2026-12-31T23:59:59Z",
  "usoMaximoGlobal": 100,
  "usoMaximoPorCliente": 10,
  "status": "ATIVO"
}
```

**Response (201):**
```json
{
  "id": 1,
  "code": "PROMO10",
  "tipo": "PERCENTUAL",
  "valor": 10,
  "validoAte": "2026-12-31T23:59:59Z",
  "usoMaximoGlobal": 100,
  "usoGlobal": 0,
  "usoMaximoPorCliente": 10,
  "status": "ATIVO",
  "criadoEm": "2026-03-24T16:00:00Z"
}
```

### 3.4 Atualizar cupom (Admin)
```
PATCH /api/admin/cupons/{id}
Content-Type: application/json
```

**Request Body:**
```json
{
  "status": "INATIVO"
}
```

---

## 4. PRODUTOS E ESTOQUE

### 4.1 Alertas de estoque (Admin)
```
GET /api/admin/produtos/alertas-estoque
```

**Response (200):**
```json
[
  {
    "id": 1,
    "title": "Amazing Spider-Man #47",
    "estoque": 2,
    "estoqueMinimo": 5,
    "status": "CRITICO",
    "lastRestockDate": "2026-03-10T00:00:00Z"
  },
  {
    "id": 3,
    "title": "One Piece Vol. 105",
    "estoque": 8,
    "estoqueMinimo": 10,
    "status": "BAIXO",
    "lastRestockDate": "2026-03-20T00:00:00Z"
  }
]
```

**Status:**
- `OK` (estoque > mínimo) - não retorna nesta lista
- `BAIXO` (estoque <= mínimo e > 50% do mínimo)
- `CRITICO` (estoque <= 50% do mínimo)

### 4.2 Repor estoque (Admin)
```
POST /api/admin/produtos/{produtoId}/repor
Content-Type: application/json
```

**Request Body:**
```json
{
  "quantidade": 20,
  "motivo": "Reposição planejada"
}
```

**Response (200):**
```json
{
  "id": 1,
  "title": "Amazing Spider-Man #47",
  "estoque": 22,
  "estoqueMinimo": 5,
  "status": "OK",
  "ultimaReposicao": "2026-03-24T16:15:00Z"
}
```

---

## 5. RANKING

### 5.1 Obter ranking do cliente
```
GET /api/clientes/{customerId}/ranking
```

**Response (200):**
```json
{
  "customerId": 1,
  "level": 2,
  "levelName": "SILVER",
  "totalPurchases": 45,
  "nextLevelPurchases": 50,
  "missingPurchases": 5,
  "progressPercent": 90,
  "discount": 5,
  "benefits": [
    "5% desconto em todos os produtos",
    "Frete grátis em compras > R$ 150"
  ],
  "nextLevelBenefits": [
    "10% desconto em todos os produtos",
    "Frete grátis em compras > R$ 100",
    "Acesso a vendas privadas"
  ]
}
```

---

## 6. CARRINHO (Frontend)

### 6.1 Estrutura do carrinho (localStorage/Context)
```javascript
{
  "items": [
    {
      "id": 1,
      "title": "Amazing Spider-Man #47",
      "cover": "images/covers/01-amazing-spider-man.jpg",
      "author": "Zeb Wells",
      "price": 42.90,
      "quantity": 2
    }
  ],
  "coupon": {
    "code": "PROMO10",
    "tipo": "PERCENTUAL",
    "valor": 10,
    "discount": 15.00,
    "validoAte": "2026-12-31T23:59:59Z"
  },
  "customer": {
    "id": 1,
    "rankingDiscount": 5,
    "rankingLevel": "SILVER"
  }
}
```

### 6.2 Calcular totais (no frontend)
```javascript
const calculateSubtotal = (items) => {
  return items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
};

const calculateRankingDiscount = (subtotal, rankingPercent) => {
  return subtotal * (rankingPercent / 100);
};

const calculateCouponDiscount = (coupon, subtotal) => {
  if (!coupon) return 0;
  if (coupon.tipo === 'PERCENTUAL') {
    return subtotal * (coupon.valor / 100);
  } else if (coupon.tipo === 'FIXO') {
    return coupon.valor;
  }
  return 0;
};

const calculateTotal = (items, coupon, rankingPercent) => {
  const subtotal = calculateSubtotal(items);
  const rankingDisc = calculateRankingDiscount(subtotal, rankingPercent);
  const couponDisc = calculateCouponDiscount(coupon, subtotal);
  return Math.max(0, subtotal - rankingDisc - couponDisc);
};
```

---

## 7. CHECKOUT

### 7.1 Criar pedido
```
POST /api/pedidos
Content-Type: application/json
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "customerId": 1,
  "items": [
    {
      "produtoId": 1,
      "quantity": 2,
      "priceAtPurchase": 42.90
    }
  ],
  "cupomCode": "PROMO10",
  "enderecoEntrega": {
    "rua": "Rua A",
    "numero": "100",
    "complemento": "Apt 42",
    "cidade": "São Paulo",
    "estado": "SP",
    "cep": "01311-100"
  },
  "metodoPagamento": "CARTAO_CREDITO"
}
```

**Response (201):**
```json
{
  "id": 1001,
  "codigo": "PED001",
  "customerId": 1,
  "dataPedido": "2026-03-24T16:30:00Z",
  "status": "PROCESSANDO",
  "subtotal": 150.00,
  "cupomDiscount": 15.00,
  "rankingDiscount": 7.50,
  "total": 127.50,
  "items": [...]
}
```

**Erros:**
- 400: Cliente bloqueado
- 400: Valor mínimo não atingido
- 400: Cupom inválido
- 409: Sem estoque para alguns itens

---

## 8. VALIDAÇÕES

### 8.1 CPF
```javascript
const isValidCPF = (cpf) => {
  cpf = cpf.replace(/[^\d]/g, '');
  if (cpf.length !== 11) return false;
  if (/^(\d)\1+$/.test(cpf)) return false;
  
  let soma = 0;
  for (let i = 0; i < 9; i++) {
    soma += parseInt(cpf[i]) * (10 - i);
  }
  let primeiro = 11 - (soma % 11);
  if (primeiro >= 10) primeiro = 0;
  if (primeiro !== parseInt(cpf[9])) return false;
  
  soma = 0;
  for (let i = 0; i < 10; i++) {
    soma += parseInt(cpf[i]) * (11 - i);
  }
  let segundo = 11 - (soma % 11);
  if (segundo >= 10) segundo = 0;
  return segundo === parseInt(cpf[10]);
};
```

### 8.2 Telefone
```javascript
const isValidPhone = (phone) => {
  const { ddd, number, type } = phone;
  if (!ddd || ddd.length !== 2) return false;
  if (!number) return false;
  
  const minDigits = type === 'Celular' ? 9 : 8;
  const maxDigits = type === 'Celular' ? 9 : 8;
  
  return number.length >= minDigits && number.length <= maxDigits;
};
```

### 8.3 E-mail
```javascript
const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};
```

### 8.4 Senha
```javascript
const isValidPassword = (password) => {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
};
```

---

## 9. CÓDIGOS HTTP

| Código | Significado |
|--------|-------------|
| 200 | Sucesso |
| 201 | Criado |
| 400 | Requisição inválida |
| 401 | Não autorizado |
| 404 | Não encontrado |
| 409 | Conflito (CPF duplicado) |
| 410 | Cupom expirado |
| 429 | Limite de uso atingido |
| 500 | Erro interno |

---

## 10. HEADERS

### 10.1 Request
```
Content-Type: application/json
Authorization: Bearer {jwt_token}
X-Request-ID: {uuid}
```

### 10.2 Response
```
Content-Type: application/json
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 2026-03-24T17:00:00Z
```

---

## 11. TIMESTAMPS

- Formato: ISO 8601 com timezone `Z` (UTC)
- Exemplo: `2026-03-24T16:30:00Z`
- Frontend: converter para local com `toLocaleDateString('pt-BR')`

---

## 12. PAGINAÇÃO

```
GET /api/resource?page=1&limit=10&sort=name&order=ASC
```

**Response:**
```json
{
  "content": [...],
  "pageable": {
    "pageNumber": 0,
    "pageSize": 10,
    "offset": 0
  },
  "totalPages": 5,
  "totalElements": 45,
  "last": false,
  "first": true,
  "empty": false
}
```

---

## 13. TRATAMENTO DE ERROS

**Response de erro (4xx, 5xx):**
```json
{
  "timestamp": "2026-03-24T16:30:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "CPF inválido",
  "path": "/api/clientes"
}
```

---

**Última atualização:** 24/03/2026  
**Versão:** 1.0
