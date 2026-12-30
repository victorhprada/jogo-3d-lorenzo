// The duels with the villains. Each one has a rule of its own; its brief is only a riddle about it.
import * as THREE from 'three';
import type { Foe, Hero, Weapon, World } from '../contracts.ts';
import type { createCombat } from '../combat/combat.ts';
import { level } from '../difficulty.ts';
import { createCold, createSkin } from './skin.ts';
import { INNER } from '../city/layout.ts';
import { SUN } from '../city/materials.ts';
import { contains } from '../city/polygon.ts';
import { GIRTH, LINK } from './bodies/boitata.ts';
import { GIRTH as THICK, LINK as STEP, TAIL } from './bodies/jormungandr.ts';
import { SLAB } from './bodies/hrungnir.ts';
import { BLADE, HELM, OARS } from './bodies/hrym.ts';
import { buildBarrel } from './bodies/logi.ts';
import { buildAlarm } from './bodies/cuca.ts';
import { CASE } from './bodies/lobisomem.ts';
import { buildCat } from './bodies/utgarda.ts';
import { buildBush, buildPrint } from './bodies/curupira.ts';
import { BACK } from './bodies/mula.ts';
import { buildPots } from './bodies/gunnlod.ts';
import { buildCoffee } from './bodies/matinta.ts';
import { buildHoney } from './bodies/fulo.ts';
import { buildTiles } from './bodies/pisa.ts';
import { buildNet } from './bodies/ran.ts';
import { buildPost } from './bodies/surt.ts';
import { buildMirror } from './bodies/alamoa.ts';
import { buildPuddle } from './bodies/barba.ts';
import { buildHatch } from './bodies/caninana.ts';
import { buildDrift } from './bodies/leppa.ts';
import { buildRink } from './bodies/gato.ts';
import { buildLantern, buildSteed } from './bodies/nott.ts';
import { buildToy } from './bodies/garm.ts';
import { buildWhirl } from './bodies/romao.ts';
import { createSaci, type SaciAct } from './saci.ts';
import { LINK as RUNG } from './bodies/nidhogg.ts';
import { BOX, PLACE, TILT } from './bodies/tenaz.ts';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { strand } from './bodies/sculpt.ts';
import { bodyParts, createBody, loadParts, walks } from './villain-body.ts';
import type { Act, Body, Villain } from './villain-body.ts';

/** size: times the 2 m of the model. middle: from the feet to the point that is aimed at.
 *  health: a duel lasts minutes, and the strongest attack of a hero, on a weak spot, takes about a quarter of it. */
const LOOKS: Record<Villain, { size: number; middle: number; radius: number; health: number }> = {
  ferrugem: { size: 2.6, middle: 2.7, radius: 2.4, health: 900 },
  vespeira: { size: 2.2, middle: 2.6, radius: 2, health: 560 },
  miragem: { size: 2.2, middle: 2.6, radius: 1.9, health: 480 },
  eclipse: { size: 2.6, middle: 3.2, radius: 2.3, health: 450 },
  noel: { size: 2.4, middle: 2.6, radius: 2.3, health: 800 },
  thrym: { size: 2.7, middle: 2.8, radius: 2.4, health: 900 },
  thjazi: { size: 2.4, middle: 2.8, radius: 2.1, health: 800 },
  loki: { size: 2.3, middle: 2.6, radius: 1.9, health: 480 },
  fenrir: { size: 2.3, middle: 2.7, radius: 2.5, health: 600 },
  tenaz: { size: 2.6, middle: 2.7, radius: 2.5, health: 390 },
  boto: { size: 2.3, middle: 2.6, radius: 1.9, health: 480 },
  boitata: { size: 2.6, middle: 3.3, radius: 2.3, health: 480 },
  jormungandr: { size: 3.8, middle: 4.2, radius: 2.8, health: 600 },
  nidhogg: { size: 2.8, middle: 4, radius: 2.4, health: 480 },
  hrungnir: { size: 2.7, middle: 2.8, radius: 2.4, health: 400 },
  hel: { size: 2.4, middle: 2.8, radius: 2, health: 480 },
  hrym: { size: 3.6, middle: 2.6, radius: 2.4, health: 480 },
  cuca: { size: 2.7, middle: 2.6, radius: 2.3, health: 300 },
  lobisomem: { size: 2.4, middle: 2.6, radius: 2, health: 400 },
  mula: { size: 2.2, middle: 2.6, radius: 2.3, health: 400 },
  iara: { size: 2.4, middle: 2.6, radius: 1.8, health: 400 },
  curupira: { size: 2.1, middle: 2.6, radius: 1.8, health: 400 },
  skrymir: { size: 2.9, middle: 3, radius: 2.5, health: 400 },
  hugi: { size: 2, middle: 2.6, radius: 1.8, health: 395 },
  elli: { size: 2.1, middle: 2.6, radius: 2, health: 400 },
  utgarda: { size: 2.7, middle: 2.9, radius: 2.3, health: 440 },
  cabra: { size: 2.3, middle: 2.7, radius: 2, health: 395 },
  vaqueiro: { size: 2.2, middle: 2.6, radius: 2.3, health: 395 },
  mae: { size: 2.2, middle: 2.6, radius: 1.9, health: 395 },
  boi: { size: 2.3, middle: 2.6, radius: 2.4, health: 395 },
  anoes: { size: 2.2, middle: 2.55, radius: 2.3, health: 430 },
  baugi: { size: 2.5, middle: 2.95, radius: 2.6, health: 395 },
  gunnlod: { size: 2.4, middle: 2.9, radius: 2.3, health: 395 },
  bragi: { size: 2.4, middle: 2.95, radius: 2.4, health: 395 },
  perna: { size: 2.3, middle: 2.6, radius: 2.2, health: 395 },
  fulo: { size: 2.2, middle: 2.4, radius: 2.1, health: 400 },
  pisa: { size: 2.4, middle: 2.4, radius: 2.1, health: 400 },
  romao: { size: 2.2, middle: 2.6, radius: 2.1, health: 420 },
  ran: { size: 2.4, middle: 2.9, radius: 2.3, health: 400 },
  garm: { size: 2.3, middle: 2.6, radius: 2.4, health: 395 },
  nott: { size: 2.2, middle: 2.8, radius: 2.3, health: 400 },
  surt: { size: 2.5, middle: 2.8, radius: 2.6, health: 420 },
  alamoa: { size: 2.2, middle: 2.8, radius: 2.2, health: 400 },
  barba: { size: 2.4, middle: 2.8, radius: 2.6, health: 410 },
  caninana: { size: 2.4, middle: 2.9, radius: 2.3, health: 420 },
  cobra: { size: 2.9, middle: 3, radius: 2.7, health: 430 },
  treze: { size: 2.4, middle: 2.8, radius: 1.9, health: 400 },
  leppa: { size: 2.4, middle: 2.6, radius: 2.1, health: 400 },
  gato: { size: 2.4, middle: 2.6, radius: 2, health: 400 },
  gryla: { size: 2.5, middle: 2.8, radius: 2, health: 395 },
  velha: { size: 2.7, middle: 2.8, radius: 2.2, health: 400 },
  alviss: { size: 2.6, middle: 2.6, radius: 2.1, health: 400 },
  logi: { size: 2.5, middle: 2.6, radius: 2.1, health: 390 },
  skoll: { size: 2.4, middle: 2.7, radius: 2.4, health: 400 },
  mapinguari: { size: 2.8, middle: 2.75, radius: 2.4, health: 400 },
  papao: { size: 2.4, middle: 2.4, radius: 2.1, health: 420 },
  matinta: { size: 2.5, middle: 2.6, radius: 2, health: 440 },
};
export const WEAK_BACK = 2, CORE_HEALTH = 6, REFLECTIONS = 4, ROUNDS = 4;
const CORES = 3, SHOWN = 260, FALL = 2.8;
const WAVE_SPEED = 24, WAVE_END = 26, WAVE_TALL = 2.4, WAVE_DAMAGE = 0.3, STOMP = 14, LEAP_TIME = 1.2, TURN = 1.5, WALK = 7;
/** Presents of Noel: whoever shoots one in the air sends it back, and he is dizzy for a while. */
export const DIZZY = 2, RETURNED = 60;
const GIFTS = 6, GIFT_SPEED = 24, GIFT_BLAST = 4.5, GIFT_DAMAGE = 0.2, GIFT_BACK = 60, DIZZY_TIME = 3.2;
/** Thrym: how much deeper a blow goes into the open crack, and the seconds until it freezes again. */
export const CRACKED = 2;
const THAW = 2.8;
/** Thjazi: how much deeper a blow goes while his wings burn, how close to a fire they catch, and for how long. */
export const BURNT = 2;
const FIRES = 4, FLAME = 6, BURN_TIME = 4.5;
/** Loki: seconds as himself after a mask is torn off or worn out, and the longest he wears one. */
const UNMASKED = 9, WORN_OUT = 5, MASK_TIME = 30;
/** Fenrir: turns of the ribbon that hold him, rings in each, how close the hero passes, and the seconds he takes to breathe. */
export const TURNS = 3;
const LOOPS = 5, LOOP_REACH = 3.4, BREATH = 15, BITE = 0.18;
/** Tenaz: what his shell takes, and each container he can move to; how many there are, the seconds he stands there in his underpants when it breaks, and those until another one is washed ashore. */
export const SHELL = 50, CRATE = 30;
const CRATES = 4, DAZED = 4.5, ASHORE = 24, SCUTTLE = 8, CHARGE = 26, PINCH = 0.2;
/** Boto: how fast the hero flies to raise a wind (m/s), and how close he passes; seconds without the hat, those in which he holds it with his hand afterwards, and those of a beat of his music. */
export const GUST = 30, WHISK = 7;
const BARE = 7, HOLD = 5, BEAT = 0.55, SPIN = 40, SPIN_DAMAGE = 0.14, LYING = 1;
/** Boitatá: it only sees what moves faster than this (m/s). Seconds of stillness until it loses the hero, those it looks for him before it puts its fire out, those it stays dark, and those it sees everything after it lights up again. */
export const STILL = 3, LOSE = 1.2, SEEK = 1.6;
const DARK = 6.5, WARN = 1.3, GLARE = 2.5, STARTLE = 0.6, FLARE = 10, FLARE_DAMAGE = 0.2, SNAP = 42, SNAP_DAMAGE = 0.18, TOUCH_DAMAGE = 0.05, LINKS = 28;
/** Jörmungandr: no blow brings her down, but she bites whatever is before her, and her own tail closes the circle. Bites it takes; pieces of her body; how close to the end of the tail her mouth must pass the first time (m), one less each time; seconds she holds it. */
export const BITES = 3;
const COILS = 64, CATCH = 6, CLENCH = 3.2, LUNGE = 40, LUNGE_DAMAGE = 0.2, ASLEEP = 11, RAINBOW = [0xff4a4a, 0xff9a3a, 0xffe04a, 0x5ae06a, 0x4ab8ff, 0x7a6aff, 0xc86aff];
/** Hrungnir: his shield stops everything, but he fears whoever comes from below, and climbs on it. What makes him: how low the hero flies (m over his feet), how fast (m/s), how near, and for how long. Seconds he stands on the shield, and those until he can be fooled again. */
export const PERCHED = 8;
const LOW = 3, SWIFT = 12, BELOW = 26, FOOLED = 0.8, WARY = 6, RUSH = 25, RUSH_DAMAGE = 0.2;
/** Hrym: the hull grows back like a nail, and so do the oars. Without those of one side the ship turns in circles, and the captain, dizzy at the helm, is within reach. What each oar takes; seconds until it grows again, and those the ship spins. */
export const OAR = 22, ADRIFT = 6.5;
const REGROW = 9, RAM = 30, RAM_DAMAGE = 0.2;
/** Hel: a blow on her warm side hurts, and on the icy one it gives her part of it back. She keeps her cold shoulder towards the hero, but turns slower than he flies, and stands still to attack. Part of a blow that heals; how far she turns that shoulder (rad) and how fast (rad/s); seconds between changes of side, and those a change takes; those she sits at the end. */
export const HEALS = 0.5;
const SHOULDER = 1, REGAL = 1, CHANGE = 17, WHIRL = 0.9, SEATED = 8;
/** Nidhogg: he chews whatever hits him. A bite that misses near the ground leaves his teeth stuck in it. Seconds stuck; how far he bites (m) and how fast; where the front teeth are, times his size, with the neck up and with the head down; seconds to dig to another place; pieces of his body. */
export const STUCK = 5.2;
/** Matinta Perera: blows get lost in her feathers, but she never says no to a coffee. Whoever lands beside one that is served has her for company, as an old woman with her hands full. How close to it he stands (m) and for how long; seconds she takes to come down, and those she drinks. */
export const SIP = 6.5;
/** Bicho-Papão: the farther the hero, the bigger he looks, and a shadow that big is not even there. Up close he is a small, scared thing. Times his size from near and from far; the distances (m) at which he stops growing; under what size blows reach him; seconds he hides his face, once somebody is near, before he jumps away. */
export const REAL = 0.7;
const TINY = 0.5, HUGE = 2.2, FACE_TO_FACE = 9, ACROSS = 42, HIDING = 4.2;
/** Mapinguari: his fur feels nothing. The hand on his belly goes round, faster and faster, and when it gets to the top every alarm rings and the mouth opens: only then, and only from the front, do blows reach him. That is also when he breathes everything in: seconds for a turn, seconds open, how far (m) and how hard (m/s²) he pulls, how close he bites, and the damage. */
const TURN_OF_HAND = 8, YAWN = 6.5, INHALE = 34, SUCK = 13, MOUTHFUL = 5.5, CHOMP = 0.22;
/** Cuca: no blow tires her, it only wakes her up. What keeps her awake are the alarm clocks around the bed; without them, and without anybody shooting, she yawns, and each yawn takes a part of her strength. Then the snooze is over and they ring again. Yawns until she sleeps, blows to stop a clock, how far from her they turn (m), seconds of silence for a yawn, seconds of noise until a spare clock rings, how close a yawn is catching (m), and how much she can be hit before she loses a yawn: six times as much while the clocks ring, for they are in front of her. For some seconds after the last clock stops she minds nothing: a beam that began before may finish. */
export const NAPS = 3, WOUND = 20;
const ROUND_BED = 7.5, HUSH = 3.2, DIN = 2.2, CATCHING = 13, RUDE = 10, GRACE = 5.5;
/** Sköll: he runs round and round, always the way of the sun, and his tail sweeps away whatever comes. He has never looked ahead: somebody who comes the other way, or waits on his track, gives him such a fright that he brakes, and the light in his belly is there to be hit. Metres from the middle of the track, metres and share of the way ahead that he notices, how far up or down, his speed (m/s) and what each fright adds, seconds stopped, seconds until he can be frightened again, and the damage of being run over. */
export const TRACK = 27;
const AHEAD = 17, IN_THE_WAY = 0.72, LEVEL = 7, GALLOP = 19, FASTER = 1.2, BRAKES = 5.6, BLIND = 2.4, TRAMPLE = 0.2;
/** The Lobisomem: he sidesteps every blow, but he carries his briefcase in his left hand. When it bursts open he drops everything to pick up the receipts, one by one, in order. What the case takes, how much of it he mends in a second, how long the filing takes; his lunge: speed (m/s) and damage; seconds and speed of a sidestep. */
export const FILING = 9, LOCK = 7;
const MEND = 1, POUNCE = 27, SWIPE = 0.16, SIDLE = 0.22, SIDLING = 17;
/** The Mula sem Cabeça: blows only feed her fire. She runs because everybody runs from her; whoever stays on her back for RIDE seconds calms her down, for CALM. How fast she forgets a rider who jumped off, her gallop (m/s), and what being run over costs. */
export const RIDE = 2.4, CALM = 9;
const FORGETS = 0.3, BOLT = 24, HOOVES = 0.17;
/** The Iara: her wave takes every blow. Then she sings, for SONG seconds: whoever looks at her loses shield, bit by bit; whoever keeps his back to her for SHY of them makes her so curious that she comes out of the water, for CURIOUS. How often the song bites, how much, and how straight at her counts as looking (cosine). */
export const SONG = 6.5, SHY = 1.7, CURIOUS = 13;
const VERSE = 0.65, CHARM = 0.03, LOOKING = 0.35;
/** The Curupira: no blow finds him in the open. Every now and then he hides in one of BUSHES bushes and leaves footprints; his feet point backwards, so he is where they seem to come from. The right bush drops him, TANGLED for a while; the wrong one is full of thorns. How long he waits in there, what a bush takes, how big it is, how many footprints at most, the damage of a thorn, and how much of his health a good laugh gives him back. */
export const BUSHES = 4, TANGLED = 10, LURKING = 14, TWIGS = 7;
const BUSH = 3.1, PRINTS = 16, THORN = 0.07, GIGGLE = 0.1;
/** Skrymir walks, fights and snores in his sleep: a blow, to him, is a leaf falling. But he wakes up when his bed shakes: a dive into the ground beside him, no farther than TREMOR metres and at THUD m/s at least. AWAKE is how long he sits there, before he dozes off again. Then he is fast asleep for DEEP seconds, and not even that wakes him. */
export const TREMOR = 11, THUD = 14, AWAKE = 8.5, DEEP = 9;
/** Hugi is a thought: he has left before the blow arrives, and he runs beside whoever goes faster than FAST m/s. But a thought has no brakes: ABREAST seconds side by side and a sudden stop, within SCREECH seconds, and he runs on, trips, and lies there SPRAWLED for a while. */
export const FAST = 17, ABREAST = 0.7, SCREECH = 1.1, SPRAWLED = 11;
/** The charge through the hero and how much it hurts; how far a stumble carries him, in seconds and m/s. */
const BARGE = 0.55, SHOVE = 0.17, STUMBLE = 0.7, SKID = 22;
/** Elli is old age: no blow moves her. Every now and then she opens her arms and comes for a hug, for EMBRACE seconds. Whoever is in the air, or still moving, is thrown (THROW); whoever waits for her, both feet on the ground, gets the hug, and she sits down for RESTING seconds and lets them practise on her belt. */
export const EMBRACE = 3.2, RESTING = 10.5;
const THROW = 0.2, REACH = 3.4, HURRY = 13;
/** Utgarda-Loki: the giant king is a stage set, and every blow goes through him. The king is the grey cat who watches the fight, never far away. Hit the cat, and the curtain falls: there he is, SHRUNK, for EXPOSED seconds. How big the cat is (m). */
export const EXPOSED = 10;
const SHRUNK = 0.62, CAT = 1.9;
/** The Cabra Cabriola speaks with other people's voices, and every order is a lie. "Attack now!" (ORDER seconds): her forehead is a wall, the blow comes back (REBUTT) and she goes on. Whoever holds fire the whole time makes her change the story to "Do not attack!": then she has her guard down for PLEA seconds. WARNING is the time to let go of the trigger. */
export const ORDER = 4, PLEA = 11, WARNING = 1.1;
const REBUTT = 0.09;
/** The Vaqueiro Misterioso is never hit in the saddle. After SWINGS seconds of swinging it he throws a rope at LASSO m/s, for THROWN seconds at most; whoever is caught is hauled in, and at the end of HAUL seconds the rope snaps back at them. But a rope has two ends: who reaches the end of it (SPARE metres more than when it caught) at JERK m/s pulls him off the horse, and he sits there for FALLEN seconds. */
export const JERK = 36, FALLEN = 12;
const SWINGS = 1.3, LASSO = 46, THROWN = 1.5, HAUL = 6, SPARE = 11, ROPE = 18;
/** The Mãe do Ouro offers: NUGGETS lumps of gold around the hero, which drift after them at TEMPT m/s for BURNING seconds. Each one picked up within PALM metres heals her and weighs on the armour (LADEN seconds of it). Whoever takes none until they burn out leaves her without a word: she comes down to ask why, for ASTONISHED seconds. */
export const NUGGETS = 9, BURNING = 5, ASTONISHED = 14, PALM = 1.4;
const TEMPT = 2.5, LADEN = 6, BLESSING = 0.02;
/** The Boi fights for real and can be brought down; then the crowd asks for the last blow. Whoever gives it (after MERCY seconds, time to let go of the trigger) sees him stand up as good as new, and the play starts again. The way out is to land within NEARBY metres of him, on foot and without a blow, and keep him company for COMPANY seconds. Nobody comes in FELLED seconds: he gets up with part of his health. */
export const FELLED = 16, MERCY = 2.5, NEARBY = 11, COMPANY = 3.5;
const RALLY = 0.35, HORNS = 0.16, STAMPEDE = 25;
/** Fjalar and Galar guard each other, and no blow gets past the spoons. But a hero who stays right between them for AMID seconds is too good to miss: they raise the spoons (HEAVE seconds) and charge from both sides. Whoever leaves at the last moment lets each of them hit the other: SEEING_STARS seconds. Leaving too early, they stop. How far from the line between them still counts as in the middle (m). */
export const AMID = 0.9, HEAVE = 0.95, SEEING_STARS = 10;
const LANE = 3.4, SANDWICH = 0.2, COLLIDE = 17;
/** Baugi has a drill for a hat, screwed on tight. Every now and then he spins for SPINNING seconds without leaving his place, and throws back all that hits him. Going round him against the spin unscrews the drill: UNSCREW radians, and it falls off, for BAREHEADED seconds. Going round with the spin only tightens it. */
export const SPINNING = 15, UNSCREW = 6, BAREHEADED = 11;
/** Farther than this, going round him does nothing (m). */
const AROUND_HIM = 24;
/** Gunnlöð sings the three pots, one after the other, NOTE seconds each, and then waits for REPLY seconds. Whoever hits them in the same order finishes the song, and she lowers her guard to listen, for LISTENING seconds. Out of order, she sighs and sings another one. */
export const NOTE = 0.95, REPLY = 18, LISTENING = 15;
/** Where the pots float beside her: across, up and towards the hero (m). The tall one over her head, the round one on one side, the flat one low on the other. */
const POT_GLOW = [0xff7a3a, 0x59b8ff, 0x7be07a];
const PERCH = [[0, 7.7, 0.6], [4.9, 4.3, 1.4], [-5, 1.7, 1.8]] as const, POT_NAMES = ['o alto', 'o redondo', 'o baixo'];
/** Bragi knows every blow by heart, and gives back the ones he has just heard. SURPRISES different ones in a row, with no other in between, and the harp slips from his hand: he listens for SPEECHLESS seconds. One he has heard since the first breaks the row, and so do FORGET seconds without a new one. */
export const SURPRISES = 3, SPEECHLESS = 12;
const FORGET = 16, SAME_BLOW = 0.8;
/** With her foot on the ground, the Perna Cabeluda kicks back whatever comes. But hopping is all she can do: when nobody has poked her for POKED seconds she goes for a big one, HOP metres up in HOP_TIME seconds, and at the top of it (HANGING, share of the hop on each side of the middle) she has nothing to stand on. One blow there, and she lands upside down: UPENDED seconds. */
export const POKED = 1.1, HOP = 13, HOP_TIME = 2.5, HANGING = 0.28, UPENDED = 13;
/** The hair of the Comadre Fulozinha stops every blow. There are pots of honey on the roofs around: whoever comes within GRAB metres of one takes it, and whoever brings it to her, within OFFER metres, has asked for leave. She ties her hair up and fights fair for COMBED seconds. A blow on her on the way breaks the pot. */
export const GRAB = 3.6, OFFER = 7, COMBED = 14;
/** The Pisadeira is all strength downwards: whatever comes from below meets the sole of her clog. She cannot bear anybody above her. A hero OVER metres higher than she is, for MIFFED seconds, makes her jump past him, onto a tower of tiles; she stands there for TEETER seconds, and comes down stamping if he goes under her. On jump number JUMPS there are no tiles left: she falls and sits in the street for GROUNDED seconds. */
export const OVER = 8, MIFFED = 0.7, TEETER = 6, JUMPS = 3, GROUNDED = 14;
const SPRING = 0.75; // s, each jump
/** Romãozinho in his whirlwind: nothing hits him in there, and he runs after whoever provokes him, for GALE_TIME seconds at GALE m/s. The Saci is there, hopping slowly, with a sieve: a whirlwind that passes within SIEVE metres of him stops, and the boy sits on the ground without his cap for CAPLESS seconds. The cap jumps back to his head, until the Saci has caught it CATCHES times: then it stays in his hand, and there is no more wind. */
export const GALE_TIME = 9, SIEVE = 3.4, CAPLESS = 12, CATCHES = 3;
const GALE = 14, BLOWN = 0.06, SACI_SIZE = 2.2, HOPPING = 3.4; // m/s; part of the shield; size; m/s
/** Rán: her net stops every blow. Every now and then, and whenever somebody provokes her, she casts it: it opens like a wall and comes for the hero. One mesh is torn. Whoever is in the hole when the net goes by leaves her with an empty net, which she pulls so hard that she gets tangled in it, for KNOTTED seconds. How wide and tall it is, where the hole is (either side, above or below the middle) and how big (m). */
export const KNOTTED = 9, NET = { wide: 28, tall: 15, x: 6.5, y: 2.5, gap: 3.3 };
const UNFOLD = 1, NET_SPEED = 11, NET_REACH = 34, NETTED = 0.13; // seconds in which it opens; m/s; metres it goes; part of the shield
/** Garm: his paw swats every blow away, and he never leaves his door. But whoever hits his ball, as big as a car, sends it bouncing: he forgets everything, runs after it and brings it back. With his mouth full he cannot bite, and he lies down with his belly up, for BELLY seconds. For DROOL seconds after that the ball is too slippery to throw again. */
export const BELLY = 12, DROOL = 3;
const TOY = 1.25, IN_AIR = 1.1, FETCHING = 18, GIVE_UP = 9; // the radius of the ball (m), seconds in the air, how fast he runs after it (m/s) and for how long
/** Nótt: her mantle swallows every blow. Three lanterns stand around her, and whoever passes close to one lights it. She puts them out one at a time, without any hurry, every SNUFF seconds. With all three burning together there is no shadow left for the mantle, which opens for DAYBREAK seconds. */
export const DAYBREAK = 10, SNUFF = 6;
const LAMP_TALL = 3.6, LAMP_REACH = 3.6; // how tall a lantern is, and how close one has to pass to light it (m)
/** Surt: whoever attacks the post meets his sword, and no blow gets through. Beside him there is a circle worn into the ground. Whoever lands in it and stays, for WATCH seconds in all, without attacking him, takes over the watch: he looks at the hero, looks at the post, and sits down for the first time ever, for SEATED_DOWN seconds. Out of the circle the count runs back; a blow starts it again. */
export const WATCH = 6, SEATED_DOWN = 12;
const POST = 3.3, SPARK_FALL = 1.15, SPARK_WIDE = 1.5; // radius of the circle (m), seconds a spark takes to come down, and how wide it lands (m)
/** The Alamoa is made of light, and every blow goes through her. Every now and then she turns her lamp on the hero and follows them with it, for LIMELIGHT seconds, as one follows an actor on a stage. Three mirrors of the ship stand around her. Whoever keeps one of them between the two sends the light back: after GLANCE seconds of it she sees herself for the first time, and stops to do her hair, solid as anybody, for VANITY seconds. */
export const VANITY = 10, LIMELIGHT = 5.5, GLANCE = 0.45;
const MIRROR = { half: 1.7, tall: 5.4 }, LAMP_AT = [-0.3, 1.86, 0.5], DAZZLE = 0.035; // size of a mirror (m), the lamp in her hand in the space of the model, and what each half second in the light costs
/** Barba Ruiva: inside his puddle the water makes him anew at every blow. But he goes after whoever leaves, arms open, to a hug. Out of the water and in peace he is dry after DRYING seconds: his beard puffs up like a pompom and he has no strength left for PUFFED seconds. A blow before that sends him running back to the puddle. */
export const DRYING = 5, PUFFED = 10;
const PUDDLE = 5.5, FAREWELL = 34; // radius of the puddle, and how far he goes after somebody (m)
/** Maria Caninana: a snake is never where the blow lands. She has four hatches, goes down one and comes up another, UNDERNEATH seconds later. The water bubbles at the one she has chosen for the last BUBBLES of them. Whoever lands on that lid with force, or is standing on it when she comes, stops her halfway: stuck for WEDGED seconds. */
export const UNDERNEATH = 4, BUBBLES = 2.6, WEDGED = 11;
export const HATCH = 1.9; // radius of a hatch (m)
const HATCHES = 4, ON_LID = 3.8, SUNK = 9; // hatches; how close to the middle a hard landing shuts the lid (m); how deep she goes (m)
/** The Cobra Grande: a hull that no blow opens. Every now and then she lowers the bow and opens the door, for WELCOME seconds. Whoever flies straight in, and does not attack, is her guest: she is so glad that she forgets her guard for AT_TABLE seconds, and a passenger applauds at a window. A blow at the open door shuts it. */
export const WELCOME = 6, AT_TABLE = 11;
const DOORWAY = 2.9, BOW_LOW = [0, 0.82, 1.62]; // how close to the door counts as inside (m), and where the door is, in the space of the model
/** Senhor Treze is thirteen brothers standing on one another in one coat. It muffles every blow, and the top one throws it back. But the whole tower leans towards whoever is near. Going past one side and then the other makes it sway: SWAYS sweeps of SWEEP radians around him, each the other way from the last and no more than SWAY_REST seconds apart, within SWAY_NEAR metres, and it comes down, for HEAP seconds. */
export const SWAYS = 3, SWEEP = 0.8, HEAP = 10;
const SWAY_REST = 3.6, SWAY_NEAR = 16;
/** Leppalúði never leaves his sofa, and its cushions swallow every blow. But the sofa is on skis: each potato he throws pushes it backwards, away from the hero. After a blow he digs himself in for SNUG seconds, and then it does not move. If it backs into one of the DRIFTS of soft snow, it gets stuck there and he has to stand up, for UPRIGHT seconds. */
export const UPRIGHT = 10;
const DRIFTS = 3, DRIFT = 2.5, SNUG = 2.4, INTO = 4.3; // heaps; their radius (m); seconds; how close to the middle of a heap is inside it (m)
/** The Christmas Cat steps out of the way of every blow. But a blow that lands on the ground leaves a glint there, and he cannot help it: he runs after it, if it is within SPY metres of him. On one of the RINKS of ice his paws go four ways, and he ends up belly up for SPRAWL seconds. */
export const SPRAWL = 9.5;
const RINKS = 3, RINK = 4, SPY = 11, GLINT = 1.5; // sheets of ice; their radius (m); metres; how long a glint lives (s)
/** Grýla: her sack swallows every blow and grows. SACKFUL of damage fills it, and then it is too heavy to carry: for BRIMMING seconds she drags it and hardly turns. One more blow from the front, after a moment of PARDON, and she empties it on the hero. But one from behind, on the patch, rips it open, and she drops everything to pick up her lists, for GATHERING seconds. */
export const SACKFUL = 32, GATHERING = 11;
const BRIMMING = 11, PARDON = 1.4, BEHIND = 1.75; // seconds; seconds; how far from her nose is behind her (rad)
/** The Old Lady of the Iron Wood: her shawl of mail stops everything. When she lifts her needles she pulls all the iron there is, the armour of the hero too. Without his armour there is nothing to pull: what she had gathered flies back at her all at once, and she is dizzy, without the shawl. Estrondo cannot undress, but his axe, thrown while she pulls, arrives so fast that it does the same. Seconds of pulling and of being dizzy, how far (m) and how hard (m/s²) she pulls, how near (m) is in her lap and what that costs, seconds from the needles going up until the pull works. */
export const SPUN = 13;
const PULLING = 5.5, MAGNET = 55, TOW = 15, LAP = 5.5, HUG = 0.24, HUM = 0.5;
/** Alvíss: his umbrella of stone stops everything, and he always turns it to the hero, but it is also his shade. When the hero is on the side away from the sun, his own back is in the light; a while of that and his feet are stone. He cannot turn any more, and from behind blows reach him. How well opposite the sun the hero must be (cosine), seconds until the feet set, seconds they stay so, seconds until the sun can catch him again, how far (m) something tall must be not to give him shade, seconds he stays in it before he moves on, and those he stays anywhere. */
export const SUNSTROKE = 1.7;
const AGAINST = 0.6, SET = 8.5, SHADED = 4, SHADE = 5, COOL = 3.5, CHAPTER = 13;
/** Logi: he eats whatever is thrown at him, and grows. Water is the only thing he cannot swallow: a barrel that bursts beside him puts him out, and the ember that is left feels every blow until it catches fire again. What a barrel takes, how far it splashes from his middle (m), seconds he stays wet, and those until another barrel comes; how small and how big he gets, times his size, and the damage that fills him up. */
export const SPLASH = 7.5, EMBER = 0.58, FULL = 1.5;
const BARRELS = 4, STAVES = 9, WET = 8.5, REFILL = 9, MEAL = 55;
const COFFEES = 4, BESIDE = 4.5, MANNERS = 0.7, DESCENT = 1.3, SWOOP = 44, SWOOP_DAMAGE = 0.18;
const BITE_REACH = 27, GNAW = 43, GNAW_DAMAGE = 0.2, MAW_UP = [0.62, 1.55], MAW_DOWN = [1.21, 0.28], DIG = 2, RUNGS = 34;
const DASH = 58, DASH_DAMAGE = 0.2, HELPERS = 3, OPEN_TIME = 11;

/** Nobody blows up a puppy, a crab who gave in, a dolphin, a snake who bows or falls asleep, a dragon who only wants an apology, a giant in tears, the driver of a bus, a lady who has company at last, somebody's grandmother, whoever sleeps under the bed, who keeps a promise, who never knew what comes after, who only had an appetite, who has understood everything at last, whose pot has a flower, who was only ashamed of what her sons had taken, who only wanted everybody to have a warm coat, who only wanted to finish his nap, who were thirteen children of the same mother, who only wanted somebody to come in, who always had a way out, who only wanted a hug, who only wanted to be looked at, who only needed somebody to stand in for him, who only covers the colours and gives them back every morning, who only wanted somebody to throw the ball, whose grandson finally sleeps, who is only naughty, who hates to look up, who only wants somebody to knock first, who never leaves the ground while somebody pokes her, who has not had an idea in a hundred years, who sings to three pots, who measures twice and gets it wrong both times, who finished each other, who dances, who is fond of gold, a man of few words, who is good at imitations, who learned to lose, who enjoyed the match more than anybody, who was, for once, second, who finally had a good night, who found his way home, who came to see who was not looking, who had company, who found every receipt, or who has just fallen asleep. */
const GENTLE: Villain[] = ['fenrir', 'tenaz', 'boto', 'boitata', 'jormungandr', 'nidhogg', 'hrungnir', 'hrym', 'hel', 'matinta', 'papao', 'mapinguari', 'cuca', 'skoll', 'logi', 'alviss', 'velha', 'lobisomem', 'mula', 'iara', 'curupira', 'skrymir', 'hugi', 'elli', 'utgarda', 'cabra', 'vaqueiro', 'mae', 'boi', 'anoes', 'baugi', 'gunnlod', 'bragi', 'perna', 'fulo', 'pisa', 'romao', 'ran', 'garm', 'nott', 'surt', 'alamoa', 'barba', 'caninana', 'cobra', 'treze', 'leppa', 'gato', 'gryla'];

const rand = (n: number) => (Math.random() - 0.5) * 2 * n;
const between = (a: number, b: number) => a + Math.random() * (b - a);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** What a duel needs from the missions around it. */
export interface Arena {
  hero: Hero;
  /** The middle of the hero, where attacks go. */
  chest: THREE.Vector3;
  city: World;
  combat: ReturnType<typeof createCombat>;
  around(centre: THREE.Vector3, out: THREE.Vector3, near: number, far: number, radius: number): boolean;
  shoot(from: THREE.Vector3, dir: THREE.Vector3, damage: number, size?: number): void;
  /** Takes shield from the hero. */
  strike(damage: number): void;
  /** Calls Ferrões. */
  send(count: number): void;
  helpers(): number;
  say(text: string): void;
}

interface Figure extends Foe { health: number; /** Health at the start. */ full: number; body: Body | null; feet: THREE.Vector3; goal: THREE.Vector3; yaw: number; reload: number; flash: number }

interface Gift extends Figure { mesh: THREE.Mesh; from: THREE.Vector3; to: THREE.Vector3; /** 0..1 along the throw. */ t: number; time: number; back: boolean }
interface Crate extends Figure { mesh: THREE.Mesh; /** 1 to 3. */ paint: number; /** Seconds until another one comes. */ back: number }

export function createVillains(scene: THREE.Scene, arena: Arena, roster: Villain[]) {
  const natal = roster.includes('noel');
  const { hero, chest, city, combat, around, shoot, strike, send, helpers, say } = arena;
  const to = new THREE.Vector3(), spot = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), side = new THREE.Vector3();
  const ghostly = createSkin('miragem');
  ghostly.transparent = true;
  const plush = createSkin('papao');
  const bodies = Object.fromEntries(roster.map((v) => [v, createBody(v, LOOKS[v].size, v === 'papao' ? plush : createSkin(v))])) as Record<Villain, Body>;
  /** The Bicho-Papão as a shadow. */
  const gloom = createSkin('papao');
  gloom.transparent = true;
  gloom.opacity = 0.8;
  gloom.color.set(0x4d4768);
  const ghosts = Array.from({ length: REFLECTIONS }, () => createBody('miragem', LOOKS.miragem.size, ghostly, false));
  for (const { object } of [...Object.values(bodies), ...ghosts]) {
    const { size, radius } = LOOKS[object.name as Villain];
    scene.add(object);
    // With the half metre of the hero, it keeps the eyes out of the sphere that shots hit, so point-blank attacks land.
    combat.solids.push({ object, radius: radius - 0.5, height: 2 * size });
  }

  /** The Boto as something to bump into: lower without his hat. */
  const crouched = combat.solids.find(({ object }) => object.name === 'papao');
  const stout = combat.solids.find(({ object }) => object.name === 'logi');
  const lying = combat.solids.find(({ object }) => object.name === 'boto') ?? { height: 0 };

  const glow = (hex: number, power: number, opacity = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(power), transparent: opacity < 1, opacity, depthWrite: opacity === 1, side: opacity < 1 ? THREE.DoubleSide : THREE.FrontSide });
  const add = <T extends THREE.Object3D>(o: T) => { o.visible = false; scene.add(o); return o; };
  // Fires around the duel with Thjazi.
  const logs = new THREE.CylinderGeometry(0.16, 0.2, 2, 6).rotateZ(1.25).translate(0, 0.45, 0), flameShape = new THREE.ConeGeometry(0.75, 2.4, 7, 1, true).translate(0, 1.2, 0);
  const bark = new THREE.MeshStandardMaterial({ color: 0x3a241a, roughness: 1 }), flames = [glow(0xff6a1c, 2.4, 0.5), glow(0xffc04a, 3, 0.75)];
  const fires = Array.from({ length: FIRES }, () => {
    const mesh = add(new THREE.Group()), tongues = flames.map((material, i) => { const m = new THREE.Mesh(flameShape, material); m.scale.setScalar(1 - i * 0.4); return m; });
    mesh.add(...[0, 1, 2, 3].map((i) => { const log = new THREE.Mesh(logs, bark); log.rotation.y = i * Math.PI / 4; return log; }), ...tongues);
    return { at: new THREE.Vector3(), lit: false, mesh, tongues };
  });
  // Coffee served on the roofs around the duel with Matinta Perera.
  const table = roster.includes('matinta') ? bodyParts(buildCoffee())[0].geometry : null, cloth = new THREE.MeshStandardMaterial({ color: 0xd8322b });
  const coffees = table ? Array.from({ length: COFFEES }, () => { const mesh = add(new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(table, cloth)); mesh.scale.setScalar(1.9); mesh.castShadow = mesh.receiveShadow = true; return { at: new THREE.Vector3(), full: false, mesh }; }) : [];
  if (typeof document !== 'undefined') { const skin = createSkin('matinta'); for (const { mesh } of coffees) mesh.material = skin; }
  // Honey for the Comadre Fulozinha, on the roofs around, and the pot that goes with the hero.
  const jar = roster.includes('fulo') ? bodyParts(buildHoney())[0].geometry : null, clay = new THREE.MeshStandardMaterial({ color: 0xffab1f });
  const potOf = (size: number) => { const mesh = add(new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(jar!, clay)); mesh.scale.setScalar(size); mesh.castShadow = true; mesh.visible = false; return mesh; };
  const honeys = jar ? Array.from({ length: 5 }, () => ({ at: new THREE.Vector3(), full: false, mesh: potOf(1.35) })) : [], carried = jar ? potOf(0.5) : null;
  if (typeof document !== 'undefined' && carried) { const skin = createSkin('fulo'); for (const { mesh } of honeys) mesh.material = skin; carried.material = skin; }
  // The ice of the Christmas Cat, and what he sees on the ground: a white dot in a ring that closes in.
  const frozen = roster.includes('gato') ? (() => {
    const { ice, rim, marks } = buildRink(RINK), blue = new THREE.MeshStandardMaterial({ color: 0x9fd6ee, roughness: 0.05, metalness: 0.3, emissive: 0x2f7fa6, emissiveIntensity: 0.25 }), snow = new THREE.MeshStandardMaterial({ color: 0xd3deec, roughness: 0.95 }), line = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false });
    const sheets = [0, 1, 2].map(() => { const group = add(new THREE.Group()); group.add(new THREE.Mesh(ice, blue), new THREE.Mesh(rim, snow), new THREE.Mesh(marks, line)); group.visible = false; return group; });
    const spark = add(new THREE.Group()), lit = (color: number) => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 28).rotateX(-Math.PI / 2), lit(0xffffff));
    spark.add(new THREE.Mesh(new THREE.CircleGeometry(0.42, 20).rotateX(-Math.PI / 2), lit(0xffffff)), new THREE.Mesh(new THREE.RingGeometry(0.42, 0.58, 20).rotateX(-Math.PI / 2), lit(0xff2f1f)), ring);
    spark.visible = false;
    return { sheets, spark, ring };
  })() : null;
  // The snow behind the sofa of Leppalúði.
  const snowdrifts = roster.includes('leppa') ? (() => {
    const { snow, pole, flag } = buildDrift(DRIFT), white = new THREE.MeshStandardMaterial({ color: 0xd3deec, roughness: 0.95 }), wood = new THREE.MeshStandardMaterial({ color: 0x6b4527, roughness: 0.8 }), red = new THREE.MeshStandardMaterial({ color: 0xd6322c, roughness: 0.7 });
    return [0, 1, 2].map(() => {
      const group = add(new THREE.Group()), heap = new THREE.Mesh(snow, white);
      heap.castShadow = heap.receiveShadow = true;
      group.add(heap, new THREE.Mesh(pole, wood), new THREE.Mesh(flag, red));
      group.visible = false;
      return group;
    });
  })() : null;
  // The hatches of Maria Caninana.
  const doors = roster.includes('caninana') ? (() => {
    const { rim, hole, lid } = buildHatch(HATCH), brass = new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.3, metalness: 0.8 }), paint = new THREE.MeshStandardMaterial({ color: 0xf0ece0, roughness: 0.45, metalness: 0.2 });
    return [0, 1, 2, 3].map(() => {
      const group = add(new THREE.Group()), cover = new THREE.Mesh(lid, paint), edge = new THREE.Mesh(rim, brass);
      cover.castShadow = edge.castShadow = true;
      group.add(edge, new THREE.Mesh(hole, new THREE.MeshBasicMaterial({ color: 0x0a1c26 })), cover);
      group.visible = false;
      return { group, cover };
    });
  })() : null;
  // The puddle of Barba Ruiva.
  const pond = roster.includes('barba') ? (() => {
    const { water, ground, ripple } = buildPuddle(PUDDLE), group = add(new THREE.Group()), flat = (color: number, opacity: number) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
    const rings = [0, 1, 2].map(() => new THREE.Mesh(ripple, flat(0xe4fbff, 0.8)));
    group.add(new THREE.Mesh(ground, flat(0x10181c, 0.45)), new THREE.Mesh(water, new THREE.MeshStandardMaterial({ color: 0x2f9db8, roughness: 0.04, metalness: 0.35, transparent: true, opacity: 0.9, emissive: 0x1f7f9c, emissiveIntensity: 0.35 })), ...rings);
    group.visible = false;
    return { group, rings };
  })() : null;
  // The mirrors of the Alamoa, and her light: the one she sends and the one that comes back.
  const ballroom = roster.includes('alamoa') ? (() => {
    const { frame, glass, back } = buildMirror(MIRROR.half, MIRROR.tall), gilt = new THREE.MeshStandardMaterial({ color: 0xe0ac48, roughness: 0.32, metalness: 0.75 }), wood = new THREE.MeshStandardMaterial({ color: 0x6b4630, roughness: 0.8 });
    const stands = [0, 1, 2].map(() => {
      const group = add(new THREE.Group()), silver = new THREE.MeshStandardMaterial({ color: 0xdfeaf0, roughness: 0.06, metalness: 1, emissive: 0xfff3c0, emissiveIntensity: 0 }), body = new THREE.Mesh(frame, gilt);
      body.castShadow = true;
      group.add(body, new THREE.Mesh(glass, silver), new THREE.Mesh(back, wood));
      group.visible = false;
      return { group, silver };
    });
    const ray = (near: number, far: number, opacity: number) => {
      const mesh = add(new THREE.Mesh(new THREE.CylinderGeometry(far, near, 1, 20, 1, true).translate(0, 0.5, 0).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffedb0, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })));
      mesh.visible = false;
      return mesh;
    };
    const soft = new Uint8Array(64 * 64 * 4).map((_, k) => { const n = k >> 2, d = Math.hypot((n % 64) - 31.5, (n >> 6) - 31.5) / 31.5; return k % 4 === 3 ? 255 * Math.max(0, 1 - d) ** 2 : 255; });
    const blur = new THREE.DataTexture(soft, 64, 64), halo = add(new THREE.Sprite(new THREE.SpriteMaterial({ map: blur, color: 0xffe2a0, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending })));
    blur.magFilter = THREE.LinearFilter;
    blur.needsUpdate = true;
    halo.visible = false;
    return { stands, wide: ray(0.2, 1.5, 0.3), core: ray(0.1, 0.6, 0.4), echo: ray(1.1, 0.5, 0.3), halo };
  })() : null;
  // The post of Surt, and the embers that fall on it.
  const watchpost = roster.includes('surt') ? (() => {
    const { stones, floor: ground, steps, disc, rim } = buildPost(POST), group = add(new THREE.Group()), flat = (color: number, opacity: number) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
    const fill = new THREE.Mesh(disc, flat(0xff8a2e, 0.5)), edge = new THREE.Mesh(rim, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffa04a).multiplyScalar(1.6) }));
    group.add(new THREE.Mesh(stones, new THREE.MeshStandardMaterial({ color: 0x6b6058, roughness: 0.95 })), new THREE.Mesh(ground, flat(0x1c1512, 0.55)), new THREE.Mesh(steps, flat(0x0d0907, 0.75)), fill, edge);
    group.visible = false;
    const falls = [0, 1, 2].map(() => {
      const mark = add(new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 28).rotateX(-Math.PI / 2), flat(0xfff0c0, 0.95))), coal = add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff6a1a).multiplyScalar(2.4) })));
      mark.visible = coal.visible = false;
      return { mark, coal };
    });
    return { group, fill, falls };
  })() : null;
  // The lanterns of Nótt, and her horse.
  const lanterns = roster.includes('nott') ? (() => {
    const { post, flame } = buildLantern(LAMP_TALL), iron = new THREE.MeshStandardMaterial({ color: 0x3a3f58, roughness: 0.5, metalness: 0.5 });
    return [0, 1, 2].map(() => {
      const group = add(new THREE.Group()), fire = new THREE.Mesh(flame, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb43c).multiplyScalar(2.6) })), halo = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffa52e, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending })), stand = new THREE.Mesh(post, iron);
      stand.castShadow = true;
      fire.position.y = LAMP_TALL - 0.42;
      halo.position.y = LAMP_TALL + 0.1;
      group.add(stand, fire, halo);
      group.visible = false;
      return { group, fire, halo };
    });
  })() : [];
  const steed = lanterns.length ? (() => {
    const { neck, body, tail, head, mane, eyes } = buildSteed(), group = add(new THREE.Group()), nod = new THREE.Group(), coat = new THREE.MeshStandardMaterial({ color: 0x2a2c55, roughness: 0.6 }), frost = new THREE.MeshStandardMaterial({ color: 0xd6e6ff, roughness: 0.4, emissive: 0x9fc4ff, emissiveIntensity: 0.35 });
    nod.position.set(...neck);
    nod.add(new THREE.Mesh(head, coat), new THREE.Mesh(mane, frost), new THREE.Mesh(eyes, frost));
    group.add(new THREE.Mesh(body, coat), new THREE.Mesh(tail, frost), nod);
    group.traverse((o) => { o.castShadow = true; });
    group.visible = false;
    return { group, nod };
  })() : null;
  // The net of Rán, and the rope in her hands.
  const seine = roster.includes('ran') ? add(new THREE.Group()) : null, line = seine ? add(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 5, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5), new THREE.MeshStandardMaterial({ color: 0xe6d3a0, roughness: 0.9 }))) : null;
  if (seine) {
    const { rope, floats, rim } = buildNet(NET.wide, NET.tall, NET.x, NET.y, NET.gap), stuff = (color: number, glow: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, side: THREE.DoubleSide, emissive: color, emissiveIntensity: glow });
    seine.add(new THREE.Mesh(rope, stuff(0xd9c48c, 0.18)), new THREE.Mesh(floats, stuff(0xff6426, 0.25)), new THREE.Mesh(rim, stuff(0xfffbe6, 1.1)));
  }
  // The whirlwind of Romãozinho.
  const whirlwind = roster.includes('romao') ? add(new THREE.Mesh(mergeGeometries(buildWhirl())!, new THREE.MeshBasicMaterial({ color: 0xe6d3ac, transparent: true, opacity: 0.65, depthWrite: false }))) : null;
  if (whirlwind) whirlwind.visible = false;
  // The tower of tiles under the Pisadeira.
  const TILES = 90, tiles = roster.includes('pisa') ? add(new THREE.InstancedMesh<THREE.BufferGeometry, THREE.Material>(bodyParts(buildTiles())[0].geometry, new THREE.MeshStandardMaterial({ color: 0xc4623a }), TILES)) : null, tile = new THREE.Object3D();
  if (tiles) { tiles.frustumCulled = false; tiles.castShadow = true; tiles.visible = false; if (typeof document !== 'undefined') tiles.material = createSkin('pisa'); }
  // The alarm clocks of the Cuca.
  const alarmShape = roster.includes('cuca') ? bodyParts(buildAlarm())[0].geometry : null, enamel = new THREE.MeshStandardMaterial({ color: 0xd8392e });
  const alarms = alarmShape ? Array.from({ length: CORES }, () => { const mesh = add(new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(alarmShape, enamel)); mesh.castShadow = true; return mesh; }) : [];
  if (alarms.length && typeof document !== 'undefined') { const skin = createSkin('cuca'); for (const mesh of alarms) mesh.material = skin; }
  // The barrels of water around Logi. They stand on the origin of the mesh.
  const barrelShape = roster.includes('logi') ? bodyParts(buildBarrel())[0].geometry : null, planks = new THREE.MeshStandardMaterial({ color: 0x2f7fc0 });
  const barrelMeshes = barrelShape ? Array.from({ length: BARRELS }, () => {
    const mesh = add(new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(barrelShape, planks));
    mesh.castShadow = mesh.receiveShadow = true;
    combat.solids.push({ object: mesh, radius: 0.8, height: 2.2 });
    return mesh;
  }) : [];
  if (barrelMeshes.length && typeof document !== 'undefined') { const skin = createSkin('logi'); for (const mesh of barrelMeshes) mesh.material = skin; }
  // The cat of Utgard.
  const potMeshes = roster.includes('gunnlod') ? buildPots().map((geometry, i) => { const mesh = add(new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.05, emissive: POT_GLOW[i], emissiveIntensity: 0 }))); mesh.castShadow = true; return mesh; }) : [];
  /** The three pages over Bragi: blank, or written in gold. */
  const leaf = roster.includes('bragi') ? new THREE.PlaneGeometry(0.95, 1.3, 1, 6) : null;
  if (leaf) { const at = leaf.getAttribute('position'); for (let i = 0; i < at.count; i++) at.setZ(i, Math.sin((at.getY(i) / 1.3 + 0.5) * Math.PI * 1.5) * 0.12); leaf.computeVertexNormals(); }
  const sheets = leaf ? [0, 1, 2].map(() => { const mesh = add(new THREE.Mesh(leaf, new THREE.MeshStandardMaterial({ color: 0xf5ecd4, roughness: 0.9, side: THREE.DoubleSide, emissive: 0xff8c14, emissiveIntensity: 0 }))); mesh.castShadow = true; return mesh; }) : [];
  /** The wind around Baugi: three comets, thick where they are going. */
  const gust = roster.includes('baugi') ? add(new THREE.Mesh(mergeGeometries([0, 1, 2].map((i) => strand(Array.from({ length: 13 }, (_, k): [number, number, number] => { const a = i * 2.1 + k * 0.15; return [Math.sin(a) * (3.7 + i * 0.35), 1.1 + i * 1.5, Math.cos(a) * (3.7 + i * 0.35)]; }), Array.from({ length: 13 }, (_, k) => 0.012 + (k / 12) ** 1.5 * 0.34), 6, 26)))!, new THREE.MeshBasicMaterial({ color: 0xf4fbff, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false }))) : null;
  const catMesh = roster.includes('utgarda') ? add(new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(bodyParts(buildCat())[0].geometry, new THREE.MeshStandardMaterial({ color: 0x8f97a6 }))) : null;
  if (catMesh) { catMesh.castShadow = catMesh.receiveShadow = true; if (typeof document !== 'undefined') catMesh.material = createSkin('utgarda'); }
  // The bushes and the footprints of the Curupira. They stand on the origin of the mesh.
  const wild = roster.includes('curupira') ? [buildBush(), buildPrint()].map((o) => bodyParts(o)[0].geometry) : [], leaves = new THREE.MeshStandardMaterial({ color: 0x3f8f35 });
  const bushMeshes = wild.length ? Array.from({ length: BUSHES }, () => { const mesh = add(new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(wild[0], leaves)); mesh.castShadow = mesh.receiveShadow = true; return mesh; }) : [];
  const prints = wild.length ? Array.from({ length: PRINTS }, () => add(new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(wild[1], leaves))) : [];
  if (wild.length && typeof document !== 'undefined') { const skin = createSkin('curupira'); for (const mesh of [...bushMeshes, ...prints]) mesh.material = skin; }
  // The rings of the ribbon around Fenrir.
  const loopShape = new THREE.TorusGeometry(2.6, 0.13, 6, 32), loops = Array.from({ length: LOOPS }, () => ({ at: new THREE.Vector3(), on: false, done: false, mesh: add(new THREE.Mesh(loopShape, glow(0xff9df0, 3))) }));
  // Containers around the duel with Tenaz: the same ones he wears. They stand on the origin of the mesh.
  const plain = new THREE.BoxGeometry(...BOX).translate(0, BOX[1] / 2, 0), paints: THREE.BufferGeometry[] = [plain, plain, plain];
  const crateMeshes = roster.includes('tenaz') ? Array.from({ length: CRATES }, () => {
    const mesh = add(new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(plain, new THREE.MeshStandardMaterial({ color: 0x1f5f9c, roughness: 0.6 })));
    mesh.castShadow = mesh.receiveShadow = true;
    combat.solids.push({ object: mesh, radius: 1.6, height: BOX[1] * LOOKS.tenaz.size });
    return mesh;
  }) : [];
  if (crateMeshes.length && typeof document !== 'undefined') loadParts('tenaz').then((parts) => {
    [1, 2, 3].forEach((n, i) => { const { geometry, at } = parts.find((p) => p.name === `casca${n}`)!; paints[i] = geometry.clone().translate(at.x - PLACE[0], at.y - PLACE[1], at.z - PLACE[2]).rotateX(-TILT).translate(0, BOX[1] / 2, 0); });
    const skin = createSkin('tenaz');
    for (const mesh of crateMeshes) mesh.material = skin;
  }).catch(() => {});
  // The hat of the Boto, blown about by the wind.
  const hat = add(new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(new THREE.CylinderGeometry(0.22, 0.24, 0.08, 12), new THREE.MeshStandardMaterial({ color: 0xf1eee4 })));
  hat.scale.setScalar(LOOKS.boto.size);
  if (roster.includes('boto') && typeof document !== 'undefined') loadParts('boto').then((parts) => { hat.geometry = parts.find((p) => p.name === 'chapeu')!.geometry; hat.material = createSkin('boto'); }).catch(() => {});
  // The body of the Boitatá: pieces that follow its neck like beads on a string, each with its flame.
  const taper = (i: number) => 1 - Math.max(0, (i / (LINKS - 1) - 0.45) / 0.55) ** 1.5 * 0.85, links = Array.from({ length: LINKS }, () => new THREE.Vector3());
  const beads = [new THREE.CapsuleGeometry(GIRTH, LINK, 3, 8).rotateX(Math.PI / 2), new THREE.ConeGeometry(0.06, 0.3, 4).translate(0, 0.3, 0)].map((shape, i) => {
    const mesh = add(new THREE.InstancedMesh<THREE.BufferGeometry, THREE.Material>(shape, new THREE.MeshStandardMaterial({ color: i ? 0xf03404 : 0x2b2a1e }), LINKS));
    mesh.frustumCulled = false;
    mesh.castShadow = !i;
    return mesh;
  }), bead = new THREE.Object3D(), scales = [beads[0].material, beads[0].material];
  if (roster.includes('boitata') && typeof document !== 'undefined') loadParts('boitata').then((parts) => {
    scales[0] = beads[1].material = createSkin('boitata');
    scales[1] = createCold('boitata');
    ['gomo', 'labareda'].forEach((name, i) => { beads[i].geometry = parts.find((p) => p.name === name)!.geometry; });
  }).catch(() => {});
  // The body of Jörmungandr, longer than a street: pieces, corals on some of them, a few wrecks, and the end of the tail.
  const coils = Array.from({ length: COILS }, () => new THREE.Vector3()), tail = new THREE.Vector3(), slim = (i: number) => 1 - Math.max(0, (i / (COILS - 1) - 0.6) / 0.4) ** 1.5 * 0.35;
  const reefs = coils.map((_, i) => i).filter((i) => i % 5 === 2), pieces = [coils.map((_, i) => i), reefs, [9, 24, 41], [COILS - 1]];
  const hide = pieces.map((at, k) => {
    const mesh = add(new THREE.InstancedMesh<THREE.BufferGeometry, THREE.Material>(k ? new THREE.BufferGeometry() : new THREE.CapsuleGeometry(THICK, STEP, 3, 8).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x14555c }), at.length));
    mesh.frustumCulled = false;
    mesh.castShadow = true;
    return mesh;
  });
  if (roster.includes('jormungandr') && typeof document !== 'undefined') loadParts('jormungandr').then((parts) => {
    const skin = createSkin('jormungandr');
    ['gomo', 'recife', 'navio', 'leque'].forEach((name, k) => { hide[k].geometry = parts.find((p) => p.name === name)!.geometry; hide[k].material = skin; });
  }).catch(() => {});
  // The body of Nidhogg, between the burrow and the neck, and the burrow, which stays where he dug it.
  const rungs = add(new THREE.InstancedMesh<THREE.BufferGeometry, THREE.Material>(new THREE.CapsuleGeometry(0.23, RUNG, 3, 8).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x46301f }), RUNGS));
  rungs.frustumCulled = false;
  const burrow = add(new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(new THREE.TorusGeometry(0.55, 0.2, 6, 16).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x3b281b, roughness: 1 })));
  burrow.scale.setScalar(LOOKS.nidhogg.size);
  rungs.castShadow = burrow.castShadow = burrow.receiveShadow = true;
  /** The gold of the Mãe do Ouro. */
  const lumps = add(new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.42), new THREE.MeshStandardMaterial({ color: 0xffc93a, emissive: 0xff9a10, emissiveIntensity: 0.9, roughness: 0.2, metalness: 0.8, flatShading: true }), NUGGETS));
  lumps.frustumCulled = false;
  /** The rope of the Vaqueiro, in short pieces, and the noose at the end of it. */
  const hemp = new THREE.MeshStandardMaterial({ color: 0xdcc48c, roughness: 0.9 });
  const rope = add(new THREE.InstancedMesh(new THREE.CylinderGeometry(0.055, 0.055, 1, 5).rotateX(Math.PI / 2), hemp, ROPE)), loop = add(new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.06, 5, 22).rotateX(Math.PI / 2), hemp));
  rope.frustumCulled = false;
  rope.castShadow = loop.castShadow = true;
  /** The shield of Hrungnir, when it lies on the ground. */
  const slab = add(new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(new THREE.BoxGeometry(1.08, 1.62, SLAB), new THREE.MeshStandardMaterial({ color: 0x8f9aa0 })));
  slab.scale.setScalar(LOOKS.hrungnir.size);
  slab.castShadow = slab.receiveShadow = true;
  if (roster.includes('hrungnir') && typeof document !== 'undefined') loadParts('hrungnir').then((parts) => { slab.geometry = parts.find((p) => p.name === 'escudo')!.geometry; slab.material = createSkin('hrungnir'); }).catch(() => {});
  /** The chair of Hel, and who jumps into her lap. */
  const chair = add(new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(new THREE.BoxGeometry(0.6, 0.5, 0.5).translate(0, 0.25, 0), new THREE.MeshStandardMaterial({ color: 0x9fd2e8 })));
  chair.scale.setScalar(LOOKS.hel.size);
  chair.castShadow = chair.receiveShadow = true;
  if (roster.includes('hel') && typeof document !== 'undefined') loadParts('hel').then((parts) => { chair.geometry = parts.find((p) => p.name === 'cadeira')!.geometry; chair.material = createSkin('hel'); }).catch(() => {});
  let lap: Body | null = null;
  let sill = 0; // from the ground to the origin of the burrow
  if (roster.includes('nidhogg') && typeof document !== 'undefined') loadParts('nidhogg').then((parts) => {
    const hole = parts.find((p) => p.name === 'rolo')!;
    rungs.geometry = parts.find((p) => p.name === 'gomo')!.geometry;
    burrow.geometry = hole.geometry;
    sill = hole.at.y * LOOKS.nidhogg.size;
    rungs.material = burrow.material = createSkin('nidhogg');
  }).catch(() => {});
  /** Her family, who come for her at the end: made when the duel begins. */
  let kin: Body[] = [];
  const waveMesh = add(new THREE.Mesh(new THREE.CylinderGeometry(1, 1.03, 1, 48, 1, true).translate(0, 0.5, 0), glow(0xff8a2a, 2.2, 0.55)));
  const dome = add(new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), glow(0xff3a2a, 1.2, 0.09)));
  const coreMeshes = Array.from({ length: CORES }, () => {
    const mesh = add(new THREE.Mesh(new THREE.OctahedronGeometry(0.75), glow(0xff4a34, 4)));
    mesh.add(new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.09, 6, 24), new THREE.MeshStandardMaterial({ color: 0xd9a63a, roughness: 0.3, metalness: 0.9 })));
    return mesh;
  });

  const figure = (onHurt: (f: Figure, damage: number, by: Weapon) => void): Figure => {
    const f: Figure = {
      position: new THREE.Vector3(), feet: new THREE.Vector3(), goal: new THREE.Vector3(), yaw: 0, health: 0, full: 1, radius: 1, reload: 0, flash: 0, body: null,
      wait: Infinity, visible: false, hostile: true,
      hurt(damage, by = 'bolt') { if (f.wait <= 0) onHurt(f, damage, by); },
    };
    return f;
  };
  const remove = (f: Figure) => {
    f.wait = Infinity;
    f.visible = false;
    if (f.body) f.body.object.visible = false;
  };
  function puff(at: THREE.Vector3, hex: number, n = 26) {
    combat.particles.emit(at.x, at.y, at.z, 0, 0, 0, 0.2, 7, hex, 0);
    for (let i = 0; i < n; i++) combat.particles.emit(at.x + rand(1), at.y + rand(1.8), at.z + rand(1), rand(6), rand(6), rand(6), 0.4 + Math.random() * 0.5, 0.4, hex, 0);
  }

  let frights = 0, lapse = 0, noticed = 0;
  const track = new THREE.Vector3(), course = new THREE.Vector3();
  let swell = 1, meals = 0, sunned = 0, note = 0, shade = 0, stayed = 0, hugged = 0;
  /** Grýla: how full her sack is (0 to 1), and how much longer she drags it. */
  let stuffed = 0, brimming = 0, bulge = 0.75;
  /** The Christmas Cat: the sheets of ice, the glint he is after and how much longer it lives, how many blows on the ground he knows of, how long he is stepping aside, and to which side or how fast he spins. */
  const rinks = Array.from({ length: RINKS }, () => new THREE.Vector3()), glint = new THREE.Vector3();
  let teased = 0, noted = 0, spry = 0, reel = 0;
  /** Leppalúði: the heaps of snow, whether they need a new place, which way the sofa slides and how fast (m/s), and how long he stays dug in. */
  const heaps = Array.from({ length: DRIFTS }, () => new THREE.Vector3()), way = new THREE.Vector3();
  let melted = false, shove = 0, snug = 0, idling = 0;
  /** Senhor Treze: where the hero is around him, the way they are going, how far they have gone and gone back, the sweeps so far and the seconds since the last; how much the tower leans, and when it can throw a blow back. */
  let azimuth = 0, lean = 0, swept = 0, undone = 0, counted = false, sways = 0, lull = 9, leaning = 0, tossed = 0;
  /** The door of the Cobra Grande, and how many times somebody came in. */
  const doorstep = new THREE.Vector3();
  let guests = 0;
  /** The hatches of Maria Caninana, and how much each lid shakes; the one she is coming out of, whether she is jumping into one, and how long before she can again. */
  const hatches = Array.from({ length: HATCHES }, () => ({ at: new THREE.Vector3(), shake: 0 }));
  let out = hatches[0], sinking = false, ashore = 0;
  /** The puddle of Barba Ruiva, how wet he is (1 to 0) and how old: a boy, a man, an old man. */
  const puddle = new THREE.Vector3();
  let wet = 1, age = 1, ripples = 0;
  /** The mirrors of the Alamoa, and how long the light has been on each; the one she is looking at. */
  const mirrors = Array.from({ length: 3 }, () => ({ at: new THREE.Vector3(), lit: 0 }));
  let seen = mirrors[0], scald = 0; // and how long the hero has been in the light
  /** Her light: where it starts and where it goes, how far, and whether the hero is in it. */
  const beam = { from: new THREE.Vector3(), way: new THREE.Vector3(0, 0, 1), yaw: 0, pitch: 0, reach: 0, on: false };
  /** The post of Surt: where it is, how long the hero has stood there, how long he has been out of it, seconds until the next ember, and the embers on their way down. */
  const post = new THREE.Vector3(), cinders = Array.from({ length: 3 }, () => ({ at: new THREE.Vector3(), t: 0 }));
  let duty = 0, astray = 0, ember = 0;
  /** The lanterns of Nótt: where they stand, and in which order they were lit (0 is out). `glow` follows it. */
  const lamps = Array.from({ length: 3 }, () => ({ at: new THREE.Vector3(), lit: 0, glow: 0 })), horse = new THREE.Vector3();
  let grazing = 0.95, snuffed = lamps[0], wick = 0, sparks = 0; // the one she is putting out, seconds until then, and how many were lit so far
  let ballIs: 'still' | 'air' | 'mouth' = 'still', chase = 0; // the ball of Garm, and seconds since he started to run
  const pitch = { from: new THREE.Vector3(), to: new THREE.Vector3(), t: 0 };
  let dry = 0; // Rán: seconds before she can cast the net again
  /** The net in the air: which way it goes, the height of its middle, how far it is from her, which side and which half the hole is on, and how far ahead of it the hero was. */
  const netting = { yaw: 0, way: new THREE.Vector3(), height: 0, off: 0, sx: 1, sy: 1, before: -1 };
  let caught = 0, winded = 0, tamed = false, lost = false; // times the Saci has stopped the whirlwind, seconds before he can start it again, whether the cap is gone for good, and whether the last whirlwind missed the Saci
  /** The Saci: he only waits. */
  const saci = { feet: new THREE.Vector3(), yaw: 0, act: 'wait' as SaciAct, body: roster.includes('romao') ? createSaci(SACI_SIZE) : null };
  if (saci.body) scene.add(saci.body.object);
  let climbs = 0, miffed = 0, perched = 0, base = 0, tower = false; // jumps so far, how long she has had the hero above her, how long she has stood there, and the street under the tiles
  let gift = false; // a pot of honey in the hands of the hero
  let poked = 9, rooted = false; // the Perna Cabeluda: how long ago a blow came, and whether she was ready for one when she left the ground
  let heard: Weapon[] = [], novelty = 0, echoes = 0; // the different blows Bragi has heard in a row, how long ago the last new one was, and when he can give one back
  let tune: number[] = [], answered = 0, sung = -1, reply = 0; // the song of Gunnlöð, how much of it has been given back, the note she is on and how long she still waits
  let threads = 0, drift = 1, bearing = 0; // how far the drill of Baugi is unscrewed, which way he spins and where the hero was
  let amid = 0; // for how long the hero has been between Fjalar and Galar
  let vigil = 0; // for how long somebody has kept the Boi company
  let laden = 0, taste = 0; // how long the gold weighs, and how much of it was picked up this time
  const nuggets = Array.from({ length: NUGGETS }, () => ({ at: new THREE.Vector3(), on: false }));
  let noosed = 0, leash = 0; // the rope: 0 coiled, 1 in the air, 2 around the hero; and how long it is
  const knot = new THREE.Vector3(), fist = new THREE.Vector3();
  let lies = 0;
  let rested = 0;
  let hugging = false, calm = 0;
  let abreast = 0, rush = 9, struck = false;
  const heading = new THREE.Vector3(0, 0, 1), flank = new THREE.Vector3();
  let lair = -1, toes = 0, asleep = 0;
  const steps: THREE.Vector3[] = [];
  let ignored = 0, verse = 0, curious = false;
  let ridden = 0;
  const back = new THREE.Vector3(), origin = new THREE.Vector3();
  let sidle = 0;
  let naps = 0, quiet = 0, din = 0, rude = 0, drowsy = 0, grace = 0;
  let hour = 0, bitten = 0;
  let grown = 1, shadowy = false;
  let leapt = false, empty = 0, seat: (typeof coffees)[number] | null = null;
  let form: Villain = 'ferrugem', mask = 0, masked = 0, burning = 0, pace = WALK, bound = 0, home = 0, shell = 0, bare = 0, grip = 0, beats = 0, twirl = 0, still = 0, moved = 0, dark = 0, glare = 0, scorch = 0, bites = 0, bent = 1, slack = 1, bow = 0, depth = 0, tries = 0, below = 0, wary = 0, veer = 0, half: 1 | -1 = 1, whirl = 0, change = 0; // form: the body in the duel, which for Loki may be that of another
  let who: Villain | null = null, act: Act = 'idle', clock = 0, length = 1, cool = 0, stuck = 0, round = 0, calling = 0, open = 0, spin = 0, hint = 0, volley = 0;
  const velocity = new THREE.Vector3(), from = new THREE.Vector3(), aimed = new THREE.Vector3();
  const wave = { at: new THREE.Vector3(), radius: 0, live: false, struck: false };
  const aimedAt = new THREE.Vector3(), ahead = new THREE.Vector3();
  const falling = { left: 0, time: FALL, yaw: 0, body: null as Body | null, name: 'ferrugem' as Villain, feet: new THREE.Vector3(), ground: 0 };

  const boss = figure((f, damage, by) => {
    const facing = to.subVectors(chest, f.position).setY(0).normalize().dot(side.set(Math.sin(f.yaw), 0, Math.cos(f.yaw)));
    const cracked = form === 'thrym' && act === 'stun' && facing > 0;
    if (who === 'loki' && form !== 'loki') {
      if (cracked || burning) { say('A máscara caiu! Era o Loki!'); unmask(UNMASKED); return; }
      puff(f.position, 0x35d07a, 3);
      if (hint <= 0) { say('O golpe atravessou, como se ele fosse fumaça.'); hint = 9; }
      return;
    }
    if (who === 'tenaz' && home) {
      f.flash = 1;
      puff(f.position, 0xc9a27a, 3);
      if ((shell -= damage) <= 0) evict();
      else if (hint <= 0) { say('A casa dele aguenta tudo! Mas ouviu esse estalo?'); hint = 10; }
      return;
    }
    if (who === 'boto' && !bare) { // he turns on his heels, and the blow goes by
      if (twirl <= 0.4) { twirl = 1; velocity.addScaledVector(side.set(Math.cos(f.yaw), 0, -Math.sin(f.yaw)), Math.random() < 0.5 ? 13 : -13); }
      puff(f.position, 0xffd3e6, 2);
      if (hint <= 0) { say('Ele girou, e o golpe passou direto! Reparou que ele não larga o chapéu?'); hint = 10; }
      return;
    }
    if (who === 'boitata' && !dark) { // wood for its fire
      puff(f.position, 0xffa030, 4);
      if (hint <= 0) { say('O golpe virou lenha: o fogo dele só cresceu!'); hint = 10; }
      return;
    }
    if (who === 'nidhogg' && act !== 'stun') {
      if (act === 'leap') return; // under the ground
      puff(f.position, 0xb98a5a, 3);
      if (hint <= 0) { say('Croc! Ele mastigou o golpe. Esse aí morde qualquer coisa!'); hint = 10; }
      return;
    }
    if (who === 'hrungnir' && act !== 'stun') {
      puff(spot.copy(f.position).addScaledVector(side.set(Math.sin(f.yaw), 0, Math.cos(f.yaw)), facing > 0 ? 2 : -1), 0xb8b0a4, 4);
      if (hint <= 0) { say(++volley % 2 ? 'Blém! O golpe bateu na porta, e ninguém atendeu.' : 'Pedra por todo lado! E ele não para de espiar os próprios pés…'); hint = 10; }
      return;
    }
    if (who === 'hrym' && act !== 'stun') {
      puff(f.position, 0xe8cfa8, 3);
      if (hint <= 0) { say(++round % 2 ? 'O casco cresceu de novo, igualzinho a uma unha!' : 'Não adianta lixar esse casco! Mas alguém está fazendo força para o navio andar…'); hint = 10; }
      return;
    }
    if (who === 'lobisomem' && act !== 'stun') {
      if (sidle <= -0.12 && act === 'walk') { sidle = SIDLE; veer = Math.random() < 0.5 ? 1 : -1; }
      puff(f.position, 0x8a7566, 2);
      if (hint <= 0) { say(['“Com licença!” Ele deu um passo para o lado, e o golpe passou.', 'Desviou de novo! E sem amassar um papel. O que será que ele leva ali?', '“Cuidado, cuidado! Isto aqui está em ordem alfabética!”'][tries++ % 3]); hint = 9; }
      return;
    }
    if (who === 'mula' && act !== 'stun') {
      f.flash = 0.6;
      puff(f.position, 0xff8a2a, 5);
      if (hint <= 0) { say(['O golpe só atiçou a fogueira! Ela relinchou e correu mais.', 'Hiiinhóóó! O Saci traduz: “ela disse: cadê todo mundo?”', 'Fogo não tem medo de golpe. Aliás, por que será que ela corre tanto?'][tries++ % 3]); hint = 9; }
      return;
    }
    if (who === 'iara' && act !== 'stun') {
      puff(f.position, 0x9fe4ff, 4);
      if (hint <= 0) { say(['O golpe caiu na onda e virou respingo.', '“Que pressa! Fique mais um pouco. Só mais uma música.”', 'A onda apara tudo. Os pescadores estão parados há horas, todos virados para o mesmo lado.'][tries++ % 3]); hint = 9; }
      return;
    }
    if (who === 'curupira' && act !== 'stun') {
      if (sidle <= -0.1 && act === 'walk') { sidle = SIDLE; veer = Math.random() < 0.5 ? 1 : -1; }
      puff(f.position, 0x6fbf4a, 3);
      if (hint <= 0) { say(['O golpe acertou uma folha. Ele já estava do outro lado!', '“Fiu-fiuuu! Aqui! Não, aqui! Não, ali!”', 'No aberto ninguém pega esse menino. E quando ele se esconde?'][tries++ % 3]); hint = 9; }
      return;
    }
    if (who === 'skrymir' && act !== 'stun') {
      f.flash = 0;
      if (Math.random() < 0.4) combat.particles.emit(f.position.x + rand(1.5), f.position.y + 2, f.position.z + rand(1.5), rand(1), -1, rand(1), 2, 0.5, Math.random() < 0.5 ? 0xd98a3a : 0x9fb04a, 0);
      if (hint <= 0) { say(['“Zzz… caiu uma folha… zzz…”', '“Hum? Outra folha. Deve ser outono… zzz…”', 'Ele coçou a barba onde o golpe acertou e roncou mais alto.'][tries++ % 3]); hint = 9; }
      return;
    }
    if (who === 'hugi' && act !== 'stun') {
      f.flash = 0;
      puff(f.position, 0x8fdcff, 3);
      if (hint <= 0) { say(['O golpe acertou o lugar onde ele estava. Ele já estava em outro.', '“Atrasado. Atrasado. Atrasado de novo.”', 'Ele se desviou antes de você pensar em atirar.'][tries++ % 3]); hint = 9; }
      return;
    }
    if (who === 'elli' && act !== 'stun') {
      f.flash = 0;
      if (hint <= 0) { say(['“Isso foi um golpe, meu bem? Que mimo.”', 'Ela nem se mexeu. Ajeitou os óculos e sorriu.', '“Eu já tive a sua idade. Todo mundo que já teve me conhece.”'][tries++ % 3]); hint = 9; }
      return;
    }
    if (who === 'utgarda' && act !== 'stun') {
      f.flash = 0;
      puff(f.position, 0xa3172c, 5);
      if (hint <= 0) { say(['O golpe atravessou o rei como se ele fosse de papel. Um gato bocejou.', '“Errou! E pela regra nova, isso vale menos dois pontos.”', 'Atrás do rei, dava para ver um pedaço de madeira pintada. Que rei é esse?'][tries++ % 3]); hint = 9; }
      return;
    }
    if (who === 'cabra' && act !== 'stun') {
      f.flash = 0;
      if (act === 'dash' && clock > WARNING) {
        combat.burst(f.position, 0.6);
        strike(REBUTT);
        fan(f, 3, 0.12, 0.05, 1.4);
        say(['TOC! O golpe bateu na testa dela e voltou! “Béééé-ligência, meu filho!”', 'A testa dela é uma parede! “Obedeceu direitinho! Que gracinha!”'][frights++ % 2]);
        hint = 5;
        go('strike', 0.5);
        cool = pause(1, 1.6);
      } else if (act !== 'dash' && hint <= 0) { say(['O golpe bateu nos chifres e saiu voando.', '“Bééé! Quem bate? Ninguém? Então bate de novo!”', 'Ela mastigou o golpe, com uma bandeirinha junto.'][tries++ % 3]); hint = 9; }
      return;
    }
    if (who === 'vaqueiro' && act !== 'stun') {
      f.flash = 0;
      if (sidle <= -0.12 && act === 'walk') { sidle = SIDLE; veer = Math.random() < 0.5 ? 1 : -1; }
      puff(f.position, 0xc9a878, 2);
      if (hint <= 0) { say(['O cavalo deu um passinho de lado. O golpe nem encostou no chapéu.', '“Em cima deste cavalo, moço, ninguém me acerta.”', 'Esse cavalo velho sabe para onde o golpe vai antes do golpe.'][tries++ % 3]); hint = 9; }
      return;
    }
    if (who === 'mae' && act !== 'stun') {
      f.flash = 0;
      puff(f.position, 0xffd45e, 4);
      if (hint <= 0) { say(['O golpe virou poeira dourada antes de chegar nela.', '“Um presente? Que gentil. Eu também tenho um para você.”', 'Ela brilha tanto que o golpe se perdeu no caminho.'][tries++ % 3]); hint = 9; }
      return;
    }
    if (who === 'boi') {
      if (act === 'stun') {
        if (clock < MERCY || f.health <= 0) return;
        f.health = f.full;
        vigil = 0;
        combat.burst(f.position, 0.9);
        puff(f.position, 0xff5aa0, 40);
        say(['A plateia aplaudiu, e o Boi se levantou, novinho em folha. “Viu? Igual a todo ano.”', '“E ele ressuscitou!” Palmas. O Boi suspirou e começou tudo de novo.', '“É aqui que eu levanto, todo mundo bate palma, e ano que vem eu caio outra vez.”'][tries++ % 3]);
        hint = 7;
        go('strike', 0.6);
        cool = pause(1, 1.6);
        return;
      }
      f.health = Math.max(1, f.health - damage);
      f.flash = 1;
      if (f.health > 1) return;
      vigil = 0;
      velocity.set(0, 0, 0);
      quake(f.feet);
      puff(f.position, 0xffd24a, 50);
      say(['O Boi caiu! A plateia inteira gritou: “O ÚLTIMO GOLPE! O ÚLTIMO GOLPE!”', 'Ele caiu de novo, bem na marca do chão. “É agora que você termina. Todo ano é assim.”', '“Pode dar o golpe. Eu já sei esta parte de cor.” Ele fechou os olhos.'][bites++ % 3]);
      hint = 9;
      go('stun', FELLED);
      return;
    }
    if (who === 'anoes' && act !== 'stun') {
      f.flash = 0;
      puff(f.position, 0xffc04a, 4);
      if (hint <= 0) { say(['TOC! Uma colher parou o golpe. “Não se mexe com o meu…” “…irmão!”', '“Ele defende…” “…e eu também!” As colheres se cruzaram, e o golpe sumiu no mel.', '“Isso custa duas moedas. Três, com…” “…troco!”'][tries++ % 3]); hint = 9; }
      return;
    }
    if (who === 'baugi' && act !== 'stun') {
      f.flash = 0;
      puff(f.position, 0xaeb8c2, 4);
      if (hint <= 0) { say((act === 'dash' ? ['ZUUUM! O golpe entrou no giro e saiu pelo outro lado.', 'O giro jogou tudo longe. “Chegue para lá! Eu estou trabalhando!”'] : ['TOC! “Capacete de segurança. É para isso mesmo.”', '“Bateu na broca. Todo mundo bate na broca. Ela é bem apertada.”'])[tries++ % 2]); hint = 9; }
      return;
    }
    if (who === 'gunnlod' && act !== 'stun') {
      f.flash = 0;
      puff(f.position, 0xffcf6a, 4);
      if (hint <= 0) { say(['O golpe virou uma nota e se perdeu. “Isso não é resposta.”', '“Eu prometi guardar. E eu guardo.” Nada passou.', '“Você fala alto. Escuta baixo?”'][tries++ % 3]); hint = 9; }
      return;
    }
    if (who === 'bragi' && act !== 'stun') {
      f.flash = 0;
      const last = heard.at(-1);
      if (by !== last && heard.includes(by) && novelty < SAME_BLOW) return; // still in the air when the new one landed
      if (by === last || heard.includes(by)) {
        puff(f.position, 0xf5ecd4, 4);
        if (by !== last) {
          heard = [by];
          novelty = 0;
          say(['As folhas se apagaram. “Essa eu já ouvi. Agora há pouco, aliás.”', '“Essa também.” E as folhas voltaram a ficar em branco.'][frights++ % 2]);
          hint = 6;
        } else if (hint <= 0) { say(['“Já ouvi essa.” Ele tocou a corda, e o golpe voltou igualzinho.', '“Essa também.” Ele repetiu junto, sem errar uma vírgula.', '“Conheço essa de cor. Quer ver?” E devolveu.'][tries++ % 3]); hint = 9; }
        if (echoes <= 0 && sees(f)) { echoes = 1.1; fan(f, 1, 0, 0.045, 1.6); }
        return;
      }
      heard.push(by);
      novelty = 0;
      puff(f.position, 0xffd45e, 26);
      if (heard.length < SURPRISES) { say(['Uma folha se escreveu sozinha! “Espere. Como é que é essa?”', 'Outra folha! “Essa… essa eu não conhecia.”'][heard.length - 1]); hint = 5; return; }
      say(['As três folhas se acenderam! A harpa escorregou da mão dele. “Continue. Por favor, continue.”', 'A harpa caiu. “Faz cem anos! Faz cem anos que ninguém…”', 'Ele largou a harpa e ficou de boca aberta, ouvindo.'][bites++ % 3]);
      hint = 5;
      velocity.set(0, 0, 0);
      go('stun', SPEECHLESS);
      return;
    }
    if (who === 'perna' && act !== 'stun') {
      f.flash = 0;
      if (aloft()) {
        puff(f.position, 0xf0bd48, 30);
        combat.burst(f.position, 0.5);
        say(['FIIIU… POF! Ela procurou o chão com o pé, e o chão não estava lá!', 'Rodou, rodou e caiu de sola para cima! O sapato ainda está lustrado.', 'POF! De ponta-cabeça! Ela balança o pé, muito ofendida.'][bites++ % 3]);
        hint = 5;
        velocity.set(0, 0, 0);
        go('stun', UPENDED);
        return;
      }
      poked = 0;
      puff(f.position, 0xf4ead8, 4);
      if (hint <= 0) { say((act === 'dash' || act === 'leap' ? ['TOC! Ela já tinha armado o chute antes de sair do chão.', 'POU! Chute no ar! Cedo demais, ou tarde demais.'] : ['TOC! Ela firmou o pé e devolveu com um chute.', 'POU! De bico! Com o pé no chão, ninguém é mais firme do que ela.', 'Ela bateu o pé três vezes. Parece que está esperando você parar de cutucar.'])[tries++ % (act === 'dash' || act === 'leap' ? 2 : 3)]); hint = 9; }
      if (echoes <= 0 && sees(f)) { echoes = 1.6; fan(f, 1, 0, 0.045, 1.6); }
      return;
    }
    if (who === 'fulo' && act !== 'stun') {
      f.flash = 0;
      if (gift) {
        gift = false;
        puff(chest, 0xffab1f, 40);
        say(['CRÉC! Bateu com o pote na mão, e o mel foi todo para o chão.', 'O pote rachou! “Presente com pancada não é presente.”'][lies++ % 2]);
        hint = 6;
      } else {
        puff(f.position, 0x3b241a, 5);
        if (hint <= 0) { say(['Os cabelos se fecharam na frente dela, e o golpe se perdeu lá dentro.', '“Entra sem bater, e ainda quer briga?” Nem um fio saiu do lugar.', '“Minha avó dizia: visita boa traz alguma coisa.” O cabelo aparou o golpe.'][tries++ % 3]); hint = 9; }
      }
      if (echoes <= 0 && sees(f)) { echoes = 2.8; fan(f, 1, 0, 0.045, 1.6); }
      return;
    }
    if (who === 'pisa' && act !== 'stun') {
      f.flash = 0;
      const below = hero.position.y < f.position.y + 4;
      puff(below ? spot.copy(f.feet).setY(f.feet.y + 0.5) : f.position, below ? 0xb87a45 : 0x2f8f9e, 6);
      if (hint <= 0) {
        say(below ? ['TOC! O golpe bateu na sola do tamanco e voltou para a rua.', '“Daqui de baixo, querido? Daqui de baixo só sobe barulho.” TOC!'][tries++ % 2] : ['Ela se encolheu toda. “Quem está aí EM CIMA? Desça já!”', '“Isso é golpe que se dê? DE CIMA? Que falta de modos!” Ela nem quis olhar.'][bites++ % 2]);
        hint = 8;
      }
      return;
    }
    if (who === 'romao' && act !== 'stun' && !tamed) {
      f.flash = 0;
      puff(f.position, 0xd9c7a4, 6);
      if (hint <= 0) { say(act === 'dash' ? ['O vento levou o golpe para o outro lado da rua. “Errou! Errou!”', '“Ninguém me pega! Ninguém me pega!”'][tries++ % 2] : ['“Provocou? Então CORRE!” Ele puxou o gorro e virou vento.', 'Ele se abaixou, riu e começou a rodar.'][frights++ % 2]); hint = 7; }
      if ((act === 'walk' || act === 'idle' || act === 'aim') && winded <= 0) twist();
      return;
    }
    if (who === 'ran' && act !== 'stun') {
      f.flash = 0;
      puff(f.position, 0xbfeef0, 5);
      if (hint <= 0) { say(['A rede fechou e abriu. O golpe caiu no mar. “Caiu no mar, é meu.”', '“Mil malhas, meu bem. Quase nenhuma solta.”', 'Ela pescou o golpe, olhou e guardou junto com os chinelos.'][tries++ % 3]); hint = 9; }
      if ((act === 'walk' || act === 'idle') && dry <= 0) cast(f);
      return;
    }
    if (who === 'garm' && act !== 'stun') {
      f.flash = 0;
      puff(f.position, 0xf2dcb4, 5);
      if (hint <= 0) { say(['Ele rebateu com a pata. “AU.” Parece que isso é um não.', 'Nem coçou. “AU AU.” Isso são dois nãos.', 'Ele olhou para você, olhou para o lado, suspirou. “…au.”'][tries++ % 3]); hint = 9; }
      return;
    }
    if (who === 'nott' && act !== 'stun') {
      f.flash = 0;
      puff(f.position, 0x3a2f86, 6);
      if (hint <= 0) { say(['O golpe entrou no manto e virou estrela. “Bonita, esta. Obrigada.”', 'O manto engoliu tudo. Lá no fundo, uma estrelinha a mais.', '“Pode continuar, meu bem. Cabe o mundo inteiro aqui dentro.”'][tries++ % 3]); hint = 9; }
      return;
    }
    if (who === 'surt' && act !== 'stun') {
      f.flash = 0;
      puff(f.position, 0xffb45a, 6);
      if (duty > 0.5 && hint <= 5) { say(['Ele levantou a espada de novo. “Quem vigia não ataca o vigia.”', '“Ah. Então era um truque.” Ele voltou para o lugar dele.'][frights++ % 2]); hint = 8; }
      else if (hint <= 0) { say(['A espada parou o golpe. Ele nem olhou. “O posto está guardado.”', '“Alto.” Clang. “Ninguém passa.” Clang. “Desculpe.”', 'Ele aparou o golpe bocejando.'][tries++ % 3]); hint = 9; }
      duty = 0;
      if (act === 'dash') { go('walk'); cool = 0.8; }
      return;
    }
    if (who === 'alamoa' && act !== 'stun') {
      f.flash = 0;
      puff(f.position, 0xfff3c0, 5);
      if (hint <= 0) { say(['O golpe passou direto, como se passa por um raio de sol. “Aplausos, por favor!”', 'Não dá para acertar a luz. “Mais para a direita! Essa é a minha melhor pose!”', '“Silêncio na plateia.” O golpe atravessou e saiu do outro lado.'][tries++ % 3]); hint = 9; }
      return;
    }
    if (who === 'barba' && act !== 'stun') {
      f.flash = 0;
      puff(f.position, 0x9fe8ff, 7);
      if (act === 'dash') return;
      if (inWater(f)) {
        if (hint <= 0) { say(['O golpe fez um furo na água, e a água fechou. “Refresca, isso!”', 'Splash! Ele voltou novinho. “De novo! De novo!”', 'A poça subiu pela perna dele e consertou tudo.'][tries++ % 3]); hint = 9; }
        return;
      }
      say(['“Ai! Era para ser um ABRAÇO!” E ele correu de volta para a poça.', '“Vocês nunca esperam eu chegar!” Ele voltou correndo para a água.', 'O golpe o assustou, e ele disparou para a poça.'][frights++ % 3]);
      hint = 5;
      go('dash', 9);
      return;
    }
    if (who === 'caninana' && act !== 'stun') {
      f.flash = 0;
      if (act === 'dash' || act === 'leap') return;
      puff(f.position, 0xffc81f, 5);
      if (hint <= 0) { say(['Ela dobrou a cintura para trás, e o golpe passou. “Olé!”', '“Errou! Cobra não tem lado, sabia?”', '“Quase! Minha mãe erra menos. E ela é um NA…” Ela tapou a boca. “Nada.”'][tries++ % 3]); hint = 9; }
      if ((act === 'walk' || act === 'idle') && ashore <= 0) duck(f);
      return;
    }
    if (who === 'cobra' && act !== 'stun') {
      f.flash = 0;
      if (act === 'dash') {
        if (clock < 0.6) return;
        puff(onBody(f, BOW_LOW, spot), 0xffdf94, 12);
        say(['A porta fechou. “Bate-se na porta, querido. Mas não assim.”', '“Que modos.” Ela recolheu o tapete, muito triste.', 'A porta fechou de mansinho. “Fica para outra noite, então.”'][frights++ % 3]);
        hint = 6;
        go('strike', 0.6);
        cool = pause(1.2, 1.8);
        return;
      }
      puff(f.position, 0xf6f1e6, 5);
      if (hint <= 0) { say(['BLÉM! O casco nem amassou. “Alguém bateu? Já vai!”', '“Cuidado com a pintura, meu bem. Ela tem sessenta anos.”', 'O golpe escorregou no casco. Numa janela, alguém fez “uuuh”.'][tries++ % 3]); hint = 9; }
      return;
    }
    if (who === 'treze' && act !== 'stun') {
      f.flash = 0;
      puff(f.position, 0x7a4f33, 5);
      if (tossed <= 0) { // hand over hand, up to the top
        tossed = 1.1;
        onBody(f, [0, 1.9, 0.3], spot);
        shoot(spot, to.subVectors(chest, spot).normalize(), 0.035, 1.2);
      }
      if (hint <= 0) { say(['O casaco abafou o golpe. Lá dentro alguém disse: “Ai.” E outro: “Quieto!”', 'O golpe entrou por uma manga, subiu de mão em mão e saiu pela gola.', '“Isso não doeu. Nenhum de nós. Quer dizer: de mim.”'][tries++ % 3]); hint = 9; }
      return;
    }
    if (who === 'leppa' && act !== 'stun') {
      f.flash = 0;
      snug = SNUG;
      puff(f.position, 0xe8a33c, 5);
      if (hint <= 0) { say(['A almofada engoliu o golpe e fez “puf”. Ele se ajeitou melhor no sofá.', '“Mais para a esquerda, por favor. Aí. Que massagem boa.” E afundou mais um pouco.', 'Ele se aninhou nas almofadas. Agora é que esse sofá não sai do lugar.'][tries++ % 3]); hint = 9; }
      return;
    }
    if (who === 'gato' && act !== 'stun') {
      f.flash = 0;
      if (spry <= 0 && act !== 'leap') { spry = 0.32; reel = Math.random() < 0.5 ? 1 : -1; puff(f.feet, 0xf4f7ff, 8); }
      if (hint <= 0) { say(['Ele nem olhou. Só deu um passo para o lado, com muita classe.', 'O golpe passou por onde o gato estava. O gato já não estava.', '“Miau.” Quer dizer: “eu vi esse golpe na semana passada”.'][tries++ % 3]); hint = 9; }
      return;
    }
    if (who === 'gryla' && act !== 'stun') {
      f.flash = 0;
      const angle = Math.abs(wrap(Math.atan2(hero.position.x - f.feet.x, hero.position.z - f.feet.z) - f.yaw));
      if (brimming > 0) {
        if (angle > BEHIND) {
          say(['RRRASG! O remendo abriu! Saiu lista de tudo quanto é ano, saiu meia, saiu um INVERNO.', 'A costura cedeu! “As minhas listas! Estavam em ordem!”', 'O remendo de novo! “Eu disse que essa linha não prestava.”'][frights++ % 3]);
          hint = 7;
          stuffed = brimming = 0;
          for (const hex of [0xfff2d2, 0xf2503a, 0xdfe6ee]) puff(onBody(f, [0, 0.6, -1.3], spot), hex, 30);
          velocity.set(0, 0, 0);
          go('stun', GATHERING);
        } else if (brimming < BRIMMING - PARDON) {
          say(['“Não cabe mais? Então TOMA DE VOLTA!” E virou o saco inteiro.', 'Um golpe a mais. Ela despejou tudo o que tinha guardado.', '“Eu avisei que estava cheio.” Não tinha avisado, mas mãe é mãe.'][lies++ % 3]);
          hint = 7;
          stuffed = brimming = 0;
          fan(f, 9, 0.15, 0.05, 1.6);
          go('strike', 0.6);
          cool = pause(1.2, 1.8);
        }
        return;
      }
      stuffed = Math.min(1, stuffed + damage / SACKFUL);
      puff(onBody(f, [0, 1.2, -0.6], spot), 0xb58b58, 5);
      if (stuffed >= 1 && act !== 'leap') {
        brimming = BRIMMING;
        go('dash', 60);
        say(['O saco encheu! Ficou tão pesado que ela tem de arrastar. Ufa. Ufa.', 'Cheio até a boca! Ela mal consegue virar com isso atrás dela.'][round++ % 2]);
        hint = 6;
      } else if (hint <= 0) { say(['O saco abriu a boca e engoliu o golpe. Cabia mais.', 'Ela guardou o golpe no saco, junto com os outros. “Depois a gente conversa sobre isso.”', 'O saco cresceu um pouquinho. Ela anotou na lista.'][tries++ % 3]); hint = 9; }
      return;
    }
    if (who === 'velha' && act !== 'stun') {
      if (act === 'dash' && hero.hurled) { backfire(f, 'TUMMM! O machado chegou com tanta força que ela rodou feito um pião!'); return; }
      puff(f.position, 0xaab4c4, 4);
      if (hint <= 0) {
        say(act === 'dash' ? '“Mais ferro! Venha para o colo, venha.” O golpe foi parar no xale!'
          : ['Blim! O golpe virou mais um enfeite do xale.', '“Que presente bonito. Tem mais?” Ela pendurou o golpe ao lado de uma frigideira.', 'Blim! Tudo o que é de ferro ela quer. E o que não é?'][tries++ % 3]);
        hint = 9;
      }
      return;
    }
    if (who === 'alviss' && !(act === 'stun' && facing < 0.15)) {
      puff(spot.copy(f.position).addScaledVector(side.set(Math.sin(f.yaw), 0, Math.cos(f.yaw)), facing > 0 ? 2.4 : -1), 0xaab2bd, 4);
      if (hint <= 0) {
        say(act === 'stun' ? 'Plim! O guarda-chuva continua virado para cá. Mas ele não consegue mais se virar!'
          : ['“Na verdade, tecnicamente, você errou.” O golpe bateu no guarda-chuva.', 'Plim! E ele se virou de novo. Para que alguém anda de guarda-chuva num dia sem chuva?', '“Nota de rodapé: ai não.” Ele deu uma espiada no céu e se encolheu.'][tries++ % 3]);
        hint = 9;
      }
      return;
    }
    if (who === 'logi' && act !== 'stun') { // yum
      const lean = meals;
      meals = Math.min(1, meals + damage / MEAL);
      f.flash = Math.max(f.flash, 0.6);
      puff(f.position, 0xffa030, 3);
      if (lean < 1 && meals === 1) { say('“Mais! MAIS!” Ele está ENORME! Quem é que está pondo comida no prato dele?'); hint = 9; }
      else if (hint <= 0) { say(['Nhac! Ele engoliu o golpe inteiro. E cresceu!', '“Hum, esse estava bem passado!” Ele lambeu o garfo.', 'Ele come de tudo. Só não chega perto do copo…'][tries++ % 3]); hint = 9; }
      return;
    }
    if (who === 'skoll' && act !== 'stun') {
      puff(f.position, 0xffa030, 3);
      if (hint <= 0) { say(++volley % 2 ? 'A cauda dele varreu o golpe! Ele nem olhou para trás.' : 'Ele não olha para trás, nem para os lados. Nem para a frente, pelo visto…'); hint = 10; }
      return;
    }
    if (who === 'cuca') {
      if (f.health <= 0) return; // asleep at last
      puff(f.position, 0xcfc4ee, 4);
      quiet = 0;
      if (grace > 0) return;
      if ((rude += damage) > (cores.some((c) => c.wait <= 0) ? RUDE * 6 : RUDE)) {
        rude = 0;
        if (naps) { naps--; f.health = f.full * (1 - naps / NAPS); }
        if (act !== 'aim') go('dash', 0.8);
        say(['“Quem me acordou?!” Ela arregalou os olhos e ficou mais forte!', '“Eu estava QUASE dormindo!”', 'Cada golpe acorda a Cuca de novo. Coitada. Olhe essas olheiras!'][tries++ % 3]);
        hint = 7;
      } else if (hint <= 0) { say('O golpe afundou no travesseiro.'); hint = 9; }
      return;
    }
    if (who === 'mapinguari' && !(act === 'stun' && facing > 0.2)) {
      if (hint <= 0) { say(act === 'stun' ? 'De costas ele é só pelo!' : ['O golpe afundou no pelo e ele nem coçou!', 'Nem cócegas! E esse tique-taque? Parece cada vez mais apressado…', '“Não abro a boca! Prometi!” Ele está segurando a barriga com as duas mãos.'][tries++ % 3]); hint = 9; }
      return;
    }
    if (who === 'papao' && grown > REAL) {
      puff(f.position, 0x4a3a78, 5);
      if (hint <= 0) { say(['O golpe atravessou, como se ali só tivesse escuro!', 'Atravessou de novo! E ele parece menor do que agora há pouco… ou foi você que andou?', 'Sombra não se machuca. Mas alguém tem que estar fazendo essa sombra.'][tries++ % 3]); hint = 10; }
      return;
    }
    if (who === 'matinta' && act !== 'stun') {
      puff(f.position, 0xb08a62, 5);
      if (hint <= 0) { say(['Puf! Só voaram penas, e ela nem piscou.', 'Mais penas! Espere… ela está farejando alguma coisa. Que cheirinho bom é esse?', 'Ela não tira o olho daquela fumacinha branca. Parece até que espera um convite.'][tries++ % 3]); hint = 10; }
      return;
    }
    if (who === 'hel') {
      if (whirl > 0) return; // the gown sweeps it away
      if (half * to.dot(side.set(Math.cos(f.yaw), 0, -Math.sin(f.yaw))) <= 0) {
        f.health = Math.min(f.full, f.health + damage * HEALS);
        puff(f.position, 0x8fe8ff, 4);
        if (hint <= 0) { say(++round % 2 ? '“Obrigada pela visita.” O golpe virou neve, e ela ficou mais forte!' : 'O gelo dela gostou! Só metade do rosto fez careta até agora…'); hint = 10; }
        return;
      }
    }
    if (who === 'jormungandr') { // it only calls her
      f.flash = 0.6;
      if (act === 'fly') cool = Math.min(cool, 0.5);
      if (hint <= 0) { say('Golpe nenhum machuca uma cobra desse tamanho. Mas ela olhou para você.'); hint = 12; }
      return;
    }
    if (who === 'fenrir') {
      if (bound === TURNS) return;
      if (loops.some((l) => l.on)) return; // he is already spent: only the ribbon helps
      f.flash = 1;
      const floor = Math.max(1, (f.full * (TURNS - 1 - bound)) / TURNS);
      if ((f.health = Math.max(floor, f.health - damage)) === floor) tire();
      return;
    }
    if (who === 'eclipse' && cores.some((c) => c.wait <= 0)) {
      for (let i = 0; i < 4; i++) combat.particles.emit(f.position.x + rand(2), f.position.y + rand(2), f.position.z + rand(2), rand(5), rand(5), rand(5), 0.3, 0.3, 0xff4a34, 0);
      if (hint <= 0) { say('O escudo do Barão aguenta tudo! De onde vem essa força?'); hint = 8; }
      return;
    }
    // Ferrugem carries his furnace on his back.
    if (who === 'ferrugem' && facing < -0.2) {
      damage *= WEAK_BACK;
      puff(f.position, 0xff9a3c, 5);
    }
    if (who === 'thjazi' && burning) {
      damage *= BURNT;
      puff(f.position, 0xff8a2a, 5);
    }
    if (who === 'noel' && act === 'stun') {
      damage *= DIZZY;
      puff(f.position, 0xffe08a, 4);
    }
    // The ice on the chest of Thrym is open: from the front it goes twice as deep.
    if (who === 'thrym' && cracked) {
      damage *= CRACKED;
      puff(f.position, 0x9fe8ff, 5);
    }
    f.health = Math.max(0, f.health - damage);
    f.flash = 1;
  });
  const reflections = ghosts.map((body) => {
    const f = figure((g) => { puff(g.position, 0x6ff5ee); remove(g); say('Era só um reflexo!'); });
    f.body = body;
    return f;
  });
  const cores = coreMeshes.map(() => figure((c, damage) => {
    c.flash = 1;
    if ((c.health -= damage) > 0) return;
    combat.burst(c.position, 0.8);
    remove(c);
    if (who === 'cuca' && cores.every((o) => o.wait > 0)) { grace = GRACE; rude = 0; say('Clac! O último despertador se calou. Que silêncio…'); }
  }));
  /** The oars of the Naglfar: three on the left from the bow, then three on the right. `goal.y` counts the seconds until each grows again. */
  const oars = roster.includes('hrym') ? Array.from({ length: 6 }, () => figure((o, damage) => {
    puff(o.position, 0xe8cfa8, 3);
    if ((o.health -= damage) > 0) return;
    puff(o.position, 0xe8cfa8, 18);
    remove(o);
    o.goal.y = REGROW;
    if (hint <= 0) { say('Crac! Um remo a menos! O navio deu uma guinada, você viu?'); hint = 10; }
  })) : [];
  const crates: Crate[] = crateMeshes.map((mesh) => {
    const crate: Crate = Object.assign(figure((c, damage) => {
      c.flash = 1;
      if ((c.health -= damage) > 0) return;
      combat.burst(c.position, 0.9);
      remove(c);
      crate.back = ASHORE;
    }), { mesh, paint: 1, back: 0, hostile: false });
    return crate;
  });
  /** `goal.y` counts the seconds until another one comes. */
  const barrels = barrelMeshes.map((mesh) => Object.assign(figure((c, damage) => {
    c.flash = 1;
    if ((c.health -= damage) > 0) return;
    remove(c);
    c.goal.y = REFILL;
    for (let i = 0; i < 46; i++) { const a = Math.random() * 6.3, v = 4 + Math.random() * 9; combat.particles.emit(c.position.x, c.position.y + 0.4, c.position.z, Math.cos(a) * v, 4 + Math.random() * 7, Math.sin(a) * v, 0.9, 0.7, i % 3 ? 0x59b8ff : 0xe6fbff, 1.4); }
    if (who !== 'logi' || act === 'stun') return;
    if (act !== 'leap' && Math.hypot(c.position.x - boss.feet.x, c.position.z - boss.feet.z) < SPLASH && Math.abs(c.feet.y - boss.feet.y) < 6) douse();
    else if (hint <= 2) { say('SPLASH! Molhou a rua inteira. Menos ele.'); hint = 8; }
  }), { mesh, hostile: false }));
  const boxed = new THREE.BoxGeometry(0.34, 0.36, 0.3);
  const gifts: Gift[] = natal ? Array.from({ length: GIFTS }, () => {
    const mesh = add(new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(boxed, new THREE.MeshStandardMaterial({ color: 0xd93a4c })));
    mesh.scale.setScalar(LOOKS.noel.size * 1.15);
    mesh.castShadow = true;
    const f = figure((g) => {
      if (gift.back) return;
      gift.back = true;
      g.hostile = false;
      puff(g.position, 0xffe08a, 12);
    });
    const gift = Object.assign(f, { mesh, from: new THREE.Vector3(), to: new THREE.Vector3(), t: 0, time: 1, back: false, radius: 1.6 });
    return gift;
  }) : [];
  // In the air they look like the one in his hand.
  if (natal && typeof document !== 'undefined') loadParts('noel').then((parts) => {
    const model = parts.find((p) => p.name === 'presente-d')!.geometry.clone().center();
    for (const { mesh } of gifts) Object.assign(mesh, { geometry: model, material: createSkin('noel') });
  }).catch(() => {}); // the body has reported it, and the plain boxes stay
  /** The briefcase of the Lobisomem. */
  const bag = figure((b, damage) => {
    b.flash = 1;
    puff(b.position, 0xfffaf0, 3);
    if ((b.health -= damage) > 0 || act === 'leap') return;
    remove(b);
    velocity.set(0, 0, 0);
    say(['A maleta abriu! Voou recibo para todo lado! “Não! Estavam em ordem!”', '“Os de fevereiro! Quem viu os de fevereiro?!”'][frights++ % 2]);
    hint = 5;
    for (let i = 0; i < 70; i++) combat.particles.emit(b.position.x, b.position.y, b.position.z, rand(9), 3 + Math.random() * 8, rand(9), 1.4 + Math.random(), 0.5, 0xfffaf0, 1);
    go('stun', FILING);
  });
  /** The ball of Garm. `reload` counts the seconds in which it is too slippery to throw. */
  const toy = roster.includes('garm') ? Object.assign(figure((b) => {
    if (ballIs !== 'still' || act === 'stun' || act === 'leap') return;
    if (b.reload > 0) { puff(b.position, 0xbfeef0, 4); if (hint <= 0) { say('A bola está toda babada: o golpe escorregou.'); hint = 6; } return; }
    throwBall();
    if (hint <= 4) { say(['A bola saiu quicando! As orelhas dele levantaram. As DUAS.', '“…AU?” Ele olhou para a porta. Olhou para a bola. Olhou para a porta…', 'Lá vai a bola! E lá vai a porta, sem ninguém.'][frights++ % 3]); hint = 5; }
  }), { mesh: add(new THREE.Group()), hostile: false }) : null;
  if (toy) {
    const { skin, seam } = buildToy(), part = (geometry: THREE.BufferGeometry, color: number, glow: number) => { const m = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: 0.75, emissive: color, emissiveIntensity: glow })); m.castShadow = true; toy.mesh.add(m); };
    part(skin, 0xc6ea2c, 0.22);
    part(seam, 0xffffff, 0.35);
    toy.mesh.scale.setScalar(TOY);
    toy.mesh.visible = false;
  }
  /** The pots of Gunnlöð. `flash` is their light, `reload` a moment in which one that has just rung minds nothing. */
  const pots = roster.includes('gunnlod') ? [0, 1, 2].map((i) => Object.assign(figure((p) => {
    if (p.reload > 0) return;
    puff(p.position, POT_GLOW[i], 6);
    if (!tune.length || act === 'dash' || act === 'stun') { p.flash = Math.max(p.flash, 0.3); return; }
    p.flash = 1;
    for (const o of pots) o.reload = 0.25;
    p.reload = 0.9; // the rest of the same shot
    if (tune[answered] !== i) { bites++; resing(['Plém… A nota saiu fora do lugar. Ela suspirou e começou a pensar em outra.', '“Quase. Era bonito, mas não era essa.”'][bites % 2]); return; }
    puff(p.position, POT_GLOW[i], 18);
    if (++answered < 3) return;
    say(['A canção ficou completa. “Você… você ouviu!” Ela baixou os braços para escutar.', 'A montanha inteira cantou junto. “De novo. Por favor. Só mais um pouquinho.”', 'As três notas ficaram no ar, e ela esqueceu a guarda.'][round % 3]);
    hint = 5;
    tune = [];
    velocity.set(0, 0, 0);
    go('stun', LISTENING);
  }), { mesh: potMeshes[i], hostile: false })) : [];
  /** Galar: whatever hits him hits them both. `goal.x` is how fast he goes. */
  const brother = figure((b, damage) => { b.flash = act === 'stun' ? 1 : 0; boss.hurt(damage); });
  if (roster.includes('anoes')) { brother.body = createBody('anoes', LOOKS.anoes.size, createSkin('anoes')); brother.body.second(); scene.add(brother.body.object); }
  /** The one who watches: Utgarda-Loki himself. The giant is scenery. */
  const cat = Object.assign(figure((c) => {
    puff(c.position, 0xc9ccd4, 40);
    remove(c);
    say(['“MIAAAU!” A cortina caiu! O rei era… deste tamanhinho?!', '“Miau! Quer dizer… ai!” A cortina caiu outra vez!'][frights++ % 2]);
    hint = 5;
    puff(boss.position, 0xa3172c, 60);
    boss.feet.copy(c.feet);
    middle(boss);
    go('stun', EXPOSED);
  }), { mesh: catMesh, hostile: false, secret: true });
  /** The bushes of the Curupira: one guess for each time he hides. */
  const bushes = bushMeshes.map((mesh, i) => Object.assign(figure((b, damage) => {
    b.flash = 1;
    puff(b.position, 0x6fbf4a, 5);
    if ((b.health -= damage) > 0 || lair < 0) return;
    puff(b.position, 0x6fbf4a, 50);
    if (i === lair) {
      appear(b);
      hint = 5;
      say(['CRAC! “Ei! Como você me achou?!” Ele caiu da moita de pernas para o ar!', '“Impossível! Ninguém lê as minhas pegadas direito!”'][frights++ % 2]);
      go('stun', TANGLED);
    } else {
      fan(b, 5, 0.13, THORN, 1.6);
      boss.health = Math.min(boss.full, boss.health + boss.full * GIGGLE);
      say(['Espinho! Não era essa. Ele riu tanto que até descansou. “Hihi! Seguiu as pegadas, foi?”', 'Moita errada, e cheia de espinho! “Perdido, eu? Quem está perdido é você!”'][bites++ % 2]);
      hint = 5;
      pounce();
    }
  }), { mesh, hostile: false }));
  /** Out of the bush, to be seen and hit again. */
  function appear(b: Figure) {
    boss.feet.copy(b.feet);
    middle(boss);
    boss.wait = 0;
    boss.body!.object.visible = true;
    lair = -1;
    for (const o of bushes) if (o.wait <= 0) { if (o !== b) puff(o.position, 0x6fbf4a, 10); remove(o); }
  }
  /** Out of the bush, and straight at the hero. */
  function pounce() {
    if (lair < 0) return;
    appear(bushes[lair]);
    if (landing()) { from.copy(boss.feet); go('leap', LEAP_TIME); } else { go('walk'); cool = 0.6; }
  }
  if (toy) combat.foes.push(toy);
  combat.foes.push(...pots, brother, cat, bag, ...bushes, boss, ...reflections, ...cores, ...gifts, ...crates, ...oars, ...barrels);

  /** The act changes, and its clock starts again. */
  function go(next: Act, seconds = 1) { act = next; clock = 0; length = next === 'aim' || next === 'stun' ? seconds * level.opening : seconds; }
  /** Seconds until the next attack. */
  const pause = (a: number, b: number) => between(a, b) * level.pause;
  /** How big the villain is right now, times his size. */
  const bulk = () => (form === 'papao' ? grown : form === 'logi' || form === 'utgarda' ? swell : 1);
  const middle = (f: Figure) => { f.position.copy(f.feet).y += LOOKS[form].middle * bulk(); };
  const face = (f: Figure, dt: number, turn = 6, at = chest) => {
    const want = wrap(Math.atan2(at.x - f.position.x, at.z - f.position.z) - f.yaw);
    f.yaw += THREE.MathUtils.clamp(want, -turn * dt, turn * dt);
  };
  const sees = (f: Figure) => {
    const d = to.subVectors(chest, f.position).length();
    return d < 110 && !city.raycast(f.position, to.divideScalar(d), d - 0.5);
  };
  /** Shots side by side; `spread` in radians. */
  function fan(f: Figure, count: number, spread: number, damage: number, size = 1) {
    const lead = f.position.distanceTo(chest) / 45 * 0.5 * level.lead;
    for (let i = 0; i < count; i++) {
      to.copy(chest).addScaledVector(hero.velocity, lead).sub(f.position).normalize().applyAxisAngle(UP, (i - (count - 1) / 2) * spread);
      shoot(spot.copy(f.position).addScaledVector(to, LOOKS[form].radius * 0.8), to, damage, size);
    }
  }
  /** A place in the air to fly to, in sight of the hero when there is one. */
  function perch(f: Figure, near: number, far: number) {
    for (let i = 0; i < 6; i++) {
      if (!around(chest, f.goal, near, far, 3)) return;
      const d = to.subVectors(chest, f.goal).length();
      if (!city.raycast(f.goal, to.divideScalar(d), d - 0.5)) return;
    }
  }
  /** Flies to its goal and picks another when it arrives or is stopped. Moves `position`; the feet follow. */
  function glide(f: Figure, dt: number, speed: number, near: number, far: number) {
    if (f.position.distanceTo(chest) > 170) { if (around(chest, f.position, 40, 60, 3)) f.goal.copy(f.position); }
    // Too far from the hero, unless it is only high up, on the way over a building that hides him.
    const lost = f.goal.distanceTo(chest) > far + 20 && (Math.hypot(f.goal.x - chest.x, f.goal.z - chest.z) > far + 20 || sees(f));
    if (lost || to.subVectors(f.goal, f.position).length() < 3) perch(f, near, far);
    to.subVectors(f.goal, f.position).setLength(speed * level.speed);
    spot.copy(f.position).addScaledVector(f === boss ? velocity.lerp(to, 1 - Math.exp(-2.5 * dt)) : to, dt);
    if (!combat.blocked(spot, 2)) f.position.copy(spot);
    else if (combat.blocked(f.position, 2)) { // a dive may end closer to a wall than this flight allows: away from it, or up and out
      if (!combat.blocked(spot, 1)) f.position.copy(spot);
      else { if (f === boss) velocity.set(0, 0, 0); f.position.y += speed * level.speed * dt; perch(f, near, far); }
    } else {
      if (f === boss) velocity.set(0, 0, 0);
      // With a building between them, most perches are behind it: the villain goes up the wall and over the roof, to above the hero.
      if (!sees(f) && !combat.blocked(spot.copy(f.position).setY(f.position.y + speed * level.speed * dt), 2)) { f.position.copy(spot); f.goal.set(chest.x, f.position.y + 4, chest.z); }
      else perch(f, near, far);
    }
    f.feet.copy(f.position).y -= LOOKS[form].middle;
  }

  // --- Ferrugem: walks, leaps and hits the ground; the wave only reaches whoever is near the ground. ---
  function quake(at: THREE.Vector3) {
    Object.assign(wave, { radius: 1, live: true, struck: false }).at.copy(at);
    city.scare?.(at, 45);
    hero.shake = Math.max(hero.shake, 0.9 * (1 - Math.min(1, at.distanceTo(chest) / 70)));
    for (let i = 0; i < 26; i++) { const a = Math.random() * 6.3; combat.particles.emit(at.x + Math.cos(a) * 2, at.y + 0.4, at.z + Math.sin(a) * 2, Math.cos(a) * 12, 3 + Math.random() * 5, Math.sin(a) * 12, 0.9, 1.8, 0x8a7a68, 1); }
  }
  function spread(dt: number) {
    if (!wave.live) return;
    const before = wave.radius;
    wave.radius += WAVE_SPEED * level.speed * dt;
    const d = Math.hypot(chest.x - wave.at.x, chest.z - wave.at.z), up = hero.position.y - wave.at.y;
    if (!wave.struck && d >= before - 1.5 && d < wave.radius && Math.abs(up) < WAVE_TALL) { wave.struck = true; strike(WAVE_DAMAGE); }
    if (wave.radius > WAVE_END) wave.live = false;
  }
  // --- Noel Malandro: follows on foot like Ferrugem, and throws presents that blow up. ---
  function toss(f: Figure, count: number) {
    side.set(Math.cos(f.yaw), 0, -Math.sin(f.yaw));
    gifts.filter((g) => g.wait > 0).slice(0, count).forEach((g, i) => {
      g.from.copy(f.position).addScaledVector(side, -1).setY(f.position.y + 2.6);
      const d = g.from.distanceTo(chest);
      g.time = THREE.MathUtils.clamp(d / GIFT_SPEED, 0.9, 2.4) / level.speed;
      // The first goes where the hero is heading, the others to each side.
      g.to.copy(chest).addScaledVector(hero.velocity, g.time * 0.5 * level.lead).addScaledVector(side, [0, 6, -6][i % 3]);
      Object.assign(g, { t: 0, back: false, hostile: true, wait: 0 }).position.copy(g.from);
    });
    empty = 0.7;
  }
  function flyGifts(dt: number) {
    for (const g of gifts) {
      if (g.wait > 0) continue;
      if (g.back) {
        const d = to.subVectors(boss.position, g.position).length();
        g.position.addScaledVector(to.normalize(), Math.min(d, GIFT_BACK * dt));
        combat.particles.emit(g.position.x, g.position.y, g.position.z, rand(1), rand(1), rand(1), 0.35, 0.9, 0xffe08a, 0);
        if (d > 2.5) continue;
        remove(g);
        combat.burst(g.position, 0.9);
        boss.health = Math.max(0, boss.health - RETURNED);
        boss.flash = 1;
        if (act !== 'leap') go('stun', DIZZY_TIME);
        continue;
      }
      spot.copy(g.position);
      g.t = Math.min(1, g.t + dt / g.time);
      g.position.lerpVectors(g.from, g.to, g.t).y += (3 + g.from.distanceTo(g.to) * 0.12) * 4 * g.t * (1 - g.t);
      const step = to.subVectors(g.position, spot).length(), near = g.position.distanceTo(chest);
      if (g.t < 1 && near > 1.8 && !(step > 0 && city.raycast(spot, to.divideScalar(step), step))) continue;
      remove(g);
      combat.burst(g.position, 1);
      city.scare?.(g.position, 25);
      if (near < GIFT_BLAST) strike(GIFT_DAMAGE);
    }
  }

  // --- Thjazi: an eagle fears nothing but fire. Dives that pass by one of the fires set his wings alight. ---
  function kindle(centre: THREE.Vector3) {
    for (const [i, fire] of fires.entries()) {
      fire.lit = false;
      for (let tries = 0; tries < 30 && !fire.lit; tries++) {
        const a = (i + Math.random()) * (Math.PI * 2 / FIRES), d = between(7, 15 + tries * 0.4), x = centre.x + Math.cos(a) * d, z = centre.z + Math.sin(a) * d;
        if (!contains(INNER, x, z)) continue;
        const y = city.groundHeight(x, z, centre.y + 1);
        if (y < (city.water?.(x, z) ?? -Infinity) || combat.blocked(spot.set(x, y + 2.4, z), 1.5)) continue;
        fire.at.set(x, y, z);
        fire.lit = true;
      }
    }
  }
  const put = () => { for (const fire of fires) fire.lit = false; for (const cup of [...coffees, ...honeys]) cup.full = false; };
  function singe(f: Figure) {
    if (!fires.some(({ lit, at }) => lit && Math.hypot(at.x - f.position.x, at.z - f.position.z) < FLAME && Math.abs(at.y + 2 - f.position.y) < 8)) return false;
    burning = 1;
    velocity.set(0, 0, 0);
    puff(f.position, 0xff8a2a, 40);
    go('stun', BURN_TIME);
    if (who === 'thjazi') say('As asas do Thjazi pegaram fogo!');
    return true;
  }

  // --- Matinta Perera: an owl nobody can hit, who sits down with whoever lands beside a coffee. ---
  /** Serves coffee on flat places around, roofs or streets, with room for two. */
  function serve(centre: THREE.Vector3, cups: readonly { at: THREE.Vector3; full: boolean }[] = coffees) {
    for (const [i, cup] of cups.entries()) {
      cup.full = false;
      for (let tries = 0; tries < 40 && !cup.full; tries++) {
        const a = (i + Math.random()) * (Math.PI * 2 / cups.length), d = between(13, 26 + tries * 0.5), x = centre.x + Math.cos(a) * d, z = centre.z + Math.sin(a) * d;
        if (!contains(INNER, x, z)) continue;
        const y = city.groundHeight(x, z, centre.y + (i % 2 ? 1 : 30));
        if (y < 1 && city.nearRoad?.(x, z, 3)) continue; // cars pass there
        if (y < (city.water?.(x, z) ?? -Infinity) || combat.blocked(spot.set(x, y + 2.6, z), 1.8)) continue;
        if ([0, 1, 2, 3].some((k) => Math.abs(city.groundHeight(x + [3, -3, 0, 0][k], z + [0, 0, 3, -3][k], y + 1) - y) > 0.3)) continue;
        cup.at.set(x, y, z);
        cup.full = true;
      }
    }
  }
  /** The coffee that has a guest: the hero, standing beside it. */
  const guest = () => (hero.state === 'ground' ? coffees.find(({ full, at }) => full && Math.hypot(at.x - hero.position.x, at.z - hero.position.z) < BESIDE && Math.abs(at.y - hero.position.y) < 1.5) : undefined);
  function whistler(f: Figure, dt: number) {
    if (act === 'leap') { // down to the table, talons first
      const t = Math.min(1, clock / length), k = t * t * (3 - 2 * t);
      f.feet.lerpVectors(from, aimedAt, k).y += Math.sin(t * Math.PI) * 5;
      f.yaw += wrap(Math.atan2(aimedAt.x - from.x, aimedAt.z - from.z) - f.yaw) * (1 - Math.exp(-6 * dt));
      combat.particles.emit(f.feet.x + rand(1.5), f.feet.y + 2 + rand(1), f.feet.z + rand(1.5), rand(1), rand(1), rand(1), 1, 0.4, 0xb08a62, 1);
      middle(f);
      if (t < 1) return;
      velocity.set(0, 0, 0);
      puff(f.position, 0xb08a62, 40);
      say(++volley % 2 ? '“Ora, café! Não precisava. Mas já que insiste…”' : '“Com licença, meu filho. Este está quentinho?”');
      go('stun', SIP);
      return;
    }
    if (act === 'stun') { // with her mug, and her guard down
      f.feet.copy(aimedAt);
      face(f, dt, 3, seat!.at);
      middle(f);
      if (Math.random() < dt * 6) combat.particles.emit(f.feet.x + rand(0.5), f.position.y + 1, f.feet.z + rand(0.5), rand(0.3), 1.2, rand(0.3), 1, 0.4, 0xffffff, 0);
      if (clock < length) return;
      seat!.full = false;
      seat = null;
      puff(f.position, 0xb08a62, 40);
      f.goal.copy(f.position).y += 12;
      go('fly');
      cool = pause(1.8, 2.6);
      if (coffees.some((c) => c.full)) say('A garrafa secou, e ela bateu asas de novo!');
      else { serve(chest); say('Acabou o café! A Dona Marola já mandou mais.'); }
      return;
    }
    if (act !== 'dash' && !coffees.some(({ full, at }) => full && at.distanceTo(chest) < 75)) serve(chest);
    const table = guest();
    still = table ? still + dt : 0;
    if (table && still > MANNERS) {
      seat = table;
      still = 0;
      from.copy(f.feet);
      // Across the table from the hero.
      aimedAt.subVectors(table.at, hero.position).setY(0);
      if (aimedAt.lengthSq() < 0.01) aimedAt.set(0, 0, 1);
      aimedAt.setLength(2.6).add(table.at).setY(table.at.y);
      go('leap', DESCENT);
      return;
    }
    if (act === 'aim') { // the whistle: rings of sound, and then not a sound
      face(f, dt, 9);
      if (Math.random() < dt * 40) { const a = Math.random() * 6.28; combat.particles.emit(f.position.x + Math.cos(a) * 1.5, f.position.y + 1.4, f.position.z + Math.sin(a) * 1.5, Math.cos(a) * 9, 0, Math.sin(a) * 9, 0.4, 0.35, 0xfff0c0, 0); }
      if (clock < length) return;
      const speed = SWOOP * level.speed, far = velocity.subVectors(chest, f.position).length();
      velocity.setLength(speed);
      cool = 0; // here: whether the dive has struck already
      go('dash', Math.min(1.7, (far + 12) / speed));
    } else if (act === 'dash') {
      spot.copy(f.position).addScaledVector(velocity, dt);
      const wall = combat.blocked(spot, 1.2);
      if (!wall) f.position.copy(spot);
      if (!cool && f.position.distanceTo(chest) < 3.2) { cool = 1; strike(SWOOP_DAMAGE); }
      if (wall || clock >= length) { velocity.set(0, 0, 0); f.goal.copy(f.position).y += 9; go('fly'); cool = pause(1.6, 2.4); }
    } else {
      if (act === 'strike' && clock >= length) go('fly');
      face(f, dt);
      glide(f, dt, 15, 15, 30);
      if ((cool -= dt) <= 0 && act === 'fly') {
        if (!sees(f)) cool = 0.4;
        else if (++round % 3 === 0) go('aim', 0.9);
        else { fan(f, 5, 0.13, 0.07, 1.4); go('strike', 0.5); cool = pause(1.7, 2.5); }
      }
    }
    middleToFeet(f);
  }

  // --- Loki: wears the bodies of Thrym and Thjazi. Only what beats them tears the mask off. ---
  function wear(next: Villain) {
    if (boss.body) boss.body.object.visible = false;
    puff(boss.position, 0x35d07a, 40);
    form = next;
    boss.body = bodies[next];
    boss.radius = LOOKS[next].radius;
    burning = 0;
    wave.live = false;
    velocity.set(0, 0, 0);
  }
  function unmask(seconds: number) {
    wear('loki');
    put();
    boss.position.y += 1.5;
    if (combat.blocked(boss.position, 1.5)) around(chest, boss.position, 12, 22, 3);
    boss.goal.copy(boss.position);
    middleToFeet(boss);
    mask = seconds;
    boss.reload = 2.5;
    go('stun', 2);
  }
  function disguise(next: Villain) {
    const place = next === 'thrym' ? landing() : null;
    if (next === 'thrym' && !place) next = 'thjazi';
    wear(next);
    masked = MASK_TIME;
    cool = 1.5;
    if (place) { boss.feet.copy(place); middle(boss); stuck = 0; leapt = false; go('idle'); }
    else { around(chest, boss.position, 15, 28, 3); boss.goal.copy(boss.position); boss.reload = 1.5; calling = Infinity; kindle(chest); go('fly'); }
    puff(boss.position, 0x35d07a, 40);
  }
  function liar(f: Figure, dt: number) {
    if (form !== 'loki') {
      MINDS[form](f, dt);
      if (Math.random() < dt * 5) combat.particles.emit(f.position.x + rand(1.5), f.position.y + rand(2), f.position.z + rand(1.5), 0, 1, 0, 0.8, 0.35, 0x35d07a, 0); // a spark of the wrong colour
      if ((masked -= dt) <= 0 && act !== 'leap') unmask(WORN_OUT);
      return;
    }
    face(f, dt);
    if (act === 'stun') { if (clock >= length) go('fly'); }
    else {
      glide(f, dt, 11, 14, 28);
      if ((f.reload -= dt) <= 0 && sees(f)) { fan(f, 3, 0.16, 0.08); f.reload = pause(1.4, 2.2); }
      act = f.reload < 0.45 ? 'aim' : f.reload > 1.4 ? 'strike' : 'fly';
    }
    middleToFeet(f);
    if ((mask -= dt) <= 0) disguise(++volley % 2 ? 'thrym' : 'thjazi');
  }

  // --- Fenrir: blows only take his breath away. Then the hero ties him, flying through the rings of the ribbon. ---
  function tire() {
    go('stun', BREATH);
    velocity.set(0, 0, 0);
    say('O Fenrir parou para respirar!');
    loops.forEach((l, i) => {
      const a = boss.yaw + (i / LOOPS) * Math.PI * 2;
      Object.assign(l, { on: true, done: false });
      search: for (const y of [3.6, 6.5, 10, 15]) for (const r of [9, 7.5, 6]) {
        l.at.set(boss.feet.x + Math.sin(a) * r, boss.feet.y + y, boss.feet.z + Math.cos(a) * r);
        if (!combat.blocked(l.at, 1.6)) break search;
      }
      l.mesh.position.copy(l.at);
      l.mesh.rotation.y = a + Math.PI / 2;
    });
  }
  const loose = () => { for (const l of loops) l.on = l.done = false; };
  function wolf(f: Figure, dt: number) {
    const flat = Math.hypot(chest.x - f.feet.x, chest.z - f.feet.z), up = hero.position.y - f.feet.y;
    if (act === 'stun') {
      const l = loops.find((o) => o.on && !o.done);
      if (l && l.at.distanceTo(chest) < LOOP_REACH) { l.done = true; puff(l.at, 0xff9df0, 14); }
      if (loops.every((o) => o.done)) {
        loose();
        f.body!.bind(++bound);
        puff(f.position, 0xff9df0, 40);
        if (bound === TURNS) { f.health = 0; return; }
        say(bound === 1 ? 'Uma volta da fita! Ele ficou maior e mais bravo.' : 'Duas voltas! Falta pouco.');
        go('idle');
        cool = 1.5;
      } else if (clock >= length) {
        loose();
        f.health = Math.min((f.full * (TURNS - bound)) / TURNS, f.health + f.full * 0.15);
        say('Ele recuperou o fôlego.');
        go('idle');
        cool = 1;
      }
    } else if (act === 'leap') {
      arc(f);
      face(f, dt, 5);
      if (clock < length) return;
      puff(f.feet, 0x8a7a68, 14);
      if (f.position.distanceTo(chest) < 5.5) strike(BITE);
      go('strike', 0.4);
    } else if (act === 'aim') {
      face(f, dt, TURN);
      if (clock < length) return;
      fan(f, 5 + bound * 2, 0.13, 0.08, 2);
      go('strike', 0.3);
    } else if (act === 'strike') {
      if (clock >= length) { go('walk'); cool = pause(1.1, 2) - bound * 0.25; }
    } else {
      stride(f, dt, (WALK + 4 + bound * 2) * level.speed, 6.5, 3);
      if ((cool -= dt) > 0) return;
      if (flat < 8 && up < 5) { if (f.position.distanceTo(chest) < 8) strike(BITE); go('strike', 0.45); }
      else if ((flat > 34 || up > 12 || up < -4 || stuck > 0.6 || ++volley % 2) && landing()) { from.copy(f.feet); stuck = 0; go('leap', LEAP_TIME * 0.85); }
      else if (sees(f)) go('aim', 1);
      else cool = 0.4;
    }
  }

  // --- Mestre Tenaz: a hermit crab. Blows only crack the container he lives in; once it breaks he is bare until he reaches another one.
  // Containers can be destroyed before he gets there, which leaves him bare for longer. ---
  function berth(c: Crate, i: number) {
    for (let tries = 0; tries < 40; tries++) {
      const a = (i + Math.random()) * (Math.PI * 2 / CRATES), d = between(16, 28 + tries * 0.5), x = boss.feet.x + Math.cos(a) * d, z = boss.feet.z + Math.sin(a) * d;
      if (!contains(INNER, x, z) || Math.hypot(x - chest.x, z - chest.z) < 5) continue;
      const y = city.groundHeight(x, z, boss.feet.y + 1.2);
      if (y < (city.water?.(x, z) ?? -Infinity) || Math.abs(y - boss.feet.y) > 3 || combat.blocked(spot.set(x, y + 2, z), 2)) continue;
      Object.assign(c, { wait: 0, radius: 1.9, health: CRATE * level.health, paint: 1 + Math.floor(Math.random() * 3), back: 0 });
      c.feet.set(x, y, z);
      c.position.set(x, y + 1.5, z);
      c.yaw = Math.random() * 6.3;
      c.mesh.geometry = paints[c.paint - 1];
      puff(c.position, 0x9fd8ff, 12);
      return;
    }
    c.back = 1; // no room now: tries again later
  }
  function evict() {
    home = 0;
    velocity.set(0, 0, 0);
    combat.burst(boss.position, 1);
    hero.shake = Math.max(hero.shake, 0.4);
    say('A casa dele se partiu! Aquilo é uma cueca de bolinhas?');
    go('stun', DAZED);
  }
  function tenant(f: Figure, dt: number) {
    crates.forEach((c, i) => { if (c.wait > 0 && (c.back -= dt) <= 0) berth(c, i); });
    if (act === 'leap') {
      arc(f);
      if (home) face(f, dt, 5);
      if (clock < length) return;
      puff(f.feet, 0x8a7a68, 14);
      if (home && f.position.distanceTo(chest) < 5.5) strike(PINCH);
      go(home ? 'strike' : 'walk', 0.4);
      return;
    }
    if (!home) {
      if (act === 'stun') { settle(f, dt); if (clock >= length) go('walk'); return; }
      const away = (c: Crate) => Math.hypot(c.feet.x - f.feet.x, c.feet.z - f.feet.z);
      const next = crates.filter((c) => c.wait <= 0).sort((a, b) => away(a) - away(b))[0];
      if (!next) { // nowhere to go: runs around in circles
        stride(f, dt, SCUTTLE * level.speed, 0, 5, aimed.set(f.feet.x + Math.sin(f.yaw + 0.9) * 9, 0, f.feet.z + Math.cos(f.yaw + 0.9) * 9));
        return;
      }
      if (away(next) < 2.5) {
        home = next.paint;
        shell = SHELL * level.health;
        remove(next);
        next.back = ASHORE;
        puff(f.position, 0xc9a27a, 30);
        say('Ele achou outra casa!');
        go('idle');
        cool = 1.2;
        return;
      }
      stride(f, dt, SCUTTLE * level.speed, 0, 6, next.feet);
      if (stuck > 0.6) { from.copy(f.feet); aimed.copy(next.feet); stuck = 0; go('leap', LEAP_TIME); }
      return;
    }
    const flat = Math.hypot(chest.x - f.feet.x, chest.z - f.feet.z), up = hero.position.y - f.feet.y;
    if (act === 'dash') { // tucked in, the whole container slides at the hero
      settle(f, dt);
      spot.copy(f.feet);
      f.feet.addScaledVector(velocity, dt);
      city.collide(f.feet, 1.7, 4.6);
      const wall = !contains(INNER, f.feet.x, f.feet.z) || f.feet.distanceTo(spot) < velocity.length() * dt * 0.4;
      if (!contains(INNER, f.feet.x, f.feet.z)) f.feet.copy(spot);
      combat.particles.emit(f.feet.x + rand(1.5), f.feet.y + 0.3, f.feet.z + rand(1.5), rand(2), 2, rand(2), 0.6, 1, 0x8a7a68, 1);
      if (!cool && f.position.distanceTo(chest) < 4.4) { cool = 1; strike(PINCH); }
      if (!wall && clock < length) return;
      velocity.set(0, 0, 0);
      if (wall) { puff(f.position, 0xc9a27a, 14); go('stun', 1.6); } else go('strike', 0.4);
    } else if (act === 'aim') {
      settle(f, dt);
      face(f, dt, TURN * 1.5);
      if (clock < length) return;
      if (flat < 9 && up < 6) { if (f.position.distanceTo(chest) < 8) strike(PINCH); go('strike', 0.45); }
      else if (up < 6 && flat < 45 && ++volley % 2) {
        const speed = CHARGE * level.speed;
        velocity.set(chest.x - f.feet.x, 0, chest.z - f.feet.z).setLength(speed);
        cool = 0; // here: whether the charge has struck already
        go('dash', Math.min(1.8, (flat + 8) / speed));
      } else { fan(f, 5, 0.12, 0.09, 2); go('strike', 0.4); }
    } else if (act === 'strike' || act === 'stun') {
      settle(f, dt);
      if (clock >= length) { go('walk'); cool = pause(1.2, 2.1); }
    } else {
      stride(f, dt, WALK * level.speed, 7);
      if ((cool -= dt) > 0) return;
      if ((flat > 42 || up > 16 || up < -4 || stuck > 0.8) && landing()) { from.copy(f.feet); stuck = 0; go('leap', LEAP_TIME); }
      else if (flat < 9 || sees(f)) go('aim', flat < 9 ? 0.7 : 0.95);
      else cool = 0.4;
    }
  }

  // --- The Boto: every blow meets a pirouette. Only the wind of a hero who flies past at full speed takes his hat off, and without it he is a dolphin out of the water. ---
  function whisk(f: Figure) {
    bare = BARE * level.opening;
    twirl = 0;
    hat.position.copy(f.feet).y += 1.8 * LOOKS.boto.size;
    aimed.copy(hero.velocity).setLength(9).setY(9); // here: the way the hat flies
    velocity.set(0, 0, 0);
    puff(f.position, 0xffa9d0, 40);
    say('O chapéu voou! E ele virou… um boto?!');
    go('stun', BARE);
    lying.height = 2.6;
  }
  /** Down to the ground, street, roof or water, where he flaps about. */
  function flop(f: Figure, dt: number) {
    const ground = Math.max(city.groundHeight(f.feet.x, f.feet.z, f.feet.y + 1.2), city.water?.(f.feet.x, f.feet.z) ?? -Infinity), hop = Math.abs(Math.sin(clock * 5.5)) * 0.7;
    f.feet.y = Math.max(ground + (f.feet.y - ground < 1 ? hop : 0), f.feet.y - 20 * dt);
    if (Math.random() < dt * 14) combat.particles.emit(f.feet.x + rand(1.5), f.feet.y + 0.6, f.feet.z + rand(1.5), rand(3), 4 + rand(2), rand(3), 0.6, 0.35, 0x9fd8ff, 1);
    // The hat goes up, glides about and comes back to him at the end.
    if (bare < 1.4) hat.position.lerp(spot.copy(f.feet).setY(f.feet.y + 2.5), 1 - Math.exp(-5 * dt));
    else {
      aimed.multiplyScalar(Math.exp(-1.1 * dt)).y = Math.max(aimed.y - 7 * dt, hat.position.y > ground + 4 ? -1.6 : 0);
      spot.copy(hat.position).addScaledVector(aimed, dt).x += Math.sin(clock * 2.4) * 2 * dt;
      if (!combat.blocked(spot, 0.5)) hat.position.copy(spot);
    }
    if ((bare -= dt) > 0) return;
    bare = 0;
    lying.height = 2 * LOOKS.boto.size;
    grip = HOLD;
    middle(f);
    f.goal.copy(f.position).y += 8;
    puff(f.position, 0xffa9d0, 40);
    say('Ele recuperou o chapéu e a pose.');
    go('fly');
    beats = 0;
  }
  function dancer(f: Figure, dt: number) {
    if (bare) { flop(f, dt); f.position.copy(f.feet).y += bare ? LYING : LOOKS.boto.middle; return; }
    grip = Math.max(0, grip - dt);
    if (!grip && hero.velocity.length() > GUST && f.position.distanceTo(chest) < WHISK) { whisk(f); return; }
    const before = Math.floor(beats);
    beats += dt / (BEAT * level.pause);
    const now = Math.floor(beats), step = now % 4, bar = Math.floor(now / 4) % 3, hit = now > before;
    if (hit) for (let i = 0; i < 8; i++) { const a = i * 0.785; combat.particles.emit(f.feet.x + Math.cos(a), f.feet.y + 0.2, f.feet.z + Math.sin(a), Math.cos(a) * 5, 0.6, Math.sin(a) * 5, 0.45, 0.5, step ? 0xffffff : 0xff9cc8, 0); } // the beat, in foam under his feet
    if (act === 'dash') { // the pirouette, straight at where the hero was
      spot.copy(f.position).addScaledVector(velocity, dt);
      const wall = combat.blocked(spot, 1.6);
      if (!wall) f.position.copy(spot);
      f.yaw += dt * 16;
      combat.particles.emit(f.position.x + rand(1), f.feet.y + 0.5, f.position.z + rand(1), rand(2), rand(1), rand(2), 0.7, 0.9, 0xffe3ef, 0);
      if (!cool && f.position.distanceTo(chest) < 3.4) { cool = 1; strike(SPIN_DAMAGE); }
      if (wall || clock >= length) { velocity.set(0, 0, 0); f.goal.copy(f.position); f.yaw = wrap(f.yaw); go('fly'); }
    } else if (act === 'aim') {
      face(f, dt, 9);
      if (clock >= length) {
        const speed = SPIN * level.speed, far = velocity.subVectors(chest, f.position).length();
        velocity.setLength(speed);
        cool = 0; // here: whether he has struck already
        go('dash', Math.min(1.5, (far + 9) / speed));
      }
    } else {
      face(f, dt);
      glide(f, dt, 9, 11, 24);
      if (act === 'strike' && clock >= length) go('fly');
      if (Math.random() < dt * 20) combat.particles.emit(f.feet.x + rand(0.6), f.feet.y, f.feet.z + rand(0.6), rand(0.5), -0.5, rand(0.5), 1.1, 0.6, 0xffe3ef, 0);
      // Always on the beat: one, two, three and a rest; a pirouette; a fan and its echo.
      if (hit && now > 3 && sees(f)) {
        if (bar === 0 && step < 3) { fan(f, 1, 0, 0.055, 1.5); go('strike', 0.3); }
        else if (bar === 1 && step === 0) go('aim', BEAT * 2);
        else if (bar === 2 && step % 2 === 0) { fan(f, step ? 5 : 4, 0.13, 0.055, 1.5); go('strike', 0.4); }
      }
    }
    middleToFeet(f);
  }

  // --- The Boitatá: it hunts what moves. Whoever keeps still fades from its sight, and it puts its own fire out to look for him in the dark: only then do blows reach it. ---
  /** Where the body leaves the neck. */
  const nape = (f: Figure, out: THREE.Vector3) => { const { size } = LOOKS.boitata; return out.set(f.feet.x - Math.sin(f.yaw) * 0.3 * size, f.feet.y + 0.4 * size, f.feet.z - Math.cos(f.yaw) * 0.3 * size); };
  function trail(f: Figure) {
    const { size } = LOOKS.boitata;
    nape(f, links[0]);
    for (let i = 1; i < LINKS; i++) {
      const p = links[i], room = LINK * size * taper(i);
      p.sub(links[i - 1]);
      if (p.lengthSq() < 1e-6) p.set(0, -1, 0);
      p.setLength(room).add(links[i - 1]);
      p.y = Math.max(p.y, city.groundHeight(p.x, p.z, p.y + 1.5) + GIRTH * size * taper(i));
    }
  }
  /** It lights up again, all at once. */
  function kindled(f: Figure, burst: boolean) {
    dark = still = moved = 0;
    glare = GLARE;
    cool = 0.6;
    f.goal.copy(f.position).y += 6;
    puff(f.position, 0xff7a1c, 40);
    go('strike', 0.5);
    if (!burst) { say('Ele viu você!'); cool = 0; return; }
    for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; combat.particles.emit(f.position.x, f.position.y - 1, f.position.z, Math.cos(a) * FLARE * 1.6, rand(3), Math.sin(a) * FLARE * 1.6, 0.6, 1.6, i % 2 ? 0xff5a14 : 0xffc23a, 0); }
    if (f.position.distanceTo(chest) < FLARE) strike(FLARE_DAMAGE);
  }
  function serpent(f: Figure, dt: number) {
    const moving = hero.velocity.length() > STILL;
    still = moving ? 0 : still + dt;
    moved = moving ? moved + dt : 0;
    glare = Math.max(0, glare - dt);
    const lost = !glare && still > LOSE;
    if (dark) {
      face(f, dt, 1.6);
      glide(f, dt, 6, 6, 10);
      if (Math.random() < dt * 8) combat.particles.emit(f.position.x + rand(0.8), f.position.y + 1, f.position.z + rand(0.8), rand(0.4), 1.2, rand(0.4), 1.2, 0.6, 0x55504a, 0);
      dark = Math.max(0, dark - dt);
      if (dark < WARN) { // it breathes in: time to get away
        if (act !== 'aim') go('aim', WARN);
        for (let i = 0; i < 2; i++) { to.set(rand(1), rand(1), rand(1)).setLength(5); combat.particles.emit(f.position.x + to.x, f.position.y + to.y, f.position.z + to.z, -to.x * 2, -to.y * 2, -to.z * 2, 0.5, 0.4, 0xff8a2a, 0); }
        if (!dark) kindled(f, true);
      } else if (moved > STARTLE) kindled(f, false);
    } else if (act === 'dash') {
      spot.copy(f.position).addScaledVector(velocity, dt);
      const wall = combat.blocked(spot, 1.6);
      if (!wall) f.position.copy(spot);
      if (!cool && f.position.distanceTo(chest) < 3.4) { cool = 1; strike(SNAP_DAMAGE); }
      if (wall || clock >= length) { velocity.set(0, 0, 0); f.goal.copy(f.position); go('fly'); cool = pause(1.6, 2.6); }
    } else if (lost) {
      if (act !== 'fly') go('fly');
      if (still < LOSE + dt * 1.5) say('Ele parou. Está olhando para todos os lados.');
      face(f, dt, 2, spot.copy(chest).add(to.set(Math.sin(clock * 2.2) * 14, 0, Math.cos(clock * 1.7) * 14)));
      glide(f, dt, 11, 6, 11);
      if (still > LOSE + SEEK) { dark = DARK * level.opening; moved = 0; puff(f.position, 0x6a645c, 40); say('Ele apagou o próprio fogo para enxergar no escuro!'); go('stun', DARK); }
    } else if (act === 'aim') {
      face(f, dt, 9);
      if (clock >= length) {
        const speed = SNAP * level.speed, far = velocity.subVectors(chest, f.position).length();
        velocity.setLength(speed);
        cool = 0; // here: whether it has bitten already
        go('dash', Math.min(1.4, (far + 10) / speed));
      }
    } else {
      face(f, dt);
      glide(f, dt, 15, 10, 22);
      if (act === 'strike' && clock >= length) go('fly');
      if ((f.reload -= dt) <= 0 && sees(f)) { fan(f, 3, 0.12, 0.06, 1.6); go('strike', 0.4); f.reload = pause(1.8, 2.8); }
      if ((cool -= dt) <= 0 && act !== 'strike' && f.position.distanceTo(chest) < 45 && sees(f)) go('aim', 0.75);
    }
    middleToFeet(f);
    trail(f);
    if (dark) return;
    // Its body burns whoever touches it, and sheds sparks.
    const link = links[Math.floor(Math.random() * LINKS)];
    if (Math.random() < dt * 40) combat.particles.emit(link.x + rand(0.4), link.y + 0.6, link.z + rand(0.4), rand(0.6), 2.4, rand(0.6), 0.7, 0.45, Math.random() < 0.5 ? 0xff5a14 : 0xffb43a, 0);
    if ((scorch -= dt) <= 0 && links.some((p) => p.distanceTo(chest) < 1.5)) { scorch = 1; strike(TOUCH_DAMAGE); }
  }

  // --- Jörmungandr: she chases the hero with her mouth open, and her body comes after, around the buildings. Whoever waits by the end of her tail and dodges makes her bite it. ---
  const mouth = (f: Figure, out: THREE.Vector3) => { const { size } = LOOKS.jormungandr; return out.set(f.feet.x + Math.sin(f.yaw) * 1.4 * size, f.feet.y + 0.6 * size, f.feet.z + Math.cos(f.yaw) * 1.4 * size); };
  const collar = (feet: THREE.Vector3, yaw: number, out: THREE.Vector3) => { const { size } = LOOKS.jormungandr; return out.set(feet.x - Math.sin(yaw) * 0.27 * size, feet.y + 0.42 * size, feet.z - Math.cos(yaw) * 0.27 * size); };
  const floor = (x: number, z: number, y: number) => Math.max(city.groundHeight(x, z, y), city.water?.(x, z) ?? -Infinity);
  /** The body follows the head like beads on a string, and leans on the walls it meets. */
  function follow(f: Figure, dt: number) {
    const { size } = LOOKS.jormungandr, step = STEP * size;
    // It stretches as she lunges and gathers itself again after: the tail stays where the hero saw it.
    slack = act === 'dash' ? 1.4 : Math.max(1, slack - dt * 0.35);
    collar(f.feet, f.yaw, coils[0]);
    for (let i = 1; i < COILS; i++) {
      const p = coils[i], thick = THICK * size * slim(i);
      p.sub(coils[i - 1]);
      if (p.lengthSq() < 1e-6) p.set(0, -1, 0);
      p.setLength(THREE.MathUtils.clamp(p.length(), step, step * slack)).add(coils[i - 1]);
      p.y -= thick;
      city.collide(p, thick, thick * 2);
      p.y = Math.max(p.y, floor(p.x, p.z, p.y + 1.5)) + thick;
    }
  }
  const laid = coils.map(() => new THREE.Vector3());
  /** The body in a circle, from the collar round to the mouth. ground: how high it lies down, or null in the air. */
  function ring(feet: THREE.Vector3, yaw: number, k: number, ground: number | null) {
    const { size } = LOOKS.jormungandr, step = STEP * size, r = (COILS * step + (TAIL + 1.67) * size) / (Math.PI * 2), sin = Math.sin(yaw), cos = Math.cos(yaw);
    collar(feet, yaw, spot);
    laid.forEach((at, i) => {
      const a = (i * step) / r, across = r * (1 - Math.cos(a)) * bent, along = -r * Math.sin(a), thick = THICK * size * slim(i);
      at.set(spot.x + cos * across + sin * along, spot.y + Math.sin(a * 3 + clock * 2) * 0.5 * Math.sin(a / 2), spot.z - sin * across + cos * along);
      if (ground !== null && i) at.y = floor(at.x, at.z, ground + 3) + thick;
    });
    // It slopes down from whatever it lies on, instead of hanging straight.
    if (ground !== null) { for (let i = 1; i < COILS; i++) laid[i].y = Math.max(laid[i].y, laid[i - 1].y - step * 0.6); for (let i = COILS - 2; i > 0; i--) laid[i].y = Math.max(laid[i].y, laid[i + 1].y - step * 0.6); }
    coils.forEach((p, i) => { if (i) p.lerp(laid[i], k); else p.copy(laid[i]); });
  }
  /** Which way she lies down: where there is level ground before her for her family, as near as possible to where she looks. */
  function clearing(feet: THREE.Vector3, ground: number, yaw: number) {
    for (let i = 0; i < 16; i++) {
      const way = yaw + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 8);
      if ([6, 8.2, 11].every((d) => { const x = feet.x + Math.sin(way) * d, z = feet.z + Math.cos(way) * d; return Math.abs(floor(x, z, ground + 3) - ground) < 1 && !combat.blocked(spot.set(x, ground + 2.5, z), 1); })) return way;
    }
    return yaw;
  }
  /** Where the light at the end of the tail is. */
  const tip = () => tail.subVectors(coils[COILS - 1], coils[COILS - 2]).setLength(TAIL * LOOKS.jormungandr.size).add(coils[COILS - 1]).setY(coils[COILS - 1].y + 0.3 * LOOKS.jormungandr.size);
  function colossus(f: Figure, dt: number) {
    const { size } = LOOKS.jormungandr;
    moved = hero.velocity.length() > 6 ? 2.5 : Math.max(0, moved - dt);
    if (act === 'stun') { // she holds her own tail, and the circle closes
      if (clock < 1.5 && !combat.blocked(spot.copy(f.position).setY(f.position.y + 5 * dt), 2)) f.position.copy(spot);
      middleToFeet(f);
      ring(f.feet, f.yaw, 1 - Math.exp(-6 * dt), null);
      tip();
      if (clock < length) return;
      say(bites === 1 ? 'Ela soltou! E o mar subiu mais um pouco!' : 'Quase! O círculo ficou fechado por mais tempo desta vez!');
      quake(spot.set(f.feet.x, floor(f.feet.x, f.feet.z, f.feet.y), f.feet.z));
      f.goal.copy(f.position).y += 8;
      go('fly');
      cool = pause(4, 6); // she has learnt something: the next one is harder
      return;
    }
    if (act === 'dash') {
      spot.copy(f.position).addScaledVector(velocity, dt);
      const wall = combat.blocked(spot, 1.6);
      if (!wall) f.position.copy(spot);
      middleToFeet(f);
      follow(f, dt);
      mouth(f, spot);
      if (moved && tip().distanceTo(spot) < CATCH - bites) {
        velocity.set(0, 0, 0);
        bites++;
        f.health = f.full * (1 - bites / BITES);
        f.flash = 1;
        // The circle opens to the side where most of the body already is.
        bent = coils.reduce((sum, p) => sum + (p.x - f.feet.x) * Math.cos(f.yaw) - (p.z - f.feet.z) * Math.sin(f.yaw), 0) < 0 ? -1 : 1;
        puff(spot, 0x62ffe6, 40);
        go('stun', CLENCH + bites);
        if (f.health > 1) say('Ela mordeu a própria cauda! O mar parou de subir!'); else f.health = 0;
        return;
      }
      if (!cool && spot.distanceTo(chest) < 3.6) { cool = 1; strike(LUNGE_DAMAGE); }
      if (wall || clock >= length) { velocity.multiplyScalar(0.3); f.goal.copy(f.position); go('fly'); cool = pause(1.5, 2.4) - bites * 0.3; }
      return;
    }
    if (act === 'aim') {
      face(f, dt, 5);
      if (clock >= length) {
        // It is her mouth that goes for the hero, and it is lower than her neck.
        velocity.copy(chest).sub(f.position).y += LOOKS.jormungandr.middle - 0.6 * size;
        const speed = (LUNGE + bites * 4) * level.speed, far = velocity.length();
        velocity.setLength(speed);
        cool = 0; // here: whether it has struck already
        go('dash', Math.min(1.7, (far + 8) / speed));
      }
    } else {
      face(f, dt, 3);
      glide(f, dt, 17 + bites * 2, 18, 32);
      if (act === 'strike' && clock >= length) go('fly');
      if ((f.reload -= dt) <= 0 && sees(f)) { fan(f, 3 + bites, 0.13, 0.06, 2); go('strike', 0.5); f.reload = pause(2.2, 3.4); }
      if ((cool -= dt) <= 0 && act !== 'strike' && f.position.distanceTo(chest) < 60 && sees(f)) go('aim', 0.95);
    }
    middleToFeet(f);
    follow(f, dt);
    tip();
    if (Math.random() < dt * 20) combat.particles.emit(tail.x + rand(0.5), tail.y + rand(0.5), tail.z + rand(0.5), rand(0.8), 0.6, rand(0.8), 0.9, 0.5, 0x62ffe6, 0);
  }

  // --- Nidhogg: a neck that comes out of a burrow, bites and digs his way to another. He bites where the hero is, and whoever is no longer there leaves him with his teeth in the ground. ---
  const den = new THREE.Vector3(), maw = new THREE.Vector3();
  /** The body goes where the front teeth are. */
  function hang(f: Figure) {
    const { size } = LOOKS.nidhogg, ahead = THREE.MathUtils.lerp(MAW_UP[0], MAW_DOWN[0], bow) * size;
    f.feet.set(maw.x - Math.sin(f.yaw) * ahead, maw.y - THREE.MathUtils.lerp(MAW_UP[1], MAW_DOWN[1], bow) * size, maw.z - Math.cos(f.yaw) * ahead);
    f.position.set(maw.x - Math.sin(f.yaw) * 0.35 * size, maw.y + THREE.MathUtils.lerp(-0.2, 0.62, bow) * size, maw.z - Math.cos(f.yaw) * 0.35 * size);
  }
  /** Room for the head, whose teeth are there: its middle is as far from the walls as the others keep. */
  const tight = (f: Figure, at: THREE.Vector3, room: number) => city.collide(side.set(at.x - Math.sin(f.yaw) * LOOKS.nidhogg.size * 0.35, Math.max(at.y - 0.4, 0.2), at.z - Math.cos(f.yaw) * LOOKS.nidhogg.size * 0.35), room, 2.4) !== null;
  /** Straight up from the burrow. */
  const rise = (out: THREE.Vector3) => out.copy(den).setY(den.y + 1.9 * LOOKS.nidhogg.size);
  function dig(f: Figure) {
    // Here `aimed` is the next burrow: one from which he sees the hero, if there is any, and not behind a house.
    let place = landing();
    for (let i = 0; i < 12 && place; i++, place = landing()) {
      const d = to.subVectors(chest, spot.copy(place).setY(place.y + 1.9 * LOOKS.nidhogg.size)).length();
      if (!city.raycast(spot, to.divideScalar(d), d - 0.5)) break;
    }
    if (!place) return false;
    velocity.set(0, 0, 0);
    puff(spot.copy(den).setY(den.y + 1), 0x6a4a30, 24);
    f.radius = 0;
    stuck = tries = 0;
    go('leap', DIG);
    return true;
  }
  function gnawer(f: Figure, dt: number) {
    const low = act === 'dash' || act === 'stun';
    bow += ((low ? 1 : 0) - bow) * (1 - Math.exp(-(low ? 13 : 7) * dt));
    if (act === 'leap') { // down one hole, and up another
      const before = clock - dt, half = length * 0.35, out = length - 0.35;
      depth = clock < half ? clock / half : 1 - THREE.MathUtils.clamp((clock - out) / 0.35, 0, 1);
      if (before < half && clock >= half) {
        den.copy(aimed);
        bow = 0;
        f.yaw = Math.atan2(chest.x - den.x, chest.z - den.z);
        rise(maw);
      }
      if (clock >= half && clock < out) for (let i = 0; i < 2; i++) combat.particles.emit(den.x + rand(1.4), den.y + 0.2, den.z + rand(1.4), rand(2), 3 + rand(2), rand(2), 0.6, 0.9, 0x6a4a30, 1); // the ground trembles where he comes out
      if (before < out && clock >= out) { quake(den); velocity.set(0, 0, 0); }
      if (clock >= length) { depth = 0; f.radius = LOOKS.nidhogg.radius; go('fly'); cool = pause(0.9, 1.6); }
      hang(f);
      return;
    }
    const flat = Math.hypot(chest.x - den.x, chest.z - den.z), up = hero.position.y - den.y;
    if (act === 'stun') { // he pulls and pulls
      if (Math.random() < dt * 16) combat.particles.emit(maw.x + rand(0.8), maw.y + 0.3, maw.z + rand(0.8), rand(3), 4, rand(3), 0.6, 0.6, 0x6a4a30, 1);
      hang(f);
      if (clock < length) return;
      puff(maw, 0x6a4a30, 30);
      say('Ploc! Ele soltou os dentes.');
      if (!dig(f)) go('strike', 0.6);
      return;
    }
    if (act === 'dash') {
      velocity.y -= clock > length * 0.55 ? 95 * dt : 0; // the neck is long, and it falls
      spot.copy(maw).addScaledVector(velocity, dt);
      const ground = floor(spot.x, spot.z, Math.max(spot.y, maw.y) + 0.6), wall = tight(f, spot, 1.1);
      if (!wall) maw.copy(spot);
      if (!wall && maw.distanceTo(chest) < 2.5) { // got him: nothing left to bite the ground with
        strike(GNAW_DAMAGE);
        puff(maw, 0xf2dfb0, 10);
        velocity.set(0, 0, 0);
        go('strike', 0.5);
        cool = pause(1.6, 2.4);
      } else if (!wall && maw.y <= ground + 0.3) {
        maw.y = ground;
        velocity.set(0, 0, 0);
        hero.shake = Math.max(hero.shake, 0.35);
        puff(maw, 0x6a4a30, 24);
        say('Crec! Os dentes dele ficaram presos no chão!');
        go('stun', STUCK);
      } else if (wall && dig(f)) { // a wall in the way from here: he tries another place
        puff(maw, 0xf2dfb0, 10);
      } else if (wall || clock >= length * 1.8) { velocity.set(0, 0, 0); go('strike', 0.4); cool = pause(1.2, 2); }
      hang(f);
      return;
    }
    face(f, dt, act === 'aim' ? 7 : 4);
    if (act === 'aim') {
      if (clock < 0.3) { spot.copy(maw).addScaledVector(to.set(-Math.sin(f.yaw), 0.6, -Math.cos(f.yaw)), 7 * dt); if (!tight(f, spot, 1.3)) maw.copy(spot); } // takes aim, and a run-up
      if (clock >= length) {
        // Where the hero will be if he goes on as he does.
        const speed = GNAW * level.speed;
        velocity.copy(chest).addScaledVector(hero.velocity, (maw.distanceTo(chest) / speed) * 0.7 * level.lead).sub(maw);
        const far = velocity.length();
        velocity.setLength(speed);
        tries++;
        go('dash', Math.min(1.1, (far + 3) / speed));
      }
    } else {
      if (act === 'strike') { if (clock >= length) go('fly'); }
      // Sways over the burrow, leaning towards the hero and as high as he is, up to a point.
      const lean = Math.min(5, flat * 0.3);
      rise(spot).y = den.y + THREE.MathUtils.clamp(up + 4, 5.4, 15) + Math.sin(clock * 1.7) * 0.5;
      spot.x += Math.sin(f.yaw) * lean + Math.cos(f.yaw) * Math.sin(clock * 1.1) * 1.6;
      spot.z += Math.cos(f.yaw) * lean - Math.sin(f.yaw) * Math.sin(clock * 1.1) * 1.6;
      to.subVectors(spot, maw);
      spot.copy(maw).addScaledVector(to, 1 - Math.exp(-3 * dt));
      if (!tight(f, spot, 1.3)) maw.copy(spot);
      else if (!tight(f, spot.copy(maw).lerp(rise(aimed), 1 - Math.exp(-3 * dt)), 1.3)) maw.copy(spot);
      const seen = sees(f), near = maw.distanceTo(chest) < BITE_REACH && seen;
      stuck = near ? 0 : stuck + dt; // here: how long he has been out of reach
      cool -= dt;
      if (act === 'fly' && near && cool <= 0 && tries < 3) { go('aim', f.health < f.full / 2 ? 0.65 : 0.85); }
      else if (act === 'fly' && (stuck > 2.6 || flat > 45 || tries >= 3) && dig(f)) { hang(f); return; }
      else if ((f.reload -= dt) <= 0 && seen && act === 'fly') { fan(f, 3, 0.12, 0.06, 1.6); go('strike', 0.4); f.reload = pause(2, 3.2); } // splinters
    }
    hang(f);
  }

  /** A clear place on the ground, street or roof, next to the hero. */
  function landing() {
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * Math.PI * 2, d = between(7, 13 + i * 0.4), x = chest.x + Math.cos(a) * d, z = chest.z + Math.sin(a) * d;
      if (!contains(INNER, x, z)) continue;
      const y = Math.max(city.groundHeight(x, z, hero.position.y + 1), city.water?.(x, z) ?? -Infinity);
      if (y >= 0 && !combat.blocked(spot.set(x, y + 2.4, z), 2.2)) return aimed.set(x, y, z);
    }
    return null;
  }
  /** The leap from `from` to `aimed`: steep at both ends, so that the arc clears the walls beside it. */
  function arc(f: Figure) {
    const t = Math.min(1, clock / length);
    f.feet.lerpVectors(from, aimed, t);
    f.feet.y += (12 + Math.abs(aimed.y - from.y) * 0.4 + from.distanceTo(aimed) * 0.12) * (1 - (2 * t - 1) ** 4);
  }
  /** Keeps the feet on the ground, or lets them fall to it. */
  function settle(f: Figure, dt: number) {
    // Villains stride over water instead of wading out of sight.
    const y = Math.max(city.groundHeight(f.feet.x, f.feet.z, f.feet.y + 1.2), city.water?.(f.feet.x, f.feet.z) ?? -Infinity);
    f.feet.y = Math.max(y, f.feet.y - 18 * dt);
  }
  /** Walks towards the hero, or another place, up to `near` metres. */
  function stride(f: Figure, dt: number, walk: number, near: number, turn = TURN, goal = chest) {
    face(f, dt, turn, goal);
    settle(f, dt);
    const walking = Math.hypot(goal.x - f.feet.x, goal.z - f.feet.z) > near;
    pace = walk;
    if (walking) {
      spot.copy(f.feet);
      f.feet.x += Math.sin(f.yaw) * walk * dt;
      f.feet.z += Math.cos(f.yaw) * walk * dt;
      city.collide(f.feet, 1.7, 4.6);
      if (!contains(INNER, f.feet.x, f.feet.z)) f.feet.copy(spot);
      stuck = f.feet.distanceTo(spot) < walk * dt * 0.4 ? stuck + dt : 0;
    }
    act = walking ? 'walk' : 'idle';
  }
  function brute(f: Figure, dt: number) {
    const noel = who === 'noel', angry = noel && f.health < f.full / 2;
    const flat = Math.hypot(chest.x - f.feet.x, chest.z - f.feet.z), up = hero.position.y - f.feet.y;
    if (act === 'leap') {
      arc(f);
      face(f, dt, 5);
      if (clock < length) return;
      if (noel) { puff(f.feet, 0xf4f8ff); go('strike', 0.35); }
      else { quake(f.feet); go('stun', form === 'thrym' ? THAW : 1.3); }
    } else if (act === 'aim') {
      face(f, dt, TURN);
      if (clock < length) return;
      if (noel) { leapt = false; toss(f, angry ? 3 : 1 + (++volley % 2)); }
      else if (flat < STOMP + 4 && up < 9) quake(spot.copy(f.feet).addScaledVector(side.set(Math.sin(f.yaw), 0, Math.cos(f.yaw)), 3));
      else fan(f, 3, 0.13, 0.12, 3.2); // scrap for whoever keeps away
      go('strike', 0.5);
    } else if (act === 'strike' || act === 'stun') {
      if (clock >= length) { if (act === 'strike' && wave.live) go('stun', form === 'thrym' ? THAW : 1.5); else { go('walk'); cool = angry ? pause(0.6, 1.1) : pause(1.4, 2.4); } }
    } else {
      stride(f, dt, WALK * level.speed, 8);
      if ((cool -= dt) > 0) return;
      if ((flat > 42 || (up > 14 && !leapt) || up < -4 || stuck > 0.8) && landing()) { from.copy(f.feet); stuck = 0; leapt = noel; go('leap', LEAP_TIME); }
      else if (flat < STOMP || sees(f)) go('aim', angry ? 0.65 : 0.95);
      else cool = 0.5;
    }
  }

  /** What most who walk do between their own tricks: come closer, leap to a hero far away, take aim and hit. `hit` ends the aim; `trick` may do something else instead of aiming. */
  function brawl(f: Figure, dt: number, hit: (flat: number, up: number) => void, { walk = WALK, near = 12, turn = TURN, wind = 0.95, rest = [1.3, 2.1], trick = (_flat: number, _up: number) => false }: { walk?: number; near?: number; turn?: number; wind?: number; rest?: [number, number]; trick?: (flat: number, up: number) => boolean } = {}) {
    const flat = Math.hypot(chest.x - f.feet.x, chest.z - f.feet.z), up = hero.position.y - f.feet.y;
    if (act === 'leap') {
      arc(f);
      face(f, dt, 5);
      if (clock >= length) { quake(f.feet); go('strike', 0.5); cool = pause(...rest); }
    } else if (act === 'aim') {
      face(f, dt, turn);
      if (clock < length) return;
      hit(flat, up);
      if (act === 'aim') go('strike', 0.5);
    } else if (act === 'strike') {
      settle(f, dt);
      if (clock >= length) { go('walk'); cool = pause(...rest); }
    } else {
      stride(f, dt, walk * level.speed, sees(f) ? near : 5, turn);
      if ((cool -= dt) > 0) return;
      if ((flat > 44 || up > 18 || up < -4 || stuck > 0.8) && landing()) { from.copy(f.feet); stuck = 0; go('leap', LEAP_TIME); }
      else if (!sees(f)) cool = 0.5;
      else if (!trick(flat, up)) go('aim', wind);
    }
  }
  /** Out of the way of a blow: `sidle` counts the seconds of it, `veer` is the side. */
  function sidestep(f: Figure, dt: number) {
    if ((sidle -= dt) <= 0) return;
    f.feet.x += Math.cos(f.yaw) * veer * SIDLING * dt;
    f.feet.z -= Math.sin(f.yaw) * veer * SIDLING * dt;
    city.collide(f.feet, 1.7, 4.6);
  }
  /** A place in the space of the model (2 m), out in the world. */
  const onBody = (f: Figure, [x, y, z]: readonly number[], out: THREE.Vector3) => {
    const s = LOOKS[form].size * bulk(), a = Math.sin(f.yaw), b = Math.cos(f.yaw);
    return out.set(f.feet.x + (x * b + z * a) * s, f.feet.y + y * s, f.feet.z + (z * b - x * a) * s);
  };

  // --- The Lobisomem: fast, fierce and terribly worried about his paperwork. ---
  function clerk(f: Figure, dt: number) {
    if (act === 'stun') {
      settle(f, dt);
      if (Math.random() < dt * 10) combat.particles.emit(f.feet.x + rand(3), f.feet.y + 0.3, f.feet.z + rand(3), rand(1), 1.5, rand(1), 1.2, 0.45, 0xfffaf0, 1);
      if (clock < length) return;
      Object.assign(bag, { wait: 0, health: LOCK * level.health });
      say('Clac! “Janeiro, fevereiro, março… Pronto. Onde estávamos? Ah, sim. AUUUU!”');
      go('strike', 0.6);
      cool = pause(1, 1.6);
    } else {
      bag.health = Math.min(LOCK * level.health, bag.health + MEND * dt);
      sidestep(f, dt);
      if (act === 'dash') {
        settle(f, dt);
        f.feet.addScaledVector(velocity, dt);
        city.collide(f.feet, 1.7, 4.6);
        middle(f);
        if (!cool && Math.hypot(chest.x - f.feet.x, chest.z - f.feet.z) < 3.4 && Math.abs(chest.y - f.position.y) < 4.5) { cool = 1; strike(SWIPE); }
        if (clock >= length) { velocity.set(0, 0, 0); go('strike', 0.4); cool = pause(1, 1.7); }
      } else brawl(f, dt, (flat, up) => {
        if (flat < 24 && up < 7) { // on all fours, more or less
          velocity.set(Math.sin(f.yaw), 0, Math.cos(f.yaw)).multiplyScalar(POUNCE * level.speed);
          cool = 0; // here: whether he has struck already
          go('dash', Math.min(1.1, (flat + 6) / (POUNCE * level.speed)));
        } else fan(f, 3, 0.12, 0.07, 2.2); // a howl
      }, { walk: WALK * 1.45, near: 9, turn: TURN * 1.4, wind: 0.8, rest: [0.9, 1.6] });
    }
    onBody(f, CASE, bag.position);
  }

  // --- The Mula sem Cabeça: a fire that runs around looking for company. ---
  /** Whether the hero is on her back: she carries him along, so all he has to do is stay. */
  const astride = (f: Figure) => {
    onBody(f, BACK, back);
    const dx = hero.position.x - back.x, dz = hero.position.z - back.z, a = Math.sin(f.yaw), b = Math.cos(f.yaw), up = hero.position.y - back.y;
    return Math.abs(dx * a + dz * b) < 3.2 && Math.abs(dx * b - dz * a) < 1.9 && up > -1 && up < 2.8;
  };
  function mare(f: Figure, dt: number) {
    const on = act !== 'leap' && astride(f);
    const x = f.feet.x, y = f.feet.y, z = f.feet.z;
    if (act === 'stun') {
      settle(f, dt);
      if (clock >= length) {
        ridden = 0;
        combat.burst(onBody(f, [0, 1.8, 0.95], spot), 0.9);
        say('Alguma coisa estalou, ela se assustou, e a fogueira subiu de novo!');
        go('strike', 0.5);
        cool = pause(0.9, 1.5);
      }
    } else if (on) { // panic: who is that up there?
      if (!ridden) say(['Epa! Ela disparou! Mas não derrubou ninguém…', 'Ela sentiu alguém segurando as rédeas. O fogo tremeu.'][round++ % 2]);
      if (act !== 'dash' || length < 90) go('dash', 99);
      if (!contains(INNER, f.feet.x, f.feet.z)) face(f, dt, 3, origin);
      else f.yaw += (Math.sin(clock * 2.1) * 0.9 + (stuck > 0 ? 3 : 0)) * dt;
      settle(f, dt);
      f.feet.x += Math.sin(f.yaw) * 9 * dt;
      f.feet.z += Math.cos(f.yaw) * 9 * dt;
      city.collide(f.feet, 1.7, 4.6);
      stuck = Math.hypot(f.feet.x - x, f.feet.z - z) < 4 * dt ? 0.4 : Math.max(0, stuck - dt);
      if ((ridden += dt) >= RIDE) {
        stuck = 0;
        puff(onBody(f, [0, 1.8, 0.95], spot), 0xcfcfd6, 40);
        say(['Ela parou. A fogueira virou uma chaminha, e o freio de ferro ficou à mostra!', 'Ela suspirou, e saiu fumaça. O freio está logo ali!'][frights++ % 2]);
        go('stun', CALM);
      }
    } else {
      ridden = Math.max(0, ridden - FORGETS * dt);
      if (act === 'dash') {
        if (length > 90) { velocity.set(Math.sin(f.yaw), 0, Math.cos(f.yaw)).multiplyScalar(9); length = clock + 0.4; } // he jumped off
        settle(f, dt);
        f.feet.addScaledVector(velocity, dt);
        city.collide(f.feet, 1.7, 4.6);
        middle(f);
        if (!cool && Math.hypot(chest.x - f.feet.x, chest.z - f.feet.z) < 3 && Math.abs(chest.y - f.position.y) < 2.6) { cool = 1; strike(HOOVES); }
        if (clock >= length) { velocity.set(0, 0, 0); go('strike', 0.4); cool = pause(1.2, 2); }
      } else brawl(f, dt, (flat, up) => {
        if (flat < 30 && up < 7) {
          velocity.set(Math.sin(f.yaw), 0, Math.cos(f.yaw)).multiplyScalar(BOLT * level.speed);
          cool = 0; // here: whether she has trampled already
          go('dash', Math.min(1.5, (flat + 8) / (BOLT * level.speed)));
        } else fan(f, 5, 0.12, 0.05, 2);
      }, { walk: WALK * 1.4, near: 8, turn: TURN * 1.2, rest: [1.4, 2.2] });
    }
    if (Math.random() < dt * (act === 'stun' ? 4 : 30)) { onBody(f, [rand(0.1), 1.95, 0.85], spot); combat.particles.emit(spot.x, spot.y, spot.z, rand(1), 3 + Math.random() * 3, rand(1), 0.7, act === 'stun' ? 0.4 : 0.9, act === 'stun' ? 0xb8b8c0 : 0xff8a2a, act === 'stun' ? 0.6 : 2.5); }
    if (act === 'dash' && Math.random() < dt * 30) combat.particles.emit(f.feet.x + rand(1), f.feet.y + 0.2, f.feet.z + rand(1), rand(2), 2, rand(2), 0.8, 0.8, 0xff6a1a, 2.5);
    if (on) { hero.position.x += f.feet.x - x; hero.position.y += f.feet.y - y; hero.position.z += f.feet.z - z; }
  }

  // --- The Iara: everybody stops to look at her, and she is tired of it. ---
  function siren(f: Figure, dt: number) {
    if (act === 'stun') {
      settle(f, dt);
      face(f, dt, 2);
      if (clock < length) return;
      say('“Ah, você também veio olhar.” E a onda subiu de novo.');
      round = Math.random() < 0.6 ? 0 : 1;
      quake(f.feet);
      go('strike', 0.5);
      cool = pause(1, 1.6);
    } else if (act === 'dash') { // the song
      settle(f, dt);
      face(f, dt, 3);
      to.subVectors(chest, f.position).setY(0).normalize();
      const { x, z } = to, away = combat.view.x * -x + combat.view.z * -z < LOOKING * Math.hypot(combat.view.x, combat.view.z);
      if (Math.random() < dt * 16) { const a = rand(0.5), c = Math.cos(a) * 9, s = Math.sin(a) * 9; combat.particles.emit(f.position.x + x, f.position.y + 1.4, f.position.z + z, x * c - z * s, 1 + rand(1.5), z * c + x * s, 2, 0.45, Math.random() < 0.5 ? 0x7dffd0 : 0xff9ad0, 2.5); }
      if (away) {
        if ((ignored += dt) >= SHY) {
          say(['“Ei. Você nem olhou?” Ela saiu da onda para ver quem era!', '“Todo mundo olha. Por que você não olha?” Ela veio até aqui na ponta da nadadeira!'][frights++ % 2]);
          if (landing()) { from.copy(f.feet); go('leap', 0.8); curious = true; } else go('stun', CURIOUS);
          return;
        }
      } else {
        ignored = Math.max(0, ignored - dt * 0.5);
        if ((verse -= dt) <= 0 && sees(f)) { verse = VERSE; strike(CHARM); }
      }
      if (clock >= length) { go('walk'); cool = pause(0.7, 1.2); }
    } else if (act === 'leap' && curious) {
      arc(f);
      face(f, dt, 5);
      if (clock < length) return;
      curious = false;
      puff(f.feet, 0x9fe4ff, 26);
      go('stun', CURIOUS);
    } else {
      brawl(f, dt, (flat, up) => { if (flat < 13 && up < 4) quake(f.feet); else fan(f, 5, 0.11, 0.045, 1.8); }, { walk: WALK * 1.2, near: 13, rest: [1.1, 1.8], trick: (flat) => {
        if (flat > 45 || round++ % 2) return false;
        ignored = 0;
        verse = 1.1; // time to notice
        say(['A Iara começou a cantar. Que voz bonita… bonita demais…', 'Ela cantou de novo, e até os carros pararam para ver.'][Math.random() < 0.5 ? 0 : 1]);
        go('dash', SONG);
        return true;
      } });
    }
  }

  // --- The Curupira: hide-and-seek, with a trail that only an expert reads. ---
  /** Plants the bushes and walks into one of them, leaving footprints. False when there is no room. */
  function scurry(f: Figure, near: number) {
    const cx = f.feet.x + (chest.x - f.feet.x) * near, cz = f.feet.z + (chest.z - f.feet.z) * near, spin = Math.random() * 6.3, found: Figure[] = [];
    bushes.forEach((b, i) => {
      for (let tries = 0; tries < 30; tries++) {
        const a = spin + (i + between(-0.25, 0.25)) * (Math.PI * 2 / BUSHES), d = between(8, 13 + tries * 0.3), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
        if (!contains(INNER, x, z)) continue;
        const y = city.groundHeight(x, z, f.feet.y + 1.2);
        if (y < (city.water?.(x, z) ?? -Infinity) || Math.abs(y - f.feet.y) > 2.5 || combat.blocked(spot.set(x, y + 2, z), 1.6)) continue;
        b.feet.set(x, y, z);
        b.position.set(x, y + BUSH * 0.45, z);
        Object.assign(b, { health: TWIGS * level.health, radius: BUSH * 0.55, yaw: Math.random() * 6.3, flash: 0 });
        found.push(b);
        return;
      }
    });
    if (found.length < 3) return false;
    // From the bush he is in to another one, over open ground.
    for (let tries = 0; tries < 12; tries++) {
      const here = found[Math.floor(Math.random() * found.length)], there = found[Math.floor(Math.random() * found.length)], far = here.feet.distanceTo(there.feet);
      if (here === there || far < 9 || far > 30) continue;
      to.subVectors(there.feet, here.feet).setY(0).normalize();
      if (city.raycast(spot.copy(here.feet).setY(here.feet.y + 1), to, far)) continue;
      toes = Math.atan2(to.x, to.z);
      steps.length = 0;
      const gap = Math.max(2, (far - 4) / PRINTS);
      for (let d = 2.4, n = 0; d < far - 1.8 && n < PRINTS; d += gap, n++) {
        const x = here.feet.x + to.x * d + to.z * (n % 2 ? 0.55 : -0.55), z = here.feet.z + to.z * d - to.x * (n % 2 ? 0.55 : -0.55);
        steps.push(new THREE.Vector3(x, city.groundHeight(x, z, here.feet.y + 1.2) + 0.03, z));
      }
      for (const b of found) b.wait = 0;
      puff(f.position, 0x6fbf4a, 40);
      remove(f);
      lair = bushes.findIndex((b) => b === here);
      f.feet.copy(here.feet);
      say(['Fiuuu! Ele sumiu no meio das moitas! Ficaram só as pegadas.', '“Um, dois, três, escondi!” Olha as pegadas dele ali no chão.'][tries % 2]);
      hint = 6;
      go('dash', LURKING);
      return true;
    }
    return false;
  }
  function guardian(f: Figure, dt: number) {
    if (lair >= 0) {
      if (Math.random() < dt * 5) { const b = bushes[Math.floor(Math.random() * BUSHES)]; if (b.wait <= 0) { b.flash = Math.max(b.flash, 0.5); puff(b.position, 0x6fbf4a, 1); } } // they all rustle
      if (clock >= length) { say('“Cansei de esperar!” Ele pulou da moita, rindo.'); pounce(); }
    } else if (act === 'stun') {
      settle(f, dt);
      if (clock < length) return;
      say('Ele se soltou dos galhos. “Foi sorte! De novo, de novo!”');
      go('strike', 0.5);
      cool = pause(0.8, 1.4);
      round = 2; // straight back into hiding: he wants to win the next one
    } else {
      sidestep(f, dt);
      brawl(f, dt, (flat, up) => { if (flat < 12 && up < 4) quake(f.feet); else fan(f, 3, 0.1, 0.065, 1.5); }, { walk: WALK * 1.6, near: 10, turn: TURN * 1.5, wind: 0.75, rest: [0.9, 1.5], trick: (flat) => { if (flat > 40 || ++round < 3) return false; if (!scurry(f, 0.5) && !scurry(f, 0) && !scurry(f, 1)) return false; round = 0; return true; } });
    }
  }

  // --- Skrymir: the doorman of the games, sound asleep on his feet. ---
  function sleeper(f: Figure, dt: number) {
    if (act === 'stun') {
      settle(f, dt);
      if (clock < length) return;
      say('“Uaaah… que silêncio bom…” E ele virou para o outro lado.');
      go('strike', 0.6);
      cool = pause(0.6, 1.2);
      asleep = DEEP;
      return;
    }
    asleep -= dt;
    if (hero.landed > THUD && act !== 'leap' && Math.hypot(hero.position.x - f.feet.x, hero.position.z - f.feet.z) < TREMOR && Math.abs(hero.position.y - f.feet.y) < 9) { // his head is a good place to land on, too
      if (asleep > 0) { say('A cama mexeu… ele resmungou, coçou o nariz… e voltou para o sono pesado. Quase!'); hint = 5; return; }
      say(['“Hein? Quem? Onde? A CAMA MEXEU!” Ele caiu sentado, de olho arregalado!', '“Terremoto?! Já é segunda-feira?!” Ele acordou de vez!'][frights++ % 2]);
      hint = 5;
      puff(f.feet, 0xc9b89a, 30);
      go('stun', AWAKE);
      return;
    }
    if (Math.random() < dt * (asleep > 0 ? 9 : 2)) combat.particles.emit(f.feet.x + rand(0.5), f.feet.y + 6, f.feet.z + rand(0.5), 1.2 + rand(0.4), 1.6, rand(0.5), 1.8, 0.7, 0xdfe9ff, 0.6);
    brawl(f, dt, (flat, up) => {
      if (flat < 14 && up < 6) quake(f.feet); // a heavy step
      else { // a snore
        fan(f, 5, 0.13, 0.05, 2);
        to.subVectors(chest, f.position).setY(0).normalize();
        hero.velocity.addScaledVector(to, 9);
      }
    }, { walk: WALK * 1.05, near: 11, turn: TURN * 0.9, wind: 1, rest: [1.1, 1.9] });
  }

  // --- Hugi: the thought that nobody outruns. ---
  /** Runs towards a place, on the ground or on the air, as fast as it takes. */
  function run(f: Figure, x: number, y: number, z: number, speed: number, dt: number) {
    to.set(x - f.feet.x, 0, z - f.feet.z);
    const d = to.length();
    if (d > 40) { // he gets there before he leaves
      puff(f.position, 0x8fdcff, 14);
      f.feet.set(x, y, z);
      city.collide(f.feet, 1.7, 4.6);
      puff(spot.copy(f.feet).setY(f.feet.y + 2), 0x8fdcff, 14);
    } else if (d > 0.01) f.feet.addScaledVector(to, Math.min(speed * dt, d) / d);
    city.collide(f.feet, 1.7, 4.6);
    const floor = Math.max(city.groundHeight(f.feet.x, f.feet.z, f.feet.y + 1.2), city.water?.(f.feet.x, f.feet.z) ?? -Infinity);
    f.feet.y = Math.max(floor, f.feet.y + THREE.MathUtils.clamp(y - f.feet.y, -40 * dt, 40 * dt));
    if (d > 1) { const want = wrap(Math.atan2(to.x, to.z) - f.yaw); f.yaw += THREE.MathUtils.clamp(want, -14 * dt, 14 * dt); }
    if (Math.random() < dt * 40) combat.particles.emit(f.feet.x + rand(0.4), f.feet.y + 0.4 + Math.random() * 3, f.feet.z + rand(0.4), 0, 0.4, 0, 0.5, 0.45, 0x5fc4ff, 0);
  }
  function thought(f: Figure, dt: number) {
    const speed = hero.velocity.length();
    if (act === 'stun') {
      if (clock < STUMBLE) { f.feet.addScaledVector(heading, SKID * (1 - clock / STUMBLE) * dt); city.collide(f.feet, 1.7, 4.6); if (Math.random() < 0.5) puff(f.feet, 0xc9b89a, 2); }
      settle(f, dt);
      if (clock < length) return;
      say('“Já levantei. Faz tempo, até.” E ele voltou a correr.');
      go('walk');
      cool = pause(0.6, 1);
      abreast = -3; // and catches his breath, though he denies it
      return;
    }
    if (speed > FAST) { rush = 0; heading.copy(hero.velocity).setY(0).normalize(); } else rush += dt;
    if (act === 'dash') { // side by side
      flank.set(-heading.z, 0, heading.x).multiplyScalar(veer * 5.5).addScaledVector(heading, 1.5);
      run(f, chest.x + flank.x, Math.max(0, hero.position.y - 1), chest.z + flank.z, speed + 24, dt);
      if (Math.hypot(f.feet.x - chest.x, f.feet.z - chest.z) < 14) abreast += dt;
      if (rush > 0 && rush < SCREECH && speed < 4 && abreast > ABREAST) {
        say(['Você freou… e ele não! “Eu já estava chegando na— AI!”', '“Parar? Como é que se para?!” Ele passou direto e tropeçou!'][frights++ % 2]);
        hint = 5;
        go('stun', SPRAWLED);
      } else if (rush >= SCREECH) { go('walk'); cool = pause(0.3, 0.7); abreast = 0; }
      else if ((cool -= dt) <= 0) { fan(f, 1, 0, 0.05, 1.4); cool = 1.1; }
      return;
    }
    if (act === 'leap') { // straight through the hero
      const t = Math.min(1, clock / length);
      f.feet.lerpVectors(from, aimed, t);
      city.collide(f.feet, 1.7, 4.6);
      f.feet.y = Math.max(f.feet.y, city.groundHeight(f.feet.x, f.feet.z, f.feet.y + 1.2));
      puff(f.position, 0x5fc4ff, 2);
      if (!struck && Math.hypot(f.feet.x - chest.x, f.feet.z - chest.z) < 2.6 && Math.abs(f.position.y - chest.y) < 4) { struck = true; strike(SHOVE); hero.velocity.addScaledVector(to.subVectors(aimed, from).setY(0).normalize(), 14); }
      if (t === 1) { go('walk'); cool = pause(1, 1.7); }
      return;
    }
    if (abreast < 0) abreast += dt;
    if (speed > FAST && abreast >= 0) {
      if (hint <= 0) { say('“Corrida? Eu topo. Aliás, já topei.” Ele está correndo do seu lado!'); hint = 8; }
      abreast = 0;
      veer = Math.random() < 0.5 ? 1 : -1;
      cool = 0.8;
      go('dash', 99);
    } else if (act === 'aim') {
      face(f, dt, TURN * 2.5);
      if (clock < length) return;
      if (round++ % 2) { fan(f, 3, 0.1, 0.065, 1.5); go('walk'); cool = pause(0.9, 1.5); }
      else {
        from.copy(f.feet);
        to.subVectors(chest, f.feet).setY(0).normalize();
        aimed.copy(chest).addScaledVector(to, 12).setY(Math.max(0, hero.position.y - 0.6));
        struck = false;
        go('leap', BARGE);
      }
    } else { // round and round
      const a = Math.atan2(f.feet.x - chest.x, f.feet.z - chest.z) + 0.8 * veer, up = hero.position.y - city.groundHeight(f.feet.x, f.feet.z, f.feet.y + 1.2);
      run(f, chest.x + Math.sin(a) * 13, up > 9 ? hero.position.y - 3 : 0, chest.z + Math.cos(a) * 13, 24 * level.speed, dt);
      if ((cool -= dt) > 0) return;
      if (Math.random() < 0.4) veer = -veer;
      if (sees(f)) go('aim', 0.55); else cool = 0.4;
    }
  }

  // --- Elli: the wrestler that everybody meets some day. ---
  function champion(f: Figure, dt: number) {
    calm = hero.velocity.length() < 2 ? calm + dt : 0;
    if (act === 'stun') {
      settle(f, dt);
      face(f, dt, TURN * 0.5);
      if (clock < length) return;
      say('“Descansei. Vamos de novo, meu bem? Eu tenho todo o tempo do mundo.”');
      go('strike', 0.5);
      cool = pause(1, 1.6);
      return;
    }
    if (act === 'dash') { // arms open
      const flat = Math.hypot(chest.x - f.feet.x, chest.z - f.feet.z), up = hero.position.y - f.feet.y;
      face(f, dt, TURN * 3);
      settle(f, dt);
      if (flat > REACH * 0.8) { f.feet.x += Math.sin(f.yaw) * HURRY * level.speed * dt; f.feet.z += Math.cos(f.yaw) * HURRY * level.speed * dt; city.collide(f.feet, 1.7, 4.6); }
      if (flat < REACH && up < 11 && clock > 0.6) {
        if (hero.state === 'ground' && calm > 0.25) {
          say(['“Oh… você me esperou. Quase ninguém espera.” E ela se sentou para descansar um pouco.', '“Que abraço bom. Pode treinar no meu cinturão, meu bem. Eu fico aqui sentadinha.”'][frights++ % 2]);
          hint = 6;
          go('stun', RESTING);
        } else {
          strike(THROW);
          to.subVectors(chest, f.feet).setY(0).normalize();
          hero.velocity.addScaledVector(to, 20).y += 9;
          say(['Ela pegou você no ar e jogou longe. Com carinho.', '“Correndo de mim, meu bem? Ninguém corre tanto.” E você foi parar do outro lado.'][bites++ % 2]);
          hint = 5;
          go('strike', 0.6);
          cool = pause(1.2, 2);
        }
      } else if (clock >= length) { go('walk'); cool = pause(0.6, 1.2); }
      return;
    }
    brawl(f, dt, (flat, up) => {
      if (hugging) { hugging = false; go('dash', EMBRACE); }
      else if (flat < 14 && up < 4) quake(f.feet); // the cane
      else fan(f, 3, 0.12, 0.045, 2); // cushions
    }, {
      walk: WALK * 0.9, near: 9, wind: hugging ? 1.3 : 1.05, rest: [1.4, 2.2],
      trick: (flat, up) => {
        if (flat < 24 && up < 12 && round++ % 2) { hugging = true; if (hint <= 1) { say(['Ela abriu os braços e está vindo!', '“Venha cá, venha. Um abraço na vovó.”'][round % 4 < 2 ? 0 : 1]); hint = 4; } }
        return false;
      },
    });
  }

  // --- Utgarda-Loki: a stage king, and a cat with a very good view of the stage. ---
  /** Sits the cat somewhere open, close enough to be seen. False when there is no room. */
  function prowl(f: Figure) {
    for (let tries = 0; tries < 60; tries++) {
      const a = Math.random() * 6.3, d = between(9, 16 + tries * 0.2), x = chest.x + Math.cos(a) * d, z = chest.z + Math.sin(a) * d;
      if (!contains(INNER, x, z) || Math.hypot(x - f.feet.x, z - f.feet.z) < 7) continue;
      const y = city.groundHeight(x, z, f.feet.y + 1.2);
      if (y < (city.water?.(x, z) ?? -Infinity) || Math.abs(y - f.feet.y) > 3 || combat.blocked(spot.set(x, y + 1.6, z), 1.4)) continue;
      if (tries < 40 && city.raycast(spot.set(x, y + 1.4, z), to.subVectors(chest, spot).normalize(), d)) continue;
      puff(cat.position, 0xc9ccd4, 8);
      cat.feet.set(x, y, z);
      cat.position.set(x, y + 0.9, z);
      Object.assign(cat, { health: 1, radius: 1.35, wait: 0, yaw: Math.atan2(chest.x - x, chest.z - z) });
      puff(cat.position, 0xc9ccd4, 8);
      rested = between(9, 14);
      return true;
    }
    return false;
  }
  function trickery(f: Figure, dt: number) {
    swell += ((act === 'stun' ? SHRUNK : 1) - swell) * (1 - Math.exp(-7 * dt));
    f.radius = Math.max(1.8, LOOKS.utgarda.radius * swell);
    if (act === 'stun') {
      settle(f, dt);
      face(f, dt, TURN);
      if (clock < length) return;
      say('“Segundo ato! Suba a cortina!” E lá estava o gigante de novo.');
      puff(f.position, 0xa3172c, 60);
      go('strike', 0.6);
      cool = pause(1, 1.6);
      rested = 0.8;
      return;
    }
    rested -= dt;
    if (cat.wait <= 0) { const want = wrap(Math.atan2(chest.x - cat.feet.x, chest.z - cat.feet.z) - cat.yaw); cat.yaw += THREE.MathUtils.clamp(want, -2 * dt, 2 * dt); }
    if (rested <= 0 || cat.wait <= 0 && Math.hypot(cat.feet.x - chest.x, cat.feet.z - chest.z) > 45) { if (!prowl(f)) rested = 0.5; }
    brawl(f, dt, (flat, up) => { if (flat < 14 && up < 5) quake(f.feet); else fan(f, 5, 0.1, 0.055, 1.6); }, {
      walk: WALK * 1.1, near: 12, wind: 0.95, rest: [1.1, 1.9],
      trick: (flat) => { // the rules have changed: he is somewhere else
        if (flat > 40 || ++round < 4 || !landing()) return false;
        round = 0;
        puff(f.position, 0xa3172c, 50);
        f.feet.copy(aimed);
        middle(f);
        puff(f.position, 0xa3172c, 50);
        if (hint <= 0) { say(['“Regra nova: agora eu estou aqui!”', '“As regras mudaram! Você não leu? Que pena!”'][Math.floor(Math.random() * 2)]); hint = 6; }
        go('strike', 0.6);
        cool = pause(0.8, 1.4);
        return true;
      },
    });
  }

  // --- The Cabra Cabriola: whatever the voice says, it is not who it says it is. ---
  function mimic(f: Figure, dt: number) {
    if (act === 'dash') { // "attack now!"
      settle(f, dt);
      face(f, dt, TURN * 2);
      if (clock < length) return;
      say(['A voz da Dona Marola: “NÃO ataque, meu filho! Pelo amor das sardinhas, não ataque!”', 'A voz da Nina: “Espere! NÃO ataque! Ela é boazinha! Abaixe os braços!”', 'A voz do Saci: “Epa! NÃO ataca, não! Sou eu, disfarçado de cabra!”'][bites++ % 3]);
      hint = 6;
      go('stun', PLEA);
      return;
    }
    if (act === 'stun') {
      settle(f, dt);
      face(f, dt, TURN);
      if (clock < length) return;
      say('“Bééé! Eu disse para NÃO atacar! Ninguém mais respeita uma voz de autoridade!”');
      quake(f.feet);
      go('strike', 0.5);
      cool = pause(1, 1.6);
      return;
    }
    brawl(f, dt, (flat, up) => { if (flat < 13 && up < 5) quake(f.feet); else fan(f, 4, 0.1, 0.055, 1.5); }, {
      walk: WALK * 1.25, near: 11, rest: [1, 1.7],
      trick: (flat) => {
        if (flat > 36 || ++round < 2) return false;
        round = 0;
        say(['A voz da Nina: “Agora, herói! ATAQUE! Com tudo o que você tem!”', 'A voz do Lobisomem: “ATAQUE agora, por gentileza! Com urgência! Em três vias!”', 'A voz da Dona Marola: “ATAQUE, meu filho! É agora ou nunca!”'][lies++ % 3]);
        hint = 5;
        go('dash', ORDER);
        return true;
      },
    });
  }

  // --- The Vaqueiro: a rope has two ends. ---
  const grasp = (f: Figure) => onBody(f, [-0.3, 1.95, 0.25], fist);
  function drover(f: Figure, dt: number) {
    if (act === 'leap' && noosed) { // the rope is in the air
      settle(f, dt);
      face(f, dt, 6);
      if (clock < SWINGS) { grasp(f); knot.set(f.feet.x + Math.sin(clock * 11) * 1.6, fist.y + 2, f.feet.z + Math.cos(clock * 11) * 1.6); return; }
      to.subVectors(chest, knot);
      const far = to.length();
      knot.addScaledVector(to, Math.min(1, (LASSO * level.speed * dt) / Math.max(far, 0.01)));
      if (far < 1.6) {
        noosed = 2;
        leash = Math.max(10, chest.distanceTo(f.position)) + SPARE;
        say(['Laçado! “Pronto. Agora é só puxar. Sempre foi só puxar.”', 'O laço fechou! “Boa noite, moço. Venha cá.”', 'Pegou de novo! Ele está enrolando a corda na sela.'][bites++ % 3]);
        hint = 6;
        go('dash', HAUL);
      } else if (clock >= length) {
        noosed = 0;
        if (hint <= 0) { say('O laço passou raspando. “Hum. Fazia tempo que eu não errava.”'); hint = 7; }
        go('strike', 0.5);
        cool = pause(0.8, 1.4);
      }
      return;
    }
    if (act === 'dash') { // both ends of it
      settle(f, dt);
      face(f, dt, 6);
      knot.copy(chest);
      to.subVectors(chest, f.position);
      const far = to.length(), away = hero.velocity.dot(to.divideScalar(Math.max(far, 0.01)));
      if (far > leash) {
        if (away >= JERK) {
          noosed = 0;
          combat.burst(f.position, 0.7);
          quake(f.feet);
          hero.velocity.multiplyScalar(0.45);
          say(['A corda esticou, e quem voou da sela foi ELE! O cavalo achou graça.', '“ÔÔÔÔA!” Caiu sentado! E o chapéu nem saiu do lugar.', 'TÓIM! A corda tem duas pontas. Ele tinha esquecido da dele.'][frights++ % 3]);
          hint = 6;
          go('stun', FALLEN);
          return;
        }
        if (away > 0) hero.velocity.addScaledVector(to, -away); // the end of the rope
        hero.velocity.addScaledVector(to, -30 * dt);
      }
      if (away < JERK * 0.4) leash = Math.max(8, leash - 3.4 * level.speed * dt); // hand over hand
      if (clock < length) return;
      noosed = 0;
      strike(0.11);
      hero.velocity.addScaledVector(to, -16).y += 7;
      say(['Ele deu um tranco na corda! “Laço meu não solta. Eu é que solto.”', '“Muito bem. Pode ir.” E o tranco levou metade do fôlego.'][lies++ % 2]);
      go('strike', 0.5);
      cool = pause(1, 1.6);
      return;
    }
    if (act === 'stun') {
      settle(f, dt);
      if (clock < length) return;
      say('O cavalo se ajoelhou, ele montou e bateu a poeira. “Ninguém viu nada.”');
      quake(f.feet);
      go('strike', 0.5);
      cool = pause(1, 1.6);
      return;
    }
    brawl(f, dt, (flat, up) => { if (flat < 12 && up < 5) quake(f.feet); else fan(f, 4, 0.12, 0.05, 1.4); }, {
      walk: WALK * 1.5, near: 13, turn: TURN * 1.3, rest: [0.9, 1.5],
      trick: (flat) => {
        if (flat > 34 || ++round < 2) return false;
        round = 0;
        noosed = 1;
        go('leap', SWINGS + THROWN);
        return true;
      },
    });
    if (act === 'walk') sidestep(f, dt);
  }

  // --- The Mãe do Ouro: nobody ever said no to her. ---
  function gilded(f: Figure, dt: number) {
    if ((laden -= dt) > 0) hero.velocity.multiplyScalar(Math.exp(-1.7 * dt)); // gold is heavy
    if (act === 'dash') {
      settle(f, dt);
      face(f, dt, TURN);
      let taken = false;
      for (const n of nuggets) {
        if (!n.on) continue;
        to.subVectors(chest, n.at);
        const far = to.length();
        if (far < PALM) {
          n.on = false;
          taken = true;
          taste++;
          laden = LADEN;
          f.health = Math.min(f.full, f.health + BLESSING * f.full);
          puff(n.at, 0xffd45e, 16);
        } else n.at.addScaledVector(to, (TEMPT * level.speed * dt) / far);
        if (Math.random() < dt * 3) combat.particles.emit(n.at.x, n.at.y, n.at.z, rand(0.5), 1.2, rand(0.5), 0.6, 0.3, 0xffd45e, 0);
      }
      if (taken && hint <= 3) { say(['A pepita grudou na armadura! Está pesada… e ela ficou mais forte!', '“Isso! Sirva-se, sirva-se! Todos se servem.”', 'Mais uma! Parece que a armadura está cheia de pedra.'][frights++ % 3]); hint = 6; }
      if (clock < length) return;
      for (const n of nuggets) { if (n.on) puff(n.at, 0x9a6a1a, 6); n.on = false; }
      if (taste) {
        say('“Viu? Ninguém nunca recusa.” E ela brilhou mais ainda.');
        hint = 5;
        go('strike', 0.5);
        cool = pause(0.8, 1.4);
      } else {
        say(['As pepitas se apagaram, todas no chão. “…Você não quis NENHUMA?”', 'Ela desceu até o chão, de boca aberta. “Nem uminha? Por quê?”', '“Ninguém nunca… Espere. Deixe eu olhar para você de perto.”'][bites++ % 3]);
        hint = 6;
        go('stun', ASTONISHED);
      }
      return;
    }
    if (act === 'stun') {
      settle(f, dt);
      face(f, dt, TURN);
      if (clock < length) return;
      say('“Deve ter sido timidez. Vou oferecer de novo.”');
      quake(f.feet);
      go('strike', 0.5);
      cool = pause(1, 1.6);
      return;
    }
    brawl(f, dt, (flat, up) => { if (flat < 11 && up < 5) quake(f.feet); else fan(f, 5, 0.12, 0.05, 1.7); }, {
      walk: WALK * 1.2, near: 13, rest: [1, 1.6],
      trick: (flat) => {
        if (flat > 38 || ++round < 2 && Math.random() < 0.6) return false;
        round = taste = 0;
        nuggets.forEach((n, i) => {
          const a = (i / NUGGETS) * Math.PI * 2 + rand(0.1), r = between(7.5, 13);
          n.on = true;
          n.at.set(chest.x + Math.sin(a) * r, chest.y + rand(1.2), chest.z + Math.cos(a) * r);
          n.at.y = Math.max(n.at.y, city.groundHeight(n.at.x, n.at.z, n.at.y + 6) + 0.8);
          puff(n.at, 0xffd45e, 5);
        });
        say(['“Sirva-se! É tudo seu. Pode pegar.”', 'Choveu ouro! “Vamos, só uma. Uma só não faz mal.”', '“Olhe que lindas! Elas gostaram de você.”'][lies++ % 3]);
        hint = 5;
        go('dash', BURNING);
        return true;
      },
    });
  }

  // --- The Boi: he knows how it ends, and would like another ending. ---
  function star(f: Figure, dt: number) {
    if (act === 'stun') {
      settle(f, dt);
      const near = hero.state === 'ground' && Math.hypot(chest.x - f.feet.x, chest.z - f.feet.z) < NEARBY && Math.abs(hero.position.y - f.feet.y) < 4;
      if (near && !vigil) { say('A plateia fez silêncio. O Boi abriu um olho. “…Você não vai bater?”'); hint = 6; }
      vigil = near ? vigil + dt : Math.max(0, vigil - dt * 0.5);
      if (near && Math.random() < dt * 14) combat.particles.emit(f.feet.x + rand(4), f.feet.y + 0.4, f.feet.z + rand(4), rand(0.6), 2, rand(0.6), 1.4, 0.4, [0xff5aa0, 0xffcf4a, 0x4fa0ff][Math.floor(Math.random() * 3)], 0);
      if (vigil >= COMPANY) { f.health = 0; return; } // another ending
      if (clock < length || near) return;
      f.health = f.full * RALLY;
      say('Ninguém veio. O Boi se levantou sozinho e sacudiu as fitas. “Então vamos ensaiar de novo.”');
      hint = 6;
      go('strike', 0.6);
      cool = pause(1, 1.6);
      return;
    }
    if (act === 'dash') { // horns first, ribbons after
      settle(f, dt);
      f.feet.addScaledVector(velocity, dt);
      city.collide(f.feet, 1.8, 4.6);
      middle(f);
      if (!cool && Math.hypot(chest.x - f.feet.x, chest.z - f.feet.z) < 3.2 && Math.abs(chest.y - f.position.y) < 2.8) { cool = 1; strike(HORNS); }
      if (clock >= length) { velocity.set(0, 0, 0); go('strike', 0.4); cool = pause(1.2, 1.9); }
      return;
    }
    brawl(f, dt, (flat, up) => {
      if (flat < 32 && up < 7 && round++ % 2 === 0) {
        velocity.set(Math.sin(f.yaw), 0, Math.cos(f.yaw)).multiplyScalar(STAMPEDE * level.speed);
        cool = 0; // here: whether the horns have hit already
        go('dash', Math.min(1.5, (flat + 8) / (STAMPEDE * level.speed)));
      } else if (flat < 11 && up < 5) quake(f.feet);
      else fan(f, 7, 0.13, 0.045, 1.8);
    }, { walk: WALK * 1.4, near: 11, turn: TURN * 1.2, rest: [1.1, 1.8] });
  }

  // --- Fjalar and Galar: one begins the blow, and the other one ends it. ---
  /** Is the hero right between the two, near the ground? */
  function between2(f: Figure, room = LANE) {
    to.subVectors(brother.feet, f.feet).setY(0);
    const far = to.length(), x = chest.x - f.feet.x, z = chest.z - f.feet.z;
    if (far < 9 || far > 46 || hero.position.y - f.feet.y > 6.5) return false;
    to.divideScalar(far);
    const along = x * to.x + z * to.z;
    return along > far * 0.2 && along < far * 0.8 && Math.abs(x * to.z - z * to.x) < room;
  }
  /** Galar goes round to the other side of the hero, and through a pot when there is no way there. */
  function other(f: Figure, dt: number) {
    const b = brother;
    to.subVectors(chest, f.feet).setY(0).normalize();
    spot.copy(chest).addScaledVector(to, 12).setY(b.feet.y);
    const d = Math.hypot(spot.x - b.feet.x, spot.z - b.feet.z);
    b.goal.copy(b.feet);
    if (d > 1.5) {
      to.set(spot.x - b.feet.x, 0, spot.z - b.feet.z).divideScalar(d);
      b.feet.addScaledVector(to, Math.min(d, WALK * 1.7 * level.speed * dt));
    }
    city.collide(b.feet, 1.7, 4.6);
    const step = Math.hypot(b.feet.x - b.goal.x, b.feet.z - b.goal.z) / dt;
    // With a wall behind the hero, anywhere across from his brother will do.
    const apart = Math.hypot(b.feet.x - f.feet.x, b.feet.z - f.feet.z), fine = d < 4 || apart > 11 && apart < 34 && Math.hypot(b.feet.x - chest.x, b.feet.z - chest.z) < 20;
    b.reload = !fine ? b.reload + (step < 3 || d > 34 || Math.abs(b.feet.y - f.feet.y) > 8 ? dt : dt / 2) : 0;
    b.goal.x = step;
    if (b.reload > 1.6) {
      b.reload = 0;
      const a = Math.atan2(chest.x - f.feet.x, chest.z - f.feet.z);
      for (let i = 0; i < 60; i++) {
        const w = a + rand(0.25 + i * 0.05), r = between(8, 14), x = chest.x + Math.sin(w) * r, z = chest.z + Math.cos(w) * r;
        const y = Math.max(city.groundHeight(x, z, f.feet.y + 1.5), city.water?.(x, z) ?? -Infinity);
        if (!contains(INNER, x, z) || Math.abs(y - f.feet.y) > 3 || Math.hypot(x - f.feet.x, z - f.feet.z) < 11 || combat.blocked(spot.set(x, y + 2.4, z), 2)) continue;
        puff(b.position, 0xffc04a, 24);
        b.feet.set(x, y, z);
        middle(b);
        puff(b.position, 0xffc04a, 24);
        break;
      }
    }
  }
  function siblings(f: Figure, dt: number) {
    const b = brother;
    settle(b, dt);
    if (act === 'stun') {
      settle(f, dt);
      middle(b);
      if (clock < length) return;
      say('“Foi você que…” “…NÃO, foi VOCÊ!” Eles fizeram as pazes e ergueram as colheres.');
      go('strike', 0.6);
      amid = 0;
      cool = pause(1, 1.6);
      return;
    }
    if (act === 'dash') {
      settle(f, dt);
      const early = clock < HEAVE;
      face(f, dt, 9, early ? chest : b.position);
      face(b, dt, 9, early ? chest : f.position);
      if (early) {
        if (clock < HEAVE * 0.45 && !between2(f, LANE + 1.5)) {
          if (hint <= 0) { say(['“Ué. Cadê ele?” “Saiu cedo. Que falta de…” “…educação!”', '“Volta aqui!” “A gente nem…” “…começou!”'][frights++ % 2]); hint = 6; }
          go('strike', 0.35);
          cool = pause(0.7, 1.2);
          amid = 0;
        }
        middle(b);
        return;
      }
      to.subVectors(b.feet, f.feet).setY(0).normalize();
      const step = COLLIDE * level.speed * dt;
      f.feet.addScaledVector(to, step);
      b.feet.addScaledVector(to, -step);
      b.goal.x = COLLIDE * level.speed;
      city.collide(f.feet, 1.5, 4.4);
      city.collide(b.feet, 1.5, 4.4);
      middle(f);
      middle(b);
      if (Math.min(chest.distanceTo(f.position), chest.distanceTo(b.position)) < 2.9) {
        strike(SANDWICH);
        puff(chest, 0xffc04a, 20);
        say(['PLAF! Um de cada lado! “Sanduíche de…” “…herói!”', 'POF! “Eu disse que ele…” “…ficava!”'][lies++ % 2]);
        hint = 5;
        go('strike', 0.6);
        amid = 0;
        cool = pause(1.2, 2);
      } else if (Math.hypot(f.feet.x - b.feet.x, f.feet.z - b.feet.z) < 3.6) {
        combat.burst(spot.addVectors(f.position, b.position).multiplyScalar(0.5), 0.8);
        hero.shake = Math.max(hero.shake, 0.3);
        // Each of them sits down where he bounced to.
        f.feet.addScaledVector(to, -1.1);
        b.feet.addScaledVector(to, 1.1);
        city.collide(f.feet, 1.5, 4.4);
        city.collide(b.feet, 1.5, 4.4);
        say(['BLÉIM! Uma colher em cada testa! “Era para acertar…” “…NELE!”', 'BLÉIM! “Você viu…” “…estrelas? Vi!”', 'BLÉIM! Pela primeira vez, os dois ficaram sem palavras.'][bites++ % 3]);
        hint = 5;
        go('stun', SEEING_STARS);
      } else if (clock >= length) { go('strike', 0.4); amid = 0; cool = pause(1, 1.6); }
      return;
    }
    other(f, dt);
    face(b, dt, TURN);
    middle(b);
    amid = between2(f) ? amid + dt : Math.max(0, amid - dt * 1.5);
    if (act === 'walk' && amid > AMID) {
      if (hint <= 0) { say(['“No meio da nossa…” “…CONVERSA?!”', '“Ele está bem…” “…NO MEIO!”'][round % 2]); hint = 5; }
      velocity.set(0, 0, 0);
      go('dash', 4);
      return;
    }
    brawl(f, dt, (flat, up) => {
      if (round++ % 2) fan(b, 4, 0.11, 0.045, 1.6); // he winds up, and it is the other one who throws
      else if (flat < 9 && up < 5) quake(f.feet);
      else fan(f, 4, 0.11, 0.045, 1.6);
    }, { walk: WALK * 1.1, near: 12, rest: [1.1, 1.9] });
  }

  // --- Baugi: a screw, and every screw has a way out. ---
  function driller(f: Figure, dt: number) {
    if (act === 'stun') {
      settle(f, dt);
      if (clock < length) return;
      say('“Achei! Estava bem do meu lado.” Ele atarraxou a broca de novo. “Medi duas vezes: está torta.”');
      threads = 0;
      go('strike', 0.6);
      cool = pause(1, 1.6);
      return;
    }
    if (act === 'dash') {
      settle(f, dt);
      const quick = Math.min(1, clock * 1.4) * (threads < -1 ? 13 : 9);
      f.yaw += drift * quick * dt;
      const dx = chest.x - f.feet.x, dz = chest.z - f.feet.z, flat = Math.hypot(dx, dz), now = Math.atan2(dx, dz);
      if (flat < AROUND_HIM && flat > 1.5) {
        const step = THREE.MathUtils.clamp(wrap(now - bearing) * -drift, -4 * dt, 4 * dt);
        threads = THREE.MathUtils.clamp(threads + step, -2.5, UNSCREW);
        if (threads < -1.5 && hint <= 0) { say(['“Isso! Assim! Está ficando mais apertada. Obrigado!”', 'Nhec, nhec. A broca apertou ainda mais. “Que ajudante prestativo!”'][frights++ % 2]); hint = 8; }
        if (threads > UNSCREW * 0.5 && !lies) { lies = 1; say('Nhiiiic… “Que barulho foi esse? Ninguém mexeu em nada, né?”'); hint = 4; }
      }
      bearing = now;
      if (threads >= UNSCREW) {
        combat.burst(spot.copy(f.feet).setY(f.feet.y + 4.6), 0.5);
        say(['PLOC! A broca saiu voando. “Minha cabeça! Está ventando na minha cabeça!”', 'PLOC! “Cadê o meu chapéu? Quem apagou… Por que está tudo rodando?”', 'PLOC! Lá se foi a broca. “Não olhe! Eu não penteei o cabelo!”'][bites++ % 3]);
        hint = 5;
        go('stun', BAREHEADED);
        return;
      }
      if (flat < 5 && hero.position.y - f.feet.y < 6 && f.reload <= 0) { // whoever touches it is thrown away, like the shots
        strike(0.09);
        hero.velocity.addScaledVector(to.set(dx, 0, dz).normalize(), 22);
        f.reload = 1.2;
      } else if ((f.reload -= dt) <= 0 && sees(f)) { fan(f, 2, 0.16, 0.04, 1.9); f.reload = between(1.8, 2.6) * level.pause; }
      for (let i = 0; i < 2; i++) { const a = Math.random() * 7, r = between(3, 5); combat.particles.emit(f.feet.x + Math.sin(a) * r, f.feet.y + 0.3, f.feet.z + Math.cos(a) * r, Math.cos(a) * 13 * drift, 1.5 + Math.random() * 3, -Math.sin(a) * 13 * drift, 0.5, 0.7, 0xb9a88c, 0); }
      if (clock >= SPINNING) { say('“Ufa. Fiquei tonto? Não. Está tudo no prumo.” E não estava.'); hint = 4; go('strike', 0.6); cool = pause(1, 1.6); }
      return;
    }
    brawl(f, dt, (flat, up) => { if (flat < 10 && up < 5) quake(f.feet); else fan(f, 3, 0.12, 0.045, 2.2); }, {
      walk: WALK, near: 11, rest: [1.1, 1.8],
      trick: (flat) => {
        if (flat > 34 || ++round < 2) return false;
        round = lies = 0;
        drift = Math.random() < 0.5 ? 1 : -1;
        bearing = Math.atan2(chest.x - f.feet.x, chest.z - f.feet.z);
        f.reload = 1;
        if (hint <= 0) { say(['“Com licença. Vou furar aqui.” E começou a girar.', '“Medi duas vezes. É aqui.” Não era.'][tries++ % 2]); hint = 5; }
        go('dash', SPINNING);
        return true;
      },
    });
  }

  // --- Gunnlöð: she sings once, and hopes. ---
  function roost(f: Figure, dt: number, k = 1 - Math.exp(-5 * dt)) {
    const a = act === 'stun' ? f.yaw : Math.atan2(chest.x - f.feet.x, chest.z - f.feet.z), x = Math.sin(a), z = Math.cos(a), t = performance.now() / 1000;
    pots.forEach((p, i) => {
      const [across, up, ahead] = PERCH[i], back = act === 'stun' ? -3 : ahead; // out of the way while she listens
      const put = (near: number) => {
        p.goal.set(f.feet.x + z * across * near + x * back, f.feet.y + up + Math.sin(t * 1.3 + i * 2) * 0.2, f.feet.z - x * across * near + z * back);
        p.goal.y = Math.max(p.goal.y, city.groundHeight(p.goal.x, p.goal.z, f.feet.y + 6) + 1.2);
        const d = to.subVectors(p.goal, chest).length();
        return !city.raycast(chest, to.divideScalar(d), d + 0.8);
      };
      if (!put(1)) put(0.35); // closer to her when a wall is in the way
      p.position.lerp(p.goal, k);
      p.feet.copy(p.position);
    });
  }
  function resing(line: string) { // the song is lost: another one soon
    tune = [];
    answered = 0;
    say(line);
    hint = 5;
    cool = pause(0.8, 1.4);
  }
  function songstress(f: Figure, dt: number) {
    roost(f, dt);
    reply -= dt;
    if (act === 'stun') {
      settle(f, dt);
      face(f, dt, TURN);
      if (clock < length) return;
      resing('“Desculpe. Eu me distraí. Faz muito tempo que ninguém…” E ergueu a guarda de novo.');
      go('strike', 0.6);
      return;
    }
    if (act === 'dash') { // sings
      settle(f, dt);
      face(f, dt, TURN);
      const n = Math.floor(clock / NOTE);
      if (n < tune.length) {
        if (n !== sung) { sung = n; const p = pots[tune[n]]; p.flash = 1; puff(p.position, POT_GLOW[tune[n]], 14); }
        return;
      }
      sung = -1;
      reply = REPLY;
      if (hint <= 0) { say(['A canção parou no ar, esperando.', '“…” Ela inclinou a cabeça, à espera.'][lies++ % 2]); hint = 6; }
      go('walk');
      cool = pause(1.4, 2);
      return;
    }
    if (tune.length && reply <= 0) resing(['Ela suspirou. “Ninguém nunca responde.”', '“Não faz mal. Eu canto outra.”'][frights++ % 2]);
    brawl(f, dt, (flat, up) => { if (flat < 9 && up < 5) quake(f.feet); else fan(f, 3, 0.13, 0.04, 1.7); }, {
      walk: WALK * 0.9, near: 14, rest: [1, 1.7],
      trick: (flat) => {
        if (tune.length || flat > 40) return false;
        const [a, b, c] = [0, 1, 2].sort(() => Math.random() - 0.5);
        tune = [a, b, c];
        answered = 0;
        sung = -1;
        if (hint <= 0) { say(['Ela fechou os olhos e cantou, um pote de cada vez.', '“Escute.” E cantou outra.'][round++ % 2]); hint = 4; }
        go('dash', NOTE * 3 + 0.1);
        return true;
      },
    });
  }

  // --- Bragi: he has heard them all, and has none of his own. ---
  function poet(f: Figure, dt: number) {
    novelty += dt;
    echoes -= dt;
    if (act === 'stun') {
      settle(f, dt);
      face(f, dt, TURN);
      if (clock < length) return;
      heard = [];
      say('“…Perdi o fio. Desculpe. Onde está a minha harpa?” As folhas ficaram em branco de novo.');
      hint = 5;
      go('strike', 0.6);
      cool = pause(1, 1.6);
      return;
    }
    if (heard.length && novelty > FORGET) { heard = []; if (hint <= 0) { say('“Do que falávamos? Fugiu.” As folhas ficaram em branco.'); hint = 6; } }
    brawl(f, dt, (flat, up) => { if (flat < 9 && up < 5) quake(f.feet); else fan(f, round++ % 2 ? 5 : 3, 0.12, 0.045, 1.8); }, { walk: WALK, near: 14, rest: [1.4, 2.2] });
  }

  // --- The Perna Cabeluda: one foot, and very proud of it. ---
  /** Near the top of a hop she did not have to hurry. */
  const aloft = () => who === 'perna' && (act === 'dash' || act === 'leap') && !rooted && Math.abs(clock / length - 0.5) < HANGING;
  function hopper(f: Figure, dt: number) {
    poked += dt;
    echoes -= dt;
    if (act === 'stun') {
      settle(f, dt);
      if (clock < length) return;
      say('HOP! Ela se virou num pulo, ajeitou o cadarço e bateu o pé.');
      go('strike', 0.6);
      poked = 0;
      cool = pause(1, 1.6);
      return;
    }
    if (act === 'dash') {
      const t = Math.min(1, clock / length);
      f.feet.copy(from).y += HOP * (1 - (2 * t - 1) ** 2);
      face(f, dt, 3);
      if (t >= 1) { quake(f.feet); go('strike', 0.5); cool = pause(1.2, 1.9); }
      return;
    }
    if (act !== 'leap') rooted = poked < POKED;
    brawl(f, dt, (flat, up) => { if (flat < 10 && up < 5) quake(f.feet); else fan(f, 3, 0.12, 0.045, 1.6); }, {
      walk: WALK, near: 11, rest: [1.1, 1.8],
      trick: () => {
        if (rooted || ++round % 3 === 0) return false;
        if (hint <= 0) { say(['Ela dobrou o joelho… e subiu!', 'HOP! Lá vai ela, toda exibida!'][lies++ % 2]); hint = 6; }
        from.copy(f.feet);
        go('dash', HOP_TIME);
        return true;
      },
    });
  }

  // --- The Comadre Fulozinha: nobody goes into the woods without leave. ---
  function hostess(f: Figure, dt: number) {
    echoes -= dt;
    if (act === 'stun') {
      settle(f, dt);
      face(f, dt, TURN);
      if (clock < length) return;
      say('“Pronto. A visita acabou.” Os cabelos se soltaram e desceram até o chão.');
      go('strike', 0.6);
      cool = pause(1.6, 2.4);
      return;
    }
    if (!honeys.some(({ full, at }) => full && at.distanceTo(chest) < 80)) serve(chest, honeys);
    const flat = Math.hypot(chest.x - f.feet.x, chest.z - f.feet.z);
    if (!gift) {
      const pot = honeys.find(({ full, at }) => full && Math.hypot(at.x - hero.position.x, at.z - hero.position.z) < GRAB && Math.abs(at.y - hero.position.y) < 4);
      if (pot) {
        pot.full = false;
        gift = true;
        puff(spot.copy(pot.at).setY(pot.at.y + 1), 0xffab1f, 24);
        say(['Um pote de mel! Ela parou e virou o rosto. “Que cheiro é esse?”', 'Você pegou o pote. Os cabelos dela se abriram um pouquinho, de curiosidade.'][frights++ % 2]);
        hint = 7;
      }
    } else if (act !== 'leap' && flat < OFFER && Math.abs(hero.position.y - f.feet.y) < 7) {
      gift = false;
      wave.live = false;
      puff(f.position, 0xffc93c, 50);
      say(['“Para mim? Ora! Agora, sim: com licença pedida, a briga é de igual para igual.” E prendeu o cabelo.', '“Do bom! Pode entrar.” Ela fez um coque, arregaçou as mangas e sorriu.', '“Assim dá gosto receber visita.” E lá se foi o cabelo para o alto da cabeça.'][bites++ % 3]);
      hint = 5;
      velocity.set(0, 0, 0);
      go('stun', COMBED);
      return;
    }
    brawl(f, dt, (near, up) => { if (near < 9 && up < 5) quake(f.feet); else fan(f, round++ % 2 ? 4 : 3, 0.13, 0.04, 1.7); }, { walk: WALK, near: 11, rest: gift ? [2.6, 3.6] : [1.4, 2.2], trick: (near) => { if (gift && near < 18) cool = 0.6; return gift && near < 18; } });
    if (gift) wave.live = false; // nobody stamps on a guest who comes with a present
  }

  // --- The Pisadeira: nobody is above her. ---
  function stamper(f: Figure, dt: number) {
    const flat = Math.hypot(chest.x - f.feet.x, chest.z - f.feet.z), up = hero.position.y - f.feet.y;
    if (act === 'stun') {
      settle(f, dt);
      if (clock < length) return;
      say('“Ai, minhas cadeiras.” Ela se levantou, contou os tamancos e fechou a cara.');
      go('strike', 0.6);
      cool = pause(1.4, 2.2);
      return;
    }
    if (act === 'dash') { // up, past the hero, or down, on top of him
      const t = Math.min(1, clock / length);
      f.feet.lerpVectors(from, aimed, tower ? 1 - (1 - t) ** 2 : t * t);
      face(f, dt, TURN);
      if (t < 1) return;
      if (tower && climbs >= JUMPS) {
        tower = false;
        puff(f.feet, 0xc4623a, 60);
        say(['Ela esticou o pé para a próxima telha… e não tinha próxima telha. CATAPLOFT!', '“Mais alto que eu, NING…” Acabou o telhado. Ela caiu sentada na rua!'][lies++ % 2]);
        hint = 6;
        climbs = 0;
        go('stun', GROUNDED);
      } else if (tower) { miffed = 0; go('idle'); cool = 1.4; }
      else { quake(f.feet); go('strike', 0.6); cool = pause(1.4, 2.2); }
      return;
    }
    if (act !== 'leap') miffed = flat < 32 && up > OVER ? miffed + dt : Math.max(0, miffed - dt);
    if (miffed > MIFFED) {
      if (!tower) base = f.feet.y;
      tower = true;
      wave.live = false;
      climbs++;
      miffed = perched = 0;
      velocity.set(0, 0, 0);
      from.copy(f.feet);
      aimed.copy(f.feet).setY(f.feet.y + Math.min(up + 3, 20));
      puff(f.feet, 0xb87a45, 20);
      if (climbs < JUMPS) { say(climbs === 1 ? ['“Em cima de mim, NINGUÉM!” Ela empilhou umas telhas e passou na frente.', '“Está pensando que é gato?” E lá foi ela, mais alto ainda.'][frights++ % 2] : ['A pilha já está bambeando. “Mais alto que EU? Nunca!”', '“Telha! Mais telha!” Ela olhou em volta, procurando.'][frights++ % 2]); hint = 6; }
      go('dash', SPRING);
      return;
    }
    if (tower) {
      face(f, dt, TURN);
      perched += dt;
      if (act === 'aim') { if (clock >= length) { fan(f, 3, 0.13, 0.045, 1.6); go('strike', 0.5); } return; }
      if (act === 'strike') { if (clock >= length) go('idle'); return; }
      if (perched > TEETER) { // whoever is under her gets the clogs
        tower = false;
        climbs = 0;
        from.copy(f.feet);
        aimed.copy(f.feet).setY(base);
        if (hint <= 0) { say('“Agora, sim. Todo mundo no seu lugar: EMBAIXO!” TOC, TOC, TOC!'); hint = 6; }
        go('dash', 0.55);
      } else if ((cool -= dt) <= 0) { cool = pause(1.6, 2.4); if (sees(f)) go('aim', 0.95); }
      return;
    }
    brawl(f, dt, (near, high) => { if (near < 10 && high < 5) quake(f.feet); else fan(f, round++ % 2 ? 4 : 3, 0.13, 0.045, 1.7); }, { walk: WALK, near: 11, rest: [1.3, 2.1] });
  }

  // --- Romãozinho: the boy nobody has ever heard of. ---
  function twist() {
    velocity.set(0, 0, 0);
    stuck = 0;
    go('dash', GALE_TIME);
  }
  /** Whether the wind can blow straight from one point of the ground to another. */
  function clearWay(a: THREE.Vector3, b: THREE.Vector3) {
    const far = to.subVectors(b, a).length();
    return far < 0.5 || !city.raycast(back.copy(a).setY(a.y + 1.5), to.divideScalar(far), far);
  }
  /** Puts the Saci down somewhere clear, near the boy, on the same floor and with nothing between them. */
  function call(f: Figure) {
    for (let i = 0; i < 60; i++) {
      const a = Math.random() * Math.PI * 2, d = i < 40 ? between(16, 22) : between(8, 16), x = f.feet.x + Math.cos(a) * d, z = f.feet.z + Math.sin(a) * d;
      if (!contains(INNER, x, z)) continue;
      const y = floor(x, z, f.feet.y + 1.5);
      if (Math.abs(y - f.feet.y) > (i < 40 ? 1 : 4) || combat.blocked(spot.set(x, y + 2, z), 1.6) || i < 50 && !clearWay(f.feet, spot.setY(y))) continue;
      saci.feet.set(x, y, z);
      break;
    }
    puff(spot.copy(saci.feet).setY(saci.feet.y + 1.5), 0x2f9a5c, 24);
  }
  function stroll(f: Figure, dt: number) {
    if (lost) { lost = false; if (!clearWay(f.feet, saci.feet)) call(f); }
    const dx = f.feet.x - saci.feet.x, dz = f.feet.z - saci.feet.z, far = Math.hypot(dx, dz);
    if (act !== 'leap' && (far > 45 || Math.abs(f.feet.y - saci.feet.y) > 5)) { call(f); return; }
    saci.yaw += THREE.MathUtils.clamp(wrap(Math.atan2(dx, dz) - saci.yaw), -4 * dt, 4 * dt);
    saci.act = act === 'stun' ? 'catch' : tamed ? 'cap' : far > 26 && act !== 'dash' ? 'hop' : 'wait';
    if (saci.act === 'hop') {
      spot.copy(saci.feet);
      saci.feet.x += (dx / far) * HOPPING * dt;
      saci.feet.z += (dz / far) * HOPPING * dt;
      city.collide(saci.feet, 1.2, 3.6);
      if (!contains(INNER, saci.feet.x, saci.feet.z)) saci.feet.copy(spot);
    }
    saci.feet.y = Math.max(floor(saci.feet.x, saci.feet.z, saci.feet.y + 1.2), saci.feet.y - 18 * dt);
  }
  function rascal(f: Figure, dt: number) {
    winded -= dt;
    stroll(f, dt);
    if (act === 'stun') {
      settle(f, dt);
      if (clock < length) return;
      if (caught >= CATCHES) { tamed = true; say('O gorro tentou pular de volta… e o Saci o segurou no ar. “Este fica comigo.” Acabou o vento!'); hint = 6; }
      else say(['O gorro deu um pulo e voltou para a cabeça dele. “De novo! De novo!”', '“Não valeu! Eu não estava olhando!” E lá se foi o gorro para a cabeça outra vez.'][caught % 2]);
      go('strike', 0.6);
      cool = pause(1.2, 1.8);
      winded = 1.5;
      return;
    }
    if (act === 'dash') {
      to.subVectors(chest, f.feet).setY(0);
      const flat = to.length(), pull = 1 - Math.exp(-2.4 * dt);
      to.divideScalar(Math.max(flat, 0.1)).multiplyScalar(GALE * level.speed);
      const wild = Math.sin(clock * 3.1) * 4.5; // the cap does not quite obey him
      velocity.x += (to.x - (to.z / GALE) * wild - velocity.x) * pull;
      velocity.z += (to.z + (to.x / GALE) * wild - velocity.z) * pull;
      if (stuck > 0.4) { velocity.set(-velocity.z, 0, velocity.x); stuck = 0; }
      spot.copy(f.feet);
      f.feet.addScaledVector(velocity, dt);
      city.collide(f.feet, 1.7, 4.6);
      if (!contains(INNER, f.feet.x, f.feet.z)) f.feet.copy(spot);
      stuck = f.feet.distanceTo(spot) < velocity.length() * dt * 0.4 ? stuck + dt : 0;
      settle(f, dt);
      f.yaw += 13 * dt;
      middle(f);
      if (Math.hypot(f.feet.x - saci.feet.x, f.feet.z - saci.feet.z) < SIEVE && Math.abs(f.feet.y - saci.feet.y) < 4) {
        caught++;
        velocity.set(0, 0, 0);
        puff(spot.copy(f.feet).setY(f.feet.y + 2), 0xe0bd74, 60);
        say(['A peneira desceu, o vento parou, e o menino caiu sentado. “Ué. E o meu gorro?”', 'FUUU… puf. “Eu não corri”, disse o Saci. “Você é que veio.”', '“Três vezes, amigo. Na terceira eu já sei onde o gorro cai.”'][Math.min(caught, CATCHES) - 1]);
        hint = 6;
        go('stun', CAPLESS);
      } else if (flat < 3 && Math.abs(hero.position.y - f.feet.y) < 5 && clock > 0.5) {
        strike(BLOWN);
        puff(chest, 0xd9c7a4, 24);
        if (hint <= 0) { say(['VUUUUSH! Você deu três voltas no ar. Ele deu quatro, de alegria.', '“Peguei! Agora está com você!”'][lies++ % 2]); hint = 7; }
        go('strike', 0.5);
        lost = true;
        cool = pause(1.4, 2.2);
        winded = 1.2;
      } else if (clock >= length) { go('strike', 0.5); lost = true; cool = pause(1.4, 2.2); winded = 1.2; if (hint <= 0) { say(['O vento cansou. Ele parou, ajeitou o gorro e procurou uma pedrinha.', '“Está vendo? Ele não sabe esperar”, disse o Saci, sem sair do lugar.'][bites++ % 2]); hint = 8; } }
      return;
    }
    brawl(f, dt, () => fan(f, 3, 0.15, 0.04, 1.5), { walk: WALK * 1.1, near: 13, rest: [1.8, 2.8], wind: 0.95, trick: () => { if (tamed || ++round % 3) return false; twist(); return true; } });
  }

  // --- Rán: she keeps whatever falls into the sea. ---
  /** Casts the net at the hero, with the hole where there is room to fly. Where there is none, she leaps to another place first. */
  function cast(f: Figure) {
    if (!sees(f)) return false;
    const n = netting;
    n.yaw = Math.atan2(chest.x - f.feet.x, chest.z - f.feet.z);
    n.way.set(Math.sin(n.yaw), 0, Math.cos(n.yaw));
    n.height = Math.max(f.feet.y + NET.tall / 2 - 0.6, chest.y - 1);
    const flat = Math.hypot(chest.x - f.feet.x, chest.z - f.feet.z), first = Math.floor(Math.random() * 4);
    for (let i = 0; i < 4; i++) {
      const k = (first + i) % 4;
      n.sx = k & 1 ? 1 : -1; n.sy = k & 2 ? 1 : -1;
      hole(f, Math.max(flat, 8), spot);
      if (combat.blocked(spot, 2) || spot.y - floor(spot.x, spot.z, spot.y) < NET.gap - 0.5) continue;
      const d = to.subVectors(spot, f.position).length();
      if (city.raycast(f.position, to.divideScalar(d), d)) continue;
      n.off = 3;
      n.before = -1;
      velocity.set(0, 0, 0);
      go('dash', UNFOLD + NET_REACH / (NET_SPEED * level.speed));
      if (lies++ % 3 === 0) { say(['Ela jogou a rede, e a rede abriu maior que uma casa!', '“Quietinho, que eu nunca errei.”'][(lies >> 2) % 2]); hint = 6; }
      return true;
    }
    if (!landing()) return false;
    from.copy(f.feet);
    go('leap', LEAP_TIME);
    return true;
  }
  /** Where the hole is when the net is `off` metres from her. */
  function hole(f: Figure, off: number, out: THREE.Vector3) {
    const n = netting, x = n.sx * NET.x;
    return out.set(f.feet.x + n.way.x * off + n.way.z * x, n.height + n.sy * NET.y, f.feet.z + n.way.z * off - n.way.x * x);
  }
  function angler(f: Figure, dt: number) {
    dry -= dt;
    if (act === 'stun') {
      settle(f, dt);
      if (Math.random() < dt * 9) combat.particles.emit(f.feet.x + rand(3), f.feet.y + 2 + rand(3), f.feet.z + rand(3), rand(1), 2, rand(1), 1.1, 0.4, 0xf2fbfa, 1);
      if (clock < length) return;
      say(['Ela saiu do meio dos nós, um por um. “Isso nunca aconteceu. Você não viu nada.”', '“Quem foi que fez um nó desses?” Foi ela.'][bites++ % 2]);
      go('strike', 0.6);
      cool = pause(1.2, 1.8);
      dry = 2;
      return;
    }
    if (act === 'dash') {
      settle(f, dt);
      const n = netting;
      n.off = 3 + Math.max(0, clock - UNFOLD * 0.8) * NET_SPEED * level.speed;
      const x = chest.x - f.feet.x, z = chest.z - f.feet.z, ahead = x * n.way.x + z * n.way.z - n.off;
      if (n.before > 0 && ahead <= 0) {
        const u = x * n.way.z - z * n.way.x, v = chest.y - n.height;
        if (Math.hypot(u - n.sx * NET.x, v - n.sy * NET.y) < NET.gap + 0.2) {
          dry = 2.5;
          puff(spot.copy(f.feet).setY(f.feet.y + 3), 0xf2fbfa, 60);
          say(['A rede voltou vazia, e ela puxou com toda a força. Ficou enrolada da cabeça aos pés!', '“Peguei! Pesado, este! …Sou eu.”', '“QUEM furou a minha rede?” Ninguém. Faz mil anos que ela está assim.'][round++ % 3]);
          hint = 6;
          go('stun', KNOTTED);
          return;
        }
        if (Math.abs(u) < NET.wide / 2 && Math.abs(v) < NET.tall / 2) {
          strike(NETTED);
          hero.velocity.copy(n.way).multiplyScalar(-14);
          puff(chest, 0xe6d3a0, 24);
          if (hint <= 0) { say(['Você ficou preso! Ela puxou, olhou bem e soltou. “Pequeno. Volte quando crescer.”', '“Caiu na rede…” Ela sacudiu tudo, e você caiu junto com um guarda-chuva.', 'A corda segurou você. Mas um pedaço da rede passou sem encostar em nada.'][frights++ % 3]); hint = 8; }
          go('strike', 0.6);
          cool = pause(1.3, 2);
          dry = 3;
          return;
        }
      }
      n.before = ahead;
      if (clock >= length) { go('strike', 0.5); cool = pause(1.2, 1.9); dry = 3; if (hint <= 0) { say('A rede passou longe. Ela recolheu, contou as malhas e franziu a testa.'); hint = 9; } }
      return;
    }
    brawl(f, dt, () => { fan(f, 4, 0.15, 0.045, 1.9); puff(f.position, 0xbfeef0, 8); }, { near: 15, rest: [1.2, 1.9], wind: 0.9, trick: () => { if (dry > 0 || ++meals % 2) return false; return cast(f); } });
  }

  // --- Garm: the best guard there is, but for one thing. ---
  /** Throws the ball away from the hero, to where the dog can go and fetch it. */
  function throwBall() {
    const { from: start, to: end } = pitch, b = toy!, yaw = Math.atan2(b.feet.x - hero.position.x, b.feet.z - hero.position.z);
    start.copy(b.feet);
    end.copy(b.feet);
    search: for (const far of [20, 15, 10, 7]) for (const turn of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4]) {
      const x = b.feet.x + Math.sin(yaw + turn) * far, z = b.feet.z + Math.cos(yaw + turn) * far;
      if (!contains(INNER, x, z)) continue;
      const y = floor(x, z, b.feet.y + 1.5);
      if (y < 0 || Math.abs(y - b.feet.y) > 1.5 || combat.blocked(spot.set(x, y + 2.4, z), 2.4)) continue;
      const d = to.subVectors(spot, b.position).length();
      if (city.raycast(b.position, to.divideScalar(d), d)) continue;
      end.set(x, y, z);
      break search;
    }
    pitch.t = 0;
    ballIs = 'air';
    b.reload = Infinity;
    puff(b.position, 0xd6f24a, 24);
  }
  /** A new place for the ball, near the hero. */
  function dropBall() {
    if (!toy) return;
    if (landing()) toy.feet.copy(aimed); else toy.feet.copy(boss.feet);
    toy.position.copy(toy.feet).y += TOY;
    ballIs = 'still';
  }
  /** The ball, every frame of the duel: it lies, flies or hangs from his mouth. */
  function roll(f: Figure, dt: number) {
    const b = toy!;
    b.reload -= dt;
    if (ballIs === 'air') {
      pitch.t = Math.min(1, pitch.t + dt / IN_AIR);
      const t = pitch.t, hop = t < 0.6 ? t / 0.6 : (t - 0.6) / 0.4; // one bounce on the way
      b.feet.lerpVectors(pitch.from, pitch.to, t);
      b.position.copy(b.feet).y += TOY + (t < 0.6 ? 6 : 2.2) * 4 * hop * (1 - hop);
      if (t >= 1) ballIs = 'still';
    } else if (ballIs === 'mouth') { onBody(f, [0, 1.52, 1.72], b.position); b.feet.set(b.position.x, f.feet.y, b.position.z); }
    else if (act !== 'dash' && act !== 'stun' && Math.hypot(b.feet.x - chest.x, b.feet.z - chest.z) > 48) { puff(b.position, 0xd6f24a, 12); dropBall(); if (hint <= 0) { say('Ele empurrou a bola com o focinho para mais perto de você. Sem querer. Claro.'); hint = 9; } }
  }
  function mutt(f: Figure, dt: number) {
    roll(f, dt);
    if (act === 'stun') {
      settle(f, dt);
      face(f, dt, 1);
      if (Math.random() < dt * 3) combat.particles.emit(f.feet.x + rand(1.5), f.feet.y + 3, f.feet.z + rand(1.5), rand(0.6), 2.4, rand(0.6), 1.3, 0.5, 0xff8fa6, 1);
      if (clock < length) return;
      toy!.reload = DROOL;
      say(['Ele lembrou que está de serviço e levantou num pulo. “AU!”', 'Ele sacudiu a baba, em cima de você, e voltou para o posto. “AU.”'][bites++ % 2]);
      go('strike', 0.6);
      cool = pause(1.2, 1.8);
      return;
    }
    if (ballIs === 'air' && act !== 'dash' && act !== 'leap') { velocity.set(0, 0, 0); chase = 0; go('dash', GIVE_UP * 2); }
    if (act === 'dash') {
      chase += dt;
      const back = ballIs === 'mouth', goal = back ? chest : toy!.feet, flat = Math.hypot(goal.x - f.feet.x, goal.z - f.feet.z);
      if (flat > (back ? 7 : 3.6) && chase < GIVE_UP) {
        const was = clock;
        stride(f, dt, FETCHING * level.speed, back ? 7 : 3.4, 7, goal);
        act = 'dash';
        clock = was;
        return;
      }
      settle(f, dt);
      if (ballIs === 'air' && chase < GIVE_UP) return; // it is still coming down
      if (!back) { ballIs = 'mouth'; chase = 0; if (hint <= 0) { say('Pegou! E lá vem ele, com a boca cheia e o rabo a mil.'); hint = 5; } return; }
      // He lays it down beside him, and himself next to it.
      ballIs = 'still';
      onBody(f, [1.35, 0, 0.7], toy!.feet).y = f.feet.y;
      if (combat.blocked(spot.copy(toy!.feet).setY(f.feet.y + 2.4), 1.4)) onBody(f, [-1.35, 0, 0.7], toy!.feet).y = f.feet.y;
      toy!.position.copy(toy!.feet).y += TOY;
      say(['Ele largou a bola e rolou no chão, de barriga para cima! O maior cão de guarda do mundo.', 'Barriga para cima, língua de fora, chaves tilintando. Ninguém está na porta.', '“Au?” De novo? Ele está pedindo de novo!'][round++ % 3]);
      hint = 6;
      go('stun', BELLY);
      return;
    }
    brawl(f, dt, (flat, up) => {
      if (flat < 11 && up < 6) quake(f.feet); else fan(f, 3, 0.16, 0.05, 2.1); // a bark you can see
      puff(onBody(f, [0, 1.6, 1.3], spot), 0xffe9c0, 14);
    }, { near: 10, rest: [1.2, 2], wind: 0.8, walk: WALK * 1.2 });
  }

  /** A free place in sight of a villain, some metres from `base` and away from the others of its kind. */
  function roomFor(f: Figure, base: THREE.Vector3, angle: number, radii: number[], out: THREE.Vector3, others: THREE.Vector3[]) {
    for (const r of radii) for (const lean of [0, 0.35, -0.35, 0.7, -0.7]) {
      const x = base.x + Math.sin(angle + lean) * r, z = base.z + Math.cos(angle + lean) * r;
      if (!contains(INNER, x, z)) continue;
      const y = floor(x, z, base.y + 1);
      if (y < 0 || Math.abs(y - base.y) > 2 || combat.blocked(spot.set(x, y + 2.4, z), 1.6) || others.some((at) => at !== out && at.distanceTo(spot) < 7)) continue;
      const d = to.subVectors(spot, f.position).length();
      if (city.raycast(f.position, to.divideScalar(d), d)) continue;
      return out.set(x, y, z);
    }
    return out.copy(landing() ? aimed : base);
  }
  // --- Nótt: there is always a corner left for her. ---
  /** Sets the lanterns around a place, and her horse near by. */
  function plant(f: Figure) {
    const turn = Math.random() * 6.3, base = f.feet.clone(), others = lamps.map((l) => l.at);
    for (const l of lamps) l.at.set(1e4, 0, 1e4);
    lamps.forEach((l, i) => { l.lit = 0; roomFor(f, base, turn + (i * Math.PI * 2) / 3, [13, 11, 15, 9, 17, 20], l.at, others); });
    roomFor(f, base, turn + Math.PI / 3, [7, 9, 11, 6], horse, others);
    wick = SNUFF;
  }
  const shining = () => lamps.filter((l) => l.lit > 0);
  function night(f: Figure, dt: number) {
    if (act === 'stun') {
      settle(f, dt);
      face(f, dt, 1.5);
      if (Math.random() < dt * 12) combat.particles.emit(f.feet.x + rand(2), f.feet.y + 1 + rand(1), f.feet.z + rand(2), rand(0.5), 2.2, rand(0.5), 1.5, 0.45, [0xffc35e, 0xf08aa6, 0x9a7be0][Math.floor(Math.random() * 3)], 1);
      if (clock < length) return;
      for (const l of lamps) { l.lit = 0; puff(spot.copy(l.at).setY(l.at.y + LAMP_TALL), 0x3a3560, 10); }
      wick = SNUFF;
      say(['Ela soprou de leve, e os três se apagaram juntos. O manto fechou sem barulho.', '“Que clareza. Chega, por hoje.” E ficou escuro outra vez.'][bites++ % 2]);
      go('strike', 0.6);
      cool = pause(1.2, 1.8);
      return;
    }
    // Whoever goes by lights them.
    for (const l of lamps) if (l.lit <= 0 && act !== 'leap' && Math.hypot(chest.x - l.at.x, chest.z - l.at.z) < LAMP_REACH && chest.y > l.at.y - 0.5 && chest.y < l.at.y + 8) {
      if (!shining().length) wick = SNUFF;
      l.lit = ++sparks;
      puff(spot.copy(l.at).setY(l.at.y + LAMP_TALL), 0xffd27a, 30);
      const n = shining().length;
      if (n < 3) { if (hint <= 4) { say(n === 1 ? ['Você passou perto, e o lampião se acendeu sozinho!', 'Uma luz. Ela deu um passo para o lado de lá.'][frights++ % 2] : ['Mais uma luz! A sombra dela ficou bem menor.', '“Hum.” Ela puxou o manto mais para perto.'][frights++ % 2]); hint = 6; } }
      else {
        say(['Não sobrou sombra em canto nenhum! O manto se abriu, e lá dentro… é de manhã!', 'De um lado, do outro e de trás! O manto se abriu, da cor do amanhecer.', '“Ah. Já é dia?” O manto se abriu.'][round++ % 3]);
        hint = 6;
        velocity.set(0, 0, 0);
        go('stun', DAYBREAK);
        return;
      }
    }
    if (act === 'dash') { // she puts one out, as one does a candle at bedtime
      settle(f, dt);
      face(f, dt, 5, snuffed.at);
      if (clock < length) return;
      if (snuffed.lit > 0) { snuffed.lit = 0; puff(spot.copy(snuffed.at).setY(snuffed.at.y + LAMP_TALL), 0x3a3560, 16); }
      wick = SNUFF / level.speed;
      if (hint <= 0) { say(['Ela apagou o lampião com dois dedos. “Economia, meu bem.”', 'Fffu. Apagou. Ela nem se apressou.'][lies++ % 2]); hint = 9; }
      go('walk');
      return;
    }
    const lit = shining();
    if (lit.length && act !== 'leap' && (wick -= dt) <= 0 && (act === 'walk' || act === 'idle')) { snuffed = lit.reduce((a, b) => (a.lit < b.lit ? a : b)); go('dash', 0.9); return; }
    if (act === 'walk' && Math.min(...lamps.map((l) => Math.hypot(l.at.x - chest.x, l.at.z - chest.z))) > 42) { plant(f); for (const l of lamps) puff(l.at, 0x3a2f86, 14); if (hint <= 0) { say('Os lampiões vieram atrás dela, devagar, um por um.'); hint = 9; } }
    brawl(f, dt, (flat, up) => { if (flat < 9 && up < 5) quake(f.feet); else fan(f, 4, 0.14, 0.045, 1.7); puff(f.position, 0xfff6d8, 8); }, { near: 13, rest: [1.4, 2.2], wind: 0.95 });
  }

  // --- Surt: he may leave when somebody takes over. ---
  /** The worn circle, beside him. */
  function setPost(f: Figure) {
    const first = Math.random() * 6.3;
    for (const r of [6.5, 8, 5.5, 10, 12]) for (let i = 0; i < 12; i++) {
      const a = first + (i * Math.PI) / 6, x = f.feet.x + Math.sin(a) * r, z = f.feet.z + Math.cos(a) * r;
      if (!contains(INNER, x, z)) continue;
      const y = floor(x, z, f.feet.y + 1);
      if (y < 0 || Math.abs(y - f.feet.y) > 0.8 || combat.blocked(spot.set(x, y + POST, z), POST - 0.4)) continue;
      const d = to.subVectors(spot, f.position).length();
      if (city.raycast(f.position, to.divideScalar(d), d)) continue;
      return void post.set(x, y, z);
    }
    post.copy(landing() ? aimed : f.feet);
  }
  /** Embers that come down on the circle: each shows where it is going to fall. */
  function sprinkle(dt: number, on: boolean) {
    if (on && (ember -= dt) <= 0) {
      const c = cinders.find((x) => x.t <= 0);
      ember = 1.3 / level.speed;
      if (c) { c.t = SPARK_FALL; c.at.set(chest.x, post.y, chest.z); }
    }
    for (const c of cinders) if (c.t > 0 && (c.t -= dt) <= 0) {
      puff(spot.copy(c.at).setY(c.at.y + 0.4), 0xff7a1a, 14);
      if (Math.hypot(chest.x - c.at.x, chest.z - c.at.z) < SPARK_WIDE && chest.y < c.at.y + 4) strike(0.06);
    }
  }
  const standing = () => Math.hypot(hero.position.x - post.x, hero.position.z - post.z) < POST && hero.position.y < post.y + 1.8 && hero.position.y > post.y - 1;
  function watchman(f: Figure, dt: number) {
    if (act === 'stun') {
      sprinkle(dt, false);
      settle(f, dt);
      if (Math.random() < dt * 8) combat.particles.emit(f.feet.x + rand(1.6), f.feet.y + 1 + rand(0.5), f.feet.z + rand(1.6), rand(0.4), 1.8, rand(0.4), 1.4, 0.3, 0xff9a4a, 1);
      if (clock < length) return;
      say(['Ele se levantou devagar. “Obrigado. Agora sou eu. É sempre eu.”', '“Quanto tempo foi? Um século?” Quase. Ele voltou para o posto.'][bites++ % 2]);
      duty = 0;
      go('strike', 0.6);
      cool = pause(1.4, 2);
      return;
    }
    const here = standing() && act !== 'leap';
    sprinkle(dt, here && act === 'dash');
    if (act === 'dash') { // somebody is standing there: he watches, and forgets to fight
      settle(f, dt);
      face(f, dt, 2);
      if (!here) { duty = Math.max(0, duty - dt * 0.8); if ((astray += dt) > 1.6) { go('walk'); cool = pause(0.8, 1.4); if (hint <= 0) { say('O lugar ficou vazio, e ele suspirou. “Eu sabia. Fico eu.”'); hint = 8; } } return; }
      astray = 0;
      const was = duty;
      duty += dt;
      if (was < WATCH / 2 && duty >= WATCH / 2) { say(['Ele olhou para você. Olhou para o posto. Olhou para você.', '“Você… vai ficar aí?” A ponta da espada baixou um pouco.'][lies++ % 2]); hint = 4; }
      if (duty < WATCH) return;
      say(['Tem alguém no posto. Então… ele pode se sentar. Pela primeira vez. O chão tremeu de alívio.', '“Se você fica… eu vou só… um minutinho.” E se sentou. Cada golpe solta uma casca de carvão velho.', 'Ele se sentou com a espada no colo e fechou os olhos.'][round++ % 3]);
      hint = 6;
      go('stun', SEATED_DOWN);
      return;
    }
    duty = Math.max(0, duty - dt * 0.4);
    if (here && (act === 'walk' || act === 'idle')) { astray = 0; ember = 1.1; velocity.set(0, 0, 0); go('dash', 99); if (hint <= 4) { say('Você parou no lugar gasto do chão. Ele ficou olhando.'); hint = 4; } return; }
    const leaping = act === 'leap';
    brawl(f, dt, (flat, up) => { if (flat < 12 && up < 6) quake(f.feet); else fan(f, 4, 0.15, 0.045, 1.9); puff(f.position, 0xff7a1a, 10); }, { walk: 0, near: 0, rest: [1.5, 2.4], wind: 1.05 });
    if (leaping && act !== 'leap') { setPost(f); if (hint <= 0) { say('Onde ele para, o chão já está gasto. Como se ele sempre tivesse estado ali.'); hint = 9; } }
  }

  // --- The Alamoa: she lights everybody, and nobody ever lit her. ---
  /** Stands the mirrors around her. */
  function furnishBall(f: Figure) {
    const turn = Math.random() * 6.3, base = f.feet.clone(), others = mirrors.map((m) => m.at);
    for (const at of others) at.set(1e4, 0, 1e4);
    mirrors.forEach((m, i) => { m.lit = 0; roomFor(f, base, turn + (i * Math.PI * 2) / 3, [9, 8, 11, 7, 13], m.at, others); });
  }
  /** Follows the hero with the lamp; returns the mirror the light falls on, if it does before it gets to them. */
  function shine(f: Figure, dt: number) {
    onBody(f, LAMP_AT, beam.from);
    to.subVectors(chest, beam.from);
    const far = to.length(), late = clock < 0.9 ? 6 : 1.5 * level.speed, turn = Math.atan2(to.x, to.z), tilt = Math.asin(to.y / far);
    beam.yaw += THREE.MathUtils.clamp(Math.atan2(Math.sin(turn - beam.yaw), Math.cos(turn - beam.yaw)), -late * dt, late * dt);
    beam.pitch += THREE.MathUtils.clamp(tilt - beam.pitch, -late * dt, late * dt);
    beam.way.set(Math.sin(beam.yaw) * Math.cos(beam.pitch), Math.sin(beam.pitch), Math.cos(beam.yaw) * Math.cos(beam.pitch));
    beam.on = to.dot(beam.way) > 0 && beam.way.angleTo(to) < 1.7 / Math.max(6, far);
    beam.reach = far + 5;
    const wall = city.raycast(beam.from, beam.way, beam.reach);
    if (wall) { beam.reach = wall.distance; if (wall.distance < far - 1) beam.on = false; }
    for (const m of mirrors) {
      const x = m.at.x - beam.from.x, z = m.at.z - beam.from.z, s = Math.sin(beam.yaw), c = Math.cos(beam.yaw), along = x * s + z * c, d = along / Math.cos(beam.pitch);
      if (along < 1.5 || Math.abs(x * c - z * s) > MIRROR.half || d > beam.reach || d > far - 0.8) continue;
      const y = beam.from.y + d * beam.way.y - m.at.y;
      if (y < 0.3 || y > MIRROR.tall) continue;
      beam.reach = d;
      beam.on = false;
      return m;
    }
    return null;
  }
  function limelight(f: Figure, dt: number) {
    for (const m of mirrors) if (m.lit > 0 && act !== 'stun') m.lit = Math.max(0, m.lit - dt * 0.6);
    if (act === 'stun') {
      settle(f, dt);
      face(f, dt, 5, seen.at);
      if (Math.random() < dt * 8) combat.particles.emit(f.feet.x + rand(1.5), f.feet.y + 3 + rand(1.5), f.feet.z + rand(1.5), rand(0.3), 0.6, rand(0.3), 1.2, 0.3, 0xfff3c0, 1);
      if (clock < length) return;
      seen.lit = 0;
      say(['Ela piscou, deu um passo para trás e apagou um pouquinho. “Onde é que eu estava? Ah, sim. No centro do palco.”', '“Intervalo encerrado!” Ela virou luz outra vez.'][bites++ % 2]);
      go('strike', 0.6);
      cool = pause(1.2, 1.8);
      return;
    }
    if (act === 'dash') {
      settle(f, dt);
      const glass = shine(f, dt);
      face(f, dt, 3);
      if (clock < 0.9) return;
      if (glass) {
        glass.lit += dt * 1.6;
        if (glass.lit >= GLANCE) {
          seen = glass;
          glass.lit = 1;
          puff(spot.copy(glass.at).setY(glass.at.y + 3), 0xfff3c0, 40);
          say(['A luz bateu no espelho e voltou. Ela parou. “Quem… quem é aquela moça linda?”', '“Um momento. Este cabelo está assim desde que século?”', 'Ela se viu inteira, da lanterna até a barra do vestido. “Ninguém me contou.”'][round++ % 3]);
          hint = 6;
          velocity.set(0, 0, 0);
          go('stun', VANITY);
          return;
        }
      }
      if (beam.on && (scald += dt) > 0.5) {
        scald = 0;
        strike(DAZZLE);
        puff(chest, 0xfff3c0, 8);
        if (hint <= 0) { say(['A luz não larga você! “Aí está! O meu ajudante de palco!”', '“Não fuja do holofote, querido. Todo mundo quer um.”', 'É luz demais! Não dá para ver nada além dela.'][frights++ % 3]); hint = 8; }
      }
      if (clock >= length) { go('strike', 0.5); cool = pause(1.1, 1.7); }
      return;
    }
    if (act === 'walk' && Math.min(...mirrors.map((m) => Math.hypot(m.at.x - chest.x, m.at.z - chest.z))) > 42) { furnishBall(f); for (const m of mirrors) puff(m.at, 0xf2c25a, 14); if (hint <= 0) { say('Os espelhos do salão vieram atrás dela, rangendo as rodinhas.'); hint = 9; } }
    brawl(f, dt, () => { fan(f, 4, 0.15, 0.045, 1.8); puff(f.position, 0xfff3c0, 8); }, { near: 14, rest: [1.2, 1.9], wind: 0.9, trick: () => {
      if (++meals % 2 === 0) return false;
      onBody(f, LAMP_AT, beam.from);
      beam.yaw = Math.atan2(chest.x - beam.from.x, chest.z - beam.from.z);
      beam.pitch = scald = 0;
      velocity.set(0, 0, 0);
      go('dash', LIMELIGHT);
      if (lies++ % 3 === 0) { say(['Ela ergueu a lanterna. “E agora, com vocês… EU!”', '“Luz! …Eu mesma faço.”'][(lies >> 2) % 2]); hint = 5; }
      return true;
    } });
  }

  // --- Barba Ruiva: a new man every day, as long as he is in the water. ---
  const inWater = (f: Figure) => Math.hypot(f.feet.x - puddle.x, f.feet.z - puddle.z) < PUDDLE;
  /** Puts the puddle under him, with a new age. */
  function flood(f: Figure) { puddle.copy(f.feet); wet = 1; puff(spot.copy(f.feet).setY(f.feet.y + 0.6), 0x9fe8ff, 30); }
  /** Drips on the ground: less and less while he dries. */
  function drip(f: Figure, dt: number) { if (Math.random() < dt * 26 * wet) combat.particles.emit(f.feet.x + rand(1.1), f.feet.y + 1.5 + Math.random() * 2, f.feet.z + rand(1.1), 0, -2.5, 0, 0.5, 0.22, 0x9fe8ff, 0.2); }
  function hugger(f: Figure, dt: number) {
    const flat = Math.hypot(chest.x - f.feet.x, chest.z - f.feet.z), up = hero.position.y - f.feet.y;
    if (act === 'stun') {
      settle(f, dt);
      face(f, dt, 1.5);
      if (Math.random() < dt * 5) combat.particles.emit(f.feet.x + rand(1.2), f.feet.y + 3.4, f.feet.z + rand(1.2), rand(1), 0.8, rand(1), 1.4, 0.25, 0xff7a3a, 0);
      if (clock < length) return;
      say(['“Água! Água! Que sede!” Ele saiu correndo, segurando o pompom com as duas mãos.', 'Ele tapou a barba, vermelho de vergonha. “Não olha! Não olha!” E correu.'][bites++ % 2]);
      go('dash', 9);
      return;
    }
    drip(f, dt);
    if (act === 'leap') {
      arc(f);
      face(f, dt, 5);
      if (clock < length) return;
      if (!inWater(f)) quake(f.feet);
      go('strike', 0.5);
      cool = pause(1, 1.6);
      return;
    }
    if (inWater(f)) {
      const was = wet;
      wet = Math.min(1, wet + dt * 1.6);
      if (act === 'dash' && Math.hypot(f.feet.x - puddle.x, f.feet.z - puddle.z) < 2) { // home, and somebody else already
        wet = 1;
        age = (age + 1) % 3;
        puff(f.position, 0x9fe8ff, 40);
        if (was < 0.9 && hint <= 4) { say(['TCHIBUM! Saiu da poça um menino. Do mesmo tamanho. “Vamos brincar?”', 'TCHIBUM! Saiu da poça um homem feito, torcendo a barba. “Onde é que eu parei?”', 'TCHIBUM! Saiu da poça um velhinho enorme. “No meu tempo, as pessoas se abraçavam.”'][age]); hint = 6; }
        go('strike', 0.6);
        cool = pause(1, 1.6);
        return;
      }
    } else if (act !== 'dash' && (wet = Math.max(0, wet - dt / DRYING)) === 0) {
      say(['POF! A barba secou e estufou inteira. Ele tentou se esconder atrás dela.', 'POF! Virou um pompom. “Não ri. Por favor, não ri.” O sapo está rindo.', 'POF! Sem água, sem força. Ele se sentiu… fofo.'][round++ % 3]);
      hint = 6;
      velocity.set(0, 0, 0);
      puff(f.position, 0xff7a3a, 30);
      go('stun', PUFFED);
      return;
    }
    if (act === 'dash') {
      stride(f, dt, 13 * level.speed, 0, 7, puddle);
      act = 'dash';
      if (stuck > 0.5 || clock > length) { from.copy(f.feet); aimed.copy(puddle); stuck = 0; age = (age + 1) % 3; go('leap', LEAP_TIME); }
      return;
    }
    if (act === 'aim') {
      face(f, dt, 4);
      settle(f, dt);
      if (clock < length) return;
      if (f.position.distanceTo(chest) < 6.2) { strike(0.09); puff(chest, 0x9fe8ff, 26); say(['Um abraço! Você ficou encharcado. “Mais um! Mais um!”', 'Que abraço apertado! Tem peixe na sua armadura.', '“Isso! Assim! Ninguém mais me abraça!”'][lies++ % 3]); hint = 6; }
      else fan(f, 3, 0.16, 0.045, 1.8);
      go('strike', 0.5);
      return;
    }
    if (act === 'strike') { settle(f, dt); if (clock >= length) { go('walk'); cool = pause(1.6, 2.4); } return; }
    if (Math.hypot(chest.x - puddle.x, chest.z - puddle.z) > 75 && landing()) { from.copy(f.feet); go('leap', LEAP_TIME); puddle.copy(aimed); wet = 1; if (hint <= 0) { say('A poça foi atrás. Poça não anda. Essa anda.'); hint = 9; } return; }
    const after = flat < FAREWELL && up < 16;
    if (!after && inWater(f)) face(f, dt, 2); else stride(f, dt, (after ? 6.5 : 9) * level.speed, after ? 3.6 : 0.5, 4, after ? undefined : puddle);
    if (after && !inWater(f) && hint <= 0) { say(['Ele vem atrás de você, de braços abertos. “Só um abraço! Um!”', '“Espera! Eu vou junto!” Ele deixou uma trilha de pingos pela rua.', 'Está pingando cada vez menos. E nem reparou.'][meals++ % 3]); hint = 8; }
    if (stuck > 0.8 && after && landing()) { from.copy(f.feet); stuck = 0; go('leap', LEAP_TIME); return; }
    if ((cool -= dt) > 0) return;
    if (!sees(f)) cool = 0.5;
    else if (flat < 5.5 && up < 5) go('aim', 0.75);
    else if (flat < 44 && up < 22) go('aim', 0.9);
    else cool = 0.5;
  }

  // --- Maria Caninana: in by one hatch, out by another. ---
  /** Opens the hatches around a place. */
  function fitHatches(f: Figure) {
    const turn = Math.random() * 6.3, base = f.feet.clone(), others = hatches.map((h) => h.at);
    for (const at of others) at.set(1e4, 0, 1e4);
    hatches.forEach((h, i) => { h.shake = 0; roomFor(f, base, turn + (i * Math.PI * 2) / HATCHES, [9, 11, 7, 13, 15], h.at, others); });
  }
  const lidOf = (h: (typeof hatches)[number]) => Math.hypot(hero.position.x - h.at.x, hero.position.z - h.at.z);
  /** Into the nearest hatch. */
  function duck(f: Figure) {
    const h = hatches.reduce((a, b) => (a.at.distanceTo(f.feet) < b.at.distanceTo(f.feet) ? a : b));
    from.copy(f.feet);
    aimed.copy(h.at);
    velocity.set(0, 0, 0);
    sinking = true;
    out = hatches.filter((x) => x !== h)[Math.floor(Math.random() * (HATCHES - 1))];
    go('leap', 0.6);
  }
  function wedge(f: Figure) {
    f.feet.copy(out.at);
    f.radius = LOOKS.caninana.radius;
    out.shake = 0;
    puff(spot.copy(out.at).setY(out.at.y + 1), 0xbff2ff, 40);
    say(['TOC! A tampa bateu na cabeça dela. “Ei! Quem é que fica parado numa PORTA?”', 'POC! Metade saiu, metade não. “Me empurra! Não, me puxa! Não, ESPERA!”', 'CLANC! Entalada! “Isso não vale! Ninguém nunca me esperou aqui!”'][round++ % 3]);
    hint = 6;
    go('stun', WEDGED);
  }
  function hatcher(f: Figure, dt: number) {
    ashore -= dt;
    if (act === 'stun') {
      f.feet.y = out.at.y - LOOKS.caninana.size * 0.8;
      face(f, dt, 3);
      if (Math.random() < dt * 7) combat.particles.emit(f.feet.x + rand(1.6), out.at.y + 0.6, f.feet.z + rand(1.6), rand(1), 2.4, rand(1), 0.8, 0.3, 0xbff2ff, 0.3);
      if (clock < length) return;
      f.feet.copy(out.at);
      say(['PLOP! Ela se soltou. “Eu ia sair AGORA mesmo.”', 'PLOP! “Não conte para o Honorato. Ele vai rir com educação.”'][bites++ % 2]);
      quake(f.feet);
      go('strike', 0.6);
      cool = pause(1, 1.6);
      ashore = 1.5;
      return;
    }
    if (act === 'dash') { // below the street
      f.feet.copy(out.at);
      const left = length - clock, h = out;
      if (left > BUBBLES) return;
      if (h.shake === 0 && hint <= 4) { say(['A água está borbulhando numa das tampas…', 'Glub, glub. De qual delas vem esse barulho?', 'Uma tampa começou a tremer.'][lies++ % 3]); hint = 4; }
      h.shake = 1 - left / BUBBLES + 0.05;
      if (Math.random() < dt * 40) combat.particles.emit(h.at.x + rand(HATCH), h.at.y + 0.4, h.at.z + rand(HATCH), rand(0.5), 2.5 + rand(1.5), rand(0.5), 0.7, 0.35, 0xbff2ff, 0.4);
      if (hero.landed > THUD && lidOf(h) < ON_LID && Math.abs(hero.position.y - h.at.y) < 2) { wedge(f); return; }
      if (left > 0) return;
      if (lidOf(h) < HATCH + 0.7 && hero.position.y < h.at.y + 1.6 && hero.position.y > h.at.y - 1) { wedge(f); return; }
      h.shake = 0;
      f.feet.copy(h.at);
      f.radius = LOOKS.caninana.radius;
      f.yaw = Math.atan2(chest.x - h.at.x, chest.z - h.at.z);
      puff(spot.copy(h.at).setY(h.at.y + 1.5), 0xbff2ff, 50);
      quake(f.feet);
      if (hint <= 4) { say(['“Surpresa!” Ela saiu por outra tampa, molhando tudo.', '“Achou que era aquela? Eu também!”', '“Tcharam! Sempre tem outra saída!”'][frights++ % 3]); hint = 7; }
      go('strike', 0.6);
      cool = pause(1, 1.5);
      ashore = 1.4;
      return;
    }
    if (act === 'leap' && sinking) {
      arc(f);
      if (clock < length) return;
      sinking = false;
      puff(spot.copy(f.feet).setY(f.feet.y + 0.8), 0xbff2ff, 30);
      f.radius = 0;
      go('dash', UNDERNEATH);
      return;
    }
    if (act === 'walk' && Math.min(...hatches.map((h) => Math.hypot(h.at.x - chest.x, h.at.z - chest.z))) > 40) { fitHatches(f); for (const h of hatches) puff(h.at, 0xbff2ff, 14); if (hint <= 0) { say('As escotilhas vieram junto. O chão da rua não gostou nada disso.'); hint = 9; } }
    brawl(f, dt, (flat, up) => { if (flat < 9 && up < 5) quake(f.feet); else fan(f, 5, 0.17, 0.045, 1.6); puff(f.position, 0xbff2ff, 8); }, { near: 9, rest: [1.1, 1.8], wind: 0.8, trick: () => {
      if (++meals % 2) return false;
      duck(f);
      return true;
    } });
  }

  // --- The Cobra Grande: a ship with the door open. ---
  function matron(f: Figure, dt: number) {
    if (Math.random() < dt * 5) { onBody(f, act === 'dash' ? [0, 1.3, 0.9] : [0, 2.3, -0.2], spot); combat.particles.emit(spot.x, spot.y, spot.z, rand(0.4), 2, rand(0.4), 1.8, 0.7, 0xe9e4da, 0); }
    if (act === 'stun') {
      settle(f, dt);
      face(f, dt, 1.2);
      if (Math.random() < dt * 14) combat.particles.emit(f.feet.x + rand(3), f.feet.y + 6 + rand(1), f.feet.z + rand(3), rand(1), -1.6, rand(1), 1.8, 0.24, [0xffb63a, 0xe0452e, 0x35c4c0, 0xffffff][Math.floor(Math.random() * 4)], 0.3);
      if (clock < length) return;
      say(['“Já vai? Mas é cedo!” Ela fechou a porta devagarinho.', '“Volte sempre. Volte logo. Volte amanhã.” E levantou a proa.'][bites++ % 2]);
      go('strike', 0.6);
      cool = pause(1.2, 1.8);
      return;
    }
    if (act === 'dash') { // the door is open
      settle(f, dt);
      onBody(f, BOW_LOW, doorstep);
      const near = doorstep.distanceTo(chest);
      if (clock < 1.2 || near > 9) face(f, dt, 1.6);
      if (Math.random() < dt * 16) combat.particles.emit(doorstep.x + rand(1), doorstep.y + rand(0.8), doorstep.z + rand(1), Math.sin(f.yaw) * 2, 0.5, Math.cos(f.yaw) * 2, 0.9, 0.3, 0xffdf94, 1);
      if (clock > 0.6 && near < DOORWAY) { // come in, come in
        guests++;
        puff(doorstep, 0xffdf94, 60);
        hero.velocity.set(Math.sin(f.yaw) * 12, 6, Math.cos(f.yaw) * 12);
        say(['Você entrou! Tinha sopa. A Cobra Grande ficou tão feliz que esqueceu de se defender. Numa janela, a Alamoa aplaudiu. A si mesma, mas aplaudiu.', '“Entrou de novo! E limpou os pés!” Noutra janela, o Barba Ruiva abraçou o vidro.', 'A mesa inteira se levantou para receber você. A Caninana, de quepe, fingiu que não estava olhando.', '“Mais um pratinho?” Todas as janelas aplaudiram juntas.'][Math.min(guests - 1, 3)]);
        hint = 8;
        velocity.set(0, 0, 0);
        go('stun', AT_TABLE);
        return;
      }
      if (clock < length) return;
      if (hint <= 0) { say(['Ninguém entrou. Ninguém nunca entra. Ela suspirou, e saiu fumaça.', '“Está bem. Eu guardo a sopa.” A porta se fechou.'][lies++ % 2]); hint = 8; }
      go('strike', 0.5);
      cool = pause(1, 1.6);
      return;
    }
    brawl(f, dt, (flat, up) => {
      puff(onBody(f, [0, 2.3, -0.2], spot), 0xe9e4da, 14);
      if (flat < 13 && up < 6) quake(f.feet); // the horn
      else fan(f, 5, 0.16, 0.045, 1.8);
    }, { walk: WALK * 0.9, near: 12, turn: TURN * 0.9, wind: 1, rest: [1.2, 1.9], trick: (flat) => {
      if (++meals % 2 || flat > 40) return false;
      velocity.set(0, 0, 0);
      go('dash', WELCOME);
      if (hint <= 4) { say(['Ela abaixou a proa e abriu a porta. Lá dentro, luz, tapete e cheiro de sopa.', '“A mesa está posta.” A porta se abriu até o chão.', 'A porta abriu de novo. Que boca enorme! E… nenhum dente?'][round++ % 3]); hint = 5; }
      return true;
    } });
  }

  // --- Senhor Treze: a perfectly ordinary man. ---
  function inspector(f: Figure, dt: number) {
    const x = chest.x - f.feet.x, z = chest.z - f.feet.z, flat = Math.hypot(x, z), around = Math.atan2(x, z), turn = wrap(around - azimuth);
    azimuth = around;
    tossed -= dt;
    if (act === 'stun') {
      settle(f, dt);
      leaning *= Math.max(0, 1 - dt * 6);
      if (Math.random() < dt * 6) combat.particles.emit(f.feet.x + rand(1.6), f.feet.y + 2.6, f.feet.z + rand(1.6), rand(2), 2, rand(2), 0.8, 0.3, [0xd6322c, 0x3f9a56, 0x3a72c4, 0xf0b429][Math.floor(Math.random() * 4)], 0);
      if (clock < length) return;
      say(['“Quem fica embaixo?” “Eu fiquei ontem!” E lá se foi o casaco, de novo de pé.', 'Eles se empilharam correndo. “Boa noite. Acabei de chegar. Sozinho.”'][bites++ % 2]);
      puff(f.position, 0xf4f7ff, 30);
      sways = swept = undone = 0;
      go('strike', 0.6);
      cool = pause(1.2, 1.8);
      return;
    }
    // How far the hero has gone around him, and which way.
    if (flat < SWAY_NEAR && flat > 1 && Math.abs(turn) < 0.5) {
      if (turn * lean < 0 || !lean) {
        if ((undone += Math.abs(turn)) > 0.18) { lean = Math.sign(turn); swept = undone; undone = 0; counted = false; }
      } else { swept += Math.abs(turn); undone = Math.max(0, undone - Math.abs(turn)); }
      if (!counted && swept > SWEEP) {
        counted = true;
        lull = 0;
        if (++sways > 1) cool = Math.max(cool, 1); // busy keeping his balance
        if (sways > 1) puff(onBody(f, [0, 0.2, 0], spot), 0xf4f7ff, 8 * sways);
        if (sways === 2 && hint <= 5) { say(['“Para a esquerda!” “A esquerda de quem?”', 'O casaco balançou. “Está ventando”, disse a barriga dele.', 'Ele deu um passo para o lado. Depois outro. Depois os dois ao mesmo tempo.'][round++ % 3]); hint = 7; }
      }
    }
    if ((lull += dt) > SWAY_REST) sways = 0;
    // He leans over to where the hero is, more every time.
    const side = Math.sin(around - f.yaw), far = sways ? 0.1 + sways * 0.16 : 0.05;
    leaning += ((lull < 1.4 ? side : Math.sin(clock * 2)) * far - leaning) * Math.min(1, dt * 5);
    if (sways >= SWAYS && act !== 'leap') {
      say(['A torre foi, voltou, foi… e veio abaixo. São TREZE! E um bigode só.', 'Desabaram! “Eu disse esquerda!” “Você disse a SUA esquerda!”', 'Lá veio o monte de novo. O de baixo pediu férias.'][frights++ % 3]);
      hint = 7;
      velocity.set(0, 0, 0);
      quake(f.feet);
      wave.struck = true; // it is snow, not a blow
      puff(onBody(f, [0, 1, 0], spot), 0xf4f7ff, 60);
      go('stun', HEAP);
      return;
    }
    brawl(f, dt, (reach, up) => {
      if (reach < 11 && up < 6) quake(f.feet); // the ladle on the ground
      else fan(f, 3, 0.12, 0.05, 1.5);
    }, { walk: WALK, near: 9, turn: 2.2, wind: 1, rest: [1.4, 2.2] });
  }

  // --- Leppalúði: the laziest giant in the world. ---
  /** Puts the heaps of snow around him. */
  function fitDrifts(f: Figure) {
    const turn = Math.random() * 6.3, base = f.feet.clone(), others = heaps.map((h) => h);
    for (const at of heaps) at.set(1e4, 0, 1e4);
    heaps.forEach((at, i) => roomFor(f, base, turn + (i * Math.PI * 2) / DRIFTS, [10, 12, 8.5, 14, 16], at, others));
    melted = false;
  }
  function lazybones(f: Figure, dt: number) {
    snug -= dt;
    if (act === 'stun') {
      settle(f, dt);
      face(f, dt, 2);
      if (clock < length) return;
      say(['“Já fiquei em pé este ano.” E puxou o sofá da neve com um pé só.', 'Ele achou o sofá, achou a batata e perdeu a vontade de ficar de pé.'][bites++ % 2]);
      melted = true;
      shove = 0;
      if (landing()) { from.copy(f.feet); go('leap', LEAP_TIME); } else go('strike', 0.6);
      return;
    }
    if (act !== 'leap' && (melted || Math.min(...heaps.map((h) => Math.hypot(h.x - f.feet.x, h.z - f.feet.z))) > 30)) { fitDrifts(f); for (const h of heaps) puff(h, 0xf4f7ff, 24); }
    if (act === 'leap') shove = 0;
    if ((idling += dt) > 24 && act === 'walk' && landing()) { idling = 0; melted = true; from.copy(f.feet); go('leap', LEAP_TIME); return; } // the view here is boring
    if (shove > 0.6) { // on its way backwards
      spot.copy(f.feet);
      f.feet.addScaledVector(way, shove * dt);
      city.collide(f.feet, 2.1, 4.6);
      if (!contains(INNER, f.feet.x, f.feet.z)) f.feet.copy(spot);
      shove *= Math.exp(-2 * dt);
      if (Math.random() < dt * 30) combat.particles.emit(f.feet.x + rand(1.4), f.feet.y + 0.2, f.feet.z + rand(1.4), rand(1), 1.5, rand(1), 0.6, 0.3, 0xf4f7ff, 0);
      const heap = heaps.find((h) => Math.hypot(h.x - f.feet.x, h.z - f.feet.z) < INTO);
      if (heap) {
        say(['FUOP! O sofá entrou de costas na neve. Ele olhou em volta, suspirou… e se levantou.', 'O sofá atolou! “Ah, não. Vou ter que usar as pernas.”', 'De novo na neve. “Quem foi que pôs isso aí?” E ficou de pé, de pantufa.'][frights++ % 3]);
        hint = 7;
        shove = idling = 0;
        puff(heap, 0xf4f7ff, 70);
        go('stun', UPRIGHT);
        return;
      }
    }
    brawl(f, dt, () => {
      fan(f, 3, 0.1, 0.05, 1.7);
      if (snug > 0) return;
      shove = 15;
      way.set(f.feet.x - chest.x, 0, f.feet.z - chest.z).normalize();
      if (hint <= 0 && round++ < 4) { say(['A batata foi para um lado e o sofá foi para o outro.', 'Tem esqui embaixo desse sofá. Ele diz que veio assim da loja.'][round % 2]); hint = 8; }
    }, { walk: 0, near: 4, turn: 3, wind: 0.8, rest: [0.9, 1.5] });
    if (act === 'walk' || act === 'idle') { if (Math.hypot(chest.x - f.feet.x, chest.z - f.feet.z) > 30 && landing()) { from.copy(f.feet); go('leap', LEAP_TIME); } }
  }

  // --- The Christmas Cat: not hunting. Noticing. ---
  function fitRinks(f: Figure) {
    const turn = Math.random() * 6.3, base = f.feet.clone();
    for (const at of rinks) at.set(1e4, 0, 1e4);
    rinks.forEach((at, i) => roomFor(f, base, turn + (i * Math.PI * 2) / RINKS, [16, 14, 18, 12, 20], at, rinks));
  }
  function feline(f: Figure, dt: number) {
    if (combat.marks !== noted) { // something of the hero's has just hit something
      noted = combat.marks;
      const { mark } = combat;
      if (Math.abs(mark.y - floor(mark.x, mark.z, mark.y + 0.5)) < 0.8 && Math.abs(mark.y - f.feet.y) < 3 && Math.hypot(mark.x - f.feet.x, mark.z - f.feet.z) < SPY) { glint.copy(mark); teased = GLINT; }
    }
    teased -= dt;
    if (act === 'stun') {
      settle(f, dt);
      f.yaw += reel * dt;
      reel *= Math.exp(-1.3 * dt);
      if (clock < length) return;
      say(['Ele se virou de pé, lambeu a pata e olhou em volta. Ninguém viu nada. Certo?', 'O gato se levantou com dignidade. “Eu quis deitar ali.”'][bites++ % 2]);
      fitRinks(f);
      for (const at of rinks) puff(at, 0xdff4ff, 12);
      teased = 0;
      go('strike', 0.6);
      cool = pause(1.2, 1.8);
      return;
    }
    if (act !== 'leap' && Math.min(...rinks.map((r) => Math.hypot(r.x - f.feet.x, r.z - f.feet.z))) > 38) { fitRinks(f); for (const at of rinks) puff(at, 0xdff4ff, 12); }
    if (spry > 0 && act !== 'leap') { // out of the way
      spry -= dt;
      spot.copy(f.feet);
      f.feet.x += Math.cos(f.yaw) * reel * 13 * dt;
      f.feet.z -= Math.sin(f.yaw) * reel * 13 * dt;
      city.collide(f.feet, 1.8, 4.6);
      if (!contains(INNER, f.feet.x, f.feet.z)) f.feet.copy(spot);
    }
    if (teased > 0 && (act === 'walk' || act === 'idle')) {
      if (hint <= 4 && round++ % 3 === 0) { say(['…O que é aquilo no chão?', 'As pupilas dele viraram dois pratos. O bumbum balançou.', 'Tem um pontinho. TEM UM PONTINHO.'][lies++ % 3]); hint = 7; }
      go('dash', 60);
    }
    if (act === 'dash') {
      const rink = rinks.find((r) => Math.hypot(r.x - f.feet.x, r.z - f.feet.z) < RINK - 0.8);
      if (rink) {
        say(['Gelo! Uma pata para cada lado, uma volta, duas… e a barriga para cima.', 'Ele patinou! Com muita classe nos primeiros dois metros.', 'De novo no gelo! O pontinho não era de confiança.'][frights++ % 3]);
        hint = 7;
        reel = 11;
        spry = teased = 0;
        velocity.set(Math.sin(f.yaw) * 5, 0, Math.cos(f.yaw) * 5);
        puff(f.feet, 0xdff4ff, 40);
        go('stun', SPRAWL);
        return;
      }
      if (teased <= 0) { go('walk'); cool = Math.max(cool, 0.5); return; }
      if ((cool -= dt) <= 0 && sees(f)) { go('aim', 0.85); return; } // he has not forgotten the coat
      stride(f, dt, 11.5 * level.speed, 0.9, 10, glint);
      act = 'dash';
      return;
    }
    brawl(f, dt, (flat, up) => {
      if (flat < 10 && up < 6) quake(f.feet); // a paw, very slowly, as cats push things off tables
      else fan(f, 3, 0.13, 0.05, 1.5);
    }, { walk: 8.5, near: 8, turn: 3.4, wind: 0.85, rest: [1.2, 2] });
  }

  // --- Grýla: she knows who it was. It was all of them. ---
  function matriarch(f: Figure, dt: number) {
    if (act === 'stun') {
      settle(f, dt);
      if (Math.random() < dt * 7) combat.particles.emit(f.feet.x + rand(3), f.feet.y + 1 + Math.random() * 2, f.feet.z + rand(3), rand(1.5), 1.2, rand(1.5), 1.2, 0.35, 0xfff2d2, 0);
      if (clock < length) return;
      say(['Três pontos, um nó, e o remendo voltou para o lugar. “Onde é que eu estava? Ah. VOCÊ.”', 'Ela juntou as listas, lambeu a linha e costurou tudo num instante. Prática.'][bites++ % 2]);
      go('strike', 0.6);
      cool = pause(1.2, 1.8);
      return;
    }
    if (stuffed >= 1 && brimming <= 0 && act === 'walk') { brimming = BRIMMING; go('dash', 60); }
    if (act === 'dash') { // Huff. Puff.
      stride(f, dt, 1.7 * level.speed, 2, 0.5);
      act = 'dash';
      if (Math.random() < dt * 9) puff(onBody(f, [0, 0.1, -0.8], spot), 0xd8cbb4, 2);
      if ((brimming -= dt) > 0) return;
      say('Ela sacudiu o saco, sentou em cima, e coube mais um pouco.');
      hint = 5;
      stuffed = 0.6;
      brimming = 0;
      go('walk');
      cool = 0.8;
      return;
    }
    brawl(f, dt, (flat, up) => {
      if (flat < 10 && up < 6) quake(f.feet); // the spoon, on the ground, for silence
      else fan(f, 3, 0.12, 0.05, 1.5);
    }, { walk: 8, near: 8, turn: 3, wind: 0.95, rest: [1.3, 2.1] });
  }

  // --- The Old Lady: everything made of iron comes to her lap. ---
  function backfire(f: Figure, text: string) {
    velocity.set(0, 0, 0);
    say(text);
    hint = 5;
    for (let i = 0; i < 60; i++) { // spoons, pans and horseshoes, all of them in a hurry
      const a = Math.random() * Math.PI * 2, s = 8 + Math.random() * 12;
      combat.particles.emit(f.position.x + Math.cos(a), f.position.y + rand(1), f.position.z + Math.sin(a), Math.cos(a) * s, 3 + Math.random() * 7, Math.sin(a) * s, 0.8 + Math.random() * 0.6, 0.45, i % 3 ? 0xaab4c4 : 0xc26a34, 1);
    }
    hero.shake = Math.max(hero.shake, 0.6);
    go('stun', SPUN);
  }
  function weaver(f: Figure, dt: number) {
    const flat = Math.hypot(chest.x - f.feet.x, chest.z - f.feet.z), up = hero.position.y - f.feet.y;
    hugged -= dt;
    if (act === 'leap') {
      arc(f);
      face(f, dt, 5);
      if (clock >= length) { quake(f.feet); go('strike', 0.5); cool = pause(0.9, 1.4); }
    } else if (act === 'stun') {
      settle(f, dt);
      if (clock < length) return;
      say(['“Ai, minha cabeça. Cadê o meu xale? Ah, já vem vindo.”', '“Pronto, pronto. Tudo de volta no colo.”'][frights++ % 2]);
      puff(f.position, 0xaab4c4, 30);
      go('strike', 0.5);
      volley = 0;
      cool = pause(1.2, 1.8);
    } else if (act === 'dash') { // the needles are up
      settle(f, dt);
      face(f, dt, 2.5);
      const near = sees(f), lap = to.subVectors(f.position, chest), far = lap.length();
      lap.divideScalar(far || 1);
      for (let i = 0; i < 2; i++) if (Math.random() < dt * 40) {
        const a = Math.random() * Math.PI * 2, d = 6 + Math.random() * 12;
        combat.particles.emit(f.position.x + Math.cos(a) * d, f.position.y + rand(4), f.position.z + Math.sin(a) * d, -Math.cos(a) * d * 1.7, 0.5, -Math.sin(a) * d * 1.7, 0.55, 0.3, i ? 0xaab4c4 : 0x7fb8ff, 0);
      }
      if (clock > HUM && far < MAGNET) {
        if (hero.suited === false) { backfire(f, 'CLANG! Não havia nada para puxar, e tudo o que ela juntou voltou de uma vez!'); return; }
        if (near) hero.velocity.addScaledVector(lap, TOW * level.speed * (1 - (far / MAGNET) * 0.5) * dt);
        hero.shake = Math.max(hero.shake, 0.08);
        if (far < LAP && hugged <= 0) {
          hugged = 1.6;
          strike(HUG);
          puff(chest, 0xaab4c4, 12);
          hero.velocity.addScaledVector(lap, -26).y += 7;
          say('Clang! “Mas você não é uma panela.” Ela experimentou e devolveu.');
          hint = 4;
        }
      }
      if (clock >= length) { go('strike', 0.5); cool = pause(1.2, 1.8); }
    } else if (act === 'aim') {
      face(f, dt, TURN);
      if (clock < length) return;
      if (flat < STOMP + 3 && up < 9) quake(spot.copy(f.feet).addScaledVector(side.set(Math.sin(f.yaw), 0, Math.cos(f.yaw)), 2.6));
      else fan(f, 3, 0.12, 0.08, 2.4); // leaves of iron
      go('strike', 0.5);
    } else if (act === 'strike') {
      settle(f, dt);
      if (clock >= length) { go('walk'); cool = pause(1.2, 2); }
    } else {
      stride(f, dt, WALK * 0.9 * level.speed, sees(f) ? 14 : 5);
      if ((cool -= dt) > 0) return;
      if ((flat > 44 || up > 18 || up < -4 || stuck > 0.8) && landing()) { from.copy(f.feet); stuck = 0; go('leap', LEAP_TIME); }
      else if (!sees(f)) cool = 0.5;
      else if (++volley % 3 === 2) { say(['As agulhas subiram, e a armadura começou a tremer!', '“O que é de ferro vem para o meu colo.”', 'As agulhas de novo! Cada parafuso da armadura quer ir para lá!'][round++ % 3]); hint = 4; go('dash', PULLING); }
      else go('aim', 0.95);
    }
  }

  // --- Alvíss: all the answers, and one umbrella. ---
  const sunward = Math.hypot(SUN.x, SUN.z);
  function scholar(f: Figure, dt: number) {
    const flat = Math.hypot(chest.x - f.feet.x, chest.z - f.feet.z), up = hero.position.y - f.feet.y;
    if (act !== 'stun') {
      const turned = act !== 'leap' && note <= 0 && -(Math.sin(f.yaw) * SUN.x + Math.cos(f.yaw) * SUN.z) / sunward > AGAINST;
      const shady = turned && !!city.raycast(spot.copy(f.position).setY(f.feet.y + 4), SUN, SHADE), warm = turned && !shady;
      shade = shady ? shade + dt : 0;
      stayed += dt;
      note -= dt;
      sunned = THREE.MathUtils.clamp(sunned + (warm ? dt : -dt * 1.5), 0, SUNSTROKE);
      if (warm && Math.random() < dt * 30) combat.particles.emit(f.feet.x + rand(1), f.feet.y + Math.random() * 1.2, f.feet.z + rand(1), rand(0.6), 1.2, rand(0.6), 0.7, 0.35, 0xffd27a, 0); // his coat smokes a little
      if (sunned >= SUNSTROKE) {
        velocity.set(0, 0, 0);
        say(['CRAC! “Meus pés! Tecnicamente… isto é granito!”', 'CRAC! “De novo, não! Esqueci de olhar para onde estava o sol!”'][frights++ % 2]);
        hint = 5;
        for (let i = 0; i < 26; i++) combat.particles.emit(f.feet.x + rand(1.2), f.feet.y + 0.4, f.feet.z + rand(1.2), rand(4), 2 + Math.random() * 3, rand(4), 0.8, 0.7, 0xaab2bd, 1);
        go('stun', SET);
        return;
      }
    }
    if (act === 'leap') { // the umbrella carries him
      arc(f);
      face(f, dt, 5);
      if (clock >= length) { quake(f.feet); go('strike', 0.5); cool = pause(1, 1.6); }
    } else if (act === 'stun') { // his feet stay where they are, and so does his nose
      settle(f, dt);
      if (clock < length) return;
      sunned = stayed = 0;
      note = SHADED;
      puff(f.feet, 0xaab2bd, 30);
      say('A pedra se esfarelou. “Passou. Onde eu estava? Ah, sim: capítulo quarenta e sete.”');
      go('strike', 0.5);
      cool = pause(1.4, 2);
    } else if (act === 'aim') {
      face(f, dt, TURN * 1.6);
      if (clock < length) return;
      if (flat < STOMP + 2 && up < 9) quake(spot.copy(f.feet).addScaledVector(side.set(Math.sin(f.yaw), 0, Math.cos(f.yaw)), 2.4)); // the umbrella hits the ground
      else fan(f, 3 + (++volley % 3), 0.13, 0.07, 3); // books, all of them overdue
      go('strike', 0.5);
    } else if (act === 'strike') {
      settle(f, dt);
      face(f, dt, TURN);
      if (clock >= length) { go('walk'); cool = pause(1.3, 2.1); }
    } else {
      stride(f, dt, WALK * 0.8 * level.speed, sees(f) ? 12 : 4, TURN * 1.6);
      if ((cool -= dt) > 0) return;
      const bored = shade > COOL; // nobody is left waiting by a wall
      if ((flat > 42 || up > 16 || up < -4 || stuck > 0.8 || bored || stayed > CHAPTER && sunned <= 0) && landing()) {
        if (bored) { say('“Que sombra agradável! Pena que aqui não dá para ler.” E lá se foi ele!'); hint = 6; }
        from.copy(f.feet);
        stuck = shade = stayed = 0;
        go('leap', LEAP_TIME * 1.2);
      }
      else if (sees(f)) go('aim', 0.95);
      else cool = 0.5;
    }
  }

  // --- Logi: a bonfire at the table. ---
  /** Rolls a barrel in, on level ground, not far from him. */
  function pour(c: (typeof barrels)[number], i: number) {
    for (let tries = 0; tries < 40; tries++) {
      const a = (i + Math.random()) * (Math.PI * 2 / BARRELS), d = between(8, 15 + tries * 0.4), x = boss.feet.x + Math.cos(a) * d, z = boss.feet.z + Math.sin(a) * d;
      if (!contains(INNER, x, z) || Math.hypot(x - chest.x, z - chest.z) < 4) continue;
      const y = city.groundHeight(x, z, boss.feet.y + 1.2);
      if (y < (city.water?.(x, z) ?? -Infinity) || Math.abs(y - boss.feet.y) > 3 || combat.blocked(spot.set(x, y + 2, z), 1.4)) continue;
      if (barrels.some((o) => o !== c && o.wait <= 0 && Math.hypot(o.feet.x - x, o.feet.z - z) < 5)) continue;
      Object.assign(c, { wait: 0, radius: 1.25, health: STAVES * level.health, yaw: Math.random() * 6.3 });
      c.feet.set(x, y, z);
      c.position.set(x, y + 1.05, z);
      puff(c.position, 0x9fd8ff, 10);
      return;
    }
    c.goal.y = 1; // no room now: tries again later
  }
  function douse() {
    meals = 0;
    say('TSSSSS! “Ai, que frio! Que… hic! Que gelado!”');
    hint = 6;
    for (let i = 0; i < 18; i++) combat.particles.emit(boss.feet.x + rand(1.6), boss.feet.y + 3 + rand(1), boss.feet.z + rand(1.6), rand(2), 5 + rand(2), rand(2), 1, 0.9, 0xe8eef2, -0.4);
    go('stun', WET);
  }
  function glutton(f: Figure, dt: number) {
    const flat = Math.hypot(chest.x - f.feet.x, chest.z - f.feet.z), up = hero.position.y - f.feet.y, wet = act === 'stun';
    meals = Math.max(0, meals - dt * 0.045); // digestion
    swell += ((wet ? EMBER : 1 + meals * (FULL - 1)) - swell) * (1 - Math.exp(-5 * dt));
    f.radius = Math.max(1.8, LOOKS.logi.radius * swell); // easier to hit than it looks: a small prize for the water
    if (stout) Object.assign(stout, { radius: f.radius - 0.5, height: 2 * LOOKS.logi.size * swell });
    barrels.forEach((c, i) => { if (c.wait > 0 && (c.goal.y -= dt) <= 0) pour(c, i); });
    if (Math.random() < dt * (wet ? 8 : 26)) combat.particles.emit(f.feet.x + rand(1.4 * swell), f.feet.y + 2 * swell + rand(1), f.feet.z + rand(1.4 * swell), rand(0.8), wet ? 1.6 : 3.4, rand(0.8), wet ? 1.4 : 0.8, wet ? 1 : 0.35, wet ? 0xd8dee2 : 0xff8a2a, 0);
    if (act === 'leap') {
      arc(f);
      face(f, dt, 5);
      if (clock >= length) { quake(f.feet); go('strike', 0.5); cool = pause(0.9, 1.5); }
    } else if (wet) {
      settle(f, dt);
      face(f, dt, 2);
      if (clock < length) return;
      say(['FUUUSH! “Acendi! Onde é que eu parei? Ah, na sobremesa!”', 'FUUUSH! “Isso não se faz com quem está de guardanapo!”'][frights++ % 2]);
      puff(f.position, 0xff8a2a, 30);
      go('strike', 0.6);
      cool = pause(1.6, 2.2);
    } else if (act === 'aim') {
      face(f, dt, TURN);
      if (clock < length) return;
      if (flat < STOMP + 3 && up < 9) quake(spot.copy(f.feet).addScaledVector(side.set(Math.sin(f.yaw), 0, Math.cos(f.yaw)), 2));
      else fan(f, 3 + Math.round(meals * 2), 0.14, 0.06, 2.2 + meals); // sparks, more of them the better he has eaten
      go('strike', 0.5);
    } else if (act === 'strike') {
      settle(f, dt);
      if (clock >= length) { go('walk'); cool = pause(1.7, 2.6); }
    } else {
      stride(f, dt, WALK * 1.1 * level.speed, sees(f) ? 5 : 3); // he comes to where the food is
      if ((cool -= dt) > 0) return;
      if ((flat > 42 || up > 16 || up < -4 || stuck > 0.8) && landing()) { from.copy(f.feet); stuck = 0; go('leap', LEAP_TIME); }
      else if (sees(f)) go('aim', 0.95);
      else cool = 0.5;
    }
  }

  // --- Sköll: a level ring in the sky, right above the roofs, that follows the hero from afar. ---
  /** The highest roof, or water, under the ring around (x, z). */
  function roofs(x: number, z: number) {
    let top = 0;
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2, px = x + Math.sin(a) * TRACK, pz = z + Math.cos(a) * TRACK;
      top = Math.max(top, city.groundHeight(px, pz, 400), city.water?.(px, pz) ?? 0);
    }
    return top;
  }
  /** Lays the ring where the roofs are lowest, not far from a place. */
  function layTrack(at: THREE.Vector3) {
    let best = Infinity;
    for (let i = 0; i < 40; i++) {
      const a = i * 2.4, d = 5.5 * Math.sqrt(i), x = at.x + Math.cos(a) * d, z = at.z + Math.sin(a) * d, top = roofs(x, z);
      if (top + d * 0.3 < best) { best = top + d * 0.3; course.set(x, top + 0.6, z); }
    }
  }
  function runner(f: Figure, dt: number) {
    const x = Math.sin(f.yaw), z = Math.cos(f.yaw), dx = chest.x - f.position.x, dz = chest.z - f.position.z, flat = Math.hypot(dx, dz);
    noticed -= dt;
    if (act === 'stun') {
      if (clock < 0.45) { lapse += (pace * (1 - clock / 0.45) * dt) / TRACK; gallop(f, dt); }
      if (clock < length) return;
      if (f.position.distanceTo(chest) < 6.5) strike(BITE);
      noticed = BLIND;
      cool = 1.2;
      go('walk');
      return;
    }
    // The ring goes after a hero who leaves it far behind.
    const away = Math.hypot(chest.x - track.x, chest.z - track.z);
    if (away > TRACK + 45 && course.distanceTo(track) < 4) layTrack(spot.copy(chest));
    pace = Math.min(30, GALLOP + frights * FASTER) * level.speed;
    lapse += (pace * dt) / TRACK;
    gallop(f, dt);
    act = 'walk';
    if (noticed <= 0 && flat < AHEAD && flat > 1 && (dx * x + dz * z) / flat > IN_THE_WAY && Math.abs(chest.y - f.position.y) < LEVEL) {
      frights++;
      puff(f.feet, 0xffa030, 24);
      say(['“AAAH! De onde você saiu?!”', '“Vinha alguém na FRENTE?!”', '“Hic! Você de novo?!”'][(frights - 1) % 3]);
      hint = 6;
      go('stun', BRAKES);
      return;
    }
    if (Math.random() < 22 * dt) combat.particles.emit(f.feet.x + rand(0.6), f.feet.y + 0.3, f.feet.z + rand(0.6), rand(1), 1.5, rand(1), 0.7, 0.35, 0xff8a2a, 0);
    // After a fright he starts again with his eyes shut, over whoever is still there.
    if (frights && noticed > 0 && f.position.distanceTo(chest) < 4.6 && bitten <= 0) { bitten = 1.5; strike(TRAMPLE); say('Ele saiu em disparada, de olhos fechados!'); }
    bitten -= dt;
    if ((cool -= dt) > 0) return;
    cool = pause(1.4, 2.2);
    // A hiccup of sunlight, for whoever is behind or beside him: he does not know that there is an ahead.
    // It rains on heroes far below his track, wherever they hide.
    const low = f.position.y - chest.y > LEVEL * 1.5;
    if (!low && ((dx * x + dz * z) / Math.max(1, flat) >= 0.35 || flat >= 36)) return;
    if (!sees(f)) cool = 0.3; // a wall on the way: he tries again soon
    else { f.flash = 0.7; fan(f, low ? 5 : 3 + Math.min(2, frights), low ? 0.05 : 0.14, 0.07, 1.6); }
  }
  function gallop(f: Figure, dt: number) {
    const k = 1 - Math.exp(-1.6 * dt);
    track.lerp(course, k);
    f.feet.set(track.x + Math.sin(lapse) * TRACK, track.y, track.z + Math.cos(lapse) * TRACK);
    f.yaw = wrap(lapse + Math.PI / 2);
  }

  // --- Cuca: a bed on a cloud. She fights whoever makes noise, and there is no fight at all without noise. ---
  function wind(count: number) {
    for (const c of cores.filter((o) => o.wait > 0).slice(0, count)) { c.wait = 0; c.health = WOUND * level.health; c.radius = 1.5; c.reload = pause(2, 4); }
    turnClocks(0);
    quiet = din = 0;
  }
  function turnClocks(dt: number) {
    spin += dt * (0.55 + naps * 0.2) * level.speed;
    cores.forEach((c, i) => {
      if (c.wait > 0) return;
      const a = spin + (i * Math.PI * 2) / CORES;
      c.position.copy(boss.position).add(to.set(Math.cos(a) * ROUND_BED, 0.6 + Math.sin(a * 2 + i) * 1.6, Math.sin(a) * ROUND_BED));
    });
  }
  function sleepless(f: Figure, dt: number) {
    const awake = cores.some((c) => c.wait <= 0), loud = hero.fired || !!hero.beams?.active || combat.ready < 0.05 || hero.state === 'slam' || (hero.thunder?.charge ?? 0) > 0;
    rude = Math.max(0, rude - 1.2 * dt);
    grace -= dt;
    if ((drowsy -= dt) > 0) hero.velocity.multiplyScalar(Math.exp(-2.6 * dt));
    face(f, dt, awake ? TURN : 0.5);
    if (act === 'leap') { // the yawn
      velocity.multiplyScalar(Math.exp(-3 * dt));
      if (clock > length * 0.4 && drowsy <= 0 && f.position.distanceTo(chest) < CATCHING) { drowsy = 2.6; say('Uaaaah… Bocejo pega! A armadura ficou molinha.'); }
      if (clock >= length) {
        f.health = f.full * (1 - ++naps / NAPS);
        if (naps >= NAPS) { f.health = 0; return; }
        wind(CORES);
        say(naps === 1 ? 'TRIM! Modo soneca: os despertadores voltaram!' : 'TRIM! TRIM! Só mais cinco minutinhos… e lá vêm eles de novo!');
        go('dash', 0.8);
        cool = 1.4;
      }
    } else if (!awake) {
      velocity.multiplyScalar(Math.exp(-2 * dt));
      if (act !== 'stun' && act !== 'dash' || act === 'dash' && clock >= length) go('stun', 99);
      if (loud) { if (quiet > 0.6 && hint <= 4) { say('“Hã? Que barulho foi esse?” Ela abriu um olho.'); hint = 9; } quiet = 0; if (grace <= 0) din += Math.max(dt, hero.fired ? 0.12 : 0); }
      else if ((quiet += dt) > HUSH) { din = 0; go('leap', 2.4); }
      if (din > DIN) { wind(1); go('fly'); cool = 1; say('Com esse barulho todo, um despertador de reserva acordou!'); }
    } else if (act === 'aim') {
      if (clock >= length) { fan(f, 3 + naps, 0.11, 0.08, 3); go('strike', 0.5); } // pillows, all seven of them
    } else {
      if ((act === 'strike' || act === 'dash' || act === 'stun') && clock >= Math.min(length, 1)) go('fly');
      glide(f, dt, 5.5, 16, 28);
      if ((cool -= dt) <= 0 && act === 'fly' && sees(f)) { go('aim', 0.85); cool = pause(2.2, 3.2); }
      for (const c of cores) if (c.wait <= 0 && (c.reload -= dt) <= 0 && sees(c)) { c.flash = 1; fan(c, 1, 0, 0.05); c.reload = pause(3.4, 5); }
    }
    middleToFeet(f);
    turnClocks(dt);
  }

  // --- Mapinguari: on foot, with all the clocks in town in his belly. They only wait for the hour. ---
  function keeper(f: Figure, dt: number) {
    const flat = Math.hypot(chest.x - f.feet.x, chest.z - f.feet.z), up = hero.position.y - f.feet.y;
    bitten -= dt;
    if (act !== 'stun') hour = Math.min(1, hour + (dt / TURN_OF_HAND) * (0.6 + hour));
    if (act === 'leap') {
      arc(f);
      face(f, dt, 5);
      if (clock >= length) { quake(f.feet); go('strike', 0.5); cool = pause(1, 1.6); }
    } else if (act === 'stun') { // everything rings, and everything comes closer
      settle(f, dt);
      face(f, dt, 0.8);
      hero.shake = Math.max(hero.shake, 0.12);
      const near = sees(f), maw = to.subVectors(f.position, chest), far = maw.length(); // sees() works with `to` as well
      maw.divideScalar(far || 1);
      if (far < INHALE && near) hero.velocity.addScaledVector(maw, SUCK * level.speed * (1 - far / INHALE * 0.6) * dt);
      if (Math.random() < dt * 50) { // leaves and dust on their way in
        const a = f.yaw + rand(1.6), d = 7 + Math.random() * 9;
        combat.particles.emit(f.position.x + Math.sin(a) * d, f.position.y + rand(3), f.position.z + Math.cos(a) * d, -Math.sin(a) * d * 1.6, 0, -Math.cos(a) * d * 1.6, 0.55, 0.45, Math.random() < 0.5 ? 0x9dc060 : 0xd8b070, 0);
      }
      if (Math.random() < dt * 9) combat.particles.emit(f.position.x + Math.sin(f.yaw) * 1.6 + rand(0.8), f.position.y + rand(0.6), f.position.z + Math.cos(f.yaw) * 1.6 + rand(0.8), rand(4), 5, rand(4), 0.7, 0.7, 0xffd860, 0);
      if (far < MOUTHFUL && bitten <= 0) {
        bitten = 1.6;
        strike(CHOMP);
        puff(chest, 0xd8b070, 14);
        hero.velocity.addScaledVector(maw, -26).y += 7; // spat out: heroes have no hands to wind
        say('Nhac! Ptu! Ele cuspiu você. Perto demais!');
      }
      if (clock >= length) { hour = 0; say('Clac! A boca se fechou, e o ponteiro começou tudo de novo.'); go('strike', 0.4); cool = pause(1, 1.6); }
    } else if (hour >= 1 && act !== 'strike' && sees(f)) {
      velocity.set(0, 0, 0);
      say('TRIIIIIM! Todos os despertadores tocaram juntos!');
      go('stun', YAWN);
    } else if (act === 'aim') {
      face(f, dt, TURN);
      if (clock < length) return;
      if (flat < STOMP + 4 && up < 9) quake(spot.copy(f.feet).addScaledVector(side.set(Math.sin(f.yaw), 0, Math.cos(f.yaw)), 3));
      else fan(f, 3, 0.13, 0.09, 3); // mud and stones for whoever keeps away
      go('strike', 0.5);
    } else if (act === 'strike') {
      settle(f, dt);
      if (clock >= length) { go('walk'); cool = pause(1.3, 2.1); }
    } else {
      stride(f, dt, WALK * level.speed, sees(f) ? 13 : 5); // whoever hides from the hour gets a visit
      if ((cool -= dt) > 0) return;
      if ((flat > 45 || up > 16 || up < -4 || stuck > 0.8) && landing()) { from.copy(f.feet); stuck = 0; go('leap', LEAP_TIME); }
      else if (sees(f)) go('aim', 0.95);
      else cool = 0.5;
    }
  }

  // --- Bicho-Papão: fear, seen from afar. He only has the size of the distance between them. ---
  /** His size for a hero this far from his feet; it takes a moment to change. */
  function loom(feet: THREE.Vector3, dt: number, least = TINY) {
    const far = Math.hypot(chest.x - feet.x, chest.z - feet.z, Math.max(0, chest.y - feet.y - 5));
    grown += (THREE.MathUtils.mapLinear(THREE.MathUtils.clamp(far, FACE_TO_FACE, ACROSS), FACE_TO_FACE, ACROSS, least, HUGE) - grown) * (1 - Math.exp(-6 * dt));
    if (crouched) Object.assign(crouched, { radius: LOOKS.papao.radius * grown - 0.5, height: 2 * LOOKS.papao.size * grown });
    if (grown > REAL === shadowy) return;
    shadowy = grown > REAL;
    bodies.papao.object.traverse((o) => { if (o instanceof THREE.Mesh) o.material = shadowy ? gloom : plush; });
  }
  /** Somewhere far to jump to, away from whoever is staring. */
  function hideout() {
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * Math.PI * 2, d = between(27, 38), x = chest.x + Math.cos(a) * d, z = chest.z + Math.sin(a) * d;
      if (!contains(INNER, x, z)) continue;
      const y = Math.max(city.groundHeight(x, z, hero.position.y + 1), city.water?.(x, z) ?? -Infinity);
      if (y >= 0 && !combat.blocked(spot.set(x, y + 2.4, z), 2.2)) return aimed.set(x, y, z);
    }
    return null;
  }
  function bogey(f: Figure, dt: number) {
    loom(f.feet, dt, volley < 0 ? 1 : TINY);
    f.radius = LOOKS.papao.radius * grown;
    const flat = Math.hypot(chest.x - f.feet.x, chest.z - f.feet.z), up = hero.position.y - f.feet.y, small = grown < REAL;
    if (!small && Math.random() < dt * 22) combat.particles.emit(f.feet.x + rand(3 * grown), f.feet.y + 0.3, f.feet.z + rand(3 * grown), rand(1), 1.6 * grown, rand(1), 1.3, 1.2 * grown, 0x1c1530, 1);
    if (volley < 0 && act !== 'leap') { // a big entrance, and off he goes before anybody takes a good look
      settle(f, dt);
      face(f, dt, 6);
      if (act !== 'aim') { say('“BUUUU!” Pronto. Agora você já pode sair correndo.'); go('aim', 1.1); }
      else if (clock >= length) { volley = 0; from.copy(f.feet); if (hideout()) go('leap', LEAP_TIME * 1.15); else go('walk'); }
    } else if (act === 'leap') {
      arc(f);
      face(f, dt, 6);
      if (clock >= length) { quake(f.feet); go('strike', 0.3); cool = 0.15; } // and he shows off at once
    } else if (act === 'stun') { // behind his hands, until he has had enough
      settle(f, dt);
      face(f, dt, 2);
      if (!small) { go('walk'); cool = pause(0.6, 1); return; }
      if (clock < length) return;
      from.copy(f.feet);
      if (hideout()) { say(++volley % 2 ? '“Ai! Não me olhe assim de pertinho!”' : '“Buu! Não? Nem um pouquinho?” E lá foi ele!'); go('leap', LEAP_TIME * 1.15); } else go('stun', 1);
    } else if (small && act !== 'strike' && act !== 'aim') {
      if (hint <= 6) say('Ué! Cadê aquele monstro enorme?');
      hint = Math.max(hint, 6);
      velocity.set(0, 0, 0);
      go('stun', HIDING);
    } else if (act === 'aim') {
      face(f, dt, TURN);
      if (clock < length) return;
      if (flat < STOMP + 10 && up < 9) quake(f.feet); // a very big slipper
      else fan(f, 5, 0.12, 0.08, 2.6);
      go('strike', 0.5);
    } else if (act === 'strike') {
      settle(f, dt);
      if (clock >= length) { go('walk'); cool = pause(1.1, 1.8); }
    } else {
      stride(f, dt, WALK * level.speed, leapt ? 22 : 10); // closer when a wall hides the hero
      if ((cool -= dt) > 0) return;
      leapt = sees(f);
      if ((flat > 60 || up < -4 || stuck > 0.8) && hideout()) { from.copy(f.feet); stuck = 0; go('leap', LEAP_TIME); }
      else if (leapt) go('aim', 0.8);
      else cool = 0.5;
    }
  }

  // --- Hrungnir: on foot behind a shield that nothing goes through. Somebody told him that the blow would come from below, and he believes it: whoever flies fast and close to the ground sees him climb on the shield, with nothing left before his chest. ---
  function sentry(f: Figure, dt: number) {
    const flat = Math.hypot(chest.x - f.feet.x, chest.z - f.feet.z), up = hero.position.y - f.feet.y;
    wary -= dt;
    const low = wary <= 0 && hero.state !== 'ground' && Math.abs(up) < LOW && flat < BELOW && Math.hypot(hero.velocity.x, hero.velocity.z) > SWIFT;
    below = low ? below + dt : Math.max(0, below - dt);
    if (act === 'stun') {
      settle(f, dt);
      face(f, dt, 0.5);
      if (clock < length) return;
      below = 0;
      wary = WARY;
      quake(f.feet); // jumps off
      say('Pum! Ele desceu do escudo e fechou a porta.');
      go('strike', 0.5);
      cool = pause(1.4, 2.2);
    } else if (act === 'leap') {
      arc(f);
      face(f, dt, 5);
      if (clock >= length) { quake(f.feet); go('strike', 0.6); }
    } else if (act === 'dash') {
      face(f, dt, 0.5);
      spot.copy(f.feet);
      f.feet.addScaledVector(side.set(Math.sin(f.yaw), 0, Math.cos(f.yaw)), RUSH * level.speed * dt);
      const wall = city.collide(f.feet, 1.7, 4.6) !== null || !contains(INNER, f.feet.x, f.feet.z);
      if (!contains(INNER, f.feet.x, f.feet.z)) f.feet.copy(spot);
      settle(f, dt);
      if (Math.random() < dt * 30) combat.particles.emit(f.feet.x + rand(1.5), f.feet.y + 0.3, f.feet.z + rand(1.5), rand(2), 2, rand(2), 0.7, 1.2, 0x8a7a68, 1);
      const hit = flat < 4 && up < 5.5 && up > -2;
      if (hit) { strike(RUSH_DAMAGE); puff(chest, 0xb8b0a4, 14); }
      if (hit || wall && clock > 0.25 || clock >= length) { hero.shake = Math.max(hero.shake, 0.3); go('strike', 0.5); cool = pause(1.2, 2.2); }
    } else if (below > FOOLED) {
      below = 0;
      wave.live = false;
      puff(spot.copy(f.feet).setY(f.feet.y + 0.6), 0x8a7a68, 24);
      say('“Vem por baixo! Eu sabia!” Ele subiu em cima do próprio escudo!');
      go('stun', PERCHED);
    } else if (act === 'aim') {
      face(f, dt, TURN * 1.6);
      settle(f, dt);
      if (clock < length) return;
      if (flat < STOMP && up < 9) quake(spot.copy(f.feet).addScaledVector(side.set(Math.sin(f.yaw), 0, Math.cos(f.yaw)), 3));
      else if (++round % 2 && flat < 36 && Math.abs(up) < 5) { go('dash', Math.min(1.6, (flat + 6) / RUSH)); return; }
      else fan(f, 3, 0.13, 0.12, 3.2); // stones
      go('strike', 0.5);
      cool = pause(1.4, 2.4);
    } else if (act === 'strike') { settle(f, dt); if (clock >= length) go('walk'); }
    else {
      stride(f, dt, WALK * level.speed, 9, TURN * 1.6);
      if ((cool -= dt) > 0) return;
      if ((flat > 42 || up > 14 && volley++ % 3 === 0 || up < -4 || stuck > 0.8) && landing()) { from.copy(f.feet); stuck = 0; go('leap', LEAP_TIME); cool = pause(1.4, 2.4); }
      else if (flat < STOMP || sees(f)) go('aim', 0.95);
      else cool = 0.5;
    }
  }

  // --- Hrym: a ship that slides through the mist and rams. Nothing hurts the hull; the oars break, and with one side gone she turns in circles. ---
  /** A point of the ship, in metres of the model. */
  const aboard = (f: Figure, [x, y, z]: readonly [number, number, number], out: THREE.Vector3) => { const { size } = LOOKS.hrym, s = Math.sin(f.yaw), c = Math.cos(f.yaw); return out.set(f.feet.x + (x * c + z * s) * size, f.feet.y + y * size, f.feet.z + (z * c - x * s) * size); };
  function rig(o: Figure) { Object.assign(o, { wait: 0, health: OAR * level.health, radius: 1.3 }); }
  function skipper(f: Figure, dt: number) {
    const heading = side.set(Math.sin(f.yaw), 0, Math.cos(f.yaw)), gone = (from: number) => oars.slice(from, from + 3).every((o) => o.wait > 0);
    if (act === 'stun') {
      f.yaw += veer * dt * 1.5 * Math.min(1, clock * 2);
      if (Math.random() < dt * 20) combat.particles.emit(f.feet.x + rand(5), f.feet.y + 0.3, f.feet.z + rand(5), rand(3), 1, rand(3), 1, 1.6, 0xcfe6f0, 0);
      if (clock < length) aboard(f, HELM, f.position);
      else {
        for (const o of oars) { rig(o); puff(o.position, 0xe8cfa8, 4); }
        middle(f);
        velocity.set(0, 0, 0);
        say('Os remos cresceram de novo! “Desculpem a demora! Próxima parada!”');
        go('fly');
        cool = pause(1.2, 2);
      }
    } else if (gone(0) || gone(3)) {
      veer = gone(0) ? 1 : -1; // the side that still rows pushes the bow towards the other
      velocity.set(0, 0, 0);
      say('O navio está rodando feito pião! O capitão ficou tonto!');
      go('stun', ADRIFT);
    } else if (act === 'dash') {
      f.yaw += THREE.MathUtils.clamp(wrap(Math.atan2(velocity.x, velocity.z) - f.yaw), -4 * dt, 4 * dt);
      spot.copy(f.position).addScaledVector(velocity, dt);
      const wall = combat.blocked(spot, 2);
      if (!wall) f.position.copy(spot);
      combat.particles.emit(f.feet.x + rand(1.5), f.feet.y + 0.4, f.feet.z + rand(1.5), rand(2), 1, rand(2), 0.8, 1.6, 0xcfe6f0, 0);
      const hit = f.position.distanceTo(chest) < 4.2;
      if (hit) { strike(RAM_DAMAGE); puff(chest, 0xcfe6f0, 14); }
      if (hit || wall || clock >= length) { velocity.multiplyScalar(wall ? 0 : 0.3); go('strike', 0.5); cool = pause(1.4, 2.3); }
    } else if (act === 'aim') {
      face(f, dt, 1.8);
      if (clock >= length) {
        if (++volley % 2 && sees(f)) {
          velocity.subVectors(chest, f.position);
          const far = velocity.length();
          velocity.setLength(RAM * level.speed);
          go('dash', Math.min(2, (far + 10) / (RAM * level.speed)));
        } else { fan(f, 7, 0.16, 0.1, 2); go('strike', 0.5); cool = pause(1.4, 2.3); } // hail, with gaps to slip through
      }
    } else {
      if (act === 'strike' && clock >= length) go('fly');
      glide(f, dt, 9, 15, 30);
      if (velocity.lengthSq() > 4) f.yaw += THREE.MathUtils.clamp(wrap(Math.atan2(velocity.x, velocity.z) - f.yaw), -1.3 * dt, 1.3 * dt); // she drifts, as on ice
      else f.yaw += dt * 0.2 * Math.sign(heading.x * (chest.z - f.position.z) - heading.z * (chest.x - f.position.x));
      if ((cool -= dt) <= 0) { if (sees(f)) go('aim', 1.1); else cool = 0.4; }
    }
    if (act !== 'stun') f.feet.copy(f.position).y -= LOOKS.hrym.middle;
    oars.forEach((o, i) => {
      if (o.wait > 0 && act !== 'stun' && (o.goal.y -= dt) <= 0) { rig(o); puff(o.position, 0xe8cfa8, 6); }
      aboard(f, [i < 3 ? BLADE : -BLADE, 0.28, OARS[i % 3]], o.position);
    });
  }

  // --- Hel: half of her is ice and loves a blow. She shows that side, and changes it from time to time. ---
  function lady(f: Figure, dt: number) {
    if (whirl > 0) {
      const before = whirl;
      whirl -= dt;
      f.yaw += (dt / WHIRL) * Math.PI * 2;
      if (before > WHIRL / 2 && whirl <= WHIRL / 2) { half = half > 0 ? -1 : 1; puff(f.position, 0xcfeffa, 30); }
      if (whirl <= 0) { whirl = 0; go('fly'); cool = Math.max(cool, 1); }
    } else if (act === 'aim') {
      if (clock >= length) {
        if (++volley % 3) fan(f, 5, 0.24, 0.08, 1.8);
        else { // a crown of snowflakes, tilted towards the hero: go above or below it, or between two
          aimed.subVectors(chest, f.position).normalize();
          side.crossVectors(aimed, UP).normalize();
          for (let i = 0; i < 16; i++) {
            const a = (i / 16) * Math.PI * 2;
            to.copy(aimed).multiplyScalar(Math.cos(a)).addScaledVector(side, Math.sin(a));
            shoot(spot.copy(f.position).addScaledVector(to, 2), to, 0.08, 1.8);
          }
        }
        go('strike', 0.6);
        cool = pause(1.6, 2.6);
      }
    } else {
      if (act === 'strike' && clock >= length) go('fly');
      if (act === 'fly') {
        glide(f, dt, 6, 9, 20);
        const want = Math.atan2(chest.x - f.position.x, chest.z - f.position.z) + half * SHOULDER;
        f.yaw += THREE.MathUtils.clamp(wrap(want - f.yaw), -REGAL * dt, REGAL * dt);
      }
      const quarter = Math.ceil((f.health / f.full) * ROUNDS);
      if ((change -= dt) <= 0 || quarter < bound) {
        bound = Math.min(bound, quarter);
        change = CHANGE;
        whirl = WHIRL;
        velocity.set(0, 0, 0);
        go('leap', WHIRL);
        say('Ela rodopiou! Olhe bem: o rosto dela mudou de lado!');
      } else if ((cool -= dt) <= 0 && act === 'fly') { if (sees(f)) go('aim', 1.1); else cool = 0.4; }
    }
    middleToFeet(f);
  }

  // --- Vespeira: stings from afar, calls Ferrões and dives; after a dive she is dizzy. ---
  function queen(f: Figure, dt: number) {
    const eagle = form === 'thjazi';
    if (eagle && !fires.some((o) => o.lit && Math.hypot(o.at.x - chest.x, o.at.z - chest.z) < 70) && hero.position.y < f.feet.y + 30) kindle(chest);
    if (act === 'aim') {
      face(f, dt, 9);
      if (clock < length) return;
      aimed.subVectors(chest, f.position);
      const speed = DASH * level.speed;
      length = Math.min(1.4, (aimed.length() + 16) / speed);
      velocity.copy(aimed.normalize()).multiplyScalar(speed);
      go('dash', length);
      cool = 0; // here: whether the dive has struck already
    } else if (act === 'dash') {
      spot.copy(f.position).addScaledVector(velocity, dt);
      const wall = combat.blocked(spot, 1.2);
      if (!wall) f.position.copy(spot);
      combat.particles.emit(f.position.x, f.position.y, f.position.z, rand(1), rand(1), rand(1), 0.35, 1.1, eagle ? 0xb9a8ff : 0xffc23a, 0);
      if (!cool && f.position.distanceTo(chest) < 3) { cool = 1; strike(DASH_DAMAGE); }
      if (eagle && singe(f)) return;
      if (wall || clock >= length) { velocity.set(0, 0, 0); go('stun', eagle ? 1 : wall ? 2.6 : 1.7); if (wall) puff(f.position, eagle ? 0xb9a8ff : 0xffc23a); }
    } else if (act === 'stun') {
      if (burning) { // he falls, beating his wings
        const y = Math.max(city.groundHeight(f.position.x, f.position.z, f.position.y), city.water?.(f.position.x, f.position.z) ?? -Infinity) + LOOKS[form].middle + 0.3;
        f.position.y = Math.max(Math.min(y, f.position.y), f.position.y - 16 * dt);
        for (const s of [1, -1]) combat.particles.emit(f.position.x + Math.cos(f.yaw) * s * between(1, 4), f.position.y + between(0.5, 2.5), f.position.z - Math.sin(f.yaw) * s * between(1, 4), rand(1), 3, rand(1), 0.6, 1.3, 0xff7a1c, 0);
      }
      if (clock >= length) { burning = 0; f.goal.copy(f.position).y += 10; go('fly'); cool = pause(eagle ? 3 : 4, eagle ? 4.5 : 6); }
    } else {
      act = 'fly';
      face(f, dt);
      glide(f, dt, 17, 16, 34);
      if ((f.reload -= dt) <= 0 && sees(f)) { fan(f, 3, 0.1, 0.05); f.reload = pause(1.3, 2); }
      if ((calling -= dt) <= 0) { if (helpers() < HELPERS && who !== 'loki') { send(2); say(eagle ? 'O Thjazi chamou o bando dele!' : 'A Vespeira chamou reforços!'); } calling = 16 * level.pause; }
      if ((cool -= dt) <= 0 && f.position.distanceTo(chest) < 60 && sees(f)) go('aim', 0.8);
    }
    f.feet.copy(f.position).y -= LOOKS[form].middle;
  }

  // --- Miragem: one among reflections. Each quarter of its health, or some seconds, mixes them again. ---
  function shuffle() {
    for (const f of [boss, ...reflections]) {
      if (f.wait <= 0) puff(f.position, 0x6ff5ee, 12);
      if (!around(chest, f.position, 15, 28, 3)) f.position.copy(chest).add(to.set(rand(15), 14, rand(15)));
      f.wait = 0;
      f.goal.copy(f.position);
      f.reload = between(1.2, 3.4);
      middleToFeet(f);
      puff(f.position, 0x6ff5ee, 12);
    }
    cool = 11;
    velocity.set(0, 0, 0);
  }
  const middleToFeet = (f: Figure) => { f.feet.copy(f.position).y -= LOOKS[form].middle; };
  function trickster(f: Figure, dt: number) {
    const quarter = Math.ceil((f.health / f.full) * ROUNDS);
    if (quarter < round) { round = quarter; shuffle(); go('fly'); say('Ele se misturou de novo!'); }
    if ((cool -= dt) <= 0) shuffle();
    for (const g of [boss, ...reflections]) {
      if (g.wait > 0) continue;
      face(g, dt);
      glide(g, dt, 5, 14, 28);
      if ((g.reload -= dt) > 0 || !sees(g)) continue;
      fan(g, 1, 0, g === f ? 0.08 : 0.04);
      g.reload = pause(2, 3.4);
    }
    act = f.reload < 0.6 ? 'aim' : f.reload > 1.7 ? 'strike' : 'fly';
  }

  // --- Barão Eclipse: nothing hurts him while a core turns around him. ---
  function charge() {
    for (const c of cores) { c.wait = 0; c.health = CORE_HEALTH * level.health; c.radius = 1.3; }
    placeCores(0);
    puff(boss.position, 0xff4a34);
  }
  function placeCores(dt: number) {
    spin += dt * (boss.health < boss.full / 2 ? 1.7 : 1.1);
    cores.forEach((c, i) => {
      const a = spin + (i * Math.PI * 2) / CORES;
      c.position.copy(boss.position).add(to.set(Math.cos(a) * 5, Math.sin(a * 2) * 1.2, Math.sin(a) * 5));
    });
  }
  function tyrant(f: Figure, dt: number) {
    const angry = f.health < f.full / 2, shielded = cores.some((c) => c.wait <= 0);
    if (shielded) open = OPEN_TIME;
    else if (open === OPEN_TIME) { say('O escudo caiu! Ataque o Barão agora!'); go('stun', 3); open -= dt; }
    else if ((open -= dt) <= 0) { charge(); say('Os núcleos voltaram!'); }
    face(f, dt);
    if (act === 'stun') { if (clock >= length) { go('fly'); cool = 1; } }
    else if (act === 'aim') {
      if (clock >= length) {
        // A crown of shots all around, tilted towards the hero: go above or below it.
        const n = 18;
        aimed.subVectors(chest, f.position).normalize();
        side.crossVectors(aimed, UP).normalize();
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          to.copy(aimed).multiplyScalar(Math.cos(a)).addScaledVector(side, Math.sin(a));
          shoot(spot.copy(f.position).addScaledVector(to, 2), to, 0.1, 1.5);
        }
        go('strike', 0.6);
      }
    } else {
      if (act === 'strike' && clock >= length) go('fly');
      glide(f, dt, angry ? 12 : 8, 18, 34);
      if ((cool -= dt) <= 0 && sees(f)) {
        if (++volley % 3 === 0) go('aim', 1.1);
        else { fan(f, angry ? 5 : 3, 0.09, 0.08, 1.2); go('strike', 0.5); }
        cool = angry ? pause(1.2, 1.8) : pause(1.8, 2.6);
      }
    }
    middleToFeet(f);
    placeCores(dt);
  }

  const MINDS: Record<Villain, (f: Figure, dt: number) => void> = { ferrugem: brute, vespeira: queen, miragem: trickster, eclipse: tyrant, noel: brute, thrym: brute, thjazi: queen, loki: liar, fenrir: wolf, tenaz: tenant, boto: dancer, boitata: serpent, jormungandr: colossus, nidhogg: gnawer, hrungnir: sentry, hrym: skipper, hel: lady, matinta: whistler, papao: bogey, mapinguari: keeper, cuca: sleepless, skoll: runner, logi: glutton, alviss: scholar, velha: weaver, gryla: matriarch, gato: feline, leppa: lazybones, treze: inspector, cobra: matron, caninana: hatcher, barba: hugger, alamoa: limelight, surt: watchman, nott: night, garm: mutt, ran: angler, romao: rascal, pisa: stamper, fulo: hostess, perna: hopper, bragi: poet, gunnlod: songstress, baugi: driller, anoes: siblings, boi: star, mae: gilded, vaqueiro: drover, cabra: mimic, utgarda: trickery, elli: champion, hugi: thought, skrymir: sleeper, curupira: guardian, iara: siren, mula: mare, lobisomem: clerk };

  function place(body: Body, feet: THREE.Vector3, yaw: number) {
    body.object.visible = true;
    body.object.position.copy(feet);
    body.object.rotation.y = yaw;
  }

  const villains = {
    /** The side of Hel that is warm: 1 for her left, -1 for her right. */
    get half() { return half; },
    boss, oars, reflections, cores, gifts, roster, fires, loops, crates,
    /** The container Tenaz lives in, 1 to 3, or 0 when he has none. */
    get home() { return home; },
    /** Whether the Boto has lost his hat. */
    get hatless() { return bare > 0; },
    /** Whether the Boitatá has put its fire out. */
    get unlit() { return dark > 0; },
    /** The end of the tail of Jörmungandr, and how many times she has bitten it. */
    tail, get bites() { return bites; },
    /** The burrow of Nidhogg, and where his front teeth are. */
    den, maw,
    /** The body in the duel: Loki wears that of others. */
    get form() { return form; },
    get burning() { return burning > 0; },
    /** Alvíss: how much sun his back has had, 0 to 1. */
    get sunned() { return sunned / SUNSTROKE; },
    /** Logi: his barrels of water, and how big he is, times his size. */
    get ridden() { return ridden > 0; },
    /** The Boi: for how long the hero has been standing by him. */
    get vigil() { return vigil; },
    /** The Mãe do Ouro: her gold. */
    nuggets,
    /** The Vaqueiro: does his rope hold the hero? */
    get roped() { return noosed === 2; },
    /** How full the sack of Grýla is, and whether she is dragging it. */
    get sack() { return { stuffed, brimming }; },
    /** The ice around the Christmas Cat. */
    rinks,
    /** The heaps of snow around Leppalúði. */
    heaps,
    /** The hatches of Maria Caninana. */
    hatches,
    /** The door of the Cobra Grande. */
    doorstep,
    /** The puddle of Barba Ruiva, and how wet he is. */
    get puddle() { return { at: puddle, wet }; },
    /** The mirrors of the Alamoa, and her light. */
    mirrors, beam,
    /** The post of Surt: where it is, how long the hero has stood there, and the embers coming down. */
    post: { at: post, get duty() { return duty; }, cinders },
    /** The lanterns of Nótt. */
    lamps,
    /** The ball of Garm. */
    toy,
    /** The net of Rán: where its hole will be (or, with -1, the same place on the other side), so many metres from her. */
    net: { at: (off: number, side = 1) => { const n = netting; n.sx *= side; hole(boss, off, spot); n.sx *= side; return spot.clone(); } },
    /** Romãozinho: whether he has lost the cap for good, and the Saci who waits for him. */
    get tamed() { return tamed; },
    saci,
    /** The Pisadeira: how many times she has jumped past the hero. */
    get climbs() { return climbs; },
    /** The Comadre Fulozinha: the honey around, and whether the hero has some with him. */
    honeys,
    get gift() { return gift; },
    /** The Perna Cabeluda: with nothing under her foot. */
    get aloft() { return aloft(); },
    /** Bragi: the different blows he has heard in a row. */
    get heard() { return heard; },
    /** Gunnlöð: her pots, the song, whether she waits for it, how much of it came back and the pot she is singing. */
    pots,
    get tune() { return tune; },
    get waiting() { return who === 'gunnlod' && tune.length > 0 && act !== 'dash'; },
    get answered() { return answered; },
    get note() { return POT_NAMES[tune[sung]] ?? ''; },
    /** Baugi: which way he spins, 1 when his yaw grows, and whether his drill is coming off. */
    get drift() { return drift; },
    get loosened() { return who === 'baugi' && threads > UNSCREW * 0.5; },
    /** Fjalar's brother. */
    brother,
    /** Utgarda-Loki: the cat. */
    cat,
    /** Elli: is she coming for a hug? */
    get hugging() { return hugging || who === 'elli' && act === 'dash'; },
    /** Hugi: seconds side by side with the hero. */
    get beside() { return act === 'dash' ? abreast : 0; },
    /** The Curupira: which of his bushes he is in, -1 for none. */
    get lair() { return lair; }, bushes, get tracks() { return { steps, yaw: toes }; }, bag, barrels, get swell() { return swell; },
    /** Sköll: the middle of the ring he runs. */
    get track() { return track; },
    /** The Cuca: how many times she has yawned. */
    get naps() { return naps; },
    /** The Mapinguari: how far round the hand on his belly is, 0 to 1. */
    get hour() { return hour; },
    /** The Bicho-Papão: how big he looks, times his size. */
    get grown() { return grown; },
    /** The coffee of Matinta Perera. */
    coffees,
    /** 0..1 during a duel, otherwise null. */
    get health() { return who && boss.health / boss.full; },
    get act() { return act; },
    begin(name: Villain, at: THREE.Vector3) {
      falling.left = 0;
      if (falling.body) falling.body.object.visible = false;
      who = form = name;
      burning = bound = bare = grip = beats = twirl = still = moved = dark = scorch = bites = bow = depth = tries = below = wary = 0;
      mask = 4;
      bodies[name].bind(0);
      put();
      loose();
      lying.height = 2 * LOOKS.boto.size;
      if (name === 'fenrir') bodies.fenrir.object.scale.setScalar(LOOKS.fenrir.size);
      boss.body = bodies[name];
      boss.radius = LOOKS[name].radius;
      boss.health = boss.full = LOOKS[name].health * level.health;
      boss.wait = 0;
      boss.reload = 2;
      boss.feet.copy(at);
      if (!walks(name)) boss.feet.y += 9; // the others rise from the beacon
      middle(boss);
      boss.goal.copy(boss.position);
      boss.yaw = bodies[name].object.rotation.y;
      velocity.set(0, 0, 0);
      wave.live = false;
      waveMesh.material.color.set(name === 'thrym' || name === 'jormungandr' ? 0x59c8ff : 0xff8a2a).multiplyScalar(2.2);
      stuck = spin = volley = hint = empty = 0;
      hour = bitten = naps = quiet = din = rude = drowsy = grace = 0;
      if (name === 'papao') volley = -1; // his entrance is still to come
      leapt = false;
      calling = 7;
      cool = 2.5;
      round = ROUNDS;
      for (const g of reflections) g.radius = LOOKS.miragem.radius;
      go(walks(name) ? 'idle' : 'fly');
      if (name === 'thjazi') kindle(chest);
      if (name === 'boto') grip = HOLD; // nobody starts the duel by winning it
      if (name === 'boitata') { // the coil opens behind it, from the ground up
        glare = GLARE * 2;
        nape(boss, links[0]);
        links.forEach((p, i) => { if (i) p.set(at.x + Math.cos(i * 0.6) * 1.5, THREE.MathUtils.lerp(links[0].y, at.y + 0.6, i / LINKS), at.z + Math.sin(i * 0.6) * 1.5); });
      }
      if (name === 'jormungandr') { // the same, in a wide coil
        cool = 8;
        slack = 1;
        collar(boss.feet, boss.yaw, coils[0]);
        coils.forEach((p, i) => { if (i) { const a = i * 0.32, r = 3 + i * 0.05; p.set(at.x + Math.cos(a) * r, THREE.MathUtils.lerp(coils[0].y, at.y + 0.8, Math.min(1, i / 24)), at.z + Math.sin(a) * r); } });
        tip();
        if (typeof document !== 'undefined' && !kin.length) kin = (['fenrir', 'loki'] as const).map((v) => { const body = createBody(v, LOOKS[v].size, createSkin(v)); scene.add(body.object); return body; });
      }
      if (name === 'nidhogg') { // out of the hole under the beacon
        den.copy(at);
        rise(maw);
          hang(boss);
      }
      if (name === 'tenaz') { home = 1; shell = SHELL * level.health; crates.forEach(berth); }
      if (name === 'hel') {
        half = 1;
        whirl = 0;
        change = CHANGE;
        bound = ROUNDS;
        round = 0;
        if (typeof document !== 'undefined' && !lap) { lap = createBody('fenrir', LOOKS.fenrir.size * 0.5, createSkin('fenrir')); scene.add(lap.object); }
      }
      if (name === 'papao') { loom(at, 1, 1); middle(boss); }
      if (name === 'hrym') oars.forEach(rig);
      if (name === 'matinta') { seat = null; serve(chest); }
      if (name === 'miragem') shuffle();
      if (name === 'cuca') wind(CORES);
      if (name === 'lobisomem') { frights = 0; sidle = -1; Object.assign(bag, { wait: 0, health: LOCK * level.health, radius: 1.25, flash: 0 }); }
      if (name === 'mula') ridden = frights = round = 0;
      if (name === 'iara') { round = 3; frights = ignored = 0; curious = false; }
      if (name === 'curupira') { lair = -1; sidle = -1; round = 1; frights = 0; steps.length = 0; }
      if (name === 'skrymir') { frights = 0; asleep = 5; }
      if (name === 'hugi') { abreast = frights = 0; rush = 9; round = 0; veer = 1; heading.set(0, 0, 1); }
      if (name === 'elli') { frights = bites = 0; round = 0; hugging = false; }
      if (name === 'utgarda') { swell = 1; round = frights = 0; rested = 1.2; }
      if (name === 'cabra') { frights = bites = lies = 0; round = 1; }
      noosed = 0;
      if (name === 'vaqueiro') { frights = bites = lies = 0; round = 1; }
      for (const n of nuggets) n.on = false;
      laden = 0;
      if (name === 'mae') { frights = bites = lies = taste = 0; round = 1; }
      if (name === 'boi') vigil = frights = bites = tries = round = 0;
      if (name === 'anoes') {
        frights = bites = lies = round = amid = 0;
        brother.feet.copy(boss.feet).add(to.set(Math.cos(boss.yaw) * 5, 0, -Math.sin(boss.yaw) * 5));
        city.collide(brother.feet, 1.7, 4.6);
        Object.assign(brother, { wait: 0, yaw: boss.yaw, radius: LOOKS.anoes.radius, health: 1, full: 1, reload: 0 });
        brother.goal.set(0, 0, 0);
        middle(brother);
      }
      if (name === 'baugi') { frights = bites = lies = threads = 0; round = 1; }
      if (name === 'gunnlod') {
        frights = bites = lies = round = answered = 0;
        tune = [];
        sung = -1;
        pots.forEach((p) => Object.assign(p, { wait: 0, health: 1, full: 1, radius: 1.35, reload: 0, flash: 0 }));
        roost(boss, 0, 1);
      }
      if (name === 'bragi') { frights = bites = lies = round = echoes = 0; heard = []; novelty = 9; }
      if (name === 'perna') { tries = bites = lies = round = echoes = 0; poked = 9; rooted = false; }
      if (name === 'fulo') { frights = tries = bites = lies = round = echoes = 0; gift = false; serve(boss.feet, honeys); }
      if (name === 'pisa') { frights = tries = bites = lies = round = climbs = miffed = perched = 0; tower = false; }
      if (name === 'romao') { frights = tries = bites = lies = round = caught = winded = 0; tamed = lost = false; call(boss); saci.yaw = boss.yaw; }
      if (name === 'ran') { frights = tries = bites = lies = round = meals = 0; dry = 2; }
      if (name === 'garm' && toy) { frights = tries = bites = lies = round = 0; dropBall(); Object.assign(toy, { wait: 0, health: 1, radius: TOY + 0.35, reload: 0, flash: 0, hostile: false }); }
      if (name === 'nott') { frights = tries = bites = lies = round = sparks = 0; plant(boss); }
      if (name === 'surt') { frights = tries = bites = lies = round = duty = astray = 0; for (const c of cinders) c.t = 0; setPost(boss); }
      if (name === 'alamoa') { frights = tries = bites = lies = round = meals = 0; furnishBall(boss); }
      if (name === 'barba') { frights = tries = bites = lies = round = meals = 0; age = 1; flood(boss); }
      if (name === 'caninana') { frights = tries = bites = lies = round = meals = ashore = 0; sinking = false; fitHatches(boss); }
      if (name === 'cobra') frights = tries = bites = lies = round = meals = guests = 0;
      if (name === 'treze') frights = tries = bites = round = sways = swept = undone = lean = leaning = tossed = 0;
      if (name === 'leppa') { frights = tries = bites = round = shove = snug = idling = 0; fitDrifts(boss); }
      if (name === 'gato') { frights = tries = bites = round = lies = spry = teased = reel = 0; noted = combat.marks; fitRinks(boss); }
      if (name === 'gryla') frights = tries = bites = round = lies = stuffed = brimming = 0;
      if (name === 'velha') hugged = frights = round = 0;
      if (name === 'alviss') sunned = note = shade = stayed = frights = 0;
      if (name === 'logi') { swell = 1; meals = frights = 0; barrels.forEach(pour); }
      if (name === 'skoll') {
        frights = 0;
        noticed = BLIND;
        lapse = Math.random() * Math.PI * 2;
        layTrack(at);
        lapse = Math.atan2(at.x - course.x, at.z - course.z);
        track.set(at.x - Math.sin(lapse) * TRACK, at.y, at.z - Math.cos(lapse) * TRACK); // and climbs from it to the sky
        go('walk');
      }
      if (name === 'eclipse') { open = OPEN_TIME; charge(); }
    },
    /** True when the villain is beaten. */
    update(dt: number) {
      if (!who) return false;
      if (boss.health <= 0) return true;
      clock += dt;
      hint -= dt;
      MINDS[who](boss, dt);
      if (walks(form)) middle(boss);
      flyGifts(dt);
      spread(dt);
      return false;
    },
    end(won: boolean) {
      if (!who) return;
      put();
      loose();
      if (who === 'loki' && form !== 'loki') { form = 'loki'; boss.body!.object.visible = false; }
      if (who === 'nidhogg') { boss.feet.copy(den); puff(spot.copy(den).setY(den.y + 1.5), 0x6a4a30, 40); }
      if (won) {
        const time = who === 'jormungandr' ? ASLEEP : who === 'hel' ? SEATED : who === 'cuca' ? ASLEEP : FALL;
        Object.assign(falling, { left: time, time, body: bodies[who], name: who }).feet.copy(boss.feet);
        falling.ground = Math.max(0, city.groundHeight(boss.feet.x, boss.feet.z, boss.feet.y + 1));
        falling.yaw = who === 'jormungandr' ? clearing(boss.feet, falling.ground, boss.yaw) : boss.yaw;
        if (!GENTLE.includes(who)) combat.burst(boss.position, 1);
        for (const g of reflections) if (g.wait <= 0) puff(g.position, 0x6ff5ee);
      }
      for (const f of [boss, ...reflections, ...cores, ...gifts, ...crates, ...oars, ...barrels, ...pots, brother, bag, cat, ...bushes, ...toy ? [toy] : []]) remove(f);
      wave.live = false;
      lair = -1;
      who = null;
    },
    /** Every frame, after update: villains wait at their beacons unless a mission runs. */
    draw(dt: number, waiting: { kind: string; position: THREE.Vector3 }[]) {
      if (falling.left > 0) {
        falling.left -= dt;
        falling.feet.y = Math.max(falling.ground, falling.feet.y - 14 * dt);
        place(falling.body!, falling.feet, falling.body!.object.rotation.y);
        falling.body!.pose('down', dt, 1 - falling.left / falling.time);
        if (falling.name === 'fenrir') falling.body!.puppy(Math.min(1, (1 - falling.left / FALL) * 1.5));
        if (falling.left <= 0) {
          falling.body!.object.visible = false;
          if (falling.name === 'fenrir') { puff(spot.copy(falling.feet).setY(falling.feet.y + 1), 0xff9df0, 40); falling.body!.puppy(0); falling.body!.bind(0); }
          else if (falling.name === 'tenaz' || falling.name === 'boto') puff(spot.copy(falling.feet).setY(falling.feet.y + 1), 0x9fd8ff, 40);
          else if (falling.name === 'jormungandr') for (const p of coils) puff(p, 0x9fe8f0, 3);
          else if (falling.name === 'nidhogg') for (let i = 0; i < 40; i++) combat.particles.emit(falling.feet.x + rand(1.5), falling.feet.y + 1 + rand(1), falling.feet.z + rand(1.5), rand(5), 5 + rand(3), rand(5), 1.6, 0.5, i % 3 ? 0x7fae3a : 0xc9781f, 1);
          else if (falling.name === 'hel') puff(spot.copy(falling.feet).setY(falling.feet.y + 1.5), 0xcfeffa, 60);
          else if (falling.name === 'hrym') for (let i = 0; i < 6; i++) puff(spot.copy(falling.feet).add(to.set(rand(5), 1 + rand(1), rand(5))), 0xcfe6f0, 14);
          else if (falling.name === 'lobisomem') puff(spot.copy(falling.feet).setY(falling.feet.y + 1), 0xfffaf0, 60);
          else if (falling.name === 'mula') puff(spot.copy(falling.feet).setY(falling.feet.y + 4), 0xffb03a, 60);
          else if (falling.name === 'iara') puff(spot.copy(falling.feet).setY(falling.feet.y + 2), 0x9fe4ff, 70);
          else if (falling.name === 'curupira') puff(spot.copy(falling.feet).setY(falling.feet.y + 2), 0x86c94a, 70);
          else if (falling.name === 'skrymir') puff(spot.copy(falling.feet).setY(falling.feet.y + 3), 0xdfe9ff, 60);
          else if (falling.name === 'hugi') puff(spot.copy(falling.feet).setY(falling.feet.y + 2), 0x8fdcff, 70);
          else if (falling.name === 'elli') puff(spot.copy(falling.feet).setY(falling.feet.y + 2), 0xf2c4d8, 60);
          else if (falling.name === 'utgarda') puff(spot.copy(falling.feet).setY(falling.feet.y + 2), 0xa3172c, 80);
          else if (falling.name === 'cabra') puff(spot.copy(falling.feet).setY(falling.feet.y + 2), 0xffcc33, 70);
          else if (falling.name === 'vaqueiro') puff(spot.copy(falling.feet).setY(falling.feet.y + 2), 0xc9a878, 60);
          else if (falling.name === 'mae') puff(spot.copy(falling.feet).setY(falling.feet.y + 2), 0xffd45e, 80);
          else if (falling.name === 'boi') { puff(spot.copy(falling.feet).setY(falling.feet.y + 3), 0xff5aa0, 50); puff(spot, 0xffcf4a, 50); puff(spot, 0x4fa0ff, 50); }
          else if (falling.name === 'anoes') for (const at of [falling.feet, brother.feet]) puff(spot.copy(at).setY(at.y + 2), 0xffc04a, 50);
          else if (falling.name === 'baugi') puff(spot.copy(falling.feet).setY(falling.feet.y + 2), 0xf2b90f, 60);
          else if (falling.name === 'gunnlod') puff(spot.copy(falling.feet).setY(falling.feet.y + 2), 0xffcf6a, 70);
          else if (falling.name === 'bragi') for (let i = 0; i < 3; i++) puff(spot.copy(falling.feet).setY(falling.feet.y + 1 + i * 1.6), i ? 0xf5ecd4 : 0xffd45e, 30);
          else if (falling.name === 'perna') puff(spot.copy(falling.feet).setY(falling.feet.y + 1), 0xf0bd48, 60);
          else if (falling.name === 'fulo') puff(spot.copy(falling.feet).setY(falling.feet.y + 2), 0x7cc04a, 60);
          else if (falling.name === 'pisa') puff(spot.copy(falling.feet).setY(falling.feet.y + 1), 0xc4623a, 60);
          else if (falling.name === 'romao') for (let i = 0; i < 3; i++) puff(spot.copy(falling.feet).setY(falling.feet.y + 1 + i), [0xd8202c, 0x2f9a5c, 0xffd45e][i], 30);
          else if (falling.name === 'ran') for (let i = 0; i < 3; i++) puff(spot.copy(falling.feet).setY(falling.feet.y + 1 + i * 1.5), [0xf2fbfa, 0x2f8fb0, 0xff6426][i], 30);
          else if (falling.name === 'garm') for (let i = 0; i < 3; i++) puff(spot.copy(falling.feet).setY(falling.feet.y + 1 + i), [0xc8803a, 0xc4122a, 0xd6f24a][i], 26);
          else if (falling.name === 'nott') for (let i = 0; i < 3; i++) puff(spot.copy(falling.feet).setY(falling.feet.y + 1 + i * 1.6), [0xffc35e, 0xf08aa6, 0x9a7be0][i], 34);
          else if (falling.name === 'surt') for (let i = 0; i < 3; i++) puff(spot.copy(falling.feet).setY(falling.feet.y + 1 + i * 1.6), [0xff3b30, 0xffb45a, 0xff7a1a][i], 36);
          else if (falling.name === 'alamoa') for (let i = 0; i < 3; i++) puff(spot.copy(falling.feet).setY(falling.feet.y + 1 + i * 1.6), [0xfff3c0, 0xff8c78, 0xffffff][i], 32);
          else if (falling.name === 'barba') for (let i = 0; i < 3; i++) puff(spot.copy(falling.feet).setY(falling.feet.y + 1 + i * 1.6), [0x9fe8ff, 0xff7a3a, 0xffffff][i], 34);
          else if (falling.name === 'caninana') for (let i = 0; i < 3; i++) puff(spot.copy(falling.feet).setY(falling.feet.y + 1 + i * 1.6), [0xffc81f, 0xe8413a, 0xbff2ff][i], 34);
          else if (falling.name === 'cobra') for (let i = 0; i < 3; i++) puff(spot.copy(falling.feet).setY(falling.feet.y + 1 + i * 1.6), [0xffdf94, 0xf6f1e6, 0xe0452e][i], 40);
          else if (falling.name === 'treze') puff(falling.feet, 0xf4f7ff, 60);
          else if (falling.name === 'leppa') puff(falling.feet, 0xf4f7ff, 60);
          else if (falling.name === 'gato') puff(falling.feet, 0xd23a3a, 40);
          else if (falling.name === 'gryla') for (const hex of [0xffd27a, 0xdfe6ee]) puff(spot.copy(falling.feet).setY(falling.feet.y + 3), hex, 40);
          else if (falling.name === 'velha') puff(spot.copy(falling.feet).setY(falling.feet.y + 3), 0xffd23e, 60);
          else if (falling.name === 'alviss') puff(spot.copy(falling.feet).setY(falling.feet.y + 1), 0xf4e6c4, 50);
          else if (falling.name === 'logi') puff(spot.copy(falling.feet).setY(falling.feet.y + 1), 0xffb060, 50);
          else if (falling.name === 'skoll') for (let i = 0; i < 60; i++) combat.particles.emit(falling.feet.x + rand(1), falling.feet.y + 1.5, falling.feet.z + rand(1), rand(4), 9 + rand(5), rand(4), 2, 0.6, i % 3 ? 0xffb52e : 0xfff0b0, 0);
          else if (falling.name === 'cuca') for (let i = 0; i < 60; i++) combat.particles.emit(falling.feet.x + rand(2), falling.feet.y + 1.5 + rand(1.5), falling.feet.z + rand(2), rand(1), 1 + rand(0.6), rand(1), 2.6, 0.5, i % 3 ? 0xcfc4ee : 0xffe08a, 0);
          else if (falling.name === 'mapinguari') for (let i = 0; i < 50; i++) combat.particles.emit(falling.feet.x + rand(1.5), falling.feet.y + 1 + rand(1), falling.feet.z + rand(1.5), rand(6), 5 + rand(4), rand(6), 1.5, 0.5, i % 3 ? 0xe0a83c : 0xfff6dc, 0.5);
          else if (falling.name === 'papao') puff(spot.copy(falling.feet).setY(falling.feet.y + 1), 0x6a549c, 50);
          else if (falling.name === 'matinta') puff(spot.copy(falling.feet).setY(falling.feet.y + 2), 0xb08a62, 60);
          else if (falling.name === 'hrungnir') puff(spot.copy(falling.feet).setY(falling.feet.y + 1.5), 0xc9c0b2, 50);
          else if (falling.name === 'boitata') puff(spot.copy(falling.feet).setY(falling.feet.y + 1), 0xffb43a, 40);
          else combat.burst(spot.copy(falling.feet).setY(falling.feet.y + 1.5), 1.6);
        }
      }
      bodies.boto?.hatless(who === 'boto' ? bare > 0 : falling.left > 0 && falling.name === 'boto');
      bodies.boto?.dance(who === 'boto' ? beats : performance.now() / 1000 / BEAT);
      const bowed = falling.left > 0 && falling.name === 'boitata';
      bodies.boitata?.burn(who === 'boitata' ? !dark : !bowed, who !== 'boitata');
      bodies.alviss?.petrify(who === 'alviss' && act === 'stun');
      const lit = who === 'logi' ? act !== 'stun' : !(falling.left > 0 && falling.name === 'logi');
      bodies.logi?.burn(lit, false);
      if (lit && who !== 'logi') bodies.logi?.object.scale.setScalar(LOOKS.logi.size);
      for (const c of barrels) {
        c.flash = Math.max(0, c.flash - 5 * dt);
        if (!(c.mesh.visible = c.wait <= 0)) continue;
        c.mesh.position.copy(c.feet);
        c.mesh.rotation.y = c.yaw;
        c.mesh.scale.setScalar(2.3 * (1 + c.flash * 0.08));
        if (Math.random() < dt * 3) combat.particles.emit(c.feet.x + rand(0.5), c.feet.y + 2, c.feet.z + rand(0.5), rand(0.8), 2.4, rand(0.8), 0.8, 0.3, 0x9fe4ff, 1); // it slops over
      }
      lumps.visible = who === 'mae' && act === 'dash';
      if (lumps.visible) {
        nuggets.forEach((n, i) => {
          bead.position.copy(n.at).y += Math.sin(clock * 3 + i) * 0.15;
          bead.rotation.set(clock * 1.3 + i, clock * 1.9 + i * 2, 0);
          bead.scale.setScalar(n.on ? Math.min(1, clock * 3, (length - clock) * 1.2) * (0.8 + (i % 3) * 0.2) : 0);
          bead.updateMatrix();
          lumps.setMatrixAt(i, bead.matrix);
        });
        bead.scale.setScalar(1);
        lumps.instanceMatrix.needsUpdate = true;
      }
      rope.visible = loop.visible = who === 'vaqueiro' && noosed > 0;
      if (rope.visible) {
        grasp(boss);
        loop.position.copy(knot);
        loop.rotation.set(noosed === 2 ? 0 : Math.sin(clock * 11) * 0.2, clock * 9, 0);
        loop.scale.setScalar(noosed === 2 ? 0.55 : 1);
        const sag = noosed === 2 ? Math.max(0, leash - fist.distanceTo(knot)) * 0.16 : 0.5, at = (k: number, out: THREE.Vector3) => out.lerpVectors(fist, knot, k / ROPE).setY(THREE.MathUtils.lerp(fist.y, knot.y, k / ROPE) - Math.sin((k / ROPE) * Math.PI) * sag);
        for (let k = 0; k < ROPE; k++) {
          at(k, bead.position);
          at(k + 1, spot);
          bead.scale.set(1, 1, bead.position.distanceTo(spot) + 0.03);
          bead.lookAt(spot);
          bead.updateMatrix();
          rope.setMatrixAt(k, bead.matrix);
        }
        bead.scale.setScalar(1);
        rope.instanceMatrix.needsUpdate = true;
      }
      if (cat.mesh) {
        cat.mesh.visible = cat.wait <= 0;
        cat.mesh.position.copy(cat.feet);
        cat.mesh.rotation.set(0, cat.yaw + Math.sin(performance.now() / 900) * 0.12, 0);
        cat.mesh.scale.setScalar(CAT);
      }
      for (const b of bushes) {
        b.flash = Math.max(0, b.flash - 4 * dt);
        if (!(b.mesh.visible = b.wait <= 0)) continue;
        b.mesh.position.copy(b.feet);
        b.mesh.rotation.set(Math.sin(clock * 23) * 0.09 * b.flash, b.yaw, Math.sin(clock * 3 + b.yaw) * 0.03);
        b.mesh.scale.setScalar(BUSH * Math.min(1, 0.2 + clock * 3));
      }
      for (const [i, mesh] of prints.entries()) if (mesh.visible = lair >= 0 && i < steps.length) { mesh.position.copy(steps[i]); mesh.rotation.y = toes; mesh.scale.set(i % 2 ? 2.1 : -2.1, 1.5, 2.1); }
      beads[0].visible = who === 'boitata';
      if (beads[1].visible = who === 'boitata' && !dark) beads[0].material = scales[0]; else beads[0].material = scales[1];
      if (who === 'boitata') {
        const { size } = LOOKS.boitata, wave = (i: number, out: THREE.Vector3) => { const k = performance.now() / 1000 * 3.4 - i * 0.5; return out.copy(links[i]).add(side.set(Math.cos(boss.yaw), 0, -Math.sin(boss.yaw)).multiplyScalar(Math.sin(k) * 0.5 * Math.min(1, i / 6))); };
        for (let i = 0; i < LINKS; i++) {
          wave(i, bead.position);
          bead.lookAt(wave(Math.max(0, i - 1), spot));
          if (!i) bead.lookAt(nape(boss, spot).setY(spot.y + 1));
          bead.scale.setScalar(size * taper(i));
          bead.updateMatrix();
          for (const mesh of beads) mesh.setMatrixAt(i, bead.matrix);
        }
        for (const mesh of beads) mesh.instanceMatrix.needsUpdate = true;
      }
      const asleep = falling.left > 0 && falling.name === 'jormungandr', loosened = who === 'jormungandr' || asleep;
      bodies.jormungandr?.coil(!loosened, asleep && falling.left < ASLEEP - 4);
      for (const mesh of hide) mesh.visible = loosened;
      if (asleep) { boss.yaw += (falling.yaw - boss.yaw) * (1 - Math.exp(-2 * dt)); falling.body!.object.rotation.y = boss.yaw; }
      if (asleep) ring(falling.feet, boss.yaw, 1 - Math.exp(-2.5 * dt), falling.ground);
      if (loosened) {
        const { size } = LOOKS.jormungandr;
        pieces.forEach((at, k) => {
          at.forEach((i, n) => {
            bead.position.copy(coils[i]);
            if (i) bead.lookAt(coils[i - 1]); else bead.rotation.set(-0.9, boss.yaw, 0, 'YXZ');
            // Longer where it is stretched, or the wall it leans on has pulled it apart.
            bead.scale.setScalar(size * (k === 3 ? 1 : slim(i)));
            if (!k && i) bead.scale.z = Math.max(size * slim(i), coils[i].distanceTo(coils[i - 1]) / STEP);
            bead.updateMatrix();
            hide[k].setMatrixAt(n, bead.matrix);
          });
          hide[k].instanceMatrix.needsUpdate = true;
        });
      }
      // The bridge of the rainbow brings her brother and her father.
      kin.forEach((body, i) => {
        const since = ASLEEP - falling.left;
        if (!(body.object.visible = asleep && since > 2.2)) { if (!asleep || since < 0.6) return; }
        const ahead = 8.2 + i * 2.6, yaw = falling.yaw;
        spot.set(falling.feet.x + Math.sin(yaw) * ahead + Math.cos(yaw) * i * 2.6, 0, falling.feet.z + Math.cos(yaw) * ahead - Math.sin(yaw) * i * 2.6);
        spot.y = floor(spot.x, spot.z, falling.feet.y + 3);
        if (since < 3) for (let n = 0; n < 5; n++) { const c = Math.floor(Math.random() * 7); combat.particles.emit(spot.x + (c - 3) * 0.35 * Math.cos(yaw), spot.y + Math.random() * 22, spot.z - (c - 3) * 0.35 * Math.sin(yaw), 0, -6, 0, 0.7, 0.8, RAINBOW[c], 0); }
        place(body, spot, yaw + Math.PI);
        if (!i) body.puppy(1);
        body.pose('idle', dt);
      });
      twirl = Math.max(0, twirl - dt * 2.2);
      bodies.nidhogg?.burrow(who !== 'nidhogg');
      if (hat.visible = who === 'boto' && bare > 0) { hat.rotation.y += dt * 5; hat.rotation.z = Math.sin(clock * 2.4) * 0.35; }
      bodies.mapinguari?.tick(who === 'mapinguari' ? Math.floor(hour * 24) / 24 : -1);
      bodies.thrym?.crack(!!who && form === 'thrym' && act === 'stun');
      bodies.tenaz?.shell(who === 'tenaz' ? home : falling.left > 0 && falling.name === 'tenaz' ? 0 : 1, who === 'tenaz' ? 2 - Math.floor(Math.min(0.99, shell / (SHELL * level.health)) * 3) : 0);
      for (const c of crates) {
        c.flash = Math.max(0, c.flash - 5 * dt);
        if (!(c.mesh.visible = c.wait <= 0)) continue;
        c.mesh.position.copy(c.feet);
        c.mesh.rotation.y = c.yaw;
        c.mesh.scale.setScalar(LOOKS.tenaz.size * (1 + c.flash * 0.05));
      }
      bodies.noel?.carry(who !== 'noel' || (empty -= dt) <= 0);
      for (const g of gifts) {
        if (!(g.mesh.visible = g.wait <= 0)) continue;
        g.mesh.position.copy(g.position);
        g.mesh.rotation.x += dt * (g.back ? 16 : 5);
        g.mesh.rotation.y += dt * 3;
      }
      for (const name of roster) {
        const body = bodies[name], post = waiting.find((b) => b.kind === name);
        if ((who && name === form) || (falling.left > 0 && falling.name === name)) continue;
        body.object.visible = !!post && post.position.distanceTo(chest) < SHOWN;
        if (!body.object.visible) continue;
        place(body, spot.copy(post!.position).setY(post!.position.y + (walks(name) || name === 'matinta' ? 0 : 0.5)), Math.atan2(chest.x - post!.position.x, chest.z - post!.position.z));
        if (name === 'papao') { loom(post!.position, dt, 1); body.object.scale.setScalar(LOOKS.papao.size * grown); }
        body.pose('idle', dt);
      }
      for (const f of [boss, ...reflections]) {
        if (f.wait > 0 || !f.body) continue;
        f.flash = Math.max(0, f.flash - 5 * dt);
        place(f.body, f.feet, f.yaw + (1 - (1 - twirl) ** 2) * Math.PI * 2);
        f.body.object.scale.setScalar(LOOKS[form].size * (1 + f.flash * 0.05 + (who === 'fenrir' ? bound * 0.1 : 0)) * bulk());
        f.body.pose(f === boss ? act : f.reload < 0.6 ? 'aim' : f.reload > 1.7 ? 'strike' : 'fly', dt, clock / length, act === 'walk' ? pace : velocity.length());
        if (f === boss && who === 'perna' && act === 'walk') f.body.object.position.y += f.body.skip * 0.9; // one foot can only hop
      }
      if (sheets.length) {
        const after = falling.left > 0 && falling.name === 'bragi', t = performance.now() / 1000;
        bodies.bragi.unhand(who === 'bragi' ? act === 'stun' : after);
        sheets.forEach((mesh, i) => {
          if (!(mesh.visible = who === 'bragi' || after)) return;
          const { position: at } = bodies.bragi.object, a = t * 0.9 + i * 2.094, lit = after || act === 'stun' || i < heard.length;
          mesh.position.set(at.x + Math.sin(a) * 1.9, at.y + 6.1 + Math.sin(t * 1.7 + i) * 0.2, at.z + Math.cos(a) * 1.9);
          mesh.rotation.set(0.15, a, Math.sin(t * 1.3 + i * 2) * 0.2);
          mesh.material.emissiveIntensity += ((lit ? 0.9 : 0) - mesh.material.emissiveIntensity) * (1 - Math.exp(-6 * dt));
        });
      }
      for (const [i, p] of pots.entries()) {
        const post = waiting.find((o) => o.kind === 'gunnlod'), near = !who && !!post && bodies.gunnlod.object.visible;
        p.reload -= dt;
        p.flash = Math.max(0, p.flash - dt * (act === 'dash' ? 0.9 : 1.6));
        if (!(p.mesh.visible = p.wait <= 0 || near)) continue;
        if (p.wait <= 0) p.mesh.position.copy(p.position);
        else { const { position: at, rotation: { y } } = bodies.gunnlod.object, [across, up] = PERCH[i]; p.mesh.position.set(at.x + Math.cos(y) * across, at.y + up, at.z - Math.sin(y) * across); }
        const kept = who === 'gunnlod' && act !== 'dash' && (act === 'stun' || tune.slice(0, answered).includes(i)); // the ones that answered stay lit
        p.mesh.rotation.y += dt * (0.5 + p.flash * 5);
        p.mesh.rotation.z = Math.sin(performance.now() / 90) * p.flash * 0.12;
        p.mesh.scale.setScalar(1 + p.flash * 0.3);
        p.mesh.material.emissiveIntensity = Math.max(p.flash * 1.6, kept ? 0.55 : 0);
      }
      if (gust) {
        const off = who === 'baugi' ? act === 'stun' : falling.left > 0 && falling.name === 'baugi';
        bodies.baugi.drill(off, act === 'dash' && who === 'baugi' ? -Math.max(0, threads) * 2 : 0, who === 'baugi' ? Math.max(0, threads) / UNSCREW * 0.3 : 0);
        if (gust.visible = who === 'baugi' && act === 'dash') { gust.position.copy(boss.feet); gust.rotation.y += drift * 7 * dt; gust.scale.set(drift, 1, 1); }
      }
      if (brother.body) {
        const b = brother, body = brother.body, post = waiting.find((o) => o.kind === 'anoes'), after = falling.left > 0 && falling.name === 'anoes';
        if (who === 'anoes') {
          b.flash = Math.max(0, b.flash - 5 * dt);
          place(body, b.feet, b.yaw);
          body.object.scale.setScalar(LOOKS.anoes.size * (1 + b.flash * 0.05));
          body.pose(act === 'walk' || act === 'leap' || act === 'aim' && !(round % 2) || act === 'strike' && !(round % 2) ? b.goal.x > 1 ? 'walk' : 'idle' : act === 'dash' && clock < HEAVE ? 'aim' : act, dt, act === 'dash' ? 1 : clock / length, b.goal.x);
        } else if (after) { body.object.visible = true; body.pose('down', dt); }
        else if (body.object.visible = bodies.anoes.object.visible && !!post) { // side by side, at their beacon
          const { position: at, rotation: { y } } = bodies.anoes.object;
          place(body, spot.set(at.x + Math.cos(y) * 3.4, at.y, at.z - Math.sin(y) * 3.4), y);
          body.pose('idle', dt);
        }
      }
      // Hel sits down in her chair, and a puppy runs to her and jumps into her lap.
      bodies.hel?.half(who === 'hel' || falling.left > 0 && falling.name === 'hel' ? half : 1);
      const seated = falling.left > 0 && falling.name === 'hel';
      if (chair.visible = seated) { chair.position.copy(falling.feet); chair.rotation.y = falling.body!.object.rotation.y; chair.scale.x = LOOKS.hel.size * half; }
      if (lap) {
        const since = SEATED - falling.left;
        if (lap.object.visible = seated && since > 1.4) {
          const { size } = LOOKS.hel, yaw = falling.body!.object.rotation.y, run = Math.min(1, (since - 1.4) / 1.3), jump = THREE.MathUtils.clamp((since - 2.4) / 0.6, 0, 1), ahead = THREE.MathUtils.lerp(12, 0.42 * size, run);
          spot.set(falling.feet.x + Math.sin(yaw) * ahead, 0, falling.feet.z + Math.cos(yaw) * ahead);
          spot.y = THREE.MathUtils.lerp(floor(spot.x, spot.z, falling.feet.y + 3), falling.feet.y + 0.57 * size, jump) + Math.sin(jump * Math.PI) * 0.8;
          place(lap, spot, yaw + Math.PI * (1 - jump * 0.6));
          lap.puppy(1);
          lap.pose(run < 1 ? 'walk' : 'idle', dt, 0, run < 1 ? 5 : 0);
          if (jump === 1 && Math.random() < dt * 5) combat.particles.emit(spot.x + rand(0.6), spot.y + 1, spot.z + rand(0.6), rand(0.5), 1.6, rand(0.5), 1.1, 0.4, 0xff9df0, 0);
        }
      }
      bodies.hrym?.row((i) => who !== 'hrym' || oars[i].wait <= 0);
      // Hrungnir stands on his shield, and sits down on it when he is beaten.
      const sits = falling.left > 0 && falling.name === 'hrungnir';
      if (slab.visible = who === 'hrungnir' && act === 'stun' || sits) {
        const { size } = LOOKS.hrungnir, { object } = bodies.hrungnir;
        slab.position.copy(sits ? falling.feet : boss.feet).y += SLAB * size * 0.5;
        slab.rotation.set(-Math.PI / 2, 0, object.rotation.y);
        object.position.y += SLAB * size;
        if (sits && Math.random() < dt * 30) { const s = Math.random() < 0.5 ? 1 : -1, y = object.rotation.y; combat.particles.emit(object.position.x + (Math.sin(y) * 0.45 + Math.cos(y) * 0.11 * s) * size, object.position.y + 1.1 * size, object.position.z + (Math.cos(y) * 0.45 - Math.sin(y) * 0.11 * s) * size, Math.cos(y) * s * 2.5, 3, -Math.sin(y) * s * 2.5, 0.9, 0.5, 0x8fd8ff, 1); }
      }
      if (rungs.visible = burrow.visible = who === 'nidhogg') {
        const { size } = LOOKS.nidhogg, { object } = bodies.nidhogg;
        burrow.position.copy(den).y += sill;
        object.position.y -= depth * (boss.feet.y - den.y + 2.4 * size);
        // A loose curve from the hole, straight up, to the back of the neck.
        const end = bodies.nidhogg.root(aimedAt), up = Math.max(2, den.distanceTo(end) * 0.45);
        const from = spot.copy(den).setY(den.y - 1.2), neck = to.set(-Math.sin(boss.yaw), -0.7 + bow * 1.2, -Math.cos(boss.yaw)).normalize().multiplyScalar(up).add(end);
        const at = (t: number, out: THREE.Vector3) => { const s = 1 - t; return out.set(0, 0, 0).addScaledVector(from, s * s * s).addScaledVector(from, 3 * s * s * t).setY(from.y * s * s * s + (from.y + up) * 3 * s * s * t).addScaledVector(neck, 3 * s * t * t).addScaledVector(end, t * t * t); };
        for (let i = 0; i < RUNGS; i++) {
          at((i + 0.5) / RUNGS, bead.position);
          bead.lookAt(at((i + 1) / RUNGS, ahead));
          bead.scale.setScalar(size * (0.86 + 0.14 * (i / RUNGS)));
          bead.scale.z = Math.max(bead.scale.x * 0.55, (bead.position.distanceTo(ahead) * 2) / RUNG);
          bead.updateMatrix();
          rungs.setMatrixAt(i, bead.matrix);
        }
        rungs.instanceMatrix.needsUpdate = true;
      }
      bodies.matinta?.owl(who === 'matinta' && act !== 'stun');
      if (toy && (toy.mesh.visible = who === 'garm')) {
        spot.subVectors(toy.position, toy.mesh.position).setY(0);
        const far = spot.length();
        if (far > 0.001 && far < 3 && ballIs !== 'mouth') toy.mesh.rotateOnWorldAxis(to.set(spot.z, 0, -spot.x).divideScalar(far), far / TOY); // it rolls
        toy.mesh.position.copy(toy.position);
      }
      if (who === 'treze') {
        const down = act === 'stun';
        for (const part of ['saia', 'tronco', 'coxa-e', 'coxa-d']) bodies.treze.show(part, !down);
        bodies.treze.show('monte', down);
        bodies.treze.object.rotation.z = down ? 0 : -leaning;
      }
      if (who === 'caninana' && act === 'dash') bodies.caninana.object.position.y -= SUNK; // below the street
      if (who === 'gryla') {
        bulge += ((act === 'stun' ? 0.55 : brimming > 0 ? 1.32 + Math.sin(clock * 6) * 0.05 : 0.7 + stuffed * 0.45) - bulge) * Math.min(1, dt * 7);
        bodies.gryla.stuff(bulge);
      }
      if (who === 'gato') bodies.gato.show('cachecol', act === 'down');
      if (frozen) {
        frozen.sheets.forEach((group, i) => { if ((group.visible = who === 'gato')) group.position.copy(rinks[i]); });
        if ((frozen.spark.visible = who === 'gato' && teased > 0)) { frozen.spark.position.copy(glint).y += 0.2; frozen.ring.scale.setScalar(0.8 + ((teased * 2.5) % 1) * 1.6); }
      }
      snowdrifts?.forEach((group, i) => { if ((group.visible = who === 'leppa')) group.position.copy(heaps[i]); });
      doors?.forEach(({ group, cover }, i) => {
        if (!(group.visible = who === 'caninana')) return;
        const h = hatches[i], open = h === out && act === 'stun', k = h.shake;
        group.position.copy(h.at);
        cover.position.set(open ? HATCH * 1.5 : 0, open ? 0.5 : k * (0.12 + Math.abs(Math.sin(clock * 23)) * 0.22), 0);
        cover.rotation.set(Math.sin(clock * 31) * 0.09 * k, 0, open ? -1.1 : Math.cos(clock * 27) * 0.09 * k);
      });
      if (pond && (pond.group.visible = who === 'barba')) {
        pond.group.position.copy(puddle);
        ripples = (ripples + dt * 0.4) % 1;
        pond.rings.forEach((ring, i) => { const t = (ripples + i / 3) % 1; ring.scale.setScalar(0.3 + t * PUDDLE * 0.9); ring.material.opacity = 0.7 * (1 - t); });
        const fluffy = act === 'stun';
        bodies.barba.show('pompom', fluffy);
        bodies.barba.show('barba', !fluffy && age === 1);
        bodies.barba.show('barbab', !fluffy && age === 2);
      }
      if (ballroom) {
        const { stands, wide, core, echo, halo } = ballroom, on = who === 'alamoa';
        stands.forEach(({ group, silver }, i) => {
          if (!(group.visible = on)) return;
          const m = mirrors[i];
          group.position.copy(m.at);
          group.rotation.y = Math.atan2(boss.feet.x - m.at.x, boss.feet.z - m.at.z);
          silver.emissiveIntensity = Math.min(1, m.lit * 1.4) * 0.9;
        });
        const lit = on && act === 'dash', grown = Math.min(1, clock / 0.9);
        wide.visible = lit; core.visible = lit;
        if (lit) for (const mesh of [wide, core]) {
          mesh.position.copy(beam.from);
          mesh.lookAt(spot.copy(beam.from).add(beam.way));
          mesh.scale.set(grown * beam.reach / 16, grown * beam.reach / 16, Math.max(0.1, beam.reach));
        }
        if (echo.visible = on && act === 'stun') {
          echo.position.copy(seen.at).y += MIRROR.tall / 2 + 0.4;
          echo.lookAt(boss.position);
          echo.scale.set(1, 1, echo.position.distanceTo(boss.position));
        }
        if (halo.visible = on && act !== 'stun') { halo.position.copy(boss.position); halo.scale.set(8, 10, 1).multiplyScalar(1 + Math.sin(clock * 3) * 0.03); }
      }
      if (watchpost) {
        const { group, fill, falls } = watchpost, on = who === 'surt';
        if (group.visible = on) {
          group.position.copy(post);
          fill.scale.setScalar(Math.max(0.01, POST * (act === 'stun' ? 1 : Math.min(1, duty / WATCH))));
          fill.visible = act === 'stun' || duty > 0.05;
        }
        falls.forEach(({ mark, coal }, i) => {
          const { at, t } = cinders[i], k = t / SPARK_FALL;
          if (!(mark.visible = coal.visible = on && t > 0)) return;
          mark.position.copy(at).y += 0.16;
          mark.scale.setScalar(SPARK_WIDE * (0.45 + 0.55 * (1 - k)));
          coal.position.copy(at).y += 0.3 + k * 13;
          coal.rotation.set(clock * 7, clock * 5, 0);
        });
      }
      if (steed) {
        const on = who === 'nott', dawn = act === 'stun';
        lanterns.forEach(({ group, fire, halo }, i) => {
          const l = lamps[i];
          l.glow += ((l.lit > 0 ? 1 : 0) - l.glow) * Math.min(1, dt * 7);
          group.visible = on;
          if (!on) return;
          group.position.copy(l.at);
          const flick = 1 + Math.sin(clock * 13 + i * 2) * 0.07 + Math.sin(clock * 29 + i) * 0.04;
          fire.visible = halo.visible = l.glow > 0.03;
          fire.scale.set(l.glow * 1.25, l.glow * 1.35 * flick, l.glow * 1.25);
          halo.scale.setScalar(l.glow * (1.7 + flick * 0.5) * (dawn ? 1.4 : 1));
        });
        if (steed.group.visible = on) {
          steed.group.position.copy(horse);
          steed.group.rotation.y = Math.atan2(boss.feet.x - horse.x, boss.feet.z - horse.z) + 0.9;
          grazing += ((dawn ? -0.15 : 0.95 + Math.sin(clock * 1.7) * 0.05) - grazing) * Math.min(1, dt * 2);
          steed.nod.rotation.x = grazing;
          if (Math.random() < dt * 5) combat.particles.emit(horse.x + rand(1), horse.y + 2 + rand(0.5), horse.z + rand(1), 0, -1.5, 0, 0.9, 0.18, 0xcfe8ff, 0);
        }
      }
      if (seine && line) {
        bodies.ran.show('teia', who === 'ran' && act === 'stun');
        if (line.visible = seine.visible = who === 'ran' && act === 'dash') {
          const n = netting, k = Math.min(1, clock / UNFOLD), open = 1 - (1 - k) ** 3, { x, y, z } = boss.feet;
          seine.position.set(x + n.way.x * n.off, THREE.MathUtils.lerp(y + 3, n.height, open), z + n.way.z * n.off);
          seine.rotation.set(0, n.yaw, 0);
          seine.scale.set(n.sx * (0.08 + open * 0.92), n.sy * (0.08 + open * 0.92), 1 + Math.sin(clock * 9) * 0.12);
          line.position.set(x + n.way.x * 1.2, y + 3.1, z + n.way.z * 1.2);
          line.lookAt(seine.position);
          line.scale.set(1, 1, line.position.distanceTo(seine.position));
        }
      }
      if (whirlwind && saci.body) {
        const after = falling.left > 0 && falling.name === 'romao';
        if (whirlwind.visible = who === 'romao' && act === 'dash') {
          const grown = Math.min(1, clock / 0.4);
          whirlwind.position.copy(boss.feet);
          whirlwind.rotation.set(-velocity.z * -0.012, whirlwind.rotation.y + dt * 11, -velocity.x * 0.012);
          whirlwind.scale.set(grown, grown, grown);
          for (let i = 0; i < 2; i++) { const a = Math.random() * 6.3; combat.particles.emit(boss.feet.x + Math.sin(a) * 1.6, boss.feet.y + 0.3, boss.feet.z + Math.cos(a) * 1.6, Math.cos(a) * 5, 3 + rand(1), -Math.sin(a) * 5, 0.8, 0.35, i ? 0xd9c7a4 : 0x7a9a4a, 0.4); }
        }
        if (saci.body.object.visible = who === 'romao' || after) {
          if (after) { // side by side: the Saci keeps the cap in his hand, and tells a joke without it
            const { x, y, z } = falling.feet, turn = falling.body!.object.rotation.y;
            saci.feet.set(x + Math.cos(turn) * 2.6, floor(x + Math.cos(turn) * 2.6, z - Math.sin(turn) * 2.6, y + 1.5), z - Math.sin(turn) * 2.6);
            saci.yaw = turn;
            saci.act = 'cap';
          }
          saci.body.object.position.copy(saci.feet);
          saci.body.object.rotation.y = saci.yaw;
          saci.body.pose(saci.act, dt);
          if (!after && Math.random() < dt * 12) combat.particles.emit(saci.feet.x + rand(1), saci.feet.y + 4.2, saci.feet.z + rand(1), rand(0.3), 2.6, rand(0.3), 1.8, 0.4, 0x5fe08a, 0.3); // so that he is easy to find
        }
        const joint = who === 'romao' ? act !== 'stun' && !tamed : !after;
        bodies.romao.cap(joint);
      }
      if (tiles && (tiles.visible = who === 'pisa' && tower && !!boss)) {
        const { x, y, z } = boss!.feet, tall = Math.min(TILES, Math.ceil((y - base) / 0.85)), t = performance.now() / 1000;
        for (let i = 0; i < (tiles.count = tall); i++) { // it sways the most in the middle
          const bend = Math.sin((i / Math.max(1, tall)) * Math.PI) * Math.min(0.5, tall * 0.02);
          tile.position.set(x + Math.sin(t * 2.1 + i * 0.15) * bend, y - i * 0.85, z + Math.cos(t * 1.7 + i * 0.12) * bend);
          tile.rotation.y = i * 1.3;
          tile.updateMatrix();
          tiles.setMatrixAt(i, tile.matrix);
        }
        tiles.instanceMatrix.needsUpdate = true;
      }
      for (const { at, full, mesh } of honeys) {
        if (!(mesh.visible = full)) continue;
        mesh.position.copy(at);
        mesh.rotation.y += dt * 0.6;
        if (Math.random() < dt * 14) combat.particles.emit(at.x + rand(0.8), at.y + 1.8, at.z + rand(0.8), rand(0.4), 2.4 + rand(0.6), rand(0.4), 2.2, 0.5, 0xffb52e, 0.4); // it shines from far away
      }
      if (carried && (carried.visible = who === 'fulo' && gift)) { // over his shoulder
        carried.position.set(hero.position.x, hero.position.y + 2.3 + Math.sin(performance.now() / 300) * 0.06, hero.position.z);
        carried.rotation.y += dt;
      }
      for (const cup of coffees) {
        const { at, mesh } = cup;
        if (!(mesh.visible = cup.full)) continue;
        mesh.position.copy(at);
        // Steam that is seen from far away, like smoke from a kitchen.
        const shared = cup === seat;
        if (Math.random() < dt * (shared ? 5 : 14)) combat.particles.emit(at.x + rand(0.4), at.y + 1.7, at.z + rand(0.4), rand(0.4), 2.6 + rand(0.6), rand(0.4), shared ? 0.7 : 2.4, shared ? 0.3 : 0.9, 0xfff3dd, 0);
      }
      for (const { lit, at, mesh, tongues } of fires) {
        if (!(mesh.visible = lit)) continue;
        mesh.position.copy(at);
        tongues.forEach((t, i) => { const k = performance.now() / 1000 * (7 + i * 3) + at.x; t.scale.set(1 - i * 0.4, (1 - i * 0.35) * (1 + Math.sin(k) * 0.16), 1 - i * 0.4); t.rotation.y = k * 0.4; });
        if (Math.random() < dt * 8) combat.particles.emit(at.x + rand(0.5), at.y + 1.6, at.z + rand(0.5), rand(0.6), 3, rand(0.6), 0.9, 0.3, 0xffa040, 0);
      }
      const nextLoop = loops.find((l) => l.on && !l.done);
      for (const l of loops) if (l.mesh.visible = l.on && !l.done) l.mesh.scale.setScalar(l === nextLoop ? 1 + Math.sin(performance.now() / 130) * 0.07 : 0.6);
      // The reflections blink, which tells them from the real one.
      ghostly.opacity = performance.now() % 1500 < 380 ? 0.22 : 1;
      if (waveMesh.visible = wave.live) {
        waveMesh.position.copy(wave.at);
        waveMesh.scale.set(wave.radius, WAVE_TALL * (1 - (wave.radius / WAVE_END) * 0.6), wave.radius);
        waveMesh.material.opacity = 0.6 * (1 - wave.radius / WAVE_END) + 0.08;
      }
      cores.forEach((c, i) => {
        if (who === 'cuca') coreMeshes[i].visible = false; else if (alarms.length) alarms[i].visible = false;
        const ringing = who === 'cuca' && alarms.length > 0, mesh = ringing ? alarms[i] : coreMeshes[i];
        c.flash = Math.max(0, c.flash - 5 * dt);
        if (!(mesh.visible = c.wait <= 0)) return;
        mesh.position.copy(c.position);
        if (ringing) mesh.rotation.set(0, Math.atan2(chest.x - c.position.x, chest.z - c.position.z), Math.sin(performance.now() / 14 + i) * (performance.now() / 1000 % 1 < 0.6 ? 0.14 : 0.02)); // it shakes as it rings
        else mesh.rotation.set(spin * 1.3, spin * 2 + i, 0);
        mesh.scale.setScalar((ringing ? 2.1 : 1) * (1 + c.flash * 0.3));
      });
      if (dome.visible = who === 'eclipse' && cores.some((c) => c.wait <= 0)) { dome.position.copy(boss.position); dome.scale.setScalar(4 + Math.sin(spin * 4) * 0.08 + boss.flash * 0.2); }
    },
  };
  return villains;
}
