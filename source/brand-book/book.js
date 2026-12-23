// Strategy, system, dashboard, audience and roadmap chapters.
// Content is adapted from the team's December 2026 strategy book. All markup is built from fixed data in this file.
window.AXBook = ({ $, $$, put, P, inits, heroField, toast }) => {
  const ev = { c: 'Confirmed', p: 'Proposed', h: 'Hypothesis', r: 'Researched', o: 'Open' };
  const tag = k => `<i class="ev ${k}">${ev[k]}</i>`;
  const NS = 'http://www.w3.org/2000/svg';
  const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };

  /* ---------- INTRODUCTION additions ---------- */
  put('#beliefs', [['Control is a feature.', 'Every consequential action is visible, approvable and reversible.'], ['Show the work.', 'An agent’s plan, tools and cost are on screen before it runs.'], ['Cost is a design material.', 'Spend is shaped, limited and explained, never discovered afterwards.']]
    .map(b => `<div><b>${b[0]}</b><p>${b[1]}</p></div>`).join(''));
  put('#legend', [['c', 'The team decided it, or the team’s notes say so.'], ['p', 'Our design suggestion. Not yet agreed.'], ['h', 'A guess we still have to test with real people.'], ['r', 'Checked in a public source on 16 Dec 2026.'], ['o', 'Undecided. Someone has to make the call.']]
    .map(l => `<div>${tag(l[0])}<span>${l[1]}</span></div>`).join(''));

  /* ---------- STRATEGY ---------- */
  const chain = ['Idea', 'Spec', 'Design', 'Build', 'Test', 'Review', 'Deploy'];
  const fr = { 1: ['Context lost', 'What one stage knew is not what the next receives.'], 3: ['Rework', 'Errors found late cost more to fix than errors found early.'], 5: ['Waiting', 'Work idles until the next person or tool is free.'] };
  put('#chain', chain.map((c, i) => `<div class="cs"><b>${c}</b></div>${i < chain.length - 1 ? `<div class="cx${fr[i] ? ' f' : ''}">${fr[i] ? `<span><b>${fr[i][0]}</b>${fr[i][1]}</span>` : ''}</div>` : ''}`).join(''));
  put('#obs', [['Sessions and libraries', 'Coding agents centre on one developer’s session; orchestration frameworks are code-first libraries.'], ['Cost in different units', 'Tokens, executions, actions or usage units. No page read shows one view across models, agents and projects.'], ['Approval by tool call', 'Approvals exist per tool call. None read ties them to workflow stage, risk and environment together.']]
    .map(o => `<div><b>${o[0]}</b><p>${o[1]}</p></div>`).join(''));
  { // positioning map
    const s = $('#pmap'), W = 520, H = 440, X = v => 60 + v * 420, Y = v => 30 + v * 340;
    const pts = [['Claude Code', .12, .14], ['OpenHands', .26, .3], ['LangGraph', .5, .17], ['CrewAI', .58, .32], ['Temporal', .5, .55], ['n8n', .72, .9]];
    let h = `<rect x="${X(.74)}" y="${Y(0)}" width="${X(1) - X(.74)}" height="${Y(.42) - Y(0)}" rx="14" class="tg"/>`;
    h += `<line x1="${X(0)}" y1="${Y(1)}" x2="${X(1)}" y2="${Y(1)}" class="ax"/><line x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(1)}" class="ax"/>`;
    h += `<line x1="${X(.5)}" y1="${Y(0)}" x2="${X(.5)}" y2="${Y(1)}" class="gd"/><line x1="${X(0)}" y1="${Y(.5)}" x2="${X(1)}" y2="${Y(.5)}" class="gd"/>`;
    h += `<text x="${X(0)}" y="${Y(1) + 22}" class="al">Single session</text><text x="${X(1)}" y="${Y(1) + 22}" text-anchor="end" class="al">Multi-agent orchestration →</text>`;
    h += `<text x="${X(0) - 12}" y="${Y(0) + 4}" text-anchor="end" class="al" transform="rotate(-90 ${X(0) - 12} ${Y(0) + 4})">← Code and CLI first</text><text x="${X(0) - 12}" y="${Y(1)}" text-anchor="start" class="al" transform="rotate(-90 ${X(0) - 12} ${Y(1)})">Visual canvas</text>`;
    pts.forEach(p => { h += `<circle cx="${X(p[1])}" cy="${Y(p[2])}" r="5" class="pt"/><text x="${X(p[1]) + 10}" y="${Y(p[2]) + 4}" class="pl">${p[0]}</text>`; });
    h += `<circle cx="${X(.87)}" cy="${Y(.15)}" r="9" class="me"/><circle cx="${X(.87)}" cy="${Y(.15)}" r="18" class="mer"/><text x="${X(.87)}" y="${Y(.15) + 36}" text-anchor="middle" class="ml">AlterX</text><text x="${X(.87)}" y="${Y(.4) - 8}" text-anchor="middle" class="al">target region</text>`;
    s.innerHTML = h; if (window.sketchSvg) sketchSvg(s);
  }
  put('#prom', [['Direction, not coordination', 'Say what should exist. The system plans, assigns and tracks the work.'], ['Verified, not assumed', 'Every step is checked before it is trusted; failures are retried or escalated.'], ['Cost you can read', 'Spend is shown per stage, shaped by task class and capped by a budget you set.'], ['Open by design', 'Any tool, model or template plugs in through one port. Nothing is locked to one vendor.']]
    .map((p, i) => `<div><span>0${i + 1}</span><h3>${p[0]}</h3><p>${p[1]}</p></div>`).join(''));
  put('#willY', ['Show the plan and cost before the run', 'Ask before consequential actions', 'Keep a record of what happened'].map(x => `<li>${x}</li>`).join(''));
  put('#willN', ['Pitch the product as replacing people', 'Hide cost or risk', 'Claim results we have not measured'].map(x => `<li>${x}</li>`).join(''));
  put('#spec', '<span class="lab">Personality spectrum</span>' + [['Precise', 'Playful', .16], ['Calm', 'Urgent', .2], ['Technical', 'Accessible', .42], ['Understated', 'Loud', .22], ['Open', 'Exclusive', .18]]
    .map(s => `<div class="spx"><span>${s[0]}</span><div><i style="left:${s[2] * 100}%"></i></div><span>${s[1]}</span></div>`).join('') + `<p class="sample">${tag('p')} Personality is a proposal; test it with the founders.</p>`);
  put('#isY', ['Direct about what it does', 'Generous with detail when asked', 'Calm when things fail', 'Confident without hype'].map(x => `<li>${x}</li>`).join(''));
  put('#isN', ['A chatbot with a face', 'A glowing futuristic dashboard', 'Jokey or breathless', 'Vague about cost or risk'].map(x => `<li>${x}</li>`).join(''));

  /* ---------- SYSTEM ---------- */
  const layers = {
    exp: { n: 'Experience', r: 'Human layer', d: 'Where people configure workflows, approve risky steps, monitor runs and set the rules.', y: [['c', 'Configure, approve, monitor, govern']], o: [['o', 'Which surface comes first: CLI, TUI or web (decision 3)']] },
    brain: { n: 'Brain', r: 'Orchestration model', d: 'Reads the spec, plans the workflow, picks models and tools for each step, and emits structured JSON actions. If an input is missing, it asks.', y: [['c', 'Generates workflows from a spec'], ['c', 'Allots and recommends tools and SDKs'], ['c', 'Classifies tasks to control cost'], ['c', 'Quality decisions: rate, rerun']], o: [['o', '“Decision making” is too broad. Proposed split: rate a result, retry or fall back, escalate to a person, stop on budget or risk'], ['o', 'Which open-weights core model (candidate: Ergo 1.0)']] },
    harness: { n: 'Harness', r: 'Execution engine', d: 'Carries out each JSON action, watches the result, retries or self-heals when it fails, and logs everything through the model.', y: [['c', 'Runs the workflow'], ['c', 'Loop and self-heal architectures'], ['c', 'Routes actions to tools; logs everything']], o: [['o', 'Pass threshold, number of retries and the self-heal method']] },
    eco: { n: 'Ecosystem', r: 'Open port', d: 'Anything can plug in: plugins, SDKs and packages, model providers on your own keys, company tooling and importable development templates.', y: [['c', 'Open-port plugin harness'], ['c', 'Bring your own provider keys'], ['c', 'SDLC templates, import and export']], o: [['o', 'The tools deficit: one template needed 12 tools; the library held 40; only 6 matched']] },
    tr: { n: 'Translator', r: 'Low-cost model', d: 'The core model speaks JSON. A cheaper third-party model turns those actions into plain English for the person at the top.', y: [['c', 'JSON plus translator design']], o: [['o', 'Which low-cost model']] },
    gov: { n: 'Governance', r: 'Across every layer', d: 'Permissions, approvals, an audit record and cost limits wrap all four layers, so nothing an agent does is out of view.', y: [['p', 'Policy layers: organisation, project, run'], ['p', 'Ladder of trust, L0 to L3']], o: [['o', 'Enterprise identity (IAM) is not confirmed']] }
  };
  {
    const s = $('#archSvg');
    const box = (k, x, y, w, h, t, sub, dash) => `<g class="ly${dash ? ' dash' : ''}" data-k="${k}" tabindex="0" role="button" aria-label="${t}"><rect class="hx" x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/><rect class="r2" x="${x + 1.5}" y="${y - 1}" width="${w - 2}" height="${h + 1.5}" rx="12"/><text x="${x + 20}" y="${y + h / 2 - 2}" class="ln">${t}</text><text x="${x + 20}" y="${y + h / 2 + 18}" class="ls">${sub}</text></g>`;
    const io = (x, y, t, dash) => `<g class="io${dash ? ' dash' : ''}"><rect x="${x}" y="${y}" width="150" height="34" rx="15"/><rect class="r2" x="${x + 1}" y="${y + 1}" width="149" height="33" rx="16"/><text x="${x + 75}" y="${y + 21.5}" text-anchor="middle">${t}</text></g>`;
    const arr = (x1, y1, x2, y2, l, la, lx, ly) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="ar" marker-end="url(#ah)"/>${l ? `<text x="${lx ?? x1 + 10}" y="${ly ?? (y1 + y2) / 2 + 4}" class="al"${la ? ` text-anchor="${la}"` : ''}>${l}</text>` : ''}`;
    let h = `<defs><marker id="ah" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M1 1.5L10.5 6L1.5 10.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></marker><filter id="sk1" filterUnits="userSpaceOnUse" x="-20" y="-20" width="940" height="600"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter><filter id="sk2" filterUnits="userSpaceOnUse" x="-20" y="-20" width="940" height="600"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="11"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)"><line x1="0" y1="0" x2="0" y2="7" stroke="#35EFC0" stroke-width="1.3"/></pattern></defs>`;
    h += `<g class="ly gov dash" data-k="gov" tabindex="0" role="button" aria-label="Governance"><rect x="226" y="14" width="448" height="532" rx="18"/><text x="450" y="536" text-anchor="middle" class="ls">Governance across every layer: permissions · approvals · audit · cost limits</text></g>`;
    h += box('exp', 246, 34, 408, 80, 'Experience', 'configure · approve · monitor · govern');
    h += box('brain', 246, 164, 408, 80, 'Brain', 'plans · picks models and tools · emits JSON');
    h += box('harness', 246, 294, 408, 80, 'Harness', 'executes · loops · self-heals · logs');
    h += box('eco', 246, 424, 408, 80, 'Ecosystem', 'plugins · SDKs · your own keys · templates');
    h += box('tr', 716, 100, 168, 72, 'Translator', 'JSON to plain English');
    h += `<text x="20" y="150" class="al">In</text>` + io(16, 160, 'Product spec') + io(16, 202, 'Design spec') + io(16, 244, 'Goal') + `<text x="20" y="300" class="al">Missing? The Brain asks.</text>`;
    h += arr(168, 219, 242, 206, 'intent', null, 186, 200);
    h += `<text x="716" y="290" class="al">Out</text>` + io(716, 300, 'Verified work', 1) + io(716, 342, 'Run log', 1) + io(716, 384, 'Cost record', 1);
    h += arr(656, 334, 712, 334, '', null);
    // down: intent and actions
    h += arr(330, 116, 330, 160, 'intent, approval, limits', null, 342) + arr(330, 246, 330, 290, 'JSON actions', null, 342) + arr(330, 376, 330, 420, 'tool and model calls', null, 342);
    // up: results
    h += arr(570, 420, 570, 378, 'results', 'end', 558) + arr(570, 290, 570, 248, 'results, cost, logs', 'end', 558);
    h += `<path d="M656 196 C690 196 700 170 712 160" class="ar" fill="none" marker-end="url(#ah)"/><path d="M716 130 C690 110 680 80 658 74" class="ar" fill="none" marker-end="url(#ah)"/><text x="690" y="232" class="al">JSON</text><text x="676" y="64" class="al">plain words</text>`;
    // pulses
    [[330, 116], [330, 246], [330, 376]].forEach(([x, y], i) => h += `<circle cx="${x}" cy="${y}" r="4" class="pu dn" style="animation-delay:${i * .5}s"/>`);
    [[570, 420], [570, 290]].forEach(([x, y], i) => h += `<circle cx="${x}" cy="${y}" r="4" class="pu up" style="animation-delay:${.25 + i * .5}s"/>`);
    s.innerHTML = h; if (window.sketchSvg) sketchSvg(s);
    const pick = k => {
      const L = layers[k];
      $$('#archSvg .ly').forEach(g => g.classList.toggle('on', g.dataset.k === k));
      put('#archP', `<div><span class="lab">${L.r}</span><h3 class="big3">${L.n}</h3><p style="margin:0;font-size:15px;line-height:1.6">${L.d}</p></div><div><span class="lab">Decided or proposed</span><ul class="evl">${L.y.map(x => `<li>${tag(x[0])}<span>${x[1]}</span></li>`).join('')}</ul></div><div><span class="lab">Still open</span><ul class="evl">${L.o.map(x => `<li>${tag(x[0])}<span>${x[1]}</span></li>`).join('')}</ul></div>`);
    };
    $$('#archSvg .ly').forEach(g => { g.addEventListener('click', e => { e.stopPropagation(); pick(g.dataset.k); }); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(g.dataset.k); } }); });
    pick('brain');
  }
  { // harness loop
    const thr = $('#sThr'), nn = $('#sN'), log = $('#loopLog');
    thr.oninput = () => $('#oThr').textContent = thr.value + ' / 10';
    nn.oninput = () => $('#oN').textContent = nn.value;
    const acts = ['edit src/billing.py', 'write tests for invoice totals', 'update the API schema', 'add a currency rounding rule', 'refactor the payment client'];
    let busy = false, task = 0;
    const lit = k => $$('#loopV .lnode').forEach(n => n.classList.toggle('on', n.dataset.k === k));
    const line = (t, c) => { if (log.dataset.fresh !== '1') { log.textContent = ''; log.dataset.fresh = '1'; } const s = document.createElement('span'); if (c) s.className = c; s.textContent = t + '\n'; log.append(s); log.scrollTop = log.scrollHeight; };
    const wait = ms => new Promise(r => setTimeout(r, ms));
    $('#loopGo').onclick = async () => {
      if (busy) return; busy = true; task++;
      const T = +thr.value, N = +nn.value, a = acts[task % acts.length];
      lit('plan'); line(`plan     action ${String(task).padStart(2, '0')}: ${a}`, 'd'); await wait(450);
      for (let i = 1; i <= N; i++) {
        lit('exec'); line(`execute  try ${i} of ${N}${i > 1 ? ' · other model' : ''}`); await wait(450);
        const sc = Math.max(2, Math.min(10, Math.round(4 + Math.random() * 6 + (i - 1) * .8)));
        lit('ver');
        if (sc >= T) { line(`verify   ${sc}/10 · pass (mark ${T})`, 'm'); await wait(400); lit('acc'); line('accept   evidence kept · next stage', 'm'); busy = false; return; }
        line(`verify   ${sc}/10 · below ${T}${i < N ? ' · retry or self-heal' : ''}`, 'r'); await wait(450);
      }
      lit(null); line(`escalate ${N} tries used · asking a person, with the criteria, scores, retries and log entry`, 'w'); busy = false;
    };
    $('#loopClr').onclick = () => { log.textContent = 'Press “Run one task”.'; log.dataset.fresh = ''; lit(null); };
  }
  { // ladder
    const L = [['L0', 'Read only', 'Inspect files, list plans, read logs', 'Runs on its own', 'Nothing changes, so nothing waits. Still written to the run log.'], ['L1', 'Reversible change', 'Edit inside the project, with undo', 'Runs, logged', 'The change is made and logged with a way to undo it. You can review it afterwards.'], ['L2', 'Consequential change', 'Install packages, change config, call paid APIs', 'Asks first', 'The run pauses. You see the action, the target and the risk in plain words, then approve, reject or modify. Your answer goes on the audit record.'], ['L3', 'Irreversible or external', 'Delete data, deploy, spend over budget, touch secrets', 'Explicit approval and record', 'Nothing happens until a person with the right role approves explicitly. The decision, the person and the reason are recorded.']];
    put('#ladL', L.map((l, i) => `<div class="rung" data-l="${i}" style="--w:${55 + i * 15}%"><b>${l[0]}</b><div><h3>${l[1]}</h3><p>${l[2]}</p></div><span>${l[3]}</span></div>`).join(''));
    const A = [['Read the build log', 0], ['List the plan', 0], ['Edit src/billing.py', 1], ['Rename a test file', 1], ['Install a package', 2], ['Call a paid API', 2], ['Change CI config', 2], ['Deploy to production', 3], ['Delete a database table', 3], ['Read an API secret', 3], ['Spend past the budget', 3]];
    put('#acts', A.map((a, i) => `<button class="pill" data-i="${i}">${a[0]}</button>`).join(''));
    const pick = i => { const a = A[i], l = L[a[1]]; $$('#acts .pill').forEach(b => b.classList.toggle('on', +b.dataset.i === i)); $$('#ladL .rung').forEach(r => r.classList.toggle('on', +r.dataset.l === a[1])); put('#ladOut', `<b>${l[0]} · ${l[3]}</b><p>${a[0]}: ${l[4]}</p>`); };
    $$('#acts .pill').forEach(b => b.onclick = () => pick(+b.dataset.i));
    pick(4);
  }
  put('#route', [['Task', 'A step from the plan'], ['Classify', 'simple · standard · complex'], ['Check capability', 'text · tools · context size'], ['Pick a model', 'by class and fit; fallback if unfit'], ['Call and record', 'tokens and cost, per stage']]
    .map((f, i) => `<div><b>${f[0]}</b><span>${f[1]}</span></div>`).join(''));
  put('#agentTree', `<div class="at-root">Brain</div><div class="at-kids">${['Development agent', 'Marketing agent', 'Sales agent', 'Verifier agent'].map((a, i) => `<div class="${i === 3 ? 'v' : ''}">${a}<small>${i === 3 ? 'checks the others' : 'tools · skills · SDKs'}</small></div>`).join('')}</div>`);

  /* ---------- DASHBOARD ---------- */
  put('#anno', [['Always one true sentence', 'What the run is doing, what it has spent, what it has passed and whether it needs you. Nothing else competes for attention.'], ['Every word has evidence', 'Underlined words open the stages, the costs, the checks or the record behind them. The detail is one tap away, never on another tab.'], ['Mint means your turn', 'Mint appears only when a decision is yours. The rest stays ink on paper.']].map((a, i) => `<div><span>${i + 1}</span><b>${a[0]}</b><p>${a[1]}</p></div>`).join(''));
  const C = {};
  const fresh = () => Object.assign(C, {
    st: [['Spec review', .05, .04, 100], ['Design', .30, .41, 100], ['Build', .80, .46, 55], ['Test', .40, 0, 0], ['Review', .25, 0, 0], ['Deploy', .10, 0, 0]].map(s => ({ n: s[0], est: s[1], act: s[2], p: s[3], s: s[3] >= 100 ? 'done' : 'todo' })),
    cur: 2, el: 724, wait: null, fired: {}, log: [], score: 7, retry: 0, done: false, end: '', det: false, ok3: false, sel: 'stage', lastWait: null
  });
  const clk = sec => { const t = 36000 + sec; return [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60].map(v => String(v).padStart(2, '0')).join(':'); };
  const addLog = (k, t) => { C.log.push([clk(C.el), k, t]); };
  const ask2 = { l: 2, who: 'dev-1', what: 'Install the package “decimal-tools”', why: 'Adds one dependency. Reversible. Not used elsewhere in the project. Cost: none.', rec: '#0042-118' };
  const ask3 = { l: 3, who: 'deploy', what: 'Deploy billing-service to staging', why: 'Changes a shared environment. Can be rolled back, but other people will see it. Cost: about $0.02 of compute.', rec: '#0042-131' };
  const N = n => `<i class="num">${n}</i>`;
  const VERB = ['reviewing the spec', 'designing', 'building', 'testing', 'in review', 'deploying'];
  const W = (k, txt, cls = '', after = '') => { const b = `<button class="sn-w${C.sel === k ? ' on' : ''}${cls}" data-k="${k}" aria-expanded="${C.sel === k}">${txt}</button>`; return after ? `<span class="nw">${b}${after}</span>` : b; };
  const drawC = () => {
    const cost = C.st.reduce((a, s) => a + s.act, 0), passed = C.st.filter(s => s.p >= 100).length;
    $('#snTime').textContent = `${Math.floor(C.el / 60)}:${String(C.el % 60).padStart(2, '0')}`;
    if (C.wait && C.lastWait !== C.wait) { C.sel = 'need'; C.lastWait = C.wait; }
    if (!C.wait && C.sel === 'need') C.sel = 'none';
    if (!C.sel) C.sel = 'stage';
    const retrying = C.cur === 3 && C.fired.t1 && !C.fired.t2;
    const verb = C.done ? (C.end ? C.end.toLowerCase() : 'verified') : retrying ? 'testing, on a retry' : VERB[C.cur];
    const need = C.wait ? `It needs you to approve ${W('need', C.wait.l === 2 ? 'one package' : 'a deploy to staging', ' need', '.')}`
      : `${W('none', 'Nothing needs you')}${C.done ? '' : ' right now'}.`;
    put('#snSent', `Run ${N('0042')} is ${W('stage', verb, '', '.')} It ${C.done ? 'spent' : 'has spent'} ${W('cost', N('$' + cost.toFixed(2)))} of ${N('$5.00')} and passed ${W('pass', `${N(passed)} of ${N(6)} stages`, '', '.')} ${need} Every step is ${W('rec', 'on the record', '', '.')}`);
    $$('#snSent .sn-w').forEach(b => b.onclick = () => { C.sel = b.dataset.k; drawC(); });
    const hd = (t, x = '') => `<div class="sn-h"><b>${t}</b><span>${x}</span></div>`;
    let d = '';
    if (C.sel === 'stage') {
      const agent = C.done ? 'All agents have finished.' : C.wait ? `${C.wait.who} is paused, waiting for your answer.` : C.cur === 2 ? 'dev-1 is editing src/billing.py.' : C.cur === 3 ? 'dev-1 is running the test suite.' : C.cur === 4 ? 'docs is writing the changelog.' : 'deploy is moving the build to staging.';
      d = hd('Stages', agent) + `<ol class="sn-rows">${C.st.map((s, i) => { const k = s.s === 'skip' ? 'skip' : s.p >= 100 ? 'done' : i === C.cur && !C.done ? (C.wait ? 'wait' : 'run') : 'todo'; return `<li class="${k}"><i class="num">${String(i + 1).padStart(2, '0')}</i><b>${s.n}</b><span>${{ done: 'done', run: 'running', wait: 'waiting on you', todo: 'next', skip: 'skipped' }[k]}</span><em><u style="width:${s.p}%"></u></em><i class="num">${s.p}%</i></li>`; }).join('')}</ol>`;
    } else if (C.sel === 'cost') {
      d = hd('Spend by stage', `${N('$' + (5 - cost).toFixed(2))} left of ${N('$5.00')}`) + `<ol class="sn-rows cost">${C.st.map(s => `<li class="${s.act > s.est * 1.05 ? 'over' : ''}"><b>${s.n}</b><em><u class="e" style="width:${s.est / 1.1 * 100}%"></u><u style="width:${Math.min(100, s.act / 1.1 * 100)}%"></u></em><i class="num">${s.act ? '$' + s.act.toFixed(2) : '–'}</i><i class="num m">est. $${s.est.toFixed(2)}</i></li>`).join('')}</ol><p class="sn-note">The outline is the estimate made before the run; the solid line is what was actually spent.</p>`;
    } else if (C.sel === 'pass') {
      const sc = [8, 7, 7, 8, 8, 9];
      d = hd('Checks', `Pass mark ${N('6/10')} · retries ${N(C.retry)}`) + `<ol class="sn-rows">${C.st.map((s, i) => `<li class="${s.p >= 100 ? 'done' : 'todo'}"><i class="num">${String(i + 1).padStart(2, '0')}</i><b>${s.n}</b><span>${s.p >= 100 ? 'verifier rated it' : 'not checked yet'}</span><em></em><i class="num">${s.p >= 100 ? sc[i] + '/10' : '–'}</i></li>`).join('')}</ol>`;
    } else if (C.sel === 'need' && C.wait) {
      const a = C.wait;
      d = hd(`Level ${a.l} · ${a.l === 3 ? 'explicit approval' : 'asks first'}`, `asked by ${a.who}`) + `<div class="sn-ask"><p class="sn-q">${a.what}.</p><p>${a.why} Your answer is recorded as ${N(a.rec)}.</p>${a.l === 3 ? `<label class="cn-ck"><input type="checkbox" id="cnOk3"${C.ok3 ? ' checked' : ''}> I understand this changes a shared environment</label>` : ''}<div class="sn-btns"><button class="sn-b yes" id="cnYes"${a.l === 3 && !C.ok3 ? ' disabled' : ''}>Approve</button><button class="sn-b" id="cnNo">Reject</button></div></div>`;
    } else if (C.sel === 'none') {
      d = hd(C.done ? 'Run finished' : 'Nothing waiting', '') + `<p class="sn-big">${C.done ? 'The record is saved with every approval, retry and cost.' : 'Low-risk steps run on their own and are logged. You will be asked before anything consequential.'}</p>`;
    } else {
      const rows = C.log.slice(-12).reverse();
      d = hd('The record', `run ${N('#0042')} · newest first`) + `<ol class="sn-log">${rows.map(l => `<li class="${l[1]}"><i class="num">${l[0]}</i><span>${{ ok: 'ok', info: 'note', warn: 'waiting', err: 'retry' }[l[1]]}</span><p>${l[2]}</p></li>`).join('')}</ol>`;
    }
    put('#snDet', d);
    const y = $('#cnYes'); if (y) { y.onclick = () => answer(true); $('#cnNo').onclick = () => answer(false); }
    const k = $('#cnOk3'); if (k) k.onchange = () => { C.ok3 = k.checked; drawC(); };
  };
  const answer = yes => {
    const a = C.wait; if (!a) return;
    if (a.l === 2) { C.fired.a2 = 1; addLog(yes ? 'ok' : 'warn', yes ? `L2 approved by you · decimal-tools installed · recorded ${a.rec}` : `L2 rejected · package skipped · Brain replans with the standard library · recorded ${a.rec}`); }
    else {
      C.fired.a3 = 1;
      if (yes) addLog('ok', `L3 approved by you · explicit record ${a.rec}`);
      else { addLog('warn', `L3 rejected · deploy skipped · recorded ${a.rec}`); C.st[5].s = 'skip'; C.done = true; C.end = 'Verified, not deployed'; addLog('ok', 'Run ended. Verified, not deployed. Record saved to #0042.'); }
    }
    C.wait = null; C.det = false; drawC();
  };
  const tick = () => {
    if (C.wait || C.done) return;
    const i = C.cur, s = C.st[i], step = [0, 0, 9, 8, 12, 20][i];
    if (i === 2 && !C.fired.a2) { C.wait = ask2; addLog('warn', 'L2 action waiting: install package “decimal-tools”'); return drawC(); }
    if (i === 5 && !C.fired.a3) { C.wait = ask3; addLog('warn', 'L3 action waiting: deploy to staging'); return drawC(); }
    s.p = Math.min(100, s.p + step); s.act += s.est * step / 100 * [1, 1, 1.05, .95, .9, 1.1][i]; C.el += 7;
    const once = (k, f) => { if (!C.fired[k]) { C.fired[k] = 1; f(); } };
    if (i === 2 && s.p >= 75) once('b1', () => addLog('info', 'dev-1 edits src/billing.py and 2 more files'));
    if (i === 3 && s.p >= 16) once('t0', () => addLog('info', 'dev-1 runs the test suite'));
    if (i === 3 && s.p >= 40) once('t1', () => { addLog('err', 'tests 12/14 · retry 1 of 3 with a different model'); C.retry++; s.act += .12; });
    if (i === 3 && s.p >= 72) once('t2', () => addLog('ok', 'tests 14/14 passed'));
    if (i === 4 && s.p >= 36) once('r1', () => addLog('info', 'docs writes the changelog'));
    if (s.p >= 100) {
      s.s = 'done';
      const sc = [8, 7, 7, 8, 8, 9][i]; C.score = sc;
      addLog('ok', i === 5 ? 'deploy finished · staging healthy' : `verifier rates ${s.n.toLowerCase()} ${sc}/10 · pass`);
      if (i === 4) addLog('info', 'plain-language summary sent to you');
      if (i === 5) { C.done = true; addLog('ok', 'Run verified. Record saved to #0042.'); }
      else C.cur++;
    }
    drawC();
  };
  const boot = () => {
    fresh();
    [[131, 'ok', 'spec review passed · verifier 8/10'], [340, 'ok', 'design passed · verifier 7/10'], [422, 'info', 'dev-1 starts build · core model, standard class'], [570, 'info', 'tool gap filled: json-schema found in the plugin library'], [612, 'info', 'plain-language note sent: build is halfway']].forEach(l => C.log.push([clk(l[0]), l[1], l[2]]));
    drawC();
  };
  $('#cnReplay').onclick = () => { boot(); toast('Run replayed from stage 3'); };
  boot();
  let cTimer = null;
  const cio = new IntersectionObserver(es => es.forEach(e => { clearInterval(cTimer); if (e.isIntersecting) cTimer = setInterval(tick, 900); }));
  cio.observe($('#con'));

  put('#wex', [['Input tokens', '200,000 ÷ 1M × $1.00', '$0.20'], ['Output tokens', '20,000 ÷ 1M × $3.00', '$0.06'], ['One stage, one try', '$0.20 + $0.06', '$0.26'], ['Same stage, one retry', '$0.26 × 2', '$0.52'], ['Six stages, no retries', '$0.26 × 6', '$1.56']]
    .map(r => `<tr><td>${r[0]}</td><td><code>${r[1]}</code></td><td><b>${r[2]}</b></td></tr>`).join(''));
  put('#surf3', [['Command line', 'c', 'The whole product runs here', 'Solo builders and leads; scripting; Linux-native work', 'Fast, scriptable, close to developers’ habits', 'Hard for non-technical owners to reach', 1], ['Terminal UI', 'o', 'A concept', 'Live monitoring without leaving the terminal', 'Stages, agents and cost in one view', 'Extra build effort for a middle option', 2], ['Web console', 'o', 'A concept', 'Business owners, teams, reporting', 'Visual clarity, charts, a shared view', 'Largest build and security surface', 3]]
    .map(s => `<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${s[0]}</h3>${tag(s[1])}</div><p class="muted small">${s[2]}</p><dl><dt>Best for</dt><dd>${s[3]}</dd><dt>Strength</dt><dd>${s[4]}</dd><dt>Risk</dt><dd>${s[5]}</dd><dt>Relative effort</dt><dd><span class="eff">${'<i></i>'.repeat(s[6])}${'<i class="o"></i>'.repeat(3 - s[6])}</span></dd></dl></div>`).join(''));

  /* ---------- AUDIENCES ---------- */
  const per = [
    { k: 'A', t: 'The solo builder', w: 'Independent developer or freelancer', pri: 'Likely first segment', q: 'I can direct AI tools, but I still hold the plan, the context and the budget in my head, and I cannot see what each agent will do or cost before it runs.', goals: ['Ship more with less coordination', 'Keep model spend predictable', 'Trust output without re-reading everything'], pains: ['Re-explaining context to each tool', 'No single view of what each agent did or cost', 'Unclear when to trust a result', 'Wiring tools together takes time'], needs: ['Plan and cost visible before a run', 'Easy approve and undo', 'Model choice on their own keys', 'Fast first success on a Linux machine'], ok: ['First governed run done without help', 'Cost per verified task is known', 'Fewer manual re-runs'], note: ['First thing to ask', 'Walk me through your last AI-assisted task, start to finish.'], weak: 'That solo builders want governance at all, rather than speed.' },
    { k: 'B', t: 'The engineering lead', w: 'Startup engineering lead or MNC team lead', pri: 'Customisation need stated by a team member', q: 'Our process differs from team to team and AI use is ungoverned. We need our own SDLC enforced, approvals recorded and spend controlled, with deep customisation.', goals: ['Enforce the team’s own process on AI work', 'Control who and what can do what', 'Show spend and results to others'], pains: ['AI use is uneven and hard to govern', 'Process differs between teams', 'No record of what an agent changed and why', 'Hard to prove value or control cost'], needs: ['Import and export of SDLC templates', 'Roles, approvals and audit records', 'Deep customisation of workflows', 'Integration with existing tools'], ok: ['Team process runs as written', 'Every consequential action is approved or logged', 'Spend reported per project'], note: ['Still unknown', 'Who pays, and who must approve a new tool. Possibly a lead proposes and security or finance approves.'], weak: 'How deep governance must go before it feels like friction.' },
    { k: 'C', t: 'The business owner', w: 'Technical or non-technical owner', pri: 'Needs a different, later interaction model', q: 'I want software built and kept running without managing a team of tools. I need plain explanations and a way to say yes or no.', goals: ['Get working software from an idea', 'Understand what is happening in plain words', 'Stay in control of risk and cost'], pains: ['Technical jargon and hidden steps', 'Not knowing what will be built or what it costs', 'Fear of irreversible mistakes', 'Dependence on specific people'], needs: ['Plain-language explanations', 'Clear yes or no approvals', 'A budget limit', 'Readable progress and results'], ok: ['Understands each step before approving', 'Gets a working result they can use', 'No surprise spend'], note: ['Open tension', 'AlterX is command-line first. Owners may need a later web surface, a technical partner who operates it, or to act as approver only.'], weak: 'That a command-line product can reach them at all.' }
  ];
  put('#pers3', per.map((p, i) => `<button role="tab" class="pc${i ? '' : ' on'}" data-i="${i}" aria-selected="${!i}"><span class="pl">${p.k}</span><div><small>${p.w}</small><b>${p.t}</b><p>“${p.q}”</p></div><em>${p.pri}</em></button>`).join(''));
  const li = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const pShow = i => { const p = per[i]; $$('#pers3 .pc').forEach(b => { const on = +b.dataset.i === i; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }); put('#pdet', `<div class="pd-g"><div><span class="lab">Goals</span>${li(p.goals)}</div><div><span class="lab">Pains</span>${li(p.pains)}</div><div><span class="lab">Needs</span>${li(p.needs)}</div><div><span class="lab">Success looks like</span>${li(p.ok)}</div></div><div class="pd-f"><div><span class="lab">${p.note[0]}</span><p>${p.note[1]}</p></div><div><span class="lab">Weakest assumption</span><p>${p.weak}</p></div></div><p class="sample">${tag('h')} Persona ${p.k} is built from the team notes and design reasoning. Zero interviews so far; the quote is a paraphrase of the hypothesis, not recorded speech.</p>`); };
  $$('#pers3 .pc').forEach(b => b.onclick = () => pShow(+b.dataset.i));
  pShow(0);
  const jobs = [['When I start a task with AI, I want the plan and cost shown first, so I can decide before spending.', 'When a result comes back, I want to know whether it was verified, so I do not re-read everything.'], ['When a team uses AI, I want our own process enforced, so work stays consistent and auditable.', 'When something consequential is about to happen, I want a clear approval and record, so I can answer for it.'], ['When I have an idea for software, I want it explained in plain words, so I can say yes or no with confidence.', 'When work is running, I want a simple view of progress and spend, so there are no surprises.']];
  put('#jobsG', jobs.map((j, i) => `<div class="card job"><span class="pl">${per[i].k}</span><h3>${per[i].t}</h3>${j.map(x => `<p>${x.replace(/^When/, '<b>When</b>').replace(' I want', ' <b>I want</b>').replace(', so', ', <b>so</b>')}</p>`).join('')}</div>`).join(''));
  const heat = [['See the plan and cost before a run', 3, 3, 3], ['Approve or undo consequential actions', 3, 3, 3], ['Know a result was verified', 3, 3, 3], ['Choose my own models and keys', 3, 2, 1], ['Reuse my company’s SDLC template', 1, 3, 1], ['Customise workflow depth', 1, 3, 1], ['Audit record of agent actions', 2, 3, 2], ['Plain-language explanations', 1, 2, 3], ['Fast first success, low setup', 3, 2, 2], ['Spend limit and reporting', 2, 3, 3]];
  const hw = ['', 'Weak', 'Moderate', 'Strong'];
  put('#heat tbody', heat.map(h => `<tr><td>${h[0]}</td>${[1, 2, 3].map(j => `<td><span class="hc h${h[j]}">${hw[h[j]]}</span></td>`).join('')}</tr>`).join(''));
  put('#qs', [['Who', 'Which audience has the most urgent need to plan, run, verify and govern AI-driven work?'], ['Today', 'How do they build with AI now, and where do context, cost and trust break down?'], ['Trust', 'What must they see before letting an agent act, and when do they want to approve?'], ['Cost', 'How do they think about AI spend? Would cost per verified task mean anything to them?'], ['Process', 'How much do teams need their own SDLC, and how deep must customisation go?'], ['Surface', 'Is a command-line product enough? Who needs something else, and when?'], ['Models', 'How much do they care which model runs underneath?']].map(q => `<li><b>${q[0]}</b>${q[1]}</li>`).join(''));
  put('#gantt', `<div class="gw">${[1, 2, 3, 4, 5, 6, 7, 8].map(w => `<span>W${w}</span>`).join('')}</div>` + [['Plan and recruit', 1, 2], ['Pilot interviews', 2, 2], ['Round 1 interviews', 3, 4], ['Synthesis', 5, 5], ['Revise personas and needs', 5, 6], ['Prototype and usability test', 6, 7], ['Decision gate', 8, 8, 1]].map(g => `<div class="gr"><span>${g[0]}</span><div><i class="${g[3] ? 'gate' : ''}" style="left:${(g[1] - 1) / 8 * 100}%;width:${(g[2] - g[1] + 1) / 8 * 100}%"></i></div></div>`).join(''));

  /* ---------- ROADMAP ---------- */
  put('#phasesG', [['Phase 0', 'Decide', ['First user', 'First use case', 'First surface', 'Approval policy', 'Core model and licence']], ['Phase 1', 'Prove one run', ['Spec goes in', 'Plan and cost shown', 'Runs on the command line', 'Verify and retry', 'Run record kept']], ['Phase 2', 'Make it usable', ['Template import and export', 'Cost view by stage', 'Open-port plugins', 'Setup check']], ['Phase 3', 'Expand', ['Text screen or web console', 'Roles and approvals', 'Company identity login', 'Windows and Mac apps']]]
    .map((p, i) => `<div class="ph${i === 1 ? ' key' : ''}"><small>${p[0]}</small><h3>${p[1]}</h3><ul>${p[2].map(x => `<li>${x}</li>`).join('')}</ul>${i < 3 ? '<span class="gate">Decision gate</span>' : ''}</div>`).join(''));
  put('#p0', [['Spec in', 'Written goal and rules'], ['Plan shown', 'Stages, agents, cost'], ['Approval', 'A person says yes'], ['Run', 'Harness executes'], ['Verify', 'Rated, retried'], ['Record', 'Log and cost kept']].map(f => `<div><b>${f[0]}</b><span>${f[1]}</span></div>`).join(''));
  put('#scope', [['In v1 · decided', 'c', ['Linux-native, command line', 'Orchestration model emitting JSON actions', 'Harness with loop and self-heal', 'Open-port plugin architecture', 'Bring-your-own API keys', 'SDLC templates, import and export', 'Task-based model classification', 'Core on an open-weights model']], ['In v1 · proposed', 'p', ['Approval ladder, L0 to L3', 'Run log for every action', 'Cost view per stage and run', 'Budget limit', 'Verification step with retry']], ['Not in v1', 'o', ['Web dashboard', 'Terminal UI (decision open)', 'Marketplace', 'Billing model', 'A fixed agent roster', 'Enterprise identity (IAM)', 'Windows and Mac apps']]]
    .map(c => `<div class="card"><div class="row" style="justify-content:space-between"><span class="lab">${c[0]}</span>${tag(c[1])}</div><ul class="ticks${c[1] === 'o' ? ' no' : ''}">${c[2].map(x => `<li>${x}</li>`).join('')}</ul></div>`).join(''));
  put('#mets', [['Time to first successful run', 'How long a new user takes to reach a result that passes its checks', 'Install to first verified run'], ['Setup completion rate', 'How many people finish setup', 'Setup started vs finished'], ['Workflow completion rate', 'How many runs finish what they were meant to', 'Runs finished ÷ runs started'], ['Verification pass rate', 'How often results pass their checks', 'Checks passed ÷ checks run'], ['Human intervention rate', 'How often a person has to step in', 'Runs needing a person ÷ all runs'], ['Recovery success rate', 'How often a failed step is fixed without a person', 'Recovered ÷ all failures'], ['Approval turnaround', 'How long a person takes to answer', 'Request to answer'], ['Cost per verified task', 'What one checked, correct task costs', 'Total spend ÷ verified tasks']]
    .map((m, i) => `<div class="met${i === 7 ? ' star' : ''}"><span>${String(i + 1).padStart(2, '0')}${i === 7 ? ' · north star candidate' : ''}</span><h3>${m[0]}</h3><p>${m[1]}</p><code>${m[2]}</code></div>`).join(''));
  put('#ends', [['Passed first time', 'Best case. No extra cost.', 'g'], ['Passed after a retry', 'Costs a retry.', 'b'], ['Passed after a person helped', 'Costs a person’s time.', 'y'], ['Did not pass', 'Needs investigation.', 'r']].map(e => `<div><i class="${e[2]}"></i><b>${e[0]}</b><span>${e[1]}</span></div>`).join(''));
  put('#funnel', [['Run started', 100], ['Plan approved', 86], ['Stages completed', 72], ['Checked and passed', 61], ['Accepted by the person', 55]].map(f => `<div><span>${f[0]}</span><i style="width:${f[1]}%"></i></div>`).join(''));
  put('#risksG', [['Product scope stays undecided', 'The largest risk. Until the first user and first use case are chosen, nothing else can be sized.', 'Delivery', 1], ['Core model licence not read', 'The open-weights licence has not been read directly. Read it with legal before any claim.', 'Model'], ['Core model falls short', 'Accuracy or JSON reliability may trail the strongest closed models. Stay model-agnostic; verify every step.', 'Model'], ['Tools deficit', 'One template needed 12 tools and only 6 matched. Ideas exist; none is chosen.', 'Ecosystem'], ['Cost is hard to predict', 'Some models cannot count tokens in advance, so estimates must stay ranges and be shown as such.', 'Product'], ['People stop reading approvals', 'Too many prompts and approvals become a reflex. The ladder exists to keep asks rare and meaningful.', 'Product'], ['Name or domain not available', 'No trademark, domain or handle check has been done, and the relationship between ALTER, AlterX and Alter Engine is unresolved.', 'Brand'], ['Team capacity and Linux setup', 'No Linux workstation is set up yet. Hold scope to the MVP list and settle hardware early.', 'Delivery']]
    .map((r, i) => `<div class="rk${r[3] ? ' big' : ''}"><span>R${i + 1} · ${r[2]}</span><h3>${r[0]}</h3><p>${r[1]}</p></div>`).join(''));
  const decs = [['First paying customer or segment?', 'Founders'], ['First use case?', 'Founders'], ['v1 surface: CLI, CLI + TUI, CLI + web?', 'Founders + eng'], ['Which actions run without approval?', 'Founders + eng'], ['Which tools and SDKs must work on day one?', 'Eng'], ['How much customisation do large teams need?', 'Founders'], ['What may the model access and modify?', 'Eng'], ['What counts as a successful run?', 'Product'], ['Which SDLC presets ship?', 'Team'], ['How does the model fill a tools deficit?', 'Eng'], ['“Decision making”, broken into specific functions', 'Eng'], ['How ALTER, AlterX and Alter Engine relate; domain ownership', 'Founders'], ['Is the name final? Trademark, domain, handles', 'Founders + legal'], ['Core model licence terms', 'Legal'], ['Core model customisation cost; alternatives', 'Eng'], ['Real inputs for the cost example', 'Founders']];
  const done = store.get('ax-decisions', []);
  const drawD = () => put('#decs', decs.map((d, i) => `<label class="dc${done.includes(i) ? ' on' : ''}${i < 4 ? ' top' : ''}"><input type="checkbox" id="dec${i}" data-i="${i}"${done.includes(i) ? ' checked' : ''}><span>${String(i + 1).padStart(2, '0')}</span><b>${d[0]}</b><small>${d[1]}</small></label>`).join('') + `<p class="sample" style="grid-column:1/-1">${done.length} of 16 settled. Owners are suggestions by function; none has been agreed.</p>`);
  drawD();
  $('#decs').addEventListener('change', e => { const i = +e.target.dataset.i; const k = done.indexOf(i); if (e.target.checked && k < 0) done.push(i); if (!e.target.checked && k >= 0) done.splice(k, 1); store.set('ax-decisions', done); drawD(); });
  put('#five', [['Decide the first user and use case.', 'Everything is sized from these two answers.'], ['Prove one governed run on the command line.', 'Plan, approve, run, verify, record. Nothing else.'], ['Run the research plan.', 'Five to eight interviews turn guesses into evidence.'], ['Check the name and read the model licence.', 'Both can change the whole direction and are cheap to check early.'], ['Choose the success measure.', 'Agree what a successful run is, then measure cost per verified task.']].map(f => `<li><b>${f[0]}</b><span>${f[1]}</span></li>`).join(''));

  /* ---------- hero fields ---------- */
  inits.system = () => heroField('fldSys', 'grade-ink', { cell: 11 });
  inits.console = () => heroField('fldCon', 'hero-ice', { cell: 10 });
  inits.roadmap = () => heroField('fldRoad', 'grade-mint', { cell: 11, mint: .7 });
};

/* command line sample: set numbers in Switzer so they line up */
(function () {
  const pre = document.querySelector('#cli .term'); if (!pre) return;
  const walk = n => { [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const t = c.textContent; if (!/\d/.test(t)) return; const f = document.createRange().createContextualFragment(t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/(\$?\d[\d.,:/%]*)/g, '<i class="num">$1</i>')); c.replaceWith(f); } else if (c.nodeType === 1) walk(c); }); };
  walk(pre);
})();
