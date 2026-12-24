"""Noel Malandro, o vilão do especial de Natal: óculos escuros, medalhão de ouro e um presente que explode.

No Blender: aba Scripting > Open > este arquivo, na pasta blender do projeto > Run Script. O vilão aparece na coleção
"Noel", com um objeto por parte do corpo, e é gravado em public/modelos/noel.glb. O resto da cena fica como está.
Pelo terminal: blender --background --python blender/noel.py

As medidas e as regras das partes estão no começo de boneco.py. Aqui as roupas são moldadas: várias formas simples viram uma
só com o Remesh do Blender, são alisadas e ganham dobras. O pelo é a mesma coisa, com um ruído fino por cima.
"""
import importlib
import math
import random
import sys
from pathlib import Path

import bpy
import bmesh  # depois do bpy: fora do Blender, é ele que traz o bmesh
from mathutils import Matrix, Vector, noise

# --- AJUSTES ---------------------------------------------------------------------------------------------------------
# nome: cor (sRGB), rugosidade, metal, brilho próprio
CORES = {
    "casaco": (0xC8101A, 0.62, 0, 0),
    "macacao": (0xB00E18, 0.7, 0, 0),
    "costura": (0x5E060C, 0.8, 0, 0),
    "pelo": (0xCBD0D5, 0.95, 0, 0),
    "pompom": (0xF4F5F6, 0.95, 0, 0),
    "barba": (0xF6F6F4, 0.8, 0, 0),
    "vao": (0xAEB4BC, 0.9, 0, 0),
    "rosto": (0xE9AE92, 0.55, 0, 0),
    "nariz": (0xE88D80, 0.45, 0, 0),
    "boca": (0xB4404A, 0.5, 0, 0),
    "armacao": (0xE8130F, 0.25, 0, 0),
    "lente": (0x050506, 0.08, 0.2, 0),
    "couro": (0x17171A, 0.42, 0.05, 0),
    "sola": (0x0B0B0D, 0.8, 0, 0),
    "mochila": (0x1D1E22, 0.8, 0, 0),
    "ouro": (0xD9A53A, 0.28, 0.9, 0),
    "ouro-velho": (0x3A2808, 0.5, 0.7, 0),
    "lenco-verde": (0x12382F, 0.85, 0, 0),
    "lenco-preto": (0x15171B, 0.85, 0, 0),
    "lenco-vermelho": (0xA8202C, 0.85, 0, 0),
    "lenco-rosa": (0xD9897C, 0.85, 0, 0),
    "caixa": (0xD93A4C, 0.6, 0, 0),
    "fita": (0xC00F14, 0.4, 0, 0),
    "folha": (0x4DAA45, 0.6, 0, 0),
}
# Quanto a cor varia de um ponto ao outro, e o tamanho das manchas.
MANCHAS = {"pelo": (0.35, 75), "pompom": (0.16, 60), "barba": (0.1, 35), "casaco": (0.12, 14), "macacao": (0.12, 14), "caixa": (0.14, 60), "rosto": (0.06, 9)}
# ---------------------------------------------------------------------------------------------------------------------


def pasta():
    for arquivo in [globals().get("__file__", ""), *(t.filepath for t in bpy.data.texts)]:
        p = Path(bpy.path.abspath(arquivo)).resolve().parent
        if arquivo and (p / "boneco.py").is_file():
            return p
    raise RuntimeError("Abra este arquivo pela pasta blender do projeto, onde está o boneco.py")


sys.dont_write_bytecode = True
sys.path.insert(0, str(pasta()))
import pecas  # noqa: E402
import boneco  # noqa: E402

importlib.reload(pecas)
importlib.reload(boneco)
from boneco import Boneco, entre  # noqa: E402
from pecas import giro  # noqa: E402

suave = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))


def curva(pontos, t):
    """Ponto de uma curva suave (Catmull-Rom) que passa por todos os pontos; t de 0 a 1. Serve para qualquer número de medidas."""
    n = len(pontos) - 1
    i = min(int(t * n), n - 1)
    u = t * n - i
    a, b, c, d = (pontos[min(max(k, 0), n)] for k in (i - 1, i, i + 1, i + 2))
    return [0.5 * (2 * q + (r - p) * u + (2 * p - 5 * q + 4 * r - s) * u * u + (3 * q - p - 3 * r + s) * u ** 3) for p, q, r, s in zip(a, b, c, d)]


def dobras(forca, fino=1.0):
    """Rugas de pano: cristas de ruído deitadas, mais fortes onde o ruído largo deixa."""
    def f(p, n):
        q = Vector((p.x * 5, p.y * 11, p.z * 5)) * fino
        crista = 1 - abs(noise.noise(q + Vector((3, 7, 1))) * 2)
        return forca * (crista ** 2 - 0.45) * (0.5 + noise.noise(p * 4) * 0.8)
    return f


def felpa(forca, tamanho=42):
    return lambda p, n: forca * (noise.noise(p * tamanho) + 0.6 * noise.noise(p * tamanho * 2.1))


class Noel(Boneco):
    def __init__(self, *args):
        super().__init__(*args)
        self.fora = {}  # pontos de pelo: a direção para fora, que vira a normal deles

    def _sombra(self, normais, raios=16, alcance=0.32):
        return super()._sombra(normais, raios, alcance)  # cada ponto junta umas seis faces: poucos raios por face bastam

    def _pintar(self, objeto, malha, quais, normais, pontos, *resto):
        super()._pintar(objeto, malha, quais, normais, pontos, *resto)
        malha.set_sharp_from_angle(angle=math.radians(72))  # as mechas têm seis lados e precisam parecer redondas
        # Aplica as normais do pecas.py e troca as do pelo: cada tufo recebe a luz como a bola ou a barra de onde sai.
        prontas = objeto.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
        retas = [n.vector.copy() for n in prontas.corner_normals]
        cor, junta, somas, chave = malha.color_attributes["Cor"], Vector(objeto.location), {}, {}
        for f in malha.polygons:
            for canto, i in zip(f.loop_indices, f.vertices):
                if pontos[i] in self.fora:
                    x, y, z = self.fora[pontos[i]]
                    retas[canto] = Vector((x, -z, y))
                # Cantos do mesmo ponto virados para o mesmo lado dividem a cor: a sombra fica lisa e o arquivo, menor.
                chave[canto] = (i, f.material_index, *(round(v, 2) for v in retas[canto]))
                somas.setdefault(chave[canto], []).append(Vector(cor.data[canto].color[:3]))
        for f in malha.polygons:
            nome = malha.materials[f.material_index].name.split("-", 1)[1].split(".")[0]
            forca, tamanho = MANCHAS.get(nome, (0, 1))
            for canto, i in zip(f.loop_indices, f.vertices):
                iguais = somas[chave[canto]]
                c = sum(iguais, Vector()) / len(iguais)
                k = 1 + forca * noise.noise((malha.vertices[i].co + junta) * tamanho)
                if nome == "pompom":
                    k *= 1.35
                cor.data[canto].color = (*(min(1, v * k) for v in c), 1)
        objeto.modifiers.clear()
        malha.normals_split_custom_set(retas)

    def fundir(self, formas, cor, triangulos, voxel=0.012, alisar=6, relevo=None):
        """Junta formas fechadas numa só e alisa. formas: função que recebe um Boneco e monta nele. cor: nome, ou função ponto -> nome."""
        molde = Boneco("molde", {"x": (0, 1, 0, 0)})
        molde.parte("x", 0, 0, 0)
        formas(molde)
        malha = bpy.data.meshes.new("molde")
        malha.from_pydata(molde.pontos, [], molde.faces)
        o = bpy.data.objects.new("molde", malha)
        bpy.context.scene.collection.objects.link(o)
        m = o.modifiers.new("Remesh", "REMESH")
        m.mode, m.voxel_size = "VOXEL", voxel
        m = o.modifiers.new("Alisar", "SMOOTH")
        m.factor, m.iterations = 0.5, alisar
        pronta = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        if relevo:
            for v, d in zip(pronta.vertices, [relevo(v.co, v.normal) for v in pronta.vertices]):
                v.co += v.normal * d
        o.modifiers.clear()
        o.data = pronta
        m = o.modifiers.new("Reduzir", "DECIMATE")
        m.ratio = min(1, triangulos / sum(len(f.vertices) - 2 for f in pronta.polygons))
        bm = bmesh.new()
        bm.from_object(o, bpy.context.evaluated_depsgraph_get())
        bm.faces.ensure_lookup_table()
        nomes = [cor(f.calc_center_median()) if callable(cor) else cor for f in bm.faces]
        bpy.data.objects.remove(o)
        bpy.data.meshes.remove(malha)
        bpy.data.meshes.remove(pronta)
        self._guardar(bm, nomes, 0, [], None)

    def tubo(self, pontos, cor, lados=8, passos=12, achata=1.0, fora=None):
        """Tubo por uma curva suave de pontos (x, y, z, raio). achata: profundidade / largura, medida na direção `fora`(p)."""
        bm, aneis = bmesh.new(), []
        for k in range(passos + 1):
            t = k / passos
            *p, r = curva(pontos, t)
            frente = (Vector(curva(pontos, min(1, t + 0.01))[:3]) - Vector(curva(pontos, max(0, t - 0.01))[:3])).normalized()
            p, r = Vector(p), max(r, 0.0015)
            n = fora(p) if fora else (Vector((0, 0, 1)) if abs(frente.z) < 0.9 else Vector((0, 1, 0)))
            lado = frente.cross(n).normalized()
            n = lado.cross(frente)
            aneis.append([bm.verts.new(p + lado * r * math.cos(a) + n * r * achata * math.sin(a)) for a in (2 * math.pi * i / lados for i in range(lados))])
        bm.faces.new(aneis[0])
        bm.faces.new(aneis[-1][::-1])
        nomes = [cor(0) if callable(cor) else cor, cor(1) if callable(cor) else cor]
        for k, (a, b) in enumerate(zip(aneis, aneis[1:])):
            for i in range(lados):
                bm.faces.new((a[i], b[i], b[(i + 1) % lados], a[(i + 1) % lados]))
                nomes.append(cor(k / passos, i) if callable(cor) else cor)
        self._guardar(bm, nomes, 0, [], None)

    def rosca(self, raio, fio, cor, lados, secao, matriz, alto=None, relevo=None):
        """Anel deitado no plano xz. fio: espessura para fora; alto: meia altura. raio: (x, z)."""
        bm, aneis = bmesh.new(), []
        for i in range(lados):
            a = 2 * math.pi * i / lados
            anel = []
            for j in range(secao):
                b = 2 * math.pi * j / secao
                # Seção quase quadrada, como um rolo de pelo.
                c, s = (math.copysign(abs(v) ** 0.75, v) for v in (math.cos(b), math.sin(b)))
                fora = Vector((math.cos(a), 0, math.sin(a)))
                p = Vector((fora.x * raio[0], 0, fora.z * raio[1])) + fora * fio * c + Vector((0, (alto or fio) * s, 0))
                p = matriz @ p
                if relevo:
                    p += (matriz.to_3x3() @ (fora * c + Vector((0, s, 0)))).normalized() * relevo(p, None)
                anel.append(bm.verts.new(p))
            aneis.append(anel)
        for a, b in zip(aneis, aneis[1:] + aneis[:1]):
            for j in range(secao):
                bm.faces.new((a[j], b[j], b[(j + 1) % secao], a[(j + 1) % secao]))
        self._guardar(bm, [cor] * len(bm.faces), 0, [], None)

    def tufos(self, forma, quantos, tamanho, cor, matriz):
        """Tufos de pelo espalhados. forma: função de dois números de 0 a 1 que dá o ponto e a direção para fora."""
        bm, rumos = bmesh.new(), []
        for k in range(quantos):
            p, fora = forma((k * 0.618034) % 1, (k + 0.5) / quantos)
            rumos += [fora] * 3
            fora = (fora + Vector([random.uniform(-0.45, 0.45) for _ in range(3)]) + Vector((0, -0.55, 0))).normalized()
            t = tamanho * random.uniform(0.7, 1.25)
            m, giro0 = entre(p - fora * t * 0.3, p + fora), random.random() * 6
            pe = [bm.verts.new(m @ Vector((t * 0.75 * math.cos(giro0 + a), 0, t * 0.75 * math.sin(giro0 + a)))) for a in (0, math.tau / 3, math.tau * 2 / 3)]
            bm.faces.new(pe)
            topo = bm.verts.new(m @ Vector((0, t * 1.2, 0)))
            rumos.append((rumos[-1] + fora * 0.5).normalized())
            for i in range(3):
                bm.faces.new((pe[i], topo, pe[(i + 1) % 3]))
        base = len(self.pontos)
        self._guardar(bm, [cor] * len(bm.faces), 0, range(0, quantos * 4, 4), matriz)
        for i, rumo in enumerate(rumos):
            self.fora[base + i] = (matriz.to_3x3() @ rumo).normalized() if matriz else rumo

    def barra(self, raio, fio, alto, matriz, lados, secao, quantos, tamanho=0.0155):
        """Barra de pelo: um rolo irregular coberto de tufos."""
        self.rosca(raio, fio, "pelo", lados, secao, matriz, alto, felpa(0.008, 40))
        def forma(u, v):
            a, b = u * math.tau, (v * 2 - 1) * 2.0
            c, s = (math.copysign(abs(q) ** 0.75, q) for q in (math.cos(b), math.sin(b)))
            f = Vector((math.cos(a), 0, math.sin(a)))
            return Vector((f.x * raio[0], alto * s, f.z * raio[1])) + f * fio * c, (f * (c + 0.2) + Vector((0, s, 0))).normalized()
        self.tufos(forma, quantos, tamanho, "pelo", matriz)

    def aro(self, fora, dentro, z0, z1, cor, matriz=None):
        """Moldura chata entre dois contornos (x, y) com o mesmo número de pontos."""
        bm, n, q = bmesh.new(), len(fora), 0.25
        meio = [(Vector(a) * (1 - q) + Vector(b) * q, Vector(a) * q + Vector(b) * (1 - q)) for a, b in zip(fora, dentro)]
        voltas = [(fora, z0), (fora, z1 - 0.006), ([a for a, _ in meio], z1), ([b for _, b in meio], z1), (dentro, z1 - 0.006), (dentro, z0)]
        aneis = [[bm.verts.new((p[0], p[1], z)) for p in c] for c, z in voltas]
        for a, b in zip(aneis, aneis[1:] + aneis[:1]):
            for i in range(n):
                bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
        self._guardar(bm, [cor] * len(bm.faces), 0, [], matriz)


def lenco(p):
    """Estampa do lenço: losangos verdes, pretos, vermelhos e rosados."""
    u, v = (p.x + p.y * 0.7) * 27, (p.y - p.x * 0.7 + p.z * 0.4) * 27
    return random.Random(math.floor(u) * 7919 + math.floor(v) * 104729).choice(["lenco-verde", "lenco-verde", "lenco-preto", "lenco-vermelho", "lenco-vermelho", "lenco-rosa"])


def casaco(m):
    """Casaco aberto na frente: uma folha grossa que dá a volta pelas costas, mais o capuz caído em volta do pescoço."""
    #           altura, meia largura, meia profundidade, abertura em graus
    perfil = [(0.31, 0.415, 0.325, 48), (0.5, 0.395, 0.315, 47), (0.72, 0.365, 0.3, 46), (0.95, 0.35, 0.285, 42), (1.12, 0.335, 0.265, 36), (1.24, 0.285, 0.23, 28), (1.33, 0.19, 0.17, 24)]
    def folha(u, v):
        y, l, p, a = curva(perfil, v)
        a = math.radians(a + (360 - 2 * a) * u)
        onda = 1 + 0.035 * math.sin(a * 7) * (1 - v) ** 2
        return (math.sin(a) * l * onda, y, math.cos(a) * p * onda - 0.01)
    m.pano(folha, 48, 26, 0.04, "x", "x")
    # Gola: o rolo do capuz, gordo dos lados e atrás.
    volta = [(0.2, 1.05, 0.235, 0.02), (0.258, 1.2, 0.2, 0.055), (0.295, 1.37, 0.07, 0.085), (0.25, 1.4, -0.13, 0.1), (0, 1.37, -0.235, 0.12), (-0.25, 1.4, -0.13, 0.1), (-0.295, 1.37, 0.07, 0.085), (-0.258, 1.2, 0.2, 0.055), (-0.2, 1.05, 0.235, 0.02)]
    m.tubo(volta, "x", 12, 40, 1.35, fora=lambda p: Vector((0, 1, 0)))
    m.corpo([(1.0, 0, -0.27, 0.05, 0.03), (1.12, 0, -0.29, 0.14, 0.05), (1.3, 0, -0.28, 0.2, 0.09)], "x", 14)


Boneco.tubo = Noel.tubo


def construir():
    random.seed(24)
    n = Noel("Noel", CORES, 1.3)

    n.parte("quadril", 0, 0.62, 0)
    n.fundir(lambda m: m.corpo([(0.4, 0, 0, 0.07, 0.13), (0.47, 0, 0, 0.17, 0.19), (0.56, 0, 0.005, 0.262, 0.225), (0.64, 0, 0.01, 0.28, 0.235), (0.68, 0, 0.01, 0.2, 0.17)], "x", 24, 2.3), "macacao", 900, 0.016, 4, dobras(0.012))
    n.corpo([(0.592, 0, 0.012, 0.292, 0.247), (0.7, 0, 0.012, 0.294, 0.25)], "couro", 40, 2.3, chanfro=0.01)
    for k in range(-3, 4):  # ilhoses do cinto
        if k:
            a = math.radians(k * 21 + (7 if k > 0 else -7))
            n.torno([(0, 0.012), (0.007, 0.01), (0.009, 0)], "ouro", 8, giro(y=math.degrees(a) * 0.9, em=(0.29 * math.sin(a), 0.647, 0.012 + 0.25 * math.cos(a) ** 0.85 + 0.002)))
    quadro = lambda l, a: [(x * l, 0.647 + y * a) for x, y in ((-1, -0.8), (-0.8, -1), (0.8, -1), (1, -0.8), (1, 0.8), (0.8, 1), (-0.8, 1), (-1, 0.8))]
    n.aro(quadro(0.072, 0.066), quadro(0.05, 0.043), 0.255, 0.287, "ouro")
    n.bloco((0.06, 0.012, 0.012), (0.024, 0.647, 0.285), "ouro", 0.003)
    n.bloco((0.014, 0.1, 0.02), (0.09, 0.647, 0.262), "couro", 0.004)

    n.parte("tronco", 0, 0.68, 0)
    n.fundir(lambda m: m.corpo([(0.64, 0, 0.01, 0.2, 0.17), (0.69, 0, 0.012, 0.278, 0.235), (0.8, 0, 0.018, 0.288, 0.25), (0.95, 0, 0.015, 0.28, 0.24), (1.12, 0, 0, 0.255, 0.205), (1.26, 0, 0, 0.17, 0.15)], "x", 28, 2.2),
             "macacao", 1500, 0.014, 5, dobras(0.007))
    n.tubo([(0, 0.7, 0.247, 0.004), (0, 0.8, 0.268, 0.004), (0, 0.95, 0.255, 0.004), (0, 1.1, 0.213, 0.004)], "costura", 5, 10)
    n.fundir(casaco, "casaco", 3600, 0.0125, 7, dobras(0.011))
    # Alças da mochila, por cima do casaco, com fivelas e pontas soltas.
    for s in (1, -1):
        n.tubo([(s * 0.235, 1.3, -0.1, 0.03), (s * 0.27, 1.315, 0.06, 0.03), (s * 0.283, 1.2, 0.2, 0.032), (s * 0.297, 1.03, 0.222, 0.032), (s * 0.315, 0.86, 0.2, 0.026), (s * 0.345, 0.74, 0.08, 0.02), (s * 0.33, 0.76, -0.13, 0.02)], "mochila", 6, 20, 0.36,
               fora=lambda p, s=s: Vector((p.x * 0.8, 0.12 if p.y < 1.25 else 1.2, p.z)).normalized())
        n.bloco((0.078, 0.05, 0.03), (0, 0, 0), "couro", 0.007, giro(y=s * 38, em=(s * 0.302, 1.1, 0.232)))
        n.bloco((0.07, 0.03, 0.03), (0, 0, 0), "couro", 0.006, giro(y=s * 40, em=(s * 0.313, 0.94, 0.225)))
        n.tubo([(s * 0.318, 0.93, 0.235, 0.012), (s * 0.327, 0.84, 0.24, 0.012), (s * 0.337, 0.755, 0.225, 0.011)], "mochila", 5, 5, 0.3)
    def mochila(m):
        m.corpo([(0.66, 0, -0.4, 0.2, 0.09), (0.74, 0, -0.41, 0.23, 0.115), (1.02, 0, -0.41, 0.225, 0.115), (1.16, 0, -0.39, 0.18, 0.085), (1.2, 0, -0.38, 0.1, 0.05)], "x", 24, 3.4)
        m.corpo([(0.71, 0, -0.52, 0.14, 0.04), (0.76, 0, -0.53, 0.155, 0.05), (0.9, 0, -0.53, 0.15, 0.045), (0.94, 0, -0.52, 0.13, 0.03)], "x", 20, 3.6)
    n.fundir(mochila, "mochila", 900, 0.014, 4, dobras(0.007))
    n.tubo([(-0.14, 0.925, -0.572, 0.006), (0, 0.932, -0.578, 0.006), (0.14, 0.925, -0.572, 0.006)], "ouro-velho", 5, 8)
    n.tubo([(-0.2, 1.03, -0.5, 0.006), (-0.14, 1.09, -0.525, 0.006), (0, 1.11, -0.53, 0.006), (0.14, 1.09, -0.525, 0.006), (0.2, 1.03, -0.5, 0.006)], "ouro-velho", 5, 14)
    n.tubo([(-0.05, 1.18, -0.4, 0.011), (-0.03, 1.235, -0.42, 0.011), (0.03, 1.235, -0.42, 0.011), (0.05, 1.18, -0.4, 0.011)], "mochila", 6, 10)

    # Lenço: um rolo frouxo no pescoço, o nó e a ponta caída.
    def rolo(m):
        m.tubo([(0.19, 1.29, 0.03, 0.06), (0.2, 1.235, 0.17, 0.065), (0.09, 1.185, 0.262, 0.062), (-0.05, 1.17, 0.28, 0.06), (-0.17, 1.215, 0.21, 0.066), (-0.2, 1.29, 0.04, 0.06)], "x", 12, 26, 0.8)
        m.bola((-0.115, 1.165, 0.29), (0.062, 0.058, 0.045), "x", 14, 8)
    n.fundir(rolo, lenco, 2300, 0.011, 3, dobras(0.016, 1.8))
    def ponta(u, v):
        larg = 0.05 + 0.042 * suave(0, 0.7, v)
        return (-0.115 - 0.035 * v + (u - 0.5) * 2 * larg, 1.17 - 0.235 * v - 0.012 * math.sin(u * 9), 0.3 + 0.018 * math.sin(u * 11 + v * 2) - 0.012 * v)
    n.fundir(lambda m: m.pano(ponta, 24, 24, 0.022, "x", "x"), lenco, 1100, 0.009, 2)
    for k in range(9):
        x, y, z = ponta((k + 0.5) / 9, 1)
        n.espinho([(x, y + 0.01, z), (x + random.uniform(-0.006, 0.006), y - 0.03, z + 0.003)], 0.007, random.choice(["lenco-verde", "lenco-vermelho", "lenco-preto"]), 4)

    # Corrente e medalhão.
    fio = [(-0.1, 1.15, 0.262), (-0.055, 1.03, 0.279), (0.0, 0.93, 0.283), (0.025, 0.9, 0.285), (0.05, 0.93, 0.283), (0.115, 1.04, 0.275), (0.165, 1.16, 0.25)]
    elos = 30
    for k in range(elos + 1):
        p = Vector(curva(fio, k / elos))
        d = Vector(curva(fio, min(1, k / elos + 0.01))) - Vector(curva(fio, max(0, k / elos - 0.01)))
        base = entre(p, p + d) @ Matrix.Rotation(math.radians(35 if k % 2 else -50), 4, "Y")
        n.rosca((0.0085, 0.0145), 0.0046, "ouro", 8, 4, base @ Matrix.Rotation(math.pi / 2, 4, "X"))
    medalha = Matrix.Translation((0.025, 0.812, 0.282)) @ giro(x=2)
    n.torno([(-0.012, 0), (-0.012, 0.078), (0.004, 0.084), (0.013, 0.081), (0.016, 0.075), (0.011, 0.07), (0.011, 0)], "ouro", 36, medalha)
    n.rosca((0.013, 0.013), 0.005, "ouro", 12, 6, medalha @ Matrix.Translation((0, 0.09, 0.002)) @ Matrix.Rotation(math.pi / 2, 4, "X"))
    sorriso = [medalha @ Vector((x, y, 0.0125)) for x, y in ((-0.052, 0.014), (-0.04, 0.0), (-0.018, -0.006), (0, -0.02), (0.018, -0.006), (0.04, 0.0), (0.052, 0.014))]
    n.tubo([(*p, r) for p, r in zip(sorriso, (0.003, 0.0065, 0.007, 0.0075, 0.007, 0.0065, 0.003))], "ouro-velho", 6, 18)
    for s in (1, -1):
        p = medalha @ Vector((s * 0.044, 0.006, 0.0125))
        n.tubo([(p.x - 0.006, p.y + 0.007, p.z, 0.0025), (p.x, p.y, p.z, 0.003), (p.x + 0.006, p.y - 0.007, p.z, 0.0025)], "ouro-velho", 5, 3)

    cabeca(n)
    for s, l in ((1, "e"), (-1, "d")):
        membros(n, s, l)
    presente(n)
    return n


def cabeca(n):
    n.parte("cabeca", 0, 1.34, 0.02)
    def rosto(m):
        m.bola((0, 1.6, 0.02), (0.222, 0.25, 0.212), "x", 24, 14)
        m.bola((0, 1.5, 0.06), (0.19, 0.16, 0.17), "x", 20, 10)
        for s in (1, -1):
            m.bola((s * 0.105, 1.535, 0.17), (0.075, 0.055, 0.055), "x", 14, 8)
            m.bola((s * 0.228, 1.58, 0.0), (0.03, 0.055, 0.035), "x", 12, 8)
        m.bola((0, 1.71, 0.17), (0.13, 0.035, 0.05), "x", 14, 8)
    n.fundir(rosto, "rosto", 900, 0.013, 5)
    n.fundir(lambda m: [m.bola((0, 1.585, 0.268), (0.052, 0.041, 0.047), "x", 16, 10), *(m.bola((s * 0.036, 1.577, 0.25), (0.026, 0.024, 0.026), "x", 12, 8) for s in (1, -1))], "nariz", 320, 0.007, 4)
    n.bola((0, 1.487, 0.268), (0.046, 0.02, 0.022), "boca", 14, 6)
    # Óculos: aro grosso, mais largo em cima, acompanhando a curva do rosto.
    for s in (1, -1):
        fora = [(-0.108, 0.052), (-0.096, 0.066), (0.0, 0.07), (0.096, 0.077), (0.117, 0.066), (0.114, 0.03), (0.098, -0.036), (0.078, -0.064), (0.03, -0.074), (-0.036, -0.073), (-0.072, -0.058), (-0.09, -0.02)]
        dentro = [(-0.085, 0.04), (-0.078, 0.047), (0.0, 0.05), (0.082, 0.053), (0.092, 0.046), (0.09, 0.024), (0.079, -0.028), (0.064, -0.048), (0.026, -0.055), (-0.03, -0.054), (-0.057, -0.043), (-0.071, -0.012)]
        if s < 0:
            fora, dentro = ([(-x, y) for x, y in c] for c in (fora, dentro))
        fora, dentro = ([curva([*c, c[0]], k / 30)[:2] for k in range(30)] for c in (fora, dentro))
        m = giro(x=-3, y=s * 17, em=(s * 0.122, 1.648, 0.252))
        n.aro(fora, dentro, -0.012, 0.014, "armacao", m)
        n.placa(dentro, -0.004, 0.003, "lente", 0.0, base=True, matriz=m @ Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, 1, 0, 0), (0, 0, 0, 1))))
        n.tubo([(s * 0.226, 1.698, 0.222, 0.014), (s * 0.243, 1.695, 0.16, 0.012), (s * 0.246, 1.68, 0.03, 0.01), (s * 0.238, 1.65, -0.03, 0.008)], "armacao", 6, 10, 0.6, fora=lambda p, s=s: Vector((s, 0, 0)))
    n.tubo([(-0.03, 1.672, 0.272, 0.013), (0, 1.681, 0.281, 0.012), (0.03, 1.672, 0.272, 0.013)], "armacao", 8, 6)
    # Sobrancelhas franzidas, por cima do aro.
    for s in (1, -1):
        for k in range(5):
            t = k / 4
            n.tubo([(s * (0.045 + 0.02 * k), 1.722 + 0.012 * t, 0.238 - 0.008 * k, 0.004), (s * (0.09 + 0.022 * k), 1.75 + 0.01 * t, 0.226 - 0.014 * k, 0.017), (s * (0.145 + 0.018 * k), 1.735 - 0.012 * t, 0.19 - 0.018 * k, 0.003)], "barba", 6, 6, 0.7)

    # Barba: um miolo cheio e, por cima, mechas que descem e se juntam na ponta.
    def miolo(m):
        m.corpo([(1.24, -0.005, 0.27, 0.025, 0.02), (1.3, 0, 0.245, 0.085, 0.055), (1.38, 0, 0.19, 0.16, 0.1), (1.46, 0, 0.13, 0.215, 0.135), (1.52, 0, 0.08, 0.235, 0.14), (1.57, 0, 0.02, 0.24, 0.1)], "x", 26)
    def sulcos(p, normal):
        a = math.atan2(p.x, max(0.02, p.z + 0.02))
        return 0.011 * (abs(math.sin(a * 13 + noise.noise(p * 7) * 2.4)) - 0.6)
    # Abre espaço para a boca.
    n.fundir(miolo, "barba", 1300, 0.011, 3, sulcos)
    fora = lambda p: Vector((p.x, 0.15 * (p.y - 1.45), max(p.z, 0.02))).normalized()
    # Mechas compridas, da linha do queixo até embaixo: as do meio se juntam na ponta e as dos lados abrem e arrebitam.
    for quantas, sobe, alto, largura in ((21, 0.0, 0.0, 0.03), (16, 0.045, 0.014, 0.026), (11, 0.1, 0.022, 0.019)):
        for k in range(quantas):
            u = (k + 0.5) / quantas * 2 - 1
            b, lado = abs(u), 1 if u > 0 else -1
            a = u * math.radians(98)
            solto = random.uniform(-0.012, 0.012)
            inicio = Vector((0.232 * math.sin(a), 1.455 + 0.15 * b ** 2, 0.03 + 0.212 * math.cos(a)))
            fim = Vector((lado * (0.285 * b ** 1.15) + solto, 1.2 + sobe + 0.2 * b ** 1.4 + solto, 0.285 - 0.24 * b ** 1.7 + alto * 0.4))
            meio = inicio.lerp(fim, 0.5)
            meio += Vector((lado * 0.05 * math.sin(math.pi * b) + solto, 0, 0.035 * (1 - b) + alto + 0.012))
            q1, q3 = inicio.lerp(meio, 0.55) + fora(inicio) * (0.014 + alto), meio.lerp(fim, 0.55) + fora(meio) * 0.012
            n.tubo([(*inicio, 0.012), (*q1, largura * 0.9), (*meio, largura), (*q3, largura * 0.62), (*fim, 0.002)], "barba", 6, 9, 0.62, fora=fora)
    # Bigode: duas asas de mechas que saem do nariz e viram para cima na ponta.
    for s in (1, -1):
        for k in range(6):
            t = k / 5
            y, z = 1.556 - 0.058 * t, 0.262 + 0.02 * math.sin(math.pi * t)
            n.tubo([(s * 0.004, y + 0.004, z, 0.011), (s * 0.06, y - 0.008 - 0.012 * t, z + 0.012, 0.02 + 0.006 * math.sin(k * 2.4)), (s * (0.135 - 0.012 * t), y - 0.045 - 0.012 * t, z - 0.022, 0.021), (s * (0.205 - 0.03 * t), y - 0.052 + 0.0 * t, z - 0.085, 0.013), (s * (0.258 - 0.05 * t), y - 0.022 - 0.022 * t, z - 0.12 + 0.02 * t, 0.002)],
                   "barba", 6, 11, 0.8, fora=fora)
        for k in range(6):  # costeletas arrepiadas
            t = k / 5
            n.tubo([(s * 0.215, 1.62 - 0.12 * t, 0.07 - 0.03 * t, 0.014), (s * 0.248, 1.595 - 0.13 * t, 0.075 - 0.03 * t, 0.022), (s * (0.285 + 0.015 * math.sin(k * 2.1)), 1.56 - 0.145 * t, 0.07 - 0.03 * t, 0.002)], "barba", 6, 6, 0.7)

    # Gorro: a barra de pelo, mais alta na testa, a touca e o rabo que cai para o lado até o pompom.
    n.barra((0.24, 0.238), 0.04, 0.092, giro(x=-15, em=(0, 1.775, -0.012)), 44, 12, 1000)
    def touca(m):
        m.bola((0, 1.835, -0.035), (0.248, 0.222, 0.245), "x", 26, 14, )
        m.tubo([(0.0, 1.92, -0.03, 0.15), (-0.1, 1.965, -0.02, 0.135), (-0.22, 1.945, 0.0, 0.1), (-0.32, 1.85, 0.02, 0.07), (-0.375, 1.75, 0.035, 0.045), (-0.4, 1.66, 0.045, 0.024)], "x", 16, 22)
    n.fundir(touca, "casaco", 1700, 0.0125, 6, dobras(0.012))
    n.bola((-0.41, 1.6, 0.05), (0.07, 0.07, 0.07), "pompom", 14, 8)
    def bolinha(u, v):
        y, a = v * 2 - 1, u * math.tau
        f = Vector((math.sqrt(1 - y * y) * math.cos(a), y, math.sqrt(1 - y * y) * math.sin(a)))
        return Vector((-0.41, 1.6, 0.05)) + f * 0.068, f
    n.tufos(bolinha, 300, 0.017, "pompom", None)


def membros(n, s, l):
    # Braço: manga fofa; o antebraço leva o punho de pelo e a luva.
    n.parte(f"braco-{l}", s * 0.31, 1.22, -0.01)
    def manga(m):
        m.tubo([(s * 0.25, 1.24, -0.01, 0.085), (s * 0.325, 1.2, -0.01, 0.112), (s * 0.385, 1.1, -0.005, 0.112), (s * 0.43, 0.99, 0.005, 0.105)], "x", 18, 14)
        m.bola((s * 0.43, 0.99, 0.005), (0.103, 0.1, 0.103), "x", 18, 10)
    n.fundir(manga, "casaco", 800, 0.0125, 6, dobras(0.014))
    n.parte(f"antebraco-{l}", s * 0.43, 0.99, 0.005)
    def baixo(m):
        m.bola((s * 0.43, 0.99, 0.005), (0.1, 0.098, 0.1), "x", 18, 10)
        m.tubo([(s * 0.43, 0.99, 0.005, 0.098), (s * 0.455, 0.93, 0.015, 0.108), (s * 0.477, 0.86, 0.025, 0.105)], "x", 18, 8)
    n.fundir(baixo, "casaco", 500, 0.0125, 5, dobras(0.013))
    n.barra((0.078, 0.078), 0.036, 0.058, giro(x=6, z=s * 13, em=(s * 0.482, 0.828, 0.03)), 26, 10, 330)
    def luva(m):
        m.tubo([(s * 0.485, 0.81, 0.03, 0.055), (s * 0.492, 0.745, 0.035, 0.062), (s * 0.495, 0.695, 0.038, 0.06), (s * 0.49, 0.66, 0.04, 0.045)], "x", 14, 8)
        for k in range(4):  # dedos dobrados para dentro
            z = 0.082 - k * 0.032
            c = 0.012 * abs(k - 1.3)
            m.tubo([(s * 0.505, 0.7, z, 0.021), (s * 0.512, 0.645 + c, z + 0.002, 0.021), (s * 0.49, 0.612 + c, z + 0.002, 0.02), (s * 0.458, 0.617 + c, z, 0.017)], "x", 10, 10)
        m.tubo([(s * 0.475, 0.735, 0.07, 0.024), (s * 0.452, 0.692, 0.098, 0.022), (s * 0.447, 0.65, 0.092, 0.018)], "x", 10, 8)
    n.fundir(luva, "couro", 900, 0.0075, 3)
    n.rosca((0.062, 0.068), 0.006, "sola", 24, 6, giro(z=s * 5, em=(s * 0.49, 0.76, 0.033)))
    if s > 0:  # anel de ouro
        n.rosca((0.025, 0.025), 0.006, "ouro", 16, 6, giro(z=6, em=(0.512, 0.665, 0.084)))
        n.bloco((0.02, 0.026, 0.026), (0.541, 0.665, 0.088), "ouro", 0.005)

    n.parte(f"coxa-{l}", s * 0.16, 0.54, 0.0)
    n.fundir(lambda m: m.corpo([(0.255, s * 0.183, 0.005, 0.09, 0.09), (0.29, s * 0.187, 0.008, 0.142, 0.142), (0.37, s * 0.18, 0.01, 0.162, 0.168), (0.47, s * 0.157, 0.01, 0.154, 0.2), (0.57, s * 0.146, 0.01, 0.146, 0.222), (0.63, s * 0.13, 0.008, 0.11, 0.17)], "x", 24, 2.1), "macacao", 900, 0.0135, 5, dobras(0.018))
    n.parte(f"canela-{l}", s * 0.187, 0.3, 0.005)
    n.barra((0.088, 0.09), 0.038, 0.045, giro(em=(s * 0.19, 0.24, 0.008)), 26, 10, 300)
    # Bota: cano, peito com cadarço, bico redondo e sola grossa.
    m2 = giro(y=s * 14, em=(s * 0.195, 0, 0.0))
    def bota(m):
        base = len(m.pontos)
        m.corpo([(0.035, 0, 0.0, 0.088, 0.1), (0.1, 0, 0.0, 0.086, 0.098), (0.17, 0, -0.005, 0.083, 0.088), (0.25, 0, -0.005, 0.084, 0.086)], "x", 20)
        m.bola((0, 0.075, 0.13), (0.103, 0.07, 0.112), "x", 18, 10)
        m.corpo([(0.032, 0, 0.065, 0.097, 0.165), (0.07, 0, 0.065, 0.097, 0.165), (0.1, 0, 0.05, 0.075, 0.11), (0.14, 0, 0.03, 0.06, 0.07)], "x", 20)
        m.pontos[base:] = [m2 @ p for p in m.pontos[base:]]
    n.fundir(bota, "couro", 800, 0.0095, 5)
    n.corpo([(0.0, 0, 0.066, 0.104, 0.176), (0.014, 0, 0.066, 0.11, 0.183), (0.036, 0, 0.066, 0.11, 0.183), (0.046, 0, 0.066, 0.104, 0.177)], "sola", 28, 2.3, m2)
    for k in range(4):
        y, z = 0.128 + k * 0.022, 0.118 - k * 0.013
        a, b, c = (m2 @ Vector(p) for p in ((-0.042, y - 0.006, z - 0.012), (0, y + 0.005, z + 0.004), (0.042, y - 0.006, z - 0.012)))
        n.tubo([(*a, 0.005), (*b, 0.0055), (*c, 0.005)], "sola", 5, 5)
    for lado in (1, -1):  # laço do cadarço
        pts = [(0, 0.142, 0.122), (lado * 0.03, 0.163, 0.135), (lado * 0.058, 0.15, 0.135), (lado * 0.04, 0.135, 0.13), (0, 0.142, 0.122)]
        n.tubo([(*(m2 @ Vector(p)), 0.004) for p in pts], "sola", 5, 10)


def presente(n):
    """O presente pendurado na mão direita: caixa, fita, flor de papel e as cordinhas."""
    x, z = -0.5, 0.045
    n.parte("presente-d", x, 0.63, z)
    m = giro(y=-24, em=(x, 0, z))
    n.fundir(lambda b: b.bloco((0.3, 0.34, 0.2), (0, 0.24, 0), "x", 0, m), "caixa", 420, 0.013, 5)
    n.bloco((0.034, 0.346, 0.206), (-0.07, 0.24, 0), "fita", 0.006, m)
    n.bloco((0.306, 0.346, 0.03), (0, 0.24, -0.02), "fita", 0.006, m)
    for s in (1, -1):
        for d in (1, -1):
            pe, mao = m @ Vector((s * 0.085, 0.408, d * 0.06)), Vector((x + 0.01, 0.63, z + d * 0.012))
            n.tubo([(*pe, 0.005), (*(pe.lerp(mao, 0.5) + Vector((s * 0.018, 0.01, d * 0.012))), 0.005), (*mao, 0.005)], "fita", 6, 8)
    # Folhas dentadas e pétalas em volta de um botão.
    for k in range(9):
        a = k * math.tau / 9
        def folha(u, v, a=a):
            l = 0.046 * math.sin(math.pi * min(1, v * 0.86 + 0.12)) * (1 + 0.35 * (round(v * 8) % 2)) * (1 - v * 0.35)
            r, w = 0.02 + 0.145 * v, (u - 0.5) * 2 * l
            return tuple(m @ Vector((r * math.cos(a) - w * math.sin(a), 0.425 + 0.075 * math.sin(v * 1.9) + 0.012 * abs(u - 0.5), r * math.sin(a) + w * math.cos(a))))
        n.pano(folha, 2, 8, 0.004, "folha", "folha")
    for camada, (quantas, raio, alto) in enumerate(((7, 0.125, 0.035), (6, 0.095, 0.06), (5, 0.06, 0.08))):
        for k in range(quantas):
            a = (k + camada * 0.4) * math.tau / quantas
            def petala(u, v, a=a, raio=raio, alto=alto):
                l = (0.012 + raio * 0.33) * math.sin(math.pi * (0.15 + 0.8 * v)) ** 0.8
                r, w = 0.006 + raio * v, (u - 0.5) * 2 * l
                return tuple(m @ Vector((r * math.cos(a) - w * math.sin(a), 0.43 + alto * v + 0.018 * camada + 0.02 * abs(u - 0.5), r * math.sin(a) + w * math.cos(a))))
            n.pano(petala, 4, 5, 0.005, "armacao" if camada else "fita", "fita")
    n.bola(tuple(m @ Vector((0, 0.49, 0))), (0.017, 0.015, 0.017), "ouro", 10, 6)


noel = construir()
noel.exportar(pasta().parent / "public" / "modelos" / "noel.glb")
