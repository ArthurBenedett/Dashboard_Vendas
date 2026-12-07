# Projeto Power BI — Dashboard de Vendas

Base: `Vendas.xlsx` (dados fictícios, 2024–2025): **5.280 vendas, 16 produtos, 200 clientes, 10 vendedores**.
Tempo estimado: 45–60 min seguindo o guia.

---

## 1. Carregar os dados

1. Power BI Desktop → **Pasta de trabalho do Excel** → selecione `Vendas.xlsx`.
2. No Navegador aparecem 8 itens: 4 **tabelas** (ícone de tabela, com número no final: `dClientes2`, `dProdutos1`, `dVendedores3`, `fVendas4`) e 4 **planilhas** (ícone de folha: `dClientes`, `dProdutos`, `dVendedores`, `fVendas`). Marque só as **4 com ícone de tabela** → **Carregar**.
   (Prefixo `d` = dimensão, `f` = fato.)
3. Remova os números dos nomes: no painel **Dados**, clique com o botão direito na tabela → **Renomear** (`dClientes2` → `dClientes`, e assim por diante). Os nomes precisam ficar assim para as medidas DAX funcionarem.
4. Confira os tipos: `fVendas[DataVenda]` = Data; `Desconto` = Número decimal (formato %).

## 2. Criar a tabela Calendário

Aba **Modelagem → Nova tabela** e cole:

```dax
dCalendario =
ADDCOLUMNS(
    CALENDAR(DATE(2024,1,1), DATE(2025,12,31)),
    "Ano", YEAR([Date]),
    "MesNum", MONTH([Date]),
    "Mes", FORMAT([Date], "mmm"),
    "AnoMes", FORMAT([Date], "yyyy-mm"),
    "Trimestre", "T" & QUARTER([Date]),
    "DiaSemana", FORMAT([Date], "ddd")
)
```

Depois:
- Renomeie a coluna `Date` para `Data`.
- Selecione `Mes` → **Classificar por coluna** → `MesNum`.
- Clique direito na tabela → **Marcar como tabela de datas** → coluna `Data`.

## 3. Modelo (aba Modelo) — esquema estrela

Arraste para criar os relacionamentos (um-para-muitos, direção única):

| De (dimensão, lado 1) | Para (fato, lado *) |
|---|---|
| dCalendario[Data] | fVendas[DataVenda] |
| dProdutos[ProdutoID] | fVendas[ProdutoID] |
| dClientes[ClienteID] | fVendas[ClienteID] |
| dVendedores[VendedorID] | fVendas[VendedorID] |

Dica: as dimensões ficam em cima e `fVendas` embaixo, no centro.

## 4. Medidas DAX

Crie uma tabela só para as medidas: **Inserir dados → Nova tabela "Medidas"**, ou apenas use **Nova medida** em `fVendas`. Cole uma por vez:

```dax
Receita =
SUMX(fVendas, fVendas[Quantidade] * fVendas[PrecoUnitario] * (1 - fVendas[Desconto]))

Custo Total =
SUMX(fVendas, fVendas[Quantidade] * RELATED(dProdutos[CustoUnitario]))

Lucro = [Receita] - [Custo Total]

Margem % = DIVIDE([Lucro], [Receita])

Pedidos = DISTINCTCOUNT(fVendas[VendaID])

Unidades Vendidas = SUM(fVendas[Quantidade])

Ticket Médio = DIVIDE([Receita], [Pedidos])

Receita Ano Anterior =
CALCULATE([Receita], SAMEPERIODLASTYEAR(dCalendario[Data]))

Crescimento % =
DIVIDE([Receita] - [Receita Ano Anterior], [Receita Ano Anterior])

Receita Acumulada no Ano =
TOTALYTD([Receita], dCalendario[Data])

Meta no Período =
DIVIDE(SUM(dVendedores[MetaAnual]), 12) * DISTINCTCOUNT(dCalendario[AnoMes])

Atingimento da Meta % = DIVIDE([Receita], [Meta no Período])

Ranking Vendedor =
RANKX(ALL(dVendedores[Vendedor]), [Receita], , DESC)
```

Formatação (aba **Ferramentas de medida**):
- Receita, Custo Total, Lucro, Ticket Médio, Meta no Período → **Moeda (R$)**
- Margem %, Crescimento %, Atingimento da Meta % → **Porcentagem**, 1 casa decimal

> Nota: `Meta no Período` usa o ano selecionado/filtro de datas. Com o segmentador de Ano aplicado funciona certo; sem filtro de ano soma 24 meses de meta.

## 5. Montar o relatório

Tema sugerido: **Exibir → Temas → "Executivo"** ou azul-escuro com fundo cinza claro (#F3F4F6). Tamanho de página: 16:9.

### Página 1 — Visão Geral

```
┌──────────────────────────────────────────────────────────────┐
│ Dashboard de Vendas         [Ano ▾] [Região ▾] [Categoria ▾] │
├──────────┬──────────┬──────────┬──────────┬──────────────────┤
│ Receita  │  Lucro   │ Margem % │ Pedidos  │ Ticket Médio     │  ← 5 cartões
├──────────┴──────────┴──────────┴──┬───────┴──────────────────┤
│ Receita por mês (linhas)          │ Receita por Categoria     │
│ + Receita Ano Anterior            │ (rosca)                   │
├───────────────────────────────────┼───────────────────────────┤
│ Top 10 Produtos (barras)          │ Receita por Região (mapa  │
│                                   │ ou barras)                │
└───────────────────────────────────┴───────────────────────────┘
```

| Visual | Campos |
|---|---|
| 5 Cartões | Receita, Lucro, Margem %, Pedidos, Ticket Médio |
| Segmentadores (3) | dCalendario[Ano] (formato "Bloco"), dClientes[Regiao], dProdutos[Categoria] |
| Gráfico de linhas | Eixo X: dCalendario[Mes] · Valores: Receita, Receita Ano Anterior |
| Rosca | Legenda: dProdutos[Categoria] · Valores: Receita |
| Barras horizontais | Eixo Y: dProdutos[Produto] · Valores: Receita · Filtro visual: Top 10 por Receita |
| Mapa/Barras | dClientes[Estado] ou [Regiao] · Valores: Receita |

Nos cartões, ative **Dica de ferramenta/Valor de referência** com `Crescimento %` para mostrar a variação anual.

### Página 2 — Vendedores e Metas

| Visual | Campos |
|---|---|
| Medidor (gauge) | Valor: Receita · Máx.: Meta no Período |
| Barras agrupadas | Eixo: dVendedores[Vendedor] · Valores: Receita, Meta no Período |
| Tabela | Vendedor, Regiao, Receita, Meta no Período, Atingimento da Meta %, Ranking Vendedor |
| Gráfico de colunas | Canal × Receita (dClientes não é necessário: use fVendas[Canal]) |

Na tabela: **Formatação condicional** em `Atingimento da Meta %` → Ícones (🟢 ≥ 100%, 🟡 80–99%, 🔴 < 80%).

### Página 3 — Análise de Lucro

| Visual | Campos |
|---|---|
| Dispersão | Detalhes: dProdutos[Produto] · X: Receita · Y: Margem % · Tamanho: Unidades Vendidas |
| Matriz | Linhas: Categoria > Produto · Valores: Receita, Lucro, Margem % |
| Cascata | Categoria: Categoria · Valores: Lucro |
| Linha | Receita Acumulada no Ano por Mes |

## 6. Finalização (o que faz o portfólio parecer profissional)

- **Interações**: Formatar → Editar interações, para o gráfico de linhas não filtrar o ranking, por exemplo.
- **Navegação**: Inserir → Botões → Navegador de páginas.
- **Dica de ferramenta**: aba "Visão Geral" → botão direito num visual → Interações.
- Padronize fontes (Segoe UI), títulos e cores; alinhe visuais (Formatar → Alinhar).
- Salve como `Dashboard_Vendas.pbix`.
- Para o portfólio: **Arquivo → Exportar → PDF** e tire prints, ou publique (Arquivo → Publicar) com conta Microsoft.

## 7. Insights que dá para destacar (confira nos seus visuais)

- Sazonalidade forte em **novembro e dezembro** (Black Friday / Natal).
- 2025 cresce cerca de **25%** sobre 2024 (R$ 6,1 mi vs R$ 4,9 mi; veja `Crescimento %`).
- Acessórios têm a **maior margem** (~35%) e Áudio vem em seguida (~31%); Notebooks, Smartphones e Monitores têm a maior receita, mas margem menor (17–21%).
- A região **Sudeste** concentra a maior parte da receita (~38%), seguida de Sul e Nordeste.

## Arquivos

- `Vendas.xlsx` — base de dados.
- `gerar_dados.py` — script que gera a base (pode rodar de novo com outra `seed` para outros números).
