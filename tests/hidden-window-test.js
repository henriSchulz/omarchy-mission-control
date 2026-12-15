// A hidden window on a special workspace (id -1) must not join the current
// desktop's previews. Run: node tests/hidden-window-test.js MissionControl.qml
const src = require('fs').readFileSync(process.argv[2], 'utf8');
const grab = name => { const i = src.indexOf('function ' + name + '('); let d = 0, j = src.indexOf('{', i);
  for (let k = j; ; k++) { if (src[k] === '{') d++; else if (src[k] === '}' && --d === 0) return src.slice(i, k + 1); } };
const assert = require('assert');
let n = 0;
const win = workspace => ({ wayland: {}, workspace, lastIpcObject: { mapped: true, hidden: false, focusHistoryID: ++n } });
const desk = id => { const d = { id, toplevels: { values: [] } }; d.toplevels.values.push(win(d)); return d; };
const d1 = desk(1), d2 = desk(2), special = desk(-1);
const Hyprland = { workspaces: { values: [d1, d2, special] } };
const panel = { isExtra: () => false, slideOwner: true, transitDesk: -1, transitFrom: -1,
  desktops: [d1, d2], currentDesktop: d1 };
eval(['deskById', 'windowsOf', 'desktopAt', 'pageWindows'].map(grab).join('\n'));
Object.assign(panel, { deskById, windowsOf, desktopAt, pageWindows });
assert.strictEqual(deskById(-1), null);
assert.strictEqual(deskById(1), d1);
assert.strictEqual(deskById(2), d2);
const w1 = d1.toplevels.values[0], w2 = d2.toplevels.values[0], ws = special.toplevels.values[0];
let page = pageWindows();
assert.ok(page.includes(w1) && page.includes(w2));
assert.ok(!page.includes(ws), 'special workspace window joined the page');
panel.transitDesk = 2;
page = pageWindows();
assert.strictEqual(page.filter(w => w === w2).length, 1);
assert.ok(!page.includes(ws));
console.log('ok');
