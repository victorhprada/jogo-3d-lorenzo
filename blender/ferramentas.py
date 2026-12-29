"""Ferramentas comuns aos personagens: placas, tubos, costuras, texturas e exportação.

Não rode este arquivo sozinho: quem usa é cada personagem (carcara.py, estrondo.py).
Eixos: X = lado direito do herói (para fora, nos membros), Y = frente, Z = cima, em metros.
"""
import math, os, time
import bpy
import numpy as np
from mathutils import Vector

TEXTURA = int(os.environ.get('TEXTURA', 2048))
AMOSTRAS = int(os.environ.get('AMOSTRAS', 48))      # qualidade da sombra de contato

# Junta: posição em repouso e se é um membro (espelhado do outro lado). Iguais às de src/hero/model.ts.
JUNTAS = {
    'corpo': ((0, 0, 1.0), False), 'peito': ((0, 0, 1.12), False), 'cabeca': ((0, 0, 1.57), False),
    'ombro': ((0.29, 0, 1.48), True), 'cotovelo': ((0.29, 0, 1.18), True),
    'coxa': ((0.13, 0, 0.96), True), 'joelho': ((0.13, 0, 0.56), True), 'tornozelo': ((0.13, 0, 0.14), True),
    'painel': ((0.17, -0.2, 1.52), True),
}
BISEL = 0.01  # largura máxima; cada peça usa uma fração
# Desgaste da pintura. Cada personagem troca só o que quiser, em construir(desgaste=...).
# riscos: quantos; manchas: peso dos ruídos médio, grão, fino e nuvem na tinta gasta; quina: quanto a quina clareia;
# grao: vezes no relevo fino; pelo: sombra na raiz, ganho e curva até a ponta, contraste dos fios.
DESGASTE = dict(riscos=9000, manchas=(0.30, 0.30, 0.15, 0.60), quina=0.35, grao=1.0, pelo=(0.25, 1.6, 1.4, 0.6))
rad = math.radians
V = lambda *p: np.array(p, float)


# ---- Ferramentas --------------------------------------------------------------------------------------
class Parte:
    """Uma peça rígida: pontos, faces e sua ilha na textura (em metros)."""
    def __init__(s, junta, acab):
        s.junta, s.acab = junta, acab
        s.v, s.f, s.uv, s.peso, s.dentro = [], [], [], {}, set()
        s.marcas, s.dobras, s.copia, s.angulo, s.bisel = [], None, None, 26, 0.003
        s.escala, s.igual = {'borracha': 0.6, 'sola': 0.7, 'couro': 0.8, 'tecido': 0.6}.get(acab, 1.0) if isinstance(acab, str) else 1.0, None; s.molde = s.grad = None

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
    s.em, s.R, s.C, s.fechada = em, R, C, fechada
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


def cano(junta, acab, pontos, r, seg=6, lista=None, espelho=False, suave=4, dobras=None, tampas=(False, False), angulo=None):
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
        i = base_de(d)[1] if i is None else i - d * (i @ d); i /= np.linalg.norm(i); j = np.cross(d, i); rr = np.interp(k / (len(p) - 1), np.linspace(0, 1, len(r)), r) if isinstance(r, (list, tuple)) else r
        P.append([p[k] + (i * math.cos(t) + j * math.sin(t)) * rr for t in [2 * math.pi * (m + 0.5) / seg for m in range(seg)]])
    meio = lambda c: min(p, key=lambda q: np.linalg.norm(q - c))
    return malha(junta, acab, P, True, 0, 0.0012, eixo=meio, angulo=angulo or (65 if seg > 4 else 100), lista=lista, espelho=espelho, pingue=True, dobras=dobras, tampas=tampas)


def luz(junta, cor, pontos, r=0.0024, espelho=False):
    n = len(LUZES); cano(junta, cor, pontos, r, 4, LUZES, suave=1, tampas=(True, True))
    if espelho: cano(junta, cor, [np.array(p) * V(-1, 1, 1) for p in pontos], r, 4, LUZES, suave=1, tampas=(True, True))


def cinta(junta, acab, trilha, larg, alt=0.004, fechada=False, espelho=False, bisel=0.0012, **o):
    """Tira em relevo ao longo de uma trilha de pontos e normais [(p, n)]: filetes, correias e costuras."""
    p = np.array([t[0] for t in trilha]); n = np.array([t[1] for t in trilha]); k = len(p); L = [[], [], [], []]
    for i in range(k):
        a, b = (p[i - 1], p[(i + 1) % k]) if fechada else (p[max(i - 1, 0)], p[min(i + 1, k - 1)])
        l = np.cross(n[i], b - a); l /= max(np.linalg.norm(l), 1e-9)
        for q, (x, h) in zip(L, ((-0.5, -0.001), (-0.32, alt), (0.32, alt), (0.5, -0.001))): q.append(p[i] + l * larg * x + n[i] * h)
    perto = lambda c: (lambda i: p[i] - n[i] * 0.03)(np.argmin(np.linalg.norm(p - c, axis=1)))
    return malha(junta, acab, L, fechada, 0, bisel, eixo=perto, angulo=38, espelho=espelho, **o)


def borda(s, acab, larg=0.009, alt=0.004, lados='CDBE', **o):
    """Filete em volta de uma placa: lados C(ima), D(ireita), B(aixo) e E(squerda)."""
    R, C = s.R - 1, s.C - 1; q = {'C': [(0, c) for c in range(C + 1)], 'D': [(r, C) for r in range(R + 1)], 'B': [(R, c) for c in range(C, -1, -1)], 'E': [(r, 0) for r in range(R, -1, -1)]}
    if s.fechada:
        for l in lados: cinta(s.junta, acab, [s.em(0 if l == 'C' else R, c)[:2] for c in range(s.C)], larg, alt, True, **o)
        return
    t = []
    for l in 'CDBE':
        if l in lados: t += [p for p in q[l] if not t or p != t[-1]]
    todos = len(lados) == 4
    if todos: t = t[:-1]
    elif lados == 'EC' or lados == 'CE': t = q['E'] + q['C'][1:]
    cinta(s.junta, acab, [s.em(*p)[:2] for p in t], larg, alt, todos, **o)


def linha(s, *pts, passos=4):
    """Trilha sobre uma placa, passando por (linha, coluna)."""
    t = []
    for a, b in zip(pts[:-1], pts[1:]): t += [s.em(a[0] + (b[0] - a[0]) * k / passos, a[1] + (b[1] - a[1]) * k / passos)[:2] for k in range(passos)]
    return t + [s.em(*pts[-1])[:2]]


def caixa(junta, acab, c, tam, giro=(0, 0, 0), bisel=0.003, espelho=False, chanfro=0.0, **o):
    """Bloco com cantos chanfrados; tam = (x, y, z), a tampa de cima olha para +z local."""
    from mathutils import Euler
    M = np.array(Euler([rad(g) for g in giro]).to_matrix()); a, b, h = [t / 2 for t in tam]; k = chanfro or min(a, b) * 0.25
    q = [(-a + k, -b), (a - k, -b), (a, -b + k), (a, b - k), (a - k, b), (-a + k, b), (-a, b - k), (-a, -b + k)]
    f = lambda e, z: [np.array(c) + M @ V(x * e, y * e, z) for x, y in q]
    return malha(junta, acab, [f(1, -h), f(1, h - k), f(1 - k / max(a, b) * 0.9, h)], True, 0, bisel, eixo=centro(*c), tampas=(False, True), angulo=22, espelho=espelho, **o)


# ---- Montagem -----------------------------------------------------------------------------------------
def srgb(h): c = np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]); return np.where(c < 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def limpar(nome):
    velha = bpy.data.collections.get(nome)
    if velha:
        for o in list(velha.all_objects): bpy.data.objects.remove(o)
        for c in list(velha.children): bpy.data.collections.remove(c)
        bpy.data.collections.remove(velha)
    if not bpy.data.filepath and bpy.app.background:
        for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    nova = bpy.data.collections.new(nome); bpy.context.scene.collection.children.link(nova); return nova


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
        if s.molde: s.igual = s.molde; continue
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


def pintar(objs, lado, acabamentos, prefixo, brilho, desgaste={}):
    D = DESGASTE | desgaste; T = TEXTURA; px = T / lado; t0 = time.time(); pos, qual, quina = rasterizar(objs, T); vale = qual >= 0; print(f'  mapa de posições {time.time() - t0:.0f} s, {px:.0f} pontos por metro')
    alt = np.zeros((T, T), np.float32); suj = np.zeros((T, T), np.float32)
    cor = np.zeros((T, T, 3), np.float32); rug = np.full((T, T), 0.8, np.float32); met = np.zeros((T, T), np.float32); gasta = np.zeros((T, T), np.float32); mole = np.zeros((T, T), bool); borr = np.zeros((T, T), bool); esc = np.ones((T, T), np.float32)
    for n, s in enumerate(PARTES):
        if s.copia or s.igual: continue
        x0, y0 = [max(int(v / lado * T) - 3, 0) for v in s.lugar0]; x1, y1 = [int((a + b) / lado * T) + 4 for a, b in zip(s.lugar0, s.tam)]; j = np.s_[y0:y1, x0:x1]; m = qual[j] == n; p = pos[j]
        c, r, me, g = acabamentos[s.acab]; cor[j][m] = srgb(c); rug[j][m] = r; met[j][m] = me; gasta[j][m] = g; esc[j][m] = s.escala; mole[j] |= m & (g == 0); borr[j] |= m & (s.acab in ('borracha', 'couro', 'tecido', 'cota', 'pelo'))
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
        if s.acab == 'cota':
            # Cota de malha: argolas em fileiras desencontradas.
            u, w = p[..., 0] / 0.0125, p[..., 2] / 0.0095; w0 = np.floor(w); u = u + 0.5 * np.mod(w0, 2); du, dw = (u - np.floor(u) - 0.5) * 0.0125, (w - w0 - 0.5) * 0.0095
            e = np.hypot(du, dw * 1.15); a = suave(0.0024, 0.0008, np.abs(e - 0.0043)); h += m * a * 0.0022; d[:] = np.maximum(d, m * (1 - a) * 0.85)
        if s.dobras and len(s.dobras) > 3:
            # Pano: dobras que caem de cima para baixo.
            q = p[m]; a = s.dobras[0]; w = ruido(q * 9) * 1.5; f = ruido(np.stack([q[:, 0] * 75 + w, q[:, 1] * 30, q[:, 2] * 5], 1)); h[m] += a * f; d[m] = np.maximum(d[m], 0.6 * (1 - suave(0.1, 0.5, f)))
        elif s.dobras:
            a, z0, lz = s.dobras; q = p[m]; w = ruido(q * 13) * 2.4 + ruido(q * 31) * 0.8
            r1 = 1 - np.abs(2 * ruido(np.stack([q[:, 0] * 9, q[:, 1] * 9, q[:, 2] * 55 + w * 1.6], 1)) - 1); r2 = 1 - np.abs(2 * ruido(np.stack([q[:, 0] * 22 + 7, q[:, 1] * 22, q[:, 2] * 105 + w * 2.2], 1)) - 1)
            f = 1.7 * a * (0.45 + 0.75 * np.exp(-((q[:, 2] - z0) / lz) ** 2)); h[m] += f * (r1 ** 2 + 0.4 * r2 ** 2); d[m] = np.maximum(d[m], 0.75 * (1 - suave(0.0, 0.55, r1 * 0.75 + r2 * 0.25)))
    P = pos + np.array([0, 0, 0], np.float32); v = vale
    n = lambda f, o=0: (lambda a: (a.__setitem__(v, ruido(P[v] * f + o)), a)[1])(np.zeros((T, T), np.float32))
    fino, grao, medio, nuvem = n(900), n(260), n(75, 3), n(17, 5); print(f'  relevo {time.time() - t0:.0f} s')
    # Riscos finos no metal.
    rng = np.random.default_rng(3); N = D['riscos']; risco = np.zeros((T, T), np.float32); L = (0.004 + rng.random(N) ** 3 * 0.05) * px; a = rng.random(N) * 2.4 - 1.2; x, y = rng.random((2, N)) * T; f = 0.2 + rng.random(N) ** 6 * 0.8
    for k in range(int(L.max())):
        ok = k < L; q = (np.mod(y + np.sin(a) * k, T).astype(int)[ok], np.mod(x + np.cos(a) * k, T).astype(int)[ok]); np.maximum.at(risco, q, (f * np.sin(math.pi * (k + 0.5) / L))[ok])
    risco *= ~mole & v
    # Tinta gasta nas quinas: metal nu com um contorno de fundo escuro.
    q = borrar(quina * v, 2); q = np.maximum(quina * 0.85, q); g = gasta * (D['manchas'] @ np.stack([medio, grao, fino, nuvem]).reshape(4, -1)).reshape(T, T)
    nu = suave(0.75, 0.83, g + q * 0.08) * suave(0.35, 0.8, q); fundo = suave(0.58, 0.80, g + q * 0.12) * suave(0.03, 0.30, q) * (1 - nu); nu = np.maximum(nu, suave(0.55, 0.95, risco) * 0.45 * (gasta > 0))
    luz_ = assar(objs, 'LUZ', T // 2, AMOSTRAS); ao = assar(objs, 'AO', T // 2, AMOSTRAS)[..., 0]; print(f'  sombras e luz {time.time() - t0:.0f} s')
    dobra = lambda a: np.repeat(np.repeat(a, 2, 0), 2, 1); metade = v[::2, ::2] & v[1::2, 1::2]
    ao = np.clip(borrar(dobra(espalhar(ao, metade, 5)), 1), 0, 1); azul = np.clip(luz_[..., 2], 0, None)
    azul = borrar(espalhar(azul, metade, 5), 1)
    for n_, s in enumerate(PARTES):
        if s.grad and not s.molde:   # pelo: raiz escura, ponta clara e fios ao comprido
            m = qual == n_; a, b = s.grad; k = np.clip((pos[m] - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1); yy, xx = np.nonzero(m)
            fio = ruido(np.stack([xx * 0.45, yy * 0.45, np.zeros(len(xx))], 1)); ao[m] = 0.2 + 0.8 * k; f0, f1, f2, f3 = D['pelo']; cor[m] *= (f0 + f1 * k ** f2 + f3 * (fio - 0.5) * k)[:, None]
    base = cor * (0.82 + 0.36 * nuvem * 0.5 + 0.18 * medio)[..., None] * (1 - 0.45 * fundo)[..., None]
    base *= (1 + D['quina'] * q * (gasta > 0))[..., None]; base = base * (1 - nu)[..., None] + np.array([0.21, 0.21, 0.22]) * nu[..., None]; base *= (1 - 0.82 * suj)[..., None] * (0.55 + 0.45 * ao)[..., None]
    rug = np.clip(rug + (medio - 0.5) * 0.16 + (nuvem - 0.5) * 0.18 + (grao - 0.5) * 0.10 + suj * 0.3 + (1 - ao) * 0.18, 0.1, 1); rug = rug * (1 - nu) + (0.30 + 0.2 * grao) * nu; met = (met * (1 - nu) + 0.95 * nu) * (1 - 0.7 * suj)
    alt += (fino - 0.5) * np.where(borr, 0.00022, 0.00006) * D['grao'] + medio * 0.00018 - risco * 0.00007 - nu * 0.00016
    alt = espalhar(alt, v, 8); gx = (np.roll(alt, -1, 1) - np.roll(alt, 1, 1)) * px / 2; gy = (np.roll(alt, -1, 0) - np.roll(alt, 1, 0)) * px / 2
    normal = np.stack([-gx * esc, -gy * esc, np.ones_like(gx)], -1); normal /= np.linalg.norm(normal, axis=-1, keepdims=True); normal[~v] = (0, 0, 1)
    base, rug, met = espalhar(base, v), espalhar(rug, v), espalhar(met, v); base[~v & (base.sum(-1) == 0)] = 0.004; ao[~v & (ao == 0)] = 1
    q = int(T * 0.012); base[:q, :q] = 0.006; rug[:q, :q] = 0.9; met[:q, :q] = 0; ao[:q, :q] = 0.1   # o avesso das placas
    imgs = imagem(prefixo + '_cor', base), imagem(prefixo + '_orm', np.stack([0.62 + 0.38 * ao ** 0.8, rug, met], -1), False), imagem(prefixo + '_relevo', normal * 0.5 + 0.5, False), imagem(prefixo + '_brilho', np.minimum(azul * 0.15, 1)[..., None] * np.array(brilho))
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


def construir(nome, acabamentos, saida, prefixo='', brilho=(0.02, 0.32, 1.0), juntas=JUNTAS, desgaste={}):
    """Monta a coleção `nome`, pinta as texturas e grava o GLB. Em `juntas`, 'esq' é um membro que só existe do lado esquerdo."""
    from mathutils import Matrix
    t0 = time.time(); col = limpar(nome); lado = arrumar(); print(f'{len(PARTES)} peças, folha de {lado:.2f} m')
    arm, quinas = material(f'Armadura {nome}'), material('quina'); vid = material(f'Visor {nome}', (0.002, 0.003, 0.005), 0.07, 0.2)
    luz_ = material(f'Luz {nome}', (0, 0, 0)); b = luz_.node_tree; n = b.nodes.new('ShaderNodeVertexColor'); n.layer_name = 'Luz'; b.links.new(n.outputs[0], b.nodes['Principled BSDF'].inputs['Emission Color']); b.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 10
    arms, todos, total = [], {}, 0
    for j, (p, membro) in juntas.items():
        g = [s for s in PARTES if s.junta == j]; o = objeto(prefixo + j, g, ((arm, quinas), lambda s: 0), col); arms.append(o); todos[j] = [o]
        for lista, tipo, m in ((LUZES, 'luz', luz_), (VIDROS, 'visor', vid)):
            g = [s for s in lista if s.junta == j]
            if g: q = objeto(f'{prefixo}{j}_{tipo}', g, ((m,), lambda s: 0), col, False, tipo == 'luz'); todos[j].append(q)
        for o in todos[j]: o.data.calc_loop_triangles(); total += len(o.data.loop_triangles) * (2 if membro is True else 1)
    print(f'{total} triângulos')
    # Monta o corpo com os braços abertos, só para as sombras e para ver no Blender. O arquivo usa cada peça na própria junta.
    A = Matrix.Rotation(-rad(28), 4, 'Y'); espelhos = []
    for j, (p, membro) in juntas.items():
        M = Matrix.Translation(p)
        if j.startswith('ombro'): M = M @ A
        if j == 'cotovelo': M = Matrix.Translation(JUNTAS['ombro'][0]) @ A @ Matrix.Translation((0, 0, -0.3))
        if j == 'painel': M = Matrix.Translation((1.2, 0, 1))
        for o in todos[j]:
            o.matrix_world = Matrix.Scale(-1, 4, (1, 0, 0)) @ M if membro == 'esq' else M
            if membro is True: c = o.copy(); col.objects.link(c); c.matrix_world = Matrix.Scale(-1, 4, (1, 0, 0)) @ M; espelhos.append(c)
    bpy.context.view_layer.update()
    ligar(arm, pintar(arms, lado, acabamentos, nome.lower(), brilho, desgaste))
    for o in arms:   # a cor de quina só servia para o desgaste
        o.data.polygons.foreach_set('material_index', [0] * len(o.data.polygons)); o.data.materials.pop(index=1); o.data.attributes.remove(o.data.attributes['parte'])
    for j in [k for k in ('painel',) if k in todos]:
        for o in todos[j] + [c for c in espelhos if c.data in [q.data for q in todos[j]]]:
            M = Matrix.Translation(JUNTAS[j][0]) @ Matrix.Rotation(rad(173), 4, 'Y') @ Matrix.Scale(0.62, 4); o.matrix_world = M if o in todos[j] else Matrix.Scale(-1, 4, (1, 0, 0)) @ M
    montado = {o: o.matrix_world.copy() for g in todos.values() for o in g}
    bpy.ops.object.select_all(action='DESELECT')
    for o in montado: o.matrix_world = Matrix.Identity(4); o.select_set(True)
    os.makedirs(os.path.dirname(os.path.abspath(saida)), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=os.path.abspath(saida), export_format='GLB', use_selection=True, export_apply=True, export_animations=False, export_image_format='WEBP', export_image_quality=88, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    for o, M in montado.items(): o.matrix_world = M
    print(f'{os.path.abspath(saida)}: {os.path.getsize(saida) / 1e6:.1f} MB em {time.time() - t0:.0f} s')
    return col


