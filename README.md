# 📚 WebShelf — E-commerce de Livros

> Plataforma de e-commerce moderna para venda de Comics, Mangás e Graphic Novels
> **Stack**: Java 21 + Spring Boot 3.2 + React 18 + Vite 5 + PostgreSQL

---

## 🚀 Começar Rápido

1. **Primeira vez?** → Leia [`docs/SETUP.md`](docs/SETUP.md) para instalar dependências
2. **Pronto para rodar?** → Leia [`docs/QUICKSTART.md`](docs/QUICKSTART.md) (5 minutos)
3. **Testar a aplicação?** → Leia [`docs/TESTES.md`](docs/TESTES.md)

---

## 📁 Estrutura do Projeto

```
webshelf/
├── backend/                 # Spring Boot (Java 21)
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/webshelf/
│   │   │   │   ├── config/          # Configurações (Security, CORS)
│   │   │   │   ├── controller/      # REST Endpoints
│   │   │   │   ├── service/         # Lógica de negócio
│   │   │   │   ├── repository/      # Acesso a dados (JPA)
│   │   │   │   ├── entity/          # Modelos do banco
│   │   │   │   ├── dto/             # Data Transfer Objects
│   │   │   │   └── exception/       # Error handlers
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── test/java/               # Testes unitários
│   └── pom.xml                      # Dependências Maven
│
├── frontend/                # React + Vite
│   ├── src/
│   │   ├── components/              # Componentes React
│   │   ├── pages/                   # Páginas (rotas)
│   │   ├── contexts/                # State management (Context API)
│   │   ├── services/                # API clients
│   │   ├── utils/                   # Funções auxiliares
│   │   ├── styles/                  # CSS global
│   │   └── data/                    # Dados seed/hardcoded
│   ├── public/
│   │   └── images/covers/           # Capas de livros
│   └── package.json                 # Dependências npm
│
├── docs/                    # Documentação
│   ├── QUICKSTART.md                # Guia rápido de 5 minutos ⭐
│   ├── SETUP.md                     # Instalação do ambiente
│   ├── TESTES.md                    # Guia de testes manuais
│   ├── REGRAS_NEGOCIO.md            # Regras de negócio do projeto
│   └── api/
│       ├── ENDPOINTS.md             # Documentação da API REST
│       └── exemplos.json            # Exemplos de requisições HTTP
│
├── run-webshelf.bat         # Script para iniciar backend + frontend
└── README.md                # Este arquivo
```

---

## 📖 Documentação

| Documento | Tempo | Descrição |
|-----------|-------|-----------|
| [`docs/QUICKSTART.md`](docs/QUICKSTART.md) | 5 min | **COMECE AQUI** - Testes rápidos e inicialização |
| [`docs/SETUP.md`](docs/SETUP.md) | 10 min | Instalação de Java, Maven, Node.js, PostgreSQL |
| [`docs/TESTES.md`](docs/TESTES.md) | 15 min | Guia completo de testes manuais |
| [`docs/REGRAS_NEGOCIO.md`](docs/REGRAS_NEGOCIO.md) | 5 min | Regras e requisitos da aplicação |
| [`docs/api/ENDPOINTS.md`](docs/api/ENDPOINTS.md) | 10 min | Documentação de todos os endpoints REST |
| [`docs/api/exemplos.json`](docs/api/exemplos.json) | - | Templates de requisições HTTP |

---

## 🔧 Tecnologias

### Backend
- **Java 21** - Linguagem
- **Spring Boot 3.2.0** - Framework web
- **Spring Data JPA** - ORM Hibernate
- **Spring Security** - Autenticação/Autorização
- **PostgreSQL/H2** - Banco de dados
- **Maven 3.9+** - Gerenciador de dependências
- **Lombok** - Redução de boilerplate

### Frontend
- **React 18.2.0** - Framework UI
- **Vite 5.0.8** - Build tool
- **React Router 6.22.0** - Roteamento
- **React Hot Toast** - Notificações
- **CSS Modules** - Estilos

---

## ⚡ Comandos Rápidos

### Backend

```bash
# Compilar e testar
cd backend
mvn clean install -DskipTests

# Rodar na porta 8080
mvn spring-boot:run

# Apenas compilar (sem testes)
mvn clean package -DskipTests
```

### Frontend

```bash
# Instalar dependências
cd frontend
npm install

# Rodar dev server (porta 5173)
npm run dev

# Build para produção
npm run build

# Verificar linting
npm run lint
```

### Iniciar Tudo (Windows)

```bash
# Na raiz do projeto
run-webshelf.bat

# Isso abre 2 janelas:
# - Terminal 1: Backend (porta 8080)
# - Terminal 2: Frontend (porta 5173)
```

---

## 🌐 Acessar a Aplicação

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8080/api/
- **Docs da API**: Veja [`docs/api/ENDPOINTS.md`](docs/api/ENDPOINTS.md)

---

## ✅ Status de Implementação

### Features Implementadas ✨
- ✅ Catálogo de livros (Comics, Mangás, Graphic Novels)
- ✅ Carrinho de compras (máx. 20 itens)
- ✅ Autenticação de usuários (login/registro)
- ✅ Múltiplos cartões de crédito (até 5)
- ✅ Endereços de entrega
- ✅ Cupons de desconto
- ✅ Pedidos e histórico
- ✅ Sistema de fidelidade (Bronze → Platinum)
- ✅ Trocas e devoluções (72h)

### Em Progresso 🔄
- 🔄 Testes automatizados
- 🔄 Integração com payment gateway
- 🔄 Admin dashboard

---

## 🧪 Testes

```bash
# Backend - Testes unitários
cd backend
mvn test

# Frontend - Testes com Vitest (em breve)
cd frontend
npm run test
```

---

## 📝 Contribuir

1. Faça suas mudanças
2. Teste manualmente (veja [`docs/TESTES.md`](docs/TESTES.md))
3. Commit com mensagem clara
4. Envie para review

---

## 📞 Suporte

| Tipo de Dúvida | Onde Procurar |
|---|---|
| Como instalar? | [`docs/SETUP.md`](docs/SETUP.md) |
| Qual é o primeiro passo? | [`docs/QUICKSTART.md`](docs/QUICKSTART.md) |
| Como testar? | [`docs/TESTES.md`](docs/TESTES.md) |
| Quais são os endpoints? | [`docs/api/ENDPOINTS.md`](docs/api/ENDPOINTS.md) |
| Exemplos de requisições? | [`docs/api/exemplos.json`](docs/api/exemplos.json) |

---

## 📄 Licença

Proprietary — WebShelf

---

**Última atualização**: 07/04/2026
**Versão**: 3.0
**Status**: Em desenvolvimento ✅
