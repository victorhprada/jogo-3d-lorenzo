// Gera a narração e a música na ElevenLabs e mistura nos dois vídeos. Uso: node video/narrar.mjs [--video=carcara-cameras] [--trilha]
// --video escolhe o corte (padrão: carcara); --trilha usa a trilha gerada mesmo havendo video/voz/minha-musica.mp3.
// Cada fala vira um arquivo em video/voz/ e entra no segundo marcado. Fala já gerada não é paga de novo:
// para regravar uma, apague o arquivo dela.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const VOZ = 'NvHN9pLXN2C3JhUv7ZCi'; // Rannox Elion
const AQUI = dirname(fileURLToPath(import.meta.url));
// [segundo em que começa, segundo em que a cena acaba, fala]
// Os colchetes são direções de atuação do modelo eleven_v3; não são lidos em voz alta.
export const FALAS = [
  [0.4, 7, '[deep, ominous] Em Porto Áureo... uma pessoa comum veste a armadura. [intense] E se torna... o Carcará!'],
  [7.3, 11.5, '[awe] Ele rasga o céu, a duzentos e setenta por hora!'],
];

// A chave vem da variável de ambiente ou das Chaves do macOS (item "carcara-elevenlabs"); nunca fica em arquivo do projeto.
const guardada = () => { try { return execFileSync('security', ['find-generic-password', '-s', 'carcara-elevenlabs', '-w'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };
const chave = process.env.ELEVENLABS_API_KEY || guardada();
mkdirSync(join(AQUI, 'voz'), { recursive: true });
const arquivos = [], ganhos = [], entradas = [];
const TEMPO = 1.08; // a voz atuada fala devagar: acelera um pouco, sem mudar o tom
let livre = 0; // quando a fala anterior termina
const { spawnSync } = await import('node:child_process');
for (const [i, [comeca, acaba, text]] of FALAS.entries()) {
  const mp3 = join(AQUI, 'voz', `${String(i + 1).padStart(2, '0')}.mp3`);
  if (!existsSync(mp3)) {
    if (!chave) throw new Error('Falta a chave da ElevenLabs: guarde nas Chaves do macOS como "carcara-elevenlabs" ou passe ELEVENLABS_API_KEY.');
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOZ}?output_format=mp3_44100_128`, {
      method: 'POST', headers: { 'xi-api-key': chave, 'content-type': 'application/json' },
      body: JSON.stringify({ text, model_id: 'eleven_v3', language_code: 'pt', voice_settings: { stability: 0.5 } }),
    });
    if (!r.ok) throw new Error(`ElevenLabs recusou a fala ${i + 1}: ${r.status} ${await r.text()}`);
    writeFileSync(mp3, Buffer.from(await r.arrayBuffer()));
  }
  const dura = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3])) / TEMPO;
  // Uma fala nunca começa em cima da anterior: se preciso, entra um pouco depois do planejado.
  const entra = Math.max(comeca, livre + 0.2);
  livre = entra + dura;
  entradas.push(entra);
  console.log(`${i + 1}. ${entra.toFixed(1)}s a ${livre.toFixed(1)}s${entra > comeca ? ` (atrasada ${(entra - comeca).toFixed(1)}s)` : ''}${livre > acaba ? ` (passa ${(livre - acaba).toFixed(1)}s da cena)` : ''}: ${text}`);
  arquivos.push(mp3);
  // Cada fala sai num volume; todas sobem até o pico de -2 dB.
  ganhos.push(-2 - Number(/max_volume: (\S+)/.exec(spawnSync('ffmpeg', ['-i', mp3, '-af', 'volumedetect', '-f', 'null', '-']).stderr)[1]));
}
// Trilha original, gerada uma vez; apague video/voz/musica.mp3 para pedir outra.
// Um arquivo seu em video/voz/minha-musica.mp3 tem preferência sobre a trilha gerada.
const propria = join(AQUI, 'voz', 'minha-musica.mp3'), musica = existsSync(propria) && !process.argv.includes('--trilha') ? propria : join(AQUI, 'voz', 'musica.mp3');
if (!existsSync(musica)) {
  if (!chave) throw new Error('Falta a chave da ElevenLabs: guarde nas Chaves do macOS como "carcara-elevenlabs" ou passe ELEVENLABS_API_KEY.');
  const r = await fetch('https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128', {
    method: 'POST', headers: { 'xi-api-key': chave, 'content-type': 'application/json' },
    body: JSON.stringify({ music_length_ms: 57000, force_instrumental: true, prompt: 'Epic cinematic orchestral trailer music for a superhero flying game. Dark low strings and a distant horn for the first seven seconds, then driving war drums, fast string ostinato and heroic brass rising steadily, biggest climax around forty seconds with choir pads, ending on one huge final hit and a short tail. Instrumental, no vocals.' }),
  });
  if (!r.ok) throw new Error(`ElevenLabs recusou a música: ${r.status} ${await r.text()}`);
  writeFileSync(musica, Buffer.from(await r.arrayBuffer()));
}
const n = FALAS.length, video = process.argv.find((a) => a.startsWith('--video='))?.slice(8) ?? 'carcara';
for (const formato of ['horizontal', 'vertical']) {
  // Com música sua o vídeo sai com outro nome, para não apagar a versão que pode ser publicada.
  const entrada = join(AQUI, `${video}-${formato}.mp4`), fim = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', entrada]));
  const saida = join(AQUI, `${video}-${formato}-narrado${musica === propria ? '-musica-propria' : ''}.mp4`);
  // A música toca num volume só, com ou sem voz, e some no fim.
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', entrada, ...arquivos.flatMap((a) => ['-i', a]), '-i', musica,
    '-filter_complex', `${FALAS.map((_, i) => `[${i + 1}:a]atempo=${TEMPO},volume=${ganhos[i].toFixed(1)}dB,adelay=${Math.round(entradas[i] * 1000)}:all=1[a${i}]`).join(';')};${FALAS.map((_, i) => `[a${i}]`).join('')}amix=inputs=${n}:normalize=0,apad[voz];`
      + `[${n + 1}:a]volume=-7dB,afade=in:d=0.5,afade=out:st=${(fim - 2).toFixed(2)}:d=2[m];[m][voz]amix=inputs=2:normalize=0,volume=3dB,alimiter=limit=0.9[a]`,
    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', fim.toFixed(2), '-movflags', '+faststart', saida], { stdio: 'inherit' });
  console.log(saida);
}
