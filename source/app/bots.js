/* ---------- pixel bots: one hand-drawn 16x16 character per agent ----------
   Each sprite is written as its left half (8 columns) and mirrored.
   o outline · b body · h highlight · s shade · g visor · E eyes
   z light metal · y grey · w paper white · m mint glow                     */
const BOTS = {
  'dev-1': { kind: 'Antenna bot', px: [
    '......oo', '......oh', '......oo', '.......o', '...ooooo', '..ohhhhh', '..obgggg', '..obgEEg',
    '..obgEEg', '..obgggg', '..osbbbb', '...ooooo', '....obbs', '...ozobb', '...oo.ob', '......oo'] },
  'dev-2': { kind: 'Headphone bot', px: [
    '........', '........', '....oooo', '...ozzzz', '..ozoooo', '.oozohhh', '.oyyobgg', '.oyyobEg',
    '.oyyobEg', '.oyyobgg', '.oo.osbb', '....oooo', '.....obb', '....obhb', '....obbb', '....oooo'] },
  'verifier': { kind: 'Monocle drone', px: [
    '........', '........', '.....ooo', '....ohhh', '...ohbbb', '..ohbzzz', '..obzggg', '..obzgEE',
    '..obzgEE', '..obzggg', '..osbzzz', '...osbbb', '....oooo', '......oo', '.....omm', '......mm'] },
  'docs': { kind: 'Bookworm', px: [
    '........', '........', '........', '...ooooo', '..ohhhhh', '..obbbbb', '..obzzzz', '..obzEzb',
    '..obzzzb', '..obbbbb', '..osssss', '..oooooo', '...owwww', '...owyyy', '...owwww', '...ooooo'] },
  'deploy': { kind: 'Rocket', px: [
    '.......o', '......oh', '.....ohb', '.....obb', '....ohbb', '....obzz', '....obzE', '....obzE',
    '....obzz', '....obbb', '....osbb', '...obsbb', '..oobsbb', '.ossosss', '.ooo.omm', '.......m'] },
  'security': { kind: 'Knight', px: [
    '......oo', '......oh', '...ooooo', '..ohhhhh', '.ohbbbbb', '.obbbbbb', '.obooooo', '.obgEggg',
    '.obooooo', '.obbsbbb', '.osbbsbb', '..ossbbb', '...ossss', '....osss', '.....oss', '......oo'] },
  'tester': { kind: 'Bug catcher', px: [
    '...o....', '....o...', '.....ooo', '....ohhh', '...ohbbb', '...obEEb', '...obEEb', 'oo.obbbb',
    '..oobsss', 'oo.obbbb', '..oobsss', 'oo.obbbb', '...osbbb', '....osss', '.....ooo', '........'] },
  'designer': { kind: 'Artist', px: [
    '........', '.......o', '....oooo', '..oyyyyy', '.oyyyyyy', '..oooooo', '..ohhhhh', '.ohbbbbb',
    '.obbEbbb', '.obbEbbb', '.obhbbbb', '.osbbbbb', '..osssss', '...ooooo', '....omm.', '........'] },
  'data': { kind: 'Database', px: [
    '........', '....oooo', '..oohhhh', '.ohhhhhh', '.osshhhh', '.obsssss', '.obbbbbb', '.obbgggg',
    '.obbgEgg', '.obbgggg', '.obsssss', '.obbbbbb', '.obbbbbb', '.ossssss', '..oossss', '....oooo'] },
  'ops': { kind: 'Gearhead', px: [
    '........', '......oo', '...oo.oh', '...ohoob', '....obbb', '..oobbbb', '.ohbbggg', '.obbgEEg',
    '.obbgEEg', '.ohbbggg', '..oobbbb', '....obbb', '...osoob', '...oo.os', '......oo', '........'] }
};
const mixC = (hex, to, t) => { const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16); const ch = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t); return `rgb(${ch(16)},${ch(8)},${ch(0)})`; };
const botCache = {};
/* moods: idle, blink, work, wait (!), happy (^ ^), sad (grey eyes, droop) */
function botURL(name, color, mood = 'idle') {
  const k = name + color + mood; if (botCache[k]) return botCache[k];
  const B = BOTS[name]; if (!B) return avatarRandom(name, color);
  const rows = B.px.map(h => h + [...h].reverse().join(''));
  const glow = rows.some(r => r.includes('g'));
  const P = { o: '#121212', b: color, h: mixC(color, '#FFFFFF', .38), s: mixC(color, '#000000', .32), g: '#0D1714', z: '#C9C9C6', y: '#5E5E5A', w: '#F4F4F2', m: '#35EFC0' };
  const eyeBg = glow ? P.g : P.b;
  const eyes = []; rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'E') eyes.push([x, y]); }));
  const ys = eyes.map(e => e[1]), top = Math.min(...ys), bot = Math.max(...ys);
  const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d');
  rows.forEach((r, y) => [...r].forEach((ch, i) => { if (ch === '.' || ch === 'E') return; x.fillStyle = P[ch]; x.fillRect(i, y, 1, 1); }));
  const eyeC = mood === 'sad' ? P.y : mood === 'work' ? P.w : glow ? P.m : P.o;
  eyes.forEach(([i, y]) => {
    let on = true;
    if (mood === 'blink' && bot > top) on = y === bot;
    if (mood === 'happy' && bot > top) on = y === top;
    if (mood === 'sad' && bot > top) on = y === bot;
    x.fillStyle = on ? (mood === 'blink' && bot === top ? (glow ? P.y : P.s) : eyeC) : eyeBg; x.fillRect(i, y, 1, 1);
    if (!glow && on && mood !== 'blink' && mood !== 'sad' && y === top && bot > top && rows[y][i - 1] !== 'E') { x.fillStyle = P.w; x.fillRect(i, y, 1, 1); } // eye shine
  });
  if (mood === 'wait') { x.fillStyle = P.m; [[15, 0], [15, 1], [15, 2], [15, 4]].forEach(([i, y]) => x.fillRect(i, y, 1, 1)); }
  if (mood === 'happy') { x.fillStyle = P.m; [[0, 1], [1, 0], [14, 0], [15, 1]].forEach(([i, y]) => x.fillRect(i, y, 1, 1)); }
  return (botCache[k] = c.toDataURL());
}
