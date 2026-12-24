"""Carros de Porto Áureo: sedã (também o táxi), SUV, hatch e van. Todos inventados, sem marca.

No Blender: aba Scripting > Open > este arquivo > Run Script. Os carros aparecem na coleção "Carros", lado a lado,
e são exportados para public/modelos/carros.glb do projeto (ou para a sua pasta pessoal, se o script estiver fora dele).
Pelo terminal: blender --background --python blender/carros.py

Cada carro sai em dois níveis: "-perto" (até uns 16 m do herói) e "-medio" (até 65 m). Os mais distantes são feitos no jogo.
Medidas em metros, iguais às de SHAPES em src/city/cars.ts, que também mandam na colisão: mude nos dois lugares.
Aqui a conta usa os eixos do jogo (x para o lado, y para cima, z para trás); só a função no_blender troca para os do Blender.
As cores são só para ver no Blender. No jogo, o nome do material diz o que é cada parte, e createCarMaterial
(src/city/materials.ts) pinta e desenha vidros, faróis, grade e frestas das portas.
"""
import math
from pathlib import Path

import bpy  # antes de bmesh, para também funcionar fora do Blender
import bmesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import barycentric_transform

# --- AJUSTES ---------------------------------------------------------------------------------------------------------
# nome: colunas da carroceria, linhas da carroceria, colunas da cabine, linhas da cabine, lados do pneu
DETALHE = {"perto": (46, 24, 26, 15, 28), "medio": (20, 10, 12, 7, 12)}
FOLGA_RODA = 0.055   # espaço entre o pneu e a caixa de roda
PARALAMA = 0.024     # quanto o para-lama incha em volta da roda
# topo: altura do capô, da linha das janelas e da mala ao longo de z. frente, tras: z da cabine no pé e no teto.
# quina: 3 = frente bem arredondada vista de cima, 7 = quase reta (frente, traseira).
CARROS = {
    "seda": dict(meio=2.36, largura=0.92, teto=1.45, roda=0.335, eixos=(-1.42, 1.4), frente=(-1.08, -0.3), tras=(1.86, 0.98), aperto=(0.91, 0.7),
                 soleira=0.23, quina=(4.3, 5.8), topo=[(-2.36, 0.64), (-2.24, 0.76), (-1.8, 0.87), (-1, 0.97), (1.6, 1.03), (2.2, 1.02), (2.36, 0.88)]),
    "suv": dict(meio=2.38, largura=0.97, teto=1.73, roda=0.38, eixos=(-1.45, 1.42), frente=(-1.12, -0.42), tras=(2.24, 1.9), aperto=(0.92, 0.76),
                soleira=0.3, quina=(4.8, 6.5), topo=[(-2.38, 0.8), (-2.27, 0.96), (-1.75, 1.06), (-1, 1.12), (2.2, 1.17), (2.38, 1.02)]),
    "hatch": dict(meio=2.04, largura=0.88, teto=1.5, roda=0.325, eixos=(-1.28, 1.26), frente=(-1.14, -0.38), tras=(1.92, 1.42), aperto=(0.91, 0.73),
                  soleira=0.23, quina=(4.1, 5.4), topo=[(-2.04, 0.68), (-1.93, 0.81), (-1.5, 0.92), (-0.95, 1), (1.8, 1.07), (2.04, 0.92)]),
    "van": dict(meio=2.65, largura=0.99, teto=2.2, roda=0.36, eixos=(-1.72, 1.62), frente=(-1.96, -1.2), tras=(2.6, 2.52), aperto=(0.95, 0.84),
                soleira=0.23, quina=(4.8, 8), topo=[(-2.65, 0.82), (-2.54, 1), (-2.1, 1.12), (-1.7, 1.2), (2.5, 1.24), (2.65, 1.14)]),
}
# Corte da lataria, de baixo para cima: altura (0 soleira, 1 ombro) e quanto recua no lado, na frente e atrás.
CORTE = [(0, 0.085, 0.15, 0.13), (0.03, 0.045, 0.09, 0.075), (0.1, 0.02, 0.035, 0.03), (0.2, 0.012, 0.004, 0.004), (0.36, 0.006, 0, 0), (0.47, 0.002, 0.004, 0.003),
         (0.51, 0, 0.036, 0.03), (0.66, 0, 0.044, 0.038), (0.77, 0.003, 0.056, 0.044), (0.85, 0.014, 0.076, 0.054), (0.92, 0.034, 0.108, 0.07), (0.97, 0.058, 0.155, 0.1), (0.993, 0.088, 0.21, 0.14), (1, 0.125, 0.28, 0.19)]
# Corte da cabine: altura (0 pé, 1 teto) e recuo no lado, na frente e atrás.
CORTE_CABINE = [(0, 0, 0, 0), (0.25, 0, 0, 0), (0.5, 0, 0, 0), (0.75, 0, 0, 0), (0.88, 0.001, 0.004, 0.003), (0.935, 0.009, 0.022, 0.014), (0.968, 0.028, 0.06, 0.036), (0.988, 0.06, 0.12, 0.075), (1.0, 0.11, 0.21, 0.14)]
# nome: cor no Blender (sRGB), rugosidade, metal
MATERIAIS = {
    "carroceria": (0xE0A20C, 0.25, 0.2), "cabine": (0x303840, 0.15, 0.3), "pintura": (0xE0A20C, 0.25, 0.2), "roda": (0x3A3C40, 0.6, 0.3), "fundo": (0x050505, 1, 0),
    "plastico": (0x101112, 0.7, 0), "aro": (0xA8ABB0, 0.3, 0.9), "pneu": (0x0C0C0D, 0.92, 0), "luminoso": (0xFFF0C8, 0.4, 0), "espelho": (0x9AA6B0, 0.05, 1), "cromado": (0xC8CCD0, 0.15, 1),
}
# ---------------------------------------------------------------------------------------------------------------------

NOME = "Carros"
no_blender = lambda p: Vector((p[0], -p[2], p[1]))


def curva(pontos, t):
    """Catmull-Rom centrípeta simplificada: passa por todos os pontos; t (array) vai de 0 a len - 1."""
    p = np.asarray(pontos, float)
    p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    i = np.clip(t.astype(int), 0, len(p) - 4)
    f = (t - i)[:, None]
    a, b, c, d = p[i], p[i + 1], p[i + 2], p[i + 3]
    return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f**2 + (3 * b - a - 3 * c + d) * f**3)


def espalhar(linhas, n, dobra=0.35):
    """n posições ao longo de linhas densas, mais juntas onde alguma delas se curva."""
    peso = 0
    for linha in linhas:
        passo = np.diff(linha, axis=0)
        tam = np.linalg.norm(passo, axis=1)
        d = passo / np.maximum(tam, 1e-9)[:, None]
        giro = np.arccos(np.clip((d[1:] * d[:-1]).sum(1), -1, 1))
        giro = np.concatenate([[0], giro]) + np.concatenate([giro, [0]])
        peso = peso + tam / tam.sum() + dobra * giro
    soma = np.concatenate([[0], np.cumsum(peso)])
    return np.interp(np.linspace(0, soma[-1], n), soma, np.linspace(0, 1, len(soma)))


def contorno(a, quina):
    """Metade direita de uma superelipse, da frente (0, -1) à traseira (0, 1). a de 0 a 1."""
    g = a * math.pi
    n = np.where(a < 0.5, quina[0], quina[1])
    x, z = np.sin(g), -np.cos(g)
    r = (np.abs(x)**n + np.abs(z)**n)**(-1 / n)
    x, z = x * r, z * r
    x[(a <= 0) | (a >= 1)] = 0
    return x, z, n


class Superficie:
    """Pele lisa: ponto(colunas, linhas). A normal de qualquer malha vem de uma versão muito densa dela."""

    def __init__(self, ponto):
        self.ponto = ponto
        nc, nl = 260, 150
        g = ponto(np.linspace(0, 1, nc), np.linspace(0, 1, nl))
        self.grade = g
        dc, dl = np.gradient(g, axis=0), np.gradient(g, axis=1)
        n = np.cross(dc, dl)
        n[:, -1] = (0, 1, 0)
        n[0, :, 0] = n[-1, :, 0] = 0  # sem emenda no meio do carro
        n /= np.maximum(np.linalg.norm(n, axis=2), 1e-12)[..., None]
        if n[nc // 2, nl // 3, 0] < 0:
            n[:, :-1] *= -1
        self.v = [Vector(p) for p in g.reshape(-1, 3)]
        self.n = [Vector(p) for p in n.reshape(-1, 3)]
        i = np.arange((nc - 1) * nl).reshape(nc - 1, nl)[:, :-1].ravel()
        self.f = [t for a in i.tolist() for t in ((a, a + nl, a + nl + 1), (a, a + nl + 1, a + 1))]
        self.arvore = BVHTree.FromPolygons(self.v, self.f)

    def normal(self, p):
        q, _, f, _ = self.arvore.find_nearest(p)
        t = self.f[f]
        return barycentric_transform(q, *(self.v[k] for k in t), *(self.n[k] for k in t)).normalized()

    def lado(self, y, z):
        """x da lataria nesta altura e posição."""
        q = self.arvore.ray_cast(Vector((3, y, z)), Vector((-1, 0, 0)))[0]
        return q.x if q else None

    def malha(self, nc, nl):
        """Pontos e faces de uma versão mais leve; as colunas e linhas se juntam nas curvas."""
        g = self.grade
        colunas = espalhar([g[:, g.shape[1] // 4], g[:, g.shape[1] // 2]], nc)
        linhas = espalhar([g[g.shape[0] // 2], g[4]], nl)
        p = self.ponto(colunas, linhas)
        i = np.arange((nc - 1) * nl).reshape(nc - 1, nl)[:, :-1].ravel()
        return p, [(a, a + nl, a + nl + 1, a + 1) for a in i.tolist()]


def ao_longo(c):
    """Altura do topo ao longo do carro, com os cantos da linha amaciados."""
    z, y = zip(*c["topo"])
    fino = np.linspace(-c["meio"] - 0.6, c["meio"] + 0.6, 1200)
    alto = np.interp(fino, z, y)
    inicio, fim = fino < z[0], fino > z[-1]
    alto[inicio] = y[0] + (fino[inicio] - z[0]) * 0.6
    alto[fim] = y[-1] - (fino[fim] - z[-1]) * 0.6
    janela = np.hanning(2 * 95 + 1)
    macio = np.convolve(np.pad(alto, 95, mode="edge"), janela / janela.sum(), "valid")
    return lambda q: np.interp(q, fino, macio)


def carroceria(c):
    topo, meio, larg = ao_longo(c), c["meio"], c["largura"] - 0.02
    corte = [k for k in CORTE]
    fim = (len(corte) - 1) / (len(corte) + 3)  # depois disto a linha corre por cima, até o meio

    def ponto(a, b):
        x0, z0, n = contorno(np.asarray(a, float), c["quina"])
        gx, gz = np.abs(x0)**(n - 1) / larg, np.abs(z0)**(n - 1) / meio
        g = np.hypot(gx, gz)
        nx, nz = (gx / g)**2, (gz / g)**2
        sx, sz = gx / g, np.sign(z0) * gz / g
        b = np.asarray(b, float)
        k = curva(corte, np.minimum(b / fim, 1) * (len(corte) - 1))
        dentro = np.clip((b - fim) / (1 - fim), 0, 1)
        saida = np.zeros((len(x0), len(b), 3))
        for j in range(len(b)):
            v, lado, frente, tras = k[j]
            v = min(v, 1) if dentro[j] == 0 else 1
            recuo = nx * lado + nz * np.where(z0 < 0, frente, tras)
            x, z = x0 * larg - sx * recuo, z0 * meio - sz * recuo
            z = z * (1 - dentro[j])
            x = x * (1 - dentro[j])
            ponta = np.maximum(0, 1 - (meio - np.abs(z)) / 0.6)
            baixo = c["soleira"] + 0.05 * ponta**2
            alto = topo(z) + 0.035 * (1 - (x / larg)**2) - 0.012
            y = baixo + v * (alto - baixo)
            # Para-lamas: a chapa incha em volta de cada roda e volta a ser lisa.
            if dentro[j] == 0:
                for e in c["eixos"]:
                    r = np.hypot(z - e, y - c["roda"])
                    x = x + PARALAMA * np.exp(-((r - c["roda"] - 0.1) / 0.17)**2) * nx * min(1, (1 - v) * 6)
            saida[:, j] = np.stack([x, y, z], 1)
        return saida
    return Superficie(ponto)


def cabine(c):
    pe = float(np.interp(0, *zip(*c["topo"]))) - 0.05
    corte = CORTE_CABINE
    fim = (len(corte) - 1) / (len(corte) + 3)
    quina = (5.2, 5.2) if c["teto"] < 2 else (6, 9)

    def ponto(a, b):
        x0, z0, n = contorno(np.asarray(a, float), quina)
        b = np.asarray(b, float)
        k = curva(corte, np.minimum(b / fim, 1) * (len(corte) - 1))
        dentro = np.clip((b - fim) / (1 - fim), 0, 1)
        saida = np.zeros((len(x0), len(b), 3))
        for j in range(len(b)):
            h, lado, frente, tras = k[j]
            h = min(max(h, 0), 1)
            zf, zt = (c[q][0] + (c[q][1] - c[q][0]) * h for q in ("frente", "tras"))
            w = c["largura"] * (c["aperto"][0] + (c["aperto"][1] - c["aperto"][0]) * h) + 0.03 * math.sin(math.pi * h)
            meio, metade = (zf + zt) / 2, (zt - zf) / 2
            gx, gz = np.abs(x0)**(n - 1) / w, np.abs(z0)**(n - 1) / metade
            g = np.hypot(gx, gz)
            nx, nz = (gx / g)**2, (gz / g)**2
            recuo = nx * lado + nz * np.where(z0 < 0, frente, tras)
            x = (x0 * w - gx / g * recuo) * (1 - dentro[j])
            z = meio + (z0 * metade - np.sign(z0) * gz / g * recuo) * (1 - dentro[j])
            abaula = 0.022 * (1 - (1 - dentro[j])**2)
            saida[:, j] = np.stack([x, np.full_like(x, pe + (c["teto"] - pe) * h + abaula), z], 1)
        return saida
    return Superficie(ponto)


class Peca:
    """Metade direita de um carro: pontos com normal, faces com material."""

    def __init__(self):
        self.v, self.n, self.f, self.m = [], [], [], []

    def malha(self, pontos, faces, cor, normais=None):
        base = len(self.v)
        pontos = [Vector(p) for p in pontos]
        if normais is None:
            normais = [Vector() for _ in pontos]
            for f in faces:
                a, b, d = pontos[f[0]], pontos[f[1]], pontos[f[-1]]
                k = (b - a).cross(d - a) if len(f) < 4 else (pontos[f[2]] - a).cross(d - b)
                for i in f:
                    normais[i] = normais[i] + k
            normais = [q.normalized() if q.length > 1e-12 else Vector((0, 1, 0)) for q in normais]
        self.v += pontos
        self.n += [Vector(q) for q in normais]
        self.f += [tuple(base + i for i in f) for f in faces]
        self.m += [cor] * len(faces)

    def fita(self, linhas, cor, fechada=False):
        """Superfície lisa entre linhas de pontos com o mesmo tamanho."""
        n = len(linhas[0])
        faces = [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for a in range(len(linhas) - 1) for i in range(n - (0 if fechada else 1))]
        self.malha([p for linha in linhas for p in linha], faces, cor)

    def bloco(self, centro, tam, cor, afina=(1, 1)):
        """Caixa de cantos vivos. afina: tamanho da face de fora (+x) em y e z."""
        x, y, z = (t / 2 for t in tam)
        q = [Vector(centro) + Vector((sx * x, sy * y * (afina[0] if sx > 0 else 1), sz * z * (afina[1] if sx > 0 else 1))) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
        for f in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)):
            self.malha([q[i] for i in f], [(0, 1, 2, 3)], cor)

    def ovo(self, centro, raios, cor, voltas=10, aneis=6, quina=3.8, corta=None):
        """Bolha de cantos cheios. corta: não passa deste z para trás, onde fica plana."""
        pot = lambda v: math.copysign(abs(v)**(2 / quina), v)
        linhas = []
        for i in range(aneis + 1):
            f = math.pi * i / aneis
            linhas.append([Vector(centro) + Vector((raios[0] * pot(math.cos(f)), raios[1] * pot(math.sin(f)) * pot(math.cos(g)), raios[2] * pot(math.sin(f)) * pot(math.sin(g))))
                           for g in (2 * math.pi * k / voltas for k in range(voltas))])
        if corta is not None:
            for linha in linhas:
                for p in linha:
                    p.z = min(p.z, corta)
        self.fita(linhas, cor, True)


def lataria(peca, c, pele, nc, nl, lados):
    """A pele da carroceria com as caixas de roda cortadas de verdade (Boolean)."""
    p, faces = pele.malha(nc, nl)
    n = nl
    pontos = [tuple(q) for q in p.reshape(-1, 3)]
    bm = bmesh.new()
    vs = [bm.verts.new(q) for q in pontos]
    for f in faces:
        bm.faces.new([vs[i] for i in f])
    # Fundo e parede do meio só fecham o volume para o corte; a parede sai depois.
    bm.faces.new([vs[a * n] for a in range(nc)]).material_index = 1
    bm.faces.new([vs[k] for k in range(n)] + [vs[(nc - 1) * n + k] for k in range(n - 1, -1, -1)]).material_index = 2
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    casca = bpy.data.meshes.new("casca")
    bm.to_mesh(casca)
    bm.free()
    corte = bmesh.new()
    for e in c["eixos"]:
        r, x0 = c["roda"] + FOLGA_RODA, c["largura"] - 0.34
        aneis = [[corte.verts.new((x, c["roda"] + r * math.cos(g), e + r * math.sin(g))) for g in (2 * math.pi * k / lados for k in range(lados))] for x in (x0, 1.4)]
        corte.faces.new(aneis[0])
        corte.faces.new(aneis[1][::-1])
        for i in range(lados):
            corte.faces.new((aneis[0][i], aneis[1][i], aneis[1][(i + 1) % lados], aneis[0][(i + 1) % lados]))
    for f in corte.faces:
        f.material_index = 1
    bmesh.ops.recalc_face_normals(corte, faces=corte.faces)
    faca = bpy.data.meshes.new("faca")
    corte.to_mesh(faca)
    corte.free()
    mats = [bpy.data.materials.get(f"corte-{i}") or bpy.data.materials.new(f"corte-{i}") for i in range(3)]
    a, b = bpy.data.objects.new("casca", casca), bpy.data.objects.new("faca", faca)
    for o in (a, b):
        bpy.context.scene.collection.objects.link(o)
        for m in mats:
            o.data.materials.append(m)
    mod = a.modifiers.new("rodas", "BOOLEAN")
    mod.operation, mod.object, mod.solver = "DIFFERENCE", b, "EXACT"
    bpy.context.view_layer.update()
    feito = bpy.data.meshes.new_from_object(a.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    for cor, indice in (("carroceria", 0), ("fundo", 1)):
        usados, fs, ns = {}, [], {}
        for f in feito.polygons:
            if f.material_index != indice:
                continue
            fs.append([usados.setdefault(i, len(usados)) for i in f.vertices])
            for i in f.vertices:
                ns[i] = ns.get(i, Vector()) + f.normal * f.area
        q = [feito.vertices[i].co.copy() for i in usados]
        peca.malha(q, fs, cor, [pele.normal(v) for v in q] if indice == 0 else [ns[i].normalized() for i in usados])
    for o in (a, b):
        m = o.data
        bpy.data.objects.remove(o)
        bpy.data.meshes.remove(m)
    bpy.data.meshes.remove(feito)
    for m in mats:
        bpy.data.materials.remove(m)


def labios(peca, c, pele, passos, cor):
    """Borda dobrada das caixas de roda, encostada na lataria."""
    r = c["roda"] + FOLGA_RODA
    largo = 0.05 if cor == "plastico" else 0.028
    for e in c["eixos"]:
        baixo = math.asin(min(1, (c["roda"] - c["soleira"] - 0.035) / r))
        linhas = [[], [], [], []]
        for i in range(passos + 1):
            g = -baixo + (math.pi + 2 * baixo) * i / passos
            for linha, (dr, dx) in zip(linhas, ((0.002, -0.07), (-0.004, 0.006), (largo * 0.6, 0.012), (largo, -0.003))):
                y, z = c["roda"] + (r + dr) * math.sin(g), e - (r + dr) * math.cos(g)
                x = pele.lado(max(y, c["soleira"] + 0.03), z) or c["largura"] - 0.06
                linha.append((x + dx, y, z))
        peca.fita(linhas, cor)


def torno(peca, perfil, lados, centro, cor):
    """Gira um perfil (raio, x) em volta do eixo da roda."""
    peca.fita([[(centro[0] + x, centro[1] + r * math.cos(g), centro[2] + r * math.sin(g)) for g in (2 * math.pi * k / lados for k in range(lados))] for r, x in perfil], cor, True)


def roda(peca, c, eixo, lados, fina):
    r, centro = c["roda"], (c["largura"] - 0.135, c["roda"], eixo)
    if not fina:
        # O desenho do aro é pintado no jogo.
        torno(peca, [(r * 0.96, -0.1), (r, 0.04), (r * 0.93, 0.105), (0.001, 0.085)], lados, centro, "roda")
        return
    torno(peca, [(r * 0.7, -0.09), (r * 0.95, -0.1), (r, -0.075), (r, 0.065), (r * 0.965, 0.097), (r * 0.84, 0.112), (r * 0.69, 0.1), (r * 0.675, 0.085)], lados, centro, "pneu")
    torno(peca, [(r * 0.69, 0.094), (r * 0.655, 0.099), (r * 0.625, 0.08), (r * 0.6, -0.02)], lados, centro, "aro")
    torno(peca, [(r * 0.62, -0.02), (0.001, -0.02)], 12, centro, "fundo")
    torno(peca, [(r * 0.45, -0.005), (r * 0.44, 0.006), (r * 0.2, 0.006)], 16, centro, "cromado")  # disco do freio
    torno(peca, [(r * 0.2, 0.03), (r * 0.17, 0.07), (r * 0.1, 0.078), (0.001, 0.078)], 10, centro, "aro")
    for k in range(5):
        g = 2 * math.pi * k / 5
        d, t = Vector((0, math.sin(g), math.cos(g))), Vector((0, math.cos(g), -math.sin(g)))
        # Raio duplo na ponta: largo no cubo, abre em V até o aro.
        for s in (-1, 1):
            linhas = []
            for u, x, meio, larg in ((0.14, 0.066, 0.02, 0.045), (0.4, 0.074, 0.055, 0.036), (0.64, 0.088, 0.105, 0.034)):
                p = Vector(centro) + d * (r * u) + t * (s * meio * r / 0.335)
                linhas.append([p + t * (larg * f * r / 0.335) + Vector((x + dx, 0, 0)) for f, dx in ((-0.5, -0.03), (-0.36, 0), (0.36, 0), (0.5, -0.03))])
            peca.fita(linhas, "aro")


def montar(nome, nivel):
    c, (nc, nl, kc, kl, lados), peca, fina = CARROS[nome], DETALHE[nivel], Peca(), nivel == "perto"
    pele, casulo = PELES[nome]
    lataria(peca, c, pele, nc, nl, 32 if fina else 14)
    p, f = casulo.malha(kc, kl)
    p = [Vector(q) for q in p.reshape(-1, 3)]
    peca.malha(p, f, "cabine", [casulo.normal(q) for q in p])
    borda = "plastico" if nome == "suv" else "pintura"
    labios(peca, c, pele, 22 if fina else 7, borda)
    for e in c["eixos"]:
        roda(peca, c, e, lados, fina)

    # Retrovisor: casca arredondada com o espelho atrás e um braço até a porta.
    linha = float(np.interp(0, *zip(*c["topo"])))
    z = c["frente"][0] + 0.44
    alto, comp = (0.135, 0.085) if nome == "van" else (0.07, 0.105)
    centro = (c["largura"] + 0.085, linha + 0.04 + alto, z)
    if fina:
        peca.ovo(centro, (comp, alto, 0.075), "pintura", 16, 9, corta=z + 0.03)
        peca.malha([(centro[0] + sx * comp * 0.8, centro[1] + sy * alto * 0.76, z + 0.033) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 2, 3)], "espelho", [(0, 0, 1)] * 4)
        peca.bloco((c["largura"] - 0.075, linha + 0.055, z), (0.19, 0.04, 0.06), "plastico")
    else:
        peca.ovo(centro, (comp, alto, 0.07), "pintura", 6, 4, corta=z + 0.03)
    if nome == "seda":  # luminoso do táxi; o jogo o esconde nos outros sedãs
        base = c["teto"] + 0.02
        cantos = lambda x, z, y: [(0, y, -z), (x - 0.03, y, -z), (x, y, -z + 0.03), (x, y, z - 0.03), (x - 0.03, y, z), (0, y, z)]
        peca.fita([cantos(0.3, 0.09, base), cantos(0.3, 0.09, base + 0.035)], "luminoso")
        peca.fita([cantos(0.3, 0.085, base + 0.035), cantos(0.27, 0.055, base + 0.135)], "luminoso")
        peca.fita([cantos(0.27, 0.055, base + 0.135), cantos(0.25, 0.035, base + 0.148), [(0, base + 0.15, 0)] * 6], "luminoso")
    if not fina:
        return peca

    # Maçanetas nos lugares em que o jogo desenha as portas (B e C de createCarMaterial).
    nariz = float(np.interp(-c["meio"] + 0.12, *zip(*c["topo"])))
    portas = [-0.25] if nome == "van" else [0.28 if nome == "suv" else 0.2, 1.12 if nome == "suv" else 1.08]
    for b in portas:
        y, zp = nariz + 0.118, b - 0.17
        linhas = []
        for dz, dx in ((-0.095, -0.004), (-0.075, 0.022), (0, 0.028), (0.075, 0.022), (0.095, -0.004)):
            x = pele.lado(y, zp + dz)
            linhas.append([(x + dx - 0.012, y - 0.016, zp + dz), (x + dx, y - 0.008, zp + dz), (x + dx, y + 0.01, zp + dz), (x + dx - 0.012, y + 0.016, zp + dz)])
        peca.fita(linhas, "pintura")

    # Limpador, do pé do para-brisa para o meio.
    pe = linha - 0.05
    vidro = lambda x, h: (x, *(lambda q: (q.y, q.z))(casulo.arvore.ray_cast(Vector((x, pe + (c["teto"] - pe) * h, -4)), Vector((0, 0, 1)))[0]))
    for x0, x1 in ((0.62, 0.08),):
        a, b = Vector(vidro(x0, 0.13)), Vector(vidro(x1, 0.2))
        n = casulo.normal((a + b) / 2)
        t = (b - a).cross(n).normalized() * 0.011
        peca.fita([[q - t + n * 0.006, q + n * 0.024, q + t + n * 0.006] for q in (a, a.lerp(b, 0.5) + n * 0.004, b)], "plastico")

    if nome == "suv":  # barras no teto
        barra = []
        for t in np.linspace(0, 1, 9):
            zb = c["frente"][1] + 0.3 + t * (c["tras"][1] - c["frente"][1] - 0.5)
            q = casulo.arvore.ray_cast(Vector((c["largura"] * 0.63, 3, zb)), Vector((0, -1, 0)))[0]
            h = 0.045 * min(1, 6 * min(t, 1 - t))
            barra.append([(q.x + math.cos(g) * 0.017, q.y + h + math.sin(g) * 0.014, zb) for g in (2 * math.pi * k / 6 for k in range(6))])
        peca.fita(barra, "cromado", True)
    if nome in ("suv", "hatch"):  # aba sobre o vidro de trás
        aba = []
        for x in np.linspace(0, c["largura"] * 0.64, 6):
            q = casulo.arvore.ray_cast(Vector((x, 3, c["tras"][1] - 0.2)), Vector((0, -1, 0)))[0]
            s = 1 - 0.35 * (x / 0.62)**4
            aba.append([(x, q.y - 0.012, q.z), (x, q.y + 0.018, q.z + 0.1), (x, q.y + 0.012, q.z + 0.1 + 0.17 * s), (x, q.y - 0.022, q.z + 0.1 + 0.17 * s), (x, q.y - 0.045, q.z + 0.1)])
        peca.fita(aba, "pintura")
    if nome != "van":  # saia de para-choque com ponta de escape
        torno_z = [[(0.52 + r * math.cos(g), 0.285 + r * 0.8 * math.sin(g) + c["soleira"] - 0.23, zz) for g in (2 * math.pi * k / 10 for k in range(10))]
                   for r, zz in ((0.036, c["meio"] - 0.35), (0.038, c["meio"] - 0.11), (0.031, c["meio"] - 0.11), (0.029, c["meio"] - 0.22))]
        peca.fita(torno_z, "cromado", True)
    return peca


def material(nome):
    cor, rugosidade, metal = MATERIAIS[nome]
    m = bpy.data.materials.get(f"carro-{nome}") or bpy.data.materials.new(f"carro-{nome}")
    m.use_nodes = True
    p = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    canais = [((cor >> s) & 255) / 255 for s in (16, 8, 0)]
    p.inputs["Base Color"].default_value = (*(k / 12.92 if k <= 0.04045 else ((k + 0.055) / 1.055)**2.4 for k in canais), 1)
    p.inputs["Roughness"].default_value = rugosidade
    p.inputs["Metallic"].default_value = metal
    return m


def objeto(nome, peca, colecao):
    malha = bpy.data.meshes.new(nome)
    malha.from_pydata([no_blender(p) for p in peca.v], [], peca.f)
    usados = [m for m in MATERIAIS if m in peca.m]
    for m in usados:
        malha.materials.append(material(m))
    malha.polygons.foreach_set("material_index", [usados.index(m) for m in peca.m])
    malha.polygons.foreach_set("use_smooth", [True] * len(malha.polygons))
    # Cada face olha para o lado das suas normais.
    bm = bmesh.new()
    bm.from_mesh(malha)
    bm.verts.ensure_lookup_table()
    ns = [no_blender(q) for q in peca.n]
    bmesh.ops.reverse_faces(bm, faces=[f for f in bm.faces if f.normal.dot(sum((ns[v.index] for v in f.verts), Vector())) < 0])
    bm.to_mesh(malha)
    bm.free()
    malha.normals_split_custom_set_from_vertices(ns)
    # A metade esquerda é a mesma malha espelhada, para o arquivo ter metade do tamanho.
    pai = bpy.data.objects.new(nome, None)
    colecao.objects.link(pai)
    for lado in (1, -1):
        o = bpy.data.objects.new(f"{nome}-{'direita' if lado > 0 else 'esquerda'}", malha)
        o.scale.x = lado
        o.parent = pai
        colecao.objects.link(o)
    malha.calc_loop_triangles()
    return pai, 2 * len(malha.loop_triangles)


def saida():
    try:
        pasta = Path(__file__).resolve().parents[1] / "public" / "modelos"
        if pasta.is_dir():
            return pasta / "carros.glb"
    except (NameError, IndexError):
        pass
    return Path.home() / "carros.glb"


if bpy.context.mode != "OBJECT":
    bpy.ops.object.mode_set(mode="OBJECT")
antiga = bpy.data.collections.get(NOME)
if antiga:
    for o in list(antiga.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    bpy.data.collections.remove(antiga)
colecao = bpy.data.collections.new(NOME)
bpy.context.scene.collection.children.link(colecao)

PELES = {nome: (carroceria(c), cabine(c)) for nome, c in CARROS.items()}
pais = []
for nome in CARROS:
    for nivel in DETALHE:
        pai, triangulos = objeto(f"{nome}-{nivel}", montar(nome, nivel), colecao)
        pais.append(pai)
        print(f"{pai.name}: {triangulos} triângulos")
bpy.ops.object.select_all(action="DESELECT")
for o in colecao.objects:
    o.select_set(True)
arquivo = saida()
bpy.ops.export_scene.gltf(filepath=str(arquivo), export_format="GLB", use_selection=True, export_yup=True, export_texcoords=False)
print(f"Carros exportados: {arquivo} ({arquivo.stat().st_size // 1024} kB)")
# No arquivo todos ficam na origem; na cena, lado a lado para olhar.
for i, pai in enumerate(pais):
    pai.location = ((i // 2 - 1.5) * 3, -6 * (i % 2), 0)
