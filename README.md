# Gualberto's Tech · Dashboard financeiro demonstrativo

Dashboard financeiro estático, responsivo e em português brasileiro, criado com HTML, CSS e JavaScript sem backend. A interface traz indicadores, evolução mensal, margem simulada, resumo por mês, movimentações ilustrativas e exportação de dados em CSV.

## Aviso sobre os dados

**Todos os valores, percentuais, movimentações e indicadores deste projeto são fictícios e servem exclusivamente para demonstração. Eles não representam resultados financeiros reais, projeções, aconselhamento ou dados de uma empresa.** O aviso aparece de forma permanente e destacada no dashboard, e também acompanha o CSV exportado.

## Visualização local

Abra `site/index.html` no navegador. Não é necessário instalar dependências, configurar servidor ou conectar um backend.

## Publicação no GitHub Pages

O workflow `.github/workflows/pages.yml` publica o conteúdo de `site/` no GitHub Pages a cada push na branch `main` e também pode ser iniciado manualmente pela aba **Actions**.

Para habilitar a publicação no repositório, em **Settings → Pages → Build and deployment**, selecione **GitHub Actions** como origem. O workflow configura o artefato e o deployment sem instalar dependências.

## Estrutura

```text
site/
  index.html   # Dashboard e conteúdo acessível
  styles.css   # Tema escuro responsivo
  app.js       # Dados demonstrativos, filtros, gráficos e exportação CSV
.github/workflows/pages.yml
```
