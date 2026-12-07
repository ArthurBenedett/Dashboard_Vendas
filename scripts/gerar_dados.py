"""Gera a base de dados fictícia de vendas (Vendas.xlsx) para o projeto Power BI.
Modelo estrela: fVendas (fato) + dProdutos, dClientes, dVendedores (dimensoes).
A tabela calendario e criada no Power BI com DAX (ver medidas_dax.md)."""
import random
from datetime import date, timedelta
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill
from openpyxl.worksheet.table import Table, TableStyleInfo

random.seed(42)

# ---------- Produtos ----------
catalogo = {
    "Notebooks":   [("Notebook Pro 15", 4200, 0.22), ("Notebook Air 13", 3400, 0.24), ("Notebook Gamer X", 6800, 0.18)],
    "Smartphones": [("Smartphone Alpha", 2400, 0.25), ("Smartphone Beta", 1500, 0.28), ("Smartphone Max", 4300, 0.20)],
    "Acessórios":  [("Mouse Sem Fio", 90, 0.45), ("Teclado Mecânico", 320, 0.38), ("Headset Pro", 410, 0.35), ("Webcam HD", 230, 0.40)],
    "Monitores":   [("Monitor 24 pol", 880, 0.26), ("Monitor 27 pol 4K", 2100, 0.23), ("Monitor Curvo 32", 2900, 0.21)],
    "Áudio":       [("Caixa Bluetooth", 280, 0.42), ("Fone ANC", 790, 0.33), ("Soundbar", 1100, 0.30)],
}
produtos = []
pid = 1
for cat, itens in catalogo.items():
    for nome, preco, margem in itens:
        custo = round(preco * (1 - margem), 2)
        produtos.append((pid, nome, cat, float(preco), custo))
        pid += 1

# ---------- Vendedores / regioes ----------
regioes = {"Sudeste": ["SP", "RJ", "MG"], "Sul": ["PR", "RS", "SC"], "Nordeste": ["BA", "PE", "CE"],
           "Centro-Oeste": ["DF", "GO"], "Norte": ["AM", "PA"]}
nomes_vend = ["Ana Souza", "Bruno Lima", "Carla Mendes", "Diego Rocha", "Elisa Prado", "Fábio Nunes",
              "Gabriela Costa", "Henrique Alves", "Isabela Torres", "João Pereira"]
vendedores = []
reg_list = list(regioes.keys())
for i, n in enumerate(nomes_vend, start=1):
    reg = reg_list[(i - 1) % len(reg_list)]
    meta = {"Sudeste": 850000.0, "Sul": 520000.0, "Nordeste": 520000.0, "Centro-Oeste": 230000.0, "Norte": 230000.0}[reg]
    vendedores.append((i, n, reg, meta))

# ---------- Clientes ----------
nomes = ["Mariana", "Lucas", "Fernanda", "Rafael", "Patrícia", "Thiago", "Camila", "Rodrigo", "Juliana", "Marcos",
         "Aline", "Gustavo", "Beatriz", "Felipe", "Larissa", "André", "Renata", "Vinícius", "Priscila", "Leandro"]
sobrenomes = ["Silva", "Santos", "Oliveira", "Pereira", "Ferreira", "Almeida", "Ribeiro", "Carvalho", "Gomes", "Martins"]
clientes = []
for i in range(1, 201):
    reg = random.choices(reg_list, weights=[40, 22, 20, 10, 8])[0]
    estado = random.choice(regioes[reg])
    tipo = random.choices(["Pessoa Física", "Empresa"], weights=[65, 35])[0]
    nome = f"{random.choice(nomes)} {random.choice(sobrenomes)}" if tipo == "Pessoa Física" else f"{random.choice(sobrenomes)} {random.choice(['Tech','Comércio','Serviços','Soluções'])} Ltda"
    clientes.append((i, nome, tipo, estado, reg))

# ---------- Vendas ----------
inicio, fim = date(2024, 1, 1), date(2025, 12, 31)
dias = (fim - inicio).days
canais = ["Loja Online", "Loja Física", "Marketplace", "Televendas"]
sazonal = {1: .8, 2: .75, 3: .85, 4: .9, 5: 1.05, 6: .95, 7: .9, 8: .95, 9: 1.0, 10: 1.1, 11: 1.6, 12: 1.5}
vendas = []
vid = 1
d = inicio
while d <= fim:
    n_pedidos = max(0, int(random.gauss(7, 2) * sazonal[d.month] * (1.0 + (d.year - 2024) * 0.15)))
    for _ in range(n_pedidos):
        cli = random.choice(clientes)
        # vendedor da mesma regiao do cliente quando possivel
        cand = [v for v in vendedores if v[2] == cli[4]] or vendedores
        vend = random.choice(cand)
        prod = random.choices(produtos, weights=[3 if p[3] < 500 else 2 if p[3] < 3000 else 1 for p in produtos])[0]
        qtd = random.choices([1, 2, 3, 4, 5], weights=[55, 22, 12, 7, 4])[0]
        if prod[3] > 2000:
            qtd = min(qtd, 2)
        desconto = random.choices([0, 0.05, 0.10, 0.15], weights=[55, 20, 15, 10])[0]
        vendas.append((vid, d, prod[0], cli[0], vend[0], random.choice(canais), qtd, prod[3], desconto))
        vid += 1
    d += timedelta(days=1)

# ---------- Excel ----------
wb = Workbook()
wb.remove(wb.active)

def aba(nome, cabecalho, linhas, fmt=None):
    ws = wb.create_sheet(nome)
    ws.append(cabecalho)
    for l in linhas:
        ws.append(list(l))
    ref = f"A1:{chr(64 + len(cabecalho))}{len(linhas) + 1}"
    t = Table(displayName=nome, ref=ref)
    t.tableStyleInfo = TableStyleInfo(name="TableStyleMedium2", showRowStripes=True)
    ws.add_table(t)
    for i, _ in enumerate(cabecalho, start=1):
        ws.column_dimensions[chr(64 + i)].width = 20
    if fmt:
        for col, f in fmt.items():
            for r in range(2, len(linhas) + 2):
                ws[f"{col}{r}"].number_format = f

aba("dProdutos", ["ProdutoID", "Produto", "Categoria", "PrecoTabela", "CustoUnitario"], produtos)
aba("dClientes", ["ClienteID", "Cliente", "TipoCliente", "Estado", "Regiao"], clientes)
aba("dVendedores", ["VendedorID", "Vendedor", "Regiao", "MetaAnual"], vendedores)
aba("fVendas", ["VendaID", "DataVenda", "ProdutoID", "ClienteID", "VendedorID", "Canal", "Quantidade", "PrecoUnitario", "Desconto"],
    vendas, fmt={"B": "dd/mm/yyyy", "I": "0%"})

wb.save(Path(__file__).resolve().parent.parent / "Vendas.xlsx")  # fica na raiz do projeto
print(f"OK: {len(vendas)} vendas, {len(produtos)} produtos, {len(clientes)} clientes, {len(vendedores)} vendedores")
