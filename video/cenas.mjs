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
};
