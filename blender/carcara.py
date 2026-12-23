"""Carcará: armadura do herói, feita por código no Blender (5.x).

No Blender: aba Scripting > Open > este arquivo > Run. Ou no terminal: python blender/carcara.py
Só refaz a própria coleção ("Carcará") e grava public/modelos/carcara.glb.

Eixos: X = lado direito do herói (para fora, nos membros), Y = frente, Z = cima, em metros.
Cada peça usa como origem a junta que o jogo anima; os membros do lado esquerdo são espelhos.
"""
import math, os, sys, time
import bpy
import numpy as np
from mathutils import Vector

# ---- Ajustes ------------------------------------------------------------------------------------------
# cor (sRGB), rugosidade, metal, quanto a tinta gasta nas bordas (0 a 1)
ACABAMENTOS = {
    'vermelho': ('#94201b', 0.42, 0.28, 0.9),
    'preto':    ('#43454b', 0.50, 0.40, 0.8),
    'aco':      ('#75777b', 0.34, 0.90, 0.5),
    'borracha': ('#222327', 0.62, 0.00, 0.0),
    'sola':     ('#0e0f10', 0.85, 0.00, 0.0),
}
AZUL, NUCLEO, LAMPADA = (0, 0.75, 3.4), (0.6, 3.2, 9), (2.2, 2.5, 2.8)   # acima de 1 para brilhar no jogo
TEXTURA = int(os.environ.get('TEXTURA', 2048))
AMOSTRAS = int(os.environ.get('AMOSTRAS', 48))      # qualidade da sombra de contato
SO_FORMA = bool(os.environ.get('SO_FORMA'))         # pula as texturas, para testar a forma depressa
AQUI = os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else bpy.path.abspath('//')
SAIDA = os.environ.get('SAIDA', os.path.join(AQUI, '..', 'public', 'modelos', 'carcara.glb'))

# Junta: posição em repouso e se é um membro (espelhado do outro lado). Iguais às de src/hero/model.ts.
JUNTAS = {
    'corpo': ((0, 0, 1.0), False), 'peito': ((0, 0, 1.12), False), 'cabeca': ((0, 0, 1.57), False),
    'ombro': ((0.29, 0, 1.48), True), 'cotovelo': ((0.29, 0, 1.18), True),
    'coxa': ((0.13, 0, 0.96), True), 'joelho': ((0.13, 0, 0.56), True), 'tornozelo': ((0.13, 0, 0.14), True),
    'painel': ((0.17, -0.2, 1.52), True),
}
BISEL = 0.01  # largura máxima; cada peça usa uma fração
rad = math.radians
V = lambda *p: np.array(p, float)


# ---- Ferramentas --------------------------------------------------------------------------------------
class Parte:
    """Uma peça rígida: pontos, faces e sua ilha na textura (em metros)."""
    def __init__(s, junta, acab):
        s.junta, s.acab = junta, acab
        s.v, s.f, s.uv, s.peso, s.dentro = [], [], [], {}, set()
        s.marcas, s.dobras, s.copia, s.angulo, s.bisel = [], None, None, 26, 0.003
        s.escala, s.igual = {'borracha': 0.6, 'sola': 0.7}.get(acab, 1.0) if isinstance(acab, str) else 1.0, None

    def face(s, idx, uv, dentro=False):
        if dentro: s.dentro.add(len(s.f))
        s.f.append(list(idx)); s.uv.append([tuple(map(float, p)) for p in uv])


PARTES, LUZES, VIDROS = [], [], []


def normais(v, f):
    n = np.zeros((len(v), 3))
    for q in f:
        p = v[q]; k = np.zeros(3)
        for i in range(len(q)): k += np.cross(p[i] - p[0], p[(i + 1) % len(q)] - p[0])
        n[q] += k
    return n / np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]


def fecha(s, v, f, uv, espessura, dentro, eixo):
    """Vira as faces para fora e dá espessura à placa."""
    v = np.array(v, float)
    if eixo is not None:
        t = 0
        for q in f:
            c = v[q].mean(0); k = sum(np.cross(v[q[i]] - v[q[0]], v[q[(i + 1) % len(q)]] - v[q[0]]) for i in range(len(q)))
            t += k @ (c - eixo(c))
        if t < 0: f = [q[::-1] for q in f]; uv = [q[::-1] for q in uv]
    n = normais(v, f)
    # A ilha precisa ter o mesmo sentido da face; senão a borda cairia por cima dela na textura.
    if sum(w[i - 1][0] * w[i][1] - w[i][0] * w[i - 1][1] for w in uv for i in range(len(w))) < 0: uv = [[(-p[0], p[1]) for p in w] for w in uv]
    s.v = list(v)
    for q, w in zip(f, uv): s.face(q, w)
    if espessura:
        m = len(s.v); s.v += list(v - n * espessura)
        lados = {(q[i], q[(i + 1) % len(q)]): (w[i], w[(i + 1) % len(q)]) for q, w in zip(f, uv) for i in range(len(q))}
        for (a, b), (ua, ub) in lados.items():
            if (b, a) in lados: continue
            d = np.subtract(ub, ua); d = np.array([d[1], -d[0]]) / max(np.hypot(*d), 1e-9) * espessura
            s.face([b, a, a + m, b + m], [ub, ua, np.add(ua, d), np.add(ub, d)])
        if dentro:
            for q in f: s.face([i + m for i in q[::-1]], [(0, 0)] * len(q), True)
    s.n = n
    return s


def eixo_vertical(x=0, y=0): return lambda c: V(x, y, c[2])
def centro(*p): return lambda c: V(*p)


def malha(junta, acab, P, fechada=False, esp=0.012, bisel=0.003, dentro=False, eixo=eixo_vertical(), angulo=26,
          parafusos=(), frisos=(), rebaixos=(), dobras=None, tampas=(False, False), espelho=False, pingue=False, lista=None, escala=None):
    """Placa a partir de uma grade P[linha][coluna] de pontos. As marcas usam (linha, coluna), com frações."""
    s = Parte(junta, acab); s.bisel, s.angulo, s.dobras = bisel, angulo, dobras; s.escala = escala or s.escala
    P = np.array(P, float); R, C = P.shape[:2]
    if fechada: P = np.concatenate([P, P[:, :1]], 1)
    K = P.shape[1]
    du = np.linalg.norm(np.diff(P, axis=1), axis=2); dv = np.linalg.norm(np.diff(P, axis=0), axis=2)
    larg = du.sum(1); base = du.mean(0); acc = np.concatenate([[0], np.cumsum(base)]); tot = max(larg.max(), 1e-6)
    v_ = np.concatenate([[0], np.cumsum(dv.mean(1))])
    U = np.zeros((R, K, 2))
    for r in range(R):
        a = np.concatenate([[0], np.cumsum(du[r])])
        U[r, :, 0] = a - a[-1] / 2 if a[-1] > 1e-6 else (acc - acc[-1] / 2) * 0.0
        U[r, :, 1] = -v_[r]
    if pingue: U[:, :, 0] = np.abs(U[:, :, 0])
    v = P[:, :C].reshape(-1, 3); f, uv = [], []
    for r in range(R - 1):
        for c in range(K - 1):
            q = [(r, c), (r + 1, c), (r + 1, c + 1), (r, c + 1)]
            pts = []
            for rr, cc in q:
                i = rr * C + cc % C
                if not any(np.linalg.norm(v[i] - v[j]) < 1e-7 for j, _ in pts): pts.append((i, U[rr, cc]))
            if len(pts) >= 3: f.append([p[0] for p in pts]); uv.append([p[1] for p in pts])
    x = np.abs(U[:, :, 0]).max() * (1 if pingue else 1) + 0.004
    for k, r in enumerate((0, R - 1)):
        if not tampas[k]: continue
        p = P[r, :C]; c = p.mean(0); e1 = p[0] - c; e1 /= np.linalg.norm(e1)
        nn = sum(np.cross(p[i] - c, p[(i + 1) % C] - c) for i in range(C)); nn /= np.linalg.norm(nn); e2 = np.cross(nn, e1)
        w = np.stack([(p - c) @ e1, (p - c) @ e2], 1); w += [x - w[:, 0].min(), -w[:, 1].max()]; x = w[:, 0].max() + 0.004
        idx = [r * C + i for i in range(C)]
        if k == 0: f.append(idx); uv.append(list(w))
        else: f.append(idx[::-1]); uv.append(list(w[::-1]))
    fecha(s, v, f, uv, esp, dentro, eixo)
    N = np.array(s.n).reshape(R, C, 3)

    def em(r, c, h=0.0):
        """Ponto e normal na superfície."""
        c = c % C if fechada else min(max(c, 0), C - 1); r = min(max(r, 0), R - 1)
        a, b = min(int(r), R - 2), int(c) if fechada else min(int(c), C - 2); t, w = r - a, c - b; b2 = (b + 1) % C
        g = lambda A: (A[a, b] * (1 - w) + A[a, b2] * w) * (1 - t) + (A[a + 1, b] * (1 - w) + A[a + 1, b2] * w) * t
        p = g(P[:, :C])
        i, j = P[a, b2] - P[a, b], P[a + 1, b] - P[a, b]
        if np.linalg.norm(i) < 1e-6: i = P[a + 1, b2] - P[a + 1, b]
        n = np.cross(i, j); n /= max(np.linalg.norm(n), 1e-12)
        if n @ g(N) < 0: n = -n
        return p + n * h, n, i / max(np.linalg.norm(i), 1e-12)
    s.em = em
    marcar(s, parafusos, frisos, rebaixos)
    (PARTES if lista is None else lista).append(s)
    if espelho: espelhar(s)
    return s


def marcar(s, parafusos, frisos, rebaixos):
    for p in parafusos: s.marcas.append(('parafuso', s.em(*p[:2])[0], p[2] if len(p) > 2 else 0.0042))
    for q in frisos:
        pts = []
        for a, b in zip(q[:-1], q[1:]): pts += [s.em(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)[0] for t in np.linspace(0, 1, 5)]
        s.marcas.append(('friso', np.array(pts)))
    for r, c, w, h, d in rebaixos:
        p, n, i = s.em(r, c); s.marcas.append(('rebaixo', p, i, np.cross(n, i), w, h, d))


def espelhar(s):
    m = Parte(s.junta, s.acab); m.copia = s; m.bisel, m.angulo = s.bisel, s.angulo
    m.v = [p * V(-1, 1, 1) for p in s.v]; m.f = [q[::-1] for q in s.f]; m.uv = [w[::-1] for w in s.uv]; m.dentro = s.dentro
    PARTES.append(m)
    return m


def poli(junta, acab, pontos, faces, esp=0.02, bisel=0.0035, eixo=eixo_vertical(), dentro=False, espelho=False, angulo=14,
         parafusos=(), frisos=(), rebaixos=(), resolve=1):
    """Placa de facetas: pontos {nome: (x, y, z)} e faces 'ABCD'. As marcas usam as duas coordenadas que não são `resolve`."""
    s = Parte(junta, acab); s.bisel, s.angulo = bisel, angulo
    nomes = list(pontos); v = np.array([pontos[k] for k in nomes], float); f = [[nomes.index(k) for k in q] for q in faces]
    # Todas as faces no mesmo sentido, a partir da primeira.
    feito, fila = {0}, [0]
    while fila:
        a = fila.pop(); la = {(f[a][i], f[a][(i + 1) % len(f[a])]) for i in range(len(f[a]))}
        for b in range(len(f)):
            if b in feito: continue
            lb = {(f[b][i], f[b][(i + 1) % len(f[b])]) for i in range(len(f[b]))}
            if la & lb: f[b] = f[b][::-1]
            elif not la & {(j, i) for i, j in lb}: continue
            feito.add(b); fila.append(b)
    assert len(feito) == len(f), f'faces soltas em {junta}'
    n = sum(np.cross(v[q[1]] - v[q[0]], v[q[2]] - v[q[0]]) for q in f); n /= np.linalg.norm(n)
    e = V(0, 0, 1) if abs(n[2]) < 0.9 else V(0, 1, 0); i = np.cross(e, n); i /= np.linalg.norm(i); j = np.cross(n, i)
    uv = [[(v[k] @ i, v[k] @ j) for k in q] for q in f]
    fecha(s, v, f, uv, esp, dentro, eixo)
    a, b = [k for k in range(3) if k != resolve]
    tris = [(v[q[0]], v[q[k]], v[q[k + 1]]) for q in s.f[:len(f)] for k in range(1, len(q) - 1)]

    def em(x, y, h=0.0):
        melhor = None
        for t in tris:
            A = np.array([[t[1][a] - t[0][a], t[2][a] - t[0][a]], [t[1][b] - t[0][b], t[2][b] - t[0][b]]])
            if abs(np.linalg.det(A)) < 1e-10: continue
            w = np.linalg.solve(A, [x - t[0][a], y - t[0][b]]); fora = max(-w[0], -w[1], w.sum() - 1, 0)
            if melhor is None or fora < melhor[0]: melhor = (fora, t, w)
        _, t, w = melhor
        k = np.cross(t[1] - t[0], t[2] - t[0]); k /= np.linalg.norm(k)
        d = V(0, 0, 1) if abs(k[2]) < 0.95 else V(1, 0, 0); l = np.cross(d, k); l /= np.linalg.norm(l)
        return t[0] + (t[1] - t[0]) * w[0] + (t[2] - t[0]) * w[1] + k * h, k, l
    s.em = em
    marcar(s, parafusos, frisos, rebaixos)
    PARTES.append(s)
    if espelho: espelhar(s)
    return s


def volta(angulos, *linhas):
    """Grade em volta de um eixo vertical. Ângulo 0 = frente, 90 = para fora. Linha: (z, raio x, raio y, centro x, centro y[, dz por coluna[, raio por coluna]])."""
    P = []
    for z, rx, ry, cx, cy, *extra in linhas:
        dz = extra[0] if extra and extra[0] else [0] * len(angulos); k = extra[1] if len(extra) > 1 else [1] * len(angulos)
        P.append([(cx + rx * math.sin(rad(a)) * k[i], cy + ry * math.cos(rad(a)) * k[i], z + dz[i]) for i, a in enumerate(angulos)])
    return np.array(P)


def coluna(chaves, n, m, quadrado=0.08, musculos=()):
    """Corpo macio: chaves (z, raio x, raio y, centro y) suavizadas; músculos (ângulo, z, largura em graus, altura, relevo)."""
    k = np.array(chaves, float); zs = np.linspace(k[0, 0], k[-1, 0], n)
    tan = np.gradient(k[:, 1:], k[:, 0], axis=0); P = []
    for z in zs:
        i = min(max(np.searchsorted(k[:, 0] * np.sign(k[-1, 0] - k[0, 0]), z * np.sign(k[-1, 0] - k[0, 0])) - 1, 0), len(k) - 2)
        d = k[i + 1, 0] - k[i, 0]; t = (z - k[i, 0]) / d
        rx, ry, cy = (2 * t**3 - 3 * t**2 + 1) * k[i, 1:] + (t**3 - 2 * t**2 + t) * d * tan[i] + (3 * t**2 - 2 * t**3) * k[i + 1, 1:] + (t**3 - t**2) * d * tan[i + 1]
        linha = []
        for j in range(m):
            a = 2 * math.pi * j / m; s, c = math.sin(a), math.cos(a); e = 0
            for ang, mz, lg, al, rel in musculos: e += rel * math.exp(-((((math.degrees(a) - ang + 180) % 360 - 180) / lg) ** 2) - ((z - mz) / al) ** 2)
            linha.append((s * ((1 + quadrado * c * c) * rx + e), cy + c * ((1 + quadrado * s * s) * ry + e), z))
        P.append(linha)
    return np.array(P)


def base_de(d):
    d = np.array(d, float); d /= np.linalg.norm(d); a = V(0, 0, 1) if abs(d[2]) < 0.9 else V(0, 1, 0)
    i = np.cross(a, d); i /= np.linalg.norm(i); return d, i, np.cross(d, i)


def torno(junta, acab, perfil, de, dire, seg=18, giro=0.0, bisel=0.0018, espelho=False, angulo=None, lista=None, **o):
    """Peça torneada: perfil [(raio, distância)] ao longo de `dire`."""
    d, i, j = base_de(dire); de = np.array(de, float)
    P = [[de + d * h + (i * math.cos(t) + j * math.sin(t)) * r for t in [giro + 2 * math.pi * k / seg for k in range(seg)]] for r, h in perfil]
    return malha(junta, acab, P, True, 0, bisel, eixo=(lambda p: de + d * ((p - de) @ d)) if max(p[1] for p in perfil) - min(p[1] for p in perfil) > 0.003 else centro(*(de - d)), angulo=angulo or 360 / seg + 8, espelho=espelho, pingue=seg > 8, lista=lista, **o)


def cano(junta, acab, pontos, r, seg=6, lista=None, espelho=False, suave=4, dobras=None, tampas=(False, False)):
    p = [np.array(q, float) for q in pontos]
    if suave > 1 and len(p) > 2:
        q = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]; s = []
        for k in range(1, len(q) - 2):
            for t in np.linspace(0, 1, suave, endpoint=False):
                a, b, c, d = q[k - 1:k + 3]; s.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3))
        p = s + [p[-1]]
    P, i = [], None
    for k in range(len(p)):
        d = p[min(k + 1, len(p) - 1)] - p[max(k - 1, 0)]; d /= np.linalg.norm(d)
        i = base_de(d)[1] if i is None else i - d * (i @ d); i /= np.linalg.norm(i); j = np.cross(d, i); rr = r[k] if isinstance(r, (list, tuple)) else r
        P.append([p[k] + (i * math.cos(t) + j * math.sin(t)) * rr for t in [2 * math.pi * (m + 0.5) / seg for m in range(seg)]])
    meio = lambda c: min(p, key=lambda q: np.linalg.norm(q - c))
    return malha(junta, acab, P, True, 0, 0.0012, eixo=meio, angulo=65 if seg > 4 else 100, lista=lista, espelho=espelho, pingue=True, dobras=dobras, tampas=tampas)


def luz(junta, cor, pontos, r=0.0024, espelho=False):
    n = len(LUZES); cano(junta, cor, pontos, r, 4, LUZES, suave=1, tampas=(True, True))
    if espelho: cano(junta, cor, [np.array(p) * V(-1, 1, 1) for p in pontos], r, 4, LUZES, suave=1, tampas=(True, True))


def caixa(junta, acab, c, tam, giro=(0, 0, 0), bisel=0.003, espelho=False, chanfro=0.0, **o):
    """Bloco com cantos chanfrados; tam = (x, y, z), a tampa de cima olha para +z local."""
    from mathutils import Euler
    M = np.array(Euler([rad(g) for g in giro]).to_matrix()); a, b, h = [t / 2 for t in tam]; k = chanfro or min(a, b) * 0.25
    q = [(-a + k, -b), (a - k, -b), (a, -b + k), (a, b - k), (a - k, b), (-a + k, b), (-a, b - k), (-a, -b + k)]
    f = lambda e, z: [np.array(c) + M @ V(x * e, y * e, z) for x, y in q]
    return malha(junta, acab, [f(1, -h), f(1, h - k), f(1 - k / max(a, b) * 0.9, h)], True, 0, bisel, eixo=centro(*c), tampas=(False, True), angulo=22, espelho=espelho, **o)


# ---- Formas -------------------------------------------------------------------------------------------
OITO = [22.5 + 45 * k for k in range(8)]
ELO = [(0.034, 0), (0.034, 0.01), (0.03, 0.014), (0.022, 0.014), (0.02, 0.011), (0.013, 0.011), (0.011, 0.015), (0, 0.015)]


def frontal(junta, acab, F, z0, z1, larg, larg2=None, curva=0.035, chanfro=0.012, bico=0.0, **o):
    """Placa segmentada de frente: três facetas, bordas chanfradas. F = frente em baixo e em cima."""
    larg2 = larg2 or larg; f0, f1 = F; P = []
    for t, rec in ((1, 0.011), (1 - chanfro / (z1 - z0), 0), (chanfro / (z1 - z0), 0), (0, 0.011)):
        w = larg + (larg2 - larg) * t; w *= 1 - (0.10 if rec else 0); z = z0 + (z1 - z0) * t; f = f0 + (f1 - f0) * t - rec
        P.append([(-w, f - curva, z), (-w * 0.62, f, z - bico * (t == 0)), (w * 0.62, f, z - bico * (t == 0)), (w, f - curva, z)])
    return malha(junta, acab, P, angulo=12, **o)


def lamina(junta, acab, contorno, y, esp, borda=0.006, **o):
    """Lâmina chata no plano X-Z com as bordas afinadas."""
    c = np.array(contorno, float); m = c.mean(0)
    f = lambda e, yy: [(m[0] + (p[0] - m[0]) * (1 - e / max(np.linalg.norm(p - m), 1e-6)), yy, m[1] + (p[1] - m[1]) * (1 - e / max(np.linalg.norm(p - m), 1e-6))) for p in c]
    P = [f(borda, y - esp / 2), f(0, y - esp / 6), f(0, y + esp / 6), f(borda, y + esp / 2)]
    return malha(junta, acab, P, True, 0, 0.0014, eixo=centro(m[0], y, m[1]), tampas=(True, True), angulo=20, **o)


def tronco():
    j = 'peito'
    malha(j, 'borracha', coluna([(0.47, 0.075, 0.075, -0.012), (0.42, 0.15, 0.1, -0.005), (0.35, 0.215, 0.118, 0), (0.24, 0.212, 0.12, 0), (0.12, 0.182, 0.108, 0), (0, 0.162, 0.1, 0), (-0.13, 0.165, 0.1, 0)], 13, 26, 0.12), True, 0, pingue=True, dobras=(0.0035, 0.0, 0.16))
    # Placas balísticas do peito.
    poli(j, 'vermelho', dict(A=(0.062, 0.128, 0.417), B=(0.205, 0.092, 0.392), C=(0.240, 0.086, 0.300), D=(0.228, 0.096, 0.235), E=(0.155, 0.148, 0.182), F=(0.102, 0.176, 0.216), G=(0.090, 0.180, 0.296), H=(0.043, 0.160, 0.358),
        I=(0.112, 0.214, 0.274), J=(0.206, 0.172, 0.268), K=(0.088, 0.172, 0.384), L=(0.194, 0.138, 0.366)),
        ['ABLK', 'HAK', 'KLJI', 'HKIG', 'BCJL', 'CDJ', 'IJDE', 'IEF', 'GIF'], esp=0.032, bisel=0.0045, espelho=True, dentro=False, angulo=9,
        parafusos=[(0.098, 0.374), (0.188, 0.352), (0.196, 0.286), (0.122, 0.290), (0.226, 0.262), (0.150, 0.200), (0.112, 0.226)], frisos=[[(0.158, 0.40), (0.158, 0.272)], [(0.168, 0.262), (0.172, 0.20)]])
    # Costelas vermelhas, recuadas.
    poli(j, 'vermelho', dict(A=(0.150, 0.146, 0.176), B=(0.208, 0.100, 0.228), C=(0.233, 0.01, 0.232), D=(0.216, 0.004, 0.096), E=(0.198, 0.072, 0.062), F=(0.164, 0.114, 0.074), G=(0.187, 0.128, 0.150), H=(0.216, 0.080, 0.150)),
        ['ABHG', 'BCDH', 'HDE', 'GHEF', 'AGF'], esp=0.024, bisel=0.0035, espelho=True, angulo=9, resolve=1, parafusos=[(0.202, 0.205), (0.186, 0.088), (0.221, 0.15)])
    for i in range(3):
        z = 0.150 - i * 0.0125; luz(j, AZUL, [(0.160 + i * 0.004, 0.1385 - i * 0.003, z - 0.006), (0.189 + i * 0.002, 0.1285 - i * 0.003, z + 0.010)], 0.0026, True)
        luz(j, AZUL, [(0.112 + i * 0.011, 0.166 - i * 0.008, 0.196 - i * 0.004), (0.122 + i * 0.011, 0.150 - i * 0.008, 0.166 - i * 0.004)], 0.0022, True)
    # Colete em volta do reator e placas do abdômen.
    poli(j, 'preto', dict(A=(-0.052, 0.128, 0.405), B=(0.052, 0.128, 0.405), C=(0.036, 0.166, 0.342), D=(-0.036, 0.166, 0.342)), ['ABCD'], esp=0.02, parafusos=[(-0.036, 0.39), (0.036, 0.39), (0, 0.352)])
    poli(j, 'preto', dict(A=(-0.062, 0.166, 0.342), B=(0.062, 0.166, 0.342), C=(0.098, 0.168, 0.255), D=(0.112, 0.152, 0.192), E=(0.088, 0.146, 0.152), F=(-0.088, 0.146, 0.152), G=(-0.112, 0.152, 0.192), H=(-0.098, 0.168, 0.255),
        I=(0.074, 0.178, 0.19), J=(-0.074, 0.178, 0.19), K=(0.05, 0.177, 0.32), L=(-0.05, 0.177, 0.32), M=(0.086, 0.178, 0.255), N=(-0.086, 0.178, 0.255)),
        ['ABKL', 'BCMK', 'CDIM', 'DEI', 'EFJI', 'FGJ', 'GHNJ', 'HALN', 'KMIJNL'], esp=0.03, angulo=10, parafusos=[(0.078, 0.2), (-0.078, 0.2)])
    frontal(j, 'preto', (0.146, 0.158), 0.096, 0.154, 0.098, 0.122, 0.03, 0.009, parafusos=[(1.5, 0.5), (1.5, 2.5)], rebaixos=[(1.5, 1.5, 0.05, 0.008, 0.0016)])
    frontal(j, 'preto', (0.140, 0.144), 0.037, 0.0965, 0.088, 0.096, 0.032, 0.008, parafusos=[(1.5, 0.35), (1.5, 2.65)], frisos=[[(1, 1.5), (0.2, 1.5)]])
    frontal(j, 'preto', (0.138, 0.141), -0.024, 0.0375, 0.094, 0.088, 0.032, 0.008, parafusos=[(1.5, 0.35), (1.5, 2.65)])
    # Cinto: volta inteira, com blocos.
    malha(j, 'preto', volta([15, 45, 75, 105, 135, 165, 195, 225, 255, 285, 315, 345], (-0.034, 0.174, 0.114, 0, 0), (-0.042, 0.184, 0.124, 0, 0), (-0.086, 0.186, 0.126, 0, 0), (-0.094, 0.176, 0.116, 0, 0)), True, 0.014, 0.003, angulo=16,
          frisos=[[(0, c), (3, c)] for c in (1.5, 3.5, 7.5, 9.5)], parafusos=[(1.5, c) for c in (1.2, 3.2, 7.8, 9.8)])
    frontal(j, 'preto', (0.148, 0.146), -0.100, -0.0235, 0.080, 0.098, 0.022, 0.009, parafusos=[(1.1, 0.7), (1.1, 2.3)], rebaixos=[(1.9, 1.5, 0.05, 0.014, 0.002)], frisos=[[(1.35, 0.4), (1.35, 2.6)]])
    for a in (-1, 1):
        caixa(j, 'preto', (a * 0.180, 0.012, -0.064), (0.024, 0.075, 0.066), parafusos=[(0.7, 0.5), (0.7, 2.5)] if a > 0 else [(0.7, 4.5), (0.7, 6.5)])
        # Linhas de luz ao lado do abdômen, pistões e mangueiras.
        luz(j, AZUL, [(a * x, y, z) for x, y, z in ((0.137, 0.128, 0.116), (0.114, 0.128, 0.084), (0.100, 0.124, 0.050))], 0.0022)
        luz(j, AZUL, [(a * x, y, z) for x, y, z in ((0.133, 0.112, 0.045), (0.118, 0.116, 0.016), (0.102, 0.118, -0.012))], 0.0022)
        c, b = V(a * 0.146, 0.150, 0.162), V(a * 0.106, 0.142, -0.076); d = b - c; l = np.linalg.norm(d)
        torno(j, 'aco', [(0.0055, 0), (0.0055, l * 0.34), (0.011, l * 0.36), (0.0125, l * 0.38), (0.0125, l * 0.66), (0.0095, l * 0.68), (0.0095, l * 0.86), (0.007, l * 0.88), (0.007, l)], c, d, 12)
        torno(j, 'aco', [(0, -0.018), (0.013, -0.018), (0.015, -0.014), (0.015, 0.010), (0.012, 0.014), (0, 0.014)], b, (0, 1, 0), 14)
        torno(j, 'preto', [(0, -0.016), (0.013, -0.016), (0.013, 0.01), (0, 0.012)], c, (0, 1, 0), 8)
        for i in range(3): cano(j, 'borracha', [(a * (0.150 + i * 0.012), 0.082 - i * 0.017, 0.12), (a * (0.147 + i * 0.012), 0.084 - i * 0.017, 0.05), (a * (0.142 + i * 0.013), 0.082 - i * 0.016, -0.03)], 0.0075, 6, suave=3)
    reator(j)
    # Gola de proteção, presilhas e ombros.
    g = [0, 32, 62, 92, 122, 152, 180, 208, 238, 268, 298, 328]
    malha(j, 'preto', volta(g, (0.500, 0.128, 0.120, 0, 0.004, [-0.062, -0.052, -0.008, 0, 0.004, 0.012, 0.014, 0.012, 0.004, 0, -0.008, -0.052]), (0.490, 0.142, 0.134, 0, 0.004, [-0.062, -0.052, -0.008, 0, 0.004, 0.012, 0.014, 0.012, 0.004, 0, -0.008, -0.052]),
        (0.425, 0.158, 0.144, 0, 0.002, [-0.012, -0.008, 0, 0, 0, 0, 0, 0, 0, 0, 0, -0.008]), (0.375, 0.165, 0.140, 0, 0)), True, 0.016, 0.0035, True, angulo=18,
        parafusos=[(1.6, c) for c in (0.75, 2.4, 9.6, 11.25)], frisos=[[(1, 1.6), (1.7, 1.6), (2, 2.1), (3, 2.1)], [(1, 10.4), (1.7, 10.4), (2, 9.9), (3, 9.9)], [(1, 5), (3, 5)], [(1, 7), (3, 7)]], rebaixos=[(1.5, 6, 0.05, 0.02, 0.002)])
    frontal(j, 'preto', (0.152, 0.146), 0.386, 0.436, 0.056, 0.074, 0.018, 0.01, parafusos=[(1.5, 0.5), (1.5, 2.5)], esp=0.02)
    arco = [(0.142, 0.372), (0.126, 0.408), (0.082, 0.440), (0.02, 0.452), (-0.05, 0.446), (-0.11, 0.42)]
    malha(j, 'preto', [[(0.136, y - 0.004, z - 0.004), (0.146, y, z), (0.184, y, z - 0.006), (0.194, y - 0.004, z - 0.012)] for y, z in arco], esp=0.022, eixo=centro(0.165, 0, 0.3), angulo=20, espelho=True, frisos=[[(2.4, 0), (2.4, 3)], [(3.6, 0), (3.6, 3)]], parafusos=[(3, 1.2), (3, 1.8)])
    caixa(j, 'aco', (0.166, 0.150, 0.384), (0.050, 0.050, 0.020), (-62, 0, 0), 0.0028, True, rebaixos=[(2, 1.5, 0.001, 0.001, 0)])
    caixa(j, 'aco', (0.166, 0.120, 0.428), (0.054, 0.046, 0.020), (-40, 0, 0), 0.0028, True)
    for a in (-1, 1):
        torno(j, 'borracha', [(0.02, -0.07), (0.088, -0.05), (0.096, -0.01), (0.094, 0.03), (0.08, 0.055), (0.03, 0.07)], (a * 0.205, 0, 0.352), (a, 0, 0), 16)
        cano(j, 'borracha', [(a * 0.19, 0.06, 0.42), (a * 0.236, 0.075, 0.38), (a * 0.258, 0.07, 0.3), (a * 0.24, 0.045, 0.21)], 0.009, 6, suave=3)


def reator(j):
    c = V(0, 0.179, 0.255); f = (0, 1, 0); h = math.pi / 6
    torno(j, 'preto', [(0.086, -0.004), (0.086, 0.020), (0.081, 0.027), (0.069, 0.031), (0.064, 0.027), (0.061, 0.004)], c, f, 6, h, 0.0022, angulo=20)
    torno(j, 'aco', [(0.0612, 0.006), (0.0612, 0.022), (0.0585, 0.0245), (0.0550, 0.022), (0.054, 0.004)], c, f, 6, h, 0.0012, angulo=20)
    cores = lambda p: (lambda r: tuple(np.array((0, 0.12, 0.85)) * (1 - k) + np.array(AZUL) * k + (np.array(NUCLEO) - np.array(AZUL)) * max(0, 1 - r / 0.027) ** 1.3 for k in [min(1, max(0, 1.1 - r / 0.055) + 0.6 * math.exp(-((r - 0.036) / 0.006) ** 2))])[0])(math.hypot(p[0], p[2] - 0.255))
    torno(j, cores, [(0.058, 0.006), (0.046, 0.006), (0.041, 0.006), (0.036, 0.006), (0.031, 0.006), (0.024, 0.006), (0.012, 0.006), (0, 0.006)], c, f, 18, lista=LUZES)
    torno(j, 'preto', [(0.0150, 0.004), (0.0150, 0.021), (0.0120, 0.0235), (0.0085, 0.0235), (0.0075, 0.02)], c, f, 6, h, 0.001, angulo=20)
    torno(j, NUCLEO, [(0.0078, 0.0205), (0, 0.0215)], c, f, 12, lista=LUZES)
    for i in range(6):
        a = math.pi / 3 * i; u, w = V(math.sin(a), 0, math.cos(a)), V(math.cos(a), 0, -math.sin(a))
        P = [[c + V(0, y, 0) + u * r + w * k * s for k, y in ((-1, 0.008), (-0.6, 0.019), (0.6, 0.019), (1, 0.008))] for r, s in ((0.013, 0.0036), (0.057, 0.0050))]
        malha(j, 'preto', P, esp=0, bisel=0.0008, eixo=centro(*(c + u * 0.035)))


def costas():
    j = 'peito'
    malha(j, 'preto', volta([128, 152, 180, 208, 232], (0.425, 0.17, 0.118, 0, 0), (0.33, 0.215, 0.142, 0, 0), (0.2, 0.205, 0.138, 0, 0), (0.1, 0.185, 0.122, 0, 0)), esp=0.016, parafusos=[(2.6, 0.4), (2.6, 3.6)], frisos=[[(2.3, 0), (2.3, 4)]])
    malha(j, 'vermelho', volta([96, 118, 140, 156], (0.385, 0.202, 0.13, 0, 0, [-0.05, -0.02, 0, 0.01]), (0.3, 0.236, 0.156, 0, 0), (0.18, 0.226, 0.15, 0, 0), (0.095, 0.198, 0.13, 0, 0, [0.05, 0.01, 0, 0.02])), esp=0.022, bisel=0.004, angulo=14, espelho=True,
          parafusos=[(0.35, 0.5), (0.35, 2.4), (1.5, 0.3), (2.7, 1.4), (1.6, 2.6)], frisos=[[(1.5, 0), (1.5, 1.4), (1.9, 1.7), (3, 1.7)]])
    for z in (0.092, 0.050, 0.008): malha(j, 'preto', volta([142, 162, 198, 218], (z, 0.170, 0.112, 0, 0), (z - 0.008, 0.178, 0.122, 0, 0), (z - 0.030, 0.178, 0.122, 0, 0), (z - 0.038, 0.170, 0.112, 0, 0)), esp=0.01, bisel=0.0025, parafusos=[(1.5, 0.3), (1.5, 2.7)])
    # Mochila propulsora: espinha e dois propulsores.
    malha(j, 'preto', volta(OITO, (0.480, 0.036, 0.050, 0, -0.178), (0.462, 0.052, 0.070, 0, -0.182), (0.385, 0.062, 0.088, 0, -0.186), (0.300, 0.052, 0.094, 0, -0.186), (0.205, 0.052, 0.088, 0, -0.184), (0.150, 0.040, 0.062, 0, -0.176), (0.125, 0.030, 0.045, 0, -0.165)), True, 0, 0.0035, tampas=(True, True), angulo=10,
          parafusos=[(1.3, 3.2), (1.3, 3.8), (3.7, 3.2), (3.7, 3.8)], frisos=[[(2, 2.2), (2, 4.8)], [(3, 2.2), (3, 4.8)]], rebaixos=[(4.0 + i * 0.24, 3.5, 0.034, 0.007, 0.0026) for i in range(4)] + [(1.6, 3.5, 0.026, 0.02, -0.0018)])
    c = (0.112, -0.178)
    malha(j, 'preto', volta(OITO, (0.505, 0.024, 0.024, *c), (0.496, 0.034, 0.034, *c), (0.470, 0.037, 0.037, *c), (0.452, 0.056, 0.058, *c), (0.432, 0.062, 0.064, *c), (0.245, 0.062, 0.064, *c), (0.222, 0.052, 0.054, *c), (0.206, 0.040, 0.040, *c)), True, 0, 0.0035, tampas=(True, True), angulo=12, espelho=True,
          parafusos=[(4.15, 3.2), (4.15, 3.8), (4.85, 3.2), (4.85, 3.8), (4.12, 1.5), (4.88, 1.5)], frisos=[[(4.35, 0.5), (4.35, 6.5)], [(4.0, 2.5), (5, 2.5)]], rebaixos=[(4.66, 3.5, 0.02, 0.045, 0.0026), (4.24, 3.5, 0.02, 0.012, -0.0016), (4.6, 1.5, 0.018, 0.07, 0.0022)])
    for a in (-1, 1):
        x = a * 0.112
        torno(j, 'aco', [(0.036, 0), (0.043, 0.006), (0.043, 0.026), (0.039, 0.030), (0.046, 0.036), (0.046, 0.056), (0.042, 0.060), (0.049, 0.067), (0.053, 0.108), (0.049, 0.112), (0.045, 0.107), (0.036, 0.055), (0.016, 0.046)], (x, -0.178, 0.212), (0, 0, -1), 20)
        torno(j, (0, 0.16, 0.6), [(0.036, 0.056), (0.016, 0.048), (0, 0.047)], (x, -0.178, 0.212), (0, 0, -1), 14, lista=LUZES)
        cano(j, 'borracha', [(x + a * 0.03, -0.14, 0.235), (x + a * 0.062, -0.118, 0.19), (a * 0.160, -0.078, 0.1), (a * 0.142, -0.050, -0.01)], 0.0095, 6, suave=3)


def capacete():
    j = 'cabeca'
    malha(j, 'preto', coluna([(0.005, 0.066, 0.085, 0), (0.06, 0.088, 0.106, 0), (0.14, 0.099, 0.118, 0), (0.2, 0.099, 0.118, 0), (0.25, 0.078, 0.094, 0), (0.276, 0.045, 0.055, 0), (0.284, 0.004, 0.005, 0)], 9, 20, 0.12), True, 0, pingue=True, escala=0.35)
    malha('peito', 'borracha', coluna([(0.42, 0.088, 0.086, 0), (0.47, 0.066, 0.07, -0.004), (0.50, 0.058, 0.064, -0.006)], 4, 16), True, 0, pingue=True, dobras=(0.003, 0.46, 0.05))

    def coroa(x, a, h): k = math.sqrt(1 - (x / 0.122) ** 2); return (x * (1 + h * 2), (0.123 * k + h) * math.sin(-rad(a)), 0.172 + (0.113 * k + h) * math.cos(rad(a)))
    cr = lambda xs, hs, ang: [[coroa(x, a, h + (0.004 if a > 60 else 0)) for x, h in zip(xs, hs)] for a in ang]
    ang = [-62, -48, -24, 0, 24, 50, 76, 92]; cc = centro(0, 0, 0.15)
    malha(j, 'preto', cr([-0.034, -0.027, 0.027, 0.034], [0.012, 0.018, 0.018, 0.012], ang), esp=0.02, eixo=cc, angulo=24, frisos=[[(2.4, 0), (2.4, 3)], [(4.6, 0), (4.6, 3)]], parafusos=[(1.5, 1.2), (1.5, 1.8), (5.4, 1.2), (5.4, 1.8)], rebaixos=[(3.5, 1.5, 0.022, 0.03, -0.0014)])
    malha(j, 'preto', cr([0.0365, 0.064], [0.007, 0.007], ang), esp=0.014, eixo=cc, angulo=30, espelho=True, frisos=[[(3.5, 0), (3.5, 1)]])
    malha(j, 'preto', cr([0.066, 0.071, 0.088, 0.093], [0.010, 0.015, 0.015, 0.010], ang[1:-1]), esp=0.018, eixo=cc, angulo=24, espelho=True, frisos=[[(2.5, 0), (2.5, 3)]], parafusos=[(0.6, 1.5), (4.3, 1.5)])
    # Faixa blindada na testa.
    t = [-20, 20, 50, 78, 106, 140, 168, 192, 220, 254, 282, 310]; q = [0.006, 0.006, 0, -0.008, -0.012, -0.012, -0.010, -0.010, -0.012, -0.012, -0.008, 0]
    malha(j, 'vermelho', volta(t, (0.230, 0.100, 0.122, 0, 0, q), (0.222, 0.112, 0.135, 0, 0.001, q), (0.190, 0.115, 0.139, 0, 0.001, q), (0.178, 0.107, 0.130, 0, 0, q)), True, 0.016, 0.0035, angulo=15,
          parafusos=[(1.5, c) for c in (0.18, 0.82, 1.5, 2.4, 4.5, 5.6, 7.4, 8.5, 10.6, 11.5)], frisos=[[(0, c), (3, c)] for c in (1.15, 2.7, 4.95, 8.05, 10.3, 11.85)])
    caixa(j, 'vermelho', (0, 0.134, 0.213), (0.074, 0.026, 0.014), (-88, 0, 0), 0.0025, chanfro=0.006, rebaixos=[(2, 1, 0, 0, 0)])
    # Visor e linha azul.
    vis = [[(math.sin(rad(a)) * (0.104 + 0.004 * math.sin(math.pi * k / 5)), math.cos(rad(a)) * (0.124 + 0.009 * math.sin(math.pi * k / 5)), 0.190 - k * 0.0215) for a in np.linspace(-78, 78, 17)] for k in range(6)]
    malha(j, 'vidro', vis, esp=0, lista=VIDROS, angulo=180)
    luz(j, AZUL, [(math.sin(rad(a)) * 0.110, math.cos(rad(a)) * 0.137, z) for a, z in ((-62, 0.124), (-44, 0.105), (-22, 0.0915), (0, 0.0905), (22, 0.0915), (44, 0.105), (62, 0.124))], 0.0025)
    # Máscara: focinho em cunha e bochechas.
    m = dict(A=(0.048, 0.134, 0.086), B=(0.094, 0.098, 0.112), C=(0.026, 0.166, 0.052), D=(0.024, 0.150, 0.004), E=(0.058, 0.118, 0.004), F=(0.066, 0.128, 0.050), G=(0.102, 0.052, 0.020), H=(0.112, 0.050, 0.100))
    pts = dict(m); pts.update({k.lower(): (-x, y, z) for k, (x, y, z) in m.items()})
    lado = ['ACF', 'CDEF', 'AFB', 'FEG', 'FGHB']
    poli(j, 'preto', pts, ['AaCc'.replace('Cc', 'cC'), 'CcdD'] + lado + [f.lower() for f in lado], esp=0.022, bisel=0.0032, angulo=9, parafusos=[(s * x, z, 0.0034) for s in (-1, 1) for x, z in ((0.052, 0.075), (0.098, 0.094), (0.034, 0.014))], frisos=[[(s * 0.088, 0.105), (s * 0.084, 0.05), (s * 0.09, 0.012)] for s in (-1, 1)])
    caixa(j, 'aco', (0, 0.160, 0.024), (0.034, 0.016, 0.012), (-72, 0, 0), 0.002, chanfro=0.004)
    malha(j, 'preto', volta([104, 128, 154, 206, 232, 256], (0.172, 0.112, 0.130, 0, 0), (0.1, 0.117, 0.138, 0, 0), (0.045, 0.108, 0.128, 0, 0), (0.008, 0.09, 0.108, 0, 0)), esp=0.016, bisel=0.0035, angulo=12,
          frisos=[[(0, 1.9), (3, 1.9)], [(0, 3.1), (3, 3.1)], [(1.2, 0), (1.2, 1.9)], [(1.2, 3.1), (1.2, 5)]], parafusos=[(0.4, 2.2), (0.4, 2.8), (2.5, 2.2), (2.5, 2.8), (1.6, 0.6), (1.6, 4.4)], rebaixos=[(1.5, 2.5, 0.036, 0.014, 0.0026), (0.75, 2.5, 0.04, 0.02, -0.0016)])
    for a in (-1, 1):
        d = V(a * 0.66, 0.74, -0.16); o = V(a * 0.060, 0.094, 0.040)
        torno(j, 'aco', [(0.027, 0), (0.027, 0.018), (0.0325, 0.021), (0.0325, 0.042), (0.0295, 0.046), (0.0235, 0.046), (0.0215, 0.041), (0.0135, 0.041), (0.012, 0.046), (0, 0.046)], o, d, 20)
        dd, i, k = base_de(d)
        for n in range(12):
            r = i * math.cos(n * math.pi / 6) + k * math.sin(n * math.pi / 6); p = o + r * 0.0325
            cano(j, 'preto', [p + dd * 0.0215, p + dd * 0.0415], 0.0034, 4, suave=1, tampas=(False, True))
        cano(j, 'borracha', [(a * 0.088, 0.085, 0.03), (a * 0.114, 0.04, 0.016), (a * 0.104, -0.03, 0.008), (a * 0.07, -0.062, -0.012)], 0.009, 6, suave=3)
        torno(j, 'preto', [(0.046, 0), (0.046, 0.014), (0.041, 0.020), (0.035, 0.020), (0.033, 0.0155), (0.027, 0.0155), (0.025, 0.022), (0.021, 0.025), (0.012, 0.025), (0.011, 0.020), (0, 0.020)], (a * 0.110, 0.018, 0.128), (a, 0.2, 0), 20)
        torno(j, 'aco', [(0.0098, 0.018), (0.0098, 0.025), (0.007, 0.027), (0, 0.027)], (a * 0.110, 0.018, 0.128), (a, 0.2, 0), 6)
    # Lanterna tática de um lado, tampa vermelha do outro.
    cano(j, 'aco', [(-0.126, 0.04, 0.15), (-0.133, 0.05, 0.222)], 0.0045, 6, suave=1); cano(j, 'preto', [(-0.134, 0.032, 0.15), (-0.14, 0.042, 0.215)], 0.0032, 6, suave=1)
    torno(j, 'aco', [(0, -0.034), (0.011, -0.034), (0.016, -0.027), (0.0195, -0.004), (0.0195, 0.013), (0.017, 0.016), (0.014, 0.016), (0.013, 0.010)], (-0.136, 0.052, 0.230), (-0.1, 1, 0), 18)
    torno(j, LAMPADA, [(0.0135, 0.010), (0.007, 0.0125), (0, 0.013)], (-0.136, 0.052, 0.230), (-0.1, 1, 0), 14, lista=LUZES)
    torno(j, 'vermelho', [(0.015, 0), (0.015, 0.017), (0.012, 0.021), (0, 0.021)], (0.112, 0.03, 0.206), (1, 0.25, 0.1), 16)


def quadril():
    j = 'corpo'
    malha(j, 'borracha', coluna([(0.055, 0.164, 0.1, 0), (0, 0.158, 0.106, -0.002), (-0.06, 0.112, 0.102, -0.004), (-0.11, 0.055, 0.075, 0), (-0.14, 0.02, 0.04, 0)], 8, 22, 0.1), True, 0, pingue=True, dobras=(0.004, -0.02, 0.1))
    P = [[(-w, y - 0.022, z), (-w * 0.6, y, z), (w * 0.6, y, z), (w, y - 0.022, z)] for z, w, y in ((0.018, 0.062, 0.118), (0.006, 0.070, 0.132), (-0.050, 0.066, 0.132), (-0.118, 0.034, 0.096), (-0.130, 0.026, 0.078))]
    malha(j, 'preto', P, esp=0.02, angulo=10, parafusos=[(1.3, 0.45), (1.3, 2.55), (2.6, 0.5), (2.6, 2.5)], frisos=[[(2, 0), (2, 3)]])
    P = [[(w, -y + 0.026, z), (w * 0.55, -y, z), (-w * 0.55, -y, z), (-w, -y + 0.026, z)] for z, w, y in ((0.022, 0.088, 0.118), (0.008, 0.100, 0.134), (-0.045, 0.092, 0.138), (-0.105, 0.046, 0.108), (-0.12, 0.034, 0.088))]
    malha(j, 'preto', P, esp=0.02, angulo=10, parafusos=[(1.3, 0.45), (1.3, 2.55), (2.4, 0.5), (2.4, 2.5)], frisos=[[(1.7, 0), (1.7, 3)]], rebaixos=[(1.3, 1.5, 0.045, 0.012, 0.002)])


def braco():
    j = 'ombro'
    malha(j, 'borracha', coluna([(0.085, 0.045, 0.055, 0), (0.03, 0.082, 0.090, 0), (-0.04, 0.086, 0.092, 0), (-0.12, 0.074, 0.081, 0), (-0.22, 0.062, 0.067, 0), (-0.315, 0.056, 0.060, 0)], 9, 18, 0.05, [(0, -0.15, 50, 0.07, 0.007), (180, -0.13, 50, 0.08, 0.007)]), True, 0, pingue=True, dobras=(0.0035, -0.29, 0.07))
    # Ombreira em cinco faixas.
    linha = [(-0.080, 0.106), (-0.03, 0.131), (0.032, 0.130), (0.080, 0.106), (0.115, 0.064), (0.133, 0.006), (0.139, -0.058), (0.131, -0.128)]
    col = [(-1, 0.24), (-0.95, 0.74), (-0.64, 0.96), (-0.22, 1), (0.22, 1), (0.64, 0.96), (0.95, 0.74), (1, 0.24)]
    for a, b, acab, e in ((0, 2, 'vermelho', 1), (2, 3, 'preto', 0.965), (3, 4, 'vermelho', 1), (4, 5, 'preto', 0.965), (5, 7, 'vermelho', 1)):
        P = [[(x * k * e, 0.132 * t * (0.86 + 0.14 * min(1, i / 2)), z * k * e if z > 0 else z + (0, 0.03 * (1 - k), 0.055 * (1 - k) + 0.012 * (abs(t) > 0.3))[max(i - 5, 0)]) for t, k in col[::-1]] for i, (x, z) in enumerate(linha) if a <= i <= b]
        n = b - a; largo = acab == 'vermelho'
        malha(j, acab, P, esp=0.02, bisel=0.0036, dentro=True, eixo=centro(0, 0, -0.02), angulo=16, parafusos=[(n * 0.5, 1.4), (n * 0.5, 5.6)] + ([(n - 0.25, 1.5), (n - 0.25, 5.5), (n - 0.2, 0.5), (n - 0.2, 6.5)] if b == 7 else []) if largo else [],
              frisos=[[(0, 2.5), (n, 2.5)], [(0, 4.5), (n, 4.5)]], rebaixos=[(0.55, 3.5, 0.04, 0.02, 0.0026)] if b in (4, 7) else [])
    malha(j, 'preto', volta(OITO, (-0.118, 0.076, 0.084, 0, 0), (-0.130, 0.084, 0.092, 0, 0), (-0.205, 0.081, 0.088, 0, 0, [0.012, 0, -0.01, -0.01, 0, 0.0, 0.012, 0.02]), (-0.222, 0.072, 0.078, 0, 0, [0.012, 0, -0.012, -0.012, 0, 0.0, 0.012, 0.02])), True, 0.012, 0.0032, True, angulo=14,
          parafusos=[(1.25, 0.2), (1.25, 2.8), (1.8, 0.2), (1.8, 2.8)], frisos=[[(0, 0.5), (3, 0.5)], [(0, 3), (3, 3)], [(1.55, 0.5), (1.55, 1.2), (1.8, 1.3), (1.8, 1.7), (1.55, 1.8), (1.55, 3)]], rebaixos=[(1.35, 1.5, 0.024, 0.016, 0.002), (1.5, 6, 0.03, 0.04, -0.0016)])


def antebraco():
    j = 'cotovelo'
    malha(j, 'borracha', coluna([(0.05, 0.053, 0.058, 0), (0, 0.058, 0.063, 0), (-0.1, 0.055, 0.06, 0), (-0.2, 0.048, 0.053, 0), (-0.3, 0.036, 0.041, 0)], 8, 16, 0.05), True, 0, pingue=True, dobras=(0.004, 0.0, 0.07))
    alto = [-0.055, 0.0, 0.026, 0.014, -0.004, -0.03, -0.05, -0.07]
    g = malha(j, 'vermelho', volta(OITO, (0.022, 0.071, 0.076, 0.002, 0, alto), (0.006, 0.079, 0.084, 0.003, 0, alto), (-0.085, 0.083, 0.087, 0.003, 0), (-0.175, 0.070, 0.074, 0.001, 0), (-0.250, 0.055, 0.059, 0, 0), (-0.262, 0.049, 0.053, 0, 0)), True, 0.013, 0.0036, True, angulo=9,
          parafusos=[(1.5, 0.12), (1.5, 2.85), (2.2, 0.15), (3.8, 0.2), (3.8, 2.8), (1.6, 4.5), (3.8, 4.5), (3.8, 6.5), (2.2, 6.5)], frisos=[[(1, 2.5), (2.4, 2.5), (2.8, 2.2), (5, 2.2)], [(2.5, 3), (2.5, 7)], [(1, 5), (5, 5)]], rebaixos=[(3, 5.5, 0.022, 0.03, 0.002)])
    luz(j, AZUL, [g.em(r, c, 0.0022)[0] for r, c in ((1.15, 1.75), (1.7, 1.75), (2.0, 1.68), (2.35, 1.3), (3.0, 1.32), (4, 1.35))], 0.0034)
    torno(j, 'vermelho', [(0.046, 0), (0.053, 0.003), (0.053, 0.015), (0.046, 0.018)], (0, 0, -0.284), (0, 0, 1), 14)
    # Luva: palma, dedos em três partes e placa nas costas da mão.
    P = [[(x * w + dx, y * l + 0.0, z) for x, y in ((-1, -0.7), (-0.7, -1), (0.7, -1), (1, -0.7), (1, 0.7), (0.7, 1), (-0.7, 1), (-1, 0.7))] for z, w, l, dx in ((-0.268, 0.030, 0.036, 0), (-0.305, 0.029, 0.040, 0), (-0.345, 0.027, 0.049, 0.001), (-0.378, 0.022, 0.050, 0.003), (-0.388, 0.014, 0.044, 0.002))]
    malha(j, 'borracha', P, True, 0, 0.003, tampas=(False, True), angulo=40, dobras=(0.0016, -0.28, 0.03))
    for i in range(4):
        y = 0.037 - i * 0.0245; k = (0.92, 1, 0.94, 0.8)[i]; e = 1.06
        p = [(0.003, y, -0.374), (0.004, y * e, -0.374 - 0.036 * k), (-0.006, y * e, -0.374 - 0.062 * k), (-0.026, y * e, -0.374 - 0.080 * k), (-0.036, y * e, -0.374 - 0.082 * k)]
        cano(j, 'borracha', p, [0.0135, 0.0132, 0.0122, 0.0108, 0.007], 6, suave=1, tampas=(False, True))
        caixa(j, 'preto', (0.014, y * 1.03, -0.392), (0.024, 0.018, 0.010), (0, 86, 0), 0.0016, chanfro=0.004)
        caixa(j, 'preto', (0.011, y * e, -0.374 - 0.047 * k), (0.018, 0.016, 0.008), (0, 112, 0), 0.0014, chanfro=0.0035)
    cano(j, 'borracha', [(0, 0.034, -0.312), (-0.010, 0.054, -0.342), (-0.020, 0.062, -0.368), (-0.032, 0.062, -0.388)], [0.016, 0.0145, 0.0128, 0.009], 6, suave=1, tampas=(False, True))
    caixa(j, 'preto', (0.034, 0, -0.334), (0.078, 0.078, 0.020), (0, 88, 0), 0.0028, chanfro=0.013, frisos=[[(1, 0.5), (1, 0.6)]])


def coxa():
    j = 'coxa'
    malha(j, 'borracha', coluna([(0.075, 0.074, 0.09, 0), (0, 0.1, 0.113, 0), (-0.12, 0.097, 0.108, 0), (-0.27, 0.080, 0.086, 0), (-0.36, 0.068, 0.073, 0), (-0.43, 0.062, 0.067, 0)], 11, 20, 0.05, [(10, -0.14, 45, 0.09, 0.006), (180, -0.2, 45, 0.08, 0.006)]), True, 0, pingue=True, dobras=(0.0045, -0.38, 0.09))
    a = [-46, -14, 26, 66, 104, 134]
    alto, baixo = [-0.135, -0.075, -0.022, 0.012, 0.016, -0.012], [0.0, -0.012, -0.004, -0.014, -0.010, 0.03]
    malha(j, 'vermelho', volta(a, (0.042, 0.106, 0.118, 0, 0, alto), (0.028, 0.116, 0.129, 0, 0, alto), (-0.105, 0.122, 0.132, 0.001, 0, [-0.075, -0.045, -0.01, 0, 0, 0]), (-0.215, 0.112, 0.119, 0.001, 0, [-0.02, -0.01, 0, 0, 0, 0]), (-0.302, 0.095, 0.099, 0, 0, baixo), (-0.314, 0.087, 0.091, 0, 0, baixo)),
          esp=0.02, bisel=0.0045, dentro=True, angulo=10, parafusos=[(1.25, 0.25), (1.25, 1.75), (1.2, 3.5), (2.5, 0.2), (3.75, 0.2), (3.75, 1.6), (3.75, 3.2), (3.7, 4.7), (2, 4.7), (1.3, 4.6)],
          frisos=[[(1, 2.35), (2, 2.35), (2.3, 2.6), (3.2, 2.6), (3.5, 2.35), (5, 2.35)], [(2.3, 2.6), (2.3, 5)], [(3.2, 2.6), (3.2, 5)], [(2, 0), (2, 1)]], rebaixos=[(1.6, 3.5, 0.045, 0.04, -0.0018), (2.75, 3.5, 0.045, 0.06, 0.0022), (3.7, 3.9, 0.02, 0.026, 0.003)])
    luz(j, AZUL, [(math.sin(rad(b)) * r, math.cos(rad(b)) * r * 1.02, z) for b, r, z in ((-58, 0.113, -0.150), (-54, 0.112, -0.195), (-52, 0.1075, -0.250))], 0.0026)
    malha(j, 'vermelho', volta([-82, -52, -24], (-0.262, 0.094, 0.1, 0, 0, [-0.03, -0.018, 0.0]), (-0.330, 0.089, 0.094, 0, 0, [0.0, -0.012, -0.018])), esp=0.018, bisel=0.0035, parafusos=[(0.5, 0.3), (0.5, 1.5)])
    malha(j, 'preto', volta([144, 170, 200, 230, 258], (-0.045, 0.108, 0.120, 0, 0, [0, 0.01, 0.004, -0.02, -0.03]), (-0.165, 0.107, 0.118, 0, 0)), esp=0.016, bisel=0.0035, angulo=16, parafusos=[(0.2, 0.3), (0.8, 0.3), (0.8, 3.7), (0.25, 3.6)], frisos=[[(0, 2), (1, 2)]], rebaixos=[(0.35, 1.4, 0.05, 0.016, 0.0024)])
    malha(j, 'preto', volta([140, 170, 200, 230, 262], (-0.172, 0.105, 0.116, 0, 0), (-0.300, 0.086, 0.093, 0, 0, [0.03, 0, -0.012, -0.01, 0.0]), (-0.312, 0.079, 0.086, 0, 0, [0.03, 0, -0.012, -0.01, 0.0])), esp=0.016, bisel=0.0035, angulo=16, parafusos=[(0.15, 0.3), (0.9, 0.8), (0.9, 3.7), (0.15, 3.7)], frisos=[[(0, 2.2), (0.5, 2.2), (0.6, 1.8), (2, 1.8)]], rebaixos=[(0.5, 2.8, 0.03, 0.045, 0.0024)])
    malha(j, 'preto', volta([264, 288, 306], (-0.125, 0.106, 0.117, 0, 0, [0, 0, -0.02]), (-0.205, 0.101, 0.111, 0, 0, [0, -0.012, -0.03])), esp=0.012, parafusos=[(0.5, 0.4), (0.5, 1.6)])


def canela():
    j = 'joelho'
    malha(j, 'borracha', coluna([(0.06, 0.063, 0.069, 0), (0, 0.067, 0.074, 0), (-0.14, 0.073, 0.084, -0.010), (-0.3, 0.057, 0.065, -0.004), (-0.44, 0.048, 0.054, 0)], 9, 18, 0.05), True, 0, pingue=True, dobras=(0.004, 0.0, 0.08))
    m = dict(A=(0.040, 0.086, 0.094), B=(0.062, 0.070, 0.040), C=(0.064, 0.066, -0.032), D=(0.036, 0.090, -0.094), E=(0.034, 0.120, 0.048), F=(0.040, 0.118, -0.050))
    pts = dict(m); pts.update({k.lower(): (-x, y, z) for k, (x, y, z) in m.items()}); lado = ['AEB', 'BEFC', 'CFD']
    poli(j, 'preto', pts, ['AaeE', 'EefF', 'FfdD'] + lado + [f.lower() for f in lado], esp=0.03, bisel=0.0045, angulo=9, parafusos=[(s * x, z) for s in (-1, 1) for x, z in ((0.050, 0.052), (0.053, -0.040), (0.026, -0.078))], frisos=[[(-0.036, 0.0), (0.036, 0.0)]], rebaixos=[(0, 0.066, 0.034, 0.010, 0.002)])
    for a in (-1, 1):
        torno(j, 'aco', ELO, (a * 0.069, -0.006, 0), (a, 0, 0), 18)
        torno(j, 'aco', [(r * 0.72, h) for r, h in ELO], (a * 0.060, -0.004, -0.408), (a, 0, 0), 14)
    f = [-86, -52, -19, 19, 52, 86]; alto = [0.0, 0.018, -0.026, -0.026, 0.018, 0.0]; baixo = [0.012, 0.002, -0.014, -0.014, 0.002, 0.012]
    malha(j, 'vermelho', volta(f, (-0.052, 0.080, 0.090, 0, 0.002, alto), (-0.066, 0.090, 0.101, 0, 0.002, alto), (-0.165, 0.092, 0.100, 0, 0.0, [0, 0, 0.012, 0.012, 0, 0]), (-0.275, 0.078, 0.086, 0, 0), (-0.366, 0.068, 0.078, 0, 0.002, baixo), (-0.380, 0.062, 0.071, 0, 0.002, baixo)), esp=0.018, bisel=0.0042, dentro=True, angulo=10,
          parafusos=[(1.35, 0.5), (1.35, 4.5), (1.3, 2.2), (1.3, 2.8), (3.8, 0.6), (3.8, 4.4), (3.85, 2.2), (3.85, 2.8)], frisos=[[(1, 1.6), (1.8, 1.6), (2.1, 1.85), (5, 1.85)], [(1, 3.4), (1.8, 3.4), (2.1, 3.15), (5, 3.15)], [(3.4, 0), (3.4, 1.85)], [(3.4, 3.15), (3.4, 5)]])
    for a in (-1, 1):
        s = malha(j, 'preto', volta([a * 88, a * 106, a * 128], (-0.150, 0.088, 0.098, 0, -0.002, [-0.03, 0.0, 0.01]), (-0.365, 0.066, 0.076, 0, 0)), esp=0.014, parafusos=[(0.85, 1.5)], rebaixos=[(0.45, 1.3, 0.018, 0.05, 0.002)])
        luz(j, AZUL, [s.em(r, c, 0.0025)[0] for r, c in ((0.02, 1.15), (0.24, 0.42), (0.88, 0.42))], 0.0032)
        malha(j, 'vermelho', volta([a * 90, a * 114, a * 142], (-0.048, 0.085, 0.100, 0, -0.004, [-0.006, 0.008, 0.012]), (-0.110, 0.094, 0.110, 0, -0.006), (-0.142, 0.089, 0.105, 0, -0.006, [-0.02, 0.0, -0.012])), esp=0.018, bisel=0.0038, angulo=14, parafusos=[(0.7, 0.5), (0.7, 1.5)])
    P = volta([140, 160, 200, 220], (-0.022, 0.085, 0.088, 0, -0.004), (-0.05, 0.100, 0.112, 0, -0.008), (-0.135, 0.104, 0.120, 0, -0.012), (-0.33, 0.074, 0.084, 0, -0.004), (-0.352, 0.068, 0.074, 0, -0.002))
    malha(j, 'preto', P, esp=0.02, bisel=0.0042, angulo=10, parafusos=[(1.6, 0.5), (1.6, 2.5), (2.85, 1.2), (2.85, 1.8)], frisos=[[(2, 0), (2, 3)], [(1, 1.5), (2, 1.5)]], rebaixos=[(2.45, 1.5, 0.026, 0.05, 0.0024)])
    malha(j, 'vermelho', volta([96, 124, 152, 180, 208, 236, 264], (-0.362, 0.072, 0.083, 0, 0), (-0.402, 0.068, 0.078, 0, 0)), esp=0.016, bisel=0.0035, parafusos=[(0.5, 1.5), (0.5, 4.5)])
    torno(j, 'aco', [(0.016, 0), (0.023, 0.004), (0.027, 0.030), (0.024, 0.032), (0.017, 0.012), (0, 0.012)], (0, -0.1, -0.325), (0, -0.15, -1), 14)


def bota():
    j = 'tornozelo'
    malha(j, 'borracha', coluna([(0.05, 0.054, 0.060, 0), (0, 0.062, 0.070, -0.004), (-0.05, 0.064, 0.078, -0.006), (-0.09, 0.060, 0.080, -0.006)], 6, 16), True, 0, pingue=True, dobras=(0.0035, 0.0, 0.05))
    ys = [-0.122, -0.110, -0.070, -0.010, 0.045, 0.095, 0.140, 0.180, 0.208, 0.222]
    ws, hs = [0.036, 0.052, 0.063, 0.062, 0.064, 0.070, 0.075, 0.070, 0.054, 0.030], [0.060, 0.090, 0.122, 0.128, 0.104, 0.074, 0.062, 0.054, 0.042, 0.024]

    def arco(lista, folga=0.0, col=((-1, 0), (-1.04, 0.42), (-0.86, 0.80), (-0.42, 1), (0.42, 1), (0.86, 0.80), (1.04, 0.42), (1, 0)), corte=0.0):
        P = []
        for y in lista:
            w, h = np.interp(y, ys, ws) + folga, np.interp(y, ys, hs) + folga
            P.append([(w * a, y + corte * (b - 0.5), -0.118 + h * b) for a, b in col])
        return P
    meio = lambda c: V(0, min(max(c[1], -0.06), 0.15), -0.1)
    malha(j, 'borracha', arco(ys), esp=0, eixo=meio, angulo=50, dobras=(0.0022, -0.02, 0.05))
    # Biqueira lisa, calcanhar, cinta de aço, laterais e cadarço.
    malha(j, 'vermelho', arco([0.118, 0.130, 0.160, 0.190, 0.214, 0.230], 0.008), esp=0.012, bisel=0.004, eixo=meio, angulo=24, tampas=(False, True))
    malha(j, 'vermelho', arco([-0.130, -0.116, -0.090, -0.050], 0.008, corte=0.03), esp=0.012, bisel=0.0035, eixo=meio, angulo=24, tampas=(True, False), parafusos=[(2.4, 0.9), (2.4, 6.1)], frisos=[[(1, 1.4), (3, 1.4)], [(1, 5.6), (3, 5.6)]])
    malha(j, 'aco', arco([0.012, 0.018, 0.048, 0.054], 0.014, ((-1.03, 0.30), (-1.0, 0.55), (-0.84, 0.82), (-0.42, 1), (0.42, 1), (0.84, 0.82), (1.0, 0.55), (1.03, 0.30)), corte=0.05), esp=0.014, bisel=0.003, eixo=meio, angulo=20, parafusos=[(1.5, 1.6), (1.5, 5.4), (1.5, 0.5), (1.5, 6.5)], frisos=[[(0, 2.4), (3, 2.4)], [(0, 4.6), (3, 4.6)]])
    for a in (0, 1):
        col = [(-1.02, 0.02), (-1.06, 0.40), (-0.90, 0.74)]; col = col if a else [(-x, b) for x, b in col]
        malha(j, 'preto', arco([0.060, 0.110], 0.005, col), esp=0.008, eixo=meio, parafusos=[(0.25, 1.7, 0.003), (0.75, 1.7, 0.003)])
    for y in (0.070, 0.084, 0.098, 0.111):
        h = -0.118 + np.interp(y, ys, hs) + 0.004; w = np.interp(y, ys, ws)
        cano(j, 'sola', [(-w * 0.72, y + 0.003, h - 0.012), (-w * 0.3, y, h), (w * 0.3, y, h), (w * 0.72, y + 0.003, h - 0.012)], 0.0036, 4, suave=1)
    s = np.array([(-0.050, -0.128), (0.050, -0.128), (0.068, -0.105), (0.070, -0.060), (0.064, -0.010), (0.072, 0.050), (0.084, 0.110), (0.082, 0.170), (0.062, 0.214), (0.034, 0.232), (-0.034, 0.232), (-0.062, 0.214), (-0.082, 0.170), (-0.084, 0.110), (-0.072, 0.050), (-0.064, -0.010), (-0.070, -0.060), (-0.068, -0.105)])
    P = [[(x * k, y0 * k + 0.002, z) for x, y0 in s] for z, k in ((-0.106, 0.95), (-0.111, 1), (-0.124, 1), (-0.127, 0.97), (-0.1385, 0.97), (-0.1405, 0.95))]
    malha(j, 'sola', P, True, 0, 0.0025, eixo=lambda c: V(0, min(max(c[1], -0.06), 0.16), c[2]), tampas=(True, True), angulo=35, rebaixos=[(3.5, c, 0.009, 0.02, 0.004) for c in np.arange(0.5, 18, 1)] + [(3.5, c, 0.008, 0.02, 0.004) for c in (3.0, 4.0, 5.0, 6.0, 12.0, 13.0, 14.0, 15.0)])


def painel():
    j = 'painel'
    lamina(j, 'preto', [(-0.052, 0), (0.054, 0), (0.068, 0.11), (0.056, 0.40), (0.030, 0.52), (-0.004, 0.50), (-0.040, 0.40), (-0.064, 0.13)], 0, 0.014, 0.010, frisos=[[(3, 0), (3, 0.1)]])
    lamina(j, 'preto', [(0.004, 0.16), (0.040, 0.14), (0.050, 0.42), (0.022, 0.572), (-0.004, 0.58), (-0.018, 0.50)], -0.010, 0.012, 0.007)
    lamina(j, 'vermelho', [(-0.068, 0.15), (-0.026, 0.17), (-0.010, 0.44), (-0.026, 0.54), (-0.044, 0.52), (-0.058, 0.36)], -0.009, 0.014, 0.007)
    lamina(j, 'vermelho', [(-0.066, 0.17), (-0.030, 0.19), (-0.016, 0.42), (-0.030, 0.50), (-0.056, 0.36)], 0.009, 0.010, 0.006)
    lamina(j, 'aco', [(-0.040, 0.02), (0.040, 0.02), (0.046, 0.10), (0.020, 0.13), (-0.024, 0.13), (-0.046, 0.10)], 0, 0.026, 0.006)
    luz(j, AZUL, [(-0.012, -0.0165, 0.20), (0.000, -0.0165, 0.45)], 0.0028)


for montar in (tronco, costas, capacete, quadril, braco, antebraco, coxa, canela, bota, painel): montar()
# ---- Montagem -----------------------------------------------------------------------------------------
def srgb(h): c = np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]); return np.where(c < 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def limpar():
    velha = bpy.data.collections.get('Carcará')
    if velha:
        for o in list(velha.all_objects): bpy.data.objects.remove(o)
        for c in list(velha.children): bpy.data.collections.remove(c)
        bpy.data.collections.remove(velha)
    if not bpy.data.filepath and '__file__' in globals() and bpy.app.background:
        for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    nova = bpy.data.collections.new('Carcará'); bpy.context.scene.collection.children.link(nova); return nova


def material(nome, cor=(0.1, 0.1, 0.1), rug=0.5, metal=0.0, brilho=None):
    m = bpy.data.materials.get(nome)
    if m: bpy.data.materials.remove(m)
    m = bpy.data.materials.new(nome); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*cor, 1); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    if brilho: b.inputs['Emission Color'].default_value = (*brilho, 1); b.inputs['Emission Strength'].default_value = 1
    return m


def objeto(nome, partes, mats, colecao, bisel=True, cor=False):
    v, f, uv, mi, liso = [], [], [], [], []
    for s in partes:
        n = len(v); v += [tuple(p) for p in s.v]; f += [[i + n for i in q] for q in s.f]
        for k, w in enumerate(s.uv): uv += [s.lugar(p, k) for p in w]; mi.append(mats[1](s))
    me = bpy.data.meshes.new(nome); me.from_pydata(v, [], f); me.uv_layers.new(name='UVMap').data.foreach_set('uv', np.array(uv, np.float32).ravel())
    for m in mats[0]: me.materials.append(m)
    me.polygons.foreach_set('material_index', mi); me.polygons.foreach_set('use_smooth', [True] * len(f)); me.update(calc_edges=True)
    # Só as quinas da face de fora recebem bisel; as de dentro ficam vivas.
    ladoN = {}
    for p in me.polygons:
        for e in p.edge_keys: ladoN.setdefault(e, []).append(p.index)
    limite, larg, dentro = [], [], []
    for s in partes: limite += [s.angulo] * len(s.f); larg += [s.bisel] * len(s.f); dentro += [k in s.dentro for k in range(len(s.f))]
    pesos, vivas = [], []
    for e in me.edges:
        l = ladoN.get(e.key, []); p = 0; viva = False
        if len(l) == 2:
            a = math.degrees(me.polygons[l[0]].normal.angle(me.polygons[l[1]].normal, 0)); q = dentro[l[0]] or dentro[l[1]]
            if a > limite[l[0]]: p = 0 if q else larg[l[0]] / BISEL; viva = q
        pesos.append(p); vivas.append(viva)
    me.attributes.new('bevel_weight_edge', 'FLOAT', 'EDGE').data.foreach_set('value', pesos); me.attributes.new('sharp_edge', 'BOOLEAN', 'EDGE').data.foreach_set('value', vivas)
    if cor:
        c = me.color_attributes.new('Luz', 'FLOAT_COLOR', 'POINT'); vals = []
        for s in partes: vals += [(*(np.array(s.acab(p) if callable(s.acab) else s.acab) / 10), 1) for p in s.v]
        c.data.foreach_set('color', np.array(vals, np.float32).ravel()); me.color_attributes.active_color = c
    todas = {id(s): n for n, s in enumerate(PARTES)}; ids = []
    for s in partes: ids += [-1 if s.copia or getattr(s, 'igual', None) else todas.get(id(s), -1)] * len(s.f)
    ids = [-1 if k else i for i, k in zip(ids, dentro)]; me.attributes.new('parte', 'INT', 'FACE').data.foreach_set('value', ids)
    o = bpy.data.objects.new(nome, me); colecao.objects.link(o)
    if bisel:
        m = o.modifiers.new('Bisel', 'BEVEL'); m.limit_method = 'WEIGHT'; m.width = BISEL; m.segments = 1; m.harden_normals = True; m.use_clamp_overlap = True; m.material = len(mats[0]) - 1; m.miter_outer = 'MITER_SHARP'
        g = bpy.context.evaluated_depsgraph_get(); novo = bpy.data.meshes.new_from_object(o.evaluated_get(g)); o.modifiers.clear(); o.data = novo; novo.name = nome
    return o
UNICAS, _unicas = [], set()


def arrumar():
    """Coloca as ilhas na folha de textura, na maior escala que couber. Peças iguais dividem a mesma ilha."""
    vistas = {}
    for s in PARTES:
        if s.copia: continue
        k = (s.junta, s.acab, len(s.f), tuple(np.round(np.concatenate([np.array(w).ravel() for w in s.uv[:12]]), 4))) if not s.marcas else id(s)
        if k in vistas: s.igual = vistas[k]; continue
        vistas[k] = s; UNICAS.append(s)
        p = np.concatenate([np.array(w) for i, w in enumerate(s.uv) if i not in s.dentro]); s.lo = p.min(0); s.tam = (p.max(0) - s.lo) * s.escala; s.deitar = s.tam[1] > s.tam[0]
        if s.deitar: s.tam = s.tam[::-1]
    ordem = sorted(UNICAS, key=lambda s: -s.tam[1])

    def cabe(lado):
        N = 512; folga = lado * 4 / TEXTURA; q = lado / N; alto = np.zeros(N); alto[:int(0.012 * N) + 2] = lado * 0.013
        for s in ordem:
            n = int(np.ceil((s.tam[0] + folga * 2) / q))
            if n > N: return False
            topo = np.lib.stride_tricks.sliding_window_view(alto, n).max(1); x = int(np.argmin(topo)); y = topo[x]
            if y + s.tam[1] + folga * 2 > lado: return False
            s.lugar0 = (x * q + folga, y + folga); alto[x:x + n] = y + s.tam[1] + folga * 2
        return True
    _unicas.update(UNICAS); lado = 0.5
    while not cabe(lado): lado *= 1.01
    for s in UNICAS: s.lado = lado
    return lado


def lugar(s, p, face):
    o = s.copia or s; o = o.igual or o
    if face in s.dentro: return (0.006, 0.006)
    if o not in _unicas: return (0.0, 0.0)
    a, b = np.subtract(p, o.lo) * o.escala
    if o.deitar: a, b = o.tam[0] - b, a
    return ((o.lugar0[0] + a) / o.lado, (o.lugar0[1] + b) / o.lado)


Parte.lugar = lugar
suave = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
_mesa = np.random.default_rng(7).random(1 << 16).astype(np.float32)


def ruido(p):
    """Ruído suave de 0 a 1 em 3D."""
    i = np.floor(p).astype(np.int64); f = (p - i).astype(np.float32); f = f * f * (3 - 2 * f); r = 0
    for k in range(8):
        d = np.array([k & 1, k >> 1 & 1, k >> 2 & 1]); q = i + d
        w = np.prod(np.where(d, f, 1 - f), axis=-1); r = r + w * _mesa[(q[..., 0] * 73856093 ^ q[..., 1] * 19349663 ^ q[..., 2] * 83492791) & 0xffff]
    return r


def borrar(a, n):
    for eixo in (0, 1):
        s = a.copy()
        for k in range(1, n + 1): s += np.roll(a, k, eixo) + np.roll(a, -k, eixo)
        a = s / (2 * n + 1)
    return a


def rasterizar(objs, T):
    """Para cada ponto da textura: posição na peça, qual peça é e se está numa quina."""
    pos = np.zeros((T, T, 3), np.float32); qual = np.full((T, T), -1, np.int32); quina = np.zeros((T, T), np.float32)
    for o in objs:
        me = o.data; me.calc_loop_triangles(); n = len(me.loop_triangles)
        l = np.zeros(n * 3, np.int32); me.loop_triangles.foreach_get('loops', l); pi = np.zeros(n, np.int32); me.loop_triangles.foreach_get('polygon_index', pi)
        uv = np.zeros(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)[l].reshape(-1, 3, 2) * T - 0.5
        vi = np.zeros(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', vi); co = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)[vi[l]].reshape(-1, 3, 3)
        parte = np.zeros(len(me.polygons), np.int32); me.attributes['parte'].data.foreach_get('value', parte); mat = np.zeros(len(me.polygons), np.int32); me.polygons.foreach_get('material_index', mat)
        for t in range(n):
            q = parte[pi[t]]
            if q < 0: continue
            a, b, c = uv[t]; x0, y0 = np.maximum(np.floor(uv[t].min(0)).astype(int), 0); x1, y1 = np.minimum(np.ceil(uv[t].max(0)).astype(int) + 1, T)
            det = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
            if abs(det) < 1e-9: continue
            X, Y = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1))
            w1 = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / det; w2 = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / det
            e = -0.02; m = (w1 >= e) & (w2 >= e) & (w1 + w2 <= 1 - e)
            p = co[t, 0] + (co[t, 1] - co[t, 0]) * w1[..., None] + (co[t, 2] - co[t, 0]) * w2[..., None]
            pos[Y[m], X[m]] = p[m]; qual[Y[m], X[m]] = q; quina[Y[m], X[m]] = mat[pi[t]]
    return pos, qual, quina


def espalhar(a, vale, n=6):
    """Estende as cores para fora das ilhas, para não vazar o fundo nas emendas."""
    a = a.copy(); vale = vale.copy()
    for _ in range(n):
        s = np.zeros_like(a); k = np.zeros(vale.shape, np.float32)
        for d, e in ((1, 0), (-1, 0), (1, 1), (-1, 1)): m = np.roll(vale, d, e); s += np.roll(a, d, e) * (m if a.ndim == 2 else m[..., None]); k += m
        novo = ~vale & (k > 0); a[novo] = s[novo] / (k[novo] if a.ndim == 2 else k[novo][:, None]); vale |= novo
    return a


def imagem(nome, dados, cor=True):
    T = dados.shape[0]; v = bpy.data.images.get(nome)
    if v: bpy.data.images.remove(v)
    i = bpy.data.images.new(nome, T, T, alpha=False, is_data=not cor); q = np.ones((T, T, 4), np.float32); q[..., :3] = np.clip(dados, 0, 1)
    if cor: q[..., :3] = np.where(q[..., :3] < 0.0031308, q[..., :3] * 12.92, 1.055 * np.maximum(q[..., :3], 1e-9) ** (1 / 2.4) - 0.055)
    i.pixels.foreach_set(q.ravel()); i.pack(); return i


def assar(objs, tipo, T, amostras):
    """Sombra de contato ou luz azul derramada, calculadas pelo Cycles sobre a armadura montada."""
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = amostras; sc.cycles.use_denoising = False
    i = bpy.data.images.new('assado', T, T, float_buffer=True, is_data=True); m = material('assar', (0.8, 0.8, 0.8), 1); n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = i; m.node_tree.nodes.active = n
    velhos = []
    for o in objs: velhos.append(list(o.data.materials)); [o.data.materials.__setitem__(k, m) for k in range(len(o.data.materials))]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    w = sc.world; novo = bpy.data.worlds.new('assar'); novo.use_nodes = True; novo.node_tree.nodes['Background'].inputs[1].default_value = 0; novo.light_settings.distance = 0.22; sc.world = novo
    if tipo == 'AO': bpy.ops.object.bake(type='AO', margin=0)
    else: bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT'}, margin=0)
    sc.world = w; bpy.data.worlds.remove(novo)
    a = np.zeros(T * T * 4, np.float32); i.pixels.foreach_get(a); bpy.data.images.remove(i)
    for o, v in zip(objs, velhos): [o.data.materials.__setitem__(k, x) for k, x in enumerate(v)]
    return a.reshape(T, T, 4)[..., :3]


def pintar(objs, lado):
    T = TEXTURA; px = T / lado; t0 = time.time(); pos, qual, quina = rasterizar(objs, T); vale = qual >= 0; print(f'  mapa de posições {time.time() - t0:.0f} s, {px:.0f} pontos por metro')
    alt = np.zeros((T, T), np.float32); suj = np.zeros((T, T), np.float32)
    cor = np.zeros((T, T, 3), np.float32); rug = np.full((T, T), 0.8, np.float32); met = np.zeros((T, T), np.float32); gasta = np.zeros((T, T), np.float32); mole = np.zeros((T, T), bool); borr = np.zeros((T, T), bool); esc = np.ones((T, T), np.float32)
    for n, s in enumerate(PARTES):
        if s.copia or s.igual: continue
        x0, y0 = [max(int(v / lado * T) - 3, 0) for v in s.lugar0]; x1, y1 = [int((a + b) / lado * T) + 4 for a, b in zip(s.lugar0, s.tam)]; j = np.s_[y0:y1, x0:x1]; m = qual[j] == n; p = pos[j]
        c, r, me, g = ACABAMENTOS[s.acab]; cor[j][m] = srgb(c); rug[j][m] = r; met[j][m] = me; gasta[j][m] = g; esc[j][m] = s.escala; mole[j] |= m & (g == 0); borr[j] |= m & (s.acab == 'borracha')
        h, d = alt[j], suj[j]
        for q in s.marcas:
            if q[0] == 'parafuso':
                i, r = p - q[1], q[2]; dist = np.linalg.norm(i, axis=-1)
                b = np.argmin(np.where(m, dist, 9)); q3 = i.reshape(-1, 3)[b]
                # Direções da peça na textura, para desenhar o sextavado.
                yy, xx = np.unravel_index(b, m.shape); Y, X = np.mgrid[0:m.shape[0], 0:m.shape[1]]; ang = np.arctan2(Y - yy, X - xx); hexa = dist * np.cos(np.mod(ang, math.pi / 3) - math.pi / 6)
                anel = suave(r * 0.86, r, dist) * suave(r * 1.5, r * 1.15, dist); cab = suave(r, r * 0.8, dist) * 0.0006; furo = suave(r * 0.55, r * 0.42, hexa)
                h += m * (cab - anel * 0.0013 - furo * 0.0011); d[:] = np.maximum(d, m * np.maximum(anel, furo))
            elif q[0] == 'friso':
                dist = np.full(m.shape, 9.0)
                for a, b in zip(q[1][:-1], q[1][1:]):
                    ab = b - a; l = ab @ ab
                    if l < 1e-12: continue
                    k = np.clip((p - a) @ ab / l, 0, 1); dist = np.minimum(dist, np.linalg.norm(p - a - k[..., None] * ab, axis=-1))
                k = suave(0.0017, 0.0006, dist) * m; h -= k * 0.0012; d[:] = np.maximum(d, k)
            elif q[0] == 'rebaixo':
                _, o, i, w, L, A, f = q; e = np.maximum(np.abs((p - o) @ i) - L / 2, np.abs((p - o) @ w) - A / 2); k = suave(0.0008, -0.0008, e) * m * (np.linalg.norm(p - o, axis=-1) < max(L, A))
                h -= k * f; d[:] = np.maximum(d, (k * 0.45 * (f > 0) + suave(0.0018, 0, np.abs(e)) * 0.55) * m)
        if s.dobras:
            a, z0, lz = s.dobras; q = p[m]; w = ruido(q * 13) * 2.4 + ruido(q * 31) * 0.8
            r1 = 1 - np.abs(2 * ruido(np.stack([q[:, 0] * 9, q[:, 1] * 9, q[:, 2] * 55 + w * 1.6], 1)) - 1); r2 = 1 - np.abs(2 * ruido(np.stack([q[:, 0] * 22 + 7, q[:, 1] * 22, q[:, 2] * 105 + w * 2.2], 1)) - 1)
            f = 1.7 * a * (0.45 + 0.75 * np.exp(-((q[:, 2] - z0) / lz) ** 2)); h[m] += f * (r1 ** 2 + 0.4 * r2 ** 2); d[m] = np.maximum(d[m], 0.75 * (1 - suave(0.0, 0.55, r1 * 0.75 + r2 * 0.25)))
    P = pos + np.array([0, 0, 0], np.float32); v = vale
    n = lambda f, o=0: (lambda a: (a.__setitem__(v, ruido(P[v] * f + o)), a)[1])(np.zeros((T, T), np.float32))
    fino, grao, medio, nuvem = n(900), n(260), n(75, 3), n(17, 5); print(f'  relevo {time.time() - t0:.0f} s')
    # Riscos finos no metal.
    rng = np.random.default_rng(3); N = 9000; risco = np.zeros((T, T), np.float32); L = (0.004 + rng.random(N) ** 3 * 0.05) * px; a = rng.random(N) * 2.4 - 1.2; x, y = rng.random((2, N)) * T; f = 0.2 + rng.random(N) ** 6 * 0.8
    for k in range(int(L.max())):
        ok = k < L; q = (np.mod(y + np.sin(a) * k, T).astype(int)[ok], np.mod(x + np.cos(a) * k, T).astype(int)[ok]); np.maximum.at(risco, q, (f * np.sin(math.pi * (k + 0.5) / L))[ok])
    risco *= ~mole & v
    # Tinta gasta nas quinas: metal nu com um contorno de fundo escuro.
    q = borrar(quina * v, 2); q = np.maximum(quina * 0.85, q); g = gasta * (0.30 * medio + 0.30 * grao + 0.15 * fino + 0.60 * nuvem)
    nu = suave(0.75, 0.83, g + q * 0.08) * suave(0.35, 0.8, q); fundo = suave(0.58, 0.80, g + q * 0.12) * suave(0.03, 0.30, q) * (1 - nu); nu = np.maximum(nu, suave(0.55, 0.95, risco) * 0.45 * (gasta > 0))
    luz_ = assar(objs, 'LUZ', T // 2, AMOSTRAS); ao = assar(objs, 'AO', T // 2, AMOSTRAS)[..., 0]; print(f'  sombras e luz {time.time() - t0:.0f} s')
    dobra = lambda a: np.repeat(np.repeat(a, 2, 0), 2, 1); metade = v[::2, ::2] & v[1::2, 1::2]
    ao = np.clip(borrar(dobra(espalhar(ao, metade, 5)), 1), 0, 1); azul = np.clip(luz_[..., 2], 0, None)
    azul = borrar(espalhar(azul, metade, 5), 1)
    base = cor * (0.82 + 0.36 * nuvem * 0.5 + 0.18 * medio)[..., None] * (1 - 0.45 * fundo)[..., None]
    base *= (1 + 0.35 * q * (gasta > 0))[..., None]; base = base * (1 - nu)[..., None] + np.array([0.21, 0.21, 0.22]) * nu[..., None]; base *= (1 - 0.82 * suj)[..., None] * (0.55 + 0.45 * ao)[..., None]
    rug = np.clip(rug + (medio - 0.5) * 0.16 + (nuvem - 0.5) * 0.18 + (grao - 0.5) * 0.10 + suj * 0.3 + (1 - ao) * 0.18, 0.1, 1); rug = rug * (1 - nu) + (0.30 + 0.2 * grao) * nu; met = (met * (1 - nu) + 0.95 * nu) * (1 - 0.7 * suj)
    alt += (fino - 0.5) * np.where(borr, 0.00022, 0.00006) + medio * 0.00018 - risco * 0.00007 - nu * 0.00016
    alt = espalhar(alt, v, 8); gx = (np.roll(alt, -1, 1) - np.roll(alt, 1, 1)) * px / 2; gy = (np.roll(alt, -1, 0) - np.roll(alt, 1, 0)) * px / 2
    normal = np.stack([-gx * esc, -gy * esc, np.ones_like(gx)], -1); normal /= np.linalg.norm(normal, axis=-1, keepdims=True); normal[~v] = (0, 0, 1)
    base, rug, met = espalhar(base, v), espalhar(rug, v), espalhar(met, v); base[~v & (base.sum(-1) == 0)] = 0.004; ao[~v & (ao == 0)] = 1
    q = int(T * 0.012); base[:q, :q] = 0.006; rug[:q, :q] = 0.9; met[:q, :q] = 0; ao[:q, :q] = 0.1   # o avesso das placas
    imgs = imagem('carcara_cor', base), imagem('carcara_orm', np.stack([0.62 + 0.38 * ao ** 0.8, rug, met], -1), False), imagem('carcara_relevo', normal * 0.5 + 0.5, False), imagem('carcara_brilho', np.minimum(azul * 0.15, 1)[..., None] * np.array([0.02, 0.32, 1.0]))
    print(f'  texturas {time.time() - t0:.0f} s'); return imgs


def ligar(m, imgs):
    """Liga as texturas ao material, do jeito que o arquivo GLB entende."""
    t = m.node_tree; b = t.nodes['Principled BSDF']
    def tex(i): n = t.nodes.new('ShaderNodeTexImage'); n.image = i; return n.outputs[0]
    t.links.new(tex(imgs[0]), b.inputs['Base Color'])
    s = t.nodes.new('ShaderNodeSeparateColor'); t.links.new(tex(imgs[1]), s.inputs[0]); t.links.new(s.outputs[1], b.inputs['Roughness']); t.links.new(s.outputs[2], b.inputs['Metallic'])
    n = t.nodes.new('ShaderNodeNormalMap'); t.links.new(tex(imgs[2]), n.inputs['Color']); t.links.new(n.outputs[0], b.inputs['Normal'])
    t.links.new(tex(imgs[3]), b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1
    g = bpy.data.node_groups.get('glTF Material Output') or bpy.data.node_groups.new('glTF Material Output', 'ShaderNodeTree')
    if not g.interface.items_tree: g.interface.new_socket('Occlusion', in_out='INPUT', socket_type='NodeSocketFloat')
    n = t.nodes.new('ShaderNodeGroup'); n.node_tree = g; t.links.new(s.outputs[0], n.inputs[0])


def construir():
    from mathutils import Matrix
    t0 = time.time(); col = limpar(); lado = arrumar(); print(f'{len(PARTES)} peças, folha de {lado:.2f} m')
    arm, quinas = material('Armadura'), material('quina'); vid = material('Visor', (0.002, 0.003, 0.005), 0.07, 0.2)
    luz_ = material('Luz', (0, 0, 0)); b = luz_.node_tree; n = b.nodes.new('ShaderNodeVertexColor'); n.layer_name = 'Luz'; b.links.new(n.outputs[0], b.nodes['Principled BSDF'].inputs['Emission Color']); b.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 10
    arms, todos, total = [], {}, 0
    for j, (p, membro) in JUNTAS.items():
        g = [s for s in PARTES if s.junta == j]; o = objeto(j, g, ((arm, quinas), lambda s: 0), col); arms.append(o); todos[j] = [o]
        for lista, nome, m in ((LUZES, 'luz', luz_), (VIDROS, 'visor', vid)):
            g = [s for s in lista if s.junta == j]
            if g: q = objeto(f'{j}_{nome}', g, ((m,), lambda s: 0), col, False, nome == 'luz'); todos[j].append(q)
        for o in todos[j]: o.data.calc_loop_triangles(); total += len(o.data.loop_triangles) * (2 if membro else 1)
    print(f'{total} triângulos')
    # Monta o corpo com os braços abertos, só para as sombras e para ver no Blender. O arquivo usa cada peça na própria junta.
    A = Matrix.Rotation(-rad(28), 4, 'Y'); espelhos = []
    for j, (p, membro) in JUNTAS.items():
        M = Matrix.Translation(p)
        if j == 'ombro': M = M @ A
        if j == 'cotovelo': M = Matrix.Translation(JUNTAS['ombro'][0]) @ A @ Matrix.Translation((0, 0, -0.3))
        if j == 'painel': M = Matrix.Translation((1.2, 0, 1))
        for o in todos[j]:
            o.matrix_world = M
            if membro: c = o.copy(); col.objects.link(c); c.matrix_world = Matrix.Scale(-1, 4, (1, 0, 0)) @ M; espelhos.append(c)
    bpy.context.view_layer.update()
    ligar(arm, pintar(arms, lado))
    for o in arms:   # a cor de quina só servia para o desgaste
        o.data.polygons.foreach_set('material_index', [0] * len(o.data.polygons)); o.data.materials.pop(index=1); o.data.attributes.remove(o.data.attributes['parte'])
    for j in ('painel',):
        for o in todos[j] + [c for c in espelhos if c.data in [q.data for q in todos[j]]]:
            M = Matrix.Translation(JUNTAS[j][0]) @ Matrix.Rotation(rad(173), 4, 'Y') @ Matrix.Scale(0.62, 4); o.matrix_world = M if o in todos[j] else Matrix.Scale(-1, 4, (1, 0, 0)) @ M
    montado = {o: o.matrix_world.copy() for g in todos.values() for o in g}
    bpy.ops.object.select_all(action='DESELECT')
    for o in montado: o.matrix_world = Matrix.Identity(4); o.select_set(True)
    os.makedirs(os.path.dirname(os.path.abspath(SAIDA)), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=os.path.abspath(SAIDA), export_format='GLB', use_selection=True, export_apply=True, export_animations=False, export_image_format='WEBP', export_image_quality=88, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    for o, M in montado.items(): o.matrix_world = M
    print(f'{os.path.abspath(SAIDA)}: {os.path.getsize(SAIDA) / 1e6:.1f} MB em {time.time() - t0:.0f} s')
    return col


COLECAO = construir()
