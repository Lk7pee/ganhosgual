# Gualberto's Tech · Dashboard financeiro

Dashboard financeiro responsivo em português brasileiro, com HTML, CSS e JavaScript, sem backend.

## Indicadores e períodos

A tela abre em **Hoje** e permite alternar para este mês, 3, 6 ou 12 meses. O resumo de hoje inclui uma venda empresarial de R$ 165.000, receita total de R$ 185.000, despesas de R$ 32.000 e lucro líquido de R$ 153.000 (margem de 82,7%).

Os valores estão definidos localmente em `site/app.js`, sem integração com sistemas de vendas ou bancos. Para usar resultados da empresa, substitua esses registros por dados verificados ou conecte uma fonte de dados. A data usa o fuso America/Fortaleza; os registros locais não são renovados automaticamente ao mudar o dia.

O gráfico de hoje e seu CSV usam saldos acumulados por horário. Os demais períodos usam totais mensais. A média histórica considera os onze meses anteriores e seus dias corridos. O mês atual inclui as movimentações de hoje.

## Visualização local

Abra `site/index.html` no navegador. Não é necessário instalar dependências.

## Publicação no GitHub Pages

O workflow `.github/workflows/pages.yml` publica `site/` a cada push em `main` e também pode ser iniciado pela aba Actions. Em Settings → Pages → Build and deployment, selecione GitHub Actions.

## Arquivos

- `site/index.html`: estrutura do dashboard.
- `site/styles.css`: tema e estilos responsivos.
- `site/app.js`: registros locais, filtros, gráficos e exportação CSV.
