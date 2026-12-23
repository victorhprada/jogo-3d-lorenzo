"""Pedestres da cidade: casaco, vestido e mochila, cada um em três níveis de detalhe.

No Blender: aba Scripting > Open > este arquivo > Run Script. As pessoas aparecem lado a lado na coleção "Pedestres"
e são exportadas para public/modelos/pedestres.glb do projeto (ou para a sua pasta pessoal, se o script estiver fora dele).
Pelo terminal: blender --background --python blender/pedestres.py

Medidas em metros, com os pés em Z = 0. A pessoa olha para +Y.
Mude os números de AJUSTES e rode de novo: só a coleção "Pedestres" é refeita, o resto da cena fica como está.

As cores daqui servem só para ver no Blender: no jogo cada pessoa recebe as suas. O que vai para o jogo é o atributo
_BODY de cada canto: número da parte, quanto balança ao andar e altura da junta em que gira. Quem lê é
createPeopleMaterial, em src/city/materials.ts, que também dobra joelhos (Z = 0,5) e cotovelos (Z = 1,16).
"""
import math
from pathlib import Path

import bpy

# --- AJUSTES ---------------------------------------------------------------------------------------------------------
PASSO, BRACO = 0.48, 0.4            # balanço das pernas e dos braços, em radianos
QUADRIL, OMBRO = 0.9, 1.42          # altura das juntas
# Lados de cada peça nos três níveis: bem perto, perto e longe.
LADOS = {"tronco": (16, 8, 5), "perna": (8, 5, 3), "braco": (8, 5, 3), "cabeca": (14, 7, 4)}
# parte: número no jogo, cor no Blender (sRGB)
PARTES = {
    "roupa": (0, 0x5A6E86), "calca": (1, 0x2A3346), "pele": (2, 0xC68F6E), "cabelo": (3, 0x2A1B12), "sapato": (4, 0x1C1A19),
    "bolsa": (5, 0x8A4B32), "claro": (6, 0xD8D3C8), "olho": (7, 0x15100D), "labio": (8, 0xA35F52), "detalhe": (9, 0x35414F),
}
# Anéis: altura, avanço do centro, meia largura, frente, costas. Entre um e outro a superfície é reta.
CABECA = [
    (1.522, 0.012, 0.028, 0.040, 0.040), (1.536, 0.012, 0.042, 0.074, 0.050), (1.562, 0.010, 0.056, 0.083, 0.066), (1.595, 0.006, 0.066, 0.086, 0.082),
    (1.630, 0.002, 0.073, 0.088, 0.094), (1.655, 0.000, 0.075, 0.086, 0.100), (1.680, 0.000, 0.077, 0.094, 0.103), (1.715, -0.002, 0.076, 0.090, 0.102),
    (1.748, -0.004, 0.064, 0.074, 0.088), (1.772, -0.006, 0.040, 0.046, 0.056), (1.783, -0.008, 0.012, 0.014, 0.018),
]
PERNA = [(0.955, 0, 0.040, 0.045, 0.050), (0.90, 0, 0.082, 0.088, 0.100), (0.78, 0, 0.082, 0.086, 0.094), (0.64, 0, 0.069, 0.076, 0.074),
         (0.55, 0, 0.060, 0.066, 0.062), (0.50, 0, 0.057, 0.064, 0.058), (0.45, 0, 0.056, 0.060, 0.060), (0.33, 0, 0.055, 0.054, 0.066),
         (0.17, 0, 0.049, 0.050, 0.054), (0.075, 0, 0.052, 0.060, 0.056)]
PERNA_NUA = [(0.90, 0, 0.074, 0.078, 0.086), (0.70, 0, 0.066, 0.072, 0.070), (0.55, 0, 0.050, 0.054, 0.052), (0.50, 0, 0.046, 0.053, 0.046),
             (0.45, 0, 0.044, 0.046, 0.050), (0.35, 0, 0.047, 0.040, 0.062), (0.20, 0, 0.034, 0.034, 0.042), (0.09, 0, 0.030, 0.034, 0.036), (0.05, 0, 0.032, 0.04, 0.038)]
# Braço: também o afastamento do corpo, no fim.
BRACO_ANEIS = [(1.456, -0.006, 0.020, 0.024, 0.026, 0.150), (1.440, -0.005, 0.040, 0.046, 0.048, 0.163), (1.40, -0.003, 0.051, 0.057, 0.058, 0.180), (1.32, 0, 0.050, 0.056, 0.055, 0.199),
               (1.21, 0, 0.044, 0.048, 0.046, 0.214), (1.16, 0, 0.041, 0.044, 0.043, 0.219), (1.11, 0, 0.040, 0.044, 0.042, 0.223), (1.00, 0.004, 0.035, 0.038, 0.037, 0.230), (0.905, 0.008, 0.030, 0.033, 0.032, 0.234)]
TRONCO = {
    "casaco": [(0.60, -0.004, 0.196, 0.150, 0.158), (0.76, -0.002, 0.186, 0.146, 0.152), (0.90, 0, 0.177, 0.130, 0.138), (1.04, 0, 0.160, 0.110, 0.108), (1.17, 0, 0.170, 0.120, 0.112),
               (1.29, 0, 0.186, 0.126, 0.124), (1.38, -0.004, 0.188, 0.114, 0.120), (1.435, -0.010, 0.166, 0.088, 0.100), (1.468, -0.014, 0.112, 0.066, 0.074), (1.495, -0.014, 0.066, 0.058, 0.060)],
    "vestido": [(0.585, 0, 0.222, 0.190, 0.196), (0.72, 0, 0.200, 0.164, 0.172), (0.86, 0, 0.174, 0.128, 0.142), (0.96, 0, 0.150, 0.106, 0.112), (1.055, 0, 0.122, 0.090, 0.084),
                (1.10, 0, 0.123, 0.092, 0.084), (1.21, 0.004, 0.146, 0.116, 0.092), (1.28, 0.006, 0.156, 0.126, 0.098), (1.37, -0.002, 0.166, 0.100, 0.102), (1.43, -0.010, 0.150, 0.076, 0.088), (1.455, -0.012, 0.112, 0.064, 0.070)],
    "mochila": [(0.85, 0, 0.170, 0.120, 0.130), (0.885, 0, 0.176, 0.126, 0.136), (0.93, 0, 0.176, 0.128, 0.132), (1.04, 0, 0.165, 0.120, 0.110), (1.17, 0, 0.172, 0.124, 0.112), (1.29, 0, 0.184, 0.126, 0.122),
                (1.38, -0.004, 0.186, 0.114, 0.118), (1.435, -0.010, 0.164, 0.088, 0.100), (1.468, -0.014, 0.110, 0.068, 0.076), (1.495, -0.014, 0.070, 0.060, 0.064)],
}
# Anéis de cada tronco que ficam nos níveis perto e longe.
MENOS = {"casaco": ((0, 2, 3, 5, 7, 9), (0, 3, 6, 9)), "vestido": ((0, 2, 4, 7, 9, 10), (0, 4, 8, 10)), "mochila": ((0, 2, 5, 7, 9), (0, 3, 6, 9))}
# ---------------------------------------------------------------------------------------------------------------------

NOME = "Pedestres"
limitar = lambda v, a=0.0, b=1.0: max(a, min(b, v))


def suave(a, b, v):
    t = limitar((v - a) / (b - a))
    return t * t * (3 - 2 * t)


def interpolar(aneis, z):
    """Medidas da superfície na altura z."""
    aneis = sorted(aneis)
    for a, b in zip(aneis, aneis[1:]):
        if z <= b[0]:
            t = limitar((z - a[0]) / (b[0] - a[0]))
            return [p + (q - p) * t for p, q in zip(a, b)]
    return list(aneis[-1])


def contorno(anel, a, folga=0.0, forma=2.3):
    """Ponto do anel no ângulo a (0 = frente, positivo para +X), um oval um pouco quadrado."""
    _, y, largura, frente, costas = anel[:5]
    s, c = math.sin(a), math.cos(a)
    r = (abs(s) ** forma + abs(c) ** forma) ** (-1 / forma)
    return ((largura + folga) * s * r + (anel[5] if len(anel) > 5 else 0), y + ((frente if c > 0 else costas) + folga) * c * r, anel[0])


def na_frente(aneis, x, z, folga, costas=False, forma=2.3):
    """Ponto da superfície visto de frente (ou de trás) em x, z."""
    _, y, largura, f, b = interpolar(aneis, z)[:5]
    fundo = (1 - min(1, abs(x) / largura) ** forma) ** (1 / forma)
    return (x, y - b * fundo - folga, z) if costas else (x, y + f * fundo + folga, z)


class Pessoa:
    """Junta todas as peças numa malha só, com a parte por face e o balanço por ponto."""

    def __init__(self, nivel):
        self.nivel, self.pontos, self.balanco, self.faces, self.partes = nivel, [], [], [], []

    def juntar(self, pontos, faces, parte, balanco=(0, 0)):
        base = len(self.pontos)
        self.pontos += pontos
        self.balanco += [balanco(p) if callable(balanco) else balanco for p in pontos]
        self.faces += [tuple(base + i for i in f) for f in faces]
        self.partes += [parte(i) for i in range(len(faces))] if callable(parte) else [parte] * len(faces)

    def tubo(self, aneis, parte, balanco=(0, 0), inicio=True, fim=True):
        """Liga cada anel de pontos ao seguinte, com as faces para fora qualquer que seja o sentido. parte: nome, ou função do número do anel."""
        n, m = len(aneis[0]), len(aneis)
        faces = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(m - 1) for j in range(n)]
        nomes = [parte(i) if callable(parte) else parte for i in range(m - 1) for _ in range(n)]
        for fechar, i in ((inicio, 0), (fim, m - 1)):
            if fechar:
                faces.append(tuple(range(n))[::-1 if i == 0 else 1] if i == 0 else tuple(range(i * n, i * n + n)))
                nomes.append(nomes[0] if i == 0 else nomes[-1])
        pontos = [tuple(p) for anel in aneis for p in anel]
        # Volume com sinal: negativo quer dizer virado para dentro.
        volume, c = 0.0, [sum(p[k] for p in pontos) / len(pontos) for k in range(3)]
        for f in faces:
            q = [[pontos[i][k] - c[k] for k in range(3)] for i in f]
            for u, v in zip(q[1:], q[2:]):
                a = q[0]
                volume += a[0] * (u[1] * v[2] - u[2] * v[1]) + a[1] * (u[2] * v[0] - u[0] * v[2]) + a[2] * (u[0] * v[1] - u[1] * v[0])
        self.juntar(pontos, [f[::-1] for f in faces] if volume < 0 else faces, lambda i: nomes[i], balanco)

    def corpo(self, aneis, lados, parte, balanco=(0, 0), folga=0.0, x=0.0, inicio=True, fim=True):
        volta = [2 * math.pi * k / lados for k in range(lados)]
        self.tubo([[(p[0] + x, p[1], p[2]) for p in (contorno(anel, a, folga) for a in volta)] for anel in aneis], parte, balanco, inicio, fim)

    def pano(self, linhas, parte, costas=False, balanco=(0, 0)):
        """Folha de linhas de cima para baixo, cada uma da esquerda (-X) para a direita, vista de frente ou de trás."""
        n, m = len(linhas[0]), len(linhas)
        faces = [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(m - 1) for j in range(n - 1)]
        # De frente quem olha está em +Y, com +X à esquerda.
        self.juntar([p for linha in linhas for p in linha], [f[::-1] for f in faces] if costas else faces, parte, balanco)

    def caixa(self, x, y, z, l, p, a, parte, balanco=(0, 0), topo=1.0, canto=0.0):
        """Bloco com a base em z; topo encolhe a parte de cima e canto arredonda visto de cima."""
        def anel(h, k):
            if canto:
                return [(x + s * (l / 2 - (canto if i else 0)) * k, y + t * (p / 2 - (0 if i else canto)) * k, h)
                        for s, t, ordem in ((1, 1, (0, 1)), (-1, 1, (1, 0)), (-1, -1, (0, 1)), (1, -1, (1, 0))) for i in ordem]
            return [(x + s * l / 2 * k, y + t * p / 2 * k, h) for s, t in ((1, 1), (-1, 1), (-1, -1), (1, -1))]
        alturas = [(z, topo), (z + a * 0.12, 1), (z + a * 0.8, 1), (z + a, topo)] if canto else [(z, 1), (z + a, topo)]
        self.tubo([anel(h, k) for h, k in alturas], parte, balanco)


def escolher(aneis, *niveis):
    """Anéis usados em cada nível; o primeiro usa todos."""
    return lambda nivel: aneis if nivel == 0 else [aneis[i] for i in niveis[nivel - 1]]


def pernas(d, nuas=False, coberta=False):
    """coberta: coxa mais fina, para não atravessar a roupa por cima ao correr."""
    n = d.nivel
    aneis = (escolher(PERNA_NUA, (0, 3, 5, 8), (0, 3, 8)) if nuas else escolher(PERNA, (1, 3, 5, 9), (1, 5, 9)))(n)
    if coberta:
        aneis = [(z, y, *(v * (1 - 0.3 * suave(0.6, 0.72, z)) for v in medidas)) for z, y, *medidas in aneis]
    for s in (-1, 1):
        gira = (s * PASSO * (0.85 if nuas else 1), QUADRIL)
        d.corpo(aneis, LADOS["perna"][n], "pele" if nuas else "calca", gira, x=s * (0.082 if nuas else 0.09), inicio=n == 0 and not nuas, fim=False)


def pes(d, parte, baixo=False):
    """Sapatos: perfis ao longo do pé (avanço, meia largura, altura do peito do pé), sobre uma sola."""
    n = d.nivel
    if n == 2:
        return
    perfis = [(-0.082, 0.024, 0.060), (-0.066, 0.036, 0.085), (0.0, 0.038, 0.098), (0.055, 0.044, 0.070), (0.115, 0.047, 0.050), (0.158, 0.036, 0.040), (0.178, 0.016, 0.028)]
    if baixo:
        perfis = [(y * 0.92, l * 0.86, h * (0.62 if y > -0.02 else 0.8)) for y, l, h in perfis]
    if n == 1:
        perfis = [perfis[i] for i in (0, 2, 4, 6)]
    for s in (-1, 1):
        x, gira = s * (0.082 if baixo else 0.09), (s * PASSO * (0.85 if baixo else 1), QUADRIL)
        if n == 0:
            d.tubo([[(x + l * 1.06 * u, y * 1.02, h) for u, h in ((-1, 0), (1, 0), (1, 0.018), (-1, 0.018))] for y, l, _ in perfis], "sapato" if parte != "sapato" else "detalhe", gira)
            d.tubo([[(x + l * u, y, 0.016 + (h - 0.016) * v) for u, v in ((-1, 0), (-0.98, 0.5), (-0.55, 1), (0.55, 1), (0.98, 0.5), (1, 0))] for y, l, h in perfis], parte, gira)
        else:
            d.tubo([[(x + l * u, y, h * v) for u, v in ((-1, 0), (-0.6, 1), (0.6, 1), (1, 0))] for y, l, h in perfis], parte, gira)


def bracos(d, curta=False, fina=1.0, punho=None):
    n, lados = d.nivel, LADOS["braco"][d.nivel]
    aneis = [(z, y, l * fina, f * fina, c * fina, x - (1 - fina) * 0.12) for z, y, l, f, c, x in BRACO_ANEIS]
    if curta:
        # O braço sai da manga: a pele começa dentro dela, mais fina.
        manga = [*aneis[:4], (1.245, 0, 0.055 * fina, 0.060 * fina, 0.058 * fina, 0.210 - (1 - fina) * 0.12)]
        pele = [(z, y, l * 0.86, f * 0.86, c * 0.86, x) for z, y, l, f, c, x in (aneis[3], *aneis[4:])]
    for s in (-1, 1):
        gira = (-s * BRACO, OMBRO)
        lado = lambda lista: [(*a[:5], s * a[5]) for a in lista]
        if curta:
            d.corpo(lado(escolher(manga, (1, 2, 4), (1, 4))(n)), lados, "roupa", gira, inicio=n < 2)
            d.corpo(lado(escolher(pele, (0, 2, 5), (0, 5))(n)), lados, "pele", gira, inicio=False)
        else:
            d.corpo(lado(escolher(aneis, (1, 2, 5, 8), (1, 5, 8))(n)), lados, "roupa", gira, inicio=n < 2)
            if n == 0 and punho:
                z, y, l, f, c, x = aneis[-1]
                d.corpo(lado([(0.945, y, l + 0.006, f + 0.006, c + 0.006, x - 0.002), (0.90, y, l + 0.005, f + 0.005, c + 0.005, x)]), lados, punho, gira)
        x = aneis[-1][5]
        if n == 2:
            continue
        # Mão: palma virada para a coxa, dedos um pouco fechados e polegar para a frente.
        mao = lambda aneis, lados: d.corpo([(z, y, l, p, p, s * (x + dx)) for z, y, l, p, dx in aneis], lados, "pele", gira)
        if n == 1:
            mao([(0.915, 0.008, 0.018, 0.022, 0), (0.83, 0.014, 0.018, 0.040, 0.002), (0.735, 0.026, 0.008, 0.022, -0.016)], 4)
            continue
        mao([(0.925, 0.008, 0.020, 0.024, 0), (0.885, 0.009, 0.017, 0.026, 0.001), (0.855, 0.012, 0.017, 0.036, 0.002), (0.812, 0.014, 0.014, 0.040, 0.002)], 8)
        for k, comprido in enumerate((0.066, 0.078, 0.074, 0.058)):
            y = 0.044 - k * 0.0195
            mao([(0.822, y, 0.0095, 0.0098, 0.002), (0.815 - comprido * 0.55, y + 0.003, 0.0085, 0.0090, -0.003), (0.815 - comprido, y + 0.007, 0.0060, 0.0065, -0.017)], 4)
        mao([(0.880, 0.030, 0.0100, 0.0120, -0.004), (0.842, 0.055, 0.0095, 0.0110, -0.010), (0.805, 0.064, 0.0060, 0.0070, -0.015)], 4)


def cabeca(d, cabelo):
    n, lados = d.nivel, LADOS["cabeca"][d.nivel]
    aneis = escolher(CABECA, (0, 2, 4, 6, 8, 10), (0, 3, 9))(n)
    if n < 2:
        d.corpo([(1.575, -0.012, 0.050, 0.040, 0.052), (1.50, -0.014, 0.052, 0.048, 0.054), (1.43, -0.012, 0.064, 0.058, 0.066)][:: 1 if n == 0 else 2], (10, 5)[n], "pele", inicio=False, fim=False)
    d.corpo(aneis, lados, "pele", inicio=n < 2, fim=False)
    if n < 2:
        # Nariz.
        ponta = na_frente(CABECA, 0, 1.612, 0)[1]
        alto = na_frente(CABECA, 0, 1.660, -0.004)[1]
        d.tubo([[(-0.007, alto, 1.664), (0, alto + 0.008, 1.664), (0.007, alto, 1.664)], [(-0.012, ponta - 0.004, 1.628), (0, ponta + 0.017, 1.628), (0.012, ponta - 0.004, 1.628)],
                [(-0.016, ponta - 0.004, 1.613), (0, ponta + 0.022, 1.614), (0.016, ponta - 0.004, 1.613)], [(-0.010, ponta - 0.004, 1.603), (0, ponta + 0.008, 1.603), (0.010, ponta - 0.004, 1.603)]][:: 1 if n == 0 else 2], "pele", inicio=False)
    rosto = lambda x, z, folga: na_frente(CABECA, x, z, folga)
    for s in (-1, 1):
        if n == 2:
            break
        def tira(pontos, parte, folga):
            """Pontos (x, embaixo, em cima) do meio do rosto para fora."""
            linha = [(s * x, a, b) for x, a, b in pontos]
            linha = linha if s > 0 else linha[::-1]
            d.pano([[rosto(x, b, folga) for x, _, b in linha], [rosto(x, a, folga) for x, a, _ in linha]], parte)
        if n == 1:
            tira(((0.020, 1.646, 1.660), (0.044, 1.647, 1.659)), "olho", 0.006)
            continue
        tira(((0.0165, 1.6505, 1.6515), (0.024, 1.6460, 1.6585), (0.036, 1.6455, 1.6595), (0.0465, 1.6515, 1.6535)), "claro", 0.0030)
        tira(((0.0245, 1.6470, 1.6585), (0.0355, 1.6465, 1.6590)), "olho", 0.0042)
        tira(((0.0155, 1.6525, 1.6550), (0.024, 1.6585, 1.6615), (0.036, 1.6595, 1.6625), (0.0490, 1.6530, 1.6555)), "olho", 0.0048)
        tira(((0.0140, 1.6700, 1.6770), (0.030, 1.6745, 1.6815), (0.0510, 1.6700, 1.6735)), "cabelo", 0.0040)
        tira(((0.0, 1.5740, 1.5800), (0.010, 1.5735, 1.5820), (0.0240, 1.5785, 1.5800)), "labio", 0.0035)
        # Orelha.
        d.tubo([[(s * (0.071 + e), -0.012 + r * 1.1 * math.cos(a) - 0.25 * r * math.sin(a), 1.640 + r * 1.75 * math.sin(a)) for a in (k * math.pi / 3 for k in range(6))]
                for e, r in ((0, 0.013), (0.011, 0.0185), (0.014, 0.012))], "pele", inicio=False)

    # Cabelo: casca presa no crânio, com a linha de baixo diferente na frente, dos lados e atrás.
    frente, lado, nuca, volume = cabelo
    altos = (0, 0.08, 0.4, 0.68, 0.88, 1) if n == 0 else (0, 0.3, 0.75, 1) if n == 1 else (0, 0.5, 1)
    cascas = []
    for t in altos:
        anel = []
        for k in range(lados):
            a = 2 * math.pi * k / lados
            g = abs((a + math.pi) % (2 * math.pi) - math.pi) / math.pi  # 0 na frente, 1 atrás
            baixo = frente + (lado - frente) * suave(0.22, 0.42, g) + (nuca - lado) * suave(0.52, 0.72, g)
            z = baixo + (1.781 - baixo) * t
            medida = interpolar(CABECA, max(z, 1.60))
            medida[0] = z
            fio = 0.004 * math.sin(a * 5 + t * 4) if n == 0 and 0 < t < 1 else 0
            folga = 0.001 if t == 0 else volume * (1 + 0.35 * suave(0.6, 1, g)) * (1 - 0.8 * t**5) + fio
            x, y, _ = contorno(medida, a, folga)
            anel.append((x, y, z + (volume * 0.9 * suave(0.5, 1, t))))
        cascas.append(anel)
    d.tubo(cascas, "cabelo", inicio=False)


def frente(d, tronco, linhas, parte, folga=0.004, **opcoes):
    """Pano colado na frente do tronco: linhas (altura, x da esquerda à direita)."""
    d.pano([[na_frente(tronco, x, z, folga) for x in xs] for z, *xs in linhas], parte, **opcoes)


def barra(p):
    """Saia e abas do casaco: cada lado acompanha a perna dele, mais perto da barra."""
    return (limitar(p[0] / 0.07, -1, 1) * PASSO * 0.88 * suave(0.94, 0.74, p[2]), QUADRIL)


def tronco(d, nome, parte="roupa", inicio=True):
    n = d.nivel
    aneis = escolher(TRONCO[nome], *MENOS[nome])(n)
    d.corpo(aneis, LADOS["tronco"][n], parte, barra if nome != "mochila" else (0, 0), inicio=inicio, fim=n < 2)


def casaco(d):
    n, t = d.nivel, TRONCO["casaco"]
    pernas(d, coberta=True)
    pes(d, "sapato")
    tronco(d, "casaco")
    bracos(d, punho="detalhe")
    cabeca(d, (1.722, 1.668, 1.578, 0.013))
    if n == 2:
        return
    # Camisa em V, lapelas por cima e a abertura até a barra.
    alto = 1.482
    if n == 1:
        frente(d, t, [(alto, -0.052, 0.052), (1.40, -0.045, 0.045), (1.20, -0.004, 0.004)], "claro", 0.014)
        return
    frente(d, t, [(alto, -0.050, 0, 0.050), (1.435, -0.058, 0, 0.058), (1.38, -0.046, 0, 0.046), (1.29, -0.024, 0, 0.024), (1.20, -0.003, 0, 0.003)], "claro", 0.004)
    for s in (-1, 1):
        lapela = [(alto, 0.046, 0.066), (1.435, 0.054, 0.098), (1.385, 0.044, 0.104), (1.365, 0.040, 0.080), (1.29, 0.021, 0.060), (1.19, 0.000, 0.014)]
        frente(d, t, [(z, *((a, b) if s > 0 else (-b, -a))) for z, a, b in lapela], "detalhe", 0.009)
        frente(d, t, [(0.93, *sorted((s * 0.075, s * 0.145))), (0.905, *sorted((s * 0.075, s * 0.145)))], "detalhe", 0.006, balanco=barra)
    frente(d, t, [(z, -0.004, 0.004) for z in (1.19, 1.04, 0.90, 0.76, 0.60)], "detalhe", 0.004, balanco=barra)
    for z in (1.12, 1.01, 0.90):
        frente(d, t, [(z + 0.009, 0.014, 0.032), (z - 0.009, 0.014, 0.032)], "olho", 0.006)
    # Gola levantada, aberta na frente.
    volta = [math.pi + math.radians(g) for g in range(-125, 126, 25)]
    gola = lambda z, r: [(r * 1.08 * math.sin(a), -0.012 + r * math.cos(a), z - 0.012 * (1 + math.cos(a))) for a in volta]
    d.tubo([[p, q, r, s] for p, q, r, s in zip(gola(1.470, 0.076), gola(1.528, 0.070), gola(1.526, 0.062), gola(1.470, 0.060))], "detalhe")


def vestido(d):
    n, t = d.nivel, TRONCO["vestido"]
    pernas(d, nuas=True, coberta=True)
    pes(d, "sapato", baixo=True)
    tronco(d, "vestido")
    bracos(d, curta=True, fina=0.84)
    cabeca(d, (1.724, 1.60, 1.60, 0.015))
    # Cabelo comprido: da nuca até as costas, mais fino embaixo.
    fio = [(1.70, -0.040, 0.084, 0.030, 0.078), (1.62, -0.046, 0.090, 0.026, 0.072), (1.53, -0.056, 0.092, 0.024, 0.062), (1.44, -0.072, 0.084, 0.022, 0.052), (1.36, -0.088, 0.058, 0.018, 0.034), (1.325, -0.094, 0.026, 0.010, 0.016)]
    d.corpo(escolher(fio, (0, 2, 4), (0, 4))(n), (12, 6, 3)[n], "cabelo", inicio=False)
    if n == 2:
        return
    cinto = [interpolar(t, z) for z in (1.098, 1.052)]
    d.corpo(cinto, LADOS["tronco"][n], "detalhe", folga=0.006, inicio=False, fim=False)
    frente(d, t, [(1.462, -0.060, 0, 0.060), (1.43, -0.058, 0, 0.058), (1.395, -0.030, 0, 0.030)] if n == 0 else [(1.460, -0.055, 0.055), (1.40, -0.02, 0.02)], "pele", 0.005)
    # Bolsa a tiracolo, do lado esquerdo, com a alça cruzada.
    alca = [(-0.092, 1.448), (-0.060, 1.39), (0.0, 1.28), (0.050, 1.19), (0.092, 1.105), (0.118, 1.045), (0.150, 0.955)]
    alca = alca if n == 0 else [alca[0], alca[2], alca[4], alca[6]]
    for costas in (False, True):
        lado = [[na_frente(t, x + u, z + abs(u) * 0.3 * (1 if u > 0 else -1), 0.012 if n == 0 else 0.018, costas) for u in (-0.011, 0.011)] for x, z in alca]
        d.pano(lado, "bolsa", costas)
    d.caixa(0.200, 0.01, 0.79, 0.06, 0.20, 0.17, "bolsa", canto=0.02 if n == 0 else 0, topo=0.9)
    if n == 0:
        d.caixa(0.232, 0.01, 0.865, 0.012, 0.19, 0.088, "detalhe")


def mochila(d):
    n, t = d.nivel, TRONCO["mochila"]
    pernas(d)
    pes(d, "claro")
    if n < 2:
        d.corpo(escolher([(0.955, 0, 0.155, 0.090, 0.110), (0.87, 0, 0.160, 0.088, 0.112), (0.80, 0, 0.120, 0.066, 0.084), (0.775, 0, 0.06, 0.04, 0.05)], (1, 3))(n), LADOS["tronco"][n], "calca", inicio=False)
    tronco(d, "mochila", lambda i: "detalhe" if n == 0 and i == 0 else "roupa")
    bracos(d, punho="detalhe")
    cabeca(d, (1.708, 1.655, 1.590, 0.019))
    # Mochila nas costas.
    if n == 2:
        d.caixa(0, -0.185, 1.03, 0.25, 0.14, 0.38, "bolsa", topo=0.8)
        return
    d.caixa(0, -0.186, 1.00, 0.29, 0.15, 0.43, "bolsa", canto=0.045 if n == 0 else 0, topo=0.82)
    if n == 0:
        d.caixa(0, -0.268, 1.03, 0.21, 0.05, 0.19, "bolsa", canto=0.02, topo=0.86)
        d.caixa(0, -0.262, 1.262, 0.20, 0.012, 0.012, "olho")
        d.caixa(0, -0.294, 1.175, 0.15, 0.010, 0.010, "olho")
    # Alças: do ombro até embaixo do braço.
    linha = [(1.462, 0.098), (1.42, 0.112), (1.34, 0.118), (1.24, 0.122), (1.14, 0.140), (1.07, 0.158)]
    linha = linha if n == 0 else [linha[i] for i in (0, 2, 5)]
    for s in (-1, 1):
        frente(d, t, [(z, *sorted((s * (x - 0.019), s * min(x + 0.019, 0.163)))) for z, x in linha], "bolsa", 0.010 if n == 0 else 0.022)
        d.pano([[(s * x if s > 0 else s * (0.196 - x), y, z) for x in (0.079, 0.117)] for y, z in ((-0.12, 1.440), (-0.05, 1.480), (0.03, 1.480), (0.075, 1.455))][:: 1 if n == 0 else 3], "bolsa", True)
    if n == 1:
        return
    # Capuz caído na nuca, cordões e bolso canguru.
    volta = [math.pi + math.radians(g) for g in range(-125, 126, 25)]
    d.tubo([[((0.070 + r * math.cos(b)) * 1.18 * math.sin(a), -0.016 + (0.070 + r * math.cos(b)) * math.cos(a), 1.492 - 0.010 * math.cos(a) + r * math.sin(b)) for b in (k * math.pi / 2.5 for k in range(5))]
            for a in volta for r in (0.013 + 0.018 * suave(0.7, -1, math.cos(a)),)], "roupa")
    for s in (-1, 1):
        frente(d, t, [(z, s * 0.034 - 0.0035, s * 0.034 + 0.0035) for z in (1.47, 1.42, 1.36, 1.32)], "claro", 0.007)
    frente(d, t, [(1.075, -0.066, -0.033, 0, 0.033, 0.066), (1.04, -0.074, -0.037, 0, 0.037, 0.074), (0.985, -0.108, -0.054, 0, 0.054, 0.108), (0.94, -0.108, -0.054, 0, 0.054, 0.108)], "detalhe", 0.007)


def material(nome):
    m = bpy.data.materials.get(f"pedestre-{nome}") or bpy.data.materials.new(f"pedestre-{nome}")
    m.use_nodes = True
    p = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    canais = [((PARTES[nome][1] >> s) & 255) / 255 for s in (16, 8, 0)]
    cor = (*(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in canais), 1)
    p.inputs["Base Color"].default_value = cor
    p.inputs["Roughness"].default_value = 0.85
    m.diffuse_color = cor
    return m


def montar(modelos):
    antiga = bpy.data.collections.get(NOME)
    if antiga:
        for o in list(antiga.objects):
            bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.collections.remove(antiga)
    colecao = bpy.data.collections.new(NOME)
    bpy.context.scene.collection.children.link(colecao)
    if bpy.context.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    bpy.ops.object.select_all(action="DESELECT")
    objetos, nomes = [], list(PARTES)
    for i, modelo in enumerate(modelos):
        for nivel in range(3):
            d = Pessoa(nivel)
            modelo(d)
            nome = f"{modelo.__name__}-{nivel}"
            malha = bpy.data.meshes.new(nome)
            malha.from_pydata(d.pontos, [], d.faces)
            for parte in nomes:
                malha.materials.append(material(parte))
            for face, parte in zip(malha.polygons, d.partes):
                face.material_index = nomes.index(parte)
            corpo = malha.attributes.new("_BODY", "FLOAT_VECTOR", "CORNER")
            for face, parte in zip(malha.polygons, d.partes):
                for canto in face.loop_indices:
                    corpo.data[canto].vector = (PARTES[parte][0], *d.balanco[malha.loops[canto].vertex_index])
            objeto = bpy.data.objects.new(nome, malha)
            objeto.location = (i * 0.9, -nivel * 1.2, 0)
            colecao.objects.link(objeto)
            objeto.select_set(True)
            bpy.context.view_layer.objects.active = objeto
            objetos.append(objeto)
    # Liso onde a dobra é suave; barras, golas e solas ficam nítidas.
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(62))
    return objetos


def saida():
    try:
        pasta = Path(__file__).resolve().parents[1] / "public" / "modelos"
        if pasta.is_dir():
            return pasta / "pedestres.glb"
    except (NameError, IndexError):
        pass
    return Path.home() / "pedestres.glb"


objetos = montar((casaco, vestido, mochila))
arquivo = saida()
bpy.ops.export_scene.gltf(filepath=str(arquivo), export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_texcoords=False, export_attributes=True)
for objeto in objetos:
    objeto.data.calc_loop_triangles()
    print(f"{objeto.name}: {len(objeto.data.loop_triangles)} triângulos")
print(f"Pedestres exportados: {arquivo} ({arquivo.stat().st_size // 1024} kB)")
