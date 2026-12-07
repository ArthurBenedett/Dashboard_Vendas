# Dashboard de Vendas

Projeto de portfólio em Power BI: um dashboard de vendas de uma loja de eletrônicos online, com dados simulados de 2024 e 2025. A ideia era ir além de montar gráficos e contar uma história com os números.

**A história:** a receita subiu 25,3% (de R$ 4,89 milhões para R$ 6,13 milhões), mas a margem foi de 21,6% para 21,8%. Vendeu mais, lucrou igual.

**Estudo de caso no ar:** https://dashboard-vendas-topaz.vercel.app

![Visão geral do dashboard](site/public/assets/pagina-1.png)

## O que o dashboard mostra

O relatório tem 4 páginas:

1. **Visão geral:** receita, crescimento, margem e ticket médio, receita por mês contra o ano anterior, receita por região e margem por nível de desconto.
2. **Vendedores e metas:** receita contra meta por vendedor e ranking de atingimento.
3. **Análise de lucro:** receita, margem e lucro por categoria. Quanto mais um produto vende, menor tende a ser a margem.
4. **Conclusões:** os achados resumidos.

Os principais achados:

- Sem desconto a margem é de 24,8%. Com 15% de desconto, cai para 11,3%.
- Notebooks são 30% da receita e 24% do lucro, com margem de 17,6%.
- Novembro e dezembro concentram 26% da receita do ano.
- As metas estavam baixas: a meta anual somada (R$ 4,70 milhões) é menor do que a loja já vendia em 2024. Por isso todos os vendedores passaram de 100%.

Os dados são simulados, então as conclusões valem para este conjunto e não para o mercado.

## Como o projeto está montado

Modelo estrela, com uma tabela fato e quatro dimensões:

| Tabela | Papel | Linhas |
| --- | --- | --- |
| `fVendas` | fato, uma linha por item vendido | 5.280 |
| `dProdutos` | dimensão | 16 |
| `dClientes` | dimensão | 200 |
| `dVendedores` | dimensão, com a meta de cada vendedor | 10 |
| `dCalendario` | dimensão de datas, criada com DAX | 731 dias |

O modelo tem 13 medidas DAX, entre elas `Receita`, `Lucro`, `Margem %`, `Ticket Médio`, `Receita Ano Anterior`, `Crescimento %`, `Atingimento da Meta %` e `Ranking Vendedor`. O passo a passo da montagem está em [docs/GUIA_POWER_BI.md](docs/GUIA_POWER_BI.md).

## O que tem em cada pasta

```
Dashboard_Vendas.pbix    o relatório em Power BI
Dashboard_Vendas.pdf     as páginas exportadas em PDF
Vendas.xlsx              a base de dados simulada
scripts/                 Python que gera os dados e monta as páginas do relatório
docs/                    guia de montagem do modelo e das medidas
site/                    o site do estudo de caso
```

## Como reproduzir

Para abrir o relatório, baixe o `Dashboard_Vendas.pbix` e abra no Power BI Desktop. Se a conexão com a planilha pedir ajuste, aponte a fonte de dados para o `Vendas.xlsx` em **Transformar dados**.

Para gerar a base de novo (os dados usam semente fixa, então saem sempre iguais):

```powershell
pip install openpyxl
python scripts/gerar_dados.py
```

O `scripts/construir_relatorio.py` monta as páginas do relatório a partir de um `.pbix` base, escrevendo os visuais direto no formato PBIR.

## O site

O site é uma página estática de estudo de caso feita com Vite, React, TypeScript, Tailwind v4 e shadcn/ui. As animações usam a biblioteca `motion` e o gráfico usa Recharts.

```powershell
cd site
npm install
npm run dev
```

Para gerar a versão de produção, rode `npm run build`. A pasta `dist` sai pronta para qualquer hospedagem estática, e a publicação atual está na Vercel.

## Ferramentas

Power BI Desktop, DAX, Power Query, Python (openpyxl), React, Tailwind CSS, shadcn/ui, Vercel.
