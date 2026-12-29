"""Estrondo, guerreiro da tempestade: armadura, Racha-Céu e Trovoada, feitos por código no Blender (5.x).

No Blender: aba Scripting > Open > este arquivo > Run. Ou no terminal: python blender/estrondo.py
Só refaz a própria coleção ("Estrondo") e grava public/modelos/estrondo.glb. Usa as ferramentas de ferramentas.py.

Eixos: X = lado direito do herói (para fora, nos membros), Y = frente, Z = cima, em metros.
"""
import importlib, math, os, random, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI); sys.dont_write_bytecode = True
import ferramentas; importlib.reload(ferramentas)
from ferramentas import *

# As cores seguem imagens/estrondo-prancha.png: placas de um azul-petróleo quase preto, pano e pelo cinza-escuros.
# ---- Ajustes ------------------------------------------------------------------------------------------
# cor (sRGB), rugosidade, metal, quanto a tinta gasta nas bordas (0 a 1)
ACABAMENTOS = {
    'azulado':  ('#35464c', 0.40, 0.62, 0.88),
    'cobre':    ('#93644d', 0.43, 0.79, 0.65),
    'ferro':    ('#41484b', 0.43, 0.75, 0.82),
    'fio':      ('#b4bcc1', 0.26, 0.90, 0.0),
    'couro':    ('#2b2421', 0.77, 0.03, 0.0),
    'tecido':   ('#25282a', 0.87, 0.00, 0.0),
    'cota':     ('#41484a', 0.46, 0.73, 0.0),
    'pelo':     ('#393738', 0.94, 0.00, 0.0),
    'escuro':   ('#0a0a0c', 0.90, 0.00, 0.0),
}
VIOLETA = (0.9, 0.22, 2.8)    # acima de 1 para brilhar no jogo
DESGASTE = dict(riscos=12500, manchas=(0.28, 0.34, 0.14, 0.68), quina=0.42, grao=1.4, pelo=(0.35, 1.35, 1.3, 0.75))   # mais gasto que o padrão
TUFOS = 29                   # tufos de pelo por fileira na ombreira
SAIDA = os.path.join(AQUI, '..', 'public', 'modelos', 'estrondo.glb')
JUNTAS_ESTRONDO = {k: v for k, v in JUNTAS.items() if k != 'painel'} | {
    'ombro': (JUNTAS['ombro'][0], 'dir'), 'ombro_esq': (JUNTAS['ombro'][0], 'esq'),
    'machado': ((1.6, 0, 1.0), 'solto'), 'martelo': ((2.4, 0, 1.0), 'solto'),
}


# ---- Formas -------------------------------------------------------------------------------------------
def orlada(junta, P, larg=0.009, lados='CDBE', acab='azulado', filete='cobre', **o):
    """Placa azulada com filete de cobre em volta."""
    esp = o.pop('esp', 0.012); esp2 = o.pop('espelho', False); s = malha(junta, acab, P, esp=esp, espelho=esp2, **o); borda(s, filete, larg, espelho=esp2); return s


def raio(junta, pontos, r=0.003, espelho=False): luz(junta, VIOLETA, pontos, r, espelho)


def tronco():
    j = 'peito'
    malha(j, 'tecido', coluna([(0.47, 0.078, 0.078, -0.012), (0.42, 0.155, 0.105, -0.005), (0.35, 0.215, 0.125, 0), (0.24, 0.215, 0.13, 0), (0.12, 0.186, 0.118, 0), (0, 0.168, 0.108, 0), (-0.13, 0.170, 0.106, 0)], 12, 24, 0.12), True, 0, pingue=True, dobras=(0.003, 0.0, 0.2))
    # Couraça inteiriça, com quina no meio e bico na cintura.
    a = [-94, -76, -58, -40, -24, -10, 0, 10, 24, 40, 58, 76, 94]; q = [1, 1, 1, 1, 1, 1.015, 1.05, 1.015, 1, 1, 1, 1, 1]
    alto = [-0.115, -0.085, -0.030, 0.004, -0.008, -0.030, -0.040, -0.030, -0.008, 0.004, -0.030, -0.085, -0.115]; meio = [v * 0.55 for v in alto]; baixo = [0.052, 0.046, 0.034, 0.016, -0.006, -0.030, -0.044, -0.030, -0.006, 0.016, 0.034, 0.046, 0.052]
    c = orlada(j, volta(a, (0.418, 0.172, 0.126, 0, 0, alto, q), (0.372, 0.215, 0.150, 0, 0, meio, q), (0.310, 0.240, 0.170, 0, 0, [v * 0.25 for v in alto], q), (0.240, 0.240, 0.178, 0, 0, None, q), (0.170, 0.226, 0.172, 0, 0, None, q), (0.100, 0.206, 0.158, 0, 0, None, q), (0.035, 0.192, 0.148, 0, 0, [v * 0.4 for v in baixo], q), (-0.045, 0.188, 0.146, 0, 0, baixo, q)),
        0.011, esp=0.014, angulo=60, frisos=[[(2.1, 6 + s * 1.6), (1.1, 6 + s * 3.0), (0.4, 6 + s * 3.6)] for s in (-1, 1)] + [[(3.4, 6 + s * 1.5), (2.6, 6 + s * 3.4), (1.9, 6 + s * 4.6)] for s in (-1, 1)] + [[(5.2, 6)] + [(6.6, 6)]] + [[(4.7, 6 + s * 0.8), (5.2, 6 + s * 2.6), (4.6, 6 + s * 5)] for s in (-1, 1)],
        parafusos=[(1.6, 0.6), (1.6, 11.4), (3.6, 0.5), (3.6, 11.5), (5.6, 0.5), (5.6, 11.5)])
    for s in (-1, 1): cinta(j, 'cobre', linha(c, (6.9, 6 + s * 0.9), (5.4, 6 + s * 2.2), (4.9, 6 + s * 3.8), (5.5, 6 + s * 5.9)), 0.006, 0.003)
    # Losango partido pelo raio.
    m = dict(T=(0, 0.182, 0.386), D=(0.070, 0.180, 0.272), B=(0, 0.186, 0.150), E=(-0.070, 0.180, 0.272), t=(0, 0.200, 0.352), d=(0.046, 0.201, 0.272), b=(0, 0.200, 0.186), e=(-0.046, 0.201, 0.272))
    poli(j, 'cobre', m, ['TDdt', 'DBbd', 'BEeb', 'ETte', 'tdbe'], esp=0.03, bisel=0.003, angulo=8, rebaixos=[(0, 0.272, 0.012, 0.105, 0.003)])
    raio(j, [(x, 0.2020, z) for x, z in ((0.004, 0.338), (-0.013, 0.306), (0.013, 0.290), (-0.011, 0.258), (0.011, 0.240), (-0.003, 0.200))], 0.0035)
    # Runa discreta que continua o raio central na couraça.
    raio(j, [(0, 0.182, 0.150), (-0.010, 0.176, 0.117), (0.008, 0.168, 0.092), (-0.003, 0.156, 0.060)], 0.0019)
    # Costas: placa com ponta, correias cruzadas, chapa da lombar.
    a = [88, 106, 124, 142, 160, 180, 200, 218, 236, 254, 272]; alto = [-0.115, -0.085, -0.030, 0.0, 0.004, 0.0, 0.004, 0.0, -0.030, -0.085, -0.115]; baixo = [0.05, 0.03, 0.012, 0.024, 0.034, 0.040, 0.034, 0.024, 0.012, 0.03, 0.05]
    b = orlada(j, volta(a, (0.425, 0.172, 0.122, 0, 0, alto), (0.365, 0.214, 0.146, 0, 0, [v * 0.55 for v in alto]), (0.290, 0.238, 0.164, 0, 0), (0.200, 0.232, 0.160, 0, 0), (0.120, 0.208, 0.142, 0, 0, [v * 0.5 for v in baixo]), (0.075, 0.196, 0.132, 0, 0, baixo)), 0.011, esp=0.014, angulo=60, frisos=[[(0, 5), (5, 5)], [(2.4, 0), (2.4, 10)]], parafusos=[(1.5, 0.6), (1.5, 9.4), (3.5, 0.6), (3.5, 9.4)])
    for s in (-1, 1):
        cinta(j, 'couro', [(p + n * (0.003 if s > 0 else 0.007), n) for p, n in linha(b, (0.15, 5 + s * 3.0), (4.6, 5 - s * 3.6), passos=9)], 0.034, 0.006)
        p, n = linha(b, (0.15, 5 + s * 3.0), (4.6, 5 - s * 3.6), passos=9)[1 if s > 0 else 1]
        torno(j, 'cobre', [(0.026, 0), (0.026, 0.006), (0.022, 0.009), (0.016, 0.006), (0.016, 0)], p + n * 0.008, n, 4, math.pi / 4)
    orlada(j, volta([146, 160, 180, 200, 214], (0.066, 0.186, 0.124, 0, 0), (0.050, 0.186, 0.128, 0, 0), (0.0, 0.184, 0.128, 0, 0), (-0.018, 0.184, 0.124, 0, 0)), 0.007, acab='ferro', esp=0.01, angulo=60, parafusos=[(1.5, 0.5), (1.5, 3.5)])
    # Gola baixa.
    g = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330]; k = [-0.040, -0.022, 0.0, 0.008, 0.010, 0.012, 0.014, 0.012, 0.010, 0.008, 0.0, -0.022]
    s = malha(j, 'azulado', volta(g, (0.472, 0.120, 0.112, 0, 0.002, k), (0.430, 0.146, 0.128, 0, 0.002, [v * 0.6 for v in k]), (0.385, 0.166, 0.134, 0, 0)), True, 0.012, 0.003, True, angulo=50); borda(s, 'cobre', 0.010, 0.004, 'C')
    malha(j, 'tecido', coluna([(0.40, 0.095, 0.092, 0), (0.46, 0.074, 0.078, -0.002), (0.505, 0.066, 0.072, -0.004)], 5, 16), True, 0, pingue=True, dobras=(0.004, 0.46, 0.06))
    for a in (-1, 1): torno(j, 'tecido', [(0.02, -0.07), (0.088, -0.05), (0.098, -0.01), (0.096, 0.03), (0.082, 0.055), (0.03, 0.07)], (a * 0.205, 0, 0.352), (a, 0, 0), 14)


def elmo():
    j = 'cabeca'; cc = centro(0, 0, 0.15)
    malha(j, 'escuro', coluna([(0.0, 0.070, 0.088, 0), (0.05, 0.090, 0.108, 0), (0.12, 0.099, 0.119, 0), (0.18, 0.097, 0.115, 0), (0.20, 0.09, 0.105, 0)], 6, 18, 0.1), True, 0, pingue=True, escala=0.4)
    # Casco, com a testa descendo no nariz.
    a = [0, 9, 26, 46, 68, 92, 116, 140, 164, 180, 196, 220, 244, 268, 292, 314, 334, 351]
    testa = [-0.024, -0.010, 0.000, 0.010, 0.010, 0.0, -0.004, -0.006, -0.008, -0.008, -0.008, -0.006, -0.004, 0.0, 0.010, 0.010, 0.0, -0.010]; q = [1.05] + [1.01] + [1] * 15 + [1.01]
    c = malha(j, 'azulado', volta(a, (0.302, 0.004, 0.005, 0, -0.004), (0.294, 0.040, 0.050, 0, -0.004), (0.272, 0.072, 0.090, 0, -0.003, None, q), (0.240, 0.096, 0.119, 0, -0.002, None, q), (0.205, 0.108, 0.133, 0, 0, None, q), (0.164, 0.112, 0.138, 0, 0, testa, q)), True, 0.010, 0.003, eixo=cc, angulo=58,
              frisos=[[(1.5, x), (4.9, x)] for x in (4.5, 13.5)], parafusos=[(4.55, x, 0.0036) for x in (2, 3.4, 5, 6.5, 11.5, 13, 14.6, 16)])
    borda(c, 'cobre', 0.008, 0.004, 'B')
    # Protetor do nariz e bochechas: a fenda em Y fica entre eles.
    P = [[(x * k, y - (0.010 if abs(x) > 0.006 else 0), z) for x in (-0.012, 0, 0.012)] for z, y, k in ((0.150, 0.147, 1.1), (0.120, 0.150, 0.85), (0.090, 0.152, 0.9), (0.066, 0.146, 1.2))]
    malha(j, 'azulado', P, esp=0.012, bisel=0.002, eixo=centro(0, 0, 0.1), angulo=12)
    a = [13, 24, 40, 60, 82, 104]
    for s in (-1, 1):
        b = orlada(j, volta([s * x for x in a], (0.150, 0.110, 0.136, 0, 0, [-0.034, -0.026, -0.014, 0.0, 0.012, 0.014]), (0.105, 0.113, 0.141, 0, 0, [-0.012, -0.008, 0, 0, 0, 0]), (0.055, 0.108, 0.138, 0, 0), (0.010, 0.094, 0.126, 0, 0, [-0.020, -0.016, -0.006, 0.006, 0.014, 0.020])), 0.006, esp=0.012, bisel=0.0028, angulo=55, parafusos=[(1.2, 4.3, 0.0036), (2.3, 4.3, 0.0036)], frisos=[[(1.6, 1.2), (1.6, 3.6)], [(2.0, 1.2), (2.0, 3.4)]])
        raio(j, [(s * math.sin(rad(x)) * 0.1035, math.cos(rad(x)) * 0.1275, z) for x, z in ((12, 0.133), (26, 0.1435), (42, 0.153), (54, 0.158))], 0.0052)
        raio(j, [(s * x, y, z) for x, y, z in ((0.0185, 0.1235, 0.120), (0.0205, 0.1225, 0.090), (0.0180, 0.1205, 0.066), (0.0205, 0.1160, 0.036), (0.0190, 0.1100, 0.010))], 0.0032)
        torno(j, 'cobre', [(0.021, 0), (0.021, 0.006), (0.017, 0.010), (0.012, 0.008), (0.010, 0.013), (0, 0.014)], (s * 0.109, 0.004, 0.168), (s, 0, 0.08), 14)
    # Aba da nuca, em duas lâminas.
    a = [108, 132, 156, 180, 204, 228, 252]
    orlada(j, volta(a, (0.158, 0.113, 0.134, 0, -0.002), (0.090, 0.116, 0.142, 0, -0.004), (0.062, 0.120, 0.152, 0, -0.006)), 0.006, 'B', esp=0.010, bisel=0.0028, angulo=50)
    orlada(j, volta(a, (0.075, 0.113, 0.140, 0, -0.004), (0.036, 0.120, 0.156, 0, -0.008), (0.010, 0.130, 0.176, 0, -0.012)), 0.007, 'DBE', esp=0.010, bisel=0.0028, angulo=50)
    # Crista em degraus, como o topo de uma nuvem de tempestade.
    fora = lambda g, h: (0, -0.004 + (0.128 + h) * math.sin(-rad(g)), 0.170 + (0.126 + h) * math.cos(rad(g)))
    for i, g in enumerate((-46, -30, -14, 3, 20, 37, 54, 71, 88)):
        h = (0.018, 0.030, 0.040, 0.044, 0.040, 0.034, 0.027, 0.020, 0.014)[i]; w = 0.0085
        base = [fora(g - 9, -0.006), fora(g + 9, -0.006)]; topo = [fora(g - 1, h), fora(g + 9, h * 0.72)]
        L = lambda pts, e: [(e * w, pts[0][1], pts[0][2]), (e * w, pts[1][1], pts[1][2])]
        P = [[(-w, *base[0][1:]), (w, *base[0][1:]), (w, *base[1][1:]), (-w, *base[1][1:])], [(-w * 0.45, *topo[0][1:]), (w * 0.45, *topo[0][1:]), (w * 0.45, *topo[1][1:]), (-w * 0.45, *topo[1][1:])]]
        malha(j, 'ferro', P, True, 0, 0.0018, eixo=centro(*(np.array(base[0]) + np.array(topo[1])) / 2), angulo=20, tampas=(False, True))
    cinta(j, 'cobre', [(V(*fora(g, 0.0)), V(0, math.sin(-rad(g)), math.cos(rad(g)))) for g in range(-58, 104, 12)], 0.026, 0.005)
    # Barba trançada, presa por um anel de cobre.
    for i in range(8):
        r = 0.0235 - i * 0.0014; z = 0.004 - i * 0.0215; y = 0.116 + i * 0.006
        for s in (-1, 1): cano(j, 'pelo', [(s * r * 1.25, y - 0.004, z + 0.012), (s * r * 0.75, y + 0.010, z - 0.004), (-s * r * 0.25, y + 0.004, z - 0.020)], [r * 0.55, r * 0.95, r * 0.45], 6, suave=1, angulo=180, tampas=(True, True))
    for s in (-1, 1): cano(j, 'pelo', [(s * 0.050, 0.094, 0.014), (s * 0.044, 0.112, -0.022), (s * 0.026, 0.122, -0.062), (s * 0.012, 0.132, -0.092)], [0.022, 0.021, 0.015, 0.006], 6, suave=2, angulo=180)
    torno(j, 'cobre', [(0.0175, 0), (0.0195, 0.003), (0.0195, 0.019), (0.0175, 0.022)], (0, 0.166, -0.176), (0, -0.25, 1), 12)
    cano(j, 'pelo', [(0, 0.163, -0.165), (0, 0.170, -0.192), (0, 0.174, -0.222)], [0.014, 0.015, 0.002], 6, suave=2, angulo=180)


def quadril():
    j = 'corpo'
    malha(j, 'tecido', coluna([(0.06, 0.172, 0.110, 0), (0, 0.166, 0.112, -0.002), (-0.06, 0.116, 0.104, -0.004), (-0.11, 0.058, 0.078, 0), (-0.14, 0.02, 0.04, 0)], 7, 20, 0.1), True, 0, pingue=True, dobras=(0.004, -0.02, 0.1))
    # Cinto de couro com friso de cobre e fivela.
    g = [15 + 30 * k for k in range(12)]
    s = malha(j, 'couro', volta(g, (0.058, 0.183, 0.128, 0, 0), (0.054, 0.190, 0.135, 0, 0), (0.006, 0.192, 0.137, 0, 0), (0.002, 0.185, 0.130, 0, 0)), True, 0.012, 0.003, angulo=50, parafusos=[(1.5, c) for c in range(12)])
    cinta(j, 'cobre', [s.em(1.12, c)[:2] for c in range(12)], 0.007, 0.003, True); cinta(j, 'cobre', [s.em(1.88, c)[:2] for c in range(12)], 0.007, 0.003, True)
    torno(j, 'cobre', [(0.040, -0.004), (0.040, 0.012), (0.033, 0.019), (0.027, 0.014), (0, 0.014)], (0, 0.146, -0.004), (0, 1, 0), 6)
    raio(j, [(x, 0.1625, z) for x, z in ((-0.013, 0.013), (0.006, 0.001), (-0.006, -0.007), (0.012, -0.021))], 0.0032)
    # Avental de cota de malha, com barra de couro.
    P = [[(x * k, y - abs(x) * 0.18, z) for x in (-0.052, -0.026, 0, 0.026, 0.052)] for z, y, k in ((0.0, 0.134, 1.1), (-0.10, 0.142, 1.05), (-0.20, 0.146, 1.0), (-0.285, 0.146, 0.96), (-0.31, 0.145, 0.8))]
    borda(malha(j, 'cota', P, esp=0.004, eixo=centro(0, 0, -0.15), angulo=60), 'couro', 0.014, 0.004)
    P = [[(x * k, -y + abs(x) * 0.12, z) for x in (0.066, 0.033, 0, -0.033, -0.066)] for z, y, k in ((0.0, 0.132, 1.1), (-0.10, 0.146, 1.05), (-0.20, 0.152, 1.0), (-0.32, 0.156, 0.96))]
    borda(malha(j, 'cota', P, esp=0.004, eixo=centro(0, 0, -0.15), angulo=60), 'couro', 0.014, 0.004)
    orlada(j, [[(x * k, -y + abs(x) * 0.2, z + abs(x) * d) for x in (0.085, 0.045, 0, -0.045, -0.085)] for z, y, k, d in ((0.0, 0.142, 1, 0), (-0.03, 0.150, 1, 0.1), (-0.078, 0.150, 0.72, 0.5))], 0.007, 'DBE', esp=0.01, angulo=40, eixo=centro(0, 0, -0.03))
    # Duas tiras de pano atrás, que se abrem para baixo.
    for s in (-1, 1):
        P = [[(s * (0.104 + 0.016 * t) + x * w, -(0.140 + 0.050 * t ** 1.4) + 0.010 * math.sin(x * 60 + t * 5), -0.52 * t - (0.05 if abs(x) < 0.02 else 0) * (t == 1)) for x in (0.040, 0.020, 0, -0.020, -0.040)] for t, w in ((0, 0.75), (0.2, 0.85), (0.4, 0.95), (0.6, 1.05), (0.8, 1.15), (1, 1.2))]
        malha(j, 'tecido', P, esp=0.003, bisel=0.001, eixo=centro(0, 0, -0.25), angulo=70, dobras=(0.006, 0, 0, 'cai'), escala=0.8)


def braco(j):
    malha(j, 'tecido', coluna([(0.085, 0.045, 0.055, 0), (0.03, 0.084, 0.092, 0), (-0.04, 0.088, 0.094, 0), (-0.12, 0.078, 0.085, 0), (-0.22, 0.066, 0.071, 0), (-0.315, 0.058, 0.062, 0)], 9, 16, 0.05, [(0, -0.15, 50, 0.07, 0.007), (180, -0.13, 50, 0.08, 0.007)]), True, 0, pingue=True, dobras=(0.0045, -0.25, 0.09))
    for z, r in ((-0.185, 0.0745), (-0.225, 0.0705)):
        cinta(j, 'couro', [(V(r * math.sin(rad(a)), r * 1.07 * math.cos(rad(a)), z + 0.006 * math.sin(rad(a))), V(math.sin(rad(a)), math.cos(rad(a)), 0)) for a in range(0, 360, 30)], 0.024, 0.005, True)
        torno(j, 'cobre', [(0.014, 0), (0.014, 0.004), (0.010, 0.006), (0.008, 0.003), (0.008, 0)], (r + 0.004, 0, z + 0.006), (1, 0, 0), 4, math.pi / 4)


def ombro_placas():
    j = 'ombro'; braco(j)
    # Quatro lâminas em escama, cada uma saindo de baixo da anterior.
    for i, (a0, a1, r0, r1, y, ponta) in enumerate(((78, 116, 0.120, 0.134, 0.128, 0.020), (44, 84, 0.130, 0.143, 0.138, 0.024), (12, 56, 0.140, 0.153, 0.146, 0.026), (-40, 26, 0.150, 0.163, 0.142, 0.022))):
        P = []
        for k in range(5):
            t = k / 4; a = rad(a0 + (a1 - a0) * t); r = r0 + (r1 - r0) * t ** 1.5; linha_ = []
            for u in (-1, -0.72, -0.36, 0, 0.36, 0.72, 1):
                enc = 1 - 0.36 * abs(u) ** 2.4; x, z = math.sin(a) * r * enc, math.cos(a) * r * enc
                if a0 > 70: x, z = x + 0.0, z - 0.028 * t   # a última desce pelo braço
                linha_.append((x + ponta * t ** 3 * (1 - abs(u)) * math.cos(a), -u * y * (0.92 + 0.08 * t), z - ponta * t ** 3 * (1 - abs(u)) * math.sin(a)))
            P.append(linha_)
        orlada(j, P, 0.009, 'DBE' if i < 3 else 'CDBE', esp=0.010, bisel=0.003, eixo=centro(0, 0, 0), angulo=34, parafusos=[(2.6, 0.7), (2.6, 5.3)], frisos=[[(0.4, 3), (3.4, 3)]])


def ombro_pele():
    j = 'ombro_esq'; braco(j); rnd = random.Random(11)
    # v: graus em volta do ombro, da gola (negativo) para fora; depois de 92, desce reto pelo braço até perto do cotovelo.
    # u: de trás (-1) para a frente (1); quanto mais baixo, mais o pelo abraça o braço.
    volta_ = lambda v, u: rad(u * (72 + 50 * min(1, max(0, v + 10) / 110)))
    def S(v, u):
        a, f = rad(min(v, 92)), volta_(v, u); cx = math.sin(a) * math.cos(f) * 0.128
        return V(cx * (1.3 if cx < 0 and v < 0 else 1), math.sin(f) * 0.130, math.cos(a) * math.cos(f) * 0.136 - max(0, v - 92) / 90 * 0.19)
    N = lambda v, u: V(math.sin(rad(min(v, 92))) * math.cos(volta_(v, u)), math.sin(volta_(v, u)), math.cos(rad(min(v, 92))) * math.cos(volta_(v, u)))
    vs, us = np.linspace(-66, 158, 10), np.linspace(1, -1, 12)
    malha(j, 'pelo', [[S(v, u) for u in us] for v in vs], esp=0, eixo=centro(0, 0, -0.02), angulo=180, escala=0.4)
    molde = None; fileiras = 22
    for f in range(fileiras):
        for i in range(TUFOS):
            v = -68 + f * 222 / (fileiras - 1) + rnd.uniform(-5, 5); u = -1.02 + 2.04 * (i + 0.5 * (f % 2) + rnd.uniform(-0.3, 0.3)) / TUFOS
            p, n = S(v, u) - N(v, u) * 0.007, N(v, u); t = S(v + 6, u) - S(v, u); t /= np.linalg.norm(t); k = min(1, abs(n[1]) * 1.5) ** 2; t = t * (1 - k) + V(0, 0, -1) * k; t -= n * (t @ n); t /= np.linalg.norm(t); l = rnd.uniform(0.044, 0.083)
            onda = 0.34 * math.sin(v * 0.055 + 2.3 * math.sin(u * 4.1)) + 0.16 * math.sin(v * 0.13 - u * 9)   # na frente e atrás (k) o pelo cai; as mechas penteiam para os lados em ondas
            d = t + n * rnd.uniform(0.32, 0.72) + V(rnd.uniform(-0.12, 0.12), rnd.uniform(-0.2, 0.2) + onda, 0); d /= np.linalg.norm(d); cai = V(0, 0, -1)
            s = cano(j, 'pelo', [p, p + d * l * 0.38, p + d * l * 0.72 + cai * l * 0.16, p + d * l + cai * l * 0.42], [0.0130, 0.0120, 0.0074, 0.0010], 4, suave=1, angulo=180)
            if molde: s.molde = molde; s.uv = molde.uv
            else: molde = s; s.grad = (p, p + d * l + cai * l * 0.30)


def antebraco():
    j = 'cotovelo'
    malha(j, 'tecido', coluna([(0.05, 0.055, 0.060, 0), (0, 0.060, 0.065, 0), (-0.1, 0.057, 0.062, 0), (-0.2, 0.050, 0.055, 0), (-0.3, 0.038, 0.043, 0)], 7, 16, 0.05), True, 0, pingue=True, dobras=(0.004, 0.0, 0.08))
    # Braçadeira de cobre com ponta no cotovelo e raios gravados.
    a = [-8, 22, 56, 90, 124, 158, 188]
    g = malha(j, 'cobre', volta(a, (0.020, 0.076, 0.081, 0.002, 0, [-0.095, -0.050, 0.010, 0.040, 0.010, -0.050, -0.095]), (-0.030, 0.082, 0.087, 0.003, 0, [-0.070, -0.040, 0, 0.010, 0, -0.040, -0.070]), (-0.120, 0.080, 0.084, 0.003, 0, [-0.02, -0.01, 0, 0, 0, -0.01, -0.02]), (-0.200, 0.066, 0.070, 0.001, 0), (-0.268, 0.056, 0.060, 0, 0)), esp=0.012, bisel=0.0036, dentro=True, angulo=14, parafusos=[(3.6, 1), (3.6, 5)], frisos=[[(3.45, 0), (3.45, 6)]], rebaixos=[(3.72, c, 0.010, 0.006, 0.0016) for c in (1.8, 2.4, 3.6, 4.2)])
    borda(g, 'cobre', 0.010, 0.005)
    for c in (2.0, 4.0): raio(j, [g.em(r, c + d, 0.002)[0] for r, d in ((0.55, 0.1), (1.05, -0.35), (1.35, 0.35), (1.85, -0.3), (2.2, 0.3), (2.75, -0.2), (3.3, 0.1))], 0.0034)
    for z, r in ((-0.150, 0.066), (-0.215, 0.057)): cinta(j, 'couro', [(V(r * math.sin(rad(x)), r * 1.08 * math.cos(rad(x)), z), V(math.sin(rad(x)), math.cos(rad(x)), 0)) for x in range(190, 356, 27)], 0.026, 0.005)
    # Luva fechada em volta do cabo, que corre ao longo de Y.
    P = [[(x * w + dx, y * l, z) for x, y in ((-1, -0.7), (-0.7, -1), (0.7, -1), (1, -0.7), (1, 0.7), (0.7, 1), (-0.7, 1), (-1, 0.7))] for z, w, l, dx in ((-0.268, 0.033, 0.039, 0), (-0.310, 0.031, 0.042, 0.001), (-0.350, 0.027, 0.049, 0.005), (-0.385, 0.019, 0.050, 0.013), (-0.396, 0.012, 0.044, 0.014))]
    malha(j, 'couro', P, True, 0, 0.003, tampas=(False, True), angulo=40, dobras=(0.0016, -0.28, 0.04))
    for i in range(4):
        y = 0.036 - i * 0.024
        cano(j, 'couro', [(0.018, y, -0.372), (0.030, y, -0.398), (0.024, y, -0.424), (0.0, y, -0.434), (-0.023, y, -0.424), (-0.029, y, -0.404), (-0.024, y, -0.392)], [0.0125, 0.0134, 0.0132, 0.0126, 0.0122, 0.0112, 0.007], 6, suave=1, tampas=(False, True))
        caixa(j, 'ferro', (0.0405, y, -0.392), (0.024, 0.019, 0.008), (0, 98, 0), 0.0015, chanfro=0.0035)
    cano(j, 'couro', [(-0.004, 0.034, -0.318), (-0.024, 0.046, -0.350), (-0.034, 0.040, -0.384), (-0.030, 0.022, -0.404)], [0.0155, 0.0148, 0.0134, 0.009], 6, suave=1, tampas=(False, True))
    orlada(j, volta([48, 90, 132], (-0.290, 0.044, 0.050, 0, 0), (-0.335, 0.043, 0.056, 0, 0), (-0.366, 0.040, 0.058, 0.002, 0, [0.006, -0.006, 0.006])), 0.006, 'DBE', acab='ferro', esp=0.008, angulo=30)


def coxa():
    j = 'coxa'
    malha(j, 'tecido', coluna([(0.075, 0.074, 0.09, 0), (0, 0.1, 0.113, 0), (-0.12, 0.097, 0.108, 0), (-0.27, 0.080, 0.086, 0), (-0.36, 0.068, 0.073, 0), (-0.43, 0.062, 0.067, 0)], 10, 18, 0.05, [(10, -0.14, 45, 0.09, 0.006), (180, -0.2, 45, 0.08, 0.006)]), True, 0, pingue=True, dobras=(0.0045, -0.36, 0.10))
    # Saiote: painel da frente e quatro lâminas do lado, que andam com a perna.
    for i in range(4):
        z = -0.205 + i * 0.066; r = 0.128 + 0.005 * (3 - i)
        orlada(j, volta([44, 66, 90, 114, 138, 158], (z + 0.075, r - 0.012, r - 0.004, 0.004, 0), (z + 0.040, r - 0.003, r + 0.006, 0.004, 0), (z - 0.022, r + 0.012, r + 0.020, 0.004, 0, [0.026, 0.004, -0.018, 0.0, 0.018, 0.034])), 0.0075, 'DBE', esp=0.009, bisel=0.0028, angulo=24, parafusos=[(1.3, 0.5), (1.3, 4.5)])
    orlada(j, volta([-24, -6, 14, 34, 54], (0.052, 0.114, 0.126, 0.002, 0, [-0.030, -0.012, 0, 0.004, 0]), (0.0, 0.120, 0.134, 0.003, 0), (-0.12, 0.130, 0.146, 0.004, 0), (-0.235, 0.138, 0.158, 0.005, 0), (-0.285, 0.139, 0.160, 0.005, 0, [0.030, 0.012, -0.004, -0.020, -0.034])), 0.010, esp=0.011, bisel=0.0034, angulo=24, parafusos=[(0.5, 0.6), (0.5, 3.4), (3.4, 0.5), (3.4, 3.5)], frisos=[[(0.6, 2), (3.6, 2)], [(1.2, 0), (1.5, 2), (1.2, 4)], [(2.4, 0), (2.7, 2), (2.4, 4)]])
    for z, r in ((-0.292, 0.080), (-0.340, 0.0735)): cinta(j, 'couro', [(V(r * math.sin(rad(x)), r * 1.07 * math.cos(rad(x)), z + 0.008 * math.cos(rad(x))), V(math.sin(rad(x)), math.cos(rad(x)), 0)) for x in range(0, 360, 30)], 0.030, 0.006, True)


def canela():
    j = 'joelho'
    malha(j, 'tecido', coluna([(0.06, 0.063, 0.069, 0), (0, 0.067, 0.074, 0), (-0.14, 0.074, 0.087, -0.010), (-0.3, 0.059, 0.067, -0.004), (-0.44, 0.050, 0.056, 0)], 9, 16, 0.05), True, 0, pingue=True, dobras=(0.0045, 0.0, 0.10))
    # Joelheira facetada, com aba lateral.
    s = orlada(j, [[(x * w, y - abs(x) ** 1.6 * f, z) for x in (-1, -0.55, 0, 0.55, 1)] for z, w, y, f in ((0.098, 0.034, 0.094, 0.012), (0.056, 0.058, 0.116, 0.034), (0.000, 0.064, 0.130, 0.044), (-0.054, 0.056, 0.116, 0.034), (-0.096, 0.026, 0.096, 0.010))], 0.009, esp=0.014, bisel=0.0035, eixo=centro(0, 0, 0), angulo=12)
    orlada(j, [[(0.070 + 0.010 * (1 - abs(t)), y, z * (1 - 0.35 * abs(t)) - 0.004) for t, y in ((-1, 0.062), (0, 0.022), (1, -0.022))] for z in (0.046, 0.0, -0.046)], 0.006, esp=0.010, eixo=centro(0, 0, 0), angulo=20, parafusos=[(1, 1, 0.006)])
    # Greva de ferro azulado, com quina na frente.
    a = [-98, -72, -46, -22, 0, 22, 46, 72, 98]; q = [1, 1, 1, 1, 1.09, 1, 1, 1, 1]
    g = malha(j, 'azulado', volta(a, (-0.070, 0.086, 0.094, 0, 0.0, [0.012, 0.022, 0.018, -0.004, -0.020, -0.004, 0.018, 0.022, 0.012], q), (-0.105, 0.090, 0.100, 0, -0.002, None, q), (-0.180, 0.087, 0.097, 0, -0.004, None, q), (-0.280, 0.074, 0.083, 0, -0.002, None, q), (-0.350, 0.067, 0.077, 0, 0, None, q), (-0.392, 0.071, 0.084, 0, 0.002, [0.014, 0.008, 0, -0.006, -0.012, -0.006, 0, 0.008, 0.014], q)), esp=0.012, bisel=0.0032, dentro=True, angulo=17,
        parafusos=[(1.3, 0.6), (1.3, 7.4), (3.6, 0.6), (3.6, 7.4)], frisos=[[(4.35, 0), (4.35, 8)], [(1.0, 1.6), (3.9, 2.4)], [(1.0, 6.4), (3.9, 5.6)]])
    borda(g, 'cobre', 0.009, 0.004, 'C'); borda(g, 'cobre', 0.008, 0.004, 'B')
    raio(j, [g.em(r, 4 + c, 0.0015)[0] + V(0, 0.001, 0) for r, c in ((1.2, 0.05), (1.75, -0.45), (2.05, 0.4), (2.6, -0.4), (3.2, 0.05))], 0.0026)
    # Atrás: correias e fivelas.
    for z, r, y in ((-0.110, 0.0775, -0.010), (-0.190, 0.0735, -0.009), (-0.280, 0.0635, -0.004), (-0.350, 0.058, -0.002)):
        cinta(j, 'couro', [(V(r * math.sin(rad(x)), y + r * 1.15 * math.cos(rad(x)), z), V(math.sin(rad(x)), math.cos(rad(x)), 0)) for x in range(92, 269, 22)], 0.032, 0.006)
        torno(j, 'cobre', [(0.015, 0), (0.015, 0.004), (0.011, 0.006), (0.009, 0.003), (0.009, 0)], (r * math.sin(rad(128)) * 1.05, y + r * 1.15 * math.cos(rad(128)) * 1.05, z), (math.sin(rad(128)), math.cos(rad(128)), 0), 4, math.pi / 4)


def bota():
    j = 'tornozelo'
    malha(j, 'couro', coluna([(0.05, 0.053, 0.059, 0), (0, 0.062, 0.070, -0.004), (-0.05, 0.064, 0.078, -0.006), (-0.09, 0.060, 0.080, -0.006)], 6, 16), True, 0, pingue=True, dobras=(0.0045, 0.0, 0.05))
    ys = [-0.122, -0.110, -0.070, -0.010, 0.045, 0.095, 0.140, 0.180, 0.208, 0.222]
    ws, hs = [0.036, 0.052, 0.063, 0.062, 0.064, 0.070, 0.074, 0.068, 0.050, 0.026], [0.060, 0.090, 0.122, 0.128, 0.104, 0.076, 0.064, 0.054, 0.040, 0.022]

    def arco(lista, folga=0.0, col=((-1, 0), (-1.04, 0.42), (-0.86, 0.80), (-0.42, 1), (0, 1.04), (0.42, 1), (0.86, 0.80), (1.04, 0.42), (1, 0)), corte=0.0):
        return [[((np.interp(y, ys, ws) + folga) * a, y + corte * (b - 0.5), -0.118 + (np.interp(y, ys, hs) + folga) * b) for a, b in col] for y in lista]
    meio = lambda c: V(0, min(max(c[1], -0.06), 0.15), -0.1)
    malha(j, 'couro', arco(ys), esp=0, eixo=meio, angulo=60, dobras=(0.0026, 0, 0.05))
    # Lâminas de ferro no peito do pé, biqueira e calcanhar de cobre.
    alto = ((-1.0, 0.22), (-0.98, 0.52), (-0.84, 0.82), (-0.42, 1.02), (0, 1.08), (0.42, 1.02), (0.84, 0.82), (0.98, 0.52), (1.0, 0.22))
    for k, y in enumerate((-0.004, 0.036, 0.074)): orlada(j, arco([y, y + 0.008, y + 0.044, y + 0.050], 0.016 - k * 0.003, alto, 0.045), 0.0065, 'B', acab='ferro', esp=0.010, bisel=0.0028, eixo=meio, angulo=24, parafusos=[(1.5, 1), (1.5, 7)])
    malha(j, 'cobre', arco([0.126, 0.136, 0.164, 0.192, 0.214, 0.230], 0.008), esp=0.012, bisel=0.0038, eixo=meio, angulo=24, tampas=(False, True), frisos=[[(1.2, 0), (1.2, 8)]])
    malha(j, 'cobre', arco([-0.130, -0.116, -0.092, -0.062], 0.008, ((-1, 0), (-1.04, 0.36), (-0.9, 0.62), (-0.42, 0.72), (0, 0.74), (0.42, 0.72), (0.9, 0.62), (1.04, 0.36), (1, 0))), esp=0.012, bisel=0.0035, eixo=meio, angulo=24, tampas=(True, False), parafusos=[(2.3, 1), (2.3, 7)])
    s = np.array([(-0.050, -0.128), (0.050, -0.128), (0.068, -0.105), (0.070, -0.060), (0.064, -0.010), (0.072, 0.050), (0.084, 0.110), (0.082, 0.170), (0.062, 0.214), (0.034, 0.232), (-0.034, 0.232), (-0.062, 0.214), (-0.082, 0.170), (-0.084, 0.110), (-0.072, 0.050), (-0.064, -0.010), (-0.070, -0.060), (-0.068, -0.105)])
    malha(j, 'couro', [[(x * k, y0 * k + 0.002, z) for x, y0 in s] for z, k in ((-0.108, 0.95), (-0.113, 1), (-0.1365, 1), (-0.1405, 0.97))], True, 0, 0.0025, eixo=lambda c: V(0, min(max(c[1], -0.06), 0.16), c[2]), tampas=(True, True), angulo=35, frisos=[[(1.4, 0), (1.4, 17.9)]])


# ---- Armas: cabo ao longo de Y; lâmina para baixo (-Z) e martelo para cima (+Z) ------------------------------
def encolher(c, d):
    """Contorno (anti-horário ou não) com todos os lados recuados em d."""
    c = np.array(c, float); n = len(c); area = sum(c[i - 1][0] * c[i][1] - c[i][0] * c[i - 1][1] for i in range(n)); s = 1 if area > 0 else -1; q = []
    for i in range(n):
        a, b = c[i] - c[i - 1], c[(i + 1) % n] - c[i]; a /= np.linalg.norm(a); b /= np.linalg.norm(b); m = V(-a[1] - b[1], a[0] + b[0], 0)[:2] * s; k = max(1 + a @ b, 0.35)
        q.append(c[i] + m / k * d)
    return q


def folha(junta, acab, contorno, meia, chanfro, fio=0.0008, **o):
    """Lâmina no plano Y-Z: gume fino na beirada, engrossando até `meia` espessura."""
    dentro = encolher(contorno, chanfro); L = lambda c, x: [(x, a, b) for a, b in c]; m = np.mean(contorno, 0)
    return malha(junta, acab, [L(dentro, -meia), L(contorno, -fio), L(contorno, fio), L(dentro, meia)], True, 0, 0.0012, eixo=centro(0, *m), tampas=(True, True), angulo=16, **o)


def machado():
    j = 'machado'; f = (0, 1, 0); H = 0.66
    torno(j, 'ferro', [(0.0165, -0.36), (0.0165, 0.80)], (0, 0, 0), f, 8, angulo=30, frisos=[[(0.35, c), (0.98, c)] for c in (0.5, 2.5, 4.5, 6.5)])
    malha(j, 'couro', [[(r * math.cos(t), y, r * math.sin(t)) for t in [2 * math.pi * k / 10 for k in range(10)]] for y, r in ((-0.255, 0.019), (-0.25, 0.021), (0.13, 0.021), (0.135, 0.019))], True, 0, 0.001, eixo=lambda c: V(0, c[1], 0), angulo=60, pingue=True)
    voltas = np.linspace(0, 11 * 2 * math.pi, 11 * 7)
    cinta(j, 'couro', [(V(0.021 * math.cos(t), -0.245 + 0.37 * t / voltas[-1], 0.021 * math.sin(t)), V(math.cos(t), 0, math.sin(t))) for t in voltas], 0.017, 0.0028, bisel=0.0006)
    for y in (-0.275, 0.140, 0.300, 0.455): torno(j, 'cobre', [(0.017, 0), (0.0245, 0.002), (0.0265, 0.007), (0.0265, 0.013), (0.0245, 0.018), (0.017, 0.020)], (0, y, 0), f, 10)
    torno(j, 'cobre', [(0.018, 0), (0.026, 0.006), (0.026, 0.022), (0.020, 0.030), (0.029, 0.046), (0.031, 0.060), (0.018, 0.092), (0, 0.112)], (0, -0.335, 0), (0, -1, 0), 8)
    torno(j, 'cobre', [(0.018, 0), (0.024, 0.006), (0.024, 0.018), (0.012, 0.034), (0, 0.060)], (0, 0.80, 0), f, 8)
    # Lâmina: aço polido no gume e corpo azulado recortado como nuvem.
    gume = [(H - 0.050, -0.020), (H - 0.058, -0.110), (H - 0.120, -0.168), (H - 0.205, -0.222), (H - 0.255, -0.262), (H - 0.215, -0.292), (H - 0.150, -0.318), (H - 0.070, -0.334), (H + 0.010, -0.336), (H + 0.090, -0.322), (H + 0.160, -0.296), (H + 0.232, -0.252), (H + 0.172, -0.212), (H + 0.112, -0.166), (H + 0.060, -0.110), (H + 0.050, -0.020)]
    folha(j, 'fio', gume, 0.0085, 0.030)
    corpo = [(H - 0.046, -0.020), (H - 0.046, -0.105), (H - 0.092, -0.150), (H - 0.150, -0.188), (H - 0.176, -0.222), (H - 0.128, -0.232), (H - 0.112, -0.268), (H - 0.058, -0.258), (H - 0.030, -0.288), (H + 0.018, -0.264), (H + 0.052, -0.284), (H + 0.084, -0.248), (H + 0.140, -0.246), (H + 0.158, -0.212), (H + 0.120, -0.186), (H + 0.090, -0.148), (H + 0.046, -0.105), (H + 0.046, -0.020)]
    folha(j, 'azulado', corpo, 0.0165, 0.007, 0.0095)
    for a in (-1, 1):
        for q in ([(H - 0.026, -0.080), (H - 0.050, -0.135), (H - 0.088, -0.172), (H - 0.110, -0.205)], [(H + 0.026, -0.080), (H + 0.048, -0.135), (H + 0.080, -0.176), (H + 0.102, -0.210)], [(H, -0.085), (H - 0.010, -0.150), (H + 0.010, -0.190), (H - 0.004, -0.235)]):
            cinta(j, 'cobre', [(V(a * 0.0168, y, z), V(a, 0, 0)) for y, z in q], 0.006, 0.0026, bisel=0.0006)
    # Cabeça do martelo, do outro lado.
    torno(j, 'azulado', [(0.040, 0.020), (0.044, 0.060), (0.050, 0.078), (0.060, 0.120), (0.078, 0.150), (0.078, 0.186), (0.068, 0.198), (0, 0.198)], (0, H, 0), (0, 0, 1), 8, math.pi / 8, 0.0028, angulo=20)
    for z, r in ((0.062, 0.049), (0.132, 0.0715)): torno(j, 'cobre', [(r - 0.012, 0), (r, 0.002), (r + 0.004, 0.007), (r, 0.014), (r - 0.012, 0.016)], (0, H, z), (0, 0, 1), 8, math.pi / 8, 0.0014, angulo=20)
    # Peça central de cobre em losango comprido, com o raio.
    c = [(H - 0.150, 0), (H - 0.085, -0.046), (H + 0.085, -0.046), (H + 0.150, 0), (H + 0.085, 0.046), (H - 0.085, 0.046)]
    L = lambda k, x: [(x, H + (y - H) * k, z * k) for y, z in c]
    malha(j, 'cobre', [L(0.70, -0.052), L(0.80, -0.058), L(1, -0.046), L(1, 0.046), L(0.80, 0.058), L(0.70, 0.052)], True, 0, 0.0026, eixo=centro(0, H, 0), tampas=(True, True), angulo=10)
    for a in (-1, 1): raio(j, [(a * 0.0535, H + y, z) for y, z in ((0.090, 0.003), (0.055, -0.013), (0.032, 0.013), (0.0, -0.012), (-0.022, 0.013), (-0.056, -0.011), (-0.090, 0.002))], 0.0044)


def martelo():
    j = 'martelo'; Y = 0.40
    cano(j, 'couro', [(0, -0.165, 0.012), (0, -0.06, 0), (0, 0.08, 0.002), (0, 0.22, 0.010), (0, 0.345, 0)], [0.0175, 0.019, 0.0185, 0.020, 0.023], 8, suave=3, angulo=70, dobras=(0.004, 0, 0.3))
    t = [2 * math.pi * k / 16 for k in range(16)]
    malha(j, 'ferro', [[(x, -0.205 + (0.032 + r) * math.cos(a), 0.016 + (0.032 + r) * math.sin(a)) for a in t] for x, r in ((-0.009, 0), (0, -0.009), (0.009, 0), (0, 0.009), (-0.009, 0))], True, 0, 0.001, eixo=lambda c: (lambda d: V(0, -0.205, 0.016) + d / np.linalg.norm(d) * 0.032)(V(0, c[1] + 0.205, c[2] - 0.016)), angulo=95)
    torno(j, 'cobre', [(0.018, 0), (0.028, 0.002), (0.028, 0.020), (0.018, 0.022)], (0, 0.316, 0.001), (0, 1, 0), 8)
    b = torno(j, 'cobre', [(0.060, -0.086), (0.072, -0.074), (0.076, -0.040), (0.076, 0.040), (0.072, 0.074), (0.060, 0.086)], (0, Y, 0), (0, 0, 1), 12, math.pi / 12, 0.002, angulo=20, frisos=[[(2, c), (3, c)] for c in range(0, 12)], rebaixos=[(r, c + 0.5, 0.012, 0.010, 0.002) for c in range(12) for r in (2.15, 2.85)])
    for a in (-1, 1):
        torno(j, 'azulado', [(0.062, 0.070), (0.082, 0.074), (0.084, 0.084), (0.084, 0.122), (0.070, 0.146), (0.040, 0.152), (0, 0.152)], (0, Y, 0), (0, 0, a), 12, math.pi / 12, 0.0026, angulo=16)
    raio(j, [(0.0785 * math.cos(q), Y + 0.0785 * math.sin(q), 0.018 if i % 2 else -0.018) for i, q in enumerate(np.linspace(0, 2 * math.pi, 17))], 0.004)


for montar in (tronco, elmo, quadril, ombro_placas, ombro_pele, antebraco, coxa, canela, bota, machado, martelo): montar()
COLECAO = construir('Estrondo', ACABAMENTOS, SAIDA, 'estrondo_', (0.42, 0.12, 1.0), JUNTAS_ESTRONDO, DESGASTE)
