// Every page of the site, in order. Each one: id, path, number, nav name, title, lead sentence, body.
import fs from 'node:fs';
import path from 'node:path';
import { OUT } from './lib.mjs';
import { esc, code, sec, table, bot, kbd, icon } from './ui.mjs';
import { SCREENS } from './screens.mjs';
import { COMPONENTS } from './p-components.mjs';
import { PATTERNS, EFFECTS, BOTSPAGE, TEMPLATES, SOUND, WRITING, TOKENS } from './p-more.mjs';

const BOTN = ['dev-1', 'dev-2', 'verifier', 'docs', 'deploy', 'security', 'tester', 'designer', 'data', 'ops'];
const SHOTS = (() => { try { return JSON.parse(fs.readFileSync(path.join(OUT, 'shots', 'shots.json'))); } catch (e) { return {}; } })();

/* ---------------- home ---------------- */
const SECTIONS = [
  ['/live/', 'Live app', 'The whole app, running in the page, with a list of things to try.'],
  ['/principles/', 'Principles', 'Five rules every screen follows, from pixel names to one true sentence.'],
  ['/screens/', 'Screens', 'Fourteen screens from the app, each with numbered parts and a phone version.'],
  ['/components/', 'Components', 'Every button, input, tag, tile, card and panel, live, with copyable HTML and CSS.'],
  ['/patterns/', 'Patterns', 'Gates, delete with undo, hold to confirm, stop, refusals, budgets and shortcuts.'],
  ['/effects/', 'Effects and motion', 'Every effect with a Play button, its timing, and where the app uses it.'],
  ['/bots/', 'Pixel bots', 'Ten animated 16×16 characters, six moods each, with sprite sheets and GIFs.'],
  ['/templates/', 'Templates', 'Arcade, Studio, Clay and Workspace side by side: what changes and what never does.'],
  ['/sound/', 'Sound', 'Ten 8-bit sounds you can play, and when each one plays in the app.'],
  ['/writing/', 'Writing', 'The words the interface uses, and what to say instead of what not to say.'],
  ['/tokens/', 'Tokens', 'Colour, type, spacing, corners, shadows and motion as CSS variables and JSON.']
];
const home = () => `
<section class="x-hero">
  <span class="lab">AlterX · Interface v1.0</span>
  <h1 class="x-h1">A control room for AI agents that plays like a game.</h1>
  <div class="x-parade" aria-label="The ten AlterX bots">${BOTN.map(n => `<figure>${bot(n, 'idle', '', ' width="80" height="80"')}<figcaption>${n}</figcaption></figure>`).join('')}</div>
  <div class="x-cta"><a class="btn hi x-big" href="/live/">Open the app <kbd>▶</kbd></a><a class="btn" href="/principles/">Read the principles</a><a class="link" href="/app/">Full screen ↗</a></div>
</section>
<section class="x-sec">
  <div class="x-facts">
    <div><span class="lab">Screens</span><b>${SCREENS.length}</b></div>
    <div><span class="lab">Bots</span><b>10</b></div>
    <div><span class="lab">Moods</span><b>6</b></div>
    <div><span class="lab">Templates</span><b>4</b></div>
    <div><span class="lab">Sounds</span><b>10</b></div>
  </div>
</section>
<section class="x-sec">
  <h2 class="x-h2">Every part of the interface</h2>
  <p class="x-p">Each page shows the real app: screenshots taken from it, components built from its own CSS, and the bots, sounds and effects running on its own code.</p>
  <div class="x-cards">${SECTIONS.map(([h, t, d], i) => `<a class="x-card" href="${h}"><span class="x-num">${String(i + 1).padStart(2, '0')}</span><b>${t}</b><span>${d}</span></a>`).join('')}</div>
</section>`;

/* ---------------- live app ---------------- */
const live = () => `
<section class="x-sec" style="padding-top:28px">
<div class="x-live">
  <div><div class="x-frame"><iframe src="/app/" title="The AlterX app" loading="eager"></iframe></div>
    <div class="x-figcap"><span class="x-small">The app keeps its settings, team and workflows in your browser. Runs are sample data and move on their own.</span><a class="link" href="/app/">Open it full screen ↗</a></div></div>
  <aside class="x-try x-box"><span class="lab">Things to try</span>
    <ol class="x-steps" style="margin-top:12px">
      <li><b>Press start</b>Click the intro screen, or press any key. Sound plays from then on; ${kbd('M')} turns it off.</li>
      <li><b>Switch templates</b>Press ${kbd('P')}, or the name at the top right. Try Workspace, then back to Arcade.</li>
      <li><b>Approve a gate</b>Run 0042 is waiting. Press Approve on Home, or ${kbd('A')}. Reject is ${kbd('B')}.</li>
      <li><b>Delete a run and undo it</b>Open Runs, point at a finished run, press the trash can, then Undo in the toast within six seconds.</li>
      <li><b>Hold to reset</b>Settings, Data: hold the red button for 1.2 seconds. Let go early and nothing happens.</li>
      <li><b>Run the tour</b>Guide, then Take the tour. Ten steps, ${kbd('→')} to move on.</li>
      <li><b>Ask for something</b>Type a request on Home and press Enter. You get a plan and a price; nothing runs until you press Start.</li>
      <li><b>Search</b>${kbd('Ctrl K')} jumps anywhere. ${kbd('?')} lists every shortcut.</li>
    </ol>
    <p class="x-small" style="margin-top:16px">Keys work once you have clicked inside the app.</p>
  </aside>
</div>
</section>`;

/* ---------------- principles ---------------- */
const principles = () => `
${sec('pixel', '01 Pixel for names, Chillax for reading', 'Names, labels, tags, keycaps and numbers in stats are set in <b>Silkscreen</b>, a pixel font, always in capitals. Anything a person reads as a sentence is <b>Chillax</b>: descriptions, chat, gate questions, the record, buttons. A paragraph is never set in pixels.', `
<div class="x-g2">
  <div class="x-stage col left" data-live>
    <div class="row"><span class="lab">Gate · level 2 · run 0042</span><span class="sp"></span><span class="tag wait">needs you</span></div>
    <p style="font:500 20px/1.35 var(--f);color:var(--ink);margin:4px 0 0">dev-1 wants to install the package “decimal-tools”.</p>
    <p style="margin:0;font-size:14.5px">It adds one dependency and can be undone. Cost: none. Your answer is recorded as #0042-118.</p>
    <div class="row"><button class="btn go" data-say="Approved. Recorded as #0042-118." data-snd="yes">Approve <kbd>A</kbd></button><button class="btn" data-say="Rejected. The run carries on without it." data-snd="no">Reject <kbd>B</kbd></button></div>
  </div>
  <div class="x-box"><span class="lab">In this card</span><ul class="x-ul">
    <li><b>Pixel:</b> the label “Gate · level 2 · run 0042”, the tag “needs you”, the keycaps A and B.</li>
    <li><b>Chillax:</b> the question, the reason, and the button words.</li>
    <li>Pixel text is 10–11px for labels with 6% letter spacing, 22–44px for screen titles and stat numbers.</li>
    <li>Chillax body text is 15.5px with a 1.55 line height. Questions are 20px Medium.</li></ul></div>
</div>
<div class="x-g2" style="margin-top:18px">
  <div class="x-box x-do"><h3 class="x-h3">Do</h3><ul class="x-ul"><li>Set a name, a label or a number in pixels.</li><li>Keep pixel text in capitals.</li><li>Use Chillax for anything with a verb in it.</li></ul></div>
  <div class="x-box x-dont"><h3 class="x-h3">Don’t</h3><ul class="x-ul"><li>Set a sentence or a paragraph in pixels.</li><li>Mix in a third typeface, or any cursive.</li><li>Use pixel text below 9px.</li></ul></div>
</div>`)}
${sec('mint', '02 Mint means done or your turn', 'Mint <code class="x-c">#35EFC0</code> is the only accent. It marks a finished stage, the button to press next, and anything waiting for you. Ink white marks work in progress. Red <code class="x-c">#FF7A6B</code> marks only what stops or removes. Every other colour belongs to an agent.', `
<div class="x-g4">
  <div class="x-box"><span class="lab">Done</span><div class="blocks" style="margin:12px 0 10px"><i class="d"></i><i class="d"></i><i class="d"></i></div><p class="x-small">Mint squares, mint tile edges, “clear”.</p></div>
  <div class="x-box"><span class="lab">In progress</span><div class="blocks" style="margin:12px 0 10px"><i class="d"></i><i class="r"></i><i></i></div><p class="x-small">Ink white, blinking slowly.</p></div>
  <div class="x-box"><span class="lab">Your turn</span><div class="blocks" style="margin:12px 0 10px"><i class="d"></i><i class="w"></i><i></i></div><p class="x-small">Mint, blinking fast. The “needs you” tag is solid mint.</p></div>
  <div class="x-box"><span class="lab">Stopped</span><div class="blocks" style="margin:12px 0 10px"><i class="d"></i><i class="x"></i><i></i></div><p class="x-small">Red: the run stopped.</p></div>
</div>
<div class="x-g2" style="margin-top:18px">
  <div class="x-box x-do"><h3 class="x-h3">Do</h3><ul class="x-ul"><li>Use one mint button per screen: the next thing to do.</li><li>Leave a screen with nothing waiting free of mint marks.</li><li>Keep red for Stop and Delete.</li></ul></div>
  <div class="x-box x-dont"><h3 class="x-h3">Don’t</h3><ul class="x-ul"><li>Use mint as decoration, or two mint buttons side by side.</li><li>Use red for Reject: rejecting does not remove anything.</li><li>Add yellow, gradients or a second accent.</li></ul></div>
</div>`)}
${sec('block', '03 Everything is a block', 'Edges are a 2px line. Shadows are hard and fall straight down. Corners are 9–12px. When you press, the block drops 4px and its shadow goes, like a key. Motion moves in steps, never in smooth curves. No blur, no glass, no gradients, no glow except a bot’s eyes.', `
<div class="x-g3">
  <div class="x-stage" data-live><button class="btn hi" data-snd="tick">Press and hold</button></div>
  <div class="x-stage" data-live><div class="pn" style="padding:16px 18px"><span class="lab">Panel</span><p style="margin:6px 0 0;font-size:14px">#1F1F1F, 2px #303030 edge, 12px corner, 6px shadow.</p></div></div>
  <div class="x-stage" data-live><button class="chip">A chip drops 3px</button></div>
</div>
${table(['Part', 'Edge', 'Corner', 'Shadow'], [['Panel', '2px #303030', '12px', '0 6px 0 #0C0C0C'], ['Button', '2px #4A4A4A', '9px', '0 4px 0 #0C0C0C'], ['Row, tile', '2px #303030', '10px', '0 4px 0 #0C0C0C'], ['Keycap', '2px, 4px at the bottom', '5px', 'none'], ['Tag', '2px', '4px', 'none']])}`)}
${sec('record', '04 Everything is on the record', 'Every approval, rejection, stop, retry and delete writes a line to the run’s record, with its time and cost. A gate gives your answer a record number, like #0042-118. Deleting can be undone for six seconds. Only one action in the app cannot be undone, and you have to hold the button to do it.', `
<div class="x-g2">
  <div class="pn"><div class="row"><span class="lab">Record</span><span class="sp"></span><span class="lab">5 entries</span></div><ul class="log" style="margin-top:8px">
    <li class="g"><time>13:06</time><span>You approved: dev-1 wants to install the package “decimal-tools”. Recorded as #0042-118.</span><span class="amt"></span></li>
    <li class="g"><time>13:02</time><span>Waiting for you: dev-1 wants to install the package “decimal-tools”.</span><span class="amt"></span></li>
    <li><time>12:58</time><span>dev-1 cleared Design.</span><span class="amt">+$0.29</span></li>
    <li><time>12:51</time><span>verifier cleared Spec review.</span><span class="amt">+$0.05</span></li>
    <li><time>12:50</time><span>Run started from the Standard build workflow.</span><span class="amt"></span></li></ul></div>
  <div class="x-box"><span class="lab">The rules</span><ul class="x-ul">
    <li>Nothing happens off the record. If it changed something, it has a line.</li>
    <li>Lines say who did what, in the past tense: “dev-1 cleared Design.”</li>
    <li>Money is shown on the line it was spent: “+$0.29”.</li>
    <li>Your answers are green-lit lines in mint; failures and stops are red.</li></ul></div>
</div>`)}
${sec('sentence', '05 One true sentence at the top of every screen', 'Every screen opens with a sentence a person could read aloud: what is running, what it has cost and whether you are needed. It is always true, it changes as things happen, and the part that needs you is the only highlighted phrase on the screen.', `
${table(['Screen', 'Its sentence'], [
  ['Home', 'Good afternoon. You have two runs going and <span class="hl">one needs you</span>.'],
  ['Run map', 'Run 0042 is <span class="u">building</span>. It has spent <span class="u">$0.51</span> of $5.00 and cleared <span class="u">2 of 6 stages</span>. It needs you to <span class="hl">open one gate</span>.'],
  ['Stopped run', 'Run 0041 stopped: lint failed after 3 tries, so AlterX asked a person instead of guessing. It spent $0.88 of $5.00.'],
  ['Plan', '6 stages and 4 agents. It should cost <span class="u">$1.02 to $1.56</span>, inside your $5.00 limit. 2 gates will ask you first.'],
  ['Runs', '9 runs, $7.12 spent in total. Open one to see its level map, answer a gate or retry it.'],
  ['Settings', 'Every run stops at <span class="u">$5.00</span>, asks you before <span class="hl">installs, config or paid APIs</span>, tries <span class="u">3 times</span> before asking a person, and tells you <span class="u">right away</span>.']
])}
<p class="x-small" style="margin-top:12px">Underlined words are facts with evidence behind them. The highlighted phrase is what you can do now.</p>`)}`;

/* ---------------- screens ---------------- */
function shotFig(s) {
  const m = SHOTS[s.id] || { w: 1440, h: 900, pins: [] };
  return `<figure class="x-fig" data-shot="${s.id}"><div class="x-img"><img src="/shots/${s.id}.webp" width="${m.w}" height="${m.h}" alt="${esc(s.title)} screen of the AlterX app" loading="lazy">${m.pins.map(p => `<span class="x-pin" data-n="${p.n}" style="left:${p.x}%;top:${p.y}%">${p.n}</span>`).join('')}</div>
  <div class="x-figcap"><span class="x-small">Desktop, 1440px wide.</span><a href="/shots/${s.id}.webp">Full size ↗</a></div></figure>`;
}
const screens = () => `
<section class="x-sec" style="padding-top:30px">
  <p class="x-p">Each screenshot is taken from the app in this repository with Playwright, at twice the pixels. Point at a number, or at a line in the list under it, to see which part it is. The phone version sits beside the list.</p>
  <nav class="x-toc">${SCREENS.map(s => `<a class="chip" href="#s-${s.id}">${esc(s.title)}</a>`).join('')}</nav>
</section>
${SCREENS.map((s, i) => `<section class="x-sec" id="s-${s.id}"><span class="lab">${String(i + 1).padStart(2, '0')} · Screen</span><h2 class="x-h2" style="margin-top:8px">${esc(s.title)}</h2><p class="x-p">${esc(s.sentence)}</p>
<div class="x-shot">${shotFig(s)}<div class="x-shotb"><ol class="x-co" data-co="${s.id}">${s.callouts.map(([, t, d], k) => `<li data-n="${k + 1}"><i>${k + 1}</i><b>${esc(t)}</b>${esc(d)}</li>`).join('')}</ol>
<div class="x-phone"><div class="x-img"><img src="/shots/${s.id}-phone.webp" width="390" height="844" alt="${esc(s.title)} on a phone" loading="lazy"></div><p class="x-small">On a phone, 390px wide. The sidebar folds behind the menu button.</p></div></div></div></section>`).join('')}
<section class="x-sec" id="phone-menu"><h2 class="x-h2">The sidebar on a phone</h2><p class="x-p">Below 820px wide the sidebar slides in from the left in five steps when you press the menu button, and dims the rest of the screen.</p>
<div class="x-phones"><div class="x-img"><img src="/shots/menu-phone.webp" width="390" height="844" alt="The sidebar open on a phone" loading="lazy"></div><div class="x-img"><img src="/shots/home-phone.webp" width="390" height="844" alt="Home on a phone" loading="lazy"></div><div class="x-img"><img src="/shots/runs-phone.webp" width="390" height="844" alt="Runs on a phone" loading="lazy"></div><div class="x-img"><img src="/shots/gate-phone.webp" width="390" height="844" alt="A gate on a phone" loading="lazy"></div></div></section>`;

export const PAGES = [
  { id: 'home', path: '/', title: 'AlterX Interface v1.0', lead: 'A control room for AI agents that plays like a game.', body: home },
  { id: 'live', path: '/live/', num: '01', nav: 'Live app', title: 'The live app', lead: 'This is the whole AlterX app, running right here. Click inside it, then try the list under it.', body: live },
  { id: 'principles', path: '/principles/', num: '02', nav: 'Principles', title: 'Principles', lead: 'Five rules that every AlterX screen follows. If a new screen keeps all five, it will feel like AlterX.', toc: [['pixel', 'Pixel and Chillax'], ['mint', 'Mint'], ['block', 'Blocks'], ['record', 'The record'], ['sentence', 'One sentence']], body: principles },
  { id: 'screens', path: '/screens/', num: '03', nav: 'Screens', title: 'Screens', lead: `All ${SCREENS.length} screens of the app, with every part numbered and explained, on desktop and on a phone.`, body: screens },
  COMPONENTS, PATTERNS, EFFECTS, BOTSPAGE, TEMPLATES, SOUND, WRITING, TOKENS
];
