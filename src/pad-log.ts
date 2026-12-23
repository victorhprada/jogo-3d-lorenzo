/** Names of the "standard" gamepad buttons, by index. */
const NAMES = ['X', 'Círculo', 'Quadrado', 'Triângulo', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', 'Seta cima', 'Seta baixo', 'Seta esquerda', 'Seta direita', 'PS', 'Touchpad'];
type Pad = Pick<Gamepad, 'index' | 'id' | 'mapping' | 'buttons'>;
export const buttonName = (i: number) => `${NAMES[i] ?? 'desconhecido'} (${i})`;

/** Reports what the browser gets from every gamepad: changes to the console, and to the panel when there is one. */
export function createPadLog(panel: HTMLElement | null, write: (line: string) => void = (line) => console.info(line)) {
  const down = new Map<string, boolean>(), lines: string[] = [];
  let known = '', last = '';
  const log = (line: string) => {
    write(`[controle] ${line}`);
    lines.unshift(line);
    lines.length = Math.min(lines.length, 8);
  };
  return {
    /** status: what became of the thunderstorm; logged when it changes. */
    update(pads: (Pad | null)[], used: Pad | null | undefined, status: string) {
      const found = pads.filter((p) => p !== null);
      const list = found.map((p) => `#${p.index} ${p.id}, formato ${p.mapping || 'desconhecido'}${p.index === used?.index ? ', em uso' : ', ignorado'}`).join('\n') || 'nenhum controle; aperte um botão dele';
      if (list !== known) log(`Controles: ${known = list}`);
      for (const p of found) p.buttons.forEach((b, i) => {
        const key = `${p.index}/${i}`;
        if (b.pressed === (down.get(key) ?? false)) return;
        down.set(key, b.pressed);
        log(`#${p.index} ${buttonName(i)} ${b.pressed ? 'apertado' : 'solto'}`);
      });
      if (status !== last) log(`Tempestade: ${last = status}`);
      if (panel) panel.textContent = [list, `Tempestade: ${status}`, '', ...lines].join('\n');
    },
  };
}
