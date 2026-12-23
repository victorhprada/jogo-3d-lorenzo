"""Corpo articulado de um vilão: as peças de pecas.py mais membros, panos e espinhos, separadas por junta.

Eixos do jogo: x para o lado (o braço esquerdo fica em +x), y para cima a partir dos pés e o rosto em +z. O vilão tem uns
2 metros aqui; o jogo desenha cada um maior (`size` em src/missions/villains.ts). Cada parte vira um objeto com a origem na
junta, e o jogo gira os objetos para animar: não mude os nomes das partes. Este arquivo não faz nada sozinho.
"""
import math

import bmesh
from mathutils import Matrix, Vector
from mathutils.geometry import normal

from pecas import Nave, giro


class Boneco(Nave):
    def __init__(self, nome, cores, desgaste=1.6):
        super().__init__(nome, cores, desgaste)
        self.juntas, self.donos, self.atual = {}, [], None

    def parte(self, nome, *junta):
        """Daqui em diante, as peças entram nesta parte. A junta só é dada na primeira vez."""
        if junta:
            self.juntas[nome] = junta
        assert nome in self.juntas, nome
        self.atual = nome

    def _guardar(self, *args):
        super()._guardar(*args)
        self.donos += [self.atual] * (len(self.faces) - len(self.donos))

    # --- Formas ------------------------------------------------------------------------------------------------------
    def corpo(self, secoes, cor, lados=14, quadrado=2.0, matriz=None, chanfro=0.0):
        """Volume de baixo para cima: (y, x, z, meia largura, meia profundidade). quadrado: 2 é oval, 4 é quase uma caixa."""
        bm, aneis = bmesh.new(), []
        for y, x, z, l, p in secoes:
            anel = []
            for k in range(lados):
                a = (k + 0.5) * 2 * math.pi / lados
                c, s = math.cos(a), math.sin(a)
                anel.append(bm.verts.new((x + l * math.copysign(abs(c) ** (2 / quadrado), c), y, z + p * math.copysign(abs(s) ** (2 / quadrado), s))))
            aneis.append(anel)
        cores = cor if isinstance(cor, list) else [cor] * (len(secoes) - 1)
        bm.faces.new(aneis[0])
        bm.faces.new(aneis[-1][::-1])
        nomes = [cores[0], cores[-1]]
        for a, b, c in zip(aneis, aneis[1:], cores):
            for i in range(lados):
                bm.faces.new((a[i], b[i], b[(i + 1) % lados], a[(i + 1) % lados]))
                nomes.append(c)
        self._guardar(bm, nomes, chanfro, [], matriz)

    def membro(self, p, q, secoes, cor, lados=12, quadrado=2.0, chanfro=0.0):
        """O mesmo que corpo, mas do ponto p ao ponto q: (0 a 1, meia largura, meia profundidade[, desvio para a frente])."""
        self.corpo([(t * (Vector(q) - Vector(p)).length, 0, d[0] if d else 0, l, f) for t, l, f, *d in secoes], cor, lados, quadrado, entre(p, q), chanfro)

    def espinho(self, pontos, raio, cor, lados=6, ponta=0.0):
        """Chifre ou garra que passa pelos pontos e afina até a ponta."""
        pontos = [Vector(p) for p in pontos]
        bm, aneis, n = bmesh.new(), [], len(pontos)
        for i, p in enumerate(pontos):
            m, r = entre((0, 0, 0), pontos[min(i + 1, n - 1)] - pontos[max(i - 1, 0)]), max(raio * (1 - i / (n - 1)), ponta, 0.002)
            aneis.append([bm.verts.new(p + m @ Vector((r * math.cos(a), 0, r * math.sin(a)))) for a in (k * 2 * math.pi / lados for k in range(lados))])
        bm.faces.new(aneis[0])
        bm.faces.new(aneis[-1][::-1])
        for a, b in zip(aneis, aneis[1:]):
            for i in range(lados):
                bm.faces.new((a[i], b[i], b[(i + 1) % lados], a[(i + 1) % lados]))
        self._guardar(bm, [cor] * len(bm.faces), 0, [], None)

    def pano(self, forma, nu, nv, espessura, fora, dentro, borda=None):
        """Folha com dois lados: forma(u, v) dá o ponto, com u e v de 0 a 1. fora e dentro: cor, ou função (u, v) -> cor."""
        bm = bmesh.new()
        grade = [[Vector(forma(i / nu, j / nv)) for i in range(nu + 1)] for j in range(nv + 1)]
        def reto(i, j):
            a = grade[j][min(i + 1, nu)] - grade[j][max(i - 1, 0)]
            b = grade[min(j + 1, nv)][i] - grade[max(j - 1, 0)][i]
            return a.cross(b).normalized() * espessura / 2
        lados = [[[bm.verts.new(grade[j][i] + reto(i, j) * s) for i in range(nu + 1)] for j in range(nv + 1)] for s in (1, -1)]
        nomes, tinta = [], lambda c, i, j: c((i + 0.5) / nu, (j + 0.5) / nv) if callable(c) else c
        for j in range(nv):
            for i in range(nu):
                for g, c, s in ((lados[0], fora, 1), (lados[1], dentro, -1)):
                    f = (g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i])
                    bm.faces.new(f if s > 0 else f[::-1])
                    nomes.append(tinta(c, i, j))
        volta = [(i, 0) for i in range(nu)] + [(nu, j) for j in range(nv)] + [(i, nv) for i in range(nu, 0, -1)] + [(0, j) for j in range(nv, 0, -1)]
        for (i, j), (k, l) in zip(volta, volta[1:] + volta[:1]):
            bm.faces.new((lados[1][j][i], lados[1][l][k], lados[0][l][k], lados[0][j][i]))
            nomes.append(borda or tinta(fora, min(i, nu - 1), min(j, nv - 1)))
        self._guardar(bm, nomes, 0, [], None)

    def bola(self, centro, raios, cor, lados=12, aneis=6, matriz=None):
        x, y, z = raios
        perfil = [(-math.cos(math.pi * k / aneis), math.sin(math.pi * k / aneis)) for k in range(aneis + 1)]
        self.torno(perfil, cor, lados, (matriz or Matrix()) @ Matrix.Translation(centro) @ Matrix.Diagonal((x, y, z, 1)))

    # --- Malha final -------------------------------------------------------------------------------------------------
    def exportar(self, arquivo, sombra=0.7):
        """Refaz a coleção deste vilão na cena, com um objeto por parte, e grava o GLB."""
        objeto = self._colecao()
        normais = [normal([self.pontos[i] for i in f]) for f in self.faces]
        ceu = self._sombra(normais)
        for nome, junta in self.juntas.items():
            quais = [k for k, dono in enumerate(self.donos) if dono == nome]
            pontos = sorted({i for k in quais for i in self.faces[k]})
            novo = {i: n for n, i in enumerate(pontos)}
            o, malha = objeto(nome, [self.pontos[i] for i in pontos], [[novo[i] for i in self.faces[k]] for k in quais], junta)
            self._pintar(o, malha, quais, normais, pontos, ceu, sombra)
        self._gravar(arquivo, sum(len(f) - 2 for f in self.faces))


def entre(p, q):
    """Matriz que leva o eixo y para a linha de p a q, com z o mais para a frente possível."""
    p, y = Vector(p), (Vector(q) - Vector(p)).normalized()
    frente = Vector((0, 0, 1)) if abs(y.z) < 0.9 else Vector((0, 1, 0))
    x = y.cross(frente).normalized()
    z = x.cross(y)
    return Matrix(((x.x, y.x, z.x, p.x), (x.y, y.y, z.y, p.y), (x.z, y.z, z.z, p.z), (0, 0, 0, 1)))


def de_pe(inclina=0, y=0, em=(0, 0, 0)):
    """Matriz que põe em pé uma placa deitada: o contorno (x, z) vira (x, altura) e o topo dela olha para a frente.

    inclina: graus que a frente olha para cima. y: graus para o lado, em volta do ponto `em`."""
    return giro(y=y, em=em) @ giro(x=-inclina) @ Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
