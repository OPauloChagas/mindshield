# Startup One MVP

MVP de monitoramento de risco psicossocial com IA local, banco vetorial, API .NET e frontend React, com foco em demonstração de valor para NR-1.

## Stack utilizada

- **Frontend:** React + Vite + Recharts
- **Backend:** ASP.NET Core 8
- **Banco:** PostgreSQL + pgvector
- **IA local:** Ollama
- **Infra:** Docker + Docker Compose

## O que a aplicação faz

- cadastro de setores
- cadastro de colaboradores
- registro de check-ins emocionais
- geração de embeddings via Ollama
- classificação heurística de risco
- explicação simplificada da análise (XAI)
- busca semântica
- analytics por colaborador
- analytics por setor
- dashboard executivo
- visão de apoio à NR-1

---

## Estrutura esperada de pastas

Dentro da pasta `01-backend`:

```text
01-backend/
├── docker-compose.yml
├── postgres/
│   └── init/
│       └── 01-init.sql
├── src/
│   └── StartupOne.Api/
│       ├── Dockerfile
│       ├── Program.cs
│       └── ...
└── 02-frontend/
    ├── Dockerfile
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── api.js
        └── ...
```

---

## Pré-requisitos

### Docker
Ter instalado:
- Docker Desktop

### Python
Para carga de dados:
- Python 3
- pip

### Node
Só é necessário se você quiser rodar o frontend fora do Docker.

---

## Arquivos importantes já ajustados

### Backend
- `Program.cs` com CORS liberado para o frontend
- `RiskAnalysisService` com heurística de risco ampliada

### Frontend
- `02-frontend/src/App.jsx` atualizado com:
  - labels amigáveis
  - correção do gráfico de risco médio por setor
  - correção da aba Analytics
  - dashboard executivo

### Vite
No `02-frontend/vite.config.js`, manter porta fixa:

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true
  }
})
```

---

## CORS no backend

No `Program.cs`, a API precisa permitir o frontend.

Exemplo simples para MVP:

```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy
            .WithOrigins("http://localhost:3000")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

var app = builder.Build();

app.UseCors("AllowFrontend");
```

Se o frontend mudar de porta, atualize aqui.

---

## Docker Compose

Use o `docker-compose.yml` sem `ollama-init`.

Exemplo funcional:

```yaml
services:
  db:
    image: pgvector/pgvector:pg16
    container_name: startupone-db
    environment:
      POSTGRES_DB: startupone
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
      - ./postgres/init:/docker-entrypoint-initdb.d
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres -d startupone"]
      interval: 10s
      timeout: 5s
      retries: 10

  ollama:
    image: ollama/ollama:latest
    container_name: startupone-ollama
    ports:
      - "11434:11434"
    volumes:
      - ollama_data:/root/.ollama
    healthcheck:
      test: ["CMD", "ollama", "list"]
      interval: 20s
      timeout: 10s
      retries: 10

  api:
    build:
      context: ./src/StartupOne.Api
      dockerfile: Dockerfile
    container_name: startupone-api
    depends_on:
      db:
        condition: service_healthy
      ollama:
        condition: service_started
    environment:
      ASPNETCORE_ENVIRONMENT: Development
      ASPNETCORE_URLS: http://+:8080
      ConnectionStrings__Default: Host=db;Port=5432;Database=startupone;Username=postgres;Password=postgres
      Ollama__BaseUrl: http://ollama:11434
      Ollama__Model: nomic-embed-text
    ports:
      - "8080:8080"

  frontend:
    build:
      context: ./02-frontend
      dockerfile: Dockerfile
    container_name: startupone-frontend
    depends_on:
      api:
        condition: service_started
    environment:
      VITE_API_BASE: http://localhost:8080
    ports:
      - "3000:3000"

volumes:
  pgdata:
  ollama_data:
```

---

## Como subir a aplicação

Na pasta `01-backend`:

```bash
docker compose down -v
docker compose up --build -d
```

---

## Como carregar o modelo do Ollama

Depois que os containers subirem:

```bash
docker exec -it startupone-ollama ollama pull nomic-embed-text
```

Validar:

```bash
docker exec -it startupone-ollama ollama list
```

---

## URLs da aplicação

- **Frontend:** http://localhost:3000
- **Swagger:** http://localhost:8080/swagger
- **Ollama:** http://localhost:11434

---

## Como popular a base com dados

### Dependências do script

```bash
python3 -m pip install requests "psycopg[binary]"
```

### Rodar a carga

Use o script de carga mais recente:

```bash
python3 seed_startupone_mvp_v2.py
```

Esse script:
- cria setores
- cria colaboradores
- cria muitos check-ins
- distribui riscos baixo / médio / alto / crítico
- tenta espalhar datas para o gráfico de evolução ficar mais apresentável

---

## Fluxo recomendado para demo

### 1. Subir tudo
```bash
docker compose down -v
docker compose up --build -d
```

### 2. Baixar modelo
```bash
docker exec -it startupone-ollama ollama pull nomic-embed-text
```

### 3. Popular dados
```bash
python3 seed_startupone_mvp_v2.py
```

### 4. Abrir frontend
```text
http://localhost:3000
```

### 5. Abrir swagger
```text
http://localhost:8080/swagger
```

---

## Se o frontend abrir em outra porta

O Vite costuma mudar de porta se a 3000 estiver ocupada.

Para evitar isso:
- manter `strictPort: true` no `vite.config.js`
- matar processos antigos, se necessário

Verificar porta:

```bash
lsof -i :3000
lsof -i :3001
lsof -i :3002
```

---

## Se aparecer erro de CORS

Verifique:
- se o frontend está em `http://localhost:3000`
- se o backend está liberando essa origem no `Program.cs`

---

## Se os gráficos não aparecerem direito

Verifique:
- se a base foi populada com o script novo
- se o `RiskAnalysisService` atualizado foi aplicado
- se o `App.jsx` atualizado foi aplicado
- se o frontend foi rebuildado

Rebuild do frontend:

```bash
docker compose up --build frontend
```

Rebuild da API:

```bash
docker compose up --build api
```

---

## Resumo do estado atual

O MVP está preparado para demonstrar:

- risco médio da empresa
- risco médio por setor
- distribuição por fator de risco
- evolução de check-ins
- analytics por colaborador
- visão executiva para NR-1

---

## Observação

Este projeto é um MVP de apresentação.  
A análise atual usa:
- embeddings para contexto semântico
- heurística para classificação de risco
- explicação simplificada para apoio à decisão

A validação final continua sendo humana.
