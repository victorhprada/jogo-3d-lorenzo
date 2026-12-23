"""Yggdrasil, a árvore gigante de Asgard: tronco retorcido, raízes, galhos e folhagem.

No Blender: aba Scripting > Open > este arquivo > Run Script. A árvore aparece na cena, na coleção "Yggdrasil", e o script
grava dois arquivos no projeto (ou na sua pasta pessoal, se ele estiver fora do projeto):
  public/modelos/yggdrasil.glb   o desenho
  src/city/yggdrasil-forma.ts    o miolo do tronco, das raízes e dos galhos, que o jogo usa para a colisão
Os dois saem do mesmo cálculo: mudou a árvore, a colisão muda junto.
Pelo terminal: blender --background --python blender/yggdrasil.py

Medidas em metros. A origem é o chão no pé da árvore e Z é para cima.
Mude os números de AJUSTES e rode de novo: só a coleção "Yggdrasil" é refeita, o resto da cena fica como está.
No Blender as folhas são placas lisas: os sulcos da casca e o recorte das folhas são desenhados pelo jogo.
"""
import math
import random
from pathlib import Path

import bpy
from mathutils import Vector

# --- AJUSTES ---------------------------------------------------------------------------------------------------------
SEMENTE = 9         # outro número = outra árvore, com o mesmo jeito
LADOS = 72          # lados do tronco: mais = sulcos mais nítidos e mais peso
CORDAS = 9          # cordões que se enrolam no tronco; cada um termina numa raiz
TORCAO = 0.026      # quanto o tronco torce, em radianos por metro
GALHOS = 11         # galhos grandes que saem do tronco
RAMAS = 54          # ramos que saem dos galhos; cada um segura uma almofada de folhas
TUFOS = 6           # tufos de folhas por almofada
PLACAS = (88, 20)   # placas de folhas em cada tufo: de perto e de longe
COPA = (98, 98, 118)  # meia largura, meia altura e altura do centro da copa
COR_CASCA, COR_FOLHA = 0x635547, 0x6F8A3A
# Tronco: altura, desvio em x e em y, raio
TRONCO = [
    (-2, 0, 0, 15.5), (1, 0, 0, 14.6), (5, 0.1, 0.1, 13.0), (11, 0.6, 0.3, 11.2), (22, 1.7, 0.9, 9.9), (38, 1.9, -0.6, 9.1), (54, 0.4, -1.6, 8.6),
    (70, -1.2, -0.8, 7.9), (86, -1.2, 0.6, 6.5), (100, -0.3, 0.7, 4.9), (114, 0.1, 0.3, 3.5), (128, 0.0, 0.0, 2.3), (146, 0.8, -0.6, 1.3), (172, 1.5, -1.5, 0.5),
]
COLIDE = 1.1        # galhos mais finos que este raio não param ninguém
# ---------------------------------------------------------------------------------------------------------------------

NOME = "Yggdrasil"
sorte = random.Random(SEMENTE)
entre = sorte.uniform
TAU = 2 * math.pi


def tronco(z):
    """Centro e raio do tronco na altura z."""
    n = len(TRONCO) - 1
    i = next((i for i in range(n) if z <= TRONCO[i + 1][0]), n - 1)
    a, b, c, d = (TRONCO[max(0, min(n, i + k))] for k in (-1, 0, 1, 2))
    h = c[0] - b[0]
    t = min(1, max(0, (z - b[0]) / h))
    fora = []
    for k in (1, 2, 3):
        m0 = (c[k] - a[k]) / (c[0] - a[0]) * h
        m1 = (d[k] - b[k]) / (d[0] - b[0]) * h
        fora.append((2 * t**3 - 3 * t**2 + 1) * b[k] + (t**3 - 2 * t**2 + t) * m0 + (3 * t**2 - 2 * t**3) * c[k] + (t**3 - t**2) * m1)
    return Vector((fora[0], fora[1], z)), fora[2]


NOS = [(entre(8, 100), entre(0, TAU), entre(0.09, 0.17), entre(1.6, 3.2)) for _ in range(9)]  # altura, lado, saliência, tamanho


def relevo(a, z):
    """Quanto o tronco sai (mais de 1) ou entra (menos de 1) no ângulo a: cordões arredondados com sulcos entre eles."""
    giro = a - TORCAO * max(0, z)
    giro += 0.13 * math.sin(2 * giro + 0.6)
    fundo = 0.17 + 0.24 * math.exp(-max(0, z) / 7)
    k = 1 + fundo * (abs(math.cos(giro * CORDAS / 2)) ** 0.75 - 0.62) + 0.05 * math.cos(2 * giro + 1 + z * 0.02) + 0.035 * math.cos(5 * giro - z * 0.05)
    for alto, lado, saliencia, tamanho in NOS:
        d = (a - lado + math.pi) % TAU - math.pi
        k += saliencia * math.exp(-((d * 9 / tamanho) ** 2) - ((z - alto) / tamanho) ** 2)
    return k


class Madeira:
    """Todos os tubos numa malha só. uv: voltas inteiras de casca em torno do tubo, e metros / 8 ao longo dele."""

    def __init__(self):
        self.pontos, self.faces, self.uv = [], [], []

    def tubo(self, aneis, passos, raio):
        base, n = len(self.pontos), len(aneis[0])
        voltas = max(1, round(TAU * raio / 8))
        for anel in aneis:
            self.pontos += anel
        v = 0
        for i in range(len(aneis) - 1):
            w = v + passos[i] / 8
            for j in range(n):
                k, a = (j + 1) % n, base + i * n
                self.faces.append((a + j, a + k, a + n + k, a + n + j))
                self.uv += [(j / n * voltas, v), ((j + 1) / n * voltas, v), ((j + 1) / n * voltas, w), (j / n * voltas, w)]
            v = w
        # A ponta fecha num bico.
        fim = base + (len(aneis) - 1) * n
        self.pontos.append(sum(aneis[-1], Vector()) / n)
        for j in range(n):
            self.faces.append((fim + j, fim + (j + 1) % n, len(self.pontos) - 1))
            self.uv += [(j / n * voltas, v), ((j + 1) / n * voltas, v), ((j + 0.5) / n * voltas, v)]

    def ao_longo(self, linha, raios, lados, forma=lambda a, i: 1):
        """Tubo que segue uma linha de pontos."""
        aneis, lado = [], None
        for i, (c, r) in enumerate(zip(linha, raios)):
            d = (linha[min(i + 1, len(linha) - 1)] - linha[max(i - 1, 0)]).normalized()
            # O lado de um anel vem do anterior, para o tubo não torcer.
            lado = lado or (Vector((0, 0, 1)).cross(d) if abs(d.z) < 0.95 else Vector((1, 0, 0)))
            lado = (lado - d * lado.dot(d)).normalized()
            cima = d.cross(lado)
            aneis.append([c + (lado * math.cos(a) + cima * math.sin(a)) * r * forma(a, i) for a in (TAU * k / lados for k in range(lados))])
        self.tubo(aneis, [(b - a).length for a, b in zip(linha, linha[1:])], raios[len(raios) // 2])


def bezier(a, b, c, d, n, onda=0.0):
    """n + 1 pontos da curva, com um leve serpenteado que some nas pontas."""
    f, g = entre(0, TAU), entre(0, TAU)
    linha = []
    for i in range(n + 1):
        t = i / n
        p = a * (1 - t) ** 3 + b * 3 * t * (1 - t) ** 2 + c * 3 * t * t * (1 - t) + d * t**3
        s = onda * math.sin(math.pi * t)
        linha.append(p + Vector((math.sin(t * 7 + f), math.cos(t * 6 + g), 0.7 * math.sin(t * 8 + g))) * s)
    return linha


def construir():
    m, colisao = Madeira(), {"tronco": [], "raizes": [], "galhos": []}

    # Tronco: anéis mais juntos perto do chão, onde ele se abre nas raízes.
    alturas, z = [], -2.0
    while z < TRONCO[-1][0] - 1:
        alturas.append(z)
        z += 0.8 + 1.6 * min(1, max(0, z) / 30) + (1.6 if z > 100 else 0)
    alturas.append(TRONCO[-1][0])
    aneis = []
    for z in alturas:
        c, r = tronco(z)
        aneis.append([c + Vector((math.cos(a), math.sin(a), 0)) * r * relevo(a, z) for a in (TAU * k / LADOS for k in range(LADOS))])
    m.tubo(aneis, [b - a for a, b in zip(alturas, alturas[1:])], 9)
    for z in range(0, 130, 2):
        c, r = tronco(z + 1)
        colisao["tronco"].append((*c, r))

    # Raízes: cada cordão do tronco desce, serpenteia e some na terra; algumas se dividem.
    lados = [TAU * k / 720 for k in range(720)]
    cristas = [a for k, a in enumerate(lados) if relevo(a, 0) > max(relevo(lados[k - 1], 0), relevo(lados[(k + 1) % 720], 0))]
    cristas = [a for a in cristas if relevo(a, 0) > 1]

    def raiz(linha, raios):
        m.ao_longo(linha, raios, 14, lambda a, i: 1 + 0.12 * math.cos(3 * a + i * 0.35) + 0.07 * math.cos(5 * a - i * 0.2))
        colisao["raizes"].append([(*p, r) for p, r in zip(linha, raios)])

    for k, angulo in enumerate(cristas):
        de, ate, grosso, vira = 5, entre(31, 39.5), entre(2.9, 3.9), entre(-0.3, 0.3)
        n, linha, raios = 20, [], []
        fase, folga = entre(0, TAU), entre(1.0, 2.0)
        for i in range(n + 1):
            t = i / n
            d = de + (ate - de) * t
            r = grosso * (1 - t) ** 0.75 + 0.22
            a = angulo + vira * t * t + folga / d * (math.sin(t * 7 + fase) - math.sin(fase)) * min(1, t * 1.6) ** 2
            sobe = 9.5 * math.exp(-t * (ate - de) / 5.5) + r * (0.22 + 0.4 * math.sin(t * 11 + fase) * (1 - t)) - 0.9 * t**4
            linha.append(Vector((math.cos(a) * d, math.sin(a) * d, sobe)))
            raios.append(r)
        raiz(linha, raios)
        if k % 3 != 1:
            # A raiz menor nasce no miolo da maior e se afasta dela aos poucos.
            i, lado = sorte.randint(6, 9), entre(9, 14) * sorte.choice((-1, 1))
            filha, finos = [], []
            for j in range(i, n + 1):
                t = (j - i) / (n - i)
                p = linha[j]
                frente = Vector((p.x, p.y, 0)).normalized()
                r = raios[i] * 0.74 * (1 - t) ** 0.8 + 0.2
                p = p + Vector((-frente.y, frente.x, 0)) * lado * t**1.3 - frente * 3 * t
                p.z = p.z * (1 - t) ** 2 + (r * 0.3 - 0.8 * t**3) * (1 - (1 - t) ** 2)
                filha.append(p)
                finos.append(r)
            raiz(filha, finos)

    # Galhos grandes: saem do miolo do tronco, sobem e abrem até perto da copa. Os de baixo são os mais longos.
    largura, altura, centro = COPA
    apoios = []  # ponto, direção, raio: onde um ramo pode nascer
    for i in range(GALHOS):
        f = i / (GALHOS - 1)
        a = i * 2.39996 + entre(-0.2, 0.2)
        inicio, r = tronco(50 + 54 * f)
        fora = Vector((math.cos(a), math.sin(a), 0))
        subida = math.radians(4 + 52 * f + entre(-5, 5))
        alcance = entre(0.74, 0.86)
        fim = Vector((0, 0, centro)) + fora * math.cos(subida) * largura * alcance + Vector((0, 0, math.sin(subida) * altura * alcance - 5))
        vao = (fim - inicio).length
        linha = bezier(inicio, inicio + fora * vao * 0.33 + Vector((0, 0, vao * 0.12)), fim - fora * vao * 0.25 - Vector((0, 0, vao * 0.12)), fim, 22, 2.4)
        grosso = min(4.3 - 1.7 * f, r * 0.72)
        raios = [grosso * (1 - k / 22) ** 0.8 + 0.55 + 1.1 * math.exp(-(((linha[k] - inicio).length - r) / 3.5) ** 2) for k in range(23)]
        m.ao_longo(linha, raios, 14, lambda a, i: 1 + 0.09 * math.cos(3 * a + i * 0.5) + 0.06 * math.cos(5 * a - i * 0.3))
        colisao["galhos"].append([(*p, q) for p, q in zip(linha, raios) if q >= COLIDE])
        apoios += [(linha[k], (linha[k + 1] - linha[k - 1]).normalized(), raios[k]) for k in range(7, 22)]
    for z in range(110, 170, 6):
        c, r = tronco(z)
        apoios.append((c, Vector((0, 0, 1)), r))

    # Almofadas de folhas espalhadas por uma cúpula, cada uma presa ao galho mais próximo.
    tufos = []
    for i in range(RAMAS):
        s = -0.1 + 1.09 * (i + 0.5) / RAMAS
        a = i * 2.39996 + 0.7
        fora = Vector((math.cos(a), math.sin(a), 0))
        k = entre(0.84, 1.06)
        plano = math.sqrt(max(0, 1 - s * s))
        almofada = Vector((0, 0, centro)) + fora * plano * largura * k + Vector((0, 0, s * altura * k - 8 * plano**4))
        no = almofada - Vector((0, 0, 7)) - fora * 3

        def custo(apoio):
            p = apoio[0]
            return (no - p).length + 2.5 * max(0, math.hypot(p.x, p.y) - math.hypot(no.x, no.y)) + 1.5 * max(0, p.z - no.z)

        p, d, r = min(apoios, key=custo)
        vao = (no - p).length
        linha = bezier(p, p + (d + fora * 0.4) * vao * 0.35, no - (fora * 0.5 + Vector((0, 0, 0.5))) * vao * 0.3, no, 9, vao * 0.05)
        grosso = min(1.45, r * 0.75, 0.55 + vao * 0.03)
        raios = [grosso * (1 - k / 9) * 0.75 + 0.36 + (0.35 * grosso if k == 0 else 0) for k in range(10)]
        m.ao_longo(linha, raios, 7)
        gira = entre(0, TAU)
        for j in range(TUFOS):
            b = gira + TAU * j / (TUFOS - 1)
            longe = 0 if j == TUFOS - 1 else entre(11, 16.5)
            tufo = almofada + Vector((math.cos(b) * longe, math.sin(b) * longe, 3.5 - longe * 0.3 + entre(-3.5, 3.5)))
            tamanho = entre(10.5, 16)
            tufos.append((tufo, entre(0, TAU), tamanho))
            nasce, pega = linha[sorte.randint(5, 8)], tufo - Vector((0, 0, tamanho * 0.15))
            meio = nasce.lerp(pega, 0.5) - Vector((0, 0, entre(0, 2)))
            m.ao_longo([nasce, nasce.lerp(meio, 0.6), meio.lerp(pega, 0.35), pega], [0.42, 0.32, 0.24, 0.1], 4)
    return m, tufos, colisao


def folhagem(nome, placas):
    """Tufo de raio 1: placas soltas numa bola achatada; as normais apontam para fora, para ele receber luz como um volume."""
    pontos, faces, uv, normais = [], [], [], []
    meia = 0.33 if placas > 40 else 0.6
    for i in range(placas):
        # Espiral: cobre a bola por igual, com menos placas embaixo.
        z = 1 - 1.72 * (i + 0.5) / placas
        a, r = i * 2.39996, math.sqrt(1 - z * z)
        n = Vector((math.cos(a) * r, math.sin(a) * r, z))
        # Gomos e placas soltas: sem eles cada tufo pareceria uma bola.
        gomo = 0.8 + 0.2 * math.sin(3 * a + 2 * z) * math.cos(2 * a - 3 * z)
        c = n * gomo * (entre(0.55, 1.2) if placas > 40 else entre(0.6, 0.85))
        c.z *= 0.55
        lado = Vector((entre(-1, 1), entre(-1, 1), entre(-1, 1))).cross(n).normalized()
        cima = (n.cross(lado) + n * entre(-1.3, 1.3)).normalized()
        t = meia * entre(0.8, 1.2)
        for u, v in ((0, 0), (1, 0), (1, 1), (0, 1)):
            pontos.append(c + (lado * (2 * u - 1) + cima * (2 * v - 1)) * t)
            uv.append((u, v))
            normais.append((n + Vector((0, 0, 0.35))).normalized())
        faces.append(tuple(range(i * 4, i * 4 + 4)))
    malha = nova_malha(nome, pontos, faces, uv, material("folha", COR_FOLHA, 1))
    malha.normals_split_custom_set_from_vertices(normais)
    return malha


def material(nome, cor, rugosidade):
    nome = f"yggdrasil-{nome}"
    m = bpy.data.materials.get(nome) or bpy.data.materials.new(nome)
    m.use_nodes = True
    p = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    canais = [((cor >> s) & 255) / 255 for s in (16, 8, 0)]
    p.inputs["Base Color"].default_value = (*(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in canais), 1)
    p.inputs["Roughness"].default_value = rugosidade
    return m


def nova_malha(nome, pontos, faces, uv, mat):
    malha = bpy.data.meshes.new(nome)
    malha.from_pydata(pontos, [], faces)
    malha.uv_layers.new(name="casca").data.foreach_set("uv", [v for par in uv for v in par])
    malha.materials.append(mat)
    malha.shade_smooth()
    return malha


def montar(m, tufos):
    antiga = bpy.data.collections.get(NOME)
    if antiga:
        malhas = {o.data for o in antiga.objects}
        for o in list(antiga.objects):
            bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.collections.remove(antiga)
        for malha in malhas:
            if not malha.users:
                bpy.data.meshes.remove(malha)
    if bpy.context.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    colecao = bpy.data.collections.new(NOME)
    bpy.context.scene.collection.children.link(colecao)
    bpy.ops.object.select_all(action="DESELECT")

    def objeto(nome, malha, lugar=(0, 0, 0), giro=0, tamanho=1):
        o = bpy.data.objects.new(nome, malha)
        o.location, o.rotation_euler, o.scale = lugar, (0, 0, giro), (tamanho,) * 3
        colecao.objects.link(o)
        o.select_set(True)
        return o

    madeira = objeto("madeira", nova_malha("yggdrasil-madeira", m.pontos, m.faces, m.uv, material("casca", COR_CASCA, 0.92)))
    bpy.context.view_layer.objects.active = madeira
    perto, longe = (folhagem(f"yggdrasil-folhas-{n}", p) for n, p in zip(("perto", "longe"), PLACAS))
    for i, (lugar, giro, tamanho) in enumerate(tufos):
        objeto(f"tufo-{i:03}", perto, lugar, giro, tamanho)
    # Amostra do tufo que o jogo usa a distância, ao lado da árvore.
    objeto("longe", longe, (150, 0, 10), 0, 10)
    return madeira, perto, longe


def saidas():
    try:
        raiz = Path(__file__).resolve().parents[1]
        if (raiz / "public" / "modelos").is_dir():
            return raiz / "public" / "modelos" / "yggdrasil.glb", raiz / "src" / "city" / "yggdrasil-forma.ts"
    except (NameError, IndexError):
        pass
    return Path.home() / "yggdrasil.glb", Path.home() / "yggdrasil-forma.ts"


def forma(colisao):
    """Mesmo eixo do jogo: y para cima e z = -y do Blender."""
    ponto = lambda p: "[" + ", ".join(f"{round(v, 2) + 0:g}" for v in (p[0], p[2], -p[1], p[3])) + "]"
    texto = ["// Gerado por blender/yggdrasil.py junto com public/modelos/yggdrasil.glb: não edite à mão.",
             "// Miolo da madeira a partir do pé da árvore: [x, y, z, raio] de cada ponto, em metros.",
             "export type Point = [x: number, y: number, z: number, radius: number];",
             "/** Um ponto no meio de cada 2 m de altura. */",
             "export const TRUNK: Point[] = [" + ", ".join(map(ponto, colisao["tronco"])) + "];"]
    for nome, chave in (("ROOTS", "raizes"), ("BOUGHS", "galhos")):
        texto += [f"export const {nome}: Point[][] = ["] + ["  [" + ", ".join(map(ponto, linha)) + "]," for linha in colisao[chave]] + ["];"]
    return "\n".join(texto) + "\n"


madeira, tufos, colisao = construir()
objeto, perto, longe = montar(madeira, tufos)
arquivo, codigo = saidas()
bpy.ops.export_scene.gltf(filepath=str(arquivo), export_format="GLB", use_selection=True, export_yup=True, export_texcoords=True, export_normals=True)
codigo.write_text(forma(colisao), encoding="utf-8")


def triangulos(malha):
    malha.calc_loop_triangles()
    return len(malha.loop_triangles)


print(f"Yggdrasil exportada: {arquivo} ({arquivo.stat().st_size // 1024} kB) e {codigo}")
print(f"Triângulos: madeira {triangulos(objeto.data)}, {len(tufos)} tufos de {triangulos(perto)} de perto ou {triangulos(longe)} de longe")
