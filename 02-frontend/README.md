# MindShield Frontend

Frontend do **MindShield**, plataforma de análise e monitoramento de riscos psicossociais no ambiente corporativo, com foco em check-ins emocionais, dashboards executivos e suporte à conformidade com a NR-1.

## Visão geral

A aplicação permite que colaboradores realizem check-ins emocionais de forma simples, usando emojis e respostas textuais. Esses dados são enviados para o backend, onde são processados por IA, análise heurística e banco vetorial.

No frontend, os gestores conseguem visualizar indicadores como:

- risco médio da empresa
- risco por setor
- distribuição por fator psicossocial
- evolução dos check-ins
- analytics por colaborador
- painel de apoio à NR-1

## Tecnologias utilizadas

### React
Biblioteca principal usada para construção da interface do usuário, componentes, estados e renderização das telas.

### Vite
Ferramenta de build e desenvolvimento utilizada para rodar o frontend com carregamento rápido e hot reload.

### JavaScript
Linguagem principal do frontend.

### Recharts
Biblioteca utilizada para criação dos gráficos do dashboard, como:

- gráfico de barras
- gráfico de pizza
- gráfico de linha

### CSS
Responsável pela estilização da aplicação, incluindo:

- layout responsivo
- cards
- tema claro e escuro
- seletor de emojis
- dashboard visual

### Fetch API
Utilizada para comunicação HTTP com o backend.

## Funcionalidades principais

### Dashboard executivo
Exibe indicadores consolidados da empresa, como risco médio, setores monitorados, casos de alto risco e evolução dos check-ins.

### Check-ins emocionais
Tela onde o colaborador responde perguntas psicossociais por emoji e/ou texto livre.

### Analytics
Visualização de dados por colaborador, incluindo histórico, risco e fatores dominantes.

### Painel NR-1
Área voltada para apoio à gestão de riscos psicossociais, evidências e plano de ação.

### Tema claro e escuro
A interface permite alternar entre modo claro e escuro.

