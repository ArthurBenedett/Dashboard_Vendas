"""Monta as 4 paginas do relatorio (tema proprio, titulos que afirmam conclusoes, navegacao e
pagina de conclusoes) dentro de uma copia de um .pbix salvo pelo Power BI.
Le Dashboard_Vendas.pbix (traz o modelo de dados, o tema e as formatacoes) e grava
Dashboard_Vendas_novo.pbix na raiz do projeto, sem tocar no Dashboard_Vendas.pbix."""
import hashlib
import json
import re
import zipfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
ORIGEM = RAIZ / "Dashboard_Vendas.pbix"
DESTINO = RAIZ / "Dashboard_Vendas_novo.pbix"
SCHEMA = "https://developer.microsoft.com/json-schemas/fabric/item/report/definition/"

# paleta
TINTA = "#0F1B2D"
AZUL = "#1B3A5C"
LARANJA = "#E8731A"
VERDE = "#2E8B7A"
CINZA = "#9AA5B1"
TEXTO = "#374151"
FUNDO = "#F6F4EF"
BORDA = "#E3DED3"


def hid(*partes):
    return hashlib.md5("|".join(partes).encode()).hexdigest()[:20]


def lit(v):
    return {"expr": {"Literal": {"Value": v}}}


def txt(s):
    return lit("'" + s.replace("'", "''") + "'")


def cor(c):
    return {"solid": {"color": txt(c)}}


def col(ent, prop):
    return ("Column", ent, prop)


def med(ent, prop):
    return ("Measure", ent, prop)


def ref(c):
    k, e, p = c
    return {k: {"Expression": {"SourceRef": {"Entity": e}}, "Property": p}}


# Colunas do modelo sem acento no nome; o relatorio mostra o nome correto.
NOMES_EXIBIDOS = {("dCalendario", "Mes"): "Mês", ("dClientes", "Regiao"): "Região",
                  ("dVendedores", "Regiao"): "Região"}


def proj(c, active=False):
    k, e, p = c
    d = {"field": ref(c), "queryRef": f"{e}.{p}", "nativeQueryRef": p}
    if (e, p) in NOMES_EXIBIDOS:
        d["displayName"] = NOMES_EXIBIDOS[(e, p)]
    if active:
        d["active"] = True
    return d


def query(roles, sort=None):
    q = {"queryState": {r: {"projections": [proj(c, a) for c, a in cs]} for r, cs in roles.items()}}
    if sort:
        q["sortDefinition"] = {"sort": [{"field": ref(sort[0]), "direction": sort[1]}],
                               "isDefaultSort": len(sort) < 3}
    return q


def A(*cs):
    return [(c, True) for c in cs]


def V(*cs):
    return [(c, False) for c in cs]


def container(titulo=None, fundo=True, bg="#FFFFFF"):
    o = {}
    if titulo:
        o["title"] = [{"properties": {"show": lit("true"), "text": txt(titulo),
                                      "fontColor": cor(TINTA), "fontSize": lit("13D"),
                                      "bold": lit("true")}}]
    if fundo:
        o["background"] = [{"properties": {"show": lit("true"), "color": cor(bg)}}]
        o["border"] = [{"properties": {"show": lit("true"), "color": cor(BORDA), "radius": lit("10D")}}]
    return o


class Pagina:
    def __init__(self, nome, titulo):
        self.nome, self.titulo, self.visuais = nome, titulo, []

    def add(self, tipo, x, y, w, h, q=None, titulo=None, objects=None, fundo=True, bg="#FFFFFF", extra=None):
        i = len(self.visuais)
        v = {"$schema": SCHEMA + "visualContainer/2.14.0/schema.json", "name": hid(self.nome, str(i)),
             "position": {"x": x, "y": y, "z": i, "height": h, "width": w, "tabOrder": i},
             "visual": {"visualType": tipo, "drillFilterOtherVisuals": True}}
        if q:
            v["visual"]["query"] = q
        if objects:
            v["visual"]["objects"] = objects
        c = container(titulo, fundo, bg)
        if c:
            v["visual"]["visualContainerObjects"] = c
        if extra:
            v.update(extra)
        self.visuais.append(v)

    def texto(self, x, y, w, h, paragrafos, fundo=False, bg="#FFFFFF"):
        """paragrafos: lista de (texto, tamanho_pt, negrito, cor)"""
        ps = [{"textRuns": [{"value": t, "textStyle": {"fontSize": f"{s}pt",
                                                      "fontWeight": "bold" if b else "normal", "color": c}}]}
              for t, s, b, c in paragrafos]
        self.add("textbox", x, y, w, h, objects={"general": [{"properties": {"paragraphs": ps}}]},
                 fundo=fundo, bg=bg)

    def cabecalho(self, titulo, subtitulo):
        self.texto(40, 14, 1200, 80, [(titulo, 26, True, TINTA), (subtitulo, 12, False, "#6B7280")])
        self.add("pageNavigator", 40, 96, 860, 44, fundo=False)

    def cartao(self, x, y, w, h, medida):
        self.add("cardVisual", x, y, w, h, q=query({"Data": V(medida)}))

    def seg_ano(self, x=1580, y=20, w=300, h=80, ano=2025):
        ent, prop = "dCalendario", "Ano"
        c = col(ent, prop)
        obj = {"data": [{"properties": {"mode": lit("'Basic'")}}],
               "general": [{"properties": {"orientation": lit("1D"), "filter": {"filter": {
                   "Version": 2, "From": [{"Name": "d", "Entity": ent, "Type": 0}],
                   "Where": [{"Condition": {"In": {"Expressions": [{"Column": {
                       "Expression": {"SourceRef": {"Source": "d"}}, "Property": prop}}],
                       "Values": [[{"Literal": {"Value": f"{ano}L"}}]]}}}]}}}}]}
        self.add("slicer", x, y, w, h, q=query({"Values": A(c)}), objects=obj,
                 extra={"filterConfig": {"filters": [{"name": hid(self.nome, "f"), "field": ref(c),
                                                      "type": "Advanced"}]}})

    def seg_drop(self, x, y, w, h, campo):
        self.add("slicer", x, y, w, h, q=query({"Values": A(campo)}),
                 objects={"data": [{"properties": {"mode": lit("'Dropdown'")}}]})

    def json_pagina(self):
        return {"$schema": SCHEMA + "page/2.1.0/schema.json", "name": self.nome, "displayName": self.titulo,
                "displayOption": "FitToPage", "height": 1080, "width": 1920,
                "objects": {"background": [{"properties": {"color": cor(FUNDO), "transparency": lit("0D")}}]}}


# ---------- campos ----------
RECEITA = med("fVendas", "Receita")
LUCRO = med("fVendas", "Lucro")
MARGEM = med("fVendas", "Margem %")
TICKET = med("fVendas", "Ticket Médio")
UNID = med("fVendas", "Unidades Vendidas")
RECEITA_AA = med("fVendas", "Receita Ano Anterior")
CRESC = med("fVendas", "Crescimento %")
META = med("fVendas", "Meta no Período")
ATING = med("fVendas", "Atingimento da Meta %")
RANK = med("fVendas", "Ranking Vendedor")
MES = col("dCalendario", "Mes")
CATEG = col("dProdutos", "Categoria")
PRODUTO = col("dProdutos", "Produto")
REGIAO_CLI = col("dClientes", "Regiao")
VENDEDOR = col("dVendedores", "Vendedor")
REGIAO_VEN = col("dVendedores", "Regiao")
DESCONTO = col("fVendas", "Desconto")
DESC, ASC = "Descending", "Ascending"
SUB = "Loja de eletrônicos online · dados simulados, 2024–2025"

# ================= PAGINA 1 =================
p1 = Pagina("d89f5f2c89229012949e", "Visão Geral")
p1.cabecalho("A receita cresce, a margem não acompanha", SUB)
p1.seg_ano()
for i, m in enumerate([RECEITA, CRESC, MARGEM, TICKET]):
    p1.cartao(40 + i * 465, 150, 445, 130, m)
p1.add("lineChart", 40, 300, 1130, 350, titulo="Novembro e dezembro concentram um quarto da receita",
       q=query({"Category": A(MES), "Y": V(RECEITA, RECEITA_AA)}, sort=(MES, ASC)))
p1.add("barChart", 1190, 300, 690, 350, titulo="Sudeste concentra quase 40% da receita",
       q=query({"Category": A(REGIAO_CLI), "Y": V(RECEITA)}, sort=(RECEITA, DESC)))
p1.add("scatterChart", 40, 670, 930, 370, titulo="Mais receita não significa mais lucro",
       q=query({"Category": A(CATEG), "X": V(RECEITA), "Y": V(MARGEM), "Size": V(LUCRO)}),
       objects={"categoryLabels": [{"properties": {"show": lit("true")}}]})
p1.add("columnChart", 990, 670, 890, 370, titulo="Com 15% de desconto, a margem cai de 25% para 11%",
       q=query({"Category": A(DESCONTO), "Y": V(MARGEM)}, sort=(DESCONTO, ASC)),
       objects={"dataPoint": [{"properties": {"fill": cor(LARANJA)}}]})

# ================= PAGINA 2 =================
p2 = Pagina(hid("v2", "p2"), "Vendedores e Metas")
p2.cabecalho("Todos batem a meta porque ela está baixa",
             "A meta anual (R$ 4,70 mi) é menor que o que já se vendeu em 2024 (R$ 4,89 mi)")
p2.seg_ano(x=1580)
p2.seg_drop(1280, 20, 280, 80, REGIAO_VEN)
for i, m in enumerate([RECEITA, META, ATING]):
    p2.cartao(40 + i * 620, 150, 600, 130, m)
p2.add("clusteredBarChart", 40, 300, 1130, 740, titulo="Receita e meta por vendedor",
       q=query({"Category": A(VENDEDOR), "Y": V(RECEITA, META)}, sort=(RECEITA, DESC)))
p2.add("tableEx", 1190, 300, 690, 740, titulo="Ranking de vendedores",
       q=query({"Values": V(RANK, VENDEDOR, RECEITA, ATING)}, sort=(RANK, ASC, "explicito")),
       objects={"grid": [{"properties": {"textSize": lit("13D"), "rowPadding": lit("6D")}}],
                "total": [{"properties": {"totals": lit("false")}}]})

# ================= PAGINA 3 =================
p3 = Pagina(hid("v2", "p3"), "Análise de Lucro")
p3.cabecalho("Notebooks vendem muito e lucram pouco",
             "Os produtos de maior receita estão entre os de menor margem")
p3.seg_ano(x=1580)
p3.seg_drop(1280, 20, 280, 80, CATEG)
p3.add("scatterChart", 40, 150, 1130, 470, titulo="Receita x margem por produto",
       q=query({"Category": A(PRODUTO), "Series": A(CATEG), "X": V(RECEITA), "Y": V(MARGEM)}),
       objects={"categoryLabels": [{"properties": {"show": lit("true")}}]})
p3.add("barChart", 1190, 150, 690, 470, titulo="Margem por categoria: acessórios e áudio lideram",
       q=query({"Category": A(CATEG), "Y": V(MARGEM)}, sort=(MARGEM, DESC)))
p3.add("pivotTable", 40, 640, 1000, 400, titulo="Detalhe por categoria e produto",
       q=query({"Rows": A(CATEG, PRODUTO), "Values": V(RECEITA, LUCRO, MARGEM)}))
p3.add("barChart", 1060, 640, 820, 400, titulo="Lucro por produto",
       q=query({"Category": A(PRODUTO), "Y": V(LUCRO)}, sort=(LUCRO, DESC)))

# ================= PAGINA 4 =================
p4 = Pagina(hid("v2", "p4"), "Conclusões")
p4.cabecalho("O que os dados dizem e o que eu faria", "Números de 2025, comparados com 2024")


def cartao_texto(x, y, w, h, paragrafos, bg="#FFFFFF"):
    """Card com respiro: um fundo vazio e, por cima, o texto afastado das bordas."""
    p4.texto(x, y, w, h, [(" ", 8, False, TEXTO)], fundo=True, bg=bg)
    p4.texto(x + 28, y + 24, w - 56, h - 48, paragrafos)


def achado(x, y, numero, titulo, corpo, w=600, h=340):
    cartao_texto(x, y, w, h, [(numero, 48, True, LARANJA), (titulo, 22, True, AZUL), (" ", 8, False, TEXTO),
                              (corpo, 18, False, TEXTO)])


achado(40, 150, "+25,3%", "Crescemos, a margem não",
       "A receita foi de R$ 4,89 mi para R$ 6,13 mi, mas a margem ficou em 21,8%, igual aos 21,6% "
       "de 2024. Vendemos mais, não melhor.")
achado(660, 150, "11,3%", "O desconto custa caro",
       "É a margem das vendas com 15% de desconto, contra 24,8% sem desconto. "
       "Quase metade dos pedidos (45%) sai com algum desconto.")
achado(1280, 150, "17,6%", "Notebooks rendem pouco",
       "É a margem dos notebooks, que são 30% da receita e 24% do lucro. O Notebook Gamer X sozinho "
       "vale 13,5% da receita e tem a pior margem (14,4%).")
achado(40, 510, "28,5%", "Acessórios e áudio são o lucro escondido",
       "É a fatia do lucro que vem de acessórios e áudio, que respondem por só 19% da receita. "
       "As margens ficam entre 31% e 36%.", h=380)
achado(660, 510, "130%", "A meta de 2025 estava baixa",
       "Foi o atingimento total da meta. A meta anual de R$ 4,70 mi é menor que o vendido em 2024 "
       "(R$ 4,89 mi), então todos os vendedores passam de 100%.", h=380)
cartao_texto(1280, 510, 600, 380, [
    ("O que eu faria", 22, True, "#FFFFFF"), (" ", 8, False, "#FFFFFF"),
    ("1. Limitar desconto acima de 10% (notebooks e monitores).", 15, False, "#FFFFFF"),
    (" ", 8, False, "#FFFFFF"),
    ("2. Vender acessórios e áudio junto com os notebooks.", 15, False, "#FFFFFF"),
    (" ", 8, False, "#FFFFFF"),
    ("3. Preparar estoque e campanha para novembro e dezembro.", 15, False, "#FFFFFF"),
    (" ", 8, False, "#FFFFFF"),
    ("4. Refazer as metas com base no ano anterior.", 15, False, "#FFFFFF"),
], bg=AZUL)
cartao_texto(40, 910, 1840, 130, [
    ("Sobre o projeto", 18, True, AZUL), (" ", 4, False, TEXTO),
    ("Dados simulados em Python (5.280 vendas, 16 produtos, 200 clientes, 10 vendedores). "
     "Modelo em estrela no Power BI, com 13 medidas em DAX.",
     13, False, TEXTO)])

PAGINAS = [p1, p2, p3, p4]

TEMA = {
    "name": "Tema Eletro",
    # ordem: azul, cinza (ano anterior/meta), verde, laranja (4a serie = Notebooks na dispersao)
    "dataColors": [AZUL, CINZA, VERDE, LARANJA, "#C9B8A0", "#5B7A99", "#8C3B2E", "#B8C4D0"],
    "background": "#FFFFFF", "foreground": TINTA, "tableAccent": AZUL,
    "good": VERDE, "neutral": CINZA, "bad": LARANJA,
    "maximum": AZUL, "center": "#E9E4DA", "minimum": "#C9D6E3",
    "visualStyles": {"*": {"*": {
        "valueAxis": [{"gridlineColor": {"solid": {"color": "#E7E3DA"}}}],
        "categoryAxis": [{"gridlineColor": {"solid": {"color": "#E7E3DA"}}}]}}},
}


def dump(o):
    return json.dumps(o, ensure_ascii=False, separators=(",", ":")).encode("utf-8")


def main():
    zin = zipfile.ZipFile(ORIGEM)
    zout = zipfile.ZipFile(DESTINO, "w", zipfile.ZIP_DEFLATED)
    for item in zin.infolist():
        n = item.filename
        if n.startswith("Report/definition/pages/") or n == "SecurityBindings":
            continue
        dados = zin.read(n)
        if n == "[Content_Types].xml":
            dados = re.sub(r'<Override PartName="/SecurityBindings"[^>]*/>', "",
                           dados.decode("utf-8")).encode("utf-8")
        if n.endswith("RegisteredResources/TemaEletro.json"):
            tj = json.loads(dados.decode("utf-8-sig"))
            tj["dataColors"] = TEMA["dataColors"]
            dados = dump(tj)
        zout.writestr(item, dados)
    base = "Report/definition/pages/"
    zout.writestr(base + "pages.json", dump({
        "$schema": SCHEMA + "pagesMetadata/1.1.0/schema.json",
        "pageOrder": [p.nome for p in PAGINAS], "activePageName": PAGINAS[0].nome}))
    total = 0
    for p in PAGINAS:
        zout.writestr(f"{base}{p.nome}/page.json", dump(p.json_pagina()))
        for v in p.visuais:
            zout.writestr(f"{base}{p.nome}/visuals/{v['name']}/visual.json", dump(v))
            total += 1
    zout.close()
    print(f"OK: {len(PAGINAS)} paginas, {total} visuais -> {DESTINO}")


if __name__ == "__main__":
    main()
