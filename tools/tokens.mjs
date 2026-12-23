// The design tokens of the AlterX interface, as the app uses them (source/app/style.css).
export const COLOURS = [
  ['bg', '#191919', 'Page', 'The main area behind everything.'],
  ['pn', '#1F1F1F', 'Panel', 'Sidebar, cards, panels.'],
  ['pn2', '#252525', 'Raised', 'Buttons, inputs, tiles.'],
  ['ln', '#303030', 'Line', 'Every edge and divider.'],
  ['ln2', '#4A4A4A', 'Strong line', 'Button edges, keycaps.'],
  ['shd', '#0C0C0C', 'Shadow', 'The hard drop shadow.'],
  ['mu', '#8A8A86', 'Muted', 'Labels, hints, chart bars.'],
  ['tx', '#C9C9C6', 'Text', 'Everything people read.'],
  ['ink', '#F4F4F2', 'Ink · in progress', 'Headings, work in progress.'],
  ['hi', '#35EFC0', 'Mint', 'Done, or your turn. The only accent.'],
  ['bad', '#FF7A6B', 'Red', 'Stop and delete, nothing else.'],
  ['onhi', '#141414', 'On mint', 'Text on a mint fill.']
];
export const TYPE = [
  ['Pixel', "'Silkscreen', monospace", '400', 'Names, labels, tags, keycaps, stat numbers. Always capitals.'],
  ['Reading', "'Chillax', system-ui, sans-serif", '400 · 500 · 600', 'Everything people read: sentences, buttons, chat, the record.']
];
export const SIZES = [
  ['Label', '10–11px', 'Silkscreen, +6% letter spacing'], ['Tag · keycap', '10px', 'Silkscreen'], ['Body', '15.5px / 1.55', 'Chillax 400'], ['Button', '14.5px', 'Chillax 500'], ['Small button', '13.5px', 'Chillax 500'],
  ['Gate question', '20–21px / 1.35', 'Chillax 500'], ['Screen sentence', '26–44px / 1.22', 'Silkscreen (Arcade)'], ['Section heading', '22px', 'Silkscreen'], ['Stat number', '26–40px', 'Silkscreen'], ['Request box', '19px / 1.45', 'Chillax 400']
];
export const SPACE = [['gap', '16px', 'Default gap between blocks (12px in Compact)'], ['page', '44px 28px 70px', 'Padding of a screen (26px 16px on phones)'], ['panel', '20px 22px', 'Padding inside a panel'], ['button', '10px 18px', 'Padding of a button (6px 12px small)'], ['row', '14px 16px', 'Padding of a run row'], ['width', '1040px', 'Widest a screen gets (820px for forms)']];
export const RADIUS = [['rad', '12px', 'Panels'], ['radb', '9px', 'Buttons'], ['rad2', '10px', 'Rows, tiles'], ['kbd', '5px', 'Keycaps'], ['tag', '4px', 'Tags']];
export const SHADOW = [['psh', '0 6px 0 #0C0C0C', 'Panels: hard, straight down'], ['bsh', '0 4px 0 #0C0C0C', 'Buttons, rows, chips'], ['press', 'translateY(4px) + no shadow', 'A pressed button']];
export const MOTION = [
  ['press', '60ms', '—', 'A button drops 4px while held'], ['tick', '120ms', 'steps(2–3)', 'Switch knob, trash can appearing'], ['toast', '200ms', 'steps(4)', 'Toast slides in'],
  ['frame', '230ms', '1 frame', 'One frame of a bot'], ['fold', '260ms', 'steps(4)', 'A deleted row folds away'], ['in', '300ms', 'steps(4)', 'A chat message arrives'], ['shake', '400ms', 'steps(6)', 'Reject, stop, refuse'],
  ['walk', '450ms', 'steps(6)', 'The bot walks to the next stage'], ['wipe', '450ms', 'steps(6)', 'The intro screen closes'], ['flash', '600ms', 'steps(3)', 'A stage tile clears'], ['beat', '650ms', '—', 'Runs move forward one step'],
  ['burst', '700ms', 'steps(7)', 'Approve, finish, add to team'], ['coin', '900ms', 'steps(6)', 'A coin floats up from a tile'], ['blink', '1000ms', 'steps(2)', 'Anything waiting for you'],
  ['hold', '1200ms', 'steps(12)', 'Hold to confirm'], ['undo', '6000ms', 'linear', 'The undo bar: the only smooth motion']
];
export const TOKENS_CSS = `/* AlterX interface tokens v1.0. The same in every template: colours never change. */
:root{
${COLOURS.map(([k, v, n]) => `  --${k}:${v}; /* ${n} */`).join('\n')}
  --go:#35EFC0;   /* done (same as mint) */
  --run:#F4F4F2;  /* in progress (same as ink) */
  --px:'Silkscreen',monospace;
  --f:'Chillax',system-ui,sans-serif;
  --bw:2px;       /* every edge */
${RADIUS.filter(r => r[0].startsWith('rad')).map(([k, v, n]) => `  --${k}:${v}; /* ${n} */`).join('\n')}
  --psh:0 6px 0 #0C0C0C;
  --bsh:0 4px 0 #0C0C0C;
  --gap:16px;
${MOTION.filter(m => m[0] !== 'frame').map(([k, v, s]) => `  --t-${k}:${v};${s !== '—' ? ` /* ${s} */` : ''}`).join('\n')}
}
`;
export const TOKENS_JSON = {
  name: 'AlterX interface', version: '1.0',
  color: Object.fromEntries(COLOURS.map(([k, v, n, u]) => [k, { value: v, name: n, use: u }])),
  font: { pixel: { family: 'Silkscreen', weight: 400, case: 'uppercase', use: TYPE[0][3] }, reading: { family: 'Chillax', weights: [400, 500, 600], use: TYPE[1][3] } },
  size: Object.fromEntries(SIZES.map(([k, v, u]) => [k.toLowerCase().replace(/\W+/g, '-'), { value: v, use: u }])),
  space: Object.fromEntries(SPACE.map(([k, v, u]) => [k, { value: v, use: u }])),
  radius: Object.fromEntries(RADIUS.map(([k, v, u]) => [k, { value: v, use: u }])),
  border: { width: '2px', color: '#303030', strong: '#4A4A4A' },
  shadow: Object.fromEntries(SHADOW.map(([k, v, u]) => [k, { value: v, use: u }])),
  motion: Object.fromEntries(MOTION.map(([k, v, s, u]) => [k, { duration: v, easing: s === '—' ? 'none' : s, use: u }]))
};
