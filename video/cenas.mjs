// As cenas do vídeo. Cada função roda dentro do jogo, 60 vezes por segundo: t = segundos (negativo enquanto aquece,
// antes de gravar), g = window.game, c = comandos de video/capturar.mjs. Não enxergam nada fora de si mesmas.
export const CENAS = {
  abertura: {
    dura: 7, limpo: true,
    roda: (t, g, c) => {
      // Começa de frente para o herói e dá a volta enquanto a armadura fecha; depois decola.
      c.olha(2.7 - Math.min(t, 4.6) * 0.55, t < 4.6 ? -0.02 : 0.3, t ? 2 : 999);
      if (t > 4.6) c.segura('Space');
    },
  },
  voo: {
    aquece: 4, dura: 4.5,
    roda: (t, g, c) => {
      if (t < -1) return c.segura('Space');
      c.voa(0.3 * Math.sin(t * 0.7), 62 - 28 * Math.sin(Math.max(0, t) * 0.4));
    },
  },
  mergulho: {
    aquece: 4, dura: 2.4,
    roda: (t, g, c) => {
      if (t < 0) c.segura('Space');
      c.olha(0.5 + t * 0.25, -0.45, t > 0 ? 1 : 999);
      c.toca(0.5, 'KeyF');
    },
  },
  combate: {
    aquece: 4.5, dura: 3.6,
    roda: (t, g, c) => {
      if (g.hero.position.y < 45) c.segura('Space');
      const alvo = c.perto(g.combat.drones.filter((d) => d.visible));
      if (!alvo) return c.segura('KeyW');
      const erro = c.mira(alvo.position, 2.6), longe = alvo.position.distanceTo(g.hero.position);
      if (longe > 45) c.segura('KeyW');
      if (erro < 0.08 && longe < 160) c.atira();
      c.toca(1, 'KeyR'); c.toca(2.6, 'Digit1'); c.toca(5.4, 'KeyR');
    },
  },
  couracado: {
    aquece: 2.5, dura: 5.8,
    antes: (g, c) => c.leva(g.missions.beacons.find((b) => b.kind === 'heavy').position, 0.2),
    roda: (t, g, c) => {
      c.toca(-2.3, 'KeyT');
      if (g.hero.position.y < 30) c.segura('Space');
      const alvo = g.missions.target;
      if (!alvo) return;
      const erro = c.mira(alvo, 2.6);
      c.segura('KeyA');
      if (erro < 0.1) c.atira();
      c.toca(0.6, 'KeyR'); c.toca(3.4, 'Digit2');
    },
  },
  rota: {
    aquece: 2, dura: 6,
    antes: (g, c) => c.leva(g.missions.beacons.find((b) => b.kind === 'race').position, 0.2),
    roda: (t, g, c) => {
      c.toca(-1.8, 'KeyT');
      if (t < -1) return c.segura('Space');
      const anel = g.missions.target;
      if (!anel) return;
      const erro = c.mira(anel, 2.4);
      c.segura('KeyW');
      if (erro < 0.25) c.segura('ShiftLeft');
    },
  },
  estrondo: {
    mundo: '?heroi=estrondo', aquece: 0.5, dura: 4.2, limpo: true,
    roda: (t, g, c) => {
      if (t < 2.4) return c.olha(2.6 - Math.max(0, t) * 1.05, -0.02, t > 0 ? 2 : 999);
      c.atira();
    },
  },
  enxame: {
    mundo: '?heroi=estrondo', aquece: 4.5, dura: 6.5,
    antes: (g, c) => c.leva(g.missions.beacons.find((b) => b.kind === 'swarm').position, 0.2),
    roda: (t, g, c) => {
      c.toca(-4.3, 'KeyT');
      if (g.hero.position.y < g.missions.beacons.find((b) => b.kind === 'swarm').position.y + 38) c.segura('Space');
      const alvo = g.missions.target;
      if (!alvo) return;
      const erro = c.mira(alvo, 2.8), longe = alvo.distanceTo(g.hero.position);
      if (longe > 14) c.segura('KeyW');
      if (erro < 0.15 && longe < 12) c.atira();
      c.toca(0.8, 'KeyR'); c.toca(2.2, 'Digit1'); c.toca(3.8, 'Digit2'); c.toca(5.4, 'Digit1');
    },
  },
  asgard: {
    mundo: '?heroi=estrondo&mundo=asgard', aquece: 5, dura: 7,
    roda: (t, g, c) => {
      if (t < -1) return c.segura('Space');
      c.voa(1 - Math.max(0, t) * 0.3, 85, 1.2);
    },
  },
  asgard2: {
    mundo: '?mundo=asgard', aquece: 5, dura: 5,
    roda: (t, g, c) => {
      if (t < -1) return c.segura('Space');
      c.voa(-0.9 + Math.max(0, t) * 0.25, 60, 1.2);
    },
  },
  // --- Outras câmeras: c.olhos() é primeira pessoa, c.filma() põe a câmera onde a cena quiser. ---
  orbita: {
    aquece: 3, dura: 6, limpo: true,
    roda: (t, g, c) => {
      if (g.hero.position.y < 70 && t < 3) c.segura('Space');
      c.olha(0.4, 0, 1);
      c.toca(3, 'KeyF'); c.toca(4.7, 'Digit1');
      const h = g.hero.position, a = 0.6 + t * 0.75;
      c.filma([h.x + Math.sin(a) * 5.5, h.y + 2.2 - t * 0.15, h.z + Math.cos(a) * 5.5], null, 50);
    },
  },
  p1voo: {
    aquece: 4, dura: 6,
    roda: (t, g, c) => {
      c.olhos(86);
      if (t < -1) return c.segura('Space');
      c.voa(0.3 * Math.sin(t * 0.7), 62 - 28 * Math.sin(Math.max(0, t) * 0.4));
      c.toca(2.2, 'KeyQ'); c.toca(4.4, 'KeyQ');
    },
  },
  rasante: {
    aquece: 4, dura: 4.5, limpo: true,
    roda: (t, g, c) => {
      if (t < -1) return c.segura('Space');
      c.voa(-0.6 + Math.max(0, t) * 0.12, 26, 1.2);
      const h = g.hero.position, v = g.hero.velocity, n = Math.max(1, Math.hypot(v.x, v.z));
      c.filma([h.x - (v.x / n) * 4.2 + (v.z / n) * 1.4, h.y + 0.5, h.z - (v.z / n) * 4.2 - (v.x / n) * 1.4], { x: h.x + v.x / n * 6, y: h.y + 1.6, z: h.z + v.z / n * 6 }, 96);
    },
  },
  p1combate: {
    aquece: 4.5, dura: 7,
    roda: (t, g, c) => {
      c.olhos();
      if (g.hero.position.y < 45) c.segura('Space');
      const alvo = c.perto(g.combat.drones.filter((d) => d.visible));
      if (!alvo) return c.segura('KeyW');
      const erro = c.mira(alvo.position, 2.6), longe = alvo.position.distanceTo(g.hero.position);
      if (longe > 45) c.segura('KeyW');
      if (erro < 0.08 && longe < 160) c.atira();
      c.toca(1, 'KeyR'); c.toca(2.6, 'Digit1'); c.toca(4.6, 'Digit2'); c.toca(5.6, 'KeyR');
    },
  },
  impacto: {
    aquece: 4, dura: 4.5, limpo: true, lento: true,
    roda: (t, g, c) => {
      if (t < 0) c.segura('Space');
      c.olha(0.5, -0.45, 999);
      c.toca(0.1, 'KeyF');
      const h = g.hero.position;
      // Acompanha a queda de lado, sem afundar no chão.
      c.filma([h.x + 7, Math.max(h.y - 1, g.world.groundHeight(h.x + 7, h.z + 5, h.y + 2) + 1.2), h.z + 5], null, 58);
    },
  },
  p1rota: {
    aquece: 2, dura: 8,
    antes: (g, c) => c.leva(g.missions.beacons.find((b) => b.kind === 'race').position, 0.2),
    roda: (t, g, c) => {
      c.olhos(86);
      c.toca(-1.8, 'KeyT');
      if (t < -1) return c.segura('Space');
      const anel = g.missions.target;
      if (!anel) return;
      const erro = c.mira(anel, 2.4);
      c.segura('KeyW');
      if (erro < 0.25) c.segura('ShiftLeft');
    },
  },
  p1couracado: {
    aquece: 2.5, dura: 6.5,
    antes: (g, c) => c.leva(g.missions.beacons.find((b) => b.kind === 'heavy').position, 0.2),
    roda: (t, g, c) => {
      c.olhos();
      c.toca(-2.3, 'KeyT');
      if (g.hero.position.y < 30) c.segura('Space');
      const alvo = g.missions.target;
      if (!alvo) return;
      const erro = c.mira(alvo, 2.6);
      c.segura('KeyA');
      if (erro < 0.1) c.atira();
      c.toca(0.6, 'KeyR'); c.toca(2, 'Digit1'); c.toca(3.8, 'Digit2');
    },
  },
  drone: {
    aquece: 2.5, dura: 5, limpo: true,
    antes: (g, c) => c.leva(g.missions.beacons.find((b) => b.kind === 'tour').position, 0.2),
    roda: (t, g, c) => {
      if (t < -1) return c.segura('Space');
      c.voa(0.4, 70, 1.2);
      const h = g.hero.position;
      c.filma([h.x + 4, h.y + 20 + t * 4, h.z + 9], null, 50);
    },
  },
  p1enxame: {
    mundo: '?heroi=estrondo', aquece: 4.5, dura: 7,
    antes: (g, c) => c.leva(g.missions.beacons.find((b) => b.kind === 'swarm').position, 0.2),
    roda: (t, g, c) => {
      c.olhos();
      c.toca(-4.3, 'KeyT');
      if (g.hero.position.y < g.missions.beacons.find((b) => b.kind === 'swarm').position.y + 38) c.segura('Space');
      const alvo = g.missions.target;
      if (!alvo) return;
      const erro = c.mira(alvo, 2.8), longe = alvo.distanceTo(g.hero.position);
      if (longe > 14) c.segura('KeyW');
      if (erro < 0.15 && longe < 12) c.atira();
      c.toca(0.8, 'KeyR'); c.toca(2.2, 'Digit1'); c.toca(3.8, 'Digit2'); c.toca(5.4, 'Digit1');
    },
  },
  asgardOrbita: {
    mundo: '?heroi=estrondo&mundo=asgard', aquece: 4, dura: 6, limpo: true,
    roda: (t, g, c) => {
      if (t < -1) return c.segura('Space');
      c.voa(1 - Math.max(0, t) * 0.2, 85, 1.2);
      const h = g.hero.position, a = 2.4 - t * 0.5;
      c.filma([h.x + Math.sin(a) * 5.5, h.y + 2, h.z + Math.cos(a) * 5.5], null, 46);
    },
  },
  // --- Poses para as capas (capas/capas.mjs tira quadros destas cenas): a câmera dá a volta no personagem. ---
  poseCarcara: {
    aquece: 5, dura: 4, limpo: true,
    roda: (t, g, c) => {
      if (g.hero.position.y < 70) c.segura('Space');
      c.olha(0.4, 0.1, 1);
      const h = g.hero.position, a = t * 1.57;
      c.filma([h.x + Math.sin(a) * 4.2, h.y + 0.5, h.z + Math.cos(a) * 4.2], null, 42);
    },
  },
  poseAtaque: {
    aquece: 5, dura: 4, limpo: true,
    roda: (t, g, c) => {
      if (g.hero.position.y < 70) c.segura('Space');
      c.olha(0.4, 0.05, 1);
      c.atira(); c.toca(0.5, 'Digit2'); c.toca(2.5, 'Digit1');
      const h = g.hero.position, a = 3.9 + t * 0.5;
      c.filma([h.x + Math.sin(a) * 5, h.y + 0.9, h.z + Math.cos(a) * 5], null, 46);
    },
  },
  posePiloto: {
    aquece: 8, dura: 4, limpo: true,
    roda: (t, g, c) => {
      c.toca(-2.5, 'KeyV');
      c.olha(0.4, 0, 1);
      const h = g.hero.position, a = t * 1.57;
      c.filma([h.x + Math.sin(a) * 3.4, h.y + 1.3, h.z + Math.cos(a) * 3.4], null, 42);
    },
  },
  poseEstrondo: {
    mundo: '?heroi=estrondo&mundo=asgard', aquece: 5, dura: 4, limpo: true,
    roda: (t, g, c) => {
      if (g.hero.position.y < 45) c.segura('Space');
      c.olha(1, 0.05, 1);
      c.toca(1, 'KeyR'); c.toca(3, 'KeyR');
      const h = g.hero.position, a = t * 1.57;
      c.filma([h.x + Math.sin(a) * 4.4, h.y + 0.5, h.z + Math.cos(a) * 4.4], null, 42);
    },
  },
  poseEstrondoCidade: {
    mundo: '?heroi=estrondo', aquece: 5, dura: 4, limpo: true,
    roda: (t, g, c) => {
      if (g.hero.position.y < 70) c.segura('Space');
      c.olha(0.4, 0.05, 1);
      c.toca(1.2, 'Digit2');
      const h = g.hero.position, a = t * 1.57;
      c.filma([h.x + Math.sin(a) * 4.4, h.y + 0.5, h.z + Math.cos(a) * 4.4], null, 42);
    },
  },
};
