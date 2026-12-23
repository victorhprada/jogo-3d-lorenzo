"""Portal entalhado de Valhalla, com as colunas e o friso que correm ao longo da parede.

No Blender: aba Scripting > Open > este arquivo > Run Script. As peças aparecem na cena, na coleção "Portal Valhalla",
e são exportadas para public/modelos/portal-valhalla.glb do projeto (ou para a sua pasta pessoal, se o script estiver fora dele).
Pelo terminal: blender --background --python blender/portal-valhalla.py

Medidas em metros. A origem é o pé da parede, no meio da porta; a fachada olha para -Y e Z é para cima.
O arquivo leva três peças: "Portal", "Pilar" e "Friso". O jogo põe um portal em cada fachada e repete as outras duas.
Mude os números de AJUSTES e rode de novo: só a coleção "Portal Valhalla" é refeita, o resto da cena fica como está.
A colisão do jogo está em PORTAL, em src/city/asgard.ts: se mudar o tamanho das colunas ou do telhado, mude lá também.
"""
import math
from pathlib import Path

import bpy
from mathutils import Vector

# --- AJUSTES ---------------------------------------------------------------------------------------------------------
LADOS = 20               # lados de cada coluna, múltiplo de 4: mais = mais redonda e mais pesada
VOLTAS = 0.75            # quanto o entalhe gira em cada metade da coluna, em voltas
COLUNAS = (7.0, 12.5)    # distância das colunas até o meio da porta
AVANCO = 4.1             # distância do eixo das colunas até a parede
PORTA = (4.6, 7.4)       # meia largura da porta e altura onde o arco começa
BEIRAL = (15.6, 14.3)    # ponta do telhado do portal: meia largura e altura
INCLINACAO = 1.36        # subida do telhado por metro, a mesma do salão
MODULO = 5.5             # comprimento de um pedaço do friso
# nome: cor (sRGB), rugosidade, metal, brilho próprio
CORES = {
    "madeira": (0x5E3016, 0.62, 0.1, 0),
    "escura": (0x3E2012, 0.75, 0, 0),
    "tabua": (0x54290F, 0.7, 0, 0),
    "ouro": (0xE8AE3C, 0.34, 0.85, 0),
    "escudo": (0xD8A23A, 0.5, 0.3, 0),
    "bossa": (0x9A6A24, 0.5, 0.3, 0),
    "ferro": (0x2C2A2B, 0.45, 0.7, 0),
    "pedra": (0x7B776F, 0.9, 0, 0),
    "olho": (0xFF4A0A, 0.4, 0, 1.6),
    "brasa": (0xFFA030, 0.6, 0, 2.2),
}
# ---------------------------------------------------------------------------------------------------------------------

NOME = "Portal Valhalla"
PISO, VIGA = 0.6, 14.4                            # alto dos degraus e pé da viga sobre as colunas
CUME = BEIRAL[1] + BEIRAL[0] * INCLINACAO


def P(x, fora, z):
    """Ponto a `fora` metros da parede."""
    return Vector((x, -fora, z))


def curva(pontos, t):
    """Catmull-Rom por todos os pontos, t de 0 a 1."""
    n = len(pontos) - 1
    i = min(int(t * n), n - 1)
    f = t * n - i
    a, b, c, d = (pontos[max(0, min(n, i + k))] for k in (-1, 0, 1, 2))
    return [0.5 * (2 * q + (r - p) * f + (2 * p - 5 * q + 4 * r - s) * f**2 + (3 * q - p - 3 * r + s) * f**3)
            for p, q, r, s in zip(a, b, c, d)]


def material(nome):
    cor, rugosidade, metal, brilho = CORES[nome]
    m = bpy.data.materials.get(f"valhalla-{nome}") or bpy.data.materials.new(f"valhalla-{nome}")
    m.use_nodes = True
    p = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    canais = [((cor >> s) & 255) / 255 for s in (16, 8, 0)]
    linear = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in canais]
    p.inputs["Base Color"].default_value = (*linear, 1)
    p.inputs["Roughness"].default_value = rugosidade
    p.inputs["Metallic"].default_value = metal
    p.inputs["Emission Color"].default_value = (*linear, 1)
    p.inputs["Emission Strength"].default_value = brilho
    return m


class Peca:
    """Junta todas as partes numa malha só, com um material por face."""

    def __init__(self):
        self.pontos, self.faces, self.materiais = [], [], []

    def tubo(self, aneis, cor, inicio=True, fim=True):
        """aneis: listas de pontos com o mesmo tamanho; liga cada anel ao seguinte. cor: nome, ou função de (anel, lado)."""
        base, n = len(self.pontos), len(aneis[0])
        for anel in aneis:
            self.pontos += [Vector(p) for p in anel]
        nome = cor if callable(cor) else lambda i, j: cor
        for i in range(len(aneis) - 1):
            for j in range(n):
                k, a = (j + 1) % n, base + i * n
                self.faces.append((a + j, a + k, a + n + k, a + n + j))
                self.materiais.append(nome(i, j))
        if inicio:
            self.faces.append(tuple(range(base + n - 1, base - 1, -1)))
            self.materiais.append(nome(0, 0))
        if fim:
            a = base + (len(aneis) - 1) * n
            self.faces.append(tuple(range(a, a + n)))
            self.materiais.append(nome(len(aneis) - 2, 0))

    def ao_longo(self, linha, cor, lados=4):
        """Tubo que segue uma linha de (ponto, meia espessura para fora, meia largura)."""
        aneis, lado = [], Vector((0, 1, 0))
        for i, (c, e, l) in enumerate(linha):
            d = (linha[min(i + 1, len(linha) - 1)][0] - linha[max(i - 1, 0)][0]).normalized()
            lado = (lado - d * lado.dot(d)).normalized()  # vem do anel anterior, para o tubo não torcer
            cima = d.cross(lado)
            aneis.append([c + lado * math.cos(a) * e + cima * math.sin(a) * l for a in (2 * math.pi * k / lados for k in range(lados))])
        self.tubo(aneis, cor)

    def caixa(self, x0, x1, f0, f1, z0, z1, cor):
        self.tubo([[P(x0, f0, z), P(x1, f0, z), P(x1, f1, z), P(x0, f1, z)] for z in (z0, z1)], cor)

    def faixa(self, caminho, dentro, fora, f0, f1, cor):
        """Tábua que segue um caminho de (x, z, nx, nz), da distância `dentro` até `fora` ao longo da normal."""
        self.tubo([[P(x + nx * r, f, z + nz * r) for r, f in ((dentro, f0), (fora, f0), (fora, f1), (dentro, f1))] for x, z, nx, nz in caminho], cor)

    def tranca(self, caminho, nos, abertura, fora, largura, passos=6, cor="ouro", relevo=0.09):
        """Duas fitas que se cruzam por cima e por baixo ao longo de caminho(t) -> (x, z, nx, nz)."""
        n = round(nos * passos)
        for fase in (0, math.pi):
            linha = []
            for i in range(n + 1):
                a, (x, z, nx, nz) = 2 * math.pi * nos * i / n + fase, caminho(i / n)
                r = abertura * math.sin(a)
                linha.append((P(x + nx * r, fora + relevo * math.cos(a), z + nz * r), relevo * 1.1, largura))
            self.ao_longo(linha, cor)

    def disco(self, x, fora, z, perfil, cores, lados=20):
        """Peça redonda de frente para o pátio: perfil de (raio, distância a mais)."""
        self.tubo([[P(x + r * math.cos(a), fora + f, z + r * math.sin(a)) for a in (2 * math.pi * k / lados for k in range(lados))] for r, f in perfil],
                  lambda i, _: cores[i])

    def argola(self, x, fora, z, raio, grossura, cor, lados=14):
        self.ao_longo([(P(x + raio * math.sin(a), fora, z - raio * math.cos(a)), grossura, grossura) for a in (2 * math.pi * k / lados for k in range(lados + 1))], cor, 5)


def reta(x0, z0, x1, z1):
    c = math.hypot(x1 - x0, z1 - z0)
    nx, nz = -(z1 - z0) / c, (x1 - x0) / c
    return lambda t: (x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, nx, nz)


def portico(raio, base, arco):
    """Caminho que sobe um lado, dá a volta no arco e desce do outro."""
    reto, volta = arco - base, math.pi * raio

    def em(t):
        s = t * (2 * reto + volta)
        if s < reto:
            return -raio, base + s, -1, 0
        if s > reto + volta:
            return raio, arco - (s - reto - volta), 1, 0
        a = math.pi - (s - reto) / raio
        return raio * math.cos(a), arco + raio * math.sin(a), math.cos(a), math.sin(a)
    return em


def coluna():
    """Coluna torcida de quatro fitas, com o giro invertido na metade de cima."""
    d, aneis, cores = Peca(), [], []

    def anel(z, r, giro, cor, lobo=0.0):
        aneis.append([P((r + lobo * math.cos(4 * a)) * math.cos(a + giro), (r + lobo * math.cos(4 * a)) * math.sin(a + giro), z)
                      for a in (2 * math.pi * (k + 0.5) / LADOS for k in range(LADOS))])
        cores.append(cor)

    d.caixa(-1.35, 1.35, -1.35, 1.35, PISO, PISO + 0.6, "pedra")
    z0, meio, topo = PISO + 0.6, 7.1, 12.4
    for z, r, cor in ((z0, 1.25, "pedra"), (z0 + 0.3, 1.28, "ouro"), (z0 + 0.6, 1.2, "ouro"), (z0 + 0.65, 1.0, "madeira")):
        anel(z, r, 0, cor)
    passos, giro = 9, VOLTAS * 2 * math.pi
    for i in range(passos + 1):
        anel(z0 + 0.8 + (meio - z0 - 0.8) * i / passos, 0.93 - 0.03 * i / passos, giro * i / passos, "fita" if i < passos else "ouro", 0.11)
    for z, r, cor in ((meio + 0.05, 1.12, "ouro"), (meio + 0.25, 1.2, "ouro"), (meio + 0.6, 1.2, "ouro"), (meio + 0.8, 1.1, "madeira")):
        anel(z, r, giro, cor)
    for i in range(passos + 1):
        anel(meio + 0.85 + (topo - meio - 0.85) * i / passos, 0.9 - 0.06 * i / passos, giro * (1 - i / passos), "fita" if i < passos else "ouro", 0.11)
    for z, r, cor in ((topo + 0.05, 1.05, "ouro"), (topo + 0.35, 1.05, "madeira"), (topo + 0.7, 1.12, "madeira"), (topo + 1.2, 1.4, "ouro"), (topo + 1.4, 1.45, "ouro")):
        anel(z, r, 0, cor)
    lobo = LADOS // 4
    # As fitas douradas correm na crista de cada lobo; o resto é madeira, mais escura no fundo do entalhe.
    d.tubo(aneis, lambda i, j: cores[i] if cores[i] != "fita" else "ouro" if (j + 1) % lobo == 0 else "escura" if (j + 1) % lobo in (2, 3) else "madeira")
    d.caixa(-1.6, 1.6, -1.6, 1.6, topo + 1.4, VIGA + 0.05, "madeira")
    return d


def cabeca(d, s):
    """Pescoço e cabeça de dragão que continuam a tábua do telhado além do cume, olhando para o lado s."""
    f = 6.65 + 0.12 * s
    pescoco = [(-0.6, CUME - 0.8, 0.62), (0.9, CUME + 1.2, 0.72), (2.3, CUME + 3.2, 0.68), (2.5, CUME + 5.2, 0.55), (1.7, CUME + 6.8, 0.5), (2.0, CUME + 8.3, 0.55), (3.0, CUME + 8.9, 0.6)]
    linha, escamas = [], 15
    for i in range(escamas):
        for g, k in ((0, 1.1), (0.9, 0.95)):
            x, z, r = curva(pescoco, (i + g) / escamas)
            linha.append((P(s * x, f, z), r * k * 0.75, r * k))
    d.ao_longo(linha, lambda i, _: "ouro" if i % 6 == 0 else "madeira", 10)
    for i in range(6):
        t = 0.3 + 0.62 * i / 5
        (x, z, r), (x2, z2, _) = curva(pescoco, t), curva(pescoco, min(1, t + 0.02))
        v = Vector((x2 - x, z2 - z)).normalized()
        nx, nz = -v.y, v.x                                 # as costas ficam do lado de dentro da curva
        d.ao_longo([(P(s * (x + nx * r * 0.7), f, z + nz * r * 0.7), 0.14, 0.35), (P(s * (x + nx * (r + 0.55)), f, z + nz * (r + 0.55)), 0.09, 0.2),
                    (P(s * (x + nx * (r + 0.95) - v.x * 0.45), f, z + nz * (r + 0.95) - v.y * 0.45), 0.02, 0.02)], "ouro")
    ox, oz = 2.8, CUME + 8.8
    em = lambda u, w, lado=0.0: P(s * (ox + u), f + lado, oz + w)
    d.ao_longo([(em(-0.7, 0.1), 0.45, 0.5), (em(0.3, 0.35), 0.72, 0.72), (em(1.2, 0.35), 0.6, 0.55), (em(2.3, 0.35), 0.42, 0.36), (em(3.1, 0.55), 0.4, 0.38), (em(3.5, 0.75), 0.15, 0.15)], "madeira", 8)
    d.ao_longo([(em(0.1, -0.25), 0.5, 0.35), (em(1.2, -0.65), 0.45, 0.26), (em(2.3, -0.95), 0.33, 0.2), (em(2.9, -0.95), 0.12, 0.1)], "madeira", 8)
    for l in (-1, 1):
        for u, w0, w1 in ((2.9, 0.3, -0.35), (2.2, 0.1, -0.25), (1.6, 0.0, -0.3), (2.5, -0.8, -0.2)):
            d.ao_longo([(em(u, w0, l * 0.28), 0.08, 0.09), (em(u - 0.05, w1, l * 0.26), 0.01, 0.01)], "ouro")
        d.disco(s * (ox + 0.85), f + l * 0.5, oz + 0.62, [(0.26, 0), (0.16, l * 0.2)], ["olho"], 6)
        d.ao_longo([(em(0.2, 0.85, l * 0.4), 0.2, 0.2), (em(-0.8, 1.5, l * 0.6), 0.18, 0.18), (em(-1.7, 1.7, l * 0.75), 0.14, 0.14),
                    (em(-2.3, 2.3, l * 0.8), 0.1, 0.1), (em(-2.0, 2.9, l * 0.8), 0.06, 0.06), (em(-1.6, 2.7, l * 0.8), 0.02, 0.02)], "ouro", 5)


def escudos(d, s):
    """Telhado do portal: uma água de madeira coberta de escudos dourados, como o do salão."""
    passo = math.hypot(1, INCLINACAO)
    sobe, normal = Vector((-s, 0, INCLINACAO)) / passo, Vector((s * INCLINACAO, 0, 1)) / passo
    # O telhado do salão recua ao subir; o do portal entra um metro nele.
    fundo = lambda z: 2 - (z - 14.85) / INCLINACAO * 0.95 - 1
    aneis = []
    for x, z in ((BEIRAL[0], BEIRAL[1]), (0, CUME)):
        aneis.append([P(s * x, 6.5, z - 0.5), P(s * x, 6.5, z), P(s * x, fundo(z), z), P(s * x, fundo(z), z - 0.5)])
    d.tubo(aneis, "tabua")
    raio, comprimento = 1.0, BEIRAL[0] * passo
    linhas = round(comprimento / 1.42)
    for i in range(linhas):
        c = P(s * BEIRAL[0], 0, BEIRAL[1]) + sobe * (0.75 + i * (comprimento - 1.3) / (linhas - 1))
        fora = 5.75 - 0.85 * (i % 2)
        while fora > fundo(c.z) + 0.9:
            o = Vector((c.x, -fora, c.z))
            volta = [2 * math.pi * k / 8 for k in range(8)]
            # A borda de baixo fica mais alta: cada escudo cobre o começo do seguinte.
            aneis = [[o + Vector((0, 1, 0)) * r * math.cos(a) + sobe * r * math.sin(a) + normal * (h - 0.09 * r * math.sin(a)) for a in volta]
                     for r, h in ((raio, 0.12), (0.42, 0.24), (0.2, 0.42))]
            d.tubo(aneis, lambda k, _: ("escudo", "bossa")[k], inicio=False)
            fora -= 1.7
    d.caixa(-0.35 if s < 0 else 0, 0 if s < 0 else 0.35, fundo(CUME), 6.5, CUME - 0.3, CUME + 0.35, "ouro")


def portal():
    d = Peca()
    # Degraus de pedra e o fundo de madeira sobre a parede do salão.
    for i in range(3):
        d.caixa(-15 + 0.45 * i, 15 - 0.45 * i, 0, 6.4 - 0.45 * i, 0, PISO * (i + 1) / 3, "pedra")
    d.caixa(-14, 14, 0, 0.35, PISO, VIGA, "escura")
    d.caixa(-14.4, 14.4, 0, 5, VIGA, VIGA + 0.4, "escura")

    # Folhas da porta: tábuas que acompanham o arco, ferragens com cravos e argolas.
    raio, arco = PORTA
    alto = lambda x: arco + math.sqrt(max(0, raio**2 - x**2))
    for s in (-1, 1):
        for i in range(4):
            x0, x1 = 0.05 + i * 1.14, 0.05 + (i + 1) * 1.14 - 0.05
            f = 0.62 if i % 2 else 0.56
            topo = [(x0 + (x1 - x0) * k / 3) for k in range(4)]
            contorno = [(x0, PISO), (x1, PISO)] + [(x, alto(x)) for x in reversed(topo)]
            d.tubo([[P(s * x, g, z) for x, z in contorno] for g in (0.35, f)], "madeira" if i % 2 else "tabua")
        for z in (2.3, 5.9, 9.4):
            fim = min(4.3, math.sqrt(max(0, raio**2 - max(0, z + 0.6 - arco) ** 2)) - 0.25)
            d.caixa(min(s * 0.35, s * fim), max(s * 0.35, s * fim), 0.55, 0.72, z - 0.2, z + 0.2, "ferro")
            for k in range(4):
                d.disco(s * (0.75 + k * (fim - 1.1) / 3), 0.7, z, [(0.13, 0), (0.05, 0.1)], ["ouro"], 6)
            # Ponta da ferragem aberta em duas volutas, viradas para o meio da folha.
            for v in (-1, 1):
                d.ao_longo([(P(s * (1.7 + 0.55 * math.sin(a)), 0.68, z + v * (0.2 + 0.55 * (1 - math.cos(a)))), 0.07, 0.1 - 0.012 * k) for k, a in enumerate(j * 0.62 for j in range(7))], "ferro")
        d.disco(s * 0.95, 0.6, 4.3, [(0.5, 0), (0.42, 0.14), (0.16, 0.18), (0.1, 0.34)], ["ouro", "ferro", "ouro"], 12)
        d.argola(s * 0.95, 0.86, 3.85, 0.42, 0.07, "ouro")
    d.caixa(-0.13, 0.13, 0.35, 0.82, PISO, alto(0), "ouro")

    # Moldura da porta: três voltas, cada uma mais para fora, com uma trança na do meio.
    volta = lambda r, base, a, n: [portico(r, base, a)(i / n) for i in range(n + 1)]
    lisa = [(-raio, PISO, -1, 0)] + [(raio * math.cos(a), arco + raio * math.sin(a), math.cos(a), math.sin(a)) for a in (math.pi * (1 - k / 20) for k in range(21))] + [(raio, PISO, 1, 0)]
    d.faixa(lisa, 0, 0.16, 0.35, 1.0, "ouro")
    d.faixa(lisa, 0.16, 1.0, 0.35, 1.15, "madeira")
    d.faixa(lisa, 1.0, 1.2, 0.35, 1.4, "ouro")
    d.tranca(portico(raio + 0.58, PISO + 0.1, arco), 14, 0.24, 1.22, 0.085, 7)

    # Painéis entre as colunas: uma trança larga, da altura da porta.
    for s in (-1, 1):
        meio = s * 9.75
        for x0, x1 in ((-2.15, -1.95), (1.95, 2.15)):
            d.caixa(meio + x0, meio + x1, 0.35, 0.62, 1.3, 13.1, "ouro")
        for z in (1.3, 12.9):
            d.caixa(meio - 2.15, meio + 2.15, 0.35, 0.62, z, z + 0.2, "ouro")
        d.caixa(meio - 1.95, meio + 1.95, 0.35, 0.45, 1.5, 12.9, "tabua")
        d.tranca(reta(meio, 1.8, meio, 12.6), 2, 1.35, 0.62, 0.26, 16, "madeira", 0.13)
        d.tranca(reta(meio, 1.8, meio, 12.6), 4, 0.6, 0.9, 0.12, 10, relevo=0.1)

    # Arco da frente, apoiado nas colunas do meio, e o que sobra até a viga.
    r, a0 = 5.5, 7.9
    meia = [(r * math.cos(a), a0 + r * math.sin(a), math.cos(a), math.sin(a)) for a in (math.pi * (1 - k / 22) for k in range(23))]
    d.faixa(meia, 0, 0.14, 3.3, 5.0, "ouro")
    d.faixa(meia, 0.14, 0.95, 3.4, 4.85, "madeira")
    d.faixa(meia, 0.95, 1.1, 3.4, 5.0, "ouro")
    d.tranca(lambda t: (lambda a: ((r + 0.54) * math.cos(a), a0 + (r + 0.54) * math.sin(a), math.cos(a), math.sin(a)))(math.pi * (1 - t)), 8, 0.24, 4.93, 0.085, 7)
    d.tubo([[P(x + nx, 3.7, z + nz), P(x + nx, 4.5, z + nz), P(x + nx, 4.5, VIGA), P(x + nx, 3.7, VIGA)] for x, z, nx, nz in meia if z + nz < VIGA], "tabua")
    for s in (-1, 1):
        d.disco(s * 5.05, 4.5, 13.3, [(0.62, 0), (0.55, 0.16), (0.22, 0.2), (0.12, 0.42)], ["ouro", "madeira", "ouro"], 14)
        # Lanterna pendurada entre as colunas.
        x = s * 9.75
        d.caixa(x - 0.05, x + 0.05, AVANCO - 0.05, AVANCO + 0.05, 11.2, VIGA, "ferro")
        d.tubo([[P(x + r * a, AVANCO + r * b, z) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for r, z in ((0.62, 11.0), (0.12, 11.6))], "ferro")
        d.caixa(x - 0.38, x + 0.38, AVANCO - 0.38, AVANCO + 0.38, 9.8, 11.0, "brasa")
        d.caixa(x - 0.55, x + 0.55, AVANCO - 0.55, AVANCO + 0.55, 9.55, 9.8, "ferro")
        for a in (-0.45, 0.45):
            for b in (-0.45, 0.45):
                d.caixa(x + a - 0.07, x + a + 0.07, AVANCO + b - 0.07, AVANCO + b + 0.07, 9.8, 11.0, "ferro")

    # Viga com trança e pontas em voluta.
    d.caixa(-14.4, 14.4, 2.9, 5.2, VIGA, VIGA + 1.7, "madeira")
    for z in (VIGA, VIGA + 1.5):
        d.caixa(-14.45, 14.45, 5.1, 5.4, z, z + 0.2, "ouro")
    d.tranca(reta(-14, VIGA + 0.85, 14, VIGA + 0.85), 10, 0.42, 5.32, 0.13, 8, relevo=0.11)

    # Frontão: tábuas em pé, o grande escudo, duas serpentes e uma trança que sobe até o cume.
    base = VIGA + 1.7
    limite = lambda x: max(base, CUME - 0.55 - INCLINACAO * abs(x))
    largura = (CUME - 0.55 - base) / INCLINACAO
    for i in range(-10, 10):
        x0, x1 = i * largura / 10, (i + 1) * largura / 10
        f = 4.45 if i % 2 else 4.3
        contorno = [(x0, base), (x1, base)] + [(x, limite(x)) for x in (x1, x0) if limite(x) > base + 1e-6]
        d.tubo([[P(x, g, z) for x, z in contorno] for g in (3.6, f)], "tabua" if i % 2 else "escura")
    z = 22.2
    d.disco(0, 4.4, z, [(3.9, 0), (3.8, 0.45), (3.35, 0.5), (3.3, 0.3), (1.75, 0.36), (1.7, 0.55), (1.4, 0.58), (1.3, 0.4), (0.8, 0.5), (0.35, 1.0)],
            ["ouro", "ouro", "ouro", "madeira", "ouro", "ouro", "ouro", "escura", "ouro"], 32)
    d.tranca(lambda t: (2.52 * math.cos(2 * math.pi * t), z + 2.52 * math.sin(2 * math.pi * t), math.cos(2 * math.pi * t), math.sin(2 * math.pi * t)), 8, 0.52, 4.86, 0.15, 10, relevo=0.1)
    d.tranca(reta(0, z + 4.3, 0, CUME - 3.2), 2.5, 0.75, 4.62, 0.17, 10, relevo=0.12)
    serpente = [(11.6, 16.8), (9.9, 17.2), (8.6, 18.8), (8.7, 20.6), (7.2, 21.4), (5.9, 20.3), (6.6, 18.6), (7.9, 17.4), (6.6, 16.8), (4.6, 17.2), (3.4, 17.6)]
    for s in (-1, 1):
        n = 40
        linha = []
        for i in range(n + 1):
            t = i / n
            x, w = curva(serpente, t)
            linha.append((P(s * x, 4.66 + 0.14 * math.sin(t * 9), w), 0.2, 0.1 + 0.3 * min(1, t * 1.6)))
        d.ao_longo(linha, "ouro", 6)
        d.ao_longo([(P(s * 3.7, 4.75, 17.5), 0.24, 0.36), (P(s * 3.0, 4.8, 17.85), 0.3, 0.58), (P(s * 2.2, 4.78, 17.9), 0.22, 0.34), (P(s * 1.5, 4.75, 17.75), 0.08, 0.1)], "ouro", 6)
        d.disco(s * 2.9, 5.02, 18.0, [(0.16, 0), (0.08, 0.12)], ["olho"], 6)

    # Telhado, tábuas da beira com trança, volutas no pé e dragões no cume.
    for s in (-1, 1):
        escudos(d, s)
        g = 0.04 * s
        x0, z0 = BEIRAL[0] + 0.5, BEIRAL[1] - 0.5 * INCLINACAO
        beira = reta(s * x0, z0 - 0.35, 0, CUME - 0.35)
        d.faixa([beira(0), beira(1)], -0.8, 0.8, 6.4, 6.8 + g, "madeira")
        for r in (-0.8, 0.62):
            d.faixa([beira(0), beira(1)], r, r + 0.18, 6.4, 6.95 + g, "ouro")
        d.tranca(beira, 10, 0.36, 6.88 + g, 0.12, 7)
        linha, cx, cz = [], x0 + 0.95, z0 + 0.15
        for k in range(15):
            a, r = 3.6 + k * 0.6, 1.45 - k * 0.085
            linha.append((P(s * (cx + r * math.cos(a)), 6.62, cz + r * math.sin(a)), 0.34 - 0.012 * k, 0.42 - 0.02 * k))
        d.ao_longo(linha, "ouro", 6)
        cabeca(d, s)
    d.disco(0, 6.7, CUME - 0.6, [(1.5, 0), (1.42, 0.4), (1.1, 0.44), (1.05, 0.3), (0.5, 0.36), (0.2, 0.7)], ["ouro", "ouro", "ouro", "madeira", "ouro"], 16)
    return d


def pilar():
    """Meia coluna encostada na parede, com entalhes em degrau e uma trança no meio."""
    d = Peca()
    d.caixa(-0.6, 0.6, 0, 1.0, 0, 0.9, "pedra")
    perfil = [(0.9, 0.5, 0.85, "ouro"), (1.2, 0.5, 0.85, "ouro"), (1.21, 0.42, 0.7, "madeira")]
    for i in range(3):
        perfil += [(1.7 + i * 0.75, 0.5, 0.8, "madeira"), (2.2 + i * 0.75, 0.36, 0.62, "madeira")]
    perfil += [(4.2, 0.46, 0.7, "ouro"), (4.5, 0.46, 0.7, "madeira"), (4.51, 0.42, 0.6, "madeira"), (9.3, 0.42, 0.6, "madeira"), (9.31, 0.46, 0.7, "ouro"), (9.6, 0.46, 0.7, "madeira")]
    for i in range(3):
        perfil += [(9.9 + i * 0.75, 0.36, 0.62, "madeira"), (10.4 + i * 0.75, 0.5, 0.8, "madeira")]
    perfil += [(12.2, 0.42, 0.7, "madeira"), (13.0, 0.5, 1.1, "ouro"), (13.5, 0.5, 1.2, "ouro")]
    # Quinas da frente chanfradas.
    d.tubo([[P(-l, 0, z), P(l, 0, z), P(l, f * 0.6, z), P(l * 0.55, f, z), P(-l * 0.55, f, z), P(-l, f * 0.6, z)] for z, l, f, _ in perfil], lambda i, _: perfil[i][3])
    d.tranca(reta(0, 4.7, 0, 9.1), 2, 0.24, 0.66, 0.085, 6)
    return d


def friso():
    d, m = Peca(), MODULO / 2
    d.caixa(-m, m, 0, 0.4, 13.4, 14.75, "madeira")
    for z in (13.4, 14.57):
        d.caixa(-m, m, 0.35, 0.55, z, z + 0.18, "ouro")
    d.tranca(reta(-m, 14.08, m, 14.08), 2, 0.34, 0.46, 0.12, 7)
    return d


def malha(nome, d):
    antiga = bpy.data.meshes.get(nome)
    if antiga:
        bpy.data.meshes.remove(antiga)
    m = bpy.data.meshes.new(nome)
    m.from_pydata(d.pontos, [], d.faces)
    usados = [n for n in CORES if n in set(d.materiais)]
    for n in usados:
        m.materials.append(material(n))
    for face, n in zip(m.polygons, d.materiais):
        face.material_index = usados.index(n)
    m.validate()
    return m


def montar():
    if bpy.context.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    antiga = bpy.data.collections.get(NOME)
    if antiga:
        for o in list(antiga.objects):
            bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.collections.remove(antiga)
    colecao = bpy.data.collections.new(NOME)
    bpy.context.scene.collection.children.link(colecao)

    def objeto(nome, m, pai=None, onde=(0, 0, 0)):
        o = bpy.data.objects.new(nome, m)
        colecao.objects.link(o)
        o.parent, o.location = pai, onde
        return o

    corpo = objeto("Portal", malha("valhalla-portal", portal()))
    fuste = malha("valhalla-coluna", coluna())  # as quatro colunas dividem a mesma malha: o arquivo guarda uma só
    colunas = [objeto(f"Coluna{i}", fuste, corpo, P(x, AVANCO, 0)) for i, x in enumerate(s * c for c in COLUNAS for s in (-1, 1))]
    # Na cena, o pilar e o friso ficam ao lado do portal; o arquivo sai com eles na origem.
    soltos = [objeto("Pilar", malha("valhalla-pilar", pilar())), objeto("Friso", malha("valhalla-friso", friso()))]
    # Faces para fora, e liso só onde a dobra é suave: os entalhes ficam nítidos.
    for o in (corpo, colunas[0], *soltos):
        bpy.ops.object.select_all(action="DESELECT")
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.mesh.normals_make_consistent(inside=False)
        bpy.ops.object.mode_set(mode="OBJECT")
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(38))
    for o in (corpo, *colunas, *soltos):
        o.select_set(True)
    return corpo, colunas, soltos


def saida():
    try:
        pasta = Path(__file__).resolve().parents[1] / "public" / "modelos"
        if pasta.is_dir():
            return pasta / "portal-valhalla.glb"
    except (NameError, IndexError):
        pass
    return Path.home() / "portal-valhalla.glb"


def triangulos(o):
    o.data.calc_loop_triangles()
    return len(o.data.loop_triangles)


corpo, colunas, soltos = montar()
arquivo = saida()
bpy.ops.export_scene.gltf(filepath=str(arquivo), export_format="GLB", use_selection=True, export_yup=True, export_texcoords=False)
for i, o in enumerate(soltos):
    o.location.x = 20 + 6 * i
print(f"Portal exportado: {arquivo} ({arquivo.stat().st_size // 1024} kB; portal {triangulos(corpo) + sum(map(triangulos, colunas))} triângulos, "
      f"pilar {triangulos(soltos[0])}, friso {triangulos(soltos[1])})")
