import type { MeshBasicMaterial } from 'three';
import type { CreateHero, Input } from '../contracts.ts';
import { createAnimator } from './animate.ts';
import { createBeams } from './beam.ts';
import { createEffects } from './effects.ts';
import { createRig } from './model.ts';
import { createMotion, stepMotion } from './movement.ts';

const NOTHING: Input = {
  strafe: 0, forward: 0, up: false, down: false, boost: false, fire: false, dodge: false, slam: false,
  missiles: false, toggleFlight: false, chestBeam: false, handBeam: false, thunder: false, toggleSuit: false,
};

export const createHero: CreateHero = (scene, textureSize) => {
  const rig = createRig(textureSize), animator = createAnimator(rig), effects = createEffects(scene, rig), beams = createBeams(scene, rig);
  rig.object.name = 'Carcará';
  scene.add(rig.object);
  const motion = createMotion();
  return Object.assign(motion, {
    object: rig.object,
    beams,
    pods: rig.sides.map((side) => side.pod),
    suitUp() { rig.nano.start(); },
    update(rawDt, pressed, aim, world) {
      const dt = Math.min(rawDt, 1 / 20);
      if (!(dt > 0)) return;
      if (pressed.toggleSuit && motion.state !== 'slam') rig.nano.toggle();
      const open = rig.nano.update(dt);
      motion.suited = rig.nano.powered;
      let input = pressed;
      if (!motion.suited) {
        beams.active = null;
        if (motion.state !== 'ground') motion.state = 'jump';
        const { strafe, forward, up } = pressed;
        // In the air a second press of `up` would take off.
        input = { ...NOTHING, strafe, forward, up: up && motion.state === 'ground' };
      }
      for (const shell of rig.shells) shell.visible = !rig.nano.bare;
      if (open !== rig.pilot.visible) {
        rig.pilot.visible = open;
        for (const shell of rig.shells) shell.castShadow = !open && !(shell.material as MeshBasicMaterial).isMeshBasicMaterial;
      }
      beams.step(dt, input);
      const firing = input.fire && !beams.active;
      // Firing makes the body face the aim, which a beam needs too.
      stepMotion(motion, dt, beams.active ? { ...input, fire: true } : input, aim, world);
      animator.update(motion, dt, firing, aim, beams.active, rig.nano.pressing, rig.nano.grown);
      rig.object.updateMatrixWorld(true);
      const arm = effects.update(motion, dt, firing && animator.aiming > 0.7, aim, world);
      motion.fired = arm >= 0;
      if (motion.fired) animator.recoil[arm] = 1;
      beams.draw(motion, dt, aim, world);
    },
  } satisfies Pick<ReturnType<CreateHero>, 'object' | 'beams' | 'pods' | 'update' | 'suitUp'>);
};
