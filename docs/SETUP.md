# 📦 WebShelf — Guia de Instalação
> Tudo que você precisa para rodar o projeto do zero em qualquer máquina Windows.

---

## ✅ O que você precisa ter instalado

| Ferramenta | Versão mínima | Para que serve | Download |
|---|---|---|---|
| **Java JDK** | 21 | Rodar o Spring Boot | adoptium.net |
| **Maven** | 3.9+ | Gerenciar dependências Java | maven.apache.org |
| **Node.js** | 18+ | Rodar o React | nodejs.org |
| **PostgreSQL** | 14+ | Banco de dados | postgresql.org/download |
| **VSCode** | qualquer | Editor de código | code.visualstudio.com |

> ⚠️ Versões abaixo das indicadas **não funcionam**.
> Java 17 não roda — precisa ser 21.
> Node 16 não roda — precisa ser 18 ou superior.

---

## 🔧 Passo a Passo de Instalação

### 1. Instalar o Java JDK 21

1. Acesse **adoptium.net**
2. Baixe o **Temurin 21 (LTS)** para Windows x64
3. Execute o instalador — marque a opção **"Set JAVA_HOME"** durante a instalação
4. Verifique no terminal:
```bash
java -version
# deve mostrar: openjdk version "21..."
```

---

### 2. Instalar o Maven

1. Acesse **maven.apache.org/download.cgi**
2. Baixe o **Binary zip archive** (ex: apache-maven-3.9.x-bin.zip)
3. Extraia para `C:\maven`
4. Adicione ao PATH do Windows:
   - Pesquise "Variáveis de Ambiente" no menu iniciar
   - Em "Variáveis do sistema" → PATH → Novo → `C:\maven\bin`
5. Verifique no terminal:
```bash
mvn -version
# deve mostrar: Apache Maven 3.9...
```

---

### 3. Instalar o Node.js

1. Acesse **nodejs.org**
2. Baixe a versão **LTS** (18 ou 20)
3. Execute o instalador normalmente
4. Verifique no terminal:
```bash
node -version   # deve mostrar: v20...
npm -version    # deve mostrar: 10...
```

---

### 4. Instalar o PostgreSQL

1. Acesse **postgresql.org/download/windows**
2. Clique em **"Download the installer"**
3. Execute o instalador:
   - Senha do superusuário: `postgres`
   - Porta: `5432` (padrão)
   - Desmarque o "Stack Builder" no final
4. Após instalar, abra o **pgAdmin 4** (vem junto)
5. Crie o banco de dados:
   - Clique em Servers → PostgreSQL → Databases
   - Botão direito → Create → Database
   - Nome: `webshelf_db` → Save

---

### 5. Liberar scripts no PowerShell (só na primeira vez)

Abra o PowerShell **como Administrador** e execute:
```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```
Digite `S` e Enter quando perguntar.

---

## 🚀 Como rodar o projeto

Abra **3 terminais** no VSCode (`Ctrl+`` `) e execute um em cada:

## ACESSAR O POSTGREE
senha postgres

### Terminal 1 — Backend
```bash
cd backend
mvn clean install -DskipTests
mvn spring-boot:run
```
✅ Pronto quando aparecer: `Started WebshelfApplication on port 8080`

### Terminal 2 — Frontend
```bash
cd frontend
npm install
npm run dev
```
✅ Pronto quando aparecer: `Local: http://localhost:5173`

### Terminal 3 — (deixe livre para comandos)

---

## 🌐 Acessar o sistema

| O que acessar | URL |
|---|---|
| Site WebShelf (HTML principal) | Abrir o arquivo `webshelf.html` no navegador |
| Tela de Clientes (React) | http://localhost:5173 |
| API Backend | http://localhost:8080/api/clientes |
| Banco de dados visual | http://localhost:8080/h2-console (se usar H2) |

---

## ⚙️ Configurações importantes

### application.properties do backend
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/webshelf_db
spring.datasource.username=postgres
spring.datasource.password=postgres
spring.jpa.hibernate.ddl-auto=update
server.port=8080
```

> Se sua senha do PostgreSQL for diferente de `postgres`, troque no campo `password`.

---

## ❌ Erros mais comuns e soluções

### "mvn não é reconhecido"
Maven não está no PATH.
→ Refaça o passo 2, garantindo que `C:\maven\bin` está no PATH do sistema.

### "java não é reconhecido"
Java não está no PATH.
→ Reinstale o JDK marcando a opção "Set JAVA_HOME".

### "npm não é reconhecido" ou erro de script
→ Execute no PowerShell como admin:
```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

### "Connection refused" ou "could not connect to server"
PostgreSQL não está rodando.
→ Abra o pgAdmin 4 — ele inicia o serviço automaticamente.
→ Ou procure "Services" no Windows e inicie o serviço "postgresql-x64-XX".

### "database webshelf_db does not exist"
O banco não foi criado.
→ Abra o pgAdmin e crie o banco `webshelf_db` conforme o passo 4.

### "Port 8080 already in use"
Outra instância do backend já está rodando.
→ No terminal onde o Spring Boot está, pressione `Ctrl+C` para parar.
→ Ou execute:
```bash
netstat -ano | findstr :8080
taskkill /PID <numero_encontrado> /F
```

### "CORS error" no navegador
O backend não está liberando o frontend.
→ Confirme que o `@CrossOrigin(origins = "http://localhost:5173")` está no Controller.

---

## 🔄 Como reiniciar cada parte

| Parte | Como parar | Como reiniciar |
|---|---|---|
| Backend | `Ctrl+C` no terminal | `mvn spring-boot:run` |
| Frontend | `Ctrl+C` no terminal | `npm run dev` |
| Banco | Não precisa reiniciar | — |

---

## 📁 Estrutura do projeto

```
Projeto LES WEBSHELF/
├── webshelf.html   ← Site principal (abrir no navegador)
├── regras_de_negocio.txt      ← Regras do sistema
├── AGENTES_WEBSHELF.md        ← Prompts dos agentes IA
├── backend/                   ← Spring Boot (Java)
│   ├── src/
│   └── pom.xml
└── frontend/                  ← React (JavaScript)
    ├── src/
    └── package.json
```

---

*WebShelf — LES 1º Semestre 2026*
