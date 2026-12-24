// Smoke tests: build the game, serve dist/, and play through key moments on a phone and a desktop screen.
// Run with `node tests/smoke.mjs` (or `npm test`). Screenshots land in tests/screenshots/ for a visual check.
// Add `--only <name>` to run one case (or a comma-separated list), e.g. `node tests/smoke.mjs --only battle`.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(R, 'dist'), SHOTS = path.join(R, 'tests/screenshots');
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : null;

execFileSync('node', [path.join(R, 'build.mjs')], { stdio: 'inherit' });
fs.mkdirSync(SHOTS, { recursive: true });

const TYPES = { '.html': 'text/html; charset=utf-8', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.js': 'text/javascript' };
const server = http.createServer((req, res) => {
  const f = path.join(DIST, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(DIST) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const URL_ = `http://localhost:${server.address().port}/index.html`;

const VIEWPORTS = Object.fromEntries(Object.entries({ phone: { width: 390, height: 780 }, desktop: { width: 1280, height: 760 } }).filter(([k]) => !process.argv.includes('--vp') || process.argv[process.argv.indexOf('--vp') + 1] === k));
const wait = ms => new Promise(r => setTimeout(r, ms));
const check = (ok, msg) => { if (!ok) throw new Error(msg); };

// tap the centre of a spellbook hit-box chosen by `pick` (runs in the page; gets MENU.hits)
async function tapMenu(p, pick) {
  const pt = await p.evaluate(src => {
    const M = window.__g.MENU, h = new Function('hits', 'return (' + src + ')(hits)')(M.hits);
    return h && [M.ox + (h.x + h.w / 2) * M.S, M.oy + (h.y + h.h / 2) * M.S];
  }, pick.toString());
  check(pt, 'could not find the spellbook button to tap');
  await p.mouse.click(pt[0], pt[1]); await wait(300);
}
async function startCh1(p) {
  await p.evaluate(() => window.__g.startChapter1()); await wait(1200);
  await p.keyboard.press('Escape'); await wait(800);
  await p.evaluate(() => { window.__g.DLG.active = false; });
}

const CASES = {
  async boot(p) {
    check(await p.evaluate(() => !!window.__g && typeof window.__g.startChapter1 === 'function'), 'game did not start');
  },
  async 'prologue-bucket-tutorial'(p) {
    await p.evaluate(() => { const g = window.__g; g.INTRO.on = false; g.INTRO.waiting = false; g.BAG.push('bucket'); g.TUT.stage = 1; g.DLG.active = false; g.openMenu(); });
    await wait(600);
    await tapMenu(p, hits => { const sq = hits.filter(h => h.w > 60 && h.w < 95 && Math.abs(h.w - h.h) < 1); return sq.length > 6 ? sq[6] : sq[0]; }); // the bucket (after the 6 gear slots on wide screens)
    check(await p.evaluate(() => window.__g.TUT.stage) === 3, 'tapping the bucket did not open its card');
    await tapMenu(p, hits => hits.filter(h => h.h >= 30 && h.h <= 46 && h.w > 100)[0]); // Equip (on the phone the card sits under the grid, scaled down a little)
    const r = await p.evaluate(() => [window.__g.TUT.stage, window.__g.PARTY.cosmic.head]);
    check(r[0] === 4 && r[1] === 'bucket', 'Equip did not put the bucket on Cosmic: ' + r);
  },
  async 'ch1-spellbook-potion'(p) {
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop';
    await startCh1(p);
    await p.evaluate(() => { const g = window.__g; g.jakJoin(); g.DLG.active = false; g.BAG.push('potion'); }); await wait(200);
    await p.evaluate(() => { window.__g.DLG.active = false; window.__g.openMenu(); }); await wait(700);
    await p.evaluate(() => { const g = window.__g; g.MENU.page = 'bag'; g.MENU.sel = { kind: 'bag', i: g.BAG.indexOf('potion') }; }); await wait(300);
    await tapMenu(p, hits => hits.filter(h => h.h === 46)[0]); // Use
    check(await p.evaluate(() => !!window.__g.MENU.pick), 'Use did not ask who the potion is for');
    const before = await p.evaluate(() => window.__g.HEROES.spar.hp);
    await tapMenu(p, hits => { const top = hits.filter(h => h.y < -20); return top[top.length - 1]; }); // Spar's portrait
    const after = await p.evaluate(() => window.__g.HEROES.spar.hp);
    check(after > before, `potion did not heal Spar (${before} -> ${after})`);
    // Spar's character page shows his combo and stars, like Lum's
    await p.evaluate(() => { const g = window.__g; g.MENU.pick = null; g.MENU.page = 'char'; g.MENU.sel = null; g.MENU.who = 'spar'; g.C1X.comboS = 3; }); await wait(400);
    await p.screenshot({ path: path.join(SHOTS, `spar-character-page-${vp}.png`) });
  },
  async battle(p) {
    await startCh1(p);
    await p.evaluate(() => window.__g.startEncounter({ kind: 'spider', scene: 'dun', x: 0, y: 0, s: 1, pack: 1, calm: 0 }, 'normal'));
    const intro = await p.evaluate(() => window.__g.WIPEX.label);
    check(intro === 'A Spider appears!', `battle intro read "${intro}"`);
    let ph = '';
    for (let i = 0; i < 50 && ph !== 'heroMenu'; i++) { await wait(150); ph = await p.evaluate(() => window.__g.BATTLE.phase); }
    check(ph === 'heroMenu', 'battle never reached the hero menu (phase ' + ph + ')');
    await wait(1000); // let the stage finish sliding in before the screenshot
  },
  async stranglethorn(p) {
    await startCh1(p);
    await p.evaluate(() => window.__g.enterThornGate()); await wait(1500);
    check(await p.evaluate(() => window.__g.SCENE) === 'thgate', 'lantern-less gate view did not open');
    await p.evaluate(() => window.__g.enterThorn()); await wait(1800);
    check(await p.evaluate(() => window.__g.SCENE) === 'thorn', 'Stranglethorn maze did not open');
  },
  async 'foxfire-pouch-card'(p) {
    await startCh1(p);
    await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.BAG.push('crystalpouch'); g.openMenu(); }); await wait(700);
    await p.evaluate(() => { const g = window.__g; g.MENU.page = 'bag'; g.MENU.sel = { kind: 'bag', i: g.BAG.indexOf('crystalpouch') }; }); await wait(500);
    check(await p.evaluate(() => window.__g.MENU.sel && window.__g.BAG.includes('crystalpouch')), 'Foxfire Pouch card did not open');
  },
  async 'sword-emote-first-strike'(p) {
    await startCh1(p);
    await p.evaluate(() => { const g = window.__g; g.enterDun(1, 560, 640, 1);
      for (let i = g.DFOES.length - 1; i >= 0; i--) g.DFOES.splice(i, 1);
      g.lum.bumpT = 99; const x = 660, y = 640;
      g.DFOES.push({ id: 999, kind: 'spider', scene: 'dun', room: 1, x, y, hx: x, hy: y, tx: x, ty: y, s: 1, pack: 1, calm: 0, dead: 0, ph: 0, t: 0, face: -1 }); });
    await wait(1500);
    await p.evaluate(() => { const g = window.__g; g.DLG.active = false; const f = g.DFOES[0]; f.x = f.tx = g.lum.x + 100; f.y = f.ty = g.lum.y; }); await wait(250);
    check(await p.evaluate(() => !!(window.__g.NEAR && window.__g.NEAR.foe)), 'no sword emote next to a spider');
    await p.screenshot({ path: path.join(SHOTS, 'sword-emote-bubble-' + (p.viewportSize().width < 600 ? 'phone' : 'desktop') + '.png') });
    await p.evaluate(() => window.__g.pressA());
    check(await p.evaluate(() => window.__g.WIPEX.label) === 'First Strike!', 'tapping by the sword did not start First Strike');
  },
  async 'prologue-end-clears-continue'(p) {
    check(await p.evaluate(() => { localStorage.setItem('lums-magic-shop-save-v1', JSON.stringify({ v: 1, sv: 1, t: Date.now(), scene: 'garden' })); return !!window.__g.readSave(); }), 'test save was not written');
    await p.evaluate(() => { const g = window.__g; g.INTRO.on = false; g.INTRO.waiting = false; g.enterWoods(); g.WEV.end = 7; });
    await wait(1200);
    check(await p.evaluate(() => window.__g.readSave()) === null, 'finishing the prologue left a save behind');
    await p.reload(); await p.waitForFunction(() => window.__g, null, { timeout: 15000 }); await wait(1500);
    check(await p.evaluate(() => window.__g.readSave()) === null, 'a save came back after reloading');
  },
  async 'bucket-pickup'(p) {
    await p.evaluate(() => { const g = window.__g; g.INTRO.on = false; g.INTRO.waiting = false; g.DLG.active = false; g.enterWell(); }); await wait(1200);
    await p.evaluate(() => { const g = window.__g; g.takeBucket(); }); await wait(1500);
    check(await p.evaluate(() => window.__g.bucketTaken), 'bucket was not taken');
  },
  async 'lum-search-hint'(p) {
    await p.evaluate(() => { const g = window.__g; g.INTRO.on = false; g.INTRO.waiting = false; g.DLG.active = false; g.enterShop(); }); await wait(1000);
    const lines = await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.BAG.length = 0; g.BAG.push('potion'); g.PARTY.cosmic.main = null; g.lumTalk(); return g.DLG.lines.map(l => l[1]); });
    check(lines.length === 4 && /imagination/.test(lines[1]) && /hardest places/.test(lines[2]), 'Lum\'s search hint is missing: ' + JSON.stringify(lines));
    await wait(600);
  },
  async 'stranglethorn-forage'(p) {
    await p.evaluate(() => window.__g.startThornPreview()); await wait(1500);
    const n = await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.THFOES.length = 0; const f = g.THORN.forage[0]; g.lum.x = f.x + (f.x > g.lum.x ? -60 : 60); g.lum.x = f.x - 60; g.lum.y = f.y + 30; return g.THORN.forage.length; });
    check(n >= 3, 'only ' + n + ' forage bushes in Stranglethorn');
    await wait(900);
    check(await p.evaluate(() => !!(window.__g.NEAR && window.__g.NEAR.forage)), 'no pick emote next to a Stranglethorn bush');
    await p.screenshot({ path: path.join(SHOTS, 'stranglethorn-forage-bush-' + (p.viewportSize().width < 600 ? 'phone' : 'desktop') + '.png') });
    const id = await p.evaluate(() => window.__g.THORN.forage[0].id);
    await p.evaluate(() => window.__g.pressA()); await wait(400);
    check(await p.evaluate(id => (window.__g.MATS[id] || 0) >= 2 && window.__g.THORN.forage[0].picked, id), 'picking the bush gave nothing');
  },
  async 'fox-ring'(p) {
    await startCh1(p);
    await p.evaluate(() => { const g = window.__g; g.enterDun(1, 185, 640, 1); g.DFOES.length = 0; g.BAG.splice(0, g.BAG.length, ...g.BAG.filter(i => i !== 'lantern')); }); await wait(1200);
    const dark = await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.lum.x = 185; g.lum.y = 640; g.pressA(); return g.DLG.active && g.DLG.lines[0][1]; });
    check(dark === "It's too dark to see without a lantern!", 'no-lantern line was: ' + dark);
    await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.BAG.push('lantern'); }); await wait(1200);
    const seen = await p.evaluate(() => { const g = window.__g; g.pressA(); return g.DLG.lines[0][1]; });
    check(/small and circular/.test(seen), 'lantern line was: ' + seen);
    await p.evaluate(() => window.__g.pressA()); await wait(500);
    check(await p.evaluate(() => window.__g.BAG.includes('foxring')), 'Fox Ring was not given');
    const got = await p.evaluate(() => { const g = window.__g, r = Math.random; g.PARTY.lum.charm = 'foxring'; const before = g.MATS.foxtail || 0; Math.random = () => 0.1;
      g.foxRingSteal({ type: 'ffox', x: 0, y: 0 }); Math.random = r; return (g.MATS.foxtail || 0) - before; });
    check(got === 1, 'Fox Ring did not steal on a successful roll');
  },
  async 'hidden-spring'(p) {
    await p.evaluate(() => window.__g.startThornPreview()); await wait(1200);
    await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.THFOES.length = 0; g.lum.x = g.SPRING_DOOR.x; g.lum.y = g.SPRING_DOOR.y + 86; }); await wait(3600);
    check(await p.evaluate(() => { const g = window.__g, d = g.SPRING_DOOR; return g.thornFree(d.x, d.y + 86) && !g.thornFree(d.x, d.y); }), 'Lum can stand on the spring well, or not in front of it');
    await p.screenshot({ path: path.join(SHOTS, 'hidden-spring-well-' + (p.viewportSize().width < 600 ? 'phone' : 'desktop') + '.png') });
    check(await p.evaluate(() => !!(window.__g.NEAR && window.__g.NEAR.door)), 'no door emote at the passage');
    await p.evaluate(() => window.__g.pressA()); await wait(300);
    check(await p.evaluate(() => /underground passage/.test(window.__g.DLG.lines[0][1])), 'Lum did not notice the passage');
    await p.evaluate(() => window.__g.pressA()); await wait(2200);
    check(await p.evaluate(() => window.__g.SCENE === 'dun' && window.__g.DUN.room === 6), 'did not reach the Hidden Spring');
    await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.HEROES_X.lum.hp = 3; g.lumS.x = 760; g.lumS.y = 618; }); await wait(900);
    await p.evaluate(() => window.__g.pressA()); await wait(400);
    check(await p.evaluate(() => window.__g.CHOICE.on && /Drink/.test(window.__g.CHOICE.q)), 'the spring did not offer a drink');
    await p.screenshot({ path: path.join(SHOTS, 'hidden-spring-drink-' + (p.viewportSize().width < 600 ? 'phone' : 'desktop') + '.png') });
    await p.keyboard.press('Enter'); await wait(400);
    check(await p.evaluate(() => window.__g.HEROES_X.lum.hp === window.__g.HEROES_X.lum.maxHp), 'drinking did not restore HP');
    await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.lumS.x = 935; g.lumS.y = 478; }); await wait(700);
    check(await p.evaluate(() => window.__g.dunFree(935, 478) && !!(window.__g.NEAR && window.__g.NEAR.door)), 'no door emote up the spring stairs');
    await wait(800);
  },
  async 'thornroot-cellar'(p) {
    await p.evaluate(() => window.__g.startThornPreview()); await wait(1200);
    const d = await p.evaluate(() => window.__g.CELLAR_DOOR);
    check(await p.evaluate(d => window.__g.thornFree(d.x, d.y + 86), d), 'the cellar entrance is inside a hedge');
    await p.evaluate(d => { const g = window.__g; g.DLG.active = false; g.THFOES.length = 0; g.lum.x = d.x; g.lum.y = d.y + 86; }, d); await wait(800);
    check(await p.evaluate(() => !!(window.__g.NEAR && window.__g.NEAR.door)), 'no door emote at the cellar entrance');
    await p.screenshot({ path: path.join(SHOTS, 'thornroot-cellar-mouth-' + (p.viewportSize().width < 600 ? 'phone' : 'desktop') + '.png') });
    await p.evaluate(() => window.__g.pressA()); await wait(2200);
    check(await p.evaluate(() => window.__g.SCENE === 'dun' && window.__g.DUN.room === 7), 'did not reach the cellar');
    check(await p.evaluate(() => window.__g.DFOES.filter(f => f.room === 7 && f.kind === 'rvixen' && !f.dead).length) === 3, 'the cellar should have 3 foxes');
    await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.lumS.bumpT = 99; }); await wait(300);
    await p.screenshot({ path: path.join(SHOTS, 'thornroot-cellar-room-' + (p.viewportSize().width < 600 ? 'phone' : 'desktop') + '.png') });
    await p.evaluate(() => { const g = window.__g; g.DFOES.length = 0; g.lumS.x = 470; g.lumS.y = 620; }); await wait(800);
    await p.evaluate(() => window.__g.pressA()); await wait(2200);
    const back = await p.evaluate(d => { const g = window.__g; return g.SCENE === 'thorn' && Math.abs(g.lumX.x - d.x) < 5; }, d);
    check(back, 'climbing the cellar stairs did not return to the entrance');
  },
  async 'briar-den-fox-hood'(p) {
    await startCh1(p);
    await p.evaluate(() => { const g = window.__g; g.enterDun(7, 950, 560, 1); g.lumS.bumpT = 99; g.DLG.active = false; }); await wait(900);
    await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.lumS.x = 950; g.lumS.y = 548; }); await wait(400);
    check(await p.evaluate(() => !!(window.__g.NEAR && window.__g.NEAR.door)), 'no door emote at the cellar back wall');
    await p.evaluate(() => window.__g.pressA()); await wait(2200);
    check(await p.evaluate(() => window.__g.SCENE === 'dun' && window.__g.DUN.room === 8), 'back wall did not lead to the Briar Den');
    check(await p.evaluate(() => window.__g.DFOES.filter(f => f.room === 8 && f.kind === 'rvixen').length) === 2, 'the den should have 2 foxes');
    check(await p.evaluate(() => !window.__g.hoodOut()), 'the hood showed before the foxes were beaten');
    await p.evaluate(() => { const g = window.__g; for (let i = g.DFOES.length - 1; i >= 0; i--) if (g.DFOES[i].room === 8) g.DFOES.splice(i, 1); g.DLG.active = false; g.lumS.x = g.HOOD.x - 62; g.lumS.y = g.HOOD.y + 22; g.lumS.face = 1; }); await wait(900);
    check(await p.evaluate(() => window.__g.hoodOut() && !!(window.__g.NEAR && window.__g.NEAR.grab)), 'no pick-up emote by the hood');
    await p.screenshot({ path: path.join(SHOTS, 'briar-den-hood-' + (p.viewportSize().width < 600 ? 'phone' : 'desktop') + '.png') });
    await p.evaluate(() => window.__g.pressA()); await wait(500);
    check(await p.evaluate(() => window.__g.BAG.includes('foxhood') && !window.__g.DLG.active), 'Fox Hood was not picked up with just the toast');
  },
  async 'cellar-table-depth'(p) {
    await startCh1(p);
    await p.evaluate(() => { const g = window.__g; g.enterDun(7, 945, 555, 1); g.DFOES.length = 0; g.DLG.active = false; }); await wait(1500);
    check(await p.evaluate(() => !window.__g.dunFree(945, 600) && !window.__g.dunFree(1050, 620)), 'Lum can walk onto the cellar table');
    check(await p.evaluate(() => window.__g.dunFree(945, 555) && window.__g.dunFree(945, 690)), 'Lum cannot get behind or in front of the cellar table');
    await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.lumS.x = 945; g.lumS.y = 556; }); await wait(400);
    await p.screenshot({ path: path.join(SHOTS, 'cellar-table-behind-' + (p.viewportSize().width < 600 ? 'phone' : 'desktop') + '.png') });
    await p.evaluate(() => { const g = window.__g; g.lumS.x = 945; g.lumS.y = 690; }); await wait(400);
  },
  async 'healing-powder-migrates'(p) {
    const bag = await p.evaluate(() => { const g = window.__g, d = { v: 1, sv: 2, bag: ['hpowder', 'potion', 'bucket'] }; g.migrateSave(d); return d.bag; });
    check(JSON.stringify(bag) === JSON.stringify(['potion', 'potion', 'bucket']), 'old Healing Powder was not turned into potions: ' + JSON.stringify(bag));
    check(await p.evaluate(() => !window.__g.ITEMS.hpowder), 'Healing Powder still exists as an item');
  },
  async 'briar-den-dead-end'(p) {
    await startCh1(p);
    await p.evaluate(() => { const g = window.__g; g.enterDun(8, 780, 560, 1); g.DFOES.length = 0; g.DLG.active = false; }); await wait(1300);
    await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.C1X.foxHood = 1; g.lumS.x = 780; g.lumS.y = 560; }); await wait(400);
    const line = await p.evaluate(() => { const g = window.__g; g.pressA(); return g.DLG.active && g.DLG.lines[0][1]; });
    check(/no way through|as far as the den goes/.test(line || ''), 'the back of the den says nothing: ' + line);
  },
  async 'satchel-overfull'(p) {
    // a full satchel + Fox Ring pickup, then wearing the ring: the Moon Charm goes back to the satchel and must be visible there
    await startCh1(p);
    await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.PARTY.lum.charm = 'mooncharm'; g.BAG.length = 0; g.BAG.push('potion', 'lantern', 'vanecharm', 'crystalpouch', 'foxhood', 'foxsuit', 'foxboots', 'bucket', 'foxring'); g.openMenu(); }); await wait(700);
    await p.evaluate(() => { const g = window.__g; g.MENU.sel = { kind: 'slot', slot: 'charm' }; g.MENU.pick = null; }); await wait(400);
    await tapMenu(p, hits => hits.filter(h => h.w === 54 && h.h === 72).slice(-1)[0]);
    check(await p.evaluate(() => window.__g.PARTY.lum.charm === 'foxring' && window.__g.BAG.includes('mooncharm')), 'wearing the Fox Ring did not put the Moon Charm in the satchel');
    await p.evaluate(() => { const g = window.__g; g.MENU.sel = null; g.MENU.page = 'bag'; g.MENU.tab = 'bag'; }); await wait(500);
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop';
    await p.screenshot({ path: path.join(SHOTS, `satchel-overfull-${vp}.png`) });
    check(await p.evaluate(() => window.__g.MENU.hits ? window.__g.MENU.hits.filter(h => h.w === h.h && h.w > 40).length >= 9 : true), 'not every satchel item has a slot');
  },
  async 'equip-from-slot'(p) {
    await startCh1(p);
    await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.PARTY.lum.head = null; g.BAG.push('foxhood', 'bucket'); g.openMenu(); }); await wait(700);
    await p.evaluate(() => { const g = window.__g; g.MENU.sel = { kind: 'slot', slot: 'head' }; g.MENU.pick = null; }); await wait(400);
    await p.screenshot({ path: path.join(SHOTS, 'equip-from-slot-' + (p.viewportSize().width < 600 ? 'phone' : 'desktop') + '.png') });
    await tapMenu(p, hits => hits.filter(h => h.w === 54 && h.h === 72)[0]);
    check(await p.evaluate(() => window.__g.PARTY.lum.head === 'foxhood' && !window.__g.BAG.includes('foxhood')), 'tapping the Fox Hood under the Head slot did not equip it');
    await tapMenu(p, hits => hits.filter(h => h.w === 54 && h.h === 72)[0]);
    check(await p.evaluate(() => window.__g.PARTY.lum.head === 'bucket' && window.__g.BAG.includes('foxhood')), 'swapping from the slot card did not return the old item to the satchel');
  },
  async 'web-well'(p) {
    await p.evaluate(() => window.__g.startThornPreview()); await wait(1200);
    const d = await p.evaluate(() => window.__g.WEBWELL_DOOR);
    check(await p.evaluate(d => window.__g.thornFree(d.x - 75, d.y + 58) && !window.__g.thornFree(d.x, d.y), d), 'the web well is not solid, or its side is blocked');
    await p.evaluate(d => { const g = window.__g; g.DLG.active = false; g.THFOES.length = 0; g.lum.x = d.x - 75; g.lum.y = d.y + 58; }, d); await wait(3600);
    check(await p.evaluate(() => !!(window.__g.NEAR && window.__g.NEAR.door)), 'no door emote at the web well');
    await p.evaluate(() => window.__g.pressA()); await wait(2200);
    check(await p.evaluate(() => window.__g.SCENE === 'dun' && window.__g.DUN.room === 9), 'the web well did not lead to the Ember Hollow');
    check(await p.evaluate(() => !window.__g.dunFree(792, 510)), 'Lum can walk onto the heat source');
    await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.lumS.x = 792; g.lumS.y = 575; }); await wait(900);
    check(await p.evaluate(() => !!(window.__g.NEAR && window.__g.NEAR.fire)), 'no mixing spot at the heat source');
    await p.screenshot({ path: path.join(SHOTS, 'ember-hollow-' + (p.viewportSize().width < 600 ? 'phone' : 'desktop') + '.png') });
    await p.evaluate(() => { const g = window.__g; g.lumS.x = 320; g.lumS.y = 670; }); await wait(800);
    await p.evaluate(() => window.__g.pressA()); await wait(2200);
    check(await p.evaluate(() => window.__g.SCENE === 'thorn'), 'the Ember Hollow stairs did not lead back up');
  },
  async 'spider-lair'(p) {
    await startCh1(p);
    await p.evaluate(() => { const g = window.__g; g.enterDun(9, 860, 470, 1); g.DLG.active = false; }); await wait(900);
    await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.lumS.x = 860; g.lumS.y = 450; }); await wait(400);
    await p.evaluate(() => window.__g.pressA()); await wait(2200);
    check(await p.evaluate(() => window.__g.SCENE === 'dun' && window.__g.DUN.room === 10), 'the Ember Hollow tunnel did not lead to the Spider Lair');
    check(await p.evaluate(() => window.__g.DFOES.some(f => f.room === 10 && f.lair)), 'no boss in the Spider Lair');
    check(await p.evaluate(() => { const g = window.__g; g.DLG.active = false; return g.dunFree(290, 745); }), 'the lair exit by the south wall is not walkable');
    await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.lumS.bumpT = 0; }); await wait(1500);
    await p.screenshot({ path: path.join(SHOTS, 'spider-lair-room-' + (p.viewportSize().width < 600 ? 'phone' : 'desktop') + '.png') });
    await p.evaluate(() => { const g = window.__g; g.lumS.x = 700; g.lumS.y = 670; }); await wait(1800);
    const f = await p.evaluate(() => { const B = window.__g.BATTLE; return B.foes && B.foes[0] && { name: B.foes[0].name, hp: B.foes[0].max, loot: B.foes[0].loot, label: window.__g.WIPEX.label }; });
    check(f && f.name === 'Webmother' && f.hp === 46 && f.loot === 'foxsuit', 'walking up to the boss did not start its battle: ' + JSON.stringify(f));
    await wait(2500);
    await p.evaluate(() => { const B = window.__g.BATTLE; B.phase = 'win'; B.t = 1; B.rewarded = 0; }); await wait(600);
    check(await p.evaluate(() => window.__g.BAG.includes('foxsuit') && window.__g.C1X.lairBoss === 1), 'beating the boss did not give the Fox Suit');
  },
  async 'cosmic-sightings'(p) {
    await p.evaluate(() => window.__g.startThornPreview()); await wait(4500);
    const n = await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.THFOES.length = 0; return g.COSSEE.length; });
    check(n === 5, 'expected 5 Cosmic sightings, got ' + n);
    const st = await p.evaluate(() => { const g = window.__g, s = g.COSSEE[0], Rw = Math.min(innerWidth, innerHeight) * .5; g.lum.x = s.x - Rw * .85; g.lum.y = s.y; g.lum.bumpT = 99; return 1; });
    await wait(700);
    check(await p.evaluate(() => window.__g.COSSEE[0].st === 1), 'Cosmic did not appear at the edge of the light');
    await p.screenshot({ path: path.join(SHOTS, 'cosmic-sighting-' + (p.viewportSize().width < 600 ? 'phone' : 'desktop') + '.png') });
    await p.evaluate(() => { const g = window.__g, s = g.COSSEE[0]; g.lum.x = s.x - 60; }); await wait(400);
    const r = await p.evaluate(() => { const g = window.__g; return { st: g.COSSEE[0].st, seen: g.C1X.cosSeen0, line: g.DLG.active && g.DLG.lines[0][1] }; });
    check(r.st >= 2 && r.seen === 1 && /Cosmic/.test(r.line || ''), 'Cosmic did not vanish with a line from Lum: ' + JSON.stringify(r));
    // he walks away in plain sight for a while before fading
    await p.evaluate(() => { window.__g.DLG.active = false; }); await wait(1800);
    await p.screenshot({ path: path.join(SHOTS, 'cosmic-walks-away-' + (p.viewportSize().width < 600 ? 'phone' : 'desktop') + '.png') });
    { const q = await p.evaluate(() => { const s = window.__g.COSSEE[0]; return { st: s.st, a: s.a, w: s.w, t: s.t }; }); check(q.st === 2 && q.a > .9, 'Cosmic faded before walking away: ' + JSON.stringify(q)); }
  },
  async 'fokalur-clearing'(p) {
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop';
    const until = async (fn, ms = 20000) => { for (let t = 0; t < ms; t += 250) { if (await p.evaluate(fn)) return true; await p.evaluate(() => { const g = window.__g; if (g.DLG.active) g.pressA(); }); await wait(250); } return false; };
    await p.evaluate(() => window.__g.startThornPreview()); await wait(1500);
    await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.C1X.thornBoss = 1; for (let i = 0; i < 4; i++) g.C1X['cosSeen' + i] = 1; g.THFOES.length = 0; }); await wait(400);
    await p.evaluate(() => { const g = window.__g, TW = g.CLR.x0 - 260; g.DLG.active = false; g.lum.x = TW - 70; g.lum.y = g.CLR.cy; }); await wait(900);
    check(await p.evaluate(() => window.__g.C1X.cosSeen4 === 1), 'Cosmic did not appear one last time at the exit');
    await p.evaluate(() => { window.__g.DLG.active = false; }); await wait(1800);
    check(await p.evaluate(() => !!(window.__g.NEAR && window.__g.NEAR.door)), 'no door emote at the maze exit');
    // anywhere in the exit gap, not just its middle
    for (const [dx, dy] of [[25, -125], [25, 105], [-60, -120], [10, 0]]) {
      await p.evaluate(([dx, dy]) => { const g = window.__g, TW = g.CLR.x0 - 260; g.lum.x = TW + dx; g.lum.y = g.CLR.cy + dy; }, [dx, dy]); await wait(500);
      check(await p.evaluate(() => !!(window.__g.NEAR && window.__g.NEAR.door)), `no door emote at the edge of the exit gap (${dx}, ${dy})`);
    }
    await p.evaluate(() => window.__g.pressA()); await wait(2200);
    check(await p.evaluate(() => window.__g.lum.x > window.__g.CLR.x0), 'the exit door did not lead to the clearing');
    await wait(1200); await p.screenshot({ path: path.join(SHOTS, `fokalur-clearing-arrive-${vp}.png`) });
    await p.evaluate(() => { const g = window.__g; g.lum.x = g.FKS.cx - 200; g.lum.y = g.FKS.cy; }); await wait(500);
    check(await p.evaluate(() => window.__g.FKS.st >= 1 && window.__g.DLG.active), 'walking up to Cosmic did not start the scene');
    check(await until(() => window.__g.FKS.st === 3), 'Cosmic did not transform');
    await wait(400); await p.screenshot({ path: path.join(SHOTS, `fokalur-clearing-reveal-${vp}.png`) });
    check(await p.evaluate(() => { const g = window.__g; return g.lum.talkSide && g.lum.face === 1; }), 'Lum is not facing Fokalur');
    check(await until(() => !!window.__g.FKS.jakIn, 45000), 'Spar did not run into the clearing when Lum came alone');
    await wait(500); await p.screenshot({ path: path.join(SHOTS, `fokalur-spar-arrives-${vp}.png`) });
    check(await until(() => !window.__g.FKS.jakIn, 8000), 'Spar never reached Lum');
    await wait(300); await p.screenshot({ path: path.join(SHOTS, `fokalur-facing-${vp}.png`) });
    check(await until(() => window.__g.BATTLE.on && window.__g.BATTLE.foes && window.__g.BATTLE.foes[0] && window.__g.BATTLE.foes[0].name === 'Fokalur'), 'the Fokalur battle did not start');
    check(await p.evaluate(() => window.__g.BATTLE.heroes.map(h => h.id).join(',')) === 'lum,spar', 'Lum and Spar should fight Fokalur together');
    await wait(3500);
    // Fokalur's turns: petrify Lum, then burn Jak
    await p.evaluate(() => { const g = window.__g; g.BATTLE.foeI = -1; g.nextFoe(); }); await wait(3300);
    check(await p.evaluate(() => { const h = window.__g.BATTLE.heroes.find(h => h.id === 'lum'); return h.stone === 1 && h.ko === 1; }), 'Fokalur did not turn Lum to stone');
    await p.evaluate(() => { const g = window.__g; g.BATTLE.foeI = -1; g.nextFoe(); }); await wait(1900);
    await p.screenshot({ path: path.join(SHOTS, `fokalur-battle-${vp}.png`) });
    check(await p.evaluate(() => !!window.__g.BATTLE.heroes.find(h => h.id === 'spar').burn), 'Fokalur did not engulf Spar in flames');
    check(await until(() => window.__g.FKS.st === 5 && !window.__g.BATTLE.on, 15000), 'the lost battle did not return to the clearing');
    await wait(1600); await p.screenshot({ path: path.join(SHOTS, `fokalur-aftermath-${vp}.png`) });
    check(await p.evaluate(() => window.__g.LUMSTONE === 1 && !!window.__g.FKS.fire), 'no stone Lum and fire in the clearing after the battle');
    check(await until(() => window.__g.FKS.chaos > 3, 40000), 'the fires did not spread after the battle');
    check(await until(() => window.__g.FKS.st >= 7, 40000) && await p.evaluate(() => window.__g.lum.talkSide && window.__g.lum.face === 1), 'petrified Lum did not stay facing right after Fokalur left');
    await p.screenshot({ path: path.join(SHOTS, `fokalur-chaos-${vp}.png`) });
    check(await until(() => window.__g.FKS.st === 8, 40000), 'the scene did not pull back after Lum\'s last line');
    await wait(1800); await p.screenshot({ path: path.join(SHOTS, `fokalur-pullback-${vp}.png`) });
    check(await until(() => window.__g.C1X.fkDone === 1, 40000), 'the scene after the battle did not finish the chapter');
    check(await p.evaluate(() => window.__g.readSave() === null && window.__g.C1X.chEnd === 1), 'Chapter 1 end did not clear the save');
    await wait(8500);
    check(await p.evaluate(() => window.__g.RESULTS.ch === 'ch1' && !!window.__g.RESULTS.r), 'the Chapter 1 results card did not appear');
    await wait(4500); await p.screenshot({ path: path.join(SHOTS, `ch1-results-${vp}.png`) });
  },
  async 'garden-door-into-shop'(p) {
    check(await p.evaluate(() => window.__g.shopFree(1150, 640)), 'the shop arrival spot is not walkable');
    await p.evaluate(() => { const g = window.__g; g.INTRO.on = false; g.INTRO.waiting = false; g.INTRO.fade = 0; g.INTRO.ui = 1; g.HINT.on = false; g.DLG.active = false; g.becomeCosmic(0, 160, 1); g.tryEnterShop({ x: 0, y: 52 }); }); await wait(2200);
    const front = await p.evaluate(() => { const g = window.__g; g.DLG.active = false; return { scene: g.SCENE, x: Math.round(g.lum.x), y: Math.round(g.lum.y) }; });
    check(front.scene === 'shop' && front.x === 300 && front.y === 700, 'the front door did not land by the grinder bench: ' + JSON.stringify(front));

    await wait(2500);
  },
  async 'prologue-demon-god'(p) {
    await p.evaluate(() => { const g = window.__g; g.INTRO.on = false; g.INTRO.waiting = false; g.INTRO.fade = 0; g.INTRO.ui = 1; g.HINT.on = false; g.DLG.active = false; g.NIGHT.on = true; g.enterWoods(); g.becomeCosmic(700, 640, 1); }); await wait(1500);
    await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.WEV.fk = 1; g.WEV.foka = 3.2; g.talk([['Fokalur', 'Thank you, foolish apprentice. Your body will serve as a suitable vessel.']]); }); await wait(1600);
    check(await p.evaluate(() => window.__g.IMGX.fokalur === undefined && !!window.__g.IMGX.fokalur_hd), 'the old Demon God sprite is still loaded');
  },
  async 'ch2-opening'(p) {
    // narration on black, then Amroth (Spar stand-in) comes down from the gatehouse, frees Lum, finds the baby, and joins
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(() => window.__g.startChapter2()); await wait(1500);
    await p.screenshot({ path: path.join(SHOTS, `ch2-narration-${vp}.png`) });
    check(await g_(() => window.__g.C2.narr === 0 && window.__g.LUMSTONEX === 1), 'Chapter 2 did not open on narration with Lum in stone');
    check(await g_(() => window.__g.lum.talkSide && window.__g.lum.face === 1), 'petrified Lum is not facing right at the start of Chapter 2');
    for (let i = 0; i < 12 && await g_(() => window.__g.C2.narr >= 0); i++) { await wait(700); await p.keyboard.press('Enter'); }
    check(await g_(() => window.__g.C2.narr < 0), 'narration did not finish');
    await wait(2600); await p.screenshot({ path: path.join(SHOTS, `ch2-gatehouse-${vp}.png`) });
    // he stays visible while he talks, and faces the way he walks
    { const n0 = await g_(() => window.__g.amrDraws()); await wait(400); const r = await g_(() => ({ talk: window.__g.DLG.active, n: window.__g.amrDraws() }));
      check(r.talk && r.n > n0, 'Amroth vanished while speaking at the gatehouse'); }
    const shots = { 5: 'alma', 7: 'stonebreak', 11: 'ashes', 13: 'baby', 15: 'leaving' }, seen = {};
    for (let i = 0; i < 400 && await g_(() => window.__g.C2.on); i++) {
      const st = await g_(() => window.__g.C2.st);
      if (st === 15 && !seen.pos) seen.pos = await g_(() => [Math.round(window.__g.lum.x), Math.round(window.__g.lum.y)]);
      if (shots[st] && !seen[st]) { seen[st] = 1; await wait(st === 7 ? 1800 : st === 13 ? 1500 : 300); await p.screenshot({ path: path.join(SHOTS, `ch2-${shots[st]}-${vp}.png`) }); }
      if (await g_(() => window.__g.DLG.active)) { await wait(250); await p.keyboard.press('Enter'); } else await wait(250);
    }
    const r = await g_(() => ({ on: window.__g.C2.on, joined: window.__g.C2.joined, stone: window.__g.LUMSTONEX, party: window.__g.PARTY_ORDER.join(',') }));
    check(!r.on && r.joined && !r.stone && r.party === 'lum,amroth', 'opening did not end with Lum free and Amroth in the party: ' + JSON.stringify(r));
    { const now = await g_(() => [Math.round(window.__g.lum.x), Math.round(window.__g.lum.y)]); check(seen.pos && Math.hypot(now[0] - seen.pos[0], now[1] - seen.pos[1]) < 4, 'Lum moved between the end of the cutscene and taking control: ' + JSON.stringify([seen.pos, now])); }
    await wait(1500); await p.screenshot({ path: path.join(SHOTS, `ch2-after-${vp}.png`) });
  },
  async 'amroth-battle'(p) {
    // Amroth fights beside Lum: guard stance, sword attack, and Lion's Fury (tap as each ring meets the star, up to 10 hits, the last one heavy)
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(() => { window.__g.startChapter2(); window.__g.c2Skip(); }); await wait(1500);
    await g_(() => window.__g.startEncounter({ kind: 'spider', scene: 'thorn', x: 0, y: 0, s: 1, pack: 1, calm: 0, over: { hp: 60 } }, 'normal'));
    for (let i = 0; i < 60; i++) { await wait(150); if (await g_(() => window.__g.BATTLE.phase) === 'heroMenu') break; }
    check(await g_(() => window.__g.BATTLE.heroes.map(h => h.id).join(',')) === 'lum,amroth', 'Amroth is not in the battle');
    await g_(() => { const B = window.__g.BATTLE; B.cur = 1; window.__g.C1X.comboA = 5; }); await wait(900);
    check(await g_(() => { const c = window.__g.canWear; return c('lum', 'lumpouch') && c('lum', 'crystalpouch') && !c('lum', 'sparsword') && !c('lum', 'amrothsword') && !c('spar', 'lumpouch') && !c('amroth', 'crystalpouch') && c('spar', 'sparsword') && c('amroth', 'amrothsword'); }), 'weapon rules: pouches are Lum\'s only, swords never Lum\'s');
    await p.screenshot({ path: path.join(SHOTS, `amroth-in-battle-${vp}.png`) });
    { const sl = await g_(() => { const g = window.__g, B = g.BATTLE, i = B.heroes.findIndex(h => h.id === 'amroth'); if (i < 0) return false; window.__sv = { cur: B.cur, phase: B.phase, t: B.t, sel: B.sel }; B.cur = i; B.foeT = B.foes[0]; B.phase = 'bonkHit'; B.t = 0; return true; });
      if (sl) { await wait(140); await p.screenshot({ path: path.join(SHOTS, `amroth-slash-${vp}.png`) }); check(await g_(() => window.__g.BATTLE.phase === 'bonkHit' || window.__g.BATTLE.phase === 'bonkBack'), 'Amroth\'s slash did not play'); await g_(() => { const B = window.__g.BATTLE, v = window.__sv; B.cur = v.cur; B.phase = v.phase; B.t = v.t; B.sel = v.sel; for (const h of B.heroes) { h.ox = 0; h.oy = 0; } }); await wait(400); } }
    check(await g_(() => window.__g.battleMenuOpts().some(o => o[0] === 'burst' && o[1] === "Lion's Fury")), "no Lion's Fury at 5 stars");
    await g_(() => { const B = window.__g.BATTLE; B.phase = 'aflurry'; B.t = 0; B.af = { i: 0, bt: 0, hits: 0, hit: -1, pressed: 0, swing: 0 };
      const tick = () => { const a = B.af; if (!a || a.done || B.phase !== 'aflurry') return; if (!a.pressed && a.bt / 0.52 > 0.76) window.__g.battleAction(); requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    await wait(2600); await p.screenshot({ path: path.join(SHOTS, `amroth-lions-fury-${vp}.png`) });
    for (let i = 0; i < 60 && !(await g_(() => window.__g.BATTLE.af && window.__g.BATTLE.af.done)); i++) await wait(200);
    const hits = await g_(() => window.__g.BATTLE.af.hits);
    check(hits >= 9 && hits <= 10, "Lion's Fury should land up to 10 hits with good timing: " + hits);
    await g_(() => { window.__g.BATTLE.on = false; });
    await g_(() => { const g = window.__g; g.openMenu(); g.MENU.page = 'char'; g.MENU.who = 'amroth'; }); await wait(600);
    await p.screenshot({ path: path.join(SHOTS, `amroth-spellbook-${vp}.png`) });
  },
  async 'amroth-home-story'(p) {
    // night at Amroth's home: the talk with Alma, Lum rests, the morning hug, and Amroth by the pond sends her east alone
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    const talkAll = async (n = 40) => { for (let i = 0; i < n; i++) { if (await g_(() => window.__g.DLG.active)) await p.keyboard.press('Enter'); await wait(260); } };
    await g_(() => { window.__g.startChapter2(); window.__g.c2Skip(); }); await wait(1500);
    await g_(() => window.__g.enterHome()); await wait(1500);
    check(await g_(() => window.__g.HST.st === 1), 'arriving at the home did not make it night');
    const gateDoor = () => g_(() => { const g = window.__g, d = g.THINTS().find(o => o.door && Math.abs(o.x - g.HOMEX - g.HOME.gate.x) < 5 && o.y > g.HOMEY + 1600); return d ? d.reach > 0 : null; });
    check(await g_(() => { const g = window.__g; return !g.thornFree(g.HOMEX + g.HOME.gate.x, g.HOMEY + g.HOME.gate.y - 30); }), 'the far gate should block the arch at night');
    // berry bushes to pick
    { const r = await g_(() => { const g = window.__g, f = g.HFORAGE[0]; g.lum.x = f.x; g.lum.y = f.y + 30; return f.id; }); await wait(500);
      const n0 = await g_(() => window.__g.MATS[window.__g.HFORAGE[0].id] || 0); await g_(() => window.__g.NEAR && window.__g.NEAR.onInteract()); await wait(300);
      check(await g_(() => (window.__g.MATS[window.__g.HFORAGE[0].id] || 0)) > n0, 'picking a berry bush at the home gave nothing (' + r + ')');
      await p.screenshot({ path: path.join(SHOTS, `home-forage-${vp}.png`) }); }
    await g_(() => { const g = window.__g; g.lum.x = g.HOMEX + 330; g.lum.y = g.HOMEY + 1250; }); await wait(1500);
    check(await g_(() => window.__g.dunFree ? true : true) && await g_(() => { const g = window.__g; return g.thornFree(g.HOMEX + 300, g.HOMEY + 1300); }), 'the branch path to the far gatehouse is not walkable');
    await p.screenshot({ path: path.join(SHOTS, `home-far-gate-${vp}.png`) });
    await g_(() => { const g = window.__g; g.lum.x = g.HOMEX + 1300; g.lum.y = g.HOMEY + 1060; }); await wait(1800);
    await p.screenshot({ path: path.join(SHOTS, `home-night-${vp}.png`) });
    await g_(() => { const g = window.__g; g.lum.x = g.HOMEX + 1365; g.lum.y = g.HOMEY + 965; }); await wait(500);
    await g_(() => window.__g.NEAR.onInteract()); await wait(2600);
    check(await g_(() => window.__g.SCENE === 'dun' && window.__g.DUNX.room === 21 && window.__g.HST.st === 2), 'the night talk did not start inside');
    await wait(400); await p.screenshot({ path: path.join(SHOTS, `home-night-talk-${vp}.png`) });
    for (let i = 0; i < 12; i++) { await p.keyboard.press('Enter'); await wait(300); }
    for (let i = 0; i < 30 && !(await g_(() => window.__g.HST.heart > 0)); i++) { if (await g_(() => window.__g.DLG.active)) await p.keyboard.press('Enter'); await wait(250); }
    await wait(300); await p.screenshot({ path: path.join(SHOTS, `home-alma-meet-${vp}.png`) });
    await talkAll(40);
    check(await g_(() => { const g = window.__g; return g.HST.st === 3 && !g.BAG.includes('baby') && g.ALMA.baby && !g.PARTY_ORDER.includes('amroth'); }), 'after the talk: Alma should hold the baby, Amroth leave the party, and Lum be told to rest');
    await p.screenshot({ path: path.join(SHOTS, `home-alma-baby-${vp}.png`) });
    for (let i = 0; i < 30 && (await g_(() => window.__g.HST.almaGo)); i++) await wait(200);
    check(await g_(() => { const g = window.__g; return Math.abs(g.ALMA.x - g.AMR.x - 80) < 4 && g.ALMA.face < 0; }), 'Alma did not go to stand beside Amroth');
    await g_(() => { const g = window.__g; g.lum.x = g.ALMA.x + 10; g.lum.y = g.ALMA.y + 45; }); await wait(400);
    await g_(() => window.__g.NEAR.onInteract()); await wait(400);
    check(await g_(() => { const g = window.__g, l = g.DLG.active && g.DLG.lines; return l && l.some(x => /eyes/.test(x[1])) && l.some(x => /rest/i.test(x[1])); }), 'Alma and Amroth did not admire the baby and send Lum to rest');
    await p.screenshot({ path: path.join(SHOTS, `home-baby-admire-${vp}.png`) });
    await talkAll(10);
    await g_(() => window.__g.enterDun(22, 760, 745, 1)); await wait(1200);
    await g_(() => window.__g.NEAR.onInteract()); await wait(400);
    check(await g_(() => window.__g.CHOICE.on && /Rest/.test(window.__g.CHOICE.q)), 'the bed did not ask to rest');
    await g_(() => window.__g.pickChoice(0)); await wait(2500);
    check(await g_(() => window.__g.FADEX.a === 1 && window.__g.FADEX.hold > 0 && window.__g.HST.st === 3), 'resting should hold a black screen while the lullaby plays');
    for (let i = 0; i < 40 && !(await g_(() => window.__g.HST.st === 4)); i++) await wait(250);
    check(await g_(() => window.__g.HST.st === 4), 'resting in the loft bed did not bring the morning');
    await g_(() => window.__g.enterDun(21, 1120, 672, -1)); await wait(800);
    check(await g_(() => window.__g.HST.st === 5 && !window.__g.DLG.active), 'the morning talk started on its own instead of waiting for Lum to speak to Alma');
    const ax = await g_(() => window.__g.ALMA.x); await wait(600);
    check((await g_(() => window.__g.ALMA.x)) === ax && (await g_(() => window.__g.ALMA.sit)), 'Alma should sit in the armchair by the fire in the morning');
    await g_(() => { const g = window.__g; g.lum.x = g.ALMA.x + 10; g.lum.y = g.ALMA.y + 45; }); await wait(400);
    await g_(() => window.__g.NEAR.onInteract()); await wait(400);
    await talkAll(30);
    check(await g_(() => window.__g.HST.st === 6), 'the morning hug and talk did not finish');
    // with Venomvine in her satchel, Alma teaches Poison Powder; then it can be mixed at the hearth
    await g_(() => { const g = window.__g; g.MATS.venomvine = 2; if (!g.BAG.includes('venomvine')) g.BAG.push('venomvine'); g.lum.x = g.ALMA.x + 10; g.lum.y = g.ALMA.y + 45; }); await wait(500);
    await g_(() => window.__g.NEAR && window.__g.NEAR.onInteract()); await wait(400);
    { const l = await g_(() => window.__g.DLG.active && window.__g.DLG.lines[0]); check(l && l[0] === 'Alma' && /Venomvine/.test(l[1]), 'Alma did not offer to teach with Venomvine: ' + JSON.stringify(l)); }
    await talkAll(14);
    check(await g_(() => window.__g.C2.venom === 1 && window.__g.RECIPES.some(r => r.id === 'venom')), 'Alma did not teach Poison Powder');
    await g_(() => window.__g.leaveCottage()); await wait(1500);
    check(await gateDoor() === true && await g_(() => { const g = window.__g; return g.thornFree(g.HOMEX + g.HOME.gate.x, g.HOMEY + g.HOME.gate.y - 30) && g.thornFree(g.HOMEX + g.HOME.gate.x, g.HOMEY + 1660); }), 'the far gatehouse should be open after Lum sleeps, with the path through to the south edge');
    await p.screenshot({ path: path.join(SHOTS, `home-morning-${vp}.png`) });
    await g_(() => { const g = window.__g, P = g.HST; const n = g.THINTS().find(o => o.reach > 0 && o.onInteract && String(o.onInteract).includes('hsAmrTalk')); g.lum.x = n.x; g.lum.y = n.y + 30; }); await wait(600);
    await g_(() => window.__g.NEAR.onInteract()); await wait(400);
    { const l = await g_(() => window.__g.DLG.active && window.__g.DLG.lines.map(x => x[1]).join(' ')); check(l && /Alma and the little one safe/.test(l) && /coast east/.test(l), 'Amroth by the pond did not speak: ' + JSON.stringify(l)); }
    await talkAll(8);
    check(await g_(() => window.__g.HST.st === 7 && /Breezevale/.test(window.__g.GOAL.text)), 'the task to Breezevale Cove was not set');
  },
  async 'evergreen-grove'(p) {
    // through the far gatehouse into Evergreen Grove: walkable old path, trees and the lake are solid, bushes to pick, and back out north
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(() => { window.__g.startChapter2(); window.__g.c2Skip(); }); await wait(1500);
    await g_(() => { const g = window.__g; g.HST.st = 7; g.enterHome(); g.lum.x = g.HOMEX + g.HOME.gate.x; g.lum.y = g.HOMEY + 1660; }); await wait(800);
    await g_(() => window.__g.NEAR && window.__g.NEAR.onInteract && window.__g.NEAR.onInteract()); await wait(1500);
    await g_(() => { for (const f of window.__g.THFOES) if (f.grove) f.calm = 99; });   // keep the roamers still until their own checks
    check(await g_(() => window.__g.lum.x > window.__g.GROVEX && window.__g.groveFree(window.__g.lum.x, window.__g.lum.y)), 'the far gatehouse did not lead into Evergreen Grove');
    await p.screenshot({ path: path.join(SHOTS, `grove-entry-${vp}.png`) });
    check(await g_(() => { const g = window.__g, X = g.GROVEX, Y = g.GROVEY; return !g.groveFree(X + 300, Y + 1600) && !g.groveFree(X + 20, Y + 1500) && g.groveFree(X + 560, Y + 1300) && g.groveFree(X + 1000, Y + 900); }), 'the lake should be solid and the grass walkable');
    { const f = await g_(() => { const g = window.__g, f = g.GFORAGE.find(q => q.venom); g.lum.x = f.x; g.lum.y = f.y + 30; return f.id; }); await wait(600);
      await g_(() => window.__g.NEAR && window.__g.NEAR.onInteract && window.__g.NEAR.onInteract()); await wait(300);
      check(await g_(() => (window.__g.MATS.venomvine || 0) >= 2), 'picking a Venomvine bush gave nothing'); }
    await g_(() => { const g = window.__g; g.lum.x = g.GROVEX + 840; g.lum.y = g.GROVEY + 1500; }); await wait(1500);
    await p.screenshot({ path: path.join(SHOTS, `grove-lake-${vp}.png`) });
    // the grove's foes: Forest Foxes and Grove Wisps roam; their hits poison, and the poison stacks
    check(await g_(() => { const f = window.__g.THFOES.filter(g => g.grove); return f.some(g => g.kind === 'ffox') && f.some(g => g.kind === 'gwisp'); }), 'no Forest Foxes or Grove Wisps in the grove');
    for (const kind of ['ffox', 'gwisp', 'nymph']) {
      await p.evaluate(k => { const g = window.__g, f = g.THFOES.find(q => q.grove && q.kind === k && !q.dead); g.lum.x = f.x - 40; g.lum.y = f.y; f.calm = 0; }, kind);
      for (let i = 0; i < 40 && !(await g_(() => window.__g.BATTLE.on)); i++) await wait(150);
      check(await p.evaluate(k => window.__g.BATTLE.on && window.__g.BATTLE.foes[0].type === k, kind), 'no battle with a ' + kind);
      await wait(1200); await p.screenshot({ path: path.join(SHOTS, `grove-battle-${kind}-${vp}.png`) });
      const stack = await g_(() => { const g = window.__g, B = g.BATTLE, f = B.foes[0], h = B.heroes[0]; h.poison = 0; g.foeAbility(f, h, 2, { guard: false }); g.foeAbility(f, h, 2, { guard: false }); return h.poison; });
      if (kind !== 'nymph') check(stack === 4, kind + '\'s poison did not stack (got ' + stack + ')');
      if (kind === 'nymph') { await g_(() => { const B = window.__g.BATTLE, f = B.foes[0]; B.foeI = 0; f.tgt = B.heroes[0]; B.cmd = { guard: false, lock: 0, tried: false }; B.phase = 'foeLeap'; B.t = 0; B.leapD = .6; }); await wait(300); await p.screenshot({ path: path.join(SHOTS, `grove-nymph-spell-${vp}.png`) }); await wait(1500); }
      await g_(() => { const B = window.__g.BATTLE; B.phase = 'win'; B.t = 1; B.rewarded = 0; });
      for (let i = 0; i < 40 && (await g_(() => window.__g.BATTLE.on)); i++) { await p.keyboard.press('Space'); await wait(300); }
      for (let i = 0; i < 4 && await g_(() => window.__g.DLG.active); i++) { await p.keyboard.press('Enter'); await wait(300); }
      await wait(600);
      await g_(() => { for (const f of window.__g.THFOES) if (f.grove) f.calm = 99; });
    }
    await g_(() => { const g = window.__g; g.lum.x = g.GROVEX + 780; g.lum.y = g.GROVEY + 150; }); await wait(600);
    await g_(() => window.__g.NEAR && window.__g.NEAR.onInteract && window.__g.NEAR.onInteract()); await wait(800);
    check(await g_(() => window.__g.lum.x < window.__g.GROVEX - 300), 'the north entrance did not lead back to Amroth\'s home');
  },
  async 'ch2-home-shortcut'(p) {
    // chapter select: the playtest card under Chapter 2 starts on the Coastal Breezeway, by the way on to Breezevale Cove
    const g_ = f => p.evaluate(f);
    check(await g_(() => !window.__g.CHAPTERS.some(c => c.id === 'ch2home' || c.id === 'ch2isle')), 'the Chapter 2 playtest cards should be gone from chapter select');
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.WB10.st = 2; g.chPlaytestBreezeway(); }); await wait(2500);
    check(await g_(() => { const g = window.__g; return g.SCENE === 'thorn' && g.inBW() && !g.PARTY_ORDER.includes('amroth') && g.HST.st === 7 && g.NEAR && g.NEAR.door; }), 'the Chapter 2 playtest card did not start on the Coastal Breezeway by the door to Breezevale Cove');
  },
  async 'worldbind-passage'(p) {
    // the gatehouse door leads to the first room of the Worldbind Passage: arrive at the top of the stairs, walk down, and the door back works
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(() => { window.__g.startChapter2(); window.__g.c2Skip(); }); await wait(1500);
    await g_(() => { const g = window.__g, P = g.CPATH; g.lum.x = P.xt; g.lum.y = P.ytop + 80; }); await wait(700);
    await g_(() => window.__g.NEAR.onInteract()); await wait(2200);
    check(await g_(() => window.__g.SCENE === 'dun' && window.__g.DUNX.room === 11), 'the gatehouse door did not open the Worldbind Passage');
    check(await g_(() => window.__g.BAG.includes('baby') && /mountain to Amroth/.test(window.__g.GOAL ? window.__g.GOAL.text : '')), 'the baby is not in the satchel or the task is wrong after the Chapter 2 opening');
    await wait(800); check(await g_(() => !window.__g.DLG.active), 'Amroth should wait until Lum is a third of the way into room 1');
    await p.keyboard.down('ArrowDown'); await p.keyboard.down('ArrowRight'); for (let i = 0; i < 30 && !(await g_(() => window.__g.DLG.active)); i++) await wait(200); await p.keyboard.up('ArrowDown'); await p.keyboard.up('ArrowRight'); await wait(300);
    { const l = await g_(() => window.__g.DLG.active && window.__g.DLG.lines[0]); check(l && l[0] === 'Amroth' && /my home, little one/.test(l[1]), 'Amroth did not speak a third of the way into the passage: ' + JSON.stringify(l)); }
    await p.screenshot({ path: path.join(SHOTS, `worldbind-amroth-speaks-${vp}.png`) });
    for (let i = 0; i < 6 && await g_(() => window.__g.DLG.active); i++) { await p.keyboard.press('Enter'); await wait(400); }
    await p.screenshot({ path: path.join(SHOTS, `worldbind-top-${vp}.png`) });
    await p.keyboard.down('ArrowDown'); await p.keyboard.down('ArrowRight'); await wait(2500); await p.keyboard.up('ArrowDown'); await p.keyboard.up('ArrowRight'); await wait(800);
    const y = await g_(() => window.__g.lum.y); check(y > 330, 'Lum could not walk down the stairs: y=' + y);
    await p.screenshot({ path: path.join(SHOTS, `worldbind-stairs-${vp}.png`) });
    // the tunnel at the foot of the stairs leads to room 2
    await g_(() => { const g = window.__g; g.lum.x = 1120; g.lum.y = 575; }); await wait(600);
    await g_(() => window.__g.NEAR.onInteract()); await wait(2200);
    check(await g_(() => window.__g.SCENE === 'dun' && window.__g.DUNX.room === 12), 'the tunnel did not lead to the second passage room');
    check(await g_(() => Math.hypot(window.__g.AMR.x - window.__g.lum.x, window.__g.AMR.y - window.__g.lum.y) < 6), 'Amroth did not arrive on Lum\'s spot in the new room');
    // first visit: the first torch is out; Amroth notices, walks over and relights it
    check(await g_(() => !window.__g.C2.torchLit), 'the first torch in room 2 should start out unlit');
    await wait(1400); { const l = await g_(() => window.__g.DLG.active && window.__g.DLG.lines.map(x => x[1]).join(' ')); check(l && /torch/.test(l) && /my job/.test(l), 'Amroth did not notice the unlit torch: ' + JSON.stringify(l)); }
    await p.screenshot({ path: path.join(SHOTS, `worldbind-torch-out-${vp}.png`) });
    for (let i = 0; i < 4 && await g_(() => window.__g.DLG.active); i++) { await p.keyboard.press('Enter'); await wait(400); }
    await wait(4000); check(await g_(() => window.__g.C2.torchLit), 'Amroth did not relight the torch');
    await p.screenshot({ path: path.join(SHOTS, `worldbind-torch-lit-${vp}.png`) });
    for (let i = 0; i < 4 && await g_(() => window.__g.DLG.active); i++) { await p.keyboard.press('Enter'); await wait(400); }
    await wait(500); check(await g_(() => !window.__g.WEVENT.on), 'the torch scene did not hand control back');
    await g_(() => { const g = window.__g; g.lum.x = 238; g.lum.y = 520; }); await wait(300);
    await p.keyboard.down('ArrowRight'); await wait(1500); await p.keyboard.up('ArrowRight'); await wait(400);
    { const d = await g_(() => [Math.round(window.__g.lum.x - window.__g.AMR.x), Math.round(Math.hypot(window.__g.AMR.x - window.__g.lum.x, window.__g.AMR.y - window.__g.lum.y))]); check(d[0] > 20 && d[1] < 110, 'Amroth is not following behind Lum: ' + JSON.stringify(d)); }
    await p.screenshot({ path: path.join(SHOTS, `worldbind-room2-${vp}.png`) });
    await g_(() => { const g = window.__g; g.lum.x = 1220; g.lum.y = 540; }); await wait(600);
    await g_(() => window.__g.NEAR.onInteract()); await wait(2200);
    check(await g_(() => window.__g.SCENE === 'dun' && window.__g.DUNX.room === 13 && window.__g.lum.y < 300), 'room 2 did not lead to the top of room 3');
    await wait(1000); check(await g_(() => !window.__g.DLG.active), 'Amroth should wait until Lum is a third of the way into room 3');
    await p.keyboard.down('ArrowDown'); for (let i = 0; i < 30 && !(await g_(() => window.__g.DLG.active)); i++) await wait(200); await p.keyboard.up('ArrowDown'); await wait(300);
    { const l = await g_(() => window.__g.DLG.active && window.__g.DLG.lines[0]); check(l && l[0] === 'Amroth' && /small bats/.test(l[1]), 'Amroth did not mention the bats a third of the way into room 3: ' + JSON.stringify(l)); }
    await p.screenshot({ path: path.join(SHOTS, `worldbind-room3-bats-${vp}.png`) });
    for (let i = 0; i < 3 && await g_(() => window.__g.DLG.active); i++) { await p.keyboard.press('Enter'); await wait(400); }
    await wait(300);
    await p.keyboard.down('ArrowDown'); await wait(2500); await p.keyboard.up('ArrowDown'); await wait(400);
    check(await g_(() => window.__g.lum.y > 380), 'Lum could not walk down room 3\'s stairs');
    await p.screenshot({ path: path.join(SHOTS, `worldbind-room3-${vp}.png`) });
    await g_(() => { const g = window.__g; g.lum.x = 1110; g.lum.y = 610; }); await wait(600);
    check(await g_(() => { const n = window.__g.NEAR; return !!(n && n.door); }), 'no door emote at room 3\'s right-hand opening');
    await p.screenshot({ path: path.join(SHOTS, `worldbind-room3-exit-${vp}.png`) });
    await g_(() => window.__g.NEAR.onInteract()); await wait(2200);
    check(await g_(() => window.__g.SCENE === 'dun' && window.__g.DUNX.room === 14), 'room 3 did not lead to room 4');
    // halfway across room 4 the torches go out; Amroth relights the left one and two demons are flanking Lum
    await p.keyboard.down('ArrowRight'); await wait(4000); await p.keyboard.up('ArrowRight');
    check(await g_(() => window.__g.BO.st >= 1 && window.__g.lum.x < 800), 'the torches did not go out halfway across room 4');
    await wait(1600); { const l = await g_(() => window.__g.DLG.active && window.__g.DLG.lines.map(x => x[1]).join(' ')); check(l && /Stand still/.test(l) && /back of my hand/.test(l), 'Amroth did not speak in the dark: ' + JSON.stringify(l)); }
    await p.screenshot({ path: path.join(SHOTS, `worldbind-room4-dark-${vp}.png`) });
    for (let i = 0; i < 3 && await g_(() => window.__g.DLG.active); i++) { await p.keyboard.press('Enter'); await wait(400); }
    await wait(1600); { const l = await g_(() => window.__g.DLG.active && window.__g.DLG.lines); check(l && l[0][0] === 'Lum' && /hear something/.test(l.map(x => x[1]).join(' ')), 'Lum did not ask what she hears: ' + JSON.stringify(l)); }
    await p.screenshot({ path: path.join(SHOTS, `worldbind-room4-hear-${vp}.png`) });
    await p.keyboard.press('Enter');
    for (let i = 0; i < 70 && !(await g_(() => window.__g.BO.ow.length === 2 && window.__g.BO.lt >= 1)); i++) await wait(200);
    check(await g_(() => window.__g.BO.L && window.__g.BO.ow.length === 2), 'the left torch was not relit with the demons revealed');
    check(await g_(() => window.__g.roars() >= 2), 'the demons did not roar when they appeared');
    await p.screenshot({ path: path.join(SHOTS, `worldbind-room4-demons-${vp}.png`) });
    // a battle starts: Lum and Amroth against two demons that hurl fire
    for (let i = 0; i < 30 && !(await g_(() => window.__g.BATTLE.on)); i++) await wait(200);
    { const b = await g_(() => { const B = window.__g.BATTLE; return B.on && { foes: B.foes.map(f => f.type).join(','), heroes: B.heroes.map(h => h.id).join(',') }; });
      check(b && b.foes === 'demon,demon' && b.heroes === 'lum,amroth', 'the demon battle did not start: ' + JSON.stringify(b)); }
    for (let i = 0; i < 60 && (await g_(() => window.__g.BATTLE.phase)) !== 'foeLeap'; i++) await wait(100);
    await wait(150); await p.screenshot({ path: path.join(SHOTS, `worldbind-demon-fire-${vp}.png`) });
    await wait(1500); await p.screenshot({ path: path.join(SHOTS, `worldbind-demon-battle-${vp}.png`) });
    await g_(() => { const B = window.__g.BATTLE; B.phase = 'win'; B.t = 1; B.rewarded = 0; });
    for (let i = 0; i < 40 && (await g_(() => window.__g.BATTLE.on)); i++) { await p.keyboard.press('Space'); await wait(300); }
    // Amroth's warning, then two more demons close in from either side and a second battle starts
    for (let i = 0; i < 20 && !(await g_(() => window.__g.DLG.active)); i++) await wait(150);
    { const l = await g_(() => window.__g.DLG.active && window.__g.DLG.lines[0]); check(l && l[0] === 'Amroth' && /should not be here/.test(l[1]), 'Amroth did not warn after the first fight: ' + JSON.stringify(l)); }
    await p.keyboard.press('Enter'); await wait(1200);
    await p.screenshot({ path: path.join(SHOTS, `worldbind-demons-close-in-${vp}.png`) });
    for (let i = 0; i < 40 && !(await g_(() => window.__g.BATTLE.on)); i++) await wait(200);
    check(await g_(() => window.__g.BATTLE.on && window.__g.BATTLE.foes.length === 2 && window.__g.BATTLE.foes.every(f => f.type === 'demon')), 'the second demon battle did not start');
    await wait(1500); await g_(() => { const B = window.__g.BATTLE; B.phase = 'win'; B.t = 1; B.rewarded = 0; });
    for (let i = 0; i < 40 && (await g_(() => window.__g.BATTLE.on)); i++) { await p.keyboard.press('Space'); await wait(300); }
    for (let i = 0; i < 20 && !(await g_(() => window.__g.DLG.active)); i++) await wait(150);
    { const l = await g_(() => window.__g.DLG.active && window.__g.DLG.lines[0]); check(l && l[0] === 'Amroth' && /move quickly/.test(l[1]), 'Amroth did not urge them on after the second fight: ' + JSON.stringify(l)); }
    await p.keyboard.press('Enter'); await wait(1500);
    check(await g_(() => { const c = window.__g.BO.chaser; return !window.__g.WEVENT.on && c && c.x < window.__g.lum.x; }), 'no demon came from the left after the second fight');
    check(await g_(() => window.__g.BO.L === 1 && window.__g.BO.R === 0), 'room 4: only the left torch should be lit');
    await p.screenshot({ path: path.join(SHOTS, `worldbind-demon-chase-${vp}.png`) });
    { let ok = true; for (let i = 0; i < 12; i++) { ok = ok && await g_(() => { const c = window.__g.BO.chaser; return !c || window.__g.dunFree(c.x, c.y); }); await wait(150); } check(ok, 'a room 4 demon walked off the floor'); }
    // the way back to room 3 is closed
    await g_(() => { const g = window.__g; g.BO.chaser.calm = 99; g.lum.x = 170; g.lum.y = 530; }); await wait(500);
    await g_(() => window.__g.NEAR.onInteract()); await wait(400);
    { const l = await g_(() => window.__g.DLG.active && window.__g.DUNX.room === 14 && window.__g.DLG.lines[0]); check(l && /need to leave this place/.test(l[1]), 'the way back to room 3 was not closed: ' + JSON.stringify(l)); }
    for (let i = 0; i < 3 && await g_(() => window.__g.DLG.active); i++) { await p.keyboard.press('Enter'); await wait(300); }
    // beating the left demon brings another
    await g_(() => { const g = window.__g; g.lum.x = 700; g.lum.y = 575; g.BO.chaser.calm = 0; g.BO.chaser.x = 640; g.BO.chaser.y = 575; }); await wait(800);
    check(await g_(() => window.__g.BATTLE.on || window.__g.BATTLE.pending), 'touching the demon did not start a fight');
    for (let i = 0; i < 30 && !(await g_(() => window.__g.BATTLE.on)); i++) await wait(150);
    await wait(1200); await g_(() => { const B = window.__g.BATTLE; B.phase = 'win'; B.t = 1; B.rewarded = 0; });
    for (let i = 0; i < 40 && (await g_(() => window.__g.BATTLE.on)); i++) { await p.keyboard.press('Space'); await wait(300); }
    for (let i = 0; i < 20 && !(await g_(() => window.__g.DLG.active)); i++) await wait(150);
    { const l = await g_(() => window.__g.DLG.active && window.__g.DLG.lines[0]); check(l && (/too many/.test(l[1]) || /move quickly/.test(l[1])), 'no line after beating a left-side demon: ' + JSON.stringify(l)); }
    await p.keyboard.press('Enter');
    await wait(2000); check(await g_(() => !!window.__g.BO.chaser && window.__g.BO.chaser.x < 400), 'a new demon did not come from the left');
    await g_(() => { window.__g.BO.chaser.calm = 99; });
    check(await g_(() => !window.__g.WEVENT.on), 'room 4 did not hand control back');
    await p.screenshot({ path: path.join(SHOTS, `worldbind-room4-${vp}.png`) });
    await g_(() => { const g = window.__g; g.lum.x = 1220; g.lum.y = 540; }); await wait(600);
    await g_(() => window.__g.NEAR.onInteract()); await wait(2200);
    check(await g_(() => window.__g.SCENE === 'dun' && window.__g.DUNX.room === 15 && window.__g.lum.y < 300), 'room 4 did not lead to the top of room 5');
    // room 5 shakes and sheds dust and pebbles; a third of the way down Amroth warns them, and demons start coming from the top of the stairs
    await wait(1200); check(await g_(() => window.__g.WB5.fall.length > 0), 'nothing is falling from room 5\'s ceiling');
    await p.keyboard.down('ArrowDown'); await p.keyboard.down('ArrowRight');
    for (let i = 0; i < 30 && !(await g_(() => window.__g.DLG.active)); i++) await wait(150);
    await p.keyboard.up('ArrowDown'); await p.keyboard.up('ArrowRight');
    { const l = await g_(() => window.__g.DLG.active && window.__g.DLG.lines[0]); check(l && l[0] === 'Amroth' && /cannot face them all/.test(l[1]), 'Amroth did not warn a third of the way into room 5: ' + JSON.stringify(l)); }
    await p.screenshot({ path: path.join(SHOTS, `worldbind-room5-${vp}.png`) });
    await p.keyboard.press('Enter'); await wait(400);
    await p.keyboard.down('ArrowDown'); await p.keyboard.down('ArrowRight'); await wait(1500); await p.keyboard.up('ArrowDown'); await p.keyboard.up('ArrowRight');
    check(await g_(() => window.__g.lum.y > 400 && !!window.__g.WB5.chaser), 'Lum could not get down room 5\'s stairs, or no demon followed');
    await p.screenshot({ path: path.join(SHOTS, `worldbind-room5-chase-${vp}.png`) });
    { let ok = true; for (let i = 0; i < 12; i++) { ok = ok && await g_(() => { const c = window.__g.WB5.chaser; return !c || window.__g.dunFree(c.x, c.y); }); await wait(150); } check(ok, 'a room 5 demon walked off the floor'); }
    // touching the lion torch lights it, and a big brown demon comes from the right
    await g_(() => { const g = window.__g; g.WB5.chaser.calm = 99; g.lum.x = 818; g.lum.y = 610; }); await wait(500);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1600);
    check(await g_(() => window.__g.WBT.lion === 1 && !!window.__g.WB5.brown), 'touching the lion torch did not light it and bring the brown demon');
    for (let i = 0; i < 40 && !(await g_(() => window.__g.WB5.brown.roared)); i++) await wait(150);
    check(await g_(() => window.__g.WB5.brown.roared === 1), 'the brown demon did not roar when it came into view');
    await wait(1200); await p.screenshot({ path: path.join(SHOTS, `worldbind-room5-brown-${vp}.png`) });
    const pots = await g_(() => window.__g.BAG.filter(x => x === 'potion').length);
    await g_(() => { const g = window.__g; g.WB5.brown.x = g.lum.x + 60; g.WB5.brown.y = g.lum.y; }); 
    for (let i = 0; i < 30 && !(await g_(() => window.__g.BATTLE.on)); i++) await wait(150);
    check(await g_(() => window.__g.BATTLE.on && window.__g.BATTLE.foes.length === 1 && window.__g.BATTLE.foes[0].type === 'bdemon'), 'the brown demon battle did not start');
    for (let i = 0; i < 80 && (await g_(() => window.__g.BATTLE.phase)) !== 'foeLeap'; i++) await wait(100);
    await wait(150); await p.screenshot({ path: path.join(SHOTS, `worldbind-brown-fire-${vp}.png`) });
    await wait(1200); await g_(() => { const B = window.__g.BATTLE; B.phase = 'win'; B.t = 1; B.rewarded = 0; });
    for (let i = 0; i < 40 && (await g_(() => window.__g.BATTLE.on)); i++) { await p.keyboard.press('Space'); await wait(300); }
    check(await g_(() => window.__g.BAG.filter(x => x === 'potion').length) === pots + 2, 'the brown demon did not drop two healing potions');
    for (let i = 0; i < 20 && !(await g_(() => window.__g.DLG.active)); i++) await wait(150);
    { const l = await g_(() => window.__g.DLG.active && window.__g.DLG.lines[0]); check(l && l[0] === 'Amroth' && /Keep running/.test(l[1]), 'Amroth did not say to keep running: ' + JSON.stringify(l)); }
    await p.keyboard.press('Enter'); await wait(300);
    await g_(() => { const g = window.__g; if (g.WB5.chaser) g.WB5.chaser.calm = 99; g.lum.x = 1180; g.lum.y = 545; }); await wait(600);
    await g_(() => window.__g.NEAR.onInteract()); await wait(2200);
    check(await g_(() => window.__g.SCENE === 'dun' && window.__g.DUNX.room === 16), 'room 5 did not lead to room 6');
    await p.screenshot({ path: path.join(SHOTS, `worldbind-room6-${vp}.png`) });
    // halfway across room 6 the baby cries and Amroth wonders aloud; demons then keep coming from the left tunnel
    check(await g_(() => !window.__g.WB5.chaser), 'no demon should come into room 6 before the halfway point');
    await p.keyboard.down('ArrowRight'); for (let i = 0; i < 40 && !(await g_(() => window.__g.DLG.active)); i++) await wait(150); await p.keyboard.up('ArrowRight');
    { const l = await g_(() => window.__g.DLG.active && window.__g.DLG.lines[0]); check(l && l[0] === 'Amroth' && /coming after this baby/.test(l[1]), 'Amroth did not speak halfway across room 6: ' + JSON.stringify(l)); }
    await p.keyboard.press('Enter'); await wait(1500);
    check(await g_(() => { const c = window.__g.WB5.chaser; return c && c.x < 400 && window.__g.dunFree(c.x, c.y); }), 'no demon came from room 6\'s left tunnel');
    await p.screenshot({ path: path.join(SHOTS, `worldbind-room6-chase-${vp}.png`) });
    await g_(() => { const g = window.__g, c = g.WB5.chaser; c.x = g.lum.x - 40; c.y = g.lum.y; });
    for (let i = 0; i < 30 && !(await g_(() => window.__g.BATTLE.on)); i++) await wait(150);
    await wait(1200); await g_(() => { const B = window.__g.BATTLE; B.phase = 'win'; B.t = 1; B.rewarded = 0; });
    for (let i = 0; i < 40 && (await g_(() => window.__g.BATTLE.on)); i++) { await p.keyboard.press('Space'); await wait(300); }
    for (let i = 0; i < 20 && !(await g_(() => window.__g.DLG.active)); i++) await wait(150);
    { const l = await g_(() => window.__g.DLG.active && window.__g.DLG.lines[0]); check(l && (/too many/.test(l[1]) || /move quickly/.test(l[1])), 'no running line after a room 6 demon: ' + JSON.stringify(l)); }
    await p.keyboard.press('Enter'); await wait(300);
    await g_(() => { const g = window.__g; if (g.WB5.chaser) g.WB5.chaser.calm = 99; g.lum.x = 1220; g.lum.y = 540; }); await wait(600);
    await g_(() => window.__g.NEAR.onInteract()); await wait(2200);
    check(await g_(() => window.__g.SCENE === 'dun' && window.__g.DUNX.room === 17 && window.__g.lum.y < 300), 'room 6 did not lead to the top of room 7');
    await wait(1200); check(await g_(() => window.__g.WB5.fall.length > 0), 'room 7 is not shaking');
    // a third of the way in: Lum fears a collapse, Amroth says the exit is near; demons then come from the top of the stairs
    await p.keyboard.down('ArrowRight'); await wait(700); await p.keyboard.up('ArrowRight');
    await p.keyboard.down('ArrowDown'); await p.keyboard.down('ArrowRight'); for (let i = 0; i < 30 && !(await g_(() => window.__g.DLG.active)); i++) await wait(150); await p.keyboard.up('ArrowDown'); await p.keyboard.up('ArrowRight');
    { const l = await g_(() => window.__g.DLG.active && window.__g.DLG.lines.map(x => x[0] + ':' + x[1]).join(' | ')); check(l && /Lum:This place is going to collapse/.test(l) && /Amroth:We’re not far from the exit/.test(l), 'room 7\'s lines did not play a third of the way in: ' + JSON.stringify(l)); }
    for (let i = 0; i < 3 && await g_(() => window.__g.DLG.active); i++) { await p.keyboard.press('Enter'); await wait(350); }
    await p.keyboard.down('ArrowDown'); await p.keyboard.down('ArrowRight'); await wait(1600); await p.keyboard.up('ArrowDown'); await p.keyboard.up('ArrowRight'); await wait(400);
    check(await g_(() => window.__g.lum.y > 400), 'Lum could not walk down room 7\'s stairs');
    check(await g_(() => { const c = window.__g.WB5.chaser; return c && window.__g.dunFree(c.x, c.y) && c.x < 700; }), 'no demon came from room 7\'s top entrance');
    // the raven torch: it flares, and a brown demon comes from the right; it drops two potions
    if (await g_(() => window.__g.BATTLE.on || window.__g.BATTLE.pending)) { for (let i = 0; i < 30 && !(await g_(() => window.__g.BATTLE.on)); i++) await wait(150); await wait(1000); await g_(() => { const B = window.__g.BATTLE; B.phase = 'win'; B.t = 1; B.rewarded = 0; });
      for (let i = 0; i < 40 && (await g_(() => window.__g.BATTLE.on)); i++) { await p.keyboard.press('Space'); await wait(300); } for (let i = 0; i < 4 && await g_(() => window.__g.DLG.active); i++) { await p.keyboard.press('Enter'); await wait(300); } }
    await wait(800);
    await g_(() => { const g = window.__g; if (g.WB5.chaser) g.WB5.chaser.calm = 99; g.lum.x = 825; g.lum.y = 610; }); await wait(500);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1600);
    check(await g_(() => window.__g.WBT.raven === 1 && !!window.__g.WB5.brown && window.__g.WB5.brown.x > 1000), 'the raven torch did not light and bring a brown demon from the right');
    { const pots = await g_(() => window.__g.BAG.filter(x => x === 'potion').length);
      await g_(() => { const g = window.__g; g.WB5.brown.x = g.lum.x + 60; g.WB5.brown.y = g.lum.y; });
      for (let i = 0; i < 30 && !(await g_(() => window.__g.BATTLE.on)); i++) await wait(150);
      await wait(1200); await g_(() => { const B = window.__g.BATTLE; B.phase = 'win'; B.t = 1; B.rewarded = 0; });
      for (let i = 0; i < 40 && (await g_(() => window.__g.BATTLE.on)); i++) { await p.keyboard.press('Space'); await wait(300); }
      check(await g_(() => window.__g.BAG.filter(x => x === 'potion').length) === pots + 2, 'room 7\'s brown demon did not drop two potions'); }
    for (let i = 0; i < 6 && await g_(() => window.__g.DLG.active || true); i++) { await p.keyboard.press('Enter'); await wait(300); }
    await g_(() => { const g = window.__g; if (g.WB5.chaser) g.WB5.chaser.calm = 99; g.lum.x = 800; g.lum.y = 640; }); await wait(300);
    await p.screenshot({ path: path.join(SHOTS, `worldbind-room7-${vp}.png`) });
    check(await g_(() => { const f = window.__g.dunFree; return [[322, 560], [322, 650], [240, 400], [460, 330], [790, 520]].every(([x, y]) => !f(x, y)); }), 'Lum can stand on room 7\'s pedestals');
    await wait(1000); for (let i = 0; i < 6 && await g_(() => window.__g.DLG.active); i++) { await p.keyboard.press("Enter"); await wait(350); }
    await g_(() => { const g = window.__g; if (g.WB5.chaser) g.WB5.chaser.calm = 99; });
    await g_(() => { const g = window.__g; g.lum.x = 1160; g.lum.y = 550; }); await wait(600);
    await g_(() => window.__g.NEAR.onInteract()); await wait(2200);
    check(await g_(() => window.__g.SCENE === 'dun' && window.__g.DUNX.room === 18), 'room 7 did not lead to room 8');
    // room 8: the left torch dies as Lum passes it; halfway the evil is felt; at the right torch the mini boss comes
    await p.keyboard.down('ArrowRight'); for (let i = 0; i < 30 && (await g_(() => window.__g.WB8.L)); i++) await wait(150);
    check(await g_(() => window.__g.WB8.L === 0 && window.__g.WB8.R === 1), 'room 8\'s left torch did not go out as Lum passed');
    for (let i = 0; i < 40 && !(await g_(() => window.__g.DLG.active)); i++) await wait(150); await p.keyboard.up('ArrowRight');
    { const l = await g_(() => window.__g.DLG.active && window.__g.DLG.lines.map(x => x[0] + ':' + x[1]).join(' | ')); check(l && /Amroth:I feel the presence of evil/.test(l) && !/Lum:Something wretched/.test(l), 'room 8\'s halfway lines did not play: ' + JSON.stringify(l)); }
    await p.screenshot({ path: path.join(SHOTS, `worldbind-room8-dim-${vp}.png`) });
    for (let i = 0; i < 3 && await g_(() => window.__g.DLG.active); i++) { await p.keyboard.press('Enter'); await wait(350); }
    await wait(1200); await g_(() => { const c = window.__g.WB5.chaser; if (c) c.calm = 99; });
    await g_(() => { const g = window.__g; g.lum.x = 1040; g.lum.y = 580; }); await p.keyboard.down('ArrowRight'); await wait(500); await p.keyboard.up('ArrowRight');
    check(await g_(() => window.__g.WB8.R === 0 && !!window.__g.WB8.boss), 'the right torch did not go out and bring the mini boss');
    await wait(1500); await p.screenshot({ path: path.join(SHOTS, `worldbind-room8-boss-${vp}.png`) });
    for (let i = 0; i < 60 && !(await g_(() => window.__g.BATTLE.on)); i++) await wait(150);
    check(await g_(() => window.__g.BATTLE.on && window.__g.BATTLE.foes[0].name === 'Demon Brute'), 'the mini boss battle did not start');
    await wait(1500); await p.screenshot({ path: path.join(SHOTS, `worldbind-room8-boss-battle-${vp}.png`) });
    // the Brute's attacks land on the whole party
    { const hp0 = await g_(() => ({ l: window.__g.HEROES.lum.hp, a: window.__g.HEROES.amroth.hp }));
      await g_(() => { const B = window.__g.BATTLE, f = B.foes[0]; B.foeI = 0; f.tgt = B.heroes[0]; f.mode = 'fire'; B.cmd = { guard: false, lock: 0, tried: false }; B.phase = 'foeLeap'; B.t = 0; B.leapD = .5; });
      await wait(250); await p.screenshot({ path: path.join(SHOTS, `worldbind-brute-attack-${vp}.png`) });
      for (let i = 0; i < 30 && (await g_(() => window.__g.BATTLE.phase)) === 'foeLeap'; i++) await wait(100);
      const hp1 = await g_(() => ({ l: window.__g.HEROES.lum.hp, a: window.__g.HEROES.amroth.hp }));
      check(hp1.l < hp0.l && hp1.a < hp0.a, 'the Brute\'s attack did not hit the whole party: ' + JSON.stringify([hp0, hp1]));
      await g_(() => { const H = window.__g.HEROES; H.lum.hp = H.lum.maxHp; H.amroth.hp = H.amroth.maxHp; for (const h of window.__g.BATTLE.heroes) h.ko = 0; }); }
    await g_(() => { const B = window.__g.BATTLE; B.phase = 'win'; B.t = 1; B.rewarded = 0; });
    for (let i = 0; i < 40 && (await g_(() => window.__g.BATTLE.on)); i++) { await p.keyboard.press('Space'); await wait(300); }
    check(await g_(() => window.__g.BAG.includes('demonstone') && window.__g.WB8.intense === 1), 'the mini boss did not drop the Demon Stone, or the collapse did not worsen');
    for (let i = 0; i < 20 && !(await g_(() => window.__g.DLG.active)); i++) await wait(150);
    { const l = await g_(() => window.__g.DLG.active && window.__g.DLG.lines[0]); check(l && l[0] === 'Amroth' && /still chasing from behind/.test(l[1]), 'Amroth did not warn after the mini boss: ' + JSON.stringify(l)); }
    for (let i = 0; i < 3 && await g_(() => window.__g.DLG.active); i++) { await p.keyboard.press('Enter'); await wait(350); }
    await g_(() => { const c = window.__g.WB5.chaser; if (c) c.calm = 99; });
    await g_(() => { const g = window.__g; g.lum.x = 1220; g.lum.y = 540; }); await wait(600);
    await g_(() => window.__g.NEAR.onInteract()); await wait(2200);
    check(await g_(() => window.__g.SCENE === 'dun' && window.__g.DUNX.room === 19 && window.__g.lum.y < 300), 'room 8 did not lead to the top of room 9');
    await p.keyboard.down('ArrowRight'); await wait(700); await p.keyboard.up('ArrowRight');
    // halfway down room 9: Amroth says the exit is near; then slow packs of three demons come from the top entrance
    await p.keyboard.down('ArrowDown'); await p.keyboard.down('ArrowRight'); for (let i = 0; i < 40 && !(await g_(() => window.__g.DLG.active)); i++) await wait(150); await p.keyboard.up('ArrowDown'); await p.keyboard.up('ArrowRight');
    { const l = await g_(() => window.__g.DLG.active && window.__g.DLG.lines[0]); check(l && l[0] === 'Amroth' && /exit is just ahead/.test(l[1]), 'Amroth did not speak halfway down room 9: ' + JSON.stringify(l)); }
    for (let i = 0; i < 3 && await g_(() => window.__g.DLG.active); i++) { await p.keyboard.press('Enter'); await wait(350); }
    await p.keyboard.down('ArrowDown'); await p.keyboard.down('ArrowRight'); await wait(1200); await p.keyboard.up('ArrowDown'); await p.keyboard.up('ArrowRight'); await wait(1600);
    check(await g_(() => window.__g.lum.y > 400), 'Lum could not walk down room 9\'s stairs');
    check(await g_(() => { const c = window.__g.WB5.chaser; return c && c.pack === 3 && window.__g.dunFree(c.x, c.y); }), 'room 9\'s demons did not come as a pack of three');
    await p.screenshot({ path: path.join(SHOTS, `worldbind-room9-${vp}.png`) });
    await g_(() => { const g = window.__g, c = g.WB5.chaser; c.x = g.lum.x - 40; c.y = g.lum.y; });
    for (let i = 0; i < 30 && !(await g_(() => window.__g.BATTLE.on)); i++) await wait(150);
    check(await g_(() => window.__g.BATTLE.on && window.__g.BATTLE.foes.length === 3), 'room 9\'s pack did not fight as three demons');
    await wait(1500); await p.screenshot({ path: path.join(SHOTS, `worldbind-room9-pack-battle-${vp}.png`) });
    await g_(() => { const B = window.__g.BATTLE; B.phase = 'win'; B.t = 1; B.rewarded = 0; });
    for (let i = 0; i < 40 && (await g_(() => window.__g.BATTLE.on)); i++) { await p.keyboard.press('Space'); await wait(300); }
    await wait(1000); for (let i = 0; i < 4 && await g_(() => window.__g.DLG.active); i++) { await p.keyboard.press('Enter'); await wait(350); }
    // the serpent torch: a brown demon from the right, worth two potions
    await wait(1500); check(await g_(() => !!window.__g.WB5.chaser && window.__g.WB5.chaser.pack === 3), 'a new pack of three did not come');
    await g_(() => { const g = window.__g; g.WB5.chaser.calm = 99; g.lum.x = 840; g.lum.y = 620; }); await wait(500);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1600);
    check(await g_(() => window.__g.WBT.serpent === 1 && !!window.__g.WB5.brown && window.__g.WB5.brown.x > 1000), 'the serpent torch did not light and bring a brown demon from the right');
    { const pots = await g_(() => window.__g.BAG.filter(x => x === 'potion').length);
      await g_(() => { const g = window.__g; g.WB5.brown.x = g.lum.x + 60; g.WB5.brown.y = g.lum.y; });
      for (let i = 0; i < 30 && !(await g_(() => window.__g.BATTLE.on)); i++) await wait(150);
      await wait(1200); await g_(() => { const B = window.__g.BATTLE; B.phase = 'win'; B.t = 1; B.rewarded = 0; });
      for (let i = 0; i < 40 && (await g_(() => window.__g.BATTLE.on)); i++) { await p.keyboard.press('Space'); await wait(300); }
      check(await g_(() => window.__g.BAG.filter(x => x === 'potion').length) === pots + 2, 'room 9\'s brown demon did not drop two potions'); }
    await wait(1000); for (let i = 0; i < 6 && await g_(() => window.__g.DLG.active); i++) { await p.keyboard.press('Enter'); await wait(350); }
    await g_(() => { const c = window.__g.WB5.chaser; if (c) c.calm = 99; });
    await g_(() => { const g = window.__g; g.lum.x = 1160; g.lum.y = 550; }); await wait(600);
    await g_(() => window.__g.NEAR.onInteract()); await wait(2200);
    check(await g_(() => window.__g.SCENE === 'dun' && window.__g.DUNX.room === 20 && window.__g.lum.y < 450), 'room 9 did not lead into room 10\'s lit stairwell');
    await p.screenshot({ path: path.join(SHOTS, `worldbind-room10-start-${vp}.png`) });
    // at the bottom of the stairs the archway caves in behind them
    await p.keyboard.down('ArrowDown'); for (let i = 0; i < 30 && !(await g_(() => window.__g.WB10.st)); i++) await wait(150); await p.keyboard.up('ArrowDown');
    check(await g_(() => window.__g.WB10.st === 1 && window.__g.WEVENT.on), 'the archway did not cave in at the bottom of room 10\'s stairs');
    await wait(700); await p.screenshot({ path: path.join(SHOTS, `worldbind-room10-collapse-${vp}.png`) });
    // after the cave-in: Amroth and Lum speak; all three torches were lit, so the serpents glow and a chest appears
    for (let i = 0; i < 30 && !(await g_(() => window.__g.DLG.active)); i++) await wait(150);
    { const l = await g_(() => window.__g.DLG.active && window.__g.DLG.lines.map(x => x[0] + ':' + x[1]).join(' | ')); check(l && /Amroth:We made it/.test(l) && /Lum:And I think the passage is blocked/.test(l) && /Amroth:My home is just outside\. Alma is waiting/.test(l), 'room 10\'s lines after the cave-in: ' + JSON.stringify(l)); }
    for (let i = 0; i < 4 && await g_(() => window.__g.DLG.active); i++) { await p.keyboard.press('Enter'); await wait(350); }
    for (let i = 0; i < 30 && !(await g_(() => window.__g.DLG.active)); i++) await wait(150);
    check(await g_(() => window.__g.WB10.glow > 0 && !!window.__g.WB10.chest && window.__g.WB10.chest.x < 700), 'the serpents did not glow and the chest did not appear in the back-left corner');
    check(/ancients would be impressed/.test(await g_(() => window.__g.DLG.active && window.__g.DLG.lines.map(x => x[1]).join(' '))), 'Amroth should praise solving the torch mystery when the chest appears');
    await wait(500); await p.screenshot({ path: path.join(SHOTS, `worldbind-room10-amroth-${vp}.png`) });
    for (let i = 0; i < 4 && await g_(() => window.__g.DLG.active); i++) { await p.keyboard.press('Enter'); await wait(350); }
    for (let i = 0; i < 30 && await g_(() => window.__g.WEVENT.on); i++) await wait(150);
    await wait(1200); await p.screenshot({ path: path.join(SHOTS, `worldbind-room10-chest-${vp}.png`) });
    await g_(() => { const g = window.__g; g.lum.x = g.WB10.chest.x + 40; g.lum.y = g.WB10.chest.y + 40; }); await wait(500);
    await g_(() => window.__g.NEAR.onInteract()); await wait(600);
    check(await g_(() => window.__g.BAG.includes('serpentarmor') && !window.__g.WB10.chest), 'the chest did not give the Serpent Tunic and disappear');
    await g_(() => { const g = window.__g; g.lum.x = 857; g.lum.y = 625; }); await wait(300);
    check(await g_(() => window.__g.WB5.fall.length === 0), 'room 10 is still shaking after the cave-in');
    check(await g_(() => window.__g.WB10.st >= 2 && !window.__g.dunFree(857, 500) && !window.__g.DUNINTS().some(d => d.door && d.y < 450)), 'the way back up is not blocked after the cave-in');
    await p.screenshot({ path: path.join(SHOTS, `worldbind-room10-blocked-${vp}.png`) });
    await p.keyboard.down('ArrowDown'); await wait(1500); await p.keyboard.up('ArrowDown'); await wait(500);
    check(await g_(() => window.__g.lum.y > 640 && !!(window.__g.NEAR && window.__g.NEAR.door)), 'Lum could not walk through the arch to the way on in the foreground');
    await p.screenshot({ path: path.join(SHOTS, `worldbind-room10-${vp}.png`) });
    // out into the open: Amroth's home. The path winds down to the cottage and the pond
    await g_(() => window.__g.NEAR.onInteract()); await wait(2400);
    check(await g_(() => window.__g.SCENE === 'thorn' && window.__g.lum.x > window.__g.HOMEX), 'room 10 did not lead out to Amroth\'s home');
    await p.screenshot({ path: path.join(SHOTS, `amroth-home-arrive-${vp}.png`) });
    const ok = await g_(() => { const g = window.__g, X = g.HOMEX, Y = g.HOMEY; return [[523, 620], [470, 800], [560, 1150], [1080, 1195], [1385, 980], [1250, 1140]].map(([x, y]) => g.thornFree(x + X, y + Y)); });
    check(ok.every(Boolean), 'the path to Amroth\'s cottage is not walkable: ' + JSON.stringify(ok));
    check(await g_(() => !window.__g.thornFree(window.__g.HOMEX + 1520, window.__g.HOMEY + 1290)), 'Lum can walk on the pond');
    await g_(() => { const g = window.__g; g.lum.x = g.HOMEX + 1300; g.lum.y = g.HOMEY + 1080; }); await wait(1500);
    await p.screenshot({ path: path.join(SHOTS, `amroth-home-cottage-${vp}.png`) });
    // inside the cottage: the front door leads into the main room, the spiral stair up to the loft, and back out
    await g_(() => { window.__g.HST.st = 7; window.__g.HST.amrOut = 1; });   // the night's story has its own test; tour the rooms freely here
    await g_(() => { const g = window.__g, X = g.HOMEX, Y = g.HOMEY; g.lum.x = X + 1365; g.lum.y = Y + 965; }); await wait(500);
    check(await g_(() => !!(window.__g.NEAR && window.__g.NEAR.door)), 'no door emote at the cottage door');
    await g_(() => window.__g.NEAR.onInteract()); await wait(1200);
    check(await g_(() => window.__g.SCENE === 'dun' && window.__g.DUNX.room === 21 && window.__g.dunFree(window.__g.lum.x, window.__g.lum.y)), 'the cottage door did not lead inside');
    await p.screenshot({ path: path.join(SHOTS, `amroth-cottage-inside-${vp}.png`) });
    check(await g_(() => [[650, 636], [566, 618], [1000, 720], [1140, 700]].every(([x, y]) => window.__g.dunFree(x, y)) && ![[350, 720], [230, 680], [440, 700], [440, 604], [320, 604], [1000, 650]].some(([x, y]) => window.__g.dunFree(x, y))), 'the cottage floor or its furniture is wrong (behind the table is open; the table is solid)');
    await g_(() => { const g = window.__g; g.lum.x = 1150; g.lum.y = 700; }); await wait(500);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1200);
    check(await g_(() => window.__g.DUNX.room === 22 && window.__g.dunFree(window.__g.lum.x, window.__g.lum.y)), 'the stairs did not lead up to the loft');
    await p.keyboard.down('ArrowLeft'); await wait(1500); await p.keyboard.up('ArrowLeft'); await wait(400);
    await p.screenshot({ path: path.join(SHOTS, `amroth-cottage-loft-${vp}.png`) });
    await g_(() => { const g = window.__g; g.lum.x = 1150; g.lum.y = 740; }); await wait(500);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1200);
    check(await g_(() => window.__g.DUNX.room === 21), 'the loft stairs did not lead back down');
    // no way into the basement yet; once the story opens it, the bookshelf left of the fireplace leads down
    check(await g_(() => !window.__g.DUNINTS().some(d => d.door && Math.abs(d.x - 695) < 30)), 'the basement door should stay hidden until the story opens it');
    await g_(() => { const g = window.__g; g.C2.basement = 1; g.enterDun(21, 690, 630, 1); }); await wait(600);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1200);
    check(await g_(() => window.__g.DUNX.room === 23 && window.__g.dunFree(window.__g.lum.x, window.__g.lum.y)), 'the bookshelf did not lead down to the basement');
    await p.keyboard.down('ArrowRight'); await wait(1200); await p.keyboard.up('ArrowRight'); await wait(400);
    await p.screenshot({ path: path.join(SHOTS, `amroth-cottage-basement-${vp}.png`) });
    check(await g_(() => { const g = window.__g, f = (x, y) => g.dunFree(x, y); const r = [f(262, 576), f(440, 690), f(560, 730), f(1130, 650), !f(700, 600), !f(1000, 620), !f(250, 700), !f(780, 740), !f(470, 520)]; return r.every(Boolean) || JSON.stringify(r) + g.DUNX.room; }).then(v => { if (v !== true) console.log('basement', v); return v === true; }), 'the basement floor should keep off the table, chests, crystals and walls');
    for (const [x, y, n] of [[440, 700, 'a'], [1130, 640, 'b']]) { await p.evaluate(([x, y]) => { const g = window.__g; g.lum.x = x; g.lum.y = y; }, [x, y]); await wait(900); await p.screenshot({ path: path.join(SHOTS, `amroth-basement-${n}-${vp}.png`) }); }
    await g_(() => { const g = window.__g; g.lum.x = 270; g.lum.y = 570; }); await wait(500);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1200);
    check(await g_(() => window.__g.DUNX.room === 21), 'the basement ladder did not lead back up');
    await g_(() => { const g = window.__g; g.lum.x = 440; g.lum.y = 625; }); await wait(500);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1200);
    check(await g_(() => window.__g.SCENE === 'thorn' && Math.abs(window.__g.lum.x - window.__g.HOMEX - 1365) < 20), 'the front door did not lead back out to the step');
  },
  async 'ch2-clearing'(p) {
    // Chapter 2 opens in the big round clearing; the path east then north reaches the gatehouse
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop';
    await p.evaluate(() => { window.__g.startChapter2(); window.__g.c2Skip(); }); await wait(2500);
    await p.evaluate(() => { window.__g.DLG.active = false; }); await wait(400);
    await p.screenshot({ path: path.join(SHOTS, `ch2-clearing-${vp}.png`) });
    const ok = await p.evaluate(() => { const g = window.__g, P = g.CPATH; const tries = [[g.CLR.cx, g.CLR.cy], [g.CLR.x1 + 200, P.y], [P.xt, P.y - 200], [P.xt, P.ytop + 60]]; return tries.map(([x, y]) => g.thornFree(x, y)); });
    check(ok.every(Boolean), 'clearing/path not walkable: ' + JSON.stringify(ok));
    check(await p.evaluate(() => { const g = window.__g; return !g.thornFree(g.CLR.x0 + 120, g.CLR.cy); }), 'the burning west entrance can still be walked through in Chapter 2');
    const fl = await p.evaluate(async () => { const g = window.__g; g.lum.x = g.CLR.x0 + 200; g.lum.y = g.CLR.cy; await new Promise(r => setTimeout(r, 500)); const n = g.NEAR; if (n) n.onInteract(); await new Promise(r => setTimeout(r, 200)); const L = g.DLG.lines && g.DLG.lines[0]; g.DLG.active = false; return L ? L[1] : null; });
    check(fl === 'These are not ordinary flames.', 'the flames at the Stranglethorn entrance did not speak: ' + fl);
    await p.evaluate(() => { const g = window.__g, P = g.CPATH; g.lum.x = P.xt; g.lum.y = P.y - 150; g.cam.x = g.lum.x; g.cam.y = g.lum.y; }); await wait(1500);
    await p.screenshot({ path: path.join(SHOTS, `ch2-gatehouse-path-${vp}.png`) });
    await p.evaluate(() => { const g = window.__g, P = g.CPATH; g.lum.x = P.xt; g.lum.y = P.ytop + 80; }); await wait(800);
    check(await p.evaluate(() => !!window.__g.NEAR), 'no doorway emote at the gatehouse arch');
    await p.screenshot({ path: path.join(SHOTS, `ch2-gatehouse-door-${vp}.png`) });
    await p.evaluate(() => { const g = window.__g; g.lum.x = g.CLR.x1 + 150; g.lum.y = g.CPATH.y; }); await wait(1500);
    await p.screenshot({ path: path.join(SHOTS, `ch2-path-east-${vp}.png`) });
  },
  async 'moon-charm-kept'(p) {
    // returning Vane's cross from the satchel must not take Lum's equipped Moon Charm
    await startCh1(p);
    await p.evaluate(() => { const g = window.__g; g.PARTY.lum.charm = 'mooncharm'; g.BAG.push('vanecharm'); g.vaneTrade(); }); await wait(300);
    const r = await p.evaluate(() => ({ charm: window.__g.PARTY.lum.charm, cross: window.__g.BAG.includes('vanecharm') }));
    check(r.charm === 'mooncharm' && !r.cross, 'Moon Charm lost when returning the cross: ' + JSON.stringify(r));
    // and wearing the cross: it comes off, nothing else is lost
    await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.PARTY.lum.charm = 'vanecharm'; g.vaneTrade(); }); await wait(300);
    check(await p.evaluate(() => window.__g.PARTY.lum.charm === null), 'the worn cross was not handed back');
  },
  async 'shed-chest'(p) {
    // the garden shed chest always shows the hand emote; with the key it asks "Use Garden Shed Key?" before opening
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => { const g = window.__g; g.INTRO.on = false; g.INTRO.waiting = false; g.INTRO.fade = 0; g.INTRO.ui = 1; g.HINT.on = false; g.becomeCosmic && g.becomeCosmic(500, 700, 1); g.enterShed(); }); await wait(800);
    const ch = () => g_(() => window.__g.SHINT.find(i => i.grab));
    check(await g_(() => { const c = window.__g.SHINT.find(i => i.grab); return !!c && c.grab(); }), 'the shed chest should show the hand emote even without the key');
    await g_(() => { const g = window.__g, c = g.SHINT.find(i => i.grab); g.lum.x = c.x; g.lum.y = c.y + 10; }); await wait(500);
    await p.screenshot({ path: path.join(SHOTS, `shed-chest-hand-${vp}.png`) });
    await g_(() => { const g = window.__g; g.SHINT.find(i => i.grab).onInteract(); }); await wait(300);
    check(await g_(() => window.__g.DLG.active && /Locked/.test(window.__g.DLG.lines[0][1])), 'without the key the chest should say Locked');
    await g_(() => { const g = window.__g; g.DLG.active = false; g.BAG.push('shedkey'); g.SHINT.find(i => i.grab).onInteract(); }); await wait(500);
    check(await g_(() => window.__g.CHOICE.on), 'with the key the chest should ask to use it');
    await p.screenshot({ path: path.join(SHOTS, `shed-chest-ask-${vp}.png`) });
    await g_(() => window.__g.pickChoice(0)); await wait(600);
    check(await g_(() => !window.__g.BAG.includes('shedkey') && window.__g.BAG.includes('gboots')), 'choosing Yes should use the key and give the boots');
    check(await g_(() => window.__g.NEWEQ.on), 'new gear in the Prologue should bring up the "New equipment!" prompt');
    await g_(() => { window.__g.DLG.active = false; }); await wait(2200); await p.screenshot({ path: path.join(SHOTS, `shed-new-equipment-${vp}.png`) });
    await g_(() => window.__g.openMenu()); await wait(400);
    check(await g_(() => !window.__g.NEWEQ.on), 'opening the spellbook should clear the prompt');
    await g_(() => window.__g.closeMenu && window.__g.closeMenu());
  },
  async 'battle-tutorials'(p) {
    // Prologue only: slug battles (the Slug King too) teach timed attacks, slime battles teach timed guards; no tutorials after the Prologue
    const g_ = (f, a) => p.evaluate(f, a);
    const r = await g_(() => { const g = window.__g, B = g.BATTLE, keep = B.foes, out = {};
      const t = types => { B.foes = types.map(type => ({ type })); return [g.tutAtk(), g.tutGuard()].join(); };
      out.slug = t(['slug']); out.king = t(['slugking']); out.slime = t(['slime']); out.jelly = t(['jelly']); out.other = t(['spider']);
      B.foes = keep; return out; });
    check(r.slug === 'true,false' && r.king === 'true,false', 'Prologue slug battles should teach timed attacks only: ' + JSON.stringify(r));
    check(r.slime === 'false,true' && r.jelly === 'false,true', 'Prologue slime battles should teach timed guards only: ' + JSON.stringify(r));
    check(r.other === 'false,false', 'other Prologue battles should have no tutorial');
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop';
    await g_(() => { const g = window.__g; g.INTRO.on = false; g.INTRO.waiting = false; g.becomeCosmic(500, 700, 1); g.startEncounter({ kind: 'jelly', scene: g.SCENE, x: 0, y: 0, s: 1, pack: 1, calm: 0 }, 'normal'); });
    for (let i = 0; i < 60; i++) { await wait(150); if (await g_(() => window.__g.BATTLE.phase) === 'heroMenu') break; }
    check(await g_(() => window.__g.BATTLE.on && window.__g.tutGuard()), 'a Prologue slime battle should show the guard banner');
    await wait(1500); await p.screenshot({ path: path.join(SHOTS, `prologue-slime-guard-banner-${vp}.png`) });
    await g_(() => { window.__g.BATTLE.on = false; });
    check(await g_(() => window.__g.battleMenuOpts().find(o => o[0] === 'bonk')[1] === 'Attack'), 'the attack button should say Attack');
    await wait(1500); await g_(() => { const g = window.__g; g.BATTLE.on = false; g.BATTLE.phase = ''; g.startEncounter({ kind: 'slug', scene: g.SCENE, x: 0, y: 0, s: 1, pack: 1, calm: 0 }, 'normal'); });
    for (let i = 0; i < 60; i++) { await wait(150); if (await g_(() => window.__g.BATTLE.phase) === 'heroMenu') break; }
    check(await g_(() => window.__g.BATTLE.on && window.__g.tutAtk()), 'a Prologue slug battle should show the attack banner');
    await wait(1500); await p.screenshot({ path: path.join(SHOTS, `prologue-slug-attack-banner-${vp}.png`) });
    await g_(() => { window.__g.BATTLE.on = false; });
    const r2 = await g_(() => { const g = window.__g, B = g.BATTLE; g.startChapter2(); g.c2Skip(); const keep = B.foes; B.foes = [{ type: 'slug' }, { type: 'slime' }]; const v = [g.tutAtk(), g.tutGuard()].join(); B.foes = keep; return v; });
    check(r2 === 'false,false', 'no slug or slime tutorials after the Prologue: ' + r2);
  },
  async 'slug-king-night'(p) {
    // the Slug King still fights at night (other slugs sleep)
    await p.evaluate(() => { const g = window.__g; g.INTRO.on = false; g.INTRO.waiting = false; g.INTRO.fade = 0; g.INTRO.ui = 1; g.HINT.on = false; g.DLG.active = false; g.NIGHT.on = true; g.becomeCosmic(0, 900, 1); g.spawnKing(false); const k = g.SLUGS.find(s => s.kind === 'slugking'); k.calm = 0; k.x = g.lum.x + 40; k.y = g.lum.y; }); await wait(1500);
    check(await p.evaluate(() => window.__g.BATTLE.on || window.__g.BATTLE.pending), 'the Slug King did not start a battle at night');
  },
  async 'garden-hedge-cut'(p) {
    await p.evaluate(() => { const g = window.__g; g.INTRO.on = false; g.INTRO.waiting = false; g.INTRO.fade = 0; g.INTRO.ui = 1; g.HINT.on = false; g.DLG.active = false; g.NIGHT.on = true; g.becomeCosmic(0, 1490, 1); }); await wait(1200);
    const near = () => window.__g.ESTATE.filter(o => o.t === 'shrub' && Math.abs(o.x - 20) < 135 && o.y > 1575 && o.y < 1720).length;
    check(await p.evaluate(() => window.__g.ESTATE.some(o => o.t === 'shrub' && o.x === 20 && o.y === 1612)), 'no bush across the path before the cut');
    await p.evaluate(() => { const g = window.__g; g.NIGHT.on = false; }); await wait(900);
    await p.screenshot({ path: path.join(SHOTS, 'garden-path-blocked-' + (p.viewportSize().width < 600 ? 'phone' : 'desktop') + '.png') });
    await p.evaluate(() => { window.__g.NIGHT.on = true; });
    check(await p.evaluate(near) > 0, 'the hedge wall is missing before the cut');
    await p.evaluate(() => window.__g.cutHedge()); await wait(1500);
    check(await p.evaluate(near) === 0 && !(await p.evaluate(() => window.__g.ESTATE.some(o => o.t === 'shrub' && Math.abs(o.x + 106) < 25 && Math.abs(o.y - 1608) < 25))), 'the weeping shrub over the path is still there after the cut');
    await p.evaluate(() => { window.__g.DLG.active = false; }); await wait(1500);
  },
  async 'garden-sealed-side-door'(p) {
    const line = await p.evaluate(() => { const g = window.__g; g.INTRO.on = false; g.INTRO.waiting = false; g.DLG.active = false; const d = g.INTERACTABLES.find(o => /powerful magic/.test(String(o.onInteract))); if (!d) return null; d.onInteract(); return g.DLG.active ? g.DLG.lines[0][1] : (g.lum.quip || ''); });
    check(/shut by a powerful magic/.test(line || ''), 'the side door did not say it is sealed: ' + line);
  },

  async 'ch1-scoring'(p) {
    const r = await p.evaluate(() => { const g = window.__g, C = g.C1X, S = g.STATS, F = ['dunChest', 'foxRing', 'foxHood', 'lairBoss', 'bigVixen'];
      Object.assign(S, { time: 1800, atk: 10, nice: 10, foeAtk: 10, guards: 10, kos: 0 });
      F.forEach(f => C[f] = 1); const all = g.ch1Score();
      C.foxHood = 0; const four = g.ch1Score();
      return { all: all.stars, allFox: all.fox, four: four.stars, k5: g.ch1Keepsake(5).id, k4: g.ch1Keepsake(4).id, k3: g.ch1Keepsake(3).id, k2: g.ch1Keepsake(2.5) }; });
    check(r.all === 5 && r.allFox === 5, 'a perfect run with every Fox item should be 5 stars: ' + JSON.stringify(r));
    check(r.four <= 4.5, 'missing a Fox item still gave 5 stars');
    check(r.k5 === 'foxtotem' && r.k4 === 'foxpendant' && r.k3 === 'foxtails' && r.k2 === null, 'wrong keepsake charms: ' + JSON.stringify(r));
    const stole = await p.evaluate(() => { const g = window.__g, rnd = Math.random; g.PARTY.lum.charm = 'foxtotem'; const b = g.MATS.foxtail || 0; Math.random = () => 0.1; g.foxRingSteal({ type: 'ffox', x: 0, y: 0 }); Math.random = rnd; return (g.MATS.foxtail || 0) - b; });
    check(stole === 1, 'the Carved Fox Totem did not steal on a successful roll');
  },
  async 'breezevale-cove'(p) {
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.WB10.st = 2; g.chPlaytestBreezeway(); }); await wait(900);
    check(await g_(() => window.__g.inBW() && !!(window.__g.NEAR && window.__g.NEAR.door)), 'the playtest card should start by the Breezeway\'s door to Breezevale Cove');
    await g_(() => window.__g.NEAR.onInteract()); await wait(1500);
    check(await g_(() => window.__g.inBV() && window.__g.bvFree(window.__g.lum.x, window.__g.lum.y)), 'the Breezeway\'s east door did not lead into Breezevale Cove');
    await wait(3500); await p.screenshot({ path: path.join(SHOTS, `breezevale-arrive-${vp}.png`) });
    check(await g_(() => { const g = window.__g, X = g.BVX, Y = g.BVY, f = (x, y) => g.bvFree(X + x, Y + y);
      const B = g.BVBR, C = g.BVC, mx = (B.x0 + B.x1) / 2; return f(C.x, C.y + 650) && f(C.x + 200, C.y + 250) && f(mx, g.bvBridgeY ? 0 : 0) || f(mx, B.y - B.h * .29) && f(2450, 1050) && !f(C.x, C.y + 20) && !f(C.x - C.r - 80, C.y) && !f(mx, B.y + 150); }), 'Breezevale\'s walkable ground is wrong (green, bridge and islet open; fountain and sea solid)');
    await g_(() => { const g = window.__g; g.lum.x = g.BVX + g.BVC.x; g.lum.y = g.BVY + g.BVC.y + 230; }); await wait(1500);
    await p.screenshot({ path: path.join(SHOTS, `breezevale-fountain-${vp}.png`) });
    await g_(() => { const g = window.__g; g.lum.x = g.BVX + 1350; g.lum.y = g.BVY + 760; g.cam.y = g.lum.y - 330; }); await wait(6000);
    await p.screenshot({ path: path.join(SHOTS, `breezevale-smoke-${vp}.png`) });
    await g_(() => { const g = window.__g, t = g.THINTS().find(o => o.onInteract && /bvGirlTalk/.test(String(o.onInteract))); g.lum.x = t.x + 50; g.lum.y = t.y; }); await wait(600);
    await g_(() => window.__g.NEAR.onInteract()); await wait(400);
    check(await g_(() => { const l = window.__g.DLG.active && window.__g.DLG.lines; return l && /Welcome to Breezevale Cove/.test(l[0][1]) && /rain makes me so happy/.test(l[1][1]); }), 'the townsgirl by the fountain did not greet Lum');
    await p.screenshot({ path: path.join(SHOTS, `breezevale-townsgirl-${vp}.png`) });
    await g_(() => { window.__g.DLG.active = false; });
    for (const [i, room, who] of [[2, 25, 'Breezevale Merchant'], [3, 26, 'Townsman'], [4, 27, null], [0, 28, 'Fisherman']]) {
      await g_(i => { const g = window.__g; if (i === 4) g.C2.lumaMet = 1; }, i);   // Jak's door is "Gone Fishing" until Lum has met Sage Luma
      await g_(i => { const g = window.__g, t = g.THINTS().find(o => o.door && Math.abs(o.y - (g.BVY + g.BVHOUSES[i].y + 24)) < 2 && o.reach > 0 && Math.abs(o.x - g.BVX - g.BVHOUSES[i].x) < g.BVHOUSES[i].w / 2); g.lum.x = t.x; g.lum.y = t.y + 20; }, i); await wait(500);
      await g_(() => window.__g.NEAR.onInteract()); await wait(1300);
      check(await g_(r => window.__g.SCENE === 'dun' && window.__g.DUNX.room === r, room), 'a clam house door did not lead inside (room ' + room + ')');
      if (who) await g_(who => { const g = window.__g, n = g.BVNPC.find(n => n.name === who); g.lum.x = n.x + 40; g.lum.y = Math.max(n.y + 70, g.lum.y); }, who); await wait(500);
      await p.screenshot({ path: path.join(SHOTS, `breezevale-room${room}-${vp}.png`) });
      await g_(() => { const g = window.__g; g.DLG.active = false; g.enterBreezevale(); }); await wait(500);
    }
    await g_(() => { const g = window.__g; g.lum.x = g.BVX + (g.BVBR.x0 + g.BVBR.x1) / 2; g.lum.y = g.BVY + g.BVBR.y - g.BVBR.h * .29; }); await wait(1200);
    await p.screenshot({ path: path.join(SHOTS, `breezevale-bridge-${vp}.png`) });
  },
  async 'sanctuary-of-water'(p) {
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.WB10.st = 2; g.chPlaytestBreezeway(); g.enterBreezevale(); g.lum.x = g.BVX + g.BVSDOOR.x; g.lum.y = g.BVY + g.BVSDOOR.y + 20; }); await wait(700);
    check(await g_(() => !!(window.__g.NEAR && window.__g.NEAR.door)), 'the blue bridge should have the door to the Sanctuary of Water');
    await g_(() => window.__g.NEAR.onInteract()); await wait(1500);
    check(await g_(() => window.__g.SCENE === 'dun' && window.__g.DUN.room === 29), 'the bridge door did not lead to the Sanctuary front (room 29)');
    await wait(2500); await p.screenshot({ path: path.join(SHOTS, `sanctuary-front-${vp}.png`) });
    await g_(() => { const g = window.__g; g.lum.x = 700; g.lum.y = 600; }); await wait(600);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1500);
    check(await g_(() => window.__g.DUN.room === 30), 'the Sanctuary doors did not lead into the hall (room 30)');
    await g_(() => { const g = window.__g; g.lum.x = 560; g.lum.y = 545; }); await wait(900);
    check(await g_(() => window.__g.dunFree(560, 545) && window.__g.dunFree(860, 590) && window.__g.dunFree(750, 505) && !window.__g.dunFree(850, 680)), 'the hall\'s walkable floor (path, bridges, stair foot; not the water) is wrong');
    await p.screenshot({ path: path.join(SHOTS, `sanctuary-hall-${vp}.png`) });
    await g_(() => { const g = window.__g; g.lum.x = 814; g.lum.y = 365; }); await wait(600);
    check(await g_(() => window.__g.dunFree(780, 440) && !!(window.__g.NEAR && window.__g.NEAR.door)), 'the grand stair should be walkable up to the far door');
    await g_(() => window.__g.NEAR.onInteract()); await wait(1500);
    check(await g_(() => window.__g.DUN.room === 31), 'the door at the top of the stair did not lead to the altar chamber (room 31)');
    await g_(() => { const g = window.__g; g.lum.x = 690; g.lum.y = 665; }); await wait(600);
    await g_(() => window.__g.NEAR.onInteract()); await wait(600);
    check(await g_(() => window.__g.DLG.active && window.__g.DLG.lines[0][0] === 'Sage Luma' && window.__g.DLG.lines.some(l => /ruins to the west/.test(l[1]))), 'Sage Luma should tell Lum about the ruins to the west');
    await p.screenshot({ path: path.join(SHOTS, `sanctuary-altar-${vp}.png`) });
    await g_(() => { const g = window.__g; g.DLG.active = false; g.lum.x = 690; g.lum.y = 740; }); await wait(600);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1500);
    check(await g_(() => window.__g.DUN.room === 30), 'the altar chamber\'s doorway did not lead back down to the hall');
    await g_(() => { const g = window.__g; g.lum.x = 470; g.lum.y = 735; }); await wait(600);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1500);
    check(await g_(() => window.__g.DUN.room === 29), 'the hall\'s doorway did not lead back out to the Sanctuary front');
    await g_(() => { const g = window.__g; g.lum.x = 690; g.lum.y = 745; }); await wait(600);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1500);
    check(await g_(() => window.__g.SCENE === 'thorn' && window.__g.inBV() && window.__g.bvFree(window.__g.lum.x, window.__g.lum.y)), 'leaving the Sanctuary did not lead back onto the blue bridge in Breezevale');
  },
  async 'sea-snake'(p) {
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.WB10.st = 2; g.chPlaytestBreezeway(); g.enterBreezevale(); const [x, y] = g.bvBridgeMid(); g.lum.x = g.BVX + x; g.lum.y = g.BVY + y; }); await wait(900);
    await g_(() => window.__g.NEAR.onInteract()); await wait(400);
    check(await g_(() => window.__g.DLG.active && /movement down below/.test(window.__g.DLG.lines[0][1])), 'Lum should notice movement below the bridge');
    await g_(() => { const g = window.__g; g.DLG.active = false; g.DLG.onEnd && g.DLG.onEnd(); }); await wait(500);
    check(await g_(() => !window.__g.CHOICE.on), 'without Sea Bait there should be no "Drop Sea Bait?" window');
    await g_(() => { const g = window.__g; g.BAG.push('seabait'); g.NEAR.onInteract(); }); await wait(400);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.DLG.onEnd && g.DLG.onEnd(); }); await wait(500);
    check(await g_(() => window.__g.CHOICE.on && window.__g.CHOICE.q === 'Drop Sea Bait?'), 'with Sea Bait Lum should be asked "Drop Sea Bait?"');
    await g_(() => window.__g.pickChoice(0)); await wait(1800);
    await p.screenshot({ path: path.join(SHOTS, `sea-snake-rise-${vp}.png`) });
    await wait(2600);
    check(await g_(() => window.__g.BATTLE.on && window.__g.BATTLE.foes[0].type === 'seasnake' && !window.__g.BAG.includes('seabait')), 'dropping the Sea Bait did not bring up the Sea Snake for a battle');
    await p.screenshot({ path: path.join(SHOTS, `sea-snake-battle-${vp}.png`) });
    // beating it ends the rain (drops and sound) for good
    check(await g_(() => window.__g.NIGHT.rain && !window.__g.C2.rainDone), 'it should still be raining before the Sea Serpent is beaten');
    await g_(() => { const B = window.__g.BATTLE; for (const f of B.foes) f.hp = 0; B.phase = 'win'; B.t = 0; B.rewarded = 0; }); await wait(1500);
    for (let i = 0; i < 20 && await g_(() => window.__g.BATTLE.on); i++) { await p.keyboard.press('Space'); await wait(300); }
    await wait(3000);
    check(await g_(() => window.__g.C2.rainDone && !window.__g.NIGHT.rain && window.__g.DLG.active && /rain/.test(window.__g.DLG.lines[0][1])), 'beating the Sea Serpent should stop the rain for good');
    await g_(() => { window.__g.DLG.active = false; window.__g.enterBWEast(); }); await wait(1500);
    check(await g_(() => !window.__g.NIGHT.rain), 'the rain should stay stopped on the Breezeway too');
    await p.screenshot({ path: path.join(SHOTS, `sea-snake-rain-over-${vp}.png`) });
  },
  async 'guard-perks'(p) {
    // a perfect guard: Amroth earns a combo star, Jak counter-attacks (half the time); Jak's combo is Thunderfury, from his axe
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.C2.jak = 1; g.PARTY_ORDER.includes('jak') || g.PARTY_ORDER.push('jak'); g.HEROES.jak.hp = g.HEROES.jak.maxHp; }); await wait(1200);
    await g_(() => window.__g.startEncounter({ kind: 'spider', scene: 'thorn', x: 0, y: 0, s: 1, pack: 1, calm: 0, over: { hp: 80 } }, 'normal'));
    for (let i = 0; i < 60; i++) { await wait(150); if (await g_(() => window.__g.BATTLE.phase) === 'heroMenu') break; }
    check(await g_(() => window.__g.BATTLE.heroes.map(h => h.id).join(',')) === 'lum,amroth,jak', 'Lum, Amroth and Jak should all be in the battle');
    const foeHit = (id, r) => g_(([id, r]) => { const g = window.__g, B = g.BATTLE, f = B.foes[0]; window.__rnd = Math.random; if (r != null) Math.random = () => r; B.foeI = 0; f.tgt = B.heroes.find(h => h.id === id); f.second = 1; B.cmd = { guard: true, lock: 0, tried: true }; B.phase = 'foeLeap'; B.leapD = .42; B.t = .42; return f.hp; }, [id, r]);
    await g_(() => { window.__g.C1X.comboA = 0; }); await foeHit('amroth'); await wait(120); await g_(() => { Math.random = window.__rnd; });
    check(await g_(() => window.__g.C1X.comboA === 1), "Amroth's perfect guard should earn a combo star");
    let hp0 = await foeHit('jak', 0.1); await wait(60); await p.screenshot({ path: path.join(SHOTS, `jak-counter-${vp}.png`) }); await g_(() => { Math.random = window.__rnd; });
    check(await g_((hp0) => window.__g.BATTLE.foes[0].hp < hp0, hp0), "Jak's perfect guard should counter-attack (roll under 50%)");
    await wait(900); hp0 = await foeHit('jak', 0.9); await wait(120); await g_(() => { Math.random = window.__rnd; });
    check(await g_((hp0) => window.__g.BATTLE.foes[0].hp === hp0, hp0), "Jak should not counter on a roll over 50%");
    await wait(900);
    check(await g_(() => window.__g.HCOMBO.jak === 'Thunderfury'), "Jak's combo should be called Thunderfury");
    // Beast Trap: Jak sets it on a party member; the next attack on them springs it for Jak's attack damage and the attack does no harm
    await g_(() => { const g = window.__g, B = g.BATTLE; B.cur = 2; B.phase = 'heroMenu'; B.menu = 0; }); await wait(300);
    check(await g_(() => window.__g.menuOpts().some(o => o[0] === 'trap')), "Jak's battle menu should have a Trap command");
    await p.screenshot({ path: path.join(SHOTS, `jak-trap-menu-${vp}.png`) });
    await g_(() => { const g = window.__g, B = g.BATTLE; B.phase = 'tpick'; B.tpick = 0; }); await wait(300);
    await p.screenshot({ path: path.join(SHOTS, `jak-trap-pick-${vp}.png`) });
    await g_(() => window.__g.setTrap(0)); await wait(900);
    await p.screenshot({ path: path.join(SHOTS, `jak-trap-set-${vp}.png`) });
    const lumHp = await g_(() => window.__g.HEROES.lum.hp);
    hp0 = await foeHit('lum'); await wait(150); await g_(() => { Math.random = window.__rnd; });
    check(await g_((hp0) => window.__g.BATTLE.foes[0].hp < hp0, hp0), 'the Beast Trap should hurt the attacking foe');
    check(await g_((h) => window.__g.HEROES.lum.hp === h && !window.__g.BATTLE.heroes[0].trap, lumHp), 'the trapped attack should be stopped and the trap used up');
    await wait(900);
    await g_(() => { const g = window.__g, B = g.BATTLE; B.cur = 2; B.phase = 'jbolt'; B.t = 0; B.burstDone = 0; }); await wait(450);
    await p.screenshot({ path: path.join(SHOTS, `jak-thunderfury-${vp}.png`) }); await wait(1600);
    check(await g_(() => window.__g.BATTLE.foes[0].hp < 80 - 5), 'Thunderfury should hit the foe');
    await g_(() => { window.__g.BATTLE.on = false; });
  },
  async 'jak-joins'(p) {
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    const end = async () => { for (let i = 0; i < 8; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; g.DLG.onEnd && g.DLG.onEnd(); }); await wait(300); } };
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.WB10.st = 2; g.chPlaytestBreezeway(); g.C2.lumaMet = 1; g.enterBreezevale(); g.enterDun(27, 900, 710, 1); }); await wait(1300);
    await g_(() => window.__g.NEAR.onInteract()); await wait(400);
    check(await g_(() => window.__g.DLG.lines[1][0] === 'Jak' && /Sea Serpent/.test(window.__g.DLG.lines[1][1])), 'without a Sea Snake Skin Jak should talk about hunting the Sea Serpent');
    await end();
    check(await g_(() => !window.__g.jak2In()), 'Jak should not join without the skin');
    await g_(() => { const g = window.__g; g.MATS.snakeskin = 1; g.BAG.push('snakeskin'); g.NEAR.onInteract(); }); await wait(400); await end(); await wait(400);
    check(await g_(() => window.__g.CHOICE.on), 'with a Sea Snake Skin Lum should be asked to give it to Jak');
    await g_(() => window.__g.pickChoice(0)); await wait(500); await end(); await wait(300);
    check(await g_(() => window.__g.jak2In() && window.__g.PARTY_ORDER.includes('jak') && !window.__g.MATS.snakeskin), 'giving Jak the Sea Snake Skin did not make him join');
    await p.keyboard.down('ArrowLeft'); await wait(1000); await p.keyboard.up('ArrowLeft'); await wait(500);
    check(await g_(() => { const g = window.__g; return Math.hypot(g.JK2.x - g.lum.x, g.JK2.y - g.lum.y) < 140; }), 'Jak should follow Lum');
    await p.screenshot({ path: path.join(SHOTS, `jak-joins-${vp}.png`) });
  },
  async 'ruins-secret-way'(p) {
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    const end = async () => { for (let i = 0; i < 8; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; g.DLG.onEnd && g.DLG.onEnd(); }); await wait(300); } };
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.WB10.st = 2; g.chPlaytestBreezeway(); g.leaveOverlook(); window.__noFoes = setInterval(() => g.THFOES.forEach(f => f.dead = 1), 50); }); await wait(600);
    check(await g_(() => { const g = window.__g; return !g.bwFree(g.BWX + g.BRUIN.x, g.BWY + g.BRUIN.ay - 100); }), 'the way north through the archway should be shut before Jak shows it');
    await g_(() => { const g = window.__g; g.C2.jak = 1; g.PARTY_ORDER.includes('jak') || g.PARTY_ORDER.push('jak'); g.lum.x = g.BWX + g.BRUIN.x + 40; }); await wait(700);
    check(await g_(() => window.__g.DLG.active && window.__g.DLG.lines[0][0] === 'Jak' && /hidden passage/.test(window.__g.DLG.lines[0][1])), 'Jak should stop Lum by the archway');
    await end();
    check(await g_(() => { const g = window.__g; return g.C2.ruinWay && g.bwFree(g.BWX + g.BRUIN.x, g.BWY + g.BRUIN.ay - 100) && g.bwFree(g.BWX + g.BRUIN.x, g.BWY + g.BRUIN.ey + 20); }), 'after Jak shows it, Lum should be able to walk north through the archway');
    await g_(() => { const g = window.__g; g.lum.x = g.BWX + g.BRUIN.x; g.lum.y = g.BWY + g.BRUIN.ey + 14; }); await wait(900);
    check(await g_(() => !!(window.__g.NEAR && window.__g.NEAR.door)), 'the hidden entrance should have a door');
    await p.screenshot({ path: path.join(SHOTS, `ruins-entrance-${vp}.png`) });
    await g_(() => window.__g.NEAR.onInteract()); await wait(1500);
    check(await g_(() => window.__g.SCENE === 'dun' && window.__g.DUN.room === 32 && window.__g.dunFree(window.__g.lum.x, window.__g.lum.y)), 'the hidden entrance did not lead down to underground ruins room 1 (room 32)');
    await p.screenshot({ path: path.join(SHOTS, `ruins-room1-${vp}.png`) });
    check(await g_(() => window.__g.dunFree(840, 515) && window.__g.dunFree(700, 700)), 'the ruins tunnel floor should be walkable to the far end');
    check(await g_(() => window.__g.DFOES.filter(f => f.kind === 'rskel' && f.over && f.over.hp === 18 && f.over.atk === 4).length === 5), 'one skeleton should roam each of ruins rooms 1–5');
    check(await g_(() => [32, 33, 34, 35, 36].every(r => { const n = window.__g.DFOES.filter(f => f.room === r && (f.kind === 'ghost' || f.kind === 'rskel')).length; return n >= 2 && n <= 3; }) && window.__g.FOE_TYPES.ghost.hp === 14), 'ruins rooms 1–5 should each have 2–3 ghosts and skeletons');
    check(await g_(() => { const g = window.__g, d = g.DUN.room; g.DUN.room = 32; const a = g.dunH(570, 330), b = g.dunH(690, 400); g.DUN.room = d; return Math.abs(a - b) < 1; }), 'people should not shrink climbing the steps in ruins room 1');
    await g_(() => window.__g.NEAR.onInteract()); await wait(1500);
    check(await g_(() => window.__g.SCENE === 'thorn' && window.__g.inBW()), 'the steps in ruins room 1 did not lead back up to the Breezeway');
    await g_(() => { const g = window.__g; g.DLG.active = false; g.enterDun(24, 806, 700, 1); }); await wait(900);
    const ov = await g_(() => { const g = window.__g, d = g.DUNINTS().find(o => o.x === 838 && o.y === 440); g.DLG.active = false; d.onInteract(); return g.DLG.lines.map(x => x[0] + ': ' + x[1]).join(' | '); });
    check(/Jak: .*archway/.test(ov), 'with Jak along, he should point the way through the stone archway at the overlook: ' + ov);
    await g_(() => clearInterval(window.__noFoes));
  },
  async 'hidden-grove'(p) {
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop';
    await p.evaluate(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.WB10.st = 2; g.chPlaytestBreezeway(); g.enterGrove(); g.THFOES.forEach(f => f.calm = 99); g.lum.x = g.GROVEX + 1650; g.lum.y = g.GROVEY + 170; }); await wait(700);
    await p.screenshot({ path: `tests/screenshots/${vp}-grove-hidden-door.png` });
    check(await p.evaluate(() => !!(window.__g.NEAR && window.__g.NEAR.door)), 'there should be a door in Evergreen Grove\'s top-right corner');
    await p.evaluate(() => window.__g.NEAR.onInteract()); await wait(1800);
    check(await p.evaluate(() => window.__g.SCENE === 'dun' && window.__g.DUN.room === 39), 'the corner door should lead to the Hidden Grove (room 39)');
    await p.screenshot({ path: `tests/screenshots/${vp}-hidden-grove.png` });
    await p.evaluate(() => { const g = window.__g; g.lum.x = 900; g.lum.y = 560; }); await wait(600);
    await p.screenshot({ path: `tests/screenshots/${vp}-hidden-grove-back.png` });
    await p.evaluate(() => { const g = window.__g; g.C2.serpentCharm = 0; g.lum.x = 660; g.lum.y = 590; }); await wait(500);
    await p.evaluate(() => window.__g.NEAR.onInteract()); await wait(400);
    check(await p.evaluate(() => window.__g.DLG.active && /shiny/.test(window.__g.DLG.lines[0][1])), 'Lum should spot something shiny in the stream');
    for (let i = 0; i < 4 && await p.evaluate(() => window.__g.DLG.active); i++) { await p.keyboard.press('Enter'); await wait(350); }
    await wait(400); check(await p.evaluate(() => window.__g.BAG.includes('serpentcharm') && window.__g.C2.serpentCharm), 'the stream should give the Serpent Charm');
    await p.screenshot({ path: `tests/screenshots/${vp}-hidden-grove-charm.png` });
    await p.evaluate(() => { const g = window.__g; g.lum.x = 720; g.lum.y = 735; }); await wait(500);
    await p.evaluate(() => window.__g.NEAR.onInteract()); await wait(1800);
    check(await p.evaluate(() => window.__g.SCENE === 'thorn' && Math.abs(window.__g.lum.x - window.__g.GROVEX - 1650) < 40), 'the Hidden Grove\'s door should lead back to the corner of Evergreen Grove');
    // the Serpent Charm: +1 ATK +1 SPD, and the wearer's hits poison about half the time
    const sc = await p.evaluate(async () => { const g = window.__g, before = g.heroStats('lum'); g.PARTY.lum.charm = 'serpentcharm'; const after = g.heroStats('lum');
      g.startEncounter({ kind: 'ffox', pack: 1, s: 1, x: g.lum.x + 60, y: g.lum.y }, 'normal'); await new Promise(r => setTimeout(r, 3500));
      const B = g.BATTLE, f = B.foes[0]; B.cur = B.heroes.findIndex(h => h.id === 'lum'); let n = 0; for (let i = 0; i < 40; i++) { f.hp = 99; f.poison = 0; g.hurtFoe(f, 1); if (f.poison > 0) n++; }
      f.hp = 0; B.phase = 'win'; return { atk: after.atk - before.atk, spd: after.spd - before.spd, n }; });
    check(sc.atk === 1 && sc.spd === 1 && sc.n > 8 && sc.n < 32, 'the Serpent Charm should give +1 ATK +1 SPD and poison about half the time (got ' + JSON.stringify(sc) + ')');
  },
  async 'serpent-pool'(p) {
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.WB10.st = 2; g.chPlaytestIsle(); window.__calmT = setInterval(() => g.DFOES.forEach(f => { f.calm = 99; f.x = -999; }), 30); }); await wait(800);
    await g_(() => { const g = window.__g; g.enterDun(32, 935, 525, 1); }); await wait(900);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1600);
    check(await g_(() => window.__g.DUN.room === 40), 'the small arch at the end of the tunnel should lead to the serpent pool (room 40)');
    await p.screenshot({ path: path.join(SHOTS, `serpent-pool-${vp}.png`) });
    await g_(() => { const g = window.__g; g.lum.x = 700; g.lum.y = 705; }); await wait(500);
    await g_(() => window.__g.NEAR.onInteract()); await wait(400);
    check(await g_(() => { const L = window.__g.DLG.lines.map(l => l.join(':')).join('|'); return window.__g.DLG.active && /dead end/.test(L) && /Jak:Should I throw a stone/.test(L); }), 'Lum should say it is a dead end and Jak offer to throw a stone');
    for (let i = 0; i < 4 && await g_(() => window.__g.DLG.active); i++) { await p.keyboard.press('Enter'); await wait(350); }
    await wait(400); check(await g_(() => window.__g.CHOICE.on), 'Jak should ask whether to throw a stone');
    await g_(() => window.__g.pickChoice(0)); await wait(1900);
    await p.screenshot({ path: path.join(SHOTS, `serpent-pool-rise-${vp}.png`) });
    await wait(2600);
    check(await g_(() => window.__g.BATTLE.on && window.__g.BATTLE.foes[0].type === 'gsnake' && window.__g.FOE_TYPES.gsnake.hp === 60 && window.__g.FOE_TYPES.gsnake.atk === 10), 'the stone should bring up the Ghost Serpent (twice the sea serpent)');
    await p.screenshot({ path: path.join(SHOTS, `serpent-pool-battle-${vp}.png`) });
    await g_(() => { const B = window.__g.BATTLE; for (const f of B.foes) f.hp = 0; B.phase = 'win'; B.t = 0; B.rewarded = 0; }); await wait(1500);
    for (let i = 0; i < 20 && await g_(() => window.__g.BATTLE.on); i++) { await p.keyboard.press('Space'); await wait(300); }
    await wait(800);
    check(await g_(() => window.__g.C2.gsnakeBeat && window.__g.BAG.includes('muddyobj')), 'the Ghost Serpent should drop a Muddy Object');
    // cleaning it in the satchel reveals a key
    await g_(() => window.__g.ITEMS.muddyobj.onAct()); await wait(400);
    check(await g_(() => !window.__g.BAG.includes('muddyobj') && window.__g.BAG.includes('oldkey')), 'cleaning the Muddy Object should reveal a key');
    await g_(() => { window.__g.DLG.active = false; window.__g.serpentPool(); }); await wait(300);
    check(await g_(() => window.__g.DLG.active && /dead end/.test(window.__g.DLG.lines[0][1]) && window.__g.DLG.lines.length === 1), 'after the serpent is beaten the pool is just a dead end');
  },
  async 'ruins-vault'(p) {
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.WB10.st = 2; g.chPlaytestIsle(); window.__calmT = setInterval(() => g.DFOES.forEach(f => { f.calm = 99; f.x = -999; }), 30); }); await wait(800);
    await g_(() => window.__g.enterDun(34, 1090, 560, 1)); await wait(900);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1600);
    check(await g_(() => window.__g.DUN.room === 41 && window.__g.lum.x > 850 && window.__g.dunFree(window.__g.lum.x, window.__g.lum.y)), 'the crypt\'s right arch should lead to the vault (room 41), arriving inside its right arch');
    await p.screenshot({ path: path.join(SHOTS, `ruins-vault-${vp}.png`) });
    // halfway across, a large ghost rises: a battle with 2 ghosts
    await g_(() => { const g = window.__g; g.C2.vaultGhosts = 0; g.lum.x = 680; g.lum.y = 610; }); await wait(1000);
    await p.screenshot({ path: path.join(SHOTS, `ruins-vault-ghost-${vp}.png`) });
    await wait(3000);
    check(await g_(() => window.__g.BATTLE.on && window.__g.BATTLE.foes.length === 2 && window.__g.BATTLE.foes.every(f => f.type === 'ghost')), 'halfway across the vault, 2 ghosts should attack');
    await g_(() => { const B = window.__g.BATTLE; for (const f of B.foes) f.hp = 0; B.phase = 'win'; B.t = 0; B.rewarded = 0; }); await wait(1500);
    for (let i = 0; i < 20 && await g_(() => window.__g.BATTLE.on); i++) { await p.keyboard.press('Space'); await wait(300); }
    await wait(800);
    // the locked chest on the far left
    await g_(() => { const g = window.__g; g.BAG.splice(0, g.BAG.length, ...g.BAG.filter(b => b !== 'oldkey')); g.C2.taipan = 0; g.lum.x = 430; g.lum.y = 640; }); await wait(500);
    await g_(() => window.__g.NEAR.onInteract()); await wait(400);
    check(await g_(() => window.__g.DLG.active && /Locked/.test(window.__g.DLG.lines[0][1])), 'without the Copperhead Key the chest should be locked');
    await g_(() => { const g = window.__g; g.DLG.active = false; g.BAG.push('oldkey'); }); await wait(400);
    await g_(() => window.__g.NEAR.onInteract()); await wait(400);
    check(await g_(() => window.__g.CHOICE.on && /Copperhead/.test(window.__g.CHOICE.q)), 'with the key Lum should be asked to use it');
    await g_(() => window.__g.pickChoice(0)); await wait(900);
    check(await g_(() => window.__g.BAG.includes('taipanhat') && !window.__g.BAG.includes('oldkey')), 'the key should open the chest for the Taipan Hat');
    await p.screenshot({ path: path.join(SHOTS, `ruins-vault-hat-${vp}.png`) });
    await g_(() => { const g = window.__g; g.lum.x = 905; g.lum.y = 622; }); await wait(500);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1600);
    check(await g_(() => window.__g.DUN.room === 34), 'the vault\'s door should lead back to the crypt');
  },
  async 'mixing-amounts'(p) {
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop';
    await p.evaluate(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.WB10.st = 2; g.chPlaytestBreezeway(); g.enterBreezevale(); g.enterDun(28, 600, 700, 1); }); await wait(800);
    const r = await p.evaluate(() => { const g = window.__g, out = [];
      for (let k = 0; k < 6; k++) { g.MATS.dewberry = 1; const b = g.POWDERS.frost || 0; g.doMix(1); out.push((g.POWDERS.frost || 0) - b); }
      g.MATS.duskberry = 2; const pb = g.BAG.filter(x => x === 'potion').length; g.doMix(0); out.push(g.BAG.filter(x => x === 'potion').length - pb); return out; });
    check(r.slice(0, 6).every(n => n >= 4 && n <= 6) && r[6] === 1, 'powders should mix 4–6 at a time and the potion 1 (got ' + r.join(',') + ')');
    await p.evaluate(() => window.__g.openMix()); await wait(500);
    await p.screenshot({ path: `tests/screenshots/${vp}-mixing.png` });
    await p.evaluate(() => window.__g.closeMix());
  },
  async 'house28-chair'(p) {
    // the fisher couple's front chair is solid where it stands and only hides people behind its real shape
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.WB10.st = 2; g.chPlaytestBreezeway(); g.enterBreezevale(); g.enterDun(28, 600, 700, 1); }); await wait(800);
    check(await g_(() => !window.__g.dunFree(490, 660) && window.__g.dunFree(400, 610) && window.__g.dunFree(405, 700)), 'the chair should block only its own footprint');
    await g_(() => { const g = window.__g; g.lum.x = 402; g.lum.y = 612; g.lum.face = 1; }); await wait(400);
    await p.screenshot({ path: path.join(SHOTS, `house28-chair-${vp}.png`) });
  },
  async 'breezevale-tavern'(p) {
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop';
    await p.evaluate(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.WB10.st = 2; g.chPlaytestBreezeway(); g.enterBreezevale(); const h = g.BVHOUSES[1]; g.lum.x = g.BVX + g.bvDoorX(h); g.lum.y = g.BVY + h.y + 40; }); await wait(600);
    await p.keyboard.press('e'); await wait(2500);
    check(await p.evaluate(() => window.__g.SCENE === 'dun' && window.__g.DUN.room === 38), 'the top-right shell house door should lead inside (room 38)');
    await p.screenshot({ path: `tests/screenshots/${vp}-breezevale-tavern.png` });
    // the innkeeper behind the bar offers a bed upstairs; Lum wakes rested at the foot of the stairs
    await p.evaluate(() => { const g = window.__g; g.lum.x = 955; g.lum.y = 590; g.HEROES.lum.hp = 3; }); await wait(500);
    await p.screenshot({ path: `tests/screenshots/${vp}-breezevale-innkeeper.png` });
    await p.evaluate(() => window.__g.NEAR.onInteract()); await wait(400);
    check(await p.evaluate(() => window.__g.DLG.active && window.__g.DLG.lines.some(l => l[0] === 'Innkeeper' && /rest/.test(l[1]))), 'the innkeeper should offer a bed upstairs');
    for (let i = 0; i < 6 && await p.evaluate(() => window.__g.DLG.active); i++) { await p.keyboard.press('Enter'); await wait(350); }
    await wait(400); check(await p.evaluate(() => window.__g.CHOICE.on), 'the innkeeper should ask whether to rest');
    await p.evaluate(() => window.__g.pickChoice(0));
    for (let i = 0; i < 60 && (await p.evaluate(() => window.__g.WEVENT.on)); i++) await wait(250);
    await wait(800);
    check(await p.evaluate(() => { const g = window.__g; return g.DUN.room === 38 && g.HEROES.lum.hp === g.HEROES.lum.maxHp && Math.abs(g.lum.x - 1150) < 30 && Math.abs(g.lum.y - 556) < 30; }), 'after resting Lum should be healed at the foot of the stairs');
    await p.screenshot({ path: `tests/screenshots/${vp}-breezevale-inn-rested.png` });
  },
  async 'breezevale-gossip'(p) {
    const g_ = (f, a) => p.evaluate(f, a);
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.WB10.st = 2; g.chPlaytestBreezeway(); g.C2.lumaMet = 0; g.enterBreezevale(); g.enterDun(26, 330, 720, 1); }); await wait(1000);
    const said = who => g_(who => { const g = window.__g, n = g.BVNPC.find(n => n.name === who); g.DLG.active = false; g.lum.x = n.x + 40; g.lum.y = n.y + 60; return new Promise(r => setTimeout(() => { g.NEAR.onInteract(); r(g.DLG.lines.map(l => l[1]).join(' ')); }, 400)); }, who);
    check(/Sanctuary of Water/.test(await said('Townsman')), 'before Lum meets Sage Luma the Townsman should say where she lives');
    check(/whole week/.test(await said('Townswoman')), 'the Townswoman should talk about the week of rain');
    await g_(() => { const g = window.__g; g.DLG.active = false; g.C2.lumaMet = 1; }); await wait(200);
    check(!/Sanctuary of Water/.test(await said('Townsman')), 'after meeting Sage Luma the Townsman should drop the line about where she lives');
    await g_(() => { window.__g.DLG.active = false; window.__g.C2.lumaMet = 0; });
  },
  async 'home-baby-grows'(p) {
    const g_ = (f, a) => p.evaluate(f, a);
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.WB10.st = 2; g.chPlaytestBreezeway(); g.C2.jak = 1; g.PARTY_ORDER.includes('jak') || g.PARTY_ORDER.push('jak'); g.C2.babyGrow = 0; g.enterDun(21, 760, 700, 1); }); await wait(1200);
    await g_(() => { const g = window.__g; g.lum.x = 800; g.lum.y = 705; }); await wait(600);
    await g_(() => window.__g.NEAR && window.__g.NEAR.onInteract()); await wait(400);
    check(await g_(() => window.__g.DLG.active && window.__g.DLG.lines.some(l => /bare hands/.test(l[1]))), 'back home with Jak, Alma and Amroth should talk about the baby catching a fish');
    await g_(() => { window.__g.DLG.active = false; });
  },
  async 'ch2-save-continue'(p) {
    const g_ = (f, a) => p.evaluate(f, a);
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.WB10.st = 2; g.chPlaytestBreezeway(); g.C2.lumaMet = 1; g.C2.jak = 1; g.PARTY_ORDER.includes('jak') || g.PARTY_ORDER.push('jak'); g.MATS.foxtail = 3; g.BAG.push('foxtail'); g.enterDun(27, 700, 700, 1); }); await wait(600);
    await g_(() => window.__g.saveGame()); await p.reload(); await wait(2000);
    await g_(() => window.__g.continueGame()); await wait(2000);
    check(await g_(() => { const g = window.__g; return g.CH === 2 && g.SCENE === 'dun' && g.DUN.room === 27 && g.C2.jak && g.C2.lumaMet && g.PARTY_ORDER.includes('jak') && g.MATS.foxtail === 3; }), 'Chapter 2 should save and continue where Lum was, with Jak, Sage Luma met and the satchel');
  },
  async 'learn-potency'(p) {
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.WB10.st = 2; g.chPlaytestBreezeway(); g.C2.potency = 0; g.C2.maiGlimpse = 1; window.__calmT = setInterval(() => g.DFOES.forEach(f => f.calm = 99), 50); g.enterDun(32, 840, 515, 1); }); await wait(600);   // the ruins' foes stay calm for this walk-through
    await g_(() => window.__g.NEAR.onInteract()); await wait(1500);
    check(await g_(() => window.__g.DUN.room === 33), 'the end of the ruins tunnel should lead to room 2 (the hydra room, 33)');
    await g_(() => { const g = window.__g; g.lum.x = 770; g.lum.y = 625; }); await wait(600);
    await p.screenshot({ path: path.join(SHOTS, `ruins-room2-${vp}.png`) });
    await g_(() => window.__g.NEAR.onInteract()); await wait(400);
    check(await g_(() => window.__g.DLG.active && /alchemist/.test(window.__g.DLG.lines[0][1])), 'Lum should read the old book');
    await g_(() => { const g = window.__g; g.DLG.active = false; g.DLG.onEnd && g.DLG.onEnd(); }); await wait(300);
    check(await g_(() => { const g = window.__g; return g.C2.potency && g.healRoll({ heal: [5, 7] }) >= 5; }), 'the book should teach Healing Potion Potency');
    check(await g_(() => window.__g.LEARN.text === 'Lum learned Healing Potion Potency!' && window.__g.LEARN.t < 4.2), 'learning should show the centred "Lum learned …!" banner');
    await wait(500); await p.screenshot({ path: path.join(SHOTS, `learn-banner-${vp}.png`) }); await wait(1200); await g_(() => { const g = window.__g; g.DLG.active = false; g.DLG.onEnd && g.DLG.onEnd(); }); await wait(300);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.lum.x = 470; g.lum.y = 548; }); await wait(600);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1500);
    check(await g_(() => window.__g.DUN.room === 34 && window.__g.dunFree(window.__g.lum.x, window.__g.lum.y)), 'the hydra room\'s left doorway should lead to room 3 (34)');
    await p.screenshot({ path: path.join(SHOTS, `ruins-room3-${vp}.png`) });
    await g_(() => { const g = window.__g; g.DLG.active = false; g.lum.x = 650; g.lum.y = 525; }); await wait(600);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1500);
    check(await g_(() => window.__g.DUN.room === 35 && window.__g.dunFree(window.__g.lum.x, window.__g.lum.y) && window.__g.dunFree(728, 515)), 'the crypt passage ahead should lead to room 4 (35), walkable to the far tunnel');
    await p.screenshot({ path: path.join(SHOTS, `ruins-room4-${vp}.png`) });
    await g_(() => { const g = window.__g; g.DLG.active = false; g.lum.x = 728; g.lum.y = 520; }); await wait(600);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1500);
    check(await g_(() => { const g = window.__g; return g.DUN.room === 36 && g.dunFree(g.lum.x, g.lum.y) && g.dunFree(412, 562) && g.dunFree(820, 530) && !g.dunFree(760, 574); }), 'the long hall should lead to room 5 (36): stairs and back gap reachable, the pool not');
    await p.screenshot({ path: path.join(SHOTS, `ruins-room5-${vp}.png`) });
    await g_(() => { const g = window.__g; g.DLG.active = false; g.lum.x = 815; g.lum.y = 532; }); await wait(600);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1500);
    check(await g_(() => { const g = window.__g; return g.DUN.room === 37 && g.dunFree(g.lum.x, g.lum.y) && !g.dunFree(750, 590); }), 'the gap in room 5 should lead to room 6 (37), with the pool not walkable');
    await p.screenshot({ path: path.join(SHOTS, `ruins-room6-${vp}.png`) });
    await g_(() => { window.__g.DLG.active = false; window.__g.C2.potency = 0; });
  },
  async 'wraith-lord'(p) {
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.WB10.st = 2; g.chPlaytestBreezeway(); g.C2.serpentPouch = 0; g.C2.wraithBeat = 0; g.enterDun(37, 880, 660, 1); }); await wait(900);
    await g_(() => window.__g.ruinsSkeleton()); await wait(1800);
    check(await g_(() => window.__g.DLG.active && /Prepare to join the dead/.test(window.__g.DLG.lines[0][1]) && !window.__g.BAG.includes('serpentpouch')), 'touching the skeleton should wake the Wraith Lord (no pouch yet)');
    await g_(() => { const g = window.__g; g.DLG.active = false; g.DLG.onEnd && g.DLG.onEnd(); }); await wait(2500);
    check(await g_(() => window.__g.BATTLE.on && window.__g.BATTLE.foes[0].type === 'glord'), 'the Wraith Lord should attack');
    await p.screenshot({ path: path.join(SHOTS, `wraith-lord-${vp}.png`) });
    // losing: Lum wakes healed at room 6's way in, and the skeleton can wake it again
    await g_(() => { const g = window.__g, B = g.BATTLE; for (const h of B.heroes) { g.HEROES[h.id].hp = 0; h.ko = 1; } B.phase = 'lose'; B.t = 0; B.ending = 0; }); await wait(4500);
    check(await g_(() => { const g = window.__g; return !g.BATTLE.on && g.DUN.room === 37 && Math.abs(g.lum.x - 880) < 40 && g.HEROES.lum.hp === g.HEROES.lum.maxHp && g.RL6.t < 0 && !g.C2.wraithBeat; }), 'losing to the Wraith Lord should restart Lum healed at the start of room 6');
    // winning gives the pouch
    await g_(() => { window.__g.DLG.active = false; window.__g.ruinsSkeleton(); }); await wait(1800);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.DLG.onEnd && g.DLG.onEnd(); }); await wait(2500);
    await g_(() => { const B = window.__g.BATTLE; for (const f of B.foes) f.hp = 0; B.phase = 'win'; B.t = 0; B.rewarded = 0; }); await wait(1500);
    for (let i = 0; i < 20 && await g_(() => window.__g.BATTLE.on); i++) { await p.keyboard.press('Space'); await wait(300); }
    await wait(1200); for (let i = 0; i < 4 && await g_(() => window.__g.DLG.active); i++) { await p.keyboard.press('Enter'); await wait(400); }
    await wait(500);
    check(await g_(() => window.__g.C2.wraithBeat && window.__g.BAG.includes('serpentpouch')), 'beating the Wraith Lord should give the Serpentskin Pouch');
    await p.screenshot({ path: path.join(SHOTS, `wraith-lord-${vp}.png`) });
  },
  async 'island-ruins'(p) {
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.WB10.st = 2; g.chPlaytestIsle(); window.__calmT = setInterval(() => { g.DFOES.forEach(f => { f.calm = 99; f.x = -999; }); g.THFOES.forEach(f => { if (f.isl) f.calm = 99; }); }, 30); });   // room 5's foes and the island ghosts stay out of the way
    await wait(900);
    check(await g_(() => { const g = window.__g; return g.SCENE === 'dun' && g.DUN.room === 36 && g.jak2In(); }), 'the Island Ruins playtest should start in underground ruins room 5 with Jak');
    await g_(() => { const g = window.__g; g.lum.x = 412; g.lum.y = 575; }); await wait(600);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1800);
    check(await g_(() => { const g = window.__g; return g.SCENE === 'thorn' && g.inIS() && g.isFree(g.lum.x, g.lum.y); }), 'the stairs in room 5 should lead up to the Island Ruins');
    check(await g_(() => window.__g.THFOES.filter(f => f.isl && f.kind === 'ghost').length === 4), 'four ghosts should drift over the Island Ruins');
    await wait(1500); await p.screenshot({ path: path.join(SHOTS, `island-ruins-${vp}.png`) });
    for (const [x, y, top, what] of [[1400, 1230, 1110, 'the old font'], [560, 1170, 1060, 'the chapel'], [1250, 830, 730, 'a broken statue']]) {
      await g_(([x, y]) => { const g = window.__g; g.lum.x = g.ISX + x; g.lum.y = g.ISY + y; }, [x, y]); await wait(200);
      await p.keyboard.down('ArrowUp'); await wait(1600); await p.keyboard.up('ArrowUp'); await wait(100);
      check(await g_((top) => window.__g.lum.y - window.__g.ISY > top - 15, top), `Lum walked through ${what} on the island`);
    }
    await g_(() => { const g = window.__g; g.lum.x = g.ISX + g.IS_DOOR.x; g.lum.y = g.ISY + g.IS_DOOR.y + 20; }); await wait(600);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1500);
    check(await g_(() => window.__g.SCENE === 'dun' && window.__g.DUN.room === 36), 'the island entrance should lead back down to room 5');
  },
  async 'mai-seeds'(p) {
    // hints of Mai before the island: a pale figure in ruins room 4, the hydra's base, Sage Luma's pause; the island's inspect spots tell of the four heroes and a faint voice answers
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    const end = async () => { for (let i = 0; i < 8; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; g.DLG.onEnd && g.DLG.onEnd(); }); await wait(200); } };
    const all = () => g_(() => window.__g.DLG.lines.map(l => l[0] + ': ' + l[1]).join(' | '));
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); }); await wait(1200); await g_(() => window.__g.chPlaytestIsle()); await wait(800);
    await g_(() => { const g = window.__g; g.C2.jak = 1; g.C2.maiGlimpse = 0; g.DFOES.forEach(f => { f.calm = 99; f.x = -999; }); g.enterDun(35, 660, 700, -1); setInterval(() => g.DFOES.forEach(f => { f.calm = 99; f.x = -999; }), 30); }); await wait(2600);
    await p.screenshot({ path: path.join(SHOTS, `mai-glimpse-${vp}.png`) });
    for (let i = 0; i < 60 && !await g_(() => window.__g.C2.maiGlimpse); i++) await wait(150); await wait(200);
    { const t = await all(); check(/spirits are unable to rest/.test(t), 'a pale figure should appear in ruins room 4 and Lum should notice: ' + t); } await end();
    check(await g_(() => window.__g.C2.maiGlimpse === 1), 'the glimpse of Mai should only happen once');
    await g_(() => window.__g.hydraBase()); await wait(200); check(/Figures are carved/.test(await all()), "the hydra's base should show the four figures"); await end();
    for (let i = 0; i < 4; i++) {
      await g_((i) => window.__g.isInspect(i), i); await wait(200);
      const t = await all(); check(/\?\?\?:/.test(t) && t.split('|').length >= 2, `inspect spot ${i} should tell more and a faint voice should answer: ${t}`); await end();
    }
    await g_(() => { const g = window.__g; g.C2.lumaMet = 0; g.C2.maiJoined = 0; g.lumaTalk(); }); await wait(200);
    check(/She who still lingers/.test(await all()), 'Sage Luma should pause over someone at the ruins'); await end();
  },
  async 'spellbook-moves'(p) {
    // the spellbook as a book: party tabs on top, spine and page edges, and a Moves page for each hero (Lum's powders, Jak's trap, combos, guard)
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); }); await wait(1000);
    await g_(() => { const g = window.__g; g.C2.jak = 1; g.PARTY_ORDER.includes('jak') || g.PARTY_ORDER.push('jak'); g.openMenu(); g.MENU.page = 'char'; g.MENU.tab = 'bag'; g.MENU.who = 'lum'; }); await wait(700);
    await p.screenshot({ path: path.join(SHOTS, `spellbook-book-${vp}.png`) });
    for (const who of ['lum', 'jak', 'amroth']) {
      await g_(w => { const g = window.__g; g.MENU.page = 'moves'; g.MENU.tab = 'moves'; g.MENU.who = w; }, who); await wait(300);
      await p.screenshot({ path: path.join(SHOTS, `spellbook-moves-${who}-${vp}.png`) });
    }
    check(await g_(() => window.__g.MENU.hits.length > 4), 'the spellbook should have tappable tabs');
    // satchel with an item open: on the phone the card sits under the grid instead of covering it
    await g_(() => { const g = window.__g; g.MENU.page = 'bag'; g.MENU.tab = 'bag'; g.MENU.who = 'lum'; const i = g.BAG.findIndex(b => g.ITEMS[b] && g.ITEMS[b].kind !== 'mat'); g.MENU.sel = { kind: 'bag', i }; }); await wait(300);
    await p.screenshot({ path: path.join(SHOTS, `spellbook-satchel-card-${vp}.png`) });
    await g_(() => { window.__g.MENU.sel = null; window.__g.MENU.page = 'char'; }); await wait(200);
    await g_(() => window.__g.closeMenu()); await wait(400);
  },
  async 'carry'(p) {
    // what the party owns at the end of a chapter carries into the next (key items and departed heroes' gear stay behind); Weapons and Armor tabs; the satchel size grows
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    const end = async () => { for (let i = 0; i < 8; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; const cb = g.DLG.onEnd; g.DLG.onEnd = null; cb && cb(); }); await wait(250); } };
    const keep = await g_(() => localStorage.getItem('lums-magic-shop-progress') ?? null);
    await g_(() => { const g = window.__g, k = Object.keys(localStorage).find(k => /prog/i.test(k)); const p = g.readProg(); p.carry = { ch1: { bag: ['potion', 'potion', 'demonstone', 'foxboots'], mats: { duskberry: 3 }, powders: { frost: 9 }, gear: { lum: { main: 'crystalpouch', charm: 'foxtails' }, spar: { main: 'sparsword', chest: 'foxsuit' } }, cap: 10 } }; localStorage.setItem(k || 'lums-magic-shop-progress', JSON.stringify(p)); });
    await g_(() => { const g = window.__g; g.startChapter2(); g.applyCarry('ch1', 'ch2'); }); await wait(800);
    const r = await g_(() => { const g = window.__g; return { bag: g.BAG.slice(), main: g.PARTY.lum.main, cap: g.SATCAP, frost: g.POWDERS.frost, dusk: g.MATS.duskberry || 0 }; });
    check(r.main === 'crystalpouch', 'Lum should still hold the Foxfire Pouch from Chapter 1: ' + r.main);
    check(r.bag.includes('foxboots') && r.bag.includes('foxsuit'), 'carried gear should be in the satchel: ' + r.bag);
    check(!r.bag.includes('sparsword') && !r.bag.includes('demonstone'), "Spar's sword and key items should stay behind: " + r.bag);
    check(r.cap === 10 && r.frost >= 9 && r.dusk >= 3, 'satchel size, powders and ingredients should carry: ' + JSON.stringify(r));
    // tabs: weapons and armour each in their own tab
    await g_(() => { const g = window.__g; g.c2Skip(); }); await wait(800); await end();
    await g_(() => { const g = window.__g; g.openMenu(); g.MENU.page = 'bag'; g.MENU.tab = 'arm'; g.MENU.who = 'lum'; }); await wait(600);
    await p.screenshot({ path: path.join(SHOTS, `carry-armor-${vp}.png`) });
    check(await g_(() => window.__g.bagCat('foxsuit') === 'arm' && window.__g.bagCat('crystalpouch') === 'wpn' && window.__g.bagCat('potion') === 'bag'), 'items should sort into the right tabs');
    await g_(() => { const g = window.__g; g.MENU.tab = 'bag'; }); await wait(300);
    await p.screenshot({ path: path.join(SHOTS, `carry-satchel-${vp}.png`) });
    await g_(() => { const g = window.__g; g.closeMenu(); g.growSatchel(2); }); await wait(300);
    check(await g_(() => window.__g.SATCAP === 12), 'growSatchel should widen the satchel');
    // finishing a chapter remembers its things under that chapter; a replay of Chapter 3 uses only Chapter 2's
    await g_(() => { const g = window.__g, k = Object.keys(localStorage).find(k => /prog/i.test(k)); const p = g.readProg(); g.saveCarry('ch2', p); localStorage.setItem(k, JSON.stringify(p)); });
    check(await g_(() => { const c = window.__g.readProg().carry; return c.ch2 && c.ch2.cap === 12 && c.ch2.bag.includes('foxsuit'); }), 'finishing Chapter 2 should remember its things');
    await g_(() => { const g = window.__g; g.startChapter3(1); g.applyCarry('ch2', 'ch3'); }); await wait(800);
    const r3 = await g_(() => { const g = window.__g; return { bag: g.BAG.slice(), cap: g.SATCAP, n: g.BAG.filter(b => b === 'foxsuit').length + Object.values(g.PARTY).filter(P => Object.values(P).includes('foxsuit')).length }; });
    check(r3.n === 1 && r3.cap === 12, 'Chapter 3 should get Chapter 2\'s things once, with no copies: ' + JSON.stringify(r3));
    await g_(k => { const kk = Object.keys(localStorage).find(x => /prog/i.test(x)); if (k === null) localStorage.removeItem(kk); else localStorage.setItem(kk, k); }, keep);
  },
  async 'formation'(p) {
    // battle formation: a row tag on each hero's character page (Prologue and every chapter); front row hits harder with melee and takes more, back row the opposite; ranged is the same from either row
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    const end = async () => { for (let i = 0; i < 8; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; const cb = g.DLG.onEnd; g.DLG.onEnd = null; cb && cb(); }); await wait(250); } };
    await g_(() => { const g = window.__g; localStorage.removeItem('lum_form'); for (const k in g.FORM) delete g.FORM[k]; g.INTRO.on = false; g.INTRO.waiting = false; g.DLG.active = false; g.openMenu(); g.MENU.page = 'char'; }); await wait(700);
    await p.screenshot({ path: path.join(SHOTS, `formation-prologue-${vp}.png`) });
    // tap Cosmic's row tag: he moves to the back row
    const tag = await g_(() => { const g = window.__g, h = g.MENU.hits.find(h => h.w === 104 && h.h === 28); return h ? [g.MENU.ox + (h.x + h.w / 2) * g.MENU.S, g.MENU.oy + (h.y + h.h / 2) * g.MENU.S] : null; });
    check(!!tag, 'the row tag should be on the Prologue character page');
    await p.mouse.click(tag[0], tag[1]); await wait(400);
    check(await g_(() => window.__g.rowOf('cosmic') === 'back'), 'tapping the row tag should move Cosmic to the back row');
    await p.mouse.click(tag[0], tag[1]); await wait(300);
    check(await g_(() => window.__g.rowOf('cosmic') === 'front'), 'tapping again should bring him back to the front');
    await g_(() => window.__g.closeMenu()); await wait(400);
    await g_(() => window.__g.startChapter3(1)); await wait(2000); await end();
    await g_(() => { const g = window.__g; g.enterHome(); g.c3PartyJoins(); }); await wait(500); await end();
    { const a0 = await g_(() => [window.__g.AMR.x, window.__g.AMR.y]); await g_(() => { const g = window.__g; g.lum.x += 180; }); await wait(1500);
      check(await g_((a0) => Math.hypot(window.__g.AMR.x - a0[0], window.__g.AMR.y - a0[1]) > 40, a0), 'Amroth should walk with the party at home'); }
    // the first time the formed party reaches the cottage's front door, Alma says to grab items first
    await g_(() => { const g = window.__g; g.C3.grabT = 0; g.enterDun(21, 470, 640, 1); }); await wait(1200);
    check(await g_(() => { const g = window.__g, d = g.DUNINT.find(d => d.x === 452 && d.y === 612); d.onInteract(); return g.DLG.active && /make sure we have everything we need/.test(g.DLG.lines[0][1]) && g.SCENE === 'dun'; }), "Alma should say to grab some items at the front door");
    await end();
    // in the basement the party never walks into the furniture: Lum walks along the table's front and the others stay out of it
    await g_(() => { const g = window.__g; g.C2.basement = 1; g.enterDun(21, 690, 640, 1); }); await wait(900);
    await g_(() => { const g = window.__g; g.DUNINT.find(d => d.x === 695 && d.y === 610).onInteract(); }); await wait(1600);
    check(await g_(() => { const g = window.__g; return g.DUNX.room === 23 && g.dunFree(g.lum.x, g.lum.y) && Math.abs(g.lum.x - 262) < 30 && g.lum.y < 600; }), 'the bookshelf should lead to the foot of the basement ladder');
    await p.screenshot({ path: path.join(SHOTS, `ch3-basement-${vp}.png`) });
    check(await g_(async () => { const g = window.__g; let bad = 0; const pts = [[400, 720], [1000, 720], [1150, 690], [600, 720], [300, 600]];
      for (const [x, y] of pts) { for (let k = 0; k < 40; k++) { g.lum.x += Math.sign(x - g.lum.x) * Math.min(6, Math.abs(x - g.lum.x)); g.lum.y += Math.sign(y - g.lum.y) * Math.min(6, Math.abs(y - g.lum.y)); await new Promise(r => setTimeout(r, 16)); if (!g.dunFree(g.AMR.x, g.AMR.y)) bad++; } }
      return bad < 3; }), 'Amroth should not walk through the basement furniture');
    await p.screenshot({ path: path.join(SHOTS, `ch3-basement-walk-${vp}.png`) });
    const m = await g_(() => { const g = window.__g, r = {}; r.ranges = ['lum', 'amroth', 'spar', 'alma'].map(g.heroRange).join(); g.setRow('amroth', 'front'); r.af = g.rowDeal('amroth', 4); r.at = g.rowTake('amroth', 4); g.setRow('amroth', 'back'); r.ab = g.rowDeal('amroth', 4); r.abt = g.rowTake('amroth', 4); g.setRow('lum', 'front'); r.lf = g.rowDeal('lum', 4); g.setRow('lum', 'back'); r.lb = g.rowDeal('lum', 4); r.lbt = g.rowTake('lum', 4); g.setRow('amroth', 'front'); return r; });
    check(m.ranges === 'ranged,melee,melee,melee', 'Lum should be ranged, the sword fighters melee: ' + m.ranges);
    check(m.af === 5 && m.at === 5 && m.ab === 3 && m.abt === 3, 'front row should deal and take more, back row less: ' + JSON.stringify(m));
    check(m.lf === 4 && m.lb === 4 && m.lbt === 3, 'ranged damage should not change with the row, but a back-row hero still takes less: ' + JSON.stringify(m));
    await g_(() => { const g = window.__g; g.openMenu(); g.MENU.page = 'char'; g.MENU.who = 'alma'; }); await wait(600);
    await p.screenshot({ path: path.join(SHOTS, `formation-ch3-${vp}.png`) });
    for (const id of ['lum', 'amroth', 'alma', 'spar']) { await g_(id => { const g = window.__g; g.MENU.who = id; g.MENU.tab = 'bag'; }, id); await wait(400); await p.screenshot({ path: path.join(SHOTS, `doll-${id}-${vp}.png`) }); }
    await g_(() => { const g = window.__g; const i = g.BAG.indexOf('woodsword'); g.MENU.who = 'spar'; g.MENU.sel = { kind: 'slot', slot: 'main' }; }); await wait(400);
    await p.screenshot({ path: path.join(SHOTS, `formation-weapon-card-${vp}.png`) });
    await g_(() => { const g = window.__g; g.MENU.sel = null; g.closeMenu(); g.setRow('spar', 'back'); }); await wait(400);
    await g_(() => window.__g.startEncounter({ kind: 'goblin', scene: 'thorn', x: 0, y: 0, s: 1, pack: 2, calm: 0 }, 'normal'));
    for (let i = 0; i < 60; i++) { await wait(150); if (await g_(() => window.__g.BATTLE.phase) === 'heroMenu') break; }
    await wait(1800);
    const xs = await g_(() => Object.fromEntries(window.__g.BATTLE.heroes.map(h => [h.id, Math.round(h.x)])));
    check(Math.min(xs.amroth) > Math.max(xs.lum, xs.alma, xs.spar), 'front-row heroes should stand nearer the foes: ' + JSON.stringify(xs));
    await p.screenshot({ path: path.join(SHOTS, `formation-battle-${vp}.png`) });
    await g_(() => { localStorage.removeItem('lum_form'); const g = window.__g; for (const k in g.FORM) delete g.FORM[k]; });
  },
  async 'prologue-bed-touch'(p) {
    // in the Prologue, walking into any side of Cosmic's bed pops up "Rest for the night?"
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => { const g = window.__g; g.INTRO.on = false; g.INTRO.waiting = false; g.DLG.active = false; }); await wait(500);
    for (const [x, y] of [[740, 620], [1100, 680], [900, 740]]) {
      await g_(([x, y]) => { const g = window.__g; g.CHOICE.on = false; g.enterBedroom(); g.becomeCosmic(1240, 700, -1); }, [x, y]); await wait(300);
      check(await g_(() => !window.__g.CHOICE.on), 'no prompt away from the bed');
      await g_(([x, y]) => { const g = window.__g; g.lum.x = x; g.lum.y = y; }, [x, y]); await wait(300);
      check(await g_(() => window.__g.CHOICE.on && /Rest/.test(window.__g.CHOICE.q)), `touching the bed at ${x},${y} should ask to rest`);
    }
    await wait(1500); await p.screenshot({ path: path.join(SHOTS, `prologue-bed-touch-${vp}.png`) });
    await g_(() => { window.__g.CHOICE.on = false; });
  },
  async 'king-praise'(p) {
    // after the Slug King, Lum is impressed and sends Cosmic looking for more hiding places in the garden (once)
    await p.evaluate(() => { const g = window.__g; g.INTRO.on = false; g.INTRO.waiting = false; g.DLG.active = false; g.enterShop(); }); await wait(800);
    const a = await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.STATS.kingSlain = 1; g.lumTalk(); return g.DLG.lines.map(l => l[1]).join(' '); });
    check(/impressed/.test(a) && /hiding places/.test(a), 'Lum should praise Cosmic for the Slug King: ' + a);
    const b = await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.DLG.onEnd && g.DLG.onEnd(); g.DLG.active = false; g.lumTalk(); return g.DLG.lines.map(l => l[1]).join(' '); });
    check(!/impressed/.test(b), 'the praise should only play once');
  },
  async 'jak-door-gone-fishing'(p) {
    // Jak's islet house is locked ("Gone Fishing") until Sage Luma has told Lum not to go alone; she mentions a trapper in town
    const g_ = (f, a) => p.evaluate(f, a);
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); }); await wait(1000);
    await g_(() => { const g = window.__g; g.WB10.st = 2; g.chPlaytestBreezeway(); Object.assign(g.C2, { lumaMet: 0, jak: 0 }); setInterval(() => g.THFOES.forEach(f => f.calm = 99), 50); g.enterBreezevale(); }); await wait(1200);
    const door = () => g_(() => { const g = window.__g, h = g.BVHOUSES[4], x = g.BVX + g.bvDoorX(h), d = g.THINTS().find(o => o.door && Math.abs(o.x - x) < 2); g.DLG.active = false; const sc = g.SCENE; d.onInteract(); return { sc, quip: g.lum.quip || '', dlg: g.DLG.active ? g.DLG.lines[0][1] : '' }; });
    const r = await door(); check(/Gone Fishing/.test(r.quip + r.dlg), 'Jak\'s door should be locked with "Gone Fishing": ' + JSON.stringify(r));
    const l = await g_(() => { const g = window.__g; g.DLG.active = false; g.lumaTalk(); return g.DLG.lines.map(x => x[1]).join(' '); });
    check(/trapper/.test(l), 'Sage Luma should mention a trapper in town');
    await g_(() => { const g = window.__g; g.DLG.active = false; g.DLG.onEnd && g.DLG.onEnd(); g.DLG.active = false; g.lum.quip = ''; });
    const lj = await g_(() => { const g = window.__g; g.DLG.active = false; const s = { m: g.C2.lumaMet, j: g.C2.jak }; Object.assign(g.C2, { lumaMet: 1, jak: 1 }); g.lumaTalk(); const t = g.DLG.lines.map(x => x[1]).join(' '); g.DLG.active = false; Object.assign(g.C2, { lumaMet: s.m, jak: s.j }); return t; });
    check(/Jak/.test(lj) && /careful/i.test(lj) && !/alone/.test(lj), 'with Jak along, Sage Luma should thank him and say to be careful, not warn against going alone: ' + lj);
    const r2 = await door(); check(!/Gone Fishing/.test(r2.quip + r2.dlg), 'Jak\'s door should open after meeting Sage Luma');
    await wait(900);
  },
  async 'settings'(p) {
    // the gear button opens Settings (music, sound, text speed, skip seen dialogue); the game pauses under it; a conversation read once can be skipped
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); }); await wait(1000);
    const W = p.viewportSize().width;
    await p.mouse.click(W - 68, 28); await wait(400);
    check(await g_(() => window.__g.SETUI.on), 'the gear button should open Settings');
    await p.screenshot({ path: path.join(SHOTS, `settings-open-${vp}.png`) });
    await g_(() => { const g = window.__g, h = g.SETUI.hits[14]; h.f(); }); await wait(100);   // text speed row: Fast
    check(await g_(() => window.__g.SET.text === 'fast'), 'tapping Fast should set the text speed');
    await g_(() => { window.__g.SET.text = 'normal'; window.__g.closeSettings(); }); await wait(200);
    check(await g_(() => !window.__g.SETUI.on && JSON.parse(localStorage.getItem('lum_settings')).text === 'normal'), 'settings should close and be saved');
    const r = await g_(() => { const g = window.__g, L = [['Lum', 'Skip test one.'], ['Lum', 'Skip test two.']]; let ended = 0; g.talk(L, false, () => {}); const first = g.canSkipDlg(); g.DLG.i = 2; g.dlgNext && 0; g.DLG.active = false; g.SEEN.add && 0; return first; });
    check(r === false, 'a new conversation should not offer Skip');
    const r2 = await g_(async () => { const g = window.__g, L = [['Lum', 'Seen line one.'], ['Lum', 'Seen line two.']]; g.talk(L, false, null); g.dlgSkip(); await new Promise(r => setTimeout(r, 50)); g.talk(L, false, null); const can = g.canSkipDlg(); let ended = 0; g.DLG.onEnd = () => { ended = 1; }; g.dlgSkip(); await new Promise(r => setTimeout(r, 50)); return { can, ended, active: g.DLG.active }; });
    check(r2.can && r2.ended, 'a conversation read before should offer Skip and skipping should finish it: ' + JSON.stringify(r2));
  },
  async 'ch3-opening'(p) {
    // Chapter 3: Sage Luma sends Lum to King Bramt in Noma; Jak's door is "Gone Fishing"; at Amroth's home the boy swings a wooden sword and Amroth asks Lum inside
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    const end = async () => { for (let i = 0; i < 8; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; const cb = g.DLG.onEnd; g.DLG.onEnd = null; cb && cb(); }); await wait(250); } };
    await g_(() => window.__g.startChapter3()); await wait(1500);
    check(await g_(() => window.__g.C3.narr === 0 && !window.__g.DLG.active), 'Chapter 3 should open on its narration, before any talk');
    await p.screenshot({ path: path.join(SHOTS, `ch3-narration-${vp}.png`) });
    for (let i = 0; i < 6; i++) { await g_(() => { const g = window.__g; if (g.C3.narr >= 0) { g.C3.na = 1; g.c3NarrNext(); } }); await wait(120); }
    check(await g_(() => window.__g.C3.narr === -1), 'tapping should move through the narration');
    await wait(1500); await p.screenshot({ path: path.join(SHOTS, `ch3-card-${vp}.png`) });
    await wait(2600); await p.screenshot({ path: path.join(SHOTS, `ch3-fadein-${vp}.png`) });
    await wait(1600);
    check(await g_(() => { const g = window.__g, v = g.roomView(), mid = 690; return Math.abs((g.WCAM.x - mid)) < 30; }), 'the camera should frame Lum and Sage Luma between them');
    await p.screenshot({ path: path.join(SHOTS, `ch3-framed-${vp}.png`) });
    const l = await g_(() => window.__g.DLG.active ? window.__g.DLG.lines.map(x => x[1]).join(' ') : '');
    check(/Noma/.test(l) && /King Bramt/.test(l), 'Sage Luma should send Lum to King Bramt in Noma: ' + l.slice(0, 80));
    await p.screenshot({ path: path.join(SHOTS, `ch3-luma-${vp}.png`) });
    // Sage Luma is Lum's size and turns to face her for the whole conversation
    await p.evaluate(() => { const g = window.__g, n = g.BVNPC.find(n => n.name === 'Sage Luma'); g.lum.x = n.x + 110; g.lum.y = n.y; });
    await wait(400); await p.screenshot({ path: path.join(SHOTS, `ch3-luma-beside-${vp}.png`) });
    check(await p.evaluate(() => { const g = window.__g, C2 = g.C2, before = [C2.serpentCharm, C2.serpentPouch, C2.taipan, !!g.WB10.chest].join();
      g.BAG.push('serpentcharm', 'taipanhat'); g.PARTY.lum.main = 'serpentpouch'; g.c3Ch2Pickups(); const after = [C2.serpentCharm, C2.serpentPouch, C2.taipan, C2.wraithBeat, C2.gsnakeBeat, !!g.WB10.chest].join();
      g.BAG.splice(g.BAG.indexOf('serpentcharm'), 1); g.BAG.splice(g.BAG.indexOf('taipanhat'), 1); g.PARTY.lum.main = null; g.c3Ch2Pickups();
      return before === '0,0,0,true' && after === '1,1,1,1,1,true'; }), 'Chapter 2 pickups should be findable in Chapter 3 only if Lum did not bring them');
    check(await p.evaluate(() => { const g = window.__g; g.bvMerchant(); const t = (g.CHOICE.opts || []).map(o => o[0]).join(); g.CHOICE.on = false; return !/Sea Bait|Snake Slippers/.test(t) && /Healing Potion/.test(t); }), 'the Chapter 3 merchant should not trade Sea Bait or Snake Slippers');
    await end(); await wait(300);
    check(await g_(() => { const g = window.__g; return g.C3.st === 2 && g.CH === 3 && /friends/.test(g.GOAL.text) && g.PARTY_ORDER.join() === 'lum'; }), 'after Sage Luma: task to ask friends, Lum alone');
    await g_(() => { const g = window.__g; setInterval(() => g.THFOES.forEach(f => f.calm = 99), 50); g.enterBreezevale(); }); await wait(900);
    const r = await g_(() => { const g = window.__g, h = g.BVHOUSES[4], x = g.BVX + g.bvDoorX(h), d = g.THINTS().find(o => o.door && Math.abs(o.x - x) < 2); g.DLG.active = false; g.lum.quip = ''; d.onInteract(); return (g.lum.quip || '') + (g.DLG.active ? g.DLG.lines[0][1] : ''); });
    check(/Gone Fishing/.test(r), "Jak's door should be locked in Chapter 3: " + r);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.enterHome(); const [x, y] = g.c3Pt(g.C3YARD.amr); g.lum.x = x - 200; g.lum.y = y + 40; g.cam.x = g.lum.x; g.cam.y = g.lum.y; }); await wait(1500);
    const a = await g_(() => window.__g.DLG.active ? window.__g.DLG.lines.map(x => x[1]).join(' ') : '');
    check(/better with a blade/.test(a), 'Amroth should talk about the boy when Lum walks up: ' + a.slice(0, 80));
    check(await g_(() => { const g = window.__g, [bx, by] = g.c3Pt(g.C3YARD.boy); return g.lum.x < bx - 50 && Math.abs(g.lum.y - by) < 20 && g.lum.face === 1; }), 'Lum should walk up to the left of Sariel and face Amroth');
    await p.screenshot({ path: path.join(SHOTS, `ch3-yard-${vp}.png`) });
    await g_(() => { const g = window.__g, i = g.DLG.lines.findIndex(l => l[0] === 'Sariel'); if (i >= 0) g.DLG.i = i; }); await wait(500); await p.screenshot({ path: path.join(SHOTS, `ch3-yard-sariel-${vp}.png`) });
    await end(); await wait(1200);
    check(await g_(() => window.__g.AMR.moving === 1 || window.__g.C3.walk === 1), 'Amroth should walk to the door');
    for (let i = 0; i < 30 && !await g_(() => window.__g.C3.amrIn && window.__g.C3.boy.mode === 'practice'); i++) await wait(250);
    check(await g_(() => { const g = window.__g; return g.C3.amrIn && g.C3.boy.mode === 'practice' && /inside/.test(g.GOAL.text) && g.hsHome2(); }), 'the boy should practice at the tree and Amroth go inside');
    await g_(() => { const g = window.__g, b = g.C3.boy; g.lum.x = b.x - 110; g.lum.y = b.y + 10; g.cam.x = g.lum.x; g.cam.y = g.lum.y; }); await wait(900); await p.screenshot({ path: path.join(SHOTS, `ch3-practice-tree-${vp}.png`) });
    await g_(() => { const g = window.__g, b = g.C3.boy; g.lum.x = b.x + 90; g.c3BoyTalk(); }); await wait(300);
    check(await g_(() => window.__g.C3.boy.face === 1), 'Sariel should turn to Lum when spoken to');
    for (let i = 0; i < 6 && await g_(() => window.__g.DLG.active); i++) { await g_(() => { const g = window.__g; g.DLG.active = false; const cb = g.DLG.onEnd; g.DLG.onEnd = null; cb && cb(); }); await wait(200); }
    await g_(() => { const g = window.__g, b = g.C3.boy; g.lum.x = b.x - 110; }); await wait(300);
    check(await g_(() => window.__g.C3.boy.face === 1 && window.__g.C3.boy.mode === 'practice'), 'after talking, Sariel should turn back to his tree');
    await p.screenshot({ path: path.join(SHOTS, `ch3-practice-${vp}.png`) });
    // inside: Amroth and Alma talk about the boy and the journey; a crash outside
    await g_(() => { const g = window.__g; g.enterDun(21, 690, 630, 1); }); await wait(1200);
    await g_(() => { const g = window.__g; g.c3AmrInside(); }); await wait(200);
    await g_(() => { const g = window.__g, i = g.DLG.lines.findIndex(l => l[0] === 'Alma'); if (i >= 0) g.DLG.i = i; }); await wait(500); await p.screenshot({ path: path.join(SHOTS, `ch3-inside-alma-${vp}.png`) });
    check(await g_(() => window.__g.ALMA.on && window.__g.ALMA.sit), 'Alma should be sitting in her chair for the inside talk');
    check(await g_(() => /Worldbind Gate/.test(window.__g.DLG.lines.map(x => x[1]).join(' ')) && /river/.test(window.__g.DLG.lines.map(x => x[1]).join(' '))), 'the inside talk should cover the boy and the river to the port');
    await end(); await wait(1500); await end(); await wait(300);
    check(await g_(() => { const g = window.__g; return g.C3.st === 5 && g.C3.felled && /outside/.test(g.GOAL.text); }), 'after the crash: see what happened outside');
    // outside: the felled trees, and all four set out together
    await g_(() => window.__g.leaveCottage()); await wait(400);
    check(await g_(() => { const g = window.__g, dx = g.HOMEX + g.HOME.cot.x + g.HOME.cot.door, dy = g.HOMEY + g.HOME.cot.y + 4; return Math.hypot(g.lum.x - dx, g.lum.y - dy) < 70 && Math.hypot(g.AMR.x - dx, g.AMR.y - dy) < 5 && g.AMR.a === 0 && g.ALMF.a < 1; }), 'Lum comes out of the front door first; Alma and Amroth are still inside');
    await p.screenshot({ path: path.join(SHOTS, `ch3-out-door-${vp}.png`) });
    for (let i = 0; i < 40 && !await g_(() => window.__g.AMR.a > 0); i++) await wait(100);
    check(await g_(() => { const g = window.__g; return g.ALMF.a === 1 && g.AMR.a > 0; }), 'then Alma and Amroth come out of the door after her');
    await p.screenshot({ path: path.join(SHOTS, `ch3-out-door2-${vp}.png`) });
    for (let i = 0; i < 80 && !await g_(() => window.__g.DLG.active); i++) await wait(200);
    check(await g_(() => { const g = window.__g, b = g.C3.boy, d = o => Math.hypot(o.x - b.x, o.y - b.y); return d(g.lum) < 200 && d(g.AMR) < 200 && d(g.ALMF) < 200; }), 'Lum, Alma and Amroth should walk over and stand round Sariel');
    console.log('circle', await g_(() => { const g = window.__g, r = o => [Math.round(o.x - g.HOMEX), Math.round(o.y - g.HOMEY)]; return JSON.stringify([r(g.lum), r(g.AMR), r(g.ALMF), r(g.C3.boy)]); }));
    check(await g_(() => /brought them down/.test((window.__g.DLG.lines || []).map(x => x[1]).join(' '))), 'Amroth should see the felled trees');
    await p.screenshot({ path: path.join(SHOTS, `ch3-felled-${vp}.png`) });
    await end(); await wait(400);
    check(await g_(() => { const g = window.__g; return g.PARTY_ORDER.join() === 'lum,amroth,alma,spar' && !g.C2.basement; }), 'the party should be Lum, Amroth, Alma and Spar (the basement opens from the bookshelf later)');
    await g_(() => { const g = window.__g; g.lum.x -= 160; }); await wait(900);
    await p.screenshot({ path: path.join(SHOTS, `ch3-party-walk-${vp}.png`) });
    // once the party has formed, the bookshelf left of the fireplace leads down to the basement, and the party comes along
    await g_(() => { window.__g.C2.basement = 1; window.__g.enterDun(21, 690, 630, 1); });   /* the bookshelf has been looked at (test basement-shelf covers that) */ await wait(700);
    await p.screenshot({ path: path.join(SHOTS, `ch3-bookshelf-${vp}.png`) });
    check(await g_(() => !!(window.__g.NEAR && window.__g.NEAR.door)), 'the bookshelf door should show in Chapter 3');
    await g_(() => window.__g.NEAR.onInteract()); await wait(1400);
    check(await g_(() => window.__g.DUNX.room === 23), 'the bookshelf should lead down to the basement in Chapter 3');
    await p.keyboard.down('ArrowRight'); await wait(1000); await p.keyboard.up('ArrowRight'); await wait(600);
    await p.screenshot({ path: path.join(SHOTS, `ch3-basement-${vp}.png`) });
    check(await g_(() => { const g = window.__g; return Math.hypot(g.ALMF.x - g.lum.x, g.ALMF.y - g.lum.y) < 400 && Math.hypot(g.C3.boy.x - g.lum.x, g.C3.boy.y - g.lum.y) < 400; }), 'Alma and Sariel should follow Lum down into the basement');
    // a battle with all four: Alma heals
    await g_(() => window.__g.startEncounter({ kind: 'spider', scene: 'thorn', x: 0, y: 0, s: 1, pack: 1, calm: 0, over: { hp: 60 } }, 'normal'));
    for (let i = 0; i < 60; i++) { await wait(150); if (await g_(() => window.__g.BATTLE.phase) === 'heroMenu') break; }
    check(await g_(() => window.__g.BATTLE.heroes.map(h => h.id).join(',')) === 'lum,amroth,alma,spar', 'all four should fight');
    await g_(() => { const g = window.__g, B = g.BATTLE; B.cur = 2; g.HEROES.lum.hp = 4; }); await wait(300);
    check(await g_(() => window.__g.menuOpts().map(o => o[1]).join(',').startsWith('Heal')), 'Alma should have Heal');
    await p.screenshot({ path: path.join(SHOTS, `ch3-battle-${vp}.png`) });
    const healed = await g_(async () => { const g = window.__g; g.chooseMenu(0); g.setTrap(g.BATTLE.tpick); await new Promise(r => setTimeout(r, 1400)); return g.HEROES.lum.hp; });   // the heal ring closes, then the heal lands
    check(healed > 4, 'Heal should mend the most hurt friend (Lum): ' + healed);
    // Sariel: Amroth's strength; his 5-star combo is a flaming sweep that burns every foe (Blazing Edge, the young boy's fire sheet)
    const sr = await g_(() => { const g = window.__g, B = g.BATTLE; B.phase = 'heroMenu'; B.cur = 3; g.C1X.comboS = 5; B.foes.forEach(f => { f.hp = f.max = 200; }); const name = g.HEROES.spar.name, opts = g.menuOpts().map(o => o[1]).join(','), atk = g.heroStats('spar').atk, amr = g.heroStats('amroth').atk; g.chooseMenu(0); return { name, opts, atk, amr, ph: B.phase }; });
    check(sr.name === 'Sariel' && /Cub's Fury/.test(sr.opts) && sr.atk === sr.amr && sr.ph === 'aflurry', 'Sariel (still a boy) should hit like Amroth and use Cub\'s Fury: ' + JSON.stringify(sr));
    await wait(450); await p.screenshot({ path: path.join(SHOTS, `ch3-sariel-flame-${vp}.png`) });
    const cf = await g_(async () => { const g = window.__g, B = g.BATTLE; await new Promise(r => setTimeout(r, 900)); return { hit: B.foes.filter(f => f.hp < 200).length, n: B.foes.length }; });
    /* Cub's Fury needs taps, so its hits are checked in test sariel-battle */
    await wait(400); await p.screenshot({ path: path.join(SHOTS, `ch3-heal-${vp}.png`) });
  },
  async 'kappa-statue'(p) {
    // the stone Kappa by the river on Evermist Ridge (26o): inspect it, pour the Stonebane Elixir, it wakes as a blue Kappa and fights; beaten, it drops the Kappa Saucer
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    const end = async () => { for (let i = 0; i < 10; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; const cb = g.DLG.onEnd; g.DLG.onEnd = null; cb && cb(); }); await wait(300); } };
    await g_(() => window.__g.startChapter3(1)); await wait(2000); await end();
    await g_(() => { const g = window.__g; g.enterHome(); g.c3PartyJoins(); setInterval(() => g.THFOES.forEach(f => f.calm = 99), 50); }); await wait(500); await end();
    await g_(() => { const g = window.__g; g.enterER(false); g.C3.erIn = 1; g.ERS.nib = 3; }); await wait(800); await end();
    await g_(() => { const g = window.__g; g.ERT.t = 99; g.WEVENT.on = false; g.lum.x = g.ERX + 3060; g.lum.y = g.ERY + 2110; g.lum.dir = 'side'; g.lum.face = -1; g.cam.x = g.lum.x; g.cam.y = g.lum.y - 50; g.resetAmrFollow && g.resetAmrFollow(); }); await wait(1500);
    await wait(1500);   // the canvas itself, read at the end of a frame (the page screenshot can lag behind a teleport here)
    { const d = await g_(() => new Promise(r => requestAnimationFrame(() => setTimeout(() => r(document.getElementById('c').toDataURL('image/png')), 0)))); fs.writeFileSync(path.join(SHOTS, `kappa-statue-${vp}.png`), Buffer.from(d.split(',')[1], 'base64')); }
    check(await g_(() => window.__g.KST.st === 0 && !window.__g.erFree(window.__g.ERX + 2935, window.__g.ERY + 2018)), 'a solid stone Kappa stands on the river bank');
    await g_(() => window.__g.kstatInspect()); await wait(300); await end();
    check(await g_(() => window.__g.CHOICE.on && /Stonebane/.test(window.__g.CHOICE.q)), 'Amroth asks to use the Stonebane Elixir');
    await g_(() => { const g = window.__g; g.CHOICE.on = false; g.CHOICE.opts[0][1](); });
    for (let i = 0; i < 40 && !await g_(() => window.__g.KST.st >= 2); i++) await wait(200);
    check(await g_(() => window.__g.KST.st >= 2), 'Amroth walks up to the statue');
    await wait(1400); await p.screenshot({ path: path.join(SHOTS, `kappa-statue-elixir-${vp}.png`) });
    for (let i = 0; i < 20 && !await g_(() => window.__g.KST.st >= 3); i++) await wait(200);
    await wait(400); await p.screenshot({ path: path.join(SHOTS, `kappa-statue-awake-${vp}.png`) }); await end(); await wait(2500);
    check(await g_(() => window.__g.BATTLE.on && window.__g.BATTLE.kappaBlue === 1 && window.__g.BATTLE.foes.some(f => f.type === 'kappa')), 'the blue Kappa attacks');
    await wait(500); await p.screenshot({ path: path.join(SHOTS, `kappa-statue-battle-${vp}.png`) });
    for (const [ph, t] of [['foeWind', .45], ['foeLeap', .2], ['foeRegrow', .3]]) { await g_(([ph, t]) => { const B = window.__g.BATTLE; B.foeI = B.foes.findIndex(f => f.type === 'kappa'); const f = B.foes[B.foeI]; f.tgt = B.heroes[0]; B.phase = ph; B.t = t; B.leapD = 99; }, [ph, t]); await wait(60); await p.screenshot({ path: path.join(SHOTS, `kappa-pose-${ph}-${vp}.png`) }); }
    // the Lucky Shroom charm (the Rock Dragon's drop): a hit from its wearer can put the foe to sleep
    check(await g_(() => { const g = window.__g, B = g.BATTLE, f = B.foes.find(x => !x.dead); const i = B.heroes.findIndex(h => h.id === 'lum'); const old = g.PARTY.lum.charm, oc = B.cur, r = Math.random, ph = B.phase, hp = f.hp, sk = f.skip;
      g.PARTY.lum.charm = 'luckyshroom'; B.cur = i; B.phase = 'pause'; Math.random = () => 0; g.hurtFoe(f, 1); const ok = f.skip === 1 && f.drowsy === 1;
      Math.random = r; g.PARTY.lum.charm = old; B.cur = oc; B.phase = ph; f.hp = hp; f.skip = sk; f.drowsy = 0; return ok && g.FOE_TYPES.rockdragon.drop === 'luckyshroom'; }), 'the Lucky Shroom puts a foe to sleep, and the Rock Dragon drops it');
    await g_(() => { const g = window.__g; for (const f of g.BATTLE.foes) { f.hp = 0; f.dead = .001; } g.BATTLE.phase = 'win'; g.BATTLE.t = 0; }); await wait(6000);
    for (let i = 0; i < 6; i++) { await g_(() => { const g = window.__g; if (g.BATTLE.on) { g.BATTLE.t = 99; } }); await p.mouse.click(200, 400); await wait(800); }
    await end(); await wait(800); await end();
    check(await g_(() => window.__g.C3.kappa2Beat === 1 && window.__g.BAG.includes('kappasaucer') && window.__g.KST.st === 6), 'beaten, it drops the Kappa Saucer');
    check(await g_(() => { const g = window.__g; g.C3.uhMorning = 1; g.C3.uhHist2 = 0; g.uhHistTalk(); const t = (g.DLG.lines || []).map(l => l[1]).join(' '); g.DLG.active = false; return g.C3.uhHist2 === 1 && /You found one/.test(t) && /consider trading/.test(t); }), 'the morning after, already holding Kappa proof, the historian goes straight to the trade');
    check(await g_(() => { const g = window.__g; g.C3.uhHist2 = 1; g.uhHistTalk(); return g.uhKappaProof() === 'kappasaucer' && g.DLG.active; }), 'the historian is shown the Kappa Saucer');
    await wait(300); await p.screenshot({ path: path.join(SHOTS, `kappa-saucer-${vp}.png`) }); await end();
    await g_(() => { const g = window.__g; g.DLG.active = false; g.uhRoomTrade('kappasaucer'); }); await end(); await wait(600);
    check(await g_(() => { const g = window.__g; return g.C3.uhRoom === 1 && g.BAG.includes('kappasaucer') && g.GOAL.text === 'Check in at the ticket office'; }), 'he keeps the saucer with the party and gives up his room on the ship');
    await p.screenshot({ path: path.join(SHOTS, `kappa-room-${vp}.png`) });
    // with the room, the captain sends them to check in; the ticket clerk checks them in and asks if they're ready to board; yes: they walk from the ticket office to the ship, talking, and Chapter 3 ends
    check(await g_(() => { const g = window.__g; g.DLG.active = false; g.CHOICE && (g.CHOICE.on = false); g.uhCapTalk(); const t = (g.DLG.lines || []).map(l => l[1]).join(' '); g.DLG.active = false; return /ticket office/.test(t) && !g.C3.done; }), 'with the room, the captain sends them to check in at the ticket office');
    await g_(() => { const g = window.__g; g.uhBoothTalk(); }); for (let i = 0; i < 4; i++) { await end(); await wait(300); }
    check(await g_(() => window.__g.CHOICE.on && /prepared to board/.test(window.__g.CHOICE.q)), 'the ticket clerk asks "Are you prepared to board the ship?"');
    await g_(() => { const g = window.__g; g.CHOICE.on = false; g.uhBoardStart(); }); await wait(2500);
    const p0 = await g_(() => [window.__g.lum.x, window.__g.lum.y]); await wait(1500);
    check(await g_(p0 => { const g = window.__g; return g.UHBOARD.on && !g.DLG.active && Math.hypot(g.lum.x - p0[0], g.lum.y - p0[1]) > 20; }, p0), 'the party walk toward the ship first, no speeches yet');
    await p.screenshot({ path: path.join(SHOTS, `ch3-board-walk-${vp}.png`) });
    {const fr = await g_(() => new Promise(res => { const g = window.__g, seen = new Set(); let k = 0; const tick = () => { if (/^walk/.test(g.lum.state)) seen.add(g.lum.fi); if (++k < 40) requestAnimationFrame(tick); else res(seen.size); }; tick(); }));
     check(fr >= 3, 'Lum plays her walk while the scene walks her to the ship: ' + fr + ' frames');}
    {const flips = await g_(() => new Promise(res => { const g = window.__g, F = [g.AMR, g.ALMF, g.C3.boy], last = F.map(f => f.moving), n = F.map(() => 0); let k = 0; const tick = () => { F.forEach((f, i) => { if (f.moving !== last[i]) { n[i]++; last[i] = f.moving; } }); if (++k < 90) requestAnimationFrame(tick); else res(n); }; requestAnimationFrame(tick); }));
     check(flips.every(x => x <= 1), 'Amroth, Alma and Sariel walk smoothly behind Lum, never flickering between walking and standing: ' + flips.join(','));}
    for (let i = 0; i < 50 && !await g_(() => window.__g.DLG.active); i++) await wait(400);
    await wait(600);
    check(await g_(() => { const g = window.__g, X = g.UHX, Y = g.UHY, P = { lum: g.lum, amr: g.AMR, alma: g.ALMF, boy: g.C3.boy }; return g.DLG.active && g.UH_BOARD_LINE.every(([w, x, y]) => Math.hypot(P[w].x - X - x, P[w].y - Y - y) < 6 && P[w].face === 1 && P[w].dir === 'side'); }), 'the party line up along the dock\'s right edge, all facing the ship, for their speeches');
    await p.screenshot({ path: path.join(SHOTS, `ch3-board-line-${vp}.png`) });
    for (let i = 0; i < 60 && !await g_(() => window.__g.C3.done === 1); i++) { await end(); await wait(400); }
    await wait(400);
    check(await g_(() => { const g = window.__g; return [g.lum, g.AMR, g.ALMF, g.C3.boy].every(f => f.face === 1 && f.dir === 'side'); }), 'everyone keeps facing the ship as the scene fades out');
    await wait(1100);
    check(await g_(() => window.__g.C3.done === 1 && window.__g.RESULTS.ch === 'ch3' && window.__g.C1RES.t > 0), 'at the ship Chapter 3 ends and its results card shows');
    await wait(6000); await p.screenshot({ path: path.join(SHOTS, `ch3-results-${vp}.png`) });
    check(await g_(() => { const K = window.__g.RESCH.ch3.keep; return K(3).id === 'shroomsprout' && K(4).id === 'shroompendant' && K(5).id === 'shroomgold' && !K(2); }), 'Chapter 3 gives a Lucky Shroom keepsake for 3, 4 and 5 stars');
  },
  async 'kappa-dock'(p) {
    // the green Kappa in Undara Harbor (26r): faint in the water above the dock; standing still near it for 4 s it leaps onto the dock and attacks; beaten it leaves the Kappa Soles
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    const end = async () => { for (let i = 0; i < 10; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; const cb = g.DLG.onEnd; g.DLG.onEnd = null; cb && cb(); }); await wait(300); } };
    await g_(() => window.__g.startChapter3(1)); await wait(2000); await end();
    await g_(() => { const g = window.__g; g.enterHome(); g.c3PartyJoins(); }); await wait(500); await end();
    await g_(() => { const g = window.__g; g.C3.uhIn = 1; g.enterUH(); }); await wait(800); await end();
    await g_(() => { const g = window.__g; g.WEVENT.on = false; g.lum.x = g.UHX + 2990; g.lum.y = g.UHY + 620; g.lum.dir = 'up'; g.cam.x = g.lum.x; g.cam.y = g.lum.y - 50; g.UKP.t = 0; g.resetAmrFollow && g.resetAmrFollow(); }); for (let i = 0; i < 24; i++) { await g_(() => { window.__g.UKP.t = 0; }); await wait(500); }
    { const d = await g_(() => new Promise(r => requestAnimationFrame(() => setTimeout(() => r(document.getElementById('c').toDataURL('image/png')), 0)))); fs.writeFileSync(path.join(SHOTS, `kappa-dock-faint-${vp}.png`), Buffer.from(d.split(',')[1], 'base64')); }
    check(await g_(() => window.__g.UKP.st === 0), 'the green Kappa waits under the water');
    for (let i = 0; i < 30 && !await g_(() => window.__g.UKP.st >= 2); i++) await wait(200);
    check(await g_(() => window.__g.UKP.st >= 1), 'standing still makes the Kappa rise');
    await wait(500); await p.screenshot({ path: path.join(SHOTS, `kappa-dock-leap-${vp}.png`) });
    for (let i = 0; i < 20 && !await g_(() => window.__g.UKP.st >= 3); i++) await wait(200);
    await wait(300); await p.screenshot({ path: path.join(SHOTS, `kappa-dock-land-${vp}.png`) }); await end(); await wait(2500);
    check(await g_(() => window.__g.BATTLE.on && window.__g.BATTLE.kappaGreen === 1 && window.__g.BATTLE.foes.some(f => f.type === 'kappa')), 'the green Kappa attacks');
    await wait(500); await p.screenshot({ path: path.join(SHOTS, `kappa-dock-battle-${vp}.png`) });
    await g_(() => { const g = window.__g; for (const f of g.BATTLE.foes) { f.hp = 0; f.dead = .001; } g.BATTLE.phase = 'win'; g.BATTLE.t = 0; }); await wait(6000);
    for (let i = 0; i < 6; i++) { await g_(() => { const g = window.__g; if (g.BATTLE.on) { g.BATTLE.t = 99; } }); await p.mouse.click(200, 400); await wait(800); }
    await end(); await wait(800); await end();
    check(await g_(() => window.__g.C3.kappa3Beat === 1 && window.__g.BAG.includes('kappasoles') && window.__g.UKP.st === 6), 'beaten, it leaves the Kappa Soles');
  },
  async 'verdant-forest'(p) {
    // Chapter 3: the east door of Amroth's home opens on the Verdant Forest (south-west corner); shallow rivers wind through it and meet in the top-right corner, where a door leads to the riverside trail
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    const end = async () => { for (let i = 0; i < 8; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; const cb = g.DLG.onEnd; g.DLG.onEnd = null; cb && cb(); }); await wait(250); } };
    await g_(() => window.__g.startChapter3(1)); await wait(2000); await end();
    await g_(() => { const g = window.__g; g.enterHome(); g.c3PartyJoins(); setInterval(() => g.THFOES.forEach(f => f.calm = 99), 50); }); await wait(500); await end();
    await g_(() => { const g = window.__g; g.lum.x = g.HOMEX + 1700; g.lum.y = g.HOMEY + 1060; g.cam.x = g.lum.x - 100; g.cam.y = g.lum.y - 120; }); await wait(900);
    await p.screenshot({ path: path.join(SHOTS, `home-eastway-${vp}.png`) });
    await g_(() => window.__g.c3EastDoor()); await wait(1600);
    check(await g_(() => { const g = window.__g; return g.inVF() && g.vfFree(g.lum.x, g.lum.y) && g.lum.x - g.VFX < 500 && g.lum.y - g.VFY > 2400; }), 'the east door should lead into the Verdant Forest, south-west corner');
    check(await g_(() => { const g = window.__g, near = (lx, ly) => { g.lum.x = g.VFX + lx; g.lum.y = g.VFY + ly; return g.THINT.some(t => t.door && t.reach > 0 && Math.hypot(t.x - g.lum.x, t.y - g.lum.y) < t.reach && Math.abs(t.y - g.VFY - 2600) < 400 && t.x - g.VFX < 400); }; const r = [near(90, 2420), near(140, 2620), near(110, 2840), !near(600, 2600)]; g.lum.x = g.VFX + 290; g.lum.y = g.VFY + 2770; return r.every(Boolean); }), 'the way back to Amroth\'s home can be taken anywhere along the glade\'s left edge');
    await p.keyboard.down('ArrowUp'); await wait(1400); await p.keyboard.up('ArrowUp'); await wait(800);
    await p.screenshot({ path: path.join(SHOTS, `vf-enter-${vp}.png`) });
    await g_(() => { const g = window.__g; g.VFT.t = 99; g.lum.x = g.VFX + g.VF_IN.x + 260; g.lum.y = g.VFY + g.VF_IN.y - 160; g.cam.x = g.lum.x + 300; g.cam.y = g.lum.y; }); await wait(900);
    await p.screenshot({ path: path.join(SHOTS, `vf-southwest-${vp}.png`) });
    check(await g_(() => window.__g.THFOES.filter(f => f.vf && f.kind === 'turtle' && window.__g.vfRiverDist(f.hx, f.hy) < 40).length >= 3), 'Tidegold Turtles should roam the rivers');
    const reach = await g_(() => { const g = window.__g, S = 24, sx = Math.round((g.VFX + g.VF_IN.x + 60) / S), sy = Math.round((g.VFY + g.VF_IN.y - 60) / S), tx = g.VFX + g.VF_OUT.x, ty = g.VFY + g.VF_OUT.y, seen = new Set([sx + ',' + sy]), q = [[sx, sy]]; let best = 1e9, n = 0;
      while (q.length) { const [x, y] = q.shift(); n++; best = Math.min(best, Math.hypot(x * S - tx, y * S - ty)); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + ',' + (y + dy); if (seen.has(k) || !g.vfFree((x + dx) * S, (y + dy) * S)) continue; seen.add(k); q.push([x + dx, y + dy]); } } return [best, n]; });
    check(reach[0] < 60 && reach[1] > 6000, 'the whole forest should be walkable from the way in to the top-right door: ' + reach);
    // wading through a river
    await g_(() => { const g = window.__g; for (let y = g.VFY + 2500; y > g.VFY + 1500; y -= 6) { const x = g.VFX + 900; if (g.vfRiverDist(x, y) < 10 && g.vfFree(x, y)) { g.lum.x = x; g.lum.y = y; break; } } g.cam.x = g.lum.x; g.cam.y = g.lum.y; }); await wait(900);
    check(await g_(() => window.__g.vfRiverDist(window.__g.lum.x, window.__g.lum.y) < 36), 'Lum should be able to stand in a river');
    check(await g_(() => /flooded the forest/.test((window.__g.DLG.lines || []).map(l => l[1]).join(' ')) && window.__g.DLG.lines[0][0] === 'Alma'), 'Alma should remark that the rains flooded the forest');
    await p.screenshot({ path: path.join(SHOTS, `vf-alma-flood-${vp}.png`) }); await end(); await wait(300);
    await p.screenshot({ path: path.join(SHOTS, `vf-river-${vp}.png`) });
    await g_(() => { const g = window.__g; g.lum.x = g.VFX + g.VF_OUT.x - 60; g.lum.y = g.VFY + g.VF_OUT.y + 40; g.cam.x = g.lum.x; g.cam.y = g.lum.y; }); await wait(900);
    await p.screenshot({ path: path.join(SHOTS, `vf-meet-${vp}.png`) });
    check(await g_(() => { const g = window.__g; g.lum.x = g.VFX + 2560; g.lum.y = g.VFY + 1500; return !g.THINT.some(d => d.door && d.reach > 0 && Math.hypot(d.x - g.lum.x, d.y - g.lum.y) < d.reach); }), 'only the top-right corner of the east edge should offer the door on');
    check(await g_(() => { const g = window.__g; g.lum.x = g.VFX + 2560; g.lum.y = g.VFY + g.VF_OUT.y + 40; return g.THINT.some(d => d.door && d.reach > 0 && Math.hypot(d.x - g.lum.x, d.y - g.lum.y) < d.reach); }), 'the top-right corner should offer the door on');
    await g_(() => { const g = window.__g; g.VFT.t = 99; g.lum.x = g.VFX + 2250; g.lum.y = g.VFY + 520; g.cam.x = g.lum.x; g.cam.y = g.lum.y; }); await wait(1500); await p.screenshot({ path: path.join(SHOTS, `vf-pool-${vp}.png`) });
    for (const [nm, lx, ly] of [['source', 900, 360], ['northwest', 180, 520], ['seams', 1950, 700]]) { await g_(([lx, ly]) => { const g = window.__g; g.lum.x = g.VFX + lx; g.lum.y = g.VFY + ly; g.cam.x = g.lum.x; g.cam.y = g.lum.y; }, [lx, ly]); await wait(900); await p.screenshot({ path: path.join(SHOTS, `vf-${nm}-${vp}.png`) }); }
    await g_(() => { const g = window.__g; g.lum.x = g.VFX + 2540; g.lum.y = g.VFY + g.VF_OUT.y + 60; }); await wait(500);
    check(await g_(() => !!(window.__g.NEAR && window.__g.NEAR.door)), 'the door on should show by the east edge');
    await g_(() => window.__g.NEAR.onInteract()); await wait(1600);
    check(await g_(() => window.__g.inMT() && window.__g.mtFree(window.__g.lum.x, window.__g.lum.y)), 'the top-right door should lead to the riverside trail');
    await end(); await g_(() => { const g = window.__g; g.lum.x = g.MTX + g.MT_IN.x + 20; g.lum.y = g.MTY + g.MT_IN.y; }); await wait(500);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1600);
    check(await g_(() => window.__g.inVF() && window.__g.lum.x - window.__g.VFX > 2000 && window.__g.vfFree(window.__g.lum.x, window.__g.lum.y)), 'the trail door should lead back to the forest, top-right');
  },
  async 'barracks-floor'(p) {
    // the barracks (room 47): no walking into the walls or behind the long table and benches; the strip past the table's end still reaches the back passage
    const g_ = (f, a) => p.evaluate(f, a), vp = p.viewportSize().width < 600 ? 'phone' : 'desktop';
    await g_(() => window.__g.startChapter3(1)); await wait(1500);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.WEVENT.on = false; g.C3.party = 1; g.enterDun(47, 640, 735, 1); }); await wait(900);
    const r = await g_(() => { const g = window.__g, F = g.dunFree, S = 5, seen = new Set(['128,147']), q = [[128, 147]]; let back = false;
      while (q.length) { const [x, y] = q.shift(); if (Math.hypot(x * S - 830, y * S - 620) < 40) back = true; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + ',' + (y + dy); if (seen.has(k) || !F((x + dx) * S, (y + dy) * S)) continue; seen.add(k); q.push([x + dx, y + dy]); } }
      return { back, wall: F(895, 425) || F(200, 515) || F(300, 480), open: F(650, 560) && F(560, 470), strip: !F(750, 470) && !F(830, 570) }; });
    check(r.back && r.strip && !r.wall && r.open, 'the barracks floor should keep off the walls, racks, bunk bed and dish, but reach the dish: ' + JSON.stringify(r));
    const top = await g_(() => { const F = window.__g.dunFree; return { barrel: F(1170, 640), crate: F(1020, 690), beds: F(1120, 470) || F(1100, 520), brazier: F(420, 572) }; });
    check(!top.barrel && !top.crate && !top.beds && !top.brazier, 'no one should stand on the barrel, the crate, the bunks or the brazier: ' + JSON.stringify(top));
    await g_(() => { const g = window.__g; g.lum.x = 1000; g.lum.y = 600; }); await wait(900);
    await p.screenshot({ path: path.join(SHOTS, `barracks-${vp}.png`) });
    // the bridges hall (room 46): every way out still reachable round the tables, the crate, the shield, the rock column and the barrel
    await g_(() => { const g = window.__g; g.enterDun(46, 700, 620, 1); }); await wait(900);
    const h = await g_(() => { const g = window.__g, F = g.dunFree, S = 5, seen = new Set(['140,124']), q = [[140, 124]], D = [[30, 482, 70], [935, 482, 60], [1272, 560, 70], [432, 560, 70]], hit = D.map(() => false);
      while (q.length) { const [x, y] = q.shift(); D.forEach(([dx, dy, r], i) => { if (Math.hypot(x * S - dx, y * S - dy) < r) hit[i] = true; }); for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + ax) + ',' + (y + ay); if (seen.has(k) || !F((x + ax) * S, (y + ay) * S)) continue; seen.add(k); q.push([x + ax, y + ay]); } }
      return { hit, rock: F(1100, 560), table: F(660, 575) }; });
    check(h.hit.every(Boolean) && !h.rock && !h.table, 'the bridges hall should keep off its furniture but reach every door: ' + JSON.stringify(h));
    await g_(() => { const g = window.__g; g.lum.x = 760; g.lum.y = 560; }); await wait(900);
    await p.screenshot({ path: path.join(SHOTS, `bridges-${vp}.png`) });
    for (const [n, x, y] of [['top', 70, 490], ['steps', 230, 640], ['rope', 440, 596]]) { await g_(([x, y]) => { const g = window.__g; g.lum.x = x; g.lum.y = y; }, [x, y]); await wait(900); await p.screenshot({ path: path.join(SHOTS, `bridges-${n}-${vp}.png`) }); }
  },
  async 'dragon-dust'(p) {
    // the rock dragon prowling the forge (room 48) kicks up a brownish dust cloud round its feet as it walks
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => window.__g.startChapter3(1)); await wait(1500);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.WEVENT.on = false; g.C3.party = 1; g.enterDun(48, 330, 735, 1); }); await wait(2600);
    const r = await g_(() => { const g = window.__g, d = g.GF.dr; if (d && g.WCAM) g.WCAM.x = d.x; return d ? { n: (d.dust || []).length, mv: d.mv, s: d.s, sample: (d.dust || []).slice(0, 3).map(p => [Math.round(p.x), Math.round(p.y), Math.round(p.r), +p.t.toFixed(2)]), dx: Math.round(d.x), dy: Math.round(d.y) } : null; });
    await wait(200); await p.screenshot({ path: path.join(SHOTS, `dragon-dust-${vp}.png`) });
    check(r && r.n > 0, 'the walking dragon should kick up dust: ' + JSON.stringify(r));
  },
  async 'gobo-gates'(p) {
    // every fortress room must be solved to go on: gobos beaten in battle come back to their posts, and the way onward only appears once the room's puzzle is done
    const g_ = (f, a) => p.evaluate(f, a);
    await g_(() => window.__g.startChapter3(1)); await wait(1500);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.WEVENT.on = false; g.C3.party = 1; g.C3.gfin44 = 1; g.C3.gfin51 = 1; g.enterDun(44, 640, 735, 1); }); await wait(1200);
    const door = () => g_(() => window.__g.DUNINT.some(o => o.door && o.reach > 0 && Math.abs(o.x - 748) < 5 && Math.abs(o.y - 458) < 5));
    check(!await door(), 'the way to the bridges hall should be hidden while the torches burn');
    await g_(() => { const g = window.__g; g.lum.x = 560; g.lum.y = 600; }); await wait(800); await p.screenshot({ path: path.join(SHOTS, `gobo-guards-${p.viewportSize().width < 600 ? 'phone' : 'desktop'}.png`) });
    check(await g_(() => window.__g.GF.gobos.length === 2 && window.__g.GF.gobos.every(x => x.y < 490 && x.x > 690 && x.x < 810)), 'two gobos should guard the stairs to the bridges hall');
    await g_(() => { const g = window.__g; g.GF.gobos[0].gone = 1; }); await wait(500);
    check(await g_(() => { const g = window.__g, x = g.GF.gobos.find(o => o.id === 440); return x && !x.gone && Math.abs(x.x - 706) < 2 && x.calm > 0; }), 'a gobo beaten in battle should come back to its post');
    await g_(() => { const g = window.__g; g.DLG.active = false; [0, 1, 2, 3, 4].forEach(i => g.C3['gf_t' + i] = 1); g.C3.gf_mess = 1; g.GF.gobos = []; }); await wait(300);
    check(await door(), 'the way to the bridges hall should open once all five torches are out');
    await g_(() => { const g = window.__g; g.DLG.active = false; g.enterDun(51, 330, 735, 1); }); await wait(1200);
    await g_(() => { const g = window.__g; g.DLG.active = false; const j = g.GF.gobos.find(x => x.id === 510); if (j) j.gone = 1; }); await wait(600);
    check(await g_(() => { const g = window.__g; return !g.BAG.includes('gfcellkey') && !g.C3.gf_dungeon && g.GF.gobos.some(x => x.id === 510); }), 'beating the jailer should not give the key: he comes back, and the cell trick is still needed');
  },
  async 'captain-sheet'(p) {
    // the captain's sprite sheet loads and every row draws
    const r = await p.evaluate(async () => { const g = window.__g; for (let i = 0; i < 40 && !(g.IMG.captain && g.IMG.captain.complete && g.IMG.captain.naturalWidth); i++) await new Promise(r => setTimeout(r, 100));
      const out = { w: g.IMG.captain && g.IMG.captain.naturalWidth, rows: Object.keys(g.C1ATL.captain.rows) }; try { for (const an of out.rows) g.drawCaptain(200, 300, g.CAPTAIN_H, an, -1); out.ok = 1; } catch (e) { out.err = e.message; } return out; });
    check(r.w === 1200 && r.ok && r.rows.join() === 'up,side,run,down,spy', 'the captain sheet should load and draw: ' + JSON.stringify(r));
  },
  async 'folk-sheets'(p) {
    // the townsfolk sheets load, draw, and recolour with folkSheet
    const r = await p.evaluate(async () => { const g = window.__g, ok = n => g.IMG[n] && g.IMG[n].complete && g.IMG[n].naturalWidth;
      for (let i = 0; i < 40 && !(ok('folk_fisher') && ok('folk_sitter')); i++) await new Promise(r => setTimeout(r, 100));
      const k1 = g.folkSheet('folk_fisher', 'rose'), k2 = g.folkSheet('folk_sitter', 'teal'); await new Promise(r => setTimeout(r, 300));
      return { w: [g.IMG.folk_fisher.naturalWidth, g.IMG.folk_sitter.naturalWidth], k1, k2, rec: !!(g.IMG[k1] && g.C1ATL[k1] && g.IMG[k2] && g.C1ATL[k2]) }; });
    check(r.w[0] === 1920 && r.w[1] === 1200 && r.k1 === 'folk_fisher_rose' && r.k2 === 'folk_sitter_teal' && r.rec, 'the townsfolk sheets should load and recolour: ' + JSON.stringify(r));
  },
  async 'rooms-cover'(p) {
    // every room covers the whole screen (no black bars), on a phone and on a desktop: every numbered room, and the Prologue's rooms
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => window.__g.startChapter3(1)); await wait(1500);
    await g_(() => { const g = window.__g; setInterval(() => { for (const f of g.DFOES) f.calm = 99; for (const f of g.THFOES) f.calm = 99; if (g.GF) { g.GF.gobos = []; } if (g.DUNX.room >= 44 && g.DUNX.room <= 52) g.BATTLE.pending = false; }, 20); });
    const rooms = await g_(() => Object.keys(window.__g.DROOMS).map(Number));
    const bad = [];
    for (const r of rooms) {
      const res = await g_(async r => { const g = window.__g, R = g.DROOMS[r]; if (g.BATTLE.on) { try { g.endBattle('flee'); } catch (e) { } g.BATTLE.on = false; } g.DLG.active = false; g.WEVENT.on = false; let x = 0, y = 0; for (const [a, b] of R.floor) { x += a; y += b; } x /= R.floor.length; y /= R.floor.length; g.enterDun(r, x, y, 1); g.lum.x = x; g.lum.y = y;
        await new Promise(res => setTimeout(res, 500)); g.DLG.active = false; g.WEVENT.on = false;
        const [rz, oy] = g.roomView(), [x0, y0, x1, y1] = g.roomBounds(), W = innerWidth, H = innerHeight, L = g.WCAM.x - W / 2 / rz, Rr = g.WCAM.x + W / 2 / rz, T = -oy / rz, B = (H - oy) / rz;
        return { r, bo: g.BATTLE.on, pe: g.BATTLE.pending, ok: L >= x0 - 1 && Rr <= x1 + 1 && T >= y0 - 1 && B <= y1 + 1, L: Math.round(L), R: Math.round(Rr), T: Math.round(T), B: Math.round(B), b: [x0, y0, x1, y1] }; }, r);
      if (!res.ok) bad.push(JSON.stringify(res));
      if ([21, 23, 40, 43, 44, 48, 53, 24, 30].includes(r)) await p.screenshot({ path: path.join(SHOTS, `cover-room${r}-${vp}.png`) });
    }
    for (const sc of ['enterStudy', 'enterBedroom', 'enterPond', 'enterShop', 'enterVHut', 'enterWell']) {
      const res = await g_(async sc => { const g = window.__g; if (g.BATTLE.on) { try { g.endBattle('flee'); } catch (e) { } g.BATTLE.on = false; } try { g[sc](); } catch (e) { return { sc, err: e.message }; } await new Promise(res => setTimeout(res, 600)); g.DLG.active = false;
        const [rz, oy] = g.roomView(), [x0, y0, x1, y1] = g.roomBounds(), W = innerWidth, H = innerHeight, L = g.WCAM.x - W / 2 / rz, Rr = g.WCAM.x + W / 2 / rz, T = -oy / rz, B = (H - oy) / rz;
        return { sc, bo: g.BATTLE.on, pe: g.BATTLE.pending, wx: g.WCAM.x, lx: g.lum.x, ok: (L >= x0 - 1 && Rr <= x1 + 1 || sc === 'enterVHut') && T >= y0 - 1 && B <= y1 + 1, L: Math.round(L), R: Math.round(Rr), T: Math.round(T), B: Math.round(B) }; }, sc);
      if (!res.ok) bad.push(JSON.stringify(res));
      await p.screenshot({ path: path.join(SHOTS, `cover-${sc}-${vp}.png`) });
    }
    check(bad.length === 0, 'rooms that do not cover the screen: ' + bad.join(' '));
  },
  async 'combo-keeps-on-miss'(p) {
    // a missed timed attack earns no star but keeps the stars already earned (Lum, Amroth, Sariel)
    const g_ = (f, a) => p.evaluate(f, a);
    const end = async () => { for (let i = 0; i < 8; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; const cb = g.DLG.onEnd; g.DLG.onEnd = null; cb && cb(); }); await wait(250); } };
    await g_(() => window.__g.startChapter3(1)); await wait(1500); await end();
    await g_(() => { const g = window.__g; g.enterHome(); g.c3PartyJoins(); setInterval(() => g.THFOES.forEach(f => f.calm = 99), 50); }); await wait(500); await end();
    await g_(() => { const g = window.__g; g.WEVENT.on = false; g.startEncounter({ kind: 'turtle', scene: 'thorn', x: 0, y: 0, s: 1, pack: 1, calm: 0, over: { hp: 999 } }, 'normal'); });
    for (let i = 0; i < 60; i++) { await wait(150); if (await g_(() => window.__g.BATTLE.phase) === 'heroMenu') break; }
    const res = {};
    const cant = await g_(() => { const g = window.__g, B = g.BATTLE, h = B.heroes.find(x => x.id === 'lum'), f = B.foes[0], r = Math.random, out = {};
      B.powder = 'frost'; g.POWDERS.frost = 5; Math.random = () => .1; g.lumPowderHit(h, f, { nice: false }); out.kept = g.POWDERS.frost;
      Math.random = () => .9; g.lumPowderHit(h, f, { nice: false }); out.used = g.POWDERS.frost; Math.random = r; f.frozen = 0; f.skip = 0; B.powder = null; return out; });
    check(cant.kept === 5 && cant.used === 4, 'Cantrip should keep a powder half the time: ' + JSON.stringify(cant));
    for (const [id, key] of [['lum', 'combo'], ['amroth', 'comboA'], ['spar', 'comboS']]) {
      res[id] = await g_(async ([id, key]) => { const g = window.__g, B = g.BATTLE; B.cur = B.heroes.findIndex(h => h.id === id); g.C1[key] = 3; B.foes[0].hp = 999; B.phase = 'bonkWind'; B.windD = .85; B.t = 2; B.cmd = { nice: false, done: true }; await new Promise(r => setTimeout(r, 300)); return g.C1[key]; }, [id, key]);
    }
    check(res.lum === 3 && res.amroth === 3 && res.spar === 3, 'a missed attack should keep the combo stars already earned: ' + JSON.stringify(res));
  },
  async 'alma-battle'(p) {
    // Alma's kit: Heal with a timing ring (scales with missing HP; a perfect tap heals more and Shelters), Bless (Renew/Ward/Vigor/Cleanse/Revive),
    // a nature Attack that may root a foe, Alma's Grace once a battle, and her link with Amroth
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    const end = async () => { for (let i = 0; i < 8; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; const cb = g.DLG.onEnd; g.DLG.onEnd = null; cb && cb(); }); await wait(250); } };
    await g_(() => window.__g.startChapter3(1)); await wait(1500); await end();
    await g_(() => { const g = window.__g; g.enterHome(); g.c3PartyJoins(); setInterval(() => g.THFOES.forEach(f => f.calm = 99), 50); }); await wait(500); await end();
    if (process.env.SAR_GROWN) await g_(() => { window.__g.C3.sarielGrown = 1; });
    await g_(() => { const g = window.__g; g.WEVENT.on = false; g.startEncounter({ kind: 'goblin', scene: 'thorn', x: 0, y: 0, s: 1, pack: 2, calm: 0 }, 'normal'); });
    for (let i = 0; i < 60; i++) { await wait(150); if (await g_(() => window.__g.BATTLE.phase) === 'heroMenu') break; }
    const ai = await g_(() => { const g = window.__g, B = g.BATTLE, i = B.heroes.findIndex(h => h.id === 'alma'); B.cur = i; B.phase = 'heroMenu'; B.menu = 0; return i; }); await wait(300);
    check(ai >= 0 && await g_(() => window.__g.menuOpts().map(o => o[0]).join(',')) === 'heal,bonk,items,run', 'Alma should have Heal, Attack, Items and Run (Bless is saved for later)');
    await p.screenshot({ path: path.join(SHOTS, `alma-menu-${vp}.png`) });
    // the heal ring: a perfect tap on a badly hurt Amroth
    const heal = await g_(async () => { const g = window.__g, B = g.BATTLE, am = B.heroes.findIndex(h => h.id === 'amroth'); g.HEROES.amroth.hp = 4; g.C1.comboA = 0; g.chooseMenu(0); g.setTrap(am); await new Promise(r => setTimeout(r, 50)); B.t = B.windD * .92; const ok = g.battleAction(); await new Promise(r => setTimeout(r, 400)); return { ok, phase: B.phase, hp: g.HEROES.amroth.hp, shelter: B.heroes[am].shelter, comboA: g.C1.comboA }; });
    check(heal.ok && heal.hp >= 4 + 10 && heal.shelter === 1 && heal.comboA === 1, 'a perfect heal ring on a hurt Amroth should heal big, Shelter him and give him a combo star: ' + JSON.stringify(heal));
    await wait(900);
    // blessings
    const bl = await g_(async () => { const g = window.__g, B = g.BATTLE, i = B.heroes.findIndex(h => h.id === 'alma'); B.cur = i; B.phase = 'blessings'; B.itemSel = 0; const ph = B.phase; await new Promise(r => setTimeout(r, 300)); return { ph, n: g.almaBlessOpts().length }; });
    await p.screenshot({ path: path.join(SHOTS, `alma-bless-${vp}.png`) });
    const ward = await g_(() => { const g = window.__g, B = g.BATTLE; g.almaBlessPick(g.almaBlessOpts().find(o => o.k === 'ward')); g.setTrap(0); return { w: B.heroes[0].ward, dmg: g.almaShield(B.heroes[0], 6) }; });
    check(bl.ph === 'blessings' && bl.n === 4 && ward.w === 3 && ward.dmg === 4, 'Bless should open the list and Ward should cut damage: ' + JSON.stringify([bl, ward]));
    const grace = await g_(() => { const g = window.__g, B = g.BATTLE, h = B.heroes[0]; g.HEROES[h.id].hp = 0; const a = g.almaGrace(h), b = g.almaGrace(h); return [a, b, g.HEROES[h.id].hp]; });
    check(grace[0] === true && grace[1] === false && grace[2] === 1, "Alma's Grace should save one friend once a battle: " + JSON.stringify(grace));
    const rev = await g_(() => { const g = window.__g, B = g.BATTLE, h = B.heroes.find(h => h.id === 'spar'); h.ko = 1; g.HEROES.spar.hp = 0; const o = g.almaBlessOpts().find(o => o.k === 'revive'); B.phase = 'blessings'; g.almaBlessPick(o); return { has: !!o, ko: h.ko, hp: g.HEROES.spar.hp }; });
    check(rev.has && !rev.ko && rev.hp > 0, 'Revive should bring a fallen friend back: ' + JSON.stringify(rev));
    await wait(1000);
    // her nature attack
    await g_(() => { const g = window.__g, B = g.BATTLE, i = B.heroes.findIndex(h => h.id === 'alma'); B.cur = i; B.phase = 'heroMenu'; B.target = 0; g.startBonk(); }); await wait(700);
    await p.screenshot({ path: path.join(SHOTS, `alma-roots-${vp}.png`) });
    await wait(1200);
    check(await g_(() => { const B = window.__g.BATTLE; return B.foes[0].hp < B.foes[0].max || B.foes[0].dead; }), "Alma's roots should hurt the foe");
  },
  async 'fortress-yard'(p) {
    // the fortress yard: from the gate the party can walk to the dark opening at the back (the way in, with its door) and onto the dirt there,
    // but never down the face of the stone wall to the rope bridge and the dragon's cave
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => { const g = window.__g; g.startChapter3(1); }); await wait(2600);
    for (let i = 0; i < 10; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; g.DLG.onEnd && g.DLG.onEnd(); }); await wait(300); }
    await g_(() => { const g = window.__g; g.DLG.active = false; g.WEVENT.on = false; g.C3.party = 1; g.C3.gfYard = 1; g.enterDun(42, 600, 745, 1); }); await wait(1200);
    const r = await g_(() => { const g = window.__g, S = 6, seen = new Set(), q = [[100, 124]]; seen.add('100,124'); let door = false, wall = false;
      while (q.length) { const [x, y] = q.shift(), X = x * S, Y = y * S; if (Math.hypot(X - 940, Y - 446) < 60) door = true; if (X > 1080 && Y > 540) wall = true;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + ',' + (y + dy); if (seen.has(k) || !g.dunFree((x + dx) * S, (y + dy) * S)) continue; seen.add(k); q.push([x + dx, y + dy]); } }
      return { door, wall, dirt: g.dunFree(940, 436) }; });
    check(r.door && r.dirt && !r.wall, 'the yard should reach the back opening and its dirt, never the wall face: ' + JSON.stringify(r));
    await g_(() => { const g = window.__g; g.DLG.active = false; g.WEVENT.on = false; g.lum.x = 940; g.lum.y = 462; }); await wait(700);
    const near = await g_(() => { const g = window.__g; return g.NEAR ? { door: !!g.NEAR.door, x: g.NEAR.x, y: g.NEAR.y } : null; });
    await p.screenshot({ path: path.join(SHOTS, `yard-door-${vp}.png`) });
    check(near && near.door === true, 'the opening at the back should offer the door in: ' + JSON.stringify(near));
    check(await g_(() => window.__g.dunFree(560, 452)), 'the party should be able to walk behind the left fence and post');
    await g_(() => { const g = window.__g; g.DLG.active = false; g.WEVENT.on = false; g.lum.x = 590; g.lum.y = 450; }); await wait(700); await p.screenshot({ path: path.join(SHOTS, `yard-leftfence-${vp}.png`) });
    check(await g_(() => { const g = window.__g; return g.dunFree(930, 480) && g.dunFree(800, 510) && g.dunFree(930, 440); }), 'the way past the tower to the opening should be wide');
    await g_(() => { const g = window.__g; g.DLG.active = false; g.WEVENT.on = false; g.lum.x = 925; g.lum.y = 482; }); await wait(700); await p.screenshot({ path: path.join(SHOTS, `yard-tower-${vp}.png`) });
    // the Rock Dragon's rampage through the yard: the camera follows the dragon without pulling back
    await g_(() => { const g = window.__g; g.DLG.active = false; g.WEVENT.on = false; g.C3.gfYard = 0; g.enterDun(42, 600, 745, 1); }); 
    for (const t of [2500, 3000, 3500]) { await wait(t); await g_(() => { window.__g.DLG.active = false; }); await p.screenshot({ path: path.join(SHOTS, `yard-dragon-${t}-${vp}.png`) }); }
    check(await g_(() => !window.__g.gfWideShot()), 'the yard dragon scene should not pull the camera back');
  },
  async 'hall-cut-camera'(p) {
    // the hall fight: full screen (no pull-back), the camera follows the dragon
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    const end = async () => { for (let i = 0; i < 8; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; const cb = g.DLG.onEnd; g.DLG.onEnd = null; cb && cb(); }); await wait(250); } };
    await g_(() => window.__g.startChapter3(1)); await wait(2000); await end();
    await g_(() => { const g = window.__g; g.C3.party = 1; g.C3.gfYard = 1; g.C3.gfHallCut = 0; g.enterDun(43, 160, 600, 1); }); await wait(800);
    for (let i = 0; i < 20 && !await g_(() => window.__g.DLG.active); i++) await wait(150);
    await end(); await wait(3500);
    for (const k of [0, 1, 2]) { await p.screenshot({ path: path.join(SHOTS, `hall-cam-${k}-${vp}.png`) }); check(await g_(() => window.__g.RZOOM.k > .97 && !window.__g.gfWideShot()), 'the hall fight should stay full screen'); await wait(2500); }
    for (let i = 0; i < 120 && !await g_(() => window.__g.C3.gfHallCut); i++) { await end(); await wait(300); }
    await g_(() => { const g = window.__g; g.lum.x = 700; g.lum.y = 700; }); await wait(800); await p.screenshot({ path: path.join(SHOTS, `hall-bodies-${vp}.png`) });
    check(await g_(() => { const B = window.__g.C3.gfBodies43 || []; return B.length >= 6; }), 'the gobos the dragon knocked down should lie about the hall');
  },
  async 'rd-walk'(p) {
    // the Rock Dragon walks on the designer's walk sheets: side-on, from behind going up, from the front coming down
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => window.__g.startChapter3(1)); await wait(2000);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.C3.party = 1; g.C3.gfYard = 0; g.enterDun(42, 600, 745, 1); }); await wait(1800);
    await p.screenshot({ path: path.join(SHOTS, `rd-walk-side-${vp}.png`) });
    check(await g_(() => window.__g.GF.dr && window.__g.GF.dr.wdir === 'side'), 'charging across the yard the dragon should use its side walk');
    for (let i = 0; i < 60 && await g_(() => !(window.__g.GF.dr && window.__g.GF.dr.wdir === 'up')); i++) await wait(150);
    await wait(300); await p.screenshot({ path: path.join(SHOTS, `rd-walk-up-${vp}.png`) });
    check(await g_(() => window.__g.GF.dr && window.__g.GF.dr.wdir === 'up'), 'walking off into the entrance the dragon should be seen from behind');
  },
  async 'gf-bubbles'(p) {
    // in the gobo fortress a speaker's text box sits over the speaker, not in the top-left corner
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => window.__g.startChapter3(1)); await wait(2000);
    for (const [room, who] of [[44, 'Amroth'], [44, 'Gobo'], [45, 'Alma'], [52, 'Lum'], [42, 'Sariel']]) {
      await g_(([room]) => { const g = window.__g; g.DLG.active = false; g.C3.party = 1; g.C3.gfYard = 1; g.C3.gfHallCut = 1; g.enterDun(room, null, null, 1); }, [room]); await wait(1500);
      await g_(([who]) => { const g = window.__g; g.DLG.active = false; g.talk([[who, 'Testing where this box sits.']]); }, [who]); await wait(600);
      await p.screenshot({ path: path.join(SHOTS, `gf-bubble-${room}-${who}-${vp}.png`) });
      const b = await g_(() => window.__g.LASTBUBBLE);
      check(b && b.sx > 40 && b.sy > 60, `the ${who} box in room ${room} should sit near the speaker, not the corner: ` + JSON.stringify(b));
    }
  },
  async 'gf-walk-fixes'(p) {
    // mess hall: the floor in front of the crates is open; dungeon: the shut cell can't be entered; bridges hall: Lum keeps to the floor on her way to the steps, the party behind her
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => window.__g.startChapter3(1)); await wait(2000);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.C3.party = 1; g.enterDun(44, null, null, 1); }); await wait(1200);
    check(await g_(() => window.__g.dunFree(1060, 560) && window.__g.dunFree(1120, 600)), 'the floor in front of the mess-hall crates should be walkable');
    check(await g_(() => !window.__g.dunFree(575, 490)), "Winkl's cell should not be walkable");
    await g_(() => { const g = window.__g; g.DLG.active = false; g.C3.gf_dungeon = 1; g.enterDun(51, null, null, 1); }); await wait(1200);
    check(await g_(() => !window.__g.dunFree(460, 470)), 'the shut cell should not be walkable');
    await g_(() => { const g = window.__g; g.DLG.active = false; g.C3.gf_bridge = 0; g.enterDun(46, null, null, 1); }); await wait(1200);
    await g_(() => { const g = window.__g; g.lum.x = 1000; g.lum.y = 640; g.gfBridgeStart(); });
    let off = 0; for (let i = 0; i < 40; i++) { await wait(100); if (await g_(() => { const g = window.__g; return g.GF.ph === 0 && !g.dunFree(g.lum.x, g.lum.y); })) off++; if (i === 12) await p.screenshot({ path: path.join(SHOTS, `bridge-walk-${vp}.png`) }); }
    check(off === 0, 'walking to the steps Lum should stay on the floor (' + off + ' steps off it)');
  },
  async 'gf-smash-line'(p) {
    // placing the roast: the party back off and line up at the front-left of the barracks, away from the dragon
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => window.__g.startChapter3(1)); await wait(2000);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.C3.party = 1; g.C2.joined = 1; g.C3.gf_smash = 0; g.enterDun(47, 830, 640, 1); }); await wait(1200);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.GF.gobos = []; g.gfSmashStart(); });
    for (let i = 0; i < 30; i++) { await wait(150); await g_(() => { const g = window.__g; if (g.DLG.active) { g.DLG.active = false; const cb = g.DLG.onEnd; g.DLG.onEnd = null; cb && cb(); } }); }
    await p.screenshot({ path: path.join(SHOTS, `smash-line-${vp}.png`) });
    check(await g_(() => { const g = window.__g; return g.lum.y > 740 && g.lum.x > 560 && g.lum.x < 720 && g.AMR.y > 860 && g.ALMF.y > 860; }), 'Lum should stand at the very front looking up, the others below her off screen: ' + await g_(() => { const g = window.__g; return JSON.stringify([g.lum.x, g.lum.y, g.lum.state, g.AMR.x, g.AMR.y, g.ALMF.x, g.ALMF.y]); }));
    // after the scene, Lum walks on and the others come back up behind her
    await g_(() => { const g = window.__g; g.DLG.active = false; g.WEVENT.on = false; g.GF.cut = 0; g.GF.dr = null; g.GF.ln = null; g.AMRCRUMB.length = 0; }); await wait(300);
    for (let i = 0; i < 20; i++) { await g_(() => { const g = window.__g; g.lum.y = Math.max(620, g.lum.y - 12); g.lum.state = 'walk'; }); await wait(100); }
    await wait(2500);
    check(await g_(() => { const g = window.__g; return g.AMR.y < 800 && g.ALMF.y < 820; }), 'the others should follow Lum back up: ' + await g_(() => { const g = window.__g; return JSON.stringify([g.lum.y, g.AMR.x, g.AMR.y, g.ALMF.y]); }));
    await g_(() => { const g = window.__g; g.DLG.active = false; g.WEVENT.on = false; g.GF.cut = 0; g.C3.gf_kitchen = 1; g.GF.gobos = []; g.enterDun(45, 650, 505, 1); }); await wait(1200);
    await g_(() => { const g = window.__g; g.GF.gobos = []; g.DLG.active = false; g.lum.x = 662; g.lum.y = 500; }); await wait(2500); { const bad = await g_(() => { const g = window.__g; return [[760,540],[700,560],[860,580],[780,520]].filter(([x,y]) => g.dunFree(x,y)); }); if (bad.length) throw new Error('can walk under the cauldron at ' + JSON.stringify(bad)); }; await p.screenshot({ path: path.join(SHOTS, `kitchen-cauldron-${vp}.png`) });
    await g_(() => { const g = window.__g; g.DLG.active = false; g.WEVENT.on = false; g.GF.cut = 0; g.C3.gf_forge = 1; g.enterDun(48, 860, 700, 1); }); await wait(1200);
    await p.screenshot({ path: path.join(SHOTS, `forge-fg-${vp}.png`) });
  },
  async 'area-music'(p) {
    // the Verdant Forest's music also plays on the Mountainside Trail and in the tunnel behind the falls; fights in the Gobo Fortress get their own gobo battle music
    const g_ = (f, a) => p.evaluate(f, a);
    const r = await g_(async () => { const g = window.__g, out = {}; if (!g.SND.ctx) { try { g.SND.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (!g.SND.ctx) return 'noaudio';
      const sleep = ms => new Promise(r => setTimeout(r, ms)), bars = () => g.SND.vfBar || 0;
      g.startChapter3(1); await sleep(1500); g.DLG.active = false; g.BMUS.on = false;
      g.enterMT(false); await sleep(500); g.DLG.active = false; let v = bars(); g.SND.vfNext = 0; try { g.scheduleMusic(); } catch (e) { out.err = e.message; } out.mt = bars() > v;
      g.enterDun(53, 695, 735, 1); await sleep(500); v = bars(); g.SND.vfNext = 0; try { g.scheduleMusic(); } catch (e) { out.err = e.message; } out.tunnel = bars() > v;
      g.enterDun(44, 600, 700, 1); await sleep(300); out.gobo = g.goboFight(); const s0 = g.SND.step; g.SND.nextNote = g.SND.ctx.currentTime; try { g.scheduleGoboBattleMusic(); } catch (e) { out.err = e.message; } out.steps = g.SND.step - s0; return out; });
    if (r === 'noaudio') return;
    check(r.mt && r.tunnel, 'the Verdant music should play on the trail and in the tunnel: ' + JSON.stringify(r));
    check(r.gobo && r.steps > 0 && !r.err, 'fortress fights should use the gobo battle music: ' + JSON.stringify(r));
  },
  async 'kappa'(p) {
    // the Kappa (26o + 23): stand still behind the falls on Evermist Ridge and it appears; the boss fight; beaten, it leaves the Kappa Shell
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    const end = async () => { for (let i = 0; i < 10; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; const cb = g.DLG.onEnd; g.DLG.onEnd = null; cb && cb(); }); await wait(300); } };
    await g_(() => window.__g.startChapter3(1)); await wait(2000); await end();
    await g_(() => { const g = window.__g; g.enterHome(); g.c3PartyJoins(); setInterval(() => g.THFOES.forEach(f => f.calm = 99), 50); }); await wait(500); await end();
    await g_(() => { const g = window.__g; g.enterER(false); g.C3.erIn = 1; g.ERS.nib = 3; }); await wait(800); await end();
    await g_(() => { const g = window.__g; g.ERT.t = 99; g.WEVENT.on = false; const lx = g.ER_FALL.x; g.lum.x = g.ERX + lx; g.lum.y = g.ERY + g.erLedgeY(lx, 1); g.lum.vx = g.lum.vy = 0; g.cam.x = g.lum.x; g.cam.y = g.lum.y - 50; g.resetAmrFollow && g.resetAmrFollow(); });
    check(await g_(() => window.__g.kappaBehindFalls()), 'Lum stands on the trail behind the falls');
    for (let i = 0; i < 50 && !await g_(() => window.__g.KAP.st >= 1); i++) await wait(250);
    check(await g_(() => window.__g.KAP.st >= 1), 'seven seconds behind the falls brings the Kappa down');
    await wait(250); await p.screenshot({ path: path.join(SHOTS, `kappa-drop-${vp}.png`) });
    for (let i = 0; i < 20 && !await g_(() => window.__g.KAP.st >= 1.5); i++) await wait(100);
    check(await g_(() => window.__g.KAP.st === 1.5 && window.__g.DLG.active), 'it lands beside the party and they react');
    await wait(300); await p.screenshot({ path: path.join(SHOTS, `kappa-appears-${vp}.png`) });
    await end(); await wait(2500);
    check(await g_(() => window.__g.BATTLE.on && window.__g.BATTLE.foes.some(f => f.type === 'kappa')), 'the Kappa fight starts');
    await p.screenshot({ path: path.join(SHOTS, `kappa-battle-${vp}.png`) });
    await g_(() => { const g = window.__g, B = g.BATTLE; B.phase = 'target'; B.target = 0; B.part = 'head'; }); await wait(500);
    await p.screenshot({ path: path.join(SHOTS, `kappa-target-${vp}.png`) });
    { const r = await g_(() => { const g = window.__g, B = g.BATTLE, f = B.foes[0]; B.phase = 'target'; B.part = 'body'; B.aimed = 0; const z = g.kappaZones(f), out = [];
        g.kappaPartTap(z.head.x, z.head.y); out.push(B.phase, B.part); g.kappaPartTap(z.body.x, z.body.y); out.push(B.phase, B.part); g.kappaPartTap(z.body.x, z.body.y); out.push(B.phase); B.phase = 'heroMenu'; B.bonk = null; return out.join(); });
      check(r.startsWith('target,head,target,body,') && !r.endsWith(',target'), 'tapping a part moves the arrow there; tapping it again attacks: ' + r); await wait(300); }
    check(await g_(() => { const g = window.__g, B = g.BATTLE, f = B.foes[0]; B.phase = 'heroMenu'; B.part = 'body'; const h0 = f.hp; g.hurtFoe(f, 10, false); return h0 - f.hp === 3 && B.say && /weak point/.test(B.say.text); }), 'blows to its body do little, and Amroth says to find a weak point');
    await wait(400); await p.screenshot({ path: path.join(SHOTS, `kappa-body-${vp}.png`) });
    check(await g_(() => { const g = window.__g, B = g.BATTLE, f = B.foes[0]; B.say = null; B.part = 'head'; const a0 = f.atk; g.hurtFoe(f, 8, false); return f.spilled === 1 && f.atk === a0 - 3 && /strength lives/.test(B.say.text); }), 'a blow to its head spills the dish and weakens it');
    await wait(400); await p.screenshot({ path: path.join(SHOTS, `kappa-spilled-${vp}.png`) });
    await g_(() => { window.__g.BATTLE.part = 'body'; });
    for (let r = 0; r < 4; r++) {   // let the Kappa take turns: water attacks, and healing once it is hurt
      await g_(r => { const g = window.__g, B = g.BATTLE, f = B.foes[0]; if (r >= 2) f.hp = 30; g.hurtFoe(f, 1, false); B.foeI = -1; g.nextFoe(); }, r); await wait(2600);
      if (r === 1) await p.screenshot({ path: path.join(SHOTS, `kappa-attack-${vp}.png`) });
    }
    check(await g_(() => { const f = window.__g.BATTLE.foes[0]; return f.turn >= 3; }), 'the Kappa takes its turns');
    for (let r = 0; r < 12 && await g_(() => window.__g.BATTLE.foes[0].spilled); r++) { await g_(() => { const g = window.__g, B = g.BATTLE; B.foeI = -1; g.nextFoe(); }); await wait(2600); }
    check(await g_(() => !window.__g.BATTLE.foes[0].spilled), 'the Kappa refills its dish and is no longer weakened');

    await g_(() => { const g = window.__g; for (const f of g.BATTLE.foes) { f.hp = 0; f.dead = .001; } g.BATTLE.phase = 'win'; g.BATTLE.t = 0; }); await wait(6000);
    for (let i = 0; i < 6; i++) { await g_(() => { const g = window.__g; if (g.BATTLE.on) { g.BATTLE.t = 99; } }); await p.mouse.click(200, 400); await wait(800); }
    await end(); await wait(800); await end();
    check(await g_(() => window.__g.C3.kappaBeat === 1 && window.__g.BAG.includes('kappashell')), 'beaten, the Kappa leaves its shell');
    check(await g_(() => !window.__g.BAG.includes('kappasaucer')), 'but not a saucer (that is the stone Kappa\'s)');
  },
  async 'evermist-ridge'(p) {
    // Chapter 3: out of the gobo fortress by the rope ladder onto Evermist Ridge; Nib says goodbye and runs off; the ledges, the falls (twice), the pond, the way down
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    const end = async () => { for (let i = 0; i < 8; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; const cb = g.DLG.onEnd; g.DLG.onEnd = null; cb && cb(); }); await wait(250); } };
    const at = async (lx, ly, name, ms = 900) => { await g_(([lx, ly]) => { const g = window.__g; g.ERT.t = 99; g.lum.x = g.ERX + lx; g.lum.y = g.ERY + ly; g.cam.x = g.lum.x; g.cam.y = g.lum.y - 50; g.resetAmrFollow && g.resetAmrFollow(); }, [lx, ly]); await wait(ms); if (name) await p.screenshot({ path: path.join(SHOTS, `er-${name}-${vp}.png`) }); };
    await g_(() => window.__g.startChapter3(1)); await wait(2000); await end();
    await g_(() => { const g = window.__g; g.enterHome(); g.c3PartyJoins(); setInterval(() => g.THFOES.forEach(f => f.calm = 99), 50); }); await wait(500); await end();
    await g_(() => window.__g.enterER(true)); await wait(1000);
    check(await g_(() => { const g = window.__g; return g.inER() && g.erFree(g.lum.x, g.lum.y) && g.ERS.nib === 1; }), 'the ladder should come out at the top-left of Evermist Ridge with Nib');
    await p.screenshot({ path: path.join(SHOTS, `er-arrive-${vp}.png`) });
    for (let i = 0; i < 20 && !await g_(() => window.__g.DLG.active); i++) await wait(150);
    check(await g_(() => /break out/.test((window.__g.DLG.lines || []).map(l => l[1]).join(' '))), 'Nib should thank the party for helping him break out');
    await p.screenshot({ path: path.join(SHOTS, `er-nib-${vp}.png`) }); await end(); await wait(900);
    await p.screenshot({ path: path.join(SHOTS, `er-nib-run-${vp}.png`) });
    for (let i = 0; i < 30 && !await g_(() => window.__g.DLG.active); i++) await wait(150);
    await end(); check(await g_(() => window.__g.C3.erIn && window.__g.ERS.nib === 4 && !window.__g.WEVENT.on), 'Winkl should stay by the crack in the mountain');
    await wait(5000); check(await g_(() => { const g = window.__g; return Math.hypot(g.ERS.nx - g.ERX - g.ER_NIBHOME.x, (g.ERS.ny - g.ERY - g.ER_NIBHOME.y) * 2) < g.ER_NIBHOME.r + 20 && g.erFree(g.ERS.nx, g.ERS.ny); }), 'Winkl should potter about near the crack');
    await p.screenshot({ path: path.join(SHOTS, `er-nib-run-${vp}.png`) });
    await g_(() => { const g = window.__g; g.lum.x = g.ERX + 1720; g.lum.y = g.ERY + 1790; }); await wait(1200); await p.screenshot({ path: path.join(SHOTS, `er-pond-seam-${vp}.png`) });   // rocks along the pond/river seam
    await g_(() => { const g = window.__g; g.lum.x = g.ERX + g.ER_IN.x + 70; g.lum.y = g.ERY + g.ER_IN.y + 8; }); await wait(600);
    // the whole path is walkable from the top door to the bottom-right door; the ledges are only the path
    const reach = await g_(() => { const g = window.__g, S = 24, sx = Math.round((g.ERX + g.ER_IN.x + 60) / S), sy = Math.round((g.ERY + g.ER_IN.y) / S), tx = g.ERX + g.ER_OUT.x, ty = g.ERY + g.ER_OUT.y, seen = new Set([sx + ',' + sy]), q = [[sx, sy]]; let best = 1e9, n = 0;
      while (q.length) { const [x, y] = q.shift(); n++; best = Math.min(best, Math.hypot(x * S - tx, y * S - ty)); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + ',' + (y + dy); if (seen.has(k) || !g.erFree((x + dx) * S, (y + dy) * S)) continue; seen.add(k); q.push([x + dx, y + dy]); } } return [best, n]; });
    check(reach[0] < 80, 'the path should lead all the way down to the bottom-right door: ' + reach);
    check(await g_(() => { const g = window.__g; return !g.erFree(g.ERX + 1000, g.ERY + g.erLedgeY(1000, 1) + 140) && !g.erFree(g.ERX + 1000, g.ERY + g.erLedgeY(1000, 1) - 120) && g.erFree(g.ERX + 1000, g.ERY + g.erLedgeY(1000, 1)); }), 'up on the ledge the party should keep to the path');
    check(await g_(() => window.__g.THFOES.filter(f => f.er).length >= 6 && window.__g.THFOES.filter(f => f.er).every(f => f.hy - window.__g.ERY > 1600)), 'foes should roam only the lower ground');
    check(await g_(() => { const g = window.__g, L = g.ER_LAKE; return !g.erFree(g.ERX + L.x, g.ERY + L.y) && !g.erFree(g.ERX + 2450, g.ERY + 1790); }), 'the pond and the river should not be wadeable');
    for (const [lx, nm] of [[700, 'foot1'], [1000, 'foot2'], [2400, 'foot3']]) { await at(lx, 0, null, 10); await g_((lx) => { const g = window.__g; g.lum.y = g.ERY + g.erLedgeY(lx, 1); g.cam.y = g.lum.y; }, lx); await wait(700); await p.screenshot({ path: path.join(SHOTS, `er-${nm}-${vp}.png`) }); }
    check(await g_(() => { const g = window.__g; return g.erInSea(3050, 780) && !g.erFree(g.ERX + 3050, g.ERY + 780) && !g.erInSea(2800, 640); }), 'past the path round the right-hand turn should be open sea, not walkable');
    for (const [lx, ly, nm] of [[2800, 700, 'edge1'], [2700, 1000, 'edge2'], [2750, 1350, 'edge3'], [2750, 1800, 'cliffbase'], [2100, 1700, 'river']]) { await at(lx, ly, null, 10); await wait(700); await p.screenshot({ path: path.join(SHOTS, `er-${nm}-${vp}.png`) }); }   /* the cliff edge over the sea */
    await at(1500, 0, null, 10); await g_(() => { const g = window.__g; g.lum.y = g.ERY + g.erLedgeY(1500, 1); g.cam.y = g.lum.y + 200; }); await wait(900); await p.screenshot({ path: path.join(SHOTS, `er-falls1-${vp}.png`) });
    await at(1150, 495, 'grass-end');
    await at(250, 420, 'cave-front'); check(await g_(() => { const g = window.__g; return !g.erFree(g.ERX + 250, g.ERY + g.erLedgeY(250, 1) - 80) && !g.erFree(g.ERX + 120, g.ERY + g.erLedgeY(120, 1)); }), 'no one should walk into the cave mouth or the rock wall on the left');
    await at(2880, 780, 'turn');
    await g_(() => { const g = window.__g; g.lum.x = g.ERX + 1500; g.lum.y = g.ERY + g.erLedgeY(1500, 2); g.cam.x = g.lum.x; g.cam.y = g.lum.y + 150; }); await wait(900); await p.screenshot({ path: path.join(SHOTS, `er-falls2-${vp}.png`) });
    await at(400, 1480, 'leftturn');
    await at(560, 1310, 'leftturn-top'); await at(800, 1230, 'leftturn-ledge');
    check(await g_(() => { const g = window.__g; return [[800, 1230], [560, 1310], [400, 1480], [380, 1600]].every(([x, y]) => g.erFree(g.ERX + x, g.ERY + y)); }), 'the path round the left turn should be walkable');
    await at(1520, 1800, 'pond');
    await at(2300, 2500, 'forest');
    await at(2900, 3260, 'exit', 500);
    check(await g_(() => !!(window.__g.NEAR && window.__g.NEAR.door)), 'the way on should show in the bottom-right corner');
    await at(290, 480, null, 500); check(await g_(() => !!(window.__g.NEAR && window.__g.NEAR.door)), 'the door back into the fortress should show at the top-left');
  },
  async 'mt-gobo-falls'(p) {
    // Mountainside Trail: a lone gobo waits on the big rock left of the falls; when the falls come into view the view pauses on him as he drops off and walks behind the water
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => window.__g.startChapter3(1)); await wait(1500);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.WEVENT.on = false; g.C3.party = 1; g.C3.mtIn = g.C3.mtLost = 1; g.C3.mtFalls = 0; g.enterMT(false); setInterval(() => g.THFOES.forEach(f => f.calm = 99), 50); }); await wait(5500);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.lum.x = g.MTX + 2700; g.lum.y = g.MTY + 760; let k = 0; while (!g.mtFree(g.lum.x, g.lum.y) && k++ < 60) g.lum.y -= 10; g.cam.x = g.MTX + 3150; g.cam.y = g.MTY + 700; g.WEVENT.on = true; }); await wait(700);
    await p.screenshot({ path: path.join(SHOTS, `mt-gobo-rock-${vp}.png`) });
    check(await g_(() => window.__g.mtFallNear() > 0.1), 'the waterfall should be heard near the falls');
    const end = async () => { for (let i = 0; i < 8; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; const cb = g.DLG.onEnd; g.DLG.onEnd = null; cb && cb(); }); await wait(250); } };
    await end(); await g_(() => { const g = window.__g; g.WEVENT.on = false; g.lum.x = g.MTX + 2830; }); await wait(300);
    check(await g_(() => window.__g.MTG.on === 1 && window.__g.WEVENT.on), 'the view should pause on the gobo when the falls come into view');
    await wait(1650); await p.screenshot({ path: path.join(SHOTS, `mt-gobo-drop-${vp}.png`) });
    await wait(900); await p.screenshot({ path: path.join(SHOTS, `mt-gobo-walk-${vp}.png`) });
    for (let i = 0; i < 40 && !await g_(() => window.__g.DLG.active); i++) await wait(200);
    check(await g_(() => window.__g.MTG.on === 2 && /behind the waterfall/.test((window.__g.DLG.lines || []).map(l => l[1]).join(' '))), 'after the gobo vanishes the party should talk about the waterfall');
    await end(); await g_(() => { const g = window.__g; g.WEVENT.on = false; g.cam.x = g.MTX + 2900; g.cam.y = g.MTY + 1300; g.lum.x = g.MTX + 2700; g.lum.y = g.MTY + 1000; let k = 0; while (!g.mtFree(g.lum.x, g.lum.y) && k++ < 60) g.lum.y -= 10; }); await wait(400);
    await p.screenshot({ path: path.join(SHOTS, `mt-lake-${vp}.png`) });
    await g_(() => { const g = window.__g; g.lum.x = g.MTX + 3380; g.lum.y = g.MTY + 690; g.cam.x = g.lum.x; g.cam.y = g.lum.y + 150; }); await wait(600); await p.screenshot({ path: path.join(SHOTS, `mt-lake-east-${vp}.png`) });   // the lake ends against the mountain wall on its east side   // the three boulders where the river meets the lake
  },
  async 'snoozecaps'(p) {
    // Chapter 3: the Snoozecaps for the kitchen stew are picked by the pool under the falls on the Mountainside Trail
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => window.__g.startChapter3(1)); await wait(1500);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.WEVENT.on = false; g.C3.party = 1; g.C3.mtIn = g.C3.mtLost = g.C3.mtFalls = 1; g.enterMT(false); setInterval(() => g.THFOES.forEach(f => f.calm = 99), 50); }); await wait(600);
    await wait(600); const spots = await g_(() => { const g = window.__g; return g.mtSnoozeSpots().map(p => [g.MTX + p.x, g.MTY + p.y]); });
    check(spots.length >= 4, 'there should be several Snoozecap patches along the north side of the trail');
    check(await g_(S => S.every(([x, y]) => window.__g.mtFree(x - 40, y + 20) || window.__g.mtFree(x, y + 30)), spots), 'every Snoozecap patch should be reachable');
    for (let i = 0; i < spots.length; i++) { await g_(([x, y]) => { const g = window.__g; g.MTT.t = 99; g.DLG.active = false; g.lum.x = x - 120; g.lum.y = y + 60; g.cam.x = x; g.cam.y = y - 40; }, spots[i]); await wait(700); await p.screenshot({ path: path.join(SHOTS, `mt-snooze-spot${i}-${vp}.png`) }); }   // each patch stands in front of the rocks behind it
    const spot = spots[1];
    check(await g_(([x, y]) => window.__g.mtFree(x, y + 30) || window.__g.mtFree(x - 30, y) || window.__g.mtFree(x + 30, y), spot), 'the Snoozecap patch should be reachable');
    for (let i = 0; i < 8; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; const cb = g.DLG.onEnd; g.DLG.onEnd = null; cb && cb(); }); await wait(250); }
    await g_(([x, y]) => { const g = window.__g; g.MTT.t = 99; g.lum.x = x - 40; g.lum.y = y + 20; g.cam.x = g.lum.x; g.cam.y = g.lum.y - 50; }, spot); await wait(5000);
    await p.screenshot({ path: path.join(SHOTS, `mt-snooze-${vp}.png`) });
    check(await g_(() => !!(window.__g.NEAR && !window.__g.NEAR.door)), 'the patch should be in reach');
    await g_(([x, y]) => { const g = window.__g; g.THINT.find(o => !o.door && !o.forage && Math.abs(o.x - x) < 2 && Math.abs(o.y - y) < 2).onInteract(); }, spot); await wait(1300);
    check(await g_(() => !window.__g.THINT.some(o => o.reach > 0 && !o.door && !o.forage && window.__g.mtSnoozeSpots().some(p => Math.abs(o.x - window.__g.MTX - p.x) < 2))), 'picking one patch should make every other patch disappear');
    check(await g_(() => window.__g.BAG.includes('gfjar') && window.__g.C3.snooze && /Snoozecaps/.test((window.__g.DLG.lines || []).map(l => l[1]).join(' '))), 'picking the patch should give the Snoozecaps and Alma should name them');
    await p.screenshot({ path: path.join(SHOTS, `mt-snooze-picked-${vp}.png`) });
  },
  async 'mountain-trail'(p) {
    // Chapter 3: through the east door, the river trail fades out and the party is lost; the river ends at a waterfall; behind it, the goblin fortress yard and first hall
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    // coming back out from behind the falls, Lum stands on the ledge and can walk away; the cliff right of the falls is solid; the yard's floor stays off the gates
    await g_(() => { const g = window.__g; g.startChapter3(1); }); await wait(2600);
    for (let i = 0; i < 10; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; g.DLG.onEnd && g.DLG.onEnd(); }); await wait(300); }
    // all the grass north of the river is walkable up to the mountain face (only its rocks and trunks block)
    check(await g_(() => { const g = window.__g; let f = 0, n = 0, rs = 0, cr = 0; for (let lx = 200; lx < 2600; lx += 40) for (let ly = 470; ly < 1100; ly += 40) { const x = g.MTX + lx, y = g.MTY + ly; if (g.mrivSide(x, y) > -100) continue; n++; if (g.mtFree(x, y)) f++; else if (g.MT_NSOLID.some(([cx, cy, rx, ry]) => ((lx - cx) / rx) ** 2 + ((ly - cy) / ry) ** 2 < 1)) rs++; else if (g.MT_CRAGS.some(([cx, cy, r]) => ((lx - cx) / r) ** 2 + ((ly - cy) / (r * .5)) ** 2 < 1)) cr++; } return [f / n, g.mtFree(g.MTX + 1000, g.MTY + 420), rs / n, cr / n]; }).then(r => r[0] > .75 && !r[1]), 'the grass north of the river should be walkable up to the mountain');
    check(await g_(() => { const g = window.__g; g.DLG.active = false; g.enterMT(true); const x0 = g.lum.x, y0 = g.lum.y; let moved = 0;
      for (const [dx, dy] of [[-1, 0], [0, 1], [-1, 1], [1, 0]]) if (g.mtFree(x0 + dx * 12, y0 + dy * 12)) moved++;
      return g.mtFree(x0, y0) && moved > 0 && !g.mtFree(g.MTX + g.MT_POOL.x + 200, g.MTY + g.MT_POOL.y - 160); }), 'from the fortress Lum should land on the ledge, free to walk, with rock to the right of the falls');
    await g_(() => { const g = window.__g; g.C3.gfYard = 1; g.WEVENT.on = false; g.DLG.active = false; g.enterDun(42, 590, 735, 1); g.lum.x = 560; g.lum.y = 560; }); await wait(1200);
    check(await g_(() => window.__g.dunFree(window.__g.lum.x, window.__g.lum.y)), 'Lum should be stepped back onto the floor if a save left her off it: ' + await g_(() => { const g = window.__g; return JSON.stringify([g.SCENE, g.DUN.room, Math.round(g.lum.x), Math.round(g.lum.y), g.WEVENT.on, g.DLG.active, g.BATTLE.on, g.DUN.stuckT]); }));
    await g_(() => { const g = window.__g; g.lum.x = 930; g.lum.y = 456; }); await wait(700); await p.screenshot({ path: path.join(SHOTS, `fortress-entrance-${vp}.png`) });
    await g_(() => { window.__g.C3.gfYard = 0; });
    check(await g_(() => { const g = window.__g; g.enterDun(42, 590, 735, 1); return g.dunFree(680, 560) && !g.dunFree(760, 560) && !g.dunFree(900, 480) && !g.dunFree(560, 560); }), 'the fortress yard floor should keep off the gates and fences');
    const end = async () => { for (let i = 0; i < 8; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; const cb = g.DLG.onEnd; g.DLG.onEnd = null; cb && cb(); }); await wait(250); } };
    await g_(() => window.__g.startChapter3(1)); await wait(2000); await end();
    await g_(() => { const g = window.__g; g.enterHome(); g.c3PartyJoins(); setInterval(() => g.THFOES.forEach(f => f.calm = 99), 50); }); await wait(500); await end();
    await g_(() => window.__g.enterMT(false)); await wait(1600);
    check(await g_(() => window.__g.inMT() && window.__g.mtFree(window.__g.lum.x, window.__g.lum.y)), 'the east door should lead to the Mountainside Trail');
    for (let i = 0; i < 20 && !await g_(() => window.__g.DLG.active); i++) await wait(200);
    const intro = await g_(() => { const g = window.__g; return (g.DLG.active ? g.DLG.lines.map(l => l[1]).join(' ') : 'none') + ' / ' + JSON.stringify({ t: g.C3.mtIn, scene: g.SCENE, x: g.lum.x - g.MTX, b: g.BATTLE.on, w: g.WEVX.on, f: g.FADEX.dir, mt: g.MTT.t, m: g.MENU.open, ch: g.CH, pend: g.BATTLE.pending }); });
    check(/harbor/i.test(intro), 'Amroth should say the trail follows the river to the harbor: ' + intro);
    await p.screenshot({ path: path.join(SHOTS, `mt-start-${vp}.png`) }); await end(); await p.keyboard.down('ArrowRight'); await wait(1600); await p.keyboard.up('ArrowRight'); await wait(900);
    await p.screenshot({ path: path.join(SHOTS, `mt-party-${vp}.png`) });
    // the whole valley can be walked from the way in to the ledge behind the falls
    const reach = await g_(() => { const g = window.__g, S = 24, sx = Math.round((g.MTX + g.MT_IN.x + 80) / S), sy = Math.round((g.MTY + g.MT_IN.y) / S), tx = g.MTX + g.MT_DOOR.x, ty = g.MTY + g.MT_DOOR.y, seen = new Set([sx + ',' + sy]), q = [[sx, sy]]; let best = 1e9;
      while (q.length) { const [x, y] = q.shift(); best = Math.min(best, Math.hypot(x * S - tx, y * S - ty)); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + ',' + (y + dy); if (seen.has(k) || !g.mtFree((x + dx) * S, (y + dy) * S)) continue; seen.add(k); q.push([x + dx, y + dy]); } } return best; });
    check(reach < 60, 'the ledge behind the falls should be reachable from the way in: ' + Math.round(reach));
    await g_(() => { const g = window.__g; g.lum.x = g.MTX + g.MT_LOST; g.lum.y = g.MTY + 1100; let k = 0; while (!g.mtFree(g.lum.x, g.lum.y) && k++ < 60) g.lum.y -= 10; g.cam.x = g.lum.x; g.cam.y = g.lum.y; }); await wait(800);
    check(await g_(() => /stops/.test((window.__g.DLG.lines || []).map(l => l[1]).join(' '))), 'the party should find the trail gives out');
    await p.screenshot({ path: path.join(SHOTS, `mt-lost-${vp}.png`) }); await end();
    await g_(() => { const g = window.__g; g.lum.x = g.MTX + g.MT_POOL.x - 420; g.lum.y = g.MTY + 760; let k = 0; while (!g.mtFree(g.lum.x, g.lum.y) && k++ < 60) g.lum.y -= 10; g.cam.x = g.lum.x; g.cam.y = g.lum.y; }); await wait(800);
    await wait(1200); await p.screenshot({ path: path.join(SHOTS, `mt-gobos-run-${vp}.png`) });
    for (let i = 0; i < 40 && !await g_(() => window.__g.DLG.active); i++) await wait(200);
    check(await g_(() => /behind the waterfall/.test((window.__g.DLG.lines || []).map(l => l[1]).join(' '))), 'the party should see the gobos go behind the waterfall');
    await end(); await wait(900);
    await p.screenshot({ path: path.join(SHOTS, `mt-falls-${vp}.png`) });
    await g_(() => { const g = window.__g; g.lum.x = g.MTX + g.MT_DOOR.x; g.lum.y = g.MTY + g.MT_DOOR.y + 22; }); await wait(700);
    await p.screenshot({ path: path.join(SHOTS, `mt-behind-falls-${vp}.png`) });
    await g_(() => window.__g.NEAR.onInteract()); await wait(1500);
    check(await g_(() => window.__g.SCENE === 'dun' && window.__g.DUNX.room === 53 && window.__g.dunFree(window.__g.lum.x, window.__g.lum.y)), 'behind the falls should lead to the tunnel');
    // the tunnel: a dying gobo warns them off, then passes; his pouch holds 3 Healing Potions
    for (let i = 0; i < 20 && !await g_(() => window.__g.DLG.active); i++) await wait(200);
    await p.screenshot({ path: path.join(SHOTS, `tunnel-gobo-${vp}.png`) });
    check(await g_(() => window.__g.DLG.lines[0][0] === 'Gobo' && /dragon/.test(window.__g.DLG.lines.map(l => l[1]).join(' '))), 'the dying gobo should warn of the dragon');
    await end(); await wait(1800); await end(); await wait(300);
    const pots = await g_(() => window.__g.BAG.filter(i => i === 'potion').length);
    await g_(() => { const g = window.__g; g.lum.x = 790; g.lum.y = 700; }); await wait(500); await g_(() => window.__g.NEAR.onInteract()); await wait(400);
    check(await g_(() => window.__g.C3.tunGobo && window.__g.BAG.filter(i => i === 'potion').length) === pots + 3, 'the gobo should leave 3 Healing Potions');
    await g_(() => { const g = window.__g; g.lum.x = 689; g.lum.y = 430; }); await wait(500); await g_(() => window.__g.NEAR.onInteract()); await wait(1500);
    check(await g_(() => window.__g.DUNX.room === 42 && window.__g.dunFree(window.__g.lum.x, window.__g.lum.y)), 'the light at the end of the tunnel should lead to the fortress yard');
    // the yard: the gobos lose to the Rock Dragon, which chases the last one into the cave
    await wait(1300); await p.screenshot({ path: path.join(SHOTS, `fortress-yard-fight-${vp}.png`) });
    check(await g_(() => window.__g.RZOOM.k > .97), 'the camera should stay close and follow the dragon in the yard fight, not pull back');
    await wait(1800); await p.screenshot({ path: path.join(SHOTS, `fortress-yard-fight2-${vp}.png`) });
    for (let i = 0; i < 100 && !await g_(() => window.__g.DLG.active && window.__g.C3.gfYard); i++) await wait(200);
    check(await g_(() => /rock dragon/i.test((window.__g.DLG.lines || []).map(l => l[1]).join(' '))), 'the party should watch the dragon beat the gobos');
    await end(); await wait(400);
    check(await g_(() => (window.__g.C3.gfBodies42 || []).length >= 4), 'knocked-out gobos should be left lying in the yard');
    await p.keyboard.down('ArrowUp'); await wait(1400); await p.keyboard.up('ArrowUp'); await wait(500);
    await p.screenshot({ path: path.join(SHOTS, `fortress-yard-${vp}.png`) });
    check(await g_(() => { const g = window.__g; return g.dunFree(1000, 456) && g.dunFree(940, 440) && ![[1090, 560], [1150, 650], [1232, 632]].some(([x, y]) => g.dunFree(x, y)); }), 'the yard should reach the back opening, but not down the wall to the cave on the right');
    check(await g_(() => { const g = window.__g; return g.dunFree(745, 490) && g.dunFree(820, 495) && g.dunFree(700, 480) && !g.dunFree(820, 540) && !g.dunFree(940, 495); }), 'the yard behind the right fence and post should be walkable, not the fence or the tower');
    await g_(() => { const g = window.__g; g.lum.x = 772; g.lum.y = 492; }); await wait(900); await p.screenshot({ path: path.join(SHOTS, `fortress-yard-fence-${vp}.png`) });
    await g_(() => { const g = window.__g; g.lum.x = 940; g.lum.y = 462; }); await wait(600);
    await p.screenshot({ path: path.join(SHOTS, `fortress-yard-wall-${vp}.png`) });
    await g_(() => window.__g.NEAR.onInteract()); await wait(1600); await end();
    check(await g_(() => window.__g.DUNX.room === 43 && window.__g.dunFree(window.__g.lum.x, window.__g.lum.y)), 'the back opening should lead into the fortress hall');
    // the hall, the first time in: the party hide at the bottom; ten gobos pour in and fight the dragon; it flattens them all and leaves by the back tunnel
    check(await g_(() => window.__g.GF.cut === 3 && window.__g.GF.gobos.length === 10 && !!window.__g.GF.dr), 'the hall should open on the dragon and ten gobos');
    for (let i = 0; i < 20 && !await g_(() => window.__g.DLG.active); i++) await wait(150);
    await end(); await wait(2600);
    check(await g_(() => { const g = window.__g; return g.GF.hs >= 2 && g.lum.y > 720; }), 'the party should hide at the bottom of the hall');
    for (let i = 0; i < 30 && await g_(() => window.__g.GF.gobos.filter(g => g.st === 'atk').length < 4); i++) await wait(200);
    await p.screenshot({ path: path.join(SHOTS, `fortress-hall-${vp}.png`) });
    check(await g_(() => window.__g.RZOOM.k > .97), 'the hall fight should follow the dragon without pulling back');
    for (let i = 0; i < 40 && await g_(() => !window.__g.GF.gobos.some(g => g.st === 'fly' || g.st === 'down')); i++) await wait(150);
    await p.screenshot({ path: path.join(SHOTS, `fortress-hall-fling-${vp}.png`) });
    for (let i = 0; i < 120 && !await g_(() => window.__g.GF.hs === 3); i++) await wait(250);
    await wait(1600); await p.screenshot({ path: path.join(SHOTS, `fortress-hall-leaves-${vp}.png`) });
    for (let i = 0; i < 80 && !await g_(() => window.__g.C3.gfDone); i++) { await end(); await wait(250); }
    check(await g_(() => (window.__g.C3.gfBodies43 || []).length >= 6), 'the flattened gobos should stay lying in the hall');
    await wait(900); await p.screenshot({ path: path.join(SHOTS, `fortress-hall-after-${vp}.png`) });
    check(await g_(() => { const g = window.__g; return g.C3.gfDone && g.C3.gfHallCut && !g.GF.dr && !g.GF.gobos.length && !g.WEVENT.on; }), 'the dragon should flatten every gobo and leave by the back tunnel, opening the way on: ' + await g_(() => JSON.stringify({ hs: window.__g.GF.hs, st: window.__g.GF.gobos.map(g => g.st) })));
    await end();
    // the Gobo Booties: a hand emote over one of the gobos the dragon left lying in the hall
    await g_(() => { const g = window.__g; g.enterDun(43, 160, 600, 1); }); await wait(1200);
    await g_(() => { const g = window.__g, b = g.GFH_SCATTER[0]; g.lum.x = b[0] - 40; g.lum.y = b[1] + 20; }); await wait(700);
    await p.screenshot({ path: path.join(SHOTS, `gf-hall-booties-${vp}.png`) });
    check(await g_(() => { const g = window.__g, n = g.NEAR; return n && n.grab && n.grab() && !g.C3.gf_boots; }), 'a hand emote shows over the fallen gobo with the Gobo Booties');
    await g_(() => window.__g.NEAR.onInteract()); await wait(500);
    check(await g_(() => window.__g.BAG.includes('gfboots') && window.__g.C3.gf_boots && !window.__g.DLG.active), 'the fallen gobo gives the Gobo Booties, toast only');
    await g_(() => { const g = window.__g; g.TOAST && (g.TOAST.t = 99); g.lum.x = 160; g.lum.y = 600; }); await wait(600);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1500);
    check(await g_(() => window.__g.DUNX.room === 42), 'the hall gate should lead back to the yard');
    // a trail foe in battle
    await g_(() => window.__g.startEncounter({ kind: 'dryad', scene: 'thorn', x: 0, y: 0, s: 1, pack: 1, calm: 0 }, 'normal'));
    for (let i = 0; i < 60; i++) { await wait(150); if (await g_(() => window.__g.BATTLE.phase) === 'heroMenu') break; }
    await wait(1800); await p.screenshot({ path: path.join(SHOTS, `mt-battle-${vp}.png`) });
  },
  async 'gobo-rooms'(p) {
    // Chapter 3: the rooms deeper in the gobo fortress, a stealth mission: every room's puzzle gets rid of its gobos; pebbles, shadows, Nib the prisoner, the ladder out
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    const end = async () => { for (let i = 0; i < 8; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; const cb = g.DLG.onEnd; g.DLG.onEnd = null; cb && cb(); }); await wait(250); } };
    const go = async (r) => { await g_(r => { const g = window.__g, [x, y] = g.GFR[r].entry; g.enterDun(r, x, y, 1); }, r); await wait(1400); await end(); await wait(300); };
    const use = async (x, y) => { await g_(([x, y]) => { const g = window.__g, d = g.DUNINT.find(d => d.x === x && d.y === y && d.reach > 0) || g.DUNINT.find(d => d.x === x && d.y === y); if (!d) throw new Error('no spot ' + x + ',' + y); d.onInteract(); }, [x, y]); await wait(400); };
    const until = async (f, n = 60) => { for (let i = 0; i < n; i++) { await end(); if (await g_(f)) return true; await wait(200); } return false; };
    await g_(() => window.__g.startChapter3(1)); await wait(2000); await end();
    await g_(() => { const g = window.__g; g.enterHome(); g.c3PartyJoins(); Object.assign(g.C3, { gfYard: 1, gfHall: 1, gfDone: 1 }); }); await wait(500); await end();
    // every door in every room can be walked to from where the party comes in
    for (const r of [44, 45, 46, 47, 48, 49, 50, 51, 52]) {
      await go(r);
      const bad = await g_(() => { const g = window.__g, S = 10, [ex, ey] = g.GFR[g.DUNX.room].entry, seen = new Set(), q = [[Math.round(ex / S), Math.round(ey / S)]], out = [];
        if (!g.dunFree(ex, ey)) return ['entry not on the floor'];
        while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + ',' + (y + dy); if (seen.has(k) || !g.dunFree((x + dx) * S, (y + dy) * S)) continue; seen.add(k); q.push([x + dx, y + dy]); } }
        for (const d of g.DUNINT) { if (d.reach < 0) continue; let ok = false; for (const k of seen) { const [x, y] = k.split(',').map(Number); if (Math.hypot(x * S - d.x, y * S - d.y) < d.reach - 6) { ok = true; break; } } if (!ok) out.push(d.x + ',' + d.y); }
        for (const [x, y] of g.GFR[g.DUNX.room].hides) if (!g.dunFree(x, y)) out.push('hide ' + x + ',' + y);
        return out; });
      check(bad.length === 0, `room ${r}: spots out of reach: ${bad.join(' ')}`);
      check(await g_(() => !window.__g.BATTLE.pending && !window.__g.BATTLE.on), `room ${r}: no gobo should see the party as it comes in`);
      await p.screenshot({ path: path.join(SHOTS, `gf-room${r}-${vp}.png`) });
    }
    // mess hall: a pebble turns a gobo's head; there are no hiding spots
    await g_(() => { const g = window.__g, [x, y] = g.GFR[44].entry; g.enterDun(44, x, y, 1); }); await wait(1000);
    await p.screenshot({ path: path.join(SHOTS, `gf-mess-stairs-${vp}.png`) });
    for (let i = 0; i < 40 && !await g_(() => window.__g.DLG.active); i++) await wait(200);
    check(await g_(() => (window.__g.DLG.lines || []).some(l => /stand guard against the intruder/.test(l[1]))), 'the mess hall guards should come down the steps and say they must stand guard');
    await p.screenshot({ path: path.join(SHOTS, `gf-mess-guard-${vp}.png`) }); await end(); await wait(400);
    check(await g_(() => window.__g.GF.gobos.length === 2 && !!window.__g.GF.nib && window.__g.C3.gf_messIn && !window.__g.GF.cut), 'the mess hall should have two gobos and Nib in the cell');
    await g_(() => { const g = window.__g; g.lum.x = 700; g.lum.y = 700; g.lum.aimx = 1; g.lum.aimy = -.4; g.gfThrow(); }); await wait(900);
    check(await g_(() => window.__g.GF.gobos.some(g => g.st === 'inv')), 'a pebble should make a gobo go and look');
    await p.screenshot({ path: path.join(SHOTS, `gf-pebble-${vp}.png`) });
    await g_(() => { const g = window.__g; g.lum.x = 160; g.lum.y = 508; }); await wait(400);
    check(await g_(() => !window.__g.gfHidden() && Object.values(window.__g.GFR).every(r => !r.hides.length)), 'the fortress should have no hiding spots');
    await p.screenshot({ path: path.join(SHOTS, `gf-hidden-${vp}.png`) });
    // the crates while the guards stand: "Search Crate?", the guards rush over and fight; the tunic is found after the battle
    await g_(() => { const g = window.__g; g.lum.x = 1110; g.lum.y = 620; }); await wait(300);
    await use(1150, 592); check(await g_(() => window.__g.CHOICE.on && /Search Crate\?/.test(window.__g.CHOICE.q)), 'the crates should ask "Search Crate?"');
    await g_(() => window.__g.pickChoice(0)); await wait(700); await p.screenshot({ path: path.join(SHOTS, `gf-crate-rush-${vp}.png`) });
    check(await g_(() => !!window.__g.GF.rush && !window.__g.BAG.includes('gftunic')), 'with the guards at their posts, searching the crates should bring them running');
    for (let i = 0; i < 30 && !await g_(() => window.__g.BATTLE.on); i++) await wait(200);
    check(await g_(() => window.__g.BATTLE.on && window.__g.C3.gfSpotted === 1), 'the guards should fight the party (and it counts as being spotted)'); await g_(() => { window.__g.C3.gfSpotted = 0; });
    await g_(() => { const B = window.__g.BATTLE; B.foes.forEach(f => f.hp = 0); B.phase = 'win'; B.t = 0; B.rewarded = 0; }); await wait(1500);
    for (let i = 0; i < 20 && await g_(() => window.__g.BATTLE.on); i++) { await p.keyboard.press('Space'); await wait(300); }
    for (let i = 0; i < 40 && !await g_(() => window.__g.BAG.includes('gftunic')); i++) { await end(); await wait(250); }
    check(await g_(() => window.__g.BAG.includes('gftunic') && window.__g.C3.gf_tunic && !window.__g.GF.rush), 'the Gobo Tunic should be found after the battle: ' + await g_(() => { const g = window.__g, R = g.GF.rush; return JSON.stringify([g.BATTLE.on, g.BATTLE.pending, g.BATTLE.phase, R && R.list.map(b => [b.st, b.gone]), g.DUNX && g.DUNX.room]); }));
    await wait(400); await p.screenshot({ path: path.join(SHOTS, `gf-crate-won-${vp}.png`) });
    await g_(() => { const g = window.__g; g.C3.gf_tunic = 0; g.BAG.splice(g.BAG.indexOf('gftunic'), 1); g.GF.gobos.forEach(b => { b.st = 'patrol'; b.daze = 0; b.calm = 0; }); }); await wait(300);
    await g_(() => { const g = window.__g; g.lum.x = 640; g.lum.y = 735; }); await wait(300);
    await use(520, 476); check(await g_(() => /afraid|dark/.test((window.__g.DLG.lines || []).map(l => l[1]).join(' '))), 'a guard should say he is afraid of the dark after the first torch goes out');
    await p.screenshot({ path: path.join(SHOTS, `gf-dark1-${vp}.png`) }); await end();
    for (const [x, y] of [[662, 462], [118, 506], [1000, 492], [1255, 615]]) { await use(x, y); await end(); }
    check(await until(() => window.__g.C3.gf_mess && window.__g.GF.gobos.every(g => g.st === 'leave' || g.st === 'gone')), 'dousing the torches should send the mess-hall gobos running');
    await wait(600); await p.screenshot({ path: path.join(SHOTS, `gf-mess-dark-${vp}.png`) });
    await use(1150, 592); check(await g_(() => window.__g.CHOICE.on), 'the crates should ask to be searched'); await g_(() => window.__g.pickChoice(0)); await wait(300);
    check(await g_(() => window.__g.BAG.includes('gftunic') && !window.__g.GF.rush), 'with the guards gone, the Gobo Tunic is found behind the crates with no battle');
    // kitchen: the Snoozecaps in the stew, then the roast
    await go(45);
    // the roast while the cook and scullion are awake: "Steal the roast?"; No closes it, Yes brings them running for a fight, and the roast is the party's once they're beaten
    await use(922, 472); check(await g_(() => window.__g.CHOICE.on && /Steal the roast\?/.test(window.__g.CHOICE.q)), 'the spit should ask "Steal the roast?"');
    await g_(() => window.__g.pickChoice(1)); await wait(400);
    check(await g_(() => !window.__g.GF.rush && !window.__g.BAG.includes('gfroast') && !window.__g.BATTLE.on && !window.__g.BATTLE.pending), 'No should leave the roast and start no fight');
    await use(922, 472); await g_(() => window.__g.pickChoice(0)); await wait(700); await p.screenshot({ path: path.join(SHOTS, `gf-roast-rush-${vp}.png`) });
    check(await g_(() => !!window.__g.GF.rush && !window.__g.BAG.includes('gfroast')), 'Yes with the cooks awake should bring them running');
    for (let i = 0; i < 30 && !await g_(() => window.__g.BATTLE.on); i++) await wait(200);
    check(await g_(() => window.__g.BATTLE.on), 'the cooks should fight the party for the roast');
    await g_(() => { const B = window.__g.BATTLE; B.foes.forEach(f => f.hp = 0); B.phase = 'win'; B.t = 0; B.rewarded = 0; }); await wait(1500);
    for (let i = 0; i < 20 && await g_(() => window.__g.BATTLE.on); i++) { await p.keyboard.press('Space'); await wait(300); }
    for (let i = 0; i < 40 && !await g_(() => window.__g.BAG.includes('gfroast')); i++) { await end(); await wait(250); }
    check(await g_(() => window.__g.BAG.includes('gfroast') && window.__g.C3.gf_roast && !window.__g.GF.rush), 'the Roast Boar should be the party\'s after the fight');
    await g_(() => { const g = window.__g; g.C3.gf_roast = 0; g.C3.gfSpotted = 0; g.BAG.splice(g.BAG.indexOf('gfroast'), 1); }); await go(45);
    await use(760, 682); check(await g_(() => /drowsy/.test((window.__g.DLG.lines || []).map(l => l[1]).join(' '))), 'without Snoozecaps the stew should only hint'); await end();
    check(await g_(() => !window.__g.DUNINT.some(d => d.x === 510 && d.y === 530)), 'the Snoozecaps should no longer sit on the kitchen table');
    await g_(() => { const g = window.__g; g.C3.snooze = 1; g.giveItem('gfjar'); });
    check(await g_(() => { const d = window.__g.DUNINT.find(d => d.x === 760 && d.y === 682); return d && d.grab && d.grab(); }), 'with Snoozecaps the stew should show the hand emote');
    await use(760, 682); check(await g_(() => window.__g.CHOICE.on && /Toss in the Snoozecaps/.test(window.__g.CHOICE.q)), 'the stew should ask to toss in the Snoozecaps'); await g_(() => { const g = window.__g, o = g.CHOICE.opts[0]; g.CHOICE.on = false; o[1](); }); await end();
    await wait(400); await p.screenshot({ path: path.join(SHOTS, `gf-kitchen-fire-${vp}.png`) });
    check(await until(() => window.__g.C3.gf_kitchen), 'the cook and scullion should fall asleep');
    await p.screenshot({ path: path.join(SHOTS, `gf-kitchen-asleep-${vp}.png`) });
    await use(922, 472); check(await g_(() => window.__g.CHOICE.on && /Steal the roast/.test(window.__g.CHOICE.q)), 'asleep, the spit still asks'); await g_(() => window.__g.pickChoice(0)); await wait(300); await end();
    check(await g_(() => window.__g.BAG.includes('gfroast') && !window.__g.BAG.includes('gfjar') && !window.__g.GF.rush && !window.__g.BATTLE.pending && !window.__g.C3.gfSpotted), 'with the cooks asleep the Roast Boar is taken unseen, and the Snoozecap Jar is used up');
    await wait(300); await p.screenshot({ path: path.join(SHOTS, `gf-kitchen-noboar-${vp}.png`) });
    // bridges hall: untie the rope
    await go(46); await g_(() => { const g = window.__g; g.lum.x = 440; g.lum.y = 596; }); await use(432, 560);
    check(await g_(() => window.__g.CHOICE.on && /Untie the rope/.test(window.__g.CHOICE.q)), 'the rope should ask "Untie the rope?"');
    await g_(() => { const g = window.__g, o = g.CHOICE.opts[0]; g.CHOICE.on = false; o[1](); });
    check(await until(() => window.__g.GF.ph === 1, 60), 'Lum should walk back to the front steps and the bridge should start to fall');
    check(await g_(() => Math.hypot(window.__g.lum.x - 250, window.__g.lum.y - 600) < 8), 'Lum should be on the front steps');
    await wait(1400); await p.screenshot({ path: path.join(SHOTS, `gf-bridge-fall-${vp}.png`) });
    check(await until(() => window.__g.GF.ph === 2, 60), 'the animation should play through once');
    await wait(3000); await p.screenshot({ path: path.join(SHOTS, `gf-bridge-after-${vp}.png`) }); await end();
    check(await until(() => window.__g.C3.gf_bridge && !window.__g.GF.cut && !window.__g.GF.gobos.length && window.__g.C3.gfBodies46.length === 2), 'both gobos should lie dead in the rubble and the way on open');
    // dungeon: pebble into the cell, slam the door on the jailer
    await go(51); await g_(() => { const g = window.__g; g.lum.x = 740; g.lum.y = 540; }); await wait(900); await p.screenshot({ path: path.join(SHOTS, `gf-dungeon-${vp}.png`) });
    check(await g_(() => { const n = window.__g.NEAR; return n && n.fire; }), 'the dungeon brazier should be a fire Lum can mix at');
    await g_(() => { const g = window.__g; g.lum.x = 470; g.lum.y = 600; g.lum.aimx = 0; g.lum.aimy = -1; g.gfThrow(); }); await wait(300);
    await g_(() => { const g = window.__g; g.lum.x = 300; g.lum.y = 705; });
    check(await until(() => { const j = window.__g.GF.gobos[0]; return j && j.x < 520 && j.y < 500; }, 80), 'the jailer should go into the cell to look: ' + await g_(() => JSON.stringify(window.__g.GF.gobos.map(g => [Math.round(g.x), Math.round(g.y), g.st, g.tx, g.ty]).concat([window.__g.GF.rings.length, window.__g.lum.x, window.__g.lum.y]))));
    await g_(() => { const g = window.__g; g.lum.x = 525; g.lum.y = 560; }); await use(520, 524); await end();
    await wait(600); await p.screenshot({ path: path.join(SHOTS, `gf-dungeon-shut-${vp}.png`) });
    check(await g_(() => window.__g.C3.gf_dungeon && !window.__g.BAG.includes('gfcellkey')), 'the jailer should be locked in, still holding his key');
    await use(520, 524); await end(); await wait(300);
    check(await g_(() => window.__g.C3.gf_jkey && window.__g.BAG.includes('gfcellkey') && window.__g.GF.gobos[0].st === 'caged'), 'talking to the caged jailer gives Lum the cell key, and he stays locked in');
    check(await g_(() => !window.__g.DUNINT.some(d => Math.abs(d.x - 272) < 5 && Math.abs(d.y - 640) < 5)), 'the Gobo Booties are no longer in the empty cell');
    await use(520, 524); check(await g_(() => { const g = window.__g, l = g.DLG.lines || g.DLG.q || []; return JSON.stringify(l).includes('Please let me out!!'); }), 'with the key taken, the caged jailer begs to be let out'); await end();
    await p.screenshot({ path: path.join(SHOTS, `gf-jailer-caged-${vp}.png`) });
    // free Nib
    await go(44); await g_(() => { const g = window.__g; g.lum.x = 760; g.lum.y = 600; }); await wait(300);
    await p.screenshot({ path: path.join(SHOTS, `gf-nib-cell-${vp}.png`) });
    await g_(() => { const g = window.__g; g.lum.x = 600; g.lum.y = 560; });
    await use(572, 480); check(await g_(() => window.__g.CHOICE.on && /Free Winkl/.test(window.__g.CHOICE.q)), 'the key should ask "Free Winkl?"'); await g_(() => { const g = window.__g, o = g.CHOICE.opts[0]; g.CHOICE.on = false; o[1](); }); await end(); await wait(1200);
    await p.screenshot({ path: path.join(SHOTS, `gf-nib-run-${vp}.png`) });
    check(await g_(() => { const n = window.__g.GF.nib; return !n || n.x > 650; }), 'Nib should run off toward the back steps');
    check(await g_(() => window.__g.C3.gf_nib && !window.__g.BAG.includes('gfcellkey')), 'the cell key should free Nib');
    // barracks: the roast lures the dragon through the wall
    await go(47); await g_(() => { const g = window.__g; g.lum.x = 700; g.lum.y = 650; }); await use(830, 600); check(await g_(() => window.__g.CHOICE.on && /Roast Boar/.test(window.__g.CHOICE.q)), 'the passage should ask to leave the roast'); await g_(() => { const g = window.__g, o = g.CHOICE.opts[0]; g.CHOICE.on = false; o[1](); }); await wait(500); await p.screenshot({ path: path.join(SHOTS, `gf-roast-${vp}.png`) });
    check(await until(() => window.__g.GF.dr && window.__g.GF.dr.a > .9, 80), 'the dragon should burst through the barracks wall'); await wait(200); await p.screenshot({ path: path.join(SHOTS, `gf-smash-${vp}.png`) });
    check(await until(() => window.__g.GF.kill === 1, 80), 'the dragon should round on the gobos'); await wait(1300);
    check(await until(() => window.__g.GF.dr && window.__g.GF.dr.x > 950, 120), 'the dragon should rampage over to the gobos on the right');
    if (vp === 'phone') check(await p.evaluate(() => Math.abs(window.__g.WCAM.x - window.__g.GF.dr.x) < 160), 'the camera should follow the dragon'); await p.screenshot({ path: path.join(SHOTS, `gf-smash-rampage-${vp}.png`) }); await p.screenshot({ path: path.join(SHOTS, `gf-smash-kill-${vp}.png`) });
    check(await until(() => window.__g.C3.gf_smash && !window.__g.GF.cut, 80), 'the dragon should smash the barracks wall and leave');
    await wait(500); await p.screenshot({ path: path.join(SHOTS, `gf-smashed-${vp}.png`) });
    check(await g_(() => (window.__g.C3.gfBodies47 || []).length >= 3), 'the dragon should kill the barracks gobos');
    await use(1100, 560); check(await g_(() => window.__g.BAG.includes('gfhood')), 'the Patchwork Hood should be in a bunk');
    // forge: steal the hammer, take the key ring
    await go(48); await g_(() => { window.__g.GF.dr = null; }); await use(470, 642); check(await g_(() => window.__g.CHOICE.on && /hammer/.test(window.__g.CHOICE.q)), 'the anvil should ask "Take blacksmith\'s hammer?"'); await g_(() => { const g = window.__g, o = g.CHOICE.opts[0]; g.CHOICE.on = false; o[1](); }); await end();
    check(await until(() => window.__g.C3.gf_forge), 'the smith should storm off without his hammer');
    check(await g_(() => !window.__g.DUNINT.some(d => d.x === 1000 && d.y === 714)), 'the smith map table is no longer an inspect spot');
    check(await g_(() => window.__g.BAG.includes('gfhammer') && !window.__g.BAG.includes('gfvaultkey') && !window.__g.BAG.includes('gfmap') && !window.__g.BAG.includes('gfkeys')), "the smith's map table is only a look now: no Vault Key there");
    // armory: the net, then the cage
    await go(49);
    // a gobo beaten in battle sits dazed where it fell, stars circling its head, for 5 seconds, then walks back to its post
    await p.evaluate(() => { const g = window.__g, b = g.GF.gobos[0]; g.lum.x = 420; g.lum.y = 700; b.x = 600; b.y = 640; b.gone = 1; }); await wait(400);
    check(await g_(() => { const b = window.__g.GF.gobos[0]; return b.st === 'daze' && Math.abs(b.x - 600) < 2 && b.a === 1; }), 'a beaten gobo should sit dazed where it was beaten');
    await p.screenshot({ path: path.join(SHOTS, `gf-dazed-${vp}.png`) });
    await wait(5300); check(await g_(() => { const b = window.__g.GF.gobos[0]; return b.st !== 'daze'; }), 'the dazed gobo should get up after 5 seconds');
    await go(49); await use(945, 632); await end();
    check(await until(() => window.__g.C3.gf_armory), 'the net should trap the armory gobos');
    check(await g_(() => window.__g.GF.gobos.filter(g => g.st === 'trapped').length === 2), 'both armory gobos should be under the net: ' + await g_(() => JSON.stringify(window.__g.GF.gobos.map(g => [Math.round(g.x), Math.round(g.y), g.st, g.a, g.hide, g.look]))));
    await wait(400); await p.screenshot({ path: path.join(SHOTS, `gf-net-${vp}.png`) });
    await use(215, 594); await end(); check(await g_(() => window.__g.BAG.includes('gfsword')), 'the Gobo Shortsword should be by the weapon rack on the left'); check(await g_(() => { const g = window.__g; return !g.dunFree(450, 560) && !g.dunFree(560, 540) && g.dunFree(450, 600) && g.dunFree(600, 570); }), 'the armory floor should keep off the crate and the workbench at the back');
    // treasure: tip the gold, open the vault
    await go(50); await use(930, 555); await wait(1500); await p.screenshot({ path: path.join(SHOTS, `gf-goldfall-${vp}.png`) });
    await wait(3200); check(await g_(() => window.__g.DLGX.active && /Rock Dragon/.test(JSON.stringify(window.__g.DLGX.lines))), 'the gobos should cry out once the gold comes down'); await p.screenshot({ path: path.join(SHOTS, `gf-goldyell-${vp}.png`) });
    check(await until(() => window.__g.C3.gf_treasure && window.__g.GF.gobos.every(g => g.st === 'leave' || g.st === 'gone')), 'the gobos should run out of the room');
    await wait(1200); await g_(() => { const g = window.__g; g.lum.x = g.GF_VKEY.x - 50; g.lum.y = g.GF_VKEY.y + 24; }); await wait(700);
    check(await g_(() => { const g = window.__g, n = g.NEAR; return g.dunFree(g.lum.x, g.lum.y) && n && n.grab && n.grab(); }), 'after the gold falls, the hand emote shows where the Vault Key glints in the spill');
    await p.screenshot({ path: path.join(SHOTS, `gf-treasure-vaultkey-${vp}.png`) });
    await use(945, 588); await end(); await wait(300); check(await g_(() => window.__g.BAG.includes('gfvaultkey')), 'the Vault Key should be picked up from the fallen gold');
    await use(230, 566); check(await g_(() => window.__g.CHOICE.on && /Use Vault Key\?/.test(window.__g.CHOICE.q) && !window.__g.C3.gf_vault), 'the vault door should ask "Use Vault Key?"'); await g_(() => window.__g.pickChoice(0));
    await end(); await wait(300); check(await g_(() => window.__g.C3.gf_vault && !window.__g.BAG.includes("gfpouch")), 'the Vault Key should only open the vault'); await wait(500); await p.screenshot({ path: path.join(SHOTS, `gf-vault-open-${vp}.png`) });
    await g_(() => { const g = window.__g, d = g.DUNINT.find(d => d.door && d.x === 232); d.onInteract(); }); await wait(1600);
    check(await g_(() => window.__g.DUNX.room === 60 && window.__g.dunFree(window.__g.lum.x, window.__g.lum.y)), 'the open vault should lead into the vault room');
    check(await g_(() => { const g = window.__g; return g.lum.y < 540 && g.lum.x > 840 && g.lum.x < 950; }), 'the party should come into the vault room at the tunnel at its back');
    await p.screenshot({ path: path.join(SHOTS, `gf-vault-room-${vp}.png`) });
    await p.evaluate(() => { const g = window.__g; g.lum.x = 1000; g.lum.y = 585; }); await wait(700);   // stand by the shelf so the hand emote is drawn (it once crashed the game)
    await use(1032, 566); await wait(400); check(await g_(() => window.__g.BAG.includes('gfdagger') && window.__g.dunVarB()), 'the jeweled dagger should be taken from the shelf');
    await p.evaluate(() => { const g = window.__g; g.lum.x = 440; g.lum.y = 730; }); await wait(700); await p.screenshot({ path: path.join(SHOTS, `gf-vault-pouch-${vp}.png`) });
    await use(415, 700); await wait(400); check(await g_(() => window.__g.BAG.includes('gfpouch') && window.__g.C3.gf_pouch), 'the Gobo Pouch should be in the coin sack in the vault room');
    await p.screenshot({ path: path.join(SHOTS, `gf-vault-dagger-${vp}.png`) });
    await p.evaluate(() => { const g = window.__g; g.lum.x = 470; g.lum.y = 600; }); await wait(900); await p.screenshot({ path: path.join(SHOTS, `gf-vault-torch-${vp}.png`) });   // the wall torch by the left bookshelf is lit
    // armory: set the Jeweled Dagger in the warlord statue's hand; the room shakes, dust swirls, the Gobo Warlord fights
    await go(49); await use(842, 524); await end(); await wait(300);
    check(await g_(() => window.__g.CHOICE.on), 'with the dagger, the statue should ask to place it');
    await g_(() => window.__g.pickChoice(0)); await wait(1600);
    check(await g_(() => !!window.__g.GF.wl && !window.__g.BAG.includes('gfdagger')), 'placing the dagger should wake the statue');
    await p.screenshot({ path: path.join(SHOTS, `gf-warlord-dust-${vp}.png`) });
    for (let i = 0; i < 30; i++) { if (await g_(() => window.__g.BATTLE.on)) break; await end(); await wait(250); }
    check(await g_(() => window.__g.BATTLE.on && window.__g.BATTLE.foes[0].type === 'gwarlord'), 'the Gobo Warlord should fight the party');
    await wait(1500); await p.screenshot({ path: path.join(SHOTS, `gf-warlord-battle-${vp}.png`) });
    for (const [m, nm] of [['double', 'slash'], ['sweep', 'spin']]) {   // freeze a swing mid-air to look at the attack frames
      await p.evaluate(m => { const g = window.__g, B = g.BATTLE, f = B.foes[0]; B.foeI = 0; f.tgt = B.heroes[1]; f.mode = m; f.second = 0; B.cmd = { guard: false, lock: 0, tried: false }; B.leapD = 60; B.t = 47; B.phase = 'foeLeap'; }, m);
      await wait(300); await p.screenshot({ path: path.join(SHOTS, `gf-warlord-${nm}-${vp}.png`) }); }
    await p.evaluate(() => { const B = window.__g.BATTLE; B.leapD = .4; });
    await g_(() => window.__g.endBattle('win')); await wait(1200);
    check(await g_(() => window.__g.C3.gf_warlord && !window.__g.WEVENT.on), 'beating the warlord should be remembered');
    check(await until(() => window.__g.BAG.includes('flamelick')), 'beating the warlord should give Flame Lick');
    // Flame Lick: after Amroth's attack lands, a second timed strike bursts into fire
    await p.evaluate(() => { const g = window.__g; g.BAG.splice(g.BAG.indexOf('flamelick'), 1); g.PARTY.amroth.main = 'flamelick'; g.startEncounter({ kind: 'goblin', scene: 'dun', x: 0, y: 0, s: 1, pack: 1, calm: 0, over: { hp: 80 } }, 'normal'); }); await wait(2500);
    await g_(() => { const g = window.__g, B = g.BATTLE, i = B.heroes.findIndex(h => h.id === 'amroth'); B.cur = i; B.phase = 'heroMenu'; B.target = 0; g.startBonk(); });
    let flick = false; for (let i = 0; i < 40 && !flick; i++) { flick = await g_(() => window.__g.BATTLE.flick === 1 && window.__g.BATTLE.phase === 'bonkWind'); if (!flick) await wait(80); }
    check(flick, 'Flame Lick should give a second timed strike');
    await wait(350); await g_(() => window.__g.pressA && window.__g.pressA()); await wait(500); await p.screenshot({ path: path.join(SHOTS, `gf-flamelick-${vp}.png`) });
    await g_(() => window.__g.endBattle('win')); await wait(1200);
    // throne room: the horn; the Rock Dragon eats both guards; Winkl's shrinking tonic; the fight; the stone corpse and the ladder
    await go(52); check(await g_(() => window.__g.GF.cut >= 30 && window.__g.GF.cut <= 32), 'the first time in, Winkl should call down from his platform');
    for (let i = 0; i < 30 && !(await g_(() => window.__g.GF.cut === 31)); i++) { await end(); await wait(150); } await wait(500); await p.screenshot({ path: path.join(SHOTS, `gf-winkl-drop-${vp}.png`) });
    for (let i = 0; i < 60 && !(await g_(() => window.__g.C3.gf_wkDrop)); i++) { await end(); await wait(200); }
    check(await g_(() => window.__g.C3.gf_wkDrop && !window.__g.WEVENT.on), 'Winkl should drop his ladder, and Lum say they cannot reach it');
    await wait(600); await p.screenshot({ path: path.join(SHOTS, `gf-throne-${vp}.png`) });   // Winkl on his platform, his ladder hanging out of reach
    check(await g_(() => { const g = window.__g; return !g.dunFree(1040, 400) && !g.dunFree(800, 520) && g.dunFree(515, 560); }), "the ladder and the throne steps should be out of reach, the horn's spot open");
    await use(515, 545); check(await g_(() => window.__g.CHOICE.on && /war horn/.test(window.__g.CHOICE.q)), 'the horn should ask "Blow into the war horn?"'); await g_(() => { const g = window.__g, o = g.CHOICE.opts[0]; g.CHOICE.on = false; o[1](); });
    let shotEat = 0, shotShrink = 0, shotPot = 0, shotSplash = 0;
    for (let i = 0; i < 160; i++) { const c = await g_(() => window.__g.GF.cut); if (c === 5 && !shotEat && await g_(() => window.__g.GF.dr && window.__g.GF.dr.y < 760)) { shotEat = 1; await p.screenshot({ path: path.join(SHOTS, `gf-rd-eat-${vp}.png`) }); }
      if (c === 8 && !shotPot) { await wait(800); shotPot = 1; await p.screenshot({ path: path.join(SHOTS, `gf-rd-tonic-${vp}.png`) }); }
      if (c === 9 && !shotSplash) { shotSplash = 1; await wait(120); await p.screenshot({ path: path.join(SHOTS, `gf-rd-splash-${vp}.png`) }); }
      if (c === 9 && !shotShrink) { await wait(900); shotShrink = 1; await p.screenshot({ path: path.join(SHOTS, `gf-rd-shrink-${vp}.png`) }); }
      if (await g_(() => window.__g.BATTLE.on)) break; await end(); await wait(150); }
    check(await g_(() => window.__g.BATTLE.on && window.__g.BATTLE.foes[0].type === 'rockdragon' && window.__g.GF.gobos.every(g => g.st === 'gone') && window.__g.C3.gf_rd), 'the dragon should eat both guards, shrink, and fight the party');
    await wait(1500); await p.screenshot({ path: path.join(SHOTS, `gf-rd-battle-${vp}.png`) });
    await g_(() => window.__g.endBattle('win'));
    { let st = 0, seq = ''; for (let i = 0; i < 120; i++) { const c = await g_(() => window.__g.GF.cut); seq += c + ':' + (await g_(() => window.__g.GF.slain ? window.__g.GF.slain.st.toFixed(1) : '-')) + ' ';   // beaten: it staggers, swells back, topples, turns to stone
        if (c === 15 && st === 0) { await wait(1800); st = 1; await p.screenshot({ path: path.join(SHOTS, `gf-rd-stagger-${vp}.png`) }); }
        if (c === 16 && st < 2 && await g_(() => window.__g.GF.ct > 2.3)) { st = 2; await p.screenshot({ path: path.join(SHOTS, `gf-rd-topple-${vp}.png`) }); }
        if (c === 13 && st < 3 && await g_(() => window.__g.GF.slain && window.__g.GF.slain.st > .6)) { st = 3; await p.screenshot({ path: path.join(SHOTS, `gf-rd-stone-${vp}.png`) }); }
        if (c === 14 || c === 0) break; await end(); await wait(150); }
      check(st === 3, 'the beaten dragon should stagger, topple and turn to stone on camera (got ' + st + ') ' + seq.slice(-400)); }
    check(await until(() => window.__g.C3.gf_ladder && !window.__g.WEVENT.on, 150), 'beaten, the dragon should turn to stone and Winkl drop the ladder onto it');
    await wait(400); await p.screenshot({ path: path.join(SHOTS, `gf-ladder-${vp}.png`) });
    check(await g_(() => { const g = window.__g; return !g.dunFree(1050, 590) && g.dunFree(930, 630); }), 'the stone dragon should block the floor, with room to climb on at its foot');
    check(await g_(() => { const g = window.__g, R = g.DROOMS[52]; return g.dunFree ? [[560, 640], [600, 600], [480, 660]].every(([x, y]) => g.dunFree(x, y)) : true; }), 'the middle of the throne room should be open now the table is gone');
    await use(300, 585); check(await g_(() => window.__g.BAG.includes('gfstaff')), "Alma's staff should be on the wall of weapons");
    check(await g_(() => { const g = window.__g; return g.canWear('alma', 'gfstaff') && !g.canWear('amroth', 'gfstaff') && !g.canWear('lum', 'gfstaff'); }), 'only Alma should wield the staff');
    await g_(() => { const g = window.__g; g.openMenu && g.openMenu(); g.MENU.tab = 'bag'; }); await wait(600); await p.screenshot({ path: path.join(SHOTS, `gf-gobo-items-${vp}.png`) }); await g_(() => { const g = window.__g; g.MENU.open = false; }); await wait(200);
    check(await g_(() => { const g = window.__g; return g.GF_BACK.every(([x, y]) => g.dunFree(x, y)) && Math.abs(g.dunH(360, 1030) - g.dunH(600, 700)) < 1; }), "the party should walk up the stone dragon's back to the ladder, keeping their size");
    await g_(() => { const g = window.__g; g.lum.x = 955; g.lum.y = 460; }); await wait(700); await p.screenshot({ path: path.join(SHOTS, `gf-dragon-back-${vp}.png`) });
    await use(1032, 362); await wait(1500); check(await g_(() => window.__g.inER() && window.__g.SCENE === 'thorn'), 'the ladder at the top of the dragon\'s back should lead out onto Evermist Ridge');
    check(await g_(() => window.__g.C3.gfOut), 'climbing the ladder should finish the fortress');
    await g_(() => { const g = window.__g; g.ERS.nib = 0; g.C3.erIn = 1; g.WEVENT.on = false; g.DLG.active = false; });   /* skip Nib's goodbye (the evermist-ridge case plays it) */
    await g_(() => { const g = window.__g; g.C3.gf_boots = 1; if (!g.BAG.includes('gfboots')) g.BAG.push('gfboots'); });   /* the Gobo Booties come off a fallen gobo in the hall (checked in mountain-trail) */
    check(await g_(() => { const R = window.__g.RESCH.ch3.score(); return R.gear === 4 && R.spotted === 0; }), 'the Chapter 3 card should count all four pieces of gobo gear and no sightings');
    // a gobo that spots the party starts a battle
    await g_(() => { const g = window.__g; g.C3.gf_horn = 0; g.C3.gf_ladder = 0; g.C3.gfOut = 0; g.C3.gfb520 = 0; g.C3.gfb521 = 0; g.C3.gf_nib = 0; g.C3.gf_rd = 0; g.C3.gf_rdBeat = 0; }); await go(52);
    await g_(() => { const g = window.__g, s = g.GF.gobos[1]; g.lum.x = s.x + s.face * 60; g.lum.y = s.y + 2; }); await wait(1000);
    check(await g_(() => window.__g.BATTLE.pending || window.__g.BATTLE.on), 'a gobo that sees the party should start a battle');
    check(await g_(() => window.__g.RESCH.ch3.score().spotted === 1), 'being spotted should count on the Chapter 3 card');
  },
  async 'turtle-foe'(p) {
    // the turtle enemy: the detailed painting at rest, sheet frames when it lunges or pulls into its shell (placeholder stats; not on a map yet)
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(() => { window.__g.startChapter2(); window.__g.c2Skip(); }); await wait(1500);
    await g_(() => window.__g.startEncounter({ kind: 'turtle', scene: 'thorn', x: 0, y: 0, s: 1, pack: 1, calm: 0 }, 'normal'));
    for (let i = 0; i < 60; i++) { await wait(150); if (await g_(() => window.__g.BATTLE.phase) === 'heroMenu') break; }
    check(await g_(() => window.__g.BATTLE.foes[0].name) === 'Tidegold Turtle', 'the turtle should be in battle');
    await wait(1800);
    await p.screenshot({ path: path.join(SHOTS, `turtle-idle-${vp}.png`) });
    await g_(() => { const B = window.__g.BATTLE; B.foes[0].hit = .3; }); await wait(60);
    await p.screenshot({ path: path.join(SHOTS, `turtle-shell-${vp}.png`) });
  },
  async 'viper-foe'(p) {
    // the Jade Viper enemy: the detailed coiled painting at rest, rearing and striking from its sheet (placeholder stats; not on a map yet)
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(() => { window.__g.startChapter2(); window.__g.c2Skip(); }); await wait(1500);
    await g_(() => window.__g.startEncounter({ kind: 'viper', scene: 'thorn', x: 0, y: 0, s: 1, pack: 1, calm: 0 }, 'normal'));
    for (let i = 0; i < 60; i++) { await wait(150); if (await g_(() => window.__g.BATTLE.phase) === 'heroMenu') break; }
    check(await g_(() => window.__g.BATTLE.foes[0].name) === 'Jade Viper', 'the viper should be in battle'); await wait(1800);
    await p.screenshot({ path: path.join(SHOTS, `viper-idle-${vp}.png`) });
    await g_(() => { const B = window.__g.BATTLE; B.foeI = 0; B.phase = 'foeLeap'; B.t = 0; B.leapD = 9; B.foes[0].tgt = B.heroes[0]; }); await wait(80);
    await p.screenshot({ path: path.join(SHOTS, `viper-strike-${vp}.png`) });
  },
  async 'goblin-foe'(p) {
    // the Patchwork Goblin enemy: the detailed standing painting at rest, sheet frames to dash in and slash, flinch and fall (placeholder stats; not on a map yet)
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(() => { window.__g.startChapter2(); window.__g.c2Skip(); }); await wait(1500);
    await g_(() => window.__g.startEncounter({ kind: 'goblin', scene: 'thorn', x: 0, y: 0, s: 1, pack: 1, calm: 0 }, 'normal'));
    for (let i = 0; i < 60; i++) { await wait(150); if (await g_(() => window.__g.BATTLE.phase) === 'heroMenu') break; }
    check(await g_(() => window.__g.BATTLE.foes[0].name) === 'Patchwork Gobo', 'the goblin should be in battle'); await wait(1800);
    await p.screenshot({ path: path.join(SHOTS, `goblin-idle-${vp}.png`) });
    await g_(() => { const B = window.__g.BATTLE; B.foeI = 0; B.phase = 'foeLeap'; B.leapD = 9; B.t = 8.5; B.foes[0].tgt = B.heroes[0]; }); await wait(80);
    await p.screenshot({ path: path.join(SHOTS, `goblin-slash-${vp}.png`) });
  },
  async 'bw-north'(p) {
    // a side path runs north off the Coastal Breezeway's east stretch: a strong stream in Chapter 2, a slower one in Chapter 3, gone once the party have reached Evermist Ridge (door to Misty Shores)
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.WB10.st = 2; g.chPlaytestBreezeway(); }); await wait(1500);
    const go = () => g_(() => { const g = window.__g, x = g.BWX + g.BNORTH.x, y = g.BWY + g.BNORTH.y; g.lum.x = x - 10; g.lum.y = y - 60; g.cam.x = x; g.cam.y = y + 20; g.DLG.active = false; });
    await go(); await wait(900);
    await p.screenshot({ path: path.join(SHOTS, `bw-north-ch2-${vp}.png`) });
    check(await g_(() => { const g = window.__g, x = g.BWX + g.BNORTH.x, y = g.BWY + g.BNORTH.y; return g.bwStream() === 2 && !g.bwFree(x, y - 150) && g.bwFree(x, y); }), 'in Chapter 2 the stream should block the side path but not the coastal path');
    check(await g_(() => /too strong/.test((window.__g.DLG.lines || []).map(l => l[1]).join(' '))), 'Lum should say the current is too strong');
    await g_(() => { const g = window.__g; g.startChapter3(1); }); await wait(2600);
    for (let i = 0; i < 10; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; g.DLG.onEnd && g.DLG.onEnd(); }); await wait(300); }
    await g_(() => { const g = window.__g; g.C3.erSeen = 0; g.DLG.active = false; g.WEVENT.on = false; g.enterBWEast(); }); await wait(600); await go(); await wait(900);
    await p.screenshot({ path: path.join(SHOTS, `bw-north-ch3-${vp}.png`) });
    check(await g_(() => window.__g.bwStream() === 1 && /still too strong/.test((window.__g.DLG.lines || []).map(l => l[1]).join(' '))), 'in Chapter 3 the slower stream should still turn Lum back');
    await g_(() => { const g = window.__g; g.C3.erSeen = 1; g.DLG.active = false; }); await go(); await wait(900);
    await p.screenshot({ path: path.join(SHOTS, `bw-north-open-${vp}.png`) });
    check(await g_(() => { const g = window.__g, x = g.BWX + g.BNORTH.x, y = g.BWY + g.BNORTH.y; return g.bwStream() === 0 && g.bwFree(x, y - 150) && g.bwFree(x, y - g.BNORTH.len + 10) && g.THINTS().some(t => t.door && t.reach > 0 && Math.hypot(t.x - x, t.y - (y - g.BNORTH.len)) < 5); }), 'after Evermist Ridge the side path should be open with a door at its top');
  },
  async 'forage-bushes'(p) {
    // the designer's dried bushes (Thorn Sprigs) and moonmint bushes (Moonmint Leaves) in Stranglethorn, Amroth's home, Evergreen Grove, the Verdant Forest and Evermist Ridge
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => window.__g.startChapter3(1)); await wait(1500);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.enterHome(); g.buildThorn(); }); await wait(800);
    const counts = await g_(() => { const g = window.__g, c = {}; for (const [n, L] of [['thorn', g.THORN.forage], ['home', g.HFORAGE], ['grove', g.GFORAGE], ['vf', g.VF_FORAGE], ['er', g.ER_FORAGE]]) c[n] = [L.filter(f => f.art === 'dry').length, L.filter(f => f.art === 'mint').length]; return c; });
    for (const [n, [d, m]] of Object.entries(counts)) check(d >= 1 && m >= 1, n + ' should have dried and moonmint bushes: ' + d + '/' + m);
    check(await g_(() => { const g = window.__g; return [g.THORN.forage, g.HFORAGE, g.GFORAGE, g.VF_FORAGE, g.ER_FORAGE].flat().filter(f => f.dry).every(f => g.thornFree(f.x, f.y + 35)); }), 'every new bush should have open ground in front to stand on');
    const got = await g_(() => { const g = window.__g, d = g.GFORAGE.find(f => f.art === 'dry'), m = g.GFORAGE.find(f => f.art === 'mint'), t0 = g.MATS.thornsprig || 0, m0 = g.MATS.moonleaf || 0; g.pickForage(d); g.pickForage(m); return [(g.MATS.thornsprig || 0) - t0, (g.MATS.moonleaf || 0) - m0, g.BAG.includes('thornsprig'), g.BAG.includes('moonleaf')]; });
    check(got[0] === 2 && got[1] === 2 && got[2] && got[3], 'a dried bush should give Thorn Sprigs and a moonmint bush Moonmint Leaves: ' + got);
    await g_(() => { const g = window.__g, f = g.GFORAGE.find(f => f.art === 'mint' && !f.picked) || g.GFORAGE.find(f => f.art === 'dry'); g.lum.x = f.x + 50; g.lum.y = f.y + 60; }); await wait(1500);
    await p.screenshot({ path: path.join(SHOTS, `forage-bushes-${vp}.png`) });
    check(await g_(() => { const g = window.__g, ok = (L, d, h) => L.every(f => d(f.x, f.y) >= h + g.forageHalf(f) + 12); return ok(g.HFORAGE, g.hpathDist, 63) && ok(g.GFORAGE, g.gpathDist, 50) && ok(g.ER_FORAGE, g.erPathD, 81); }), 'every forage bush stands wholly off the paths');
    for (const [n, L, X, Y, i] of [['home', 'HFORAGE', 'HOMEX', 'HOMEY', 8], ['grove', 'GFORAGE', 'GROVEX', 'GROVEY', 11], ['ridge', 'ER_FORAGE', 'ERX', 'ERY', 8], ['thorn', 'THORN', null, null, 6]]) {
      await g_(([L, i]) => { const g = window.__g, f = L === 'THORN' ? g.THORN.forage[i] : g[L][i]; g.WEVENT.on = false; g.DLG.active = false; g.lum.bumpT = 99; g.lum.x = f.x + 40; g.lum.y = f.y + 110; g.cam.x = g.lum.x; g.cam.y = g.lum.y - 200; }, [L, i]); await wait(900);
      await p.screenshot({ path: path.join(SHOTS, `forage-off-path-${n}-${vp}.png`) });
    }
  },
  async 'misty-shores'(p) {
    // Misty Shores (26p): in from the Breezeway's north path at the bottom, the bridge and its townsman, the grass with the door to Evermist on the left, the beach and the sea, the door to Undara Harbor at the top
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    const end = async () => { for (let i = 0; i < 8; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; g.DLG.onEnd && g.DLG.onEnd(); }); await wait(300); } };
    await g_(() => { const g = window.__g; g.startChapter3(1); }); await wait(2600);
    for (let i = 0; i < 10; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; g.DLG.onEnd && g.DLG.onEnd(); }); await wait(300); }
    await g_(() => { const g = window.__g; g.C3.erSeen = 1; g.DLG.active = false; g.WEVENT.on = false; g.enterMS('south'); }); await wait(1500);
    await p.screenshot({ path: path.join(SHOTS, `misty-in-${vp}.png`) });
    const at = (lx, ly) => p.evaluate(([lx, ly]) => { const g = window.__g; g.lum.x = g.MSX + lx; g.lum.y = g.MSY + ly; g.cam.x = g.lum.x; g.cam.y = g.lum.y; g.DLG.active = false; }, [lx, ly]);
    check(await g_(() => { const g = window.__g, X = g.MSX, Y = g.MSY, ry = g.msRivY(1400); return g.msFree(X + 1380, Y + ry) && !g.msFree(X + 1790, Y + g.msRivY(1790)) && !g.msFree(X + 1600, Y + 2400) && g.msFree(X + 1400, Y + 2400) && g.msFree(X + 1462, Y + 1660) && g.msFree(X + 1826, Y + 120) && !g.msFree(X + 1250, Y + 2300) && !g.msFree(X + 2700, Y + 800) && g.msFree(X + 600, Y + 1000) && !g.msFree(X + 600, Y + 300) && g.msFree(X + 2100, Y + 200) && g.msFree(X + 2200, Y + 1300) && g.msFree(X + 1400, Y + 2500); }), 'bridge walkable, river and sea not, grass and beach walkable, woods not, trails through the woods to the bridge walkable');
    await at(1380, 2020); await wait(900); await p.screenshot({ path: path.join(SHOTS, `misty-bridge-${vp}.png`) });
    await at(2200, 2330); await wait(900); await p.screenshot({ path: path.join(SHOTS, `misty-mouth-${vp}.png`) });
    await at(1400, 2350); await wait(900); await p.screenshot({ path: path.join(SHOTS, `misty-trail-${vp}.png`) });
    await at(1462, 1660); await wait(900); await p.screenshot({ path: path.join(SHOTS, `misty-link-${vp}.png`) });
    await at(1790, 760); await wait(900); await p.screenshot({ path: path.join(SHOTS, `misty-trail-north-${vp}.png`) });
    await g_(() => window.__g.msManTalk()); await wait(500);
    check(await g_(() => /bridge is still standing/.test((window.__g.DLG.lines || []).map(l => l[1]).join(' '))), 'the townsman on the bridge talks about the flood');
    await g_(() => { window.__g.DLG.active = false; });
    await at(2150, 1300); await wait(900); await p.screenshot({ path: path.join(SHOTS, `misty-beach-${vp}.png`) });
    // two Tidegold Shells lie in the sand on the beach: hand emote, toast only, once each
    for (let i = 0; i < 2; i++) {
      const sh = await g_(i => window.__g.MS_SHELLS[i], i);
      await at(sh.x - 30, sh.y + 14); await wait(700);
      if (i === 0) await p.screenshot({ path: path.join(SHOTS, `misty-shell-${vp}.png`) });
      check(await p.evaluate(([i, sh]) => { const g = window.__g, t = g.THINTS().find(t => t.reach > 0 && Math.hypot(t.x - g.MSX - sh.x, t.y - g.MSY - sh.y) < 2); if (!t || !t.grab()) return false; const n = g.MATS.tideshell || 0; t.onInteract(); return g.MATS.tideshell === n + 1 && g.C3['msShell' + i] === 1 && !g.DLG.active; }, [i, sh]), 'beach spot ' + (i + 1) + ' gives a Tidegold Shell');
      check(await g_(i => { const g = window.__g, sh = g.MS_SHELLS[i]; return !g.THINTS().some(t => t.reach > 0 && Math.hypot(t.x - g.MSX - sh.x, t.y - g.MSY - sh.y) < 2); }, i), 'and only once');
    }
    // the red Kappa: standing still by the river near the bridge for 2 s, it comes out from under the bridge, swims up with only its head showing, leaps out and attacks
    { const ly = await g_(() => { const g = window.__g; return g.msRivY(1560) - 165; }); await at(1560, ly);
      check(await g_(ly => { const g = window.__g; return g.msFree(g.MSX + 1560, g.MSY + ly); }, ly), 'the spot on the river bank east of the bridge is open ground');
      await g_(() => { const g = window.__g; g.C3.party = 1; g.DLG.active = false; g.WEVENT.on = false; g.MKP.st = 0; g.MKP.t = 0; }); await wait(2600);
      check(await g_(() => window.__g.MKP.st >= 1), 'standing still by the river, the red Kappa comes out from under the bridge');
      await wait(1300); await p.screenshot({ path: path.join(SHOTS, `misty-kappa-swim-${vp}.png`) });
      for (let i = 0; i < 20 && !await g_(() => window.__g.MKP.st >= 3.5); i++) await wait(250);
      await wait(200); await p.screenshot({ path: path.join(SHOTS, `misty-kappa-land-${vp}.png`) });
      for (let i = 0; i < 8; i++) { await end(); await wait(300); }
      await wait(1800);
      check(await g_(() => { const g = window.__g; return g.BATTLE.on && g.BATTLE.kappaRed === 1 && g.BATTLE.foes.some(f => f.type === 'kappa'); }), 'the red Kappa attacks');
      await wait(600); await p.screenshot({ path: path.join(SHOTS, `misty-kappa-battle-${vp}.png`) });
      await g_(() => { const g = window.__g; for (const f of g.BATTLE.foes) { f.hp = 0; f.dead = .001; } g.BATTLE.phase = 'win'; g.BATTLE.t = 0; }); await wait(6000);
      for (let i = 0; i < 6; i++) { await g_(() => { const g = window.__g; if (g.BATTLE.on) g.BATTLE.t = 99; }); await p.mouse.click(200, 400); await wait(800); }
      check(await g_(() => window.__g.C3.kappa4Beat === 1 && !window.__g.BATTLE.kappaRed), 'beaten, the red Kappa is gone for good');
      await wait(1200); await end(); await wait(600);
      check(await g_(() => { const g = window.__g; return g.BAG.includes('kappastick') && g.canWear('alma', 'kappastick') && !g.canWear('amroth', 'kappastick') && !g.canWear('lum', 'kappastick'); }), 'the red Kappa drops the Kappa Stick, for Alma only'); }
    await at(700, 1000); await wait(900); await p.screenshot({ path: path.join(SHOTS, `misty-grass-${vp}.png`) });
    await at(200, 960); await wait(900); await p.screenshot({ path: path.join(SHOTS, `misty-west-${vp}.png`) });
    await at(1826, 160); await wait(900); await p.screenshot({ path: path.join(SHOTS, `misty-top-${vp}.png`) });
    check(await g_(() => { const g = window.__g, d = g.THINTS().filter(t => t.door && t.reach > 0); return [g.MS_IN, g.MS_WEST, g.MS_TOP].every(q => d.some(t => Math.hypot(t.x - g.MSX - q.x, t.y - g.MSY - q.y) < 5)); }), 'three doors on Misty Shores');
    await g_(() => { const g = window.__g; g.enterBWNorth(); }); await wait(800);
    check(await g_(() => { const g = window.__g; return g.bwFree(g.lum.x, g.lum.y); }), 'back on the Breezeway side path, on open ground');
  },
  async 'undara'(p) {
    // Undara Harbor (26q): the plateau town, the steps down to the ticket office, the stepping rock, the dock and the ship
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(() => { const g = window.__g; g.startChapter3(1); }); await wait(2600);
    for (let i = 0; i < 10; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; g.DLG.onEnd && g.DLG.onEnd(); }); await wait(300); }
    await g_(() => { const g = window.__g; g.DLG.active = false; g.WEVENT.on = false; g.enterUH(); }); await wait(1500);
    await p.screenshot({ path: path.join(SHOTS, `undara-in-${vp}.png`) });
    const at = (lx, ly) => p.evaluate(([lx, ly]) => { const g = window.__g; g.lum.x = g.UHX + lx; g.lum.y = g.UHY + ly; g.cam.x = g.lum.x; g.cam.y = g.lum.y; g.DLG.active = false; }, [lx, ly]);
    check(await g_(() => { const g = window.__g, X = g.UHX, Y = g.UHY, f = (x, y) => g.uhFree(X + x, Y + y), [bx, by] = g.uhBoat(.4, .48); return f(1400, 1300) && f(900, 540) && !f(880, 300) && f(2360, 1130) && f(bx, by) && !f(g.UH_STONE.x, g.UH_STONE.y) && f(2930, 1400) && f(g.UH_DOCK.x, 1500) && !f(2700, 900) && !f(3370, 1300); }), 'streets, steps, the rock, the dirt landing and the dock walkable (the rock in the water not); buildings and the sea not');
    await at(1400, 540); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-top-${vp}.png`) });
    await at(1080, 470); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-inn-${vp}.png`) });
    await at(1600, 520); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-hall-${vp}.png`) });
    check(await g_(() => { const g = window.__g, b = g.UH_B.find(b => b.id === 'inn'); return b.flip && g.uhDoorX(b) > b.cx; }), 'the inn should be flipped with its door on the right');
    await at(1720, 470); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-hall-${vp}.png`) });   // the historian's hall: its door is the painting's left-hand door
    await at(1980, 960); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-homes-${vp}.png`) });
    await at(2450, 700); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-cliffnorth-${vp}.png`) });
    await at(2330, 1120); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-steps-${vp}.png`) });
    await at(2560, 1350); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-jetty-${vp}.png`) });
    await at(2900, 1420); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-landing-${vp}.png`) });
    await at(2760, 1420); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-landfill-${vp}.png`) });
    check(await g_(() => { const g = window.__g, f = (x, y) => g.uhFree(g.UHX + x, g.UHY + y); return !f(2320 + .6 * 560, 1077 + .36 * 488) && !f(2320 + .72 * 560, 1077 + .3 * 488) && f(2320 + .4 * 560, 1077 + .48 * 488); }), 'nobody walks onto the ticket office');
    await at(1800, 1250); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-cliffcobble-${vp}.png`) });
    await at(1400, 1900); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-avenue-${vp}.png`) });
    check(await g_(() => { const g = window.__g, w = g.uhWalker(); g.lum.x = g.UHX + w.x - 40; g.lum.y = g.UHY + w.y; const t = g.THINTS().find(t => !t.door && t.reach > 0 && Math.hypot(t.x - g.lum.x, t.y - g.lum.y) < 90); if (!t) return false; t.onInteract(); return /Welcome to Undara Harbor/.test((g.DLG.lines || []).map(l => l[1]).join(' ')); }), 'the townsperson on the avenue welcomes the party');
    await g_(() => { window.__g.DLG.active = false; });
    await at(2520, 470); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-lighthouse-${vp}.png`) });
    await at(2380, 520); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-lightcobble-${vp}.png`) });
    check(await g_(() => { const g = window.__g, f = (x, y) => g.uhFree(g.UHX + x, g.UHY + y); return f(2175, 420); }), 'the cobbles north of the top street are walkable');
    check(await g_(() => { const g = window.__g, b = g.UH_B.find(b => b.id === 'light'), f = (x, y) => g.uhFree(g.UHX + x, g.UHY + y), dx = g.uhDoorX(b), dy = g.uhDoorY(b); return f(dx, dy + 30) && f(dx, 430) && !f(dx + 120, dy + 30) && g.THINTS().some(t => t.door && t.reach > 0 && Math.hypot(t.x - g.UHX - dx, t.y - g.UHY - dy - 8) < 5); }), 'a way up the rock to the lighthouse door');
    await at(1900, 380); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-northcob-${vp}.png`) });
    await at(700, 900); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-innblock-${vp}.png`) });
    await at(1000, 1300); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-shop-${vp}.png`) });
    await at(1320, 1560); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-avecurve-${vp}.png`) });
    await at(420, 1250); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-swcorner-${vp}.png`) });
    check(await g_(() => { const g = window.__g, f = (x, y) => g.uhFree(g.UHX + x, g.UHY + y); return f(1400, 320) && f(300, 420); }), 'the cobbles behind the top row of houses are walkable');
    await at(2250, 1000); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-lane-${vp}.png`) });
    await at(330, 520); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-nw-${vp}.png`) });
    await at(320, 1500); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-west-${vp}.png`) });
    check(await g_(() => { const g = window.__g, f = (x, y) => g.uhFree(g.UHX + x, g.UHY + y); return !f(1000, 150) && !f(60, 1500) && f(300, 520) && f(300, 1300); }), 'woods close the town in on the north and west');
    await at(1900, 980); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-homes-${vp}.png`) });
    await at(2500, 1300); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-boat-${vp}.png`) });
    await at(2990, 1500); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-dock-${vp}.png`) });
    await at(700, 1300); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-shop-${vp}.png`) });
  },
  async 'basement-robe'(p) {
    // Chapter 3: the padlocked chest in Amroth's basement (room 23) gives Alma's Adventurer's Robe once
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(() => { const g = window.__g; g.startChapter3(1); }); await wait(2600);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.WEVENT.on = false; g.enterDun(23, 600, 720, 1); }); await wait(1500);
    await p.screenshot({ path: path.join(SHOTS, `basement-robe-${vp}.png`) });
    const r = await g_(() => { const g = window.__g, it = g.DUNINT.find(d => d.x === 582 && d.y === 708); const free = g.dunFree(582, 708); it.onInteract(); const got = g.BAG.filter(b => b === 'advrobe').length; g.DUNINT.find(d => d.x === 582 && d.y === 708).onInteract(); return [free, got, g.BAG.filter(b => b === 'advrobe').length, g.canWear('alma', 'advrobe'), g.canWear('lum', 'advrobe'), g.BAG.filter(b => b === 'advstaff').length, g.canWear('alma', 'advstaff'), g.canWear('amroth', 'advstaff')].join(); });
    check(r === 'true,1,1,true,false,1,true,false', 'the basement chest gives the Adventurer\'s Robe and Staff once, for Alma: ' + r);
    await wait(2300); await p.screenshot({ path: path.join(SHOTS, `basement-staff-${vp}.png`) });
  },
  async 'basement-shelf'(p) {
    // Chapter 3: once the party has formed, the bookshelf is first a look; Alma's line opens it into the door to the basement
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(() => { const g = window.__g; g.startChapter3(1); }); await wait(2600);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.WEVENT.on = false; g.c3PartyJoins(); g.enterDun(21, 690, 640, 1); }); await wait(3500);
    await p.screenshot({ path: path.join(SHOTS, `basement-shelf-look-${vp}.png`) });
    const r = await g_(() => { const g = window.__g, near = () => g.DUNINT.filter(d => Math.abs(d.x - 695) < 10 && d.y === 610); const a = [g.C2.basement ? 1 : 0, near().length, near().some(d => d.door) ? 1 : 0]; near()[0].onInteract(); a.push(g.DLG.active ? 1 : 0, (g.DLG.lines[0] || [])[0]); return a; });
    await wait(900); await p.screenshot({ path: path.join(SHOTS, `basement-shelf-${vp}.png`) });
    await g_(() => { const g = window.__g; g.dlgSkip ? g.dlgSkip() : 0; }); await wait(300);
    const r2 = await g_(() => { const g = window.__g; for (let i = 0; i < 6 && g.DLG.active; i++) { g.DLG.i = g.DLG.lines.length; g.DLG.active = false; g.DLG.onEnd && g.DLG.onEnd(); } return [g.C2.basement, g.DUNINT.filter(d => Math.abs(d.x - 695) < 10 && d.y === 610).map(d => d.door ? 'door' : 'look').join()].join(); });
    check(r.join() === '0,1,0,1,Alma' && r2 === '1,door', 'the bookshelf should be a look, then Alma opens it into the basement door: ' + r + ' / ' + r2);
  },
  async 'sariel-battle'(p) {
    // Chapter 3: in battle Sariel is the little boy with his wooden sword until he grows at the Undara inn, then the grown sword sheets
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(() => { const g = window.__g; g.startChapter3(1); }); await wait(2600);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.WEVENT.on = false; g.enterHome(); g.c3PartyJoins(); }); await wait(800);
    await g_(() => { const g = window.__g; g.startEncounter({ kind: 'turtle', scene: g.SCENE, x: 0, y: 0, s: 1, pack: 1, calm: 0 }, 'normal'); }); await wait(3500);
    check(await g_(() => window.__g.BATTLE.on), 'battle did not start');
    for (const grown of [0, 1]) {
      await p.evaluate((gr) => { window.__g.C3.sarielGrown = gr; }, grown); await wait(400);
      const r = await p.evaluate(() => { const g = window.__g; g.C1.comboS = 5; const i = g.BATTLE.heroes.findIndex(h => h.id === 'spar'); const was = g.BATTLE.cur; g.BATTLE.cur = i; const m = g.menuOpts().map(o => o.join(':')).join(); g.BATTLE.cur = was; return m; });
      check(grown ? /burst:Blazing Edge/.test(r) : /burst:Cub's Fury/.test(r), (grown ? 'grown Sariel should have Blazing Edge' : "young Sariel should have Cub's Fury") + ': ' + r);
      await p.screenshot({ path: path.join(SHOTS, `sariel-battle-${grown ? 'grown' : 'kid'}-${vp}.png`) });
    }
    // young Sariel's Cub's Fury plays: five beats, then Amroth's finishing blow
    await p.evaluate(() => { const g = window.__g; g.C3.sarielGrown = 0; g.C1.comboS = 5; g.BATTLE.cur = g.BATTLE.heroes.findIndex(h => h.id === 'spar'); g.BATTLE.phase = 'menu'; g.chooseMenu(0); });
    check(await p.evaluate(() => window.__g.BATTLE.phase === 'aflurry' && window.__g.BATTLE.af.cub === 1), "Cub's Fury should start");
    await wait(1500); await p.screenshot({ path: path.join(SHOTS, `sariel-cubfury-${vp}.png`) });
    let done = false; for (let i = 0; i < 60 && !done; i++) { done = await p.evaluate(() => window.__g.BATTLE.phase !== 'aflurry'); await wait(250); }
    check(done, "Cub's Fury should finish");
  },
  async 'wb10-ch3'(p) {
    // Worldbind room 10 (room 20) stays caved in from Chapter 3 on: rubble fills the archway and the stairs can't be walked
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(() => { const g = window.__g; g.startChapter3(1); }); await wait(2600);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.WEVENT.on = false; g.enterDun(20, 860, 660, 1); }); await wait(1500);
    const r = await g_(() => { const g = window.__g; return [g.WB10.st, g.WB10.fill, g.dunFree(860, 560), g.dunFree(860, 500)].join(); });
    check(r === '2,1,false,false', 'the archway is blocked in Chapter 3: ' + r);
    await p.screenshot({ path: path.join(SHOTS, `wb10-ch3-${vp}.png`) });
  },
  async 'gobo-noise'(p) {
    // a pebble thrown in the mess hall: its guards (posts, with no walking speed of their own) go to look and come back, never vanishing
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(()=>{const g=window.__g;g.startChapter3(1);});await wait(2600);
    await g_(()=>{const g=window.__g;g.DLG.active=false;g.WEVENT.on=false;Object.assign(g.C3,{party:1,gfYard:1,gfHallCut:1,gfDone:1,gf_messIn:1});g.enterDun(44,500,700,1);});await wait(1500);
    for(let i=0;i<4;i++){await g_(()=>{const g=window.__g;g.DLG.active=false;const c=g.DLG.onEnd;g.DLG.onEnd=null;c&&c();g.WEVENT.on=false;});await wait(300);}
    await g_(()=>{const g=window.__g;g.lum.x=200;g.lum.y=720;g.GF.peb.push({x0:200,y0:700,x1:620,y1:620,t:0});});
    const home=await g_(()=>window.__g.GF.gobos.map(o=>[o.x,o.y]));let looked=false,turned=false;
    for(let i=0;i<10;i++){await g_(()=>{const g=window.__g;g.DLG.active=false;g.WEVENT.on=false;});await wait(250);if(await g_(()=>window.__g.GF.gobos.some(o=>o.st==='inv')))looked=true;if(await g_(()=>window.__g.GF.gobos.every(o=>o.st!=='inv'||o.face===(o.tx<o.x?-1:1))))turned=true;}
    const moved=await p.evaluate((h)=>window.__g.GF.gobos.some((o,i)=>Math.hypot(o.x-h[i][0],o.y-h[i][1])>2),home);
    const r=await g_(()=>window.__g.GF.gobos.every(o=>isFinite(o.x)&&isFinite(o.y)));
    check(looked&&turned&&!moved&&r,'the mess hall guards stay at the foot of the stairs and only turn toward the pebble: '+[looked,turned,moved,r]);
    await p.screenshot({ path: path.join(SHOTS, `gobo-noise-${vp}.png`) });
  },
  async 'uh-trades'(p) {
    // the forest creatures' drops and the Undara Shopkeeper's trades
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(() => { const g = window.__g; g.startChapter3(1); }); await wait(2600);
    for (let i = 0; i < 10; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; const cb = g.DLG.onEnd; g.DLG.onEnd = null; cb && cb(); }); await wait(300); }
    const r = await g_(() => { const g = window.__g, F = g.FOE_TYPES; return [F.dryad.drop, F.turtle.drop, F.viper.drop, F.dryad.dropP, g.canWear('alma', 'dryadstaff'), g.canWear('amroth', 'dryadstaff'), g.canWear('spar', 'shellarmor'), g.canWear('alma', 'shellarmor'), g.canWear('spar', 'fangdagger'), g.canWear('amroth', 'fangdagger'), g.canWear('amroth', 'fangsword'), g.canWear('spar', 'fangsword'), g.canWear('amroth', 'shellshield'), g.canWear('spar', 'shellshield')].join(); });
    check(r === 'oakspirit,tideshell,viperfang,0.33,true,false,true,false,true,false,true,false,true,false', 'drops and who can wear the trade gear: ' + r);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.WEVENT.on = false; g.MATS.oakspirit = 1; g.MATS.tideshell = 3; g.MATS.viperfang = 1; g.BAG.push('oakspirit', 'tideshell', 'viperfang'); g.uhMerchant(false); }); await wait(500);
    await p.screenshot({ path: path.join(SHOTS, `uh-trades-${vp}.png`) });
    const t = await g_(() => { const g = window.__g; g.CHOICE.opts[2][1](); return [g.MATS.tideshell, g.BAG.includes('shellarmor')].join(); });
    check(t === '1,true', 'two Tidegold Shells buy the Shell Armor: ' + t);
    await wait(700);
    const left = await g_(() => window.__g.CHOICE.opts.map(o => o[0]).join());
    check(!left.includes('Shell Armor') && left.includes('Shell Shield'), 'a bought item should leave the shop list: ' + left);
    // with one piece left, the trade window keeps its list layout (it used to fall back to the yes/no buttons)
    await g_(() => { const g = window.__g; g.CHOICE.on = false; g.C3.uhBuy = { dryadstaff: 1, shellshield: 1, shellarmor: 1, fangsword: 1 }; g.uhMerchant(); }); await wait(400);
    check(await g_(() => window.__g.CHOICE.opts.length === 2), 'one piece left plus Leave');
    await p.screenshot({ path: path.join(SHOTS, `uh-trades-one-${vp}.png`) });
  },
  async 'uh-kappa-clues'(p) {
    // the young couple in Undara's south-west park give the Kappa clues, one per talk, in turn
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(() => window.__g.startChapter3(1)); await wait(1500);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.C3.party = 1; g.C3.uhIn = 1; g.enterUH(); g.lum.x = g.UHX + 392; g.lum.y = g.UHY + 1950; if (g.cam) { g.cam.x = g.lum.x; g.cam.y = g.lum.y - 40; } }); await wait(1800);
    await p.screenshot({ path: path.join(SHOTS, `uh-kappa-clues-${vp}.png`) });
    const said = [];
    for (let i = 0; i < 4; i++) said.push(await g_(() => { const g = window.__g, t = g.THINTS().filter(o => o.reach > 0 && Math.abs(o.y - g.UHY - 1860) < 20 && Math.abs(o.x - g.UHX - 391) < 60)[0]; t.onInteract(); const l = g.DLG.lines[0]; g.DLG.active = false; return l[1]; }));
    check(said[0].includes('Evermist') && said[1].includes('bridge') && said[2].includes('docks') && said[3] === said[0], 'the couple should give the three Kappa clues in turn: ' + said.map(s => s.slice(0, 20)).join(' | '));
    check(await g_(() => { const g = window.__g; return g.thornFree(g.UHX + 390, g.UHY + 1930); }), 'there should be room to stand in front of the couple');
  },
  async 'uh-port-life'(p) {
    // Undara's cargo (crates and fish barrels), the walking fishermen and the two dock fishermen
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => window.__g.startChapter3(1)); await wait(1500);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.C3.party = 1; g.C3.uhIn = 1; g.enterUH(); }); await wait(1200);
    { const bad = await g_(() => { const g = window.__g; return g.UH_CARGO.filter(c => !(!g.uhFree(g.UHX + c.x, g.UHY + c.y - 6) && g.uhFree(g.UHX + c.x, g.UHY + c.y + 30))).map(c => c.k + '@' + c.x + ',' + c.y).join(' '); }); check(!bad, 'every crate and barrel should be solid with open ground in front: ' + bad); }
    check(await g_(() => { const g = window.__g, R = g.UH_JAKR; for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length]; for (let k = 0; k <= 1; k += .1) if (!g.uhFree(g.UHX + a[0] + (b[0] - a[0]) * k, g.UHY + a[1] + (b[1] - a[1]) * k)) return false; } return true; }), 'Jak should roam only on open ground');
    { const p0 = await g_(() => { const g = window.__g, j = g.UH_NPC.find(n => n.id === 'jak'); g.JKR.wait = 0; g.DLG.active = false; return [j.x, j.y]; }); await wait(1500); const p1 = await g_(() => { const j = window.__g.UH_NPC.find(n => n.id === 'jak'); return [j.x, j.y]; }); check(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > 10, 'Jak should walk about Undara ' + JSON.stringify(await g_(() => { const g = window.__g; return [g.JKR, g.DLG.active, g.SCENE, g.inUH && g.inUH()]; }))); }
    check(await g_(() => { const g = window.__g; return g.UH_FWALK.every(f => [0, .25, .5, .75, 1].every(k => g.uhFree(g.UHX + f.a[0] + (f.b[0] - f.a[0]) * k, g.UHY + f.a[1] + (f.b[1] - f.a[1]) * k))); }), 'the fishermen should walk only on open ground');
    { const bad = await g_(() => { const g = window.__g; return g.UH_ROWB.filter(b => !b.water && !(!g.uhFree(g.UHX + b.x, g.UHY + b.y - b.w * .1) && g.uhFree(g.UHX + b.x, g.UHY + b.y + 40))).map(b => b.x + ',' + b.y).join(' '); }); check(!bad, 'a boat on land should be solid with open ground in front: ' + bad); }
    check(await g_(() => { const g = window.__g; g.lum.x = g.UHX + 2990; g.lum.y = g.UHY + 2200; const on = g.uhDockNear(); g.lum.x = g.UHX + 1000; g.lum.y = g.UHY + 1300; return on === 1 && g.uhDockNear() === 0 && typeof g.sfxHarborBell === 'function' && typeof g.sfxCreak === 'function'; }), 'the dock sounds should play on the dock only');
    const shots = [['dock', 2990, 2450], ['boats', 2990, 2050], ['landing', 2860, 1420], ['park', 470, 1780], ['inn', 700, 600], ['shop', 1100, 1320], ['street', 1900, 1000], ['homes', 1050, 800], ['crates', 1450, 1000], ['cargo2', 720, 700], ['surf', 2420, 1180]];
    for (const [n, x, y] of shots) { await g_(([x, y]) => { const g = window.__g; g.DLG.active = false; g.lum.x = g.UHX + x; g.lum.y = g.UHY + y; if (g.cam) { g.cam.x = g.lum.x; g.cam.y = g.lum.y - 60; } }, [x, y]); await wait(n === 'surf' ? 5000 : 1200); await p.screenshot({ path: path.join(SHOTS, `uh-port-${n}-${vp}.png`) }); }
    const said = await g_(() => { const g = window.__g, f = g.UH_FWALK[0], q = g.uhFWalk(f); g.lum.x = g.UHX + q.x; g.lum.y = g.UHY + q.y + 40; const t = g.THINTS().filter(o => o.reach > 0 && Math.hypot(o.x - g.lum.x, o.y - g.lum.y) < 80)[0]; t.onInteract(); const l = g.DLG.lines[0]; g.DLG.active = false; return l[0]; });
    check(said === 'Fisherman', 'a walking fisherman should stop and talk: ' + said);
  },
  async 'uh-night'(p) {
    // once the day's four talks are done, night falls over Undara: the townsfolk go in, a guard shuts the road to Misty Shores, Amroth suggests the inn
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(() => window.__g.startChapter3(1)); await wait(2600);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.WEVENT.on = false; g.C3.party = 1; g.C3.uhIn = 1; g.C3.uhRestHint = 1; g.enterUH(); }); await wait(3500);
    check(await g_(() => window.__g.uhNight() && window.__g.UHN.a > .9), 'the town is dark at night');
    let am = false; for (let i = 0; i < 12 && !am; i++) { am = await g_(() => { const g = window.__g, ok = (g.DLG.lines || []).some(l => l[0] === 'Amroth' && /inn/.test(l[1])); if (!ok && g.DLG.active) { g.DLG.active = false; const cb = g.DLG.onEnd; g.DLG.onEnd = null; cb && cb(); } return ok; }); if (!am) await wait(500); }
    check(am, 'Amroth suggests the inn when the party step out into the dark');
    await g_(() => { const g = window.__g; g.DLG.active = false; const t = g.THINT.find(t => t.door && Math.hypot(t.x - g.lum.x, t.y - g.lum.y) < 200); t.onInteract(); }); await wait(800);
    check(await g_(() => window.__g.SCENE === 'thorn' && (window.__g.DLG.lines || []).some(l => l[0] === 'Guard')), 'the guard will not let the party leave at night');
    check(await g_(() => window.__g.THINT.filter(t => t.reach > 0 && !t.door).every(t => true) && !window.__g.uhFree(window.__g.UHX + window.__g.UH_GUARD.x, window.__g.UHY + window.__g.UH_GUARD.y)), 'the guard stands solid at his post');
    await p.screenshot({ path: path.join(SHOTS, `uh-night-${vp}.png`) });
    await g_(() => { const g = window.__g; g.DLG.active = false; g.C3.uhMorning = 1; }); await wait(300);
    check(await g_(() => !window.__g.uhNight()), 'it is day again in the morning');
  },
  async 'undara-rooms'(p) {
    // Undara Harbor's interiors (26r): every room fills the screen, the townsfolk stand on its floor, the historian's map, the morning at the inn
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(() => { const g = window.__g; g.startChapter3(1); }); await wait(2600);
    for (let i = 0; i < 10; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; const cb = g.DLG.onEnd; g.DLG.onEnd = null; cb && cb(); }); await wait(300); }
    await g_(() => { const g = window.__g; g.DLG.active = false; g.WEVENT.on = false; g.enterUH(); }); await wait(1500);
    for (const [id, nm] of [['inn', 'inn'], ['shop', 'shop'], ['home1', 'cottage'], ['home2', 'cottage2'], ['boat', 'tickets'], ['museum', 'hall']]) {
      await p.evaluate(id => { const g = window.__g; g.DLG.active = false; g.C3.uhRestHint = 1; g.uhInsideGo(id); g.C3.uhRestHint = 0; }, id); await wait(2600);
      check(await g_(() => window.__g.SCENE === 'dun'), `the ${nm} door leads inside`);
      await p.screenshot({ path: path.join(SHOTS, `undara-room-${nm}-${vp}.png`) });
    }
    check(await g_(() => { const g = window.__g, f = g.dunFree; return f(640, 525) && f(760, 560) && f(920, 645) && f(500, 650) && !f(900, 560) && !f(640, 570) && !f(250, 560) && !f(1100, 650) && !f(1080, 580); }), "the historian's hall floor keeps off the cases, the globe, the crates, the rope and the barrels");
    check(await g_(() => { const f = window.__g.dunFree; return !f(350, 600) && !f(300, 605) && !f(420, 590) && f(460, 560); }), "no one walks onto the old map on the historian's floor");
    await g_(() => { const g = window.__g; g.lum.x = 920; g.lum.y = 640; g.lum.face = 1; }); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-hall-floor-${vp}.png`) });
    await g_(() => { const g = window.__g; g.lum.x = 380; g.lum.y = 596; g.uhMapLook(); }); await wait(900);
    await p.screenshot({ path: path.join(SHOTS, `undara-map-${vp}.png`) });
    check(await g_(() => window.__g.UHMAP.on === 1), "the historian's map shows");
    for (let i = 0; i < 20; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; const cb = g.DLG.onEnd; g.DLG.onEnd = null; cb && cb(); }); await wait(450); }
    check(await g_(() => window.__g.C3.uhHist === 1), 'the historian talk is done');
    await g_(() => { const g = window.__g; g.DLG.active = false; g.uhLeave(58); }); await wait(1600);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.uhLeave(57); }); await wait(1600);
    check(await g_(() => { const g = window.__g; const ok = [[0,30],[0,-30],[30,0],[-30,0]].filter(([dx,dy]) => g.uhFree(g.lum.x+dx, g.lum.y+dy)).length; return g.uhFree(g.lum.x, g.lum.y) && ok >= 2; }), 'leaving the ticket office, Lum stands on open ground and can walk');
    await p.screenshot({ path: path.join(SHOTS, `undara-boatexit-${vp}.png`) });
    check(await g_(() => window.__g.SCENE === 'thorn'), 'leaving the hall comes back out into the town');
    await g_(() => { const g = window.__g, n = g.UH_NPC.find(n => n.id === 'cap'); g.lum.x = g.UHX + n.x - 50; g.lum.y = g.UHY + n.y; g.cam.x = g.lum.x; g.cam.y = g.lum.y; const t = g.THINTS().find(t => !t.door && t.reach > 0 && Math.hypot(t.x - g.lum.x, t.y - g.lum.y) < 90); t && t.onInteract(); }); await wait(900);
    await p.screenshot({ path: path.join(SHOTS, `undara-captain-${vp}.png`) });
    await g_(() => { const g = window.__g; g.DLG.active = false; g.lum.x = g.UHX + 2980; g.lum.y = g.UHY + 2060; g.cam.x = g.lum.x; g.cam.y = g.lum.y; }); await wait(900); await p.screenshot({ path: path.join(SHOTS, `undara-fisher-${vp}.png`) });
    check(await g_(() => (window.__g.DLG.lines || []).some(l => l[0] === 'Captain')), 'the captain talks on the dock');
    await g_(() => { const g = window.__g, n = g.UH_NPC.find(n => n.id === 'jak'); g.DLG.active = false; g.lum.x = g.UHX + n.x - 50; g.lum.y = g.UHY + n.y; g.cam.x = g.lum.x; g.cam.y = g.lum.y; }); await wait(900);
    await p.screenshot({ path: path.join(SHOTS, `undara-jak-${vp}.png`) });
    // the morning at the inn: Sariel has grown (boy2), beside Lum in the room and on the spellbook page
    await g_(() => { const g = window.__g; g.DLG.active = false; g.C3.party = 1; g.C3.uhRestHint = 0; g.uhInsideGo('inn'); }); await wait(600);
    check(await g_(() => window.__g.SCENE === 'thorn' && /Gone fishing/.test(JSON.stringify(window.__g.DLG.lines || []))), 'before the evening the inn is locked with a Gone fishing sign');
    await p.screenshot({ path: path.join(SHOTS, `undara-inn-locked-${vp}.png`) });
    await g_(() => { const g = window.__g; g.DLG.active = false; g.C3.uhRestHint = 1; g.uhInsideGo('inn'); }); await wait(2600);
    await g_(() => { const g = window.__g; g.C2.joined = 1; g.uhMorning(); }); await wait(1600);
    check(await g_(() => { const g = window.__g, b = g.C3.boy; return g.lum.x < g.AMR.x - 100 && b.x < g.ALMF.x - 100 && g.lum.face === 1 && g.AMR.face === -1 && g.ALMF.face === -1 && b.face === 1; }), 'in the morning Lum and Sariel stand on the left facing Amroth and Alma on the right');
    check(await g_(() => window.__g.C3.sarielGrown === 1), 'Sariel has grown in the morning');
    await p.screenshot({ path: path.join(SHOTS, `undara-morning-${vp}.png`) });
    for (let i = 0; i < 20; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; const cb = g.DLG.onEnd; g.DLG.onEnd = null; cb && cb(); }); await wait(300); }
    check(await g_(() => window.__g.GOAL.text === 'Ask the historian about the room on the ship'), 'after the morning the party go to the historian');
    await g_(() => window.__g.uhHistTalk()); await wait(400);
    check(await g_(() => (window.__g.DLG.lines || []).some(l => /Kappa/.test(l[1]))), 'the historian tells of the Kappa');
    // townsfolk, Jak and the clerk follow the story: arriving, the evening, the morning after, passage won
    check(await g_(() => { const g = window.__g, C = g.C3, said = f => { f(); const t = (g.DLG.lines || []).map(l => l[1]).join(' '); g.DLG.active = false; return t; }, out = [];
      const save = { uhRestHint: C.uhRestHint, uhMorning: C.uhMorning, uhRoom: C.uhRoom, uhJak: C.uhJak, uhBooth: C.uhBooth };
      for (const [r, m, rm] of [[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 1, 1]]) { C.uhRestHint = r; C.uhMorning = m; C.uhRoom = rm; C.uhJak = 1; C.uhBooth = 1;
        out.push([said(() => g.uhSay('man', 'Townsman')), said(() => g.uhSay('walker', 'Townswoman')), said(() => g.uhJakTalk()), said(() => g.uhBoothTalk())].join('|')); }
      Object.assign(C, save); return new Set(out).size === 4 && /shipmates/.test(out[3]) && /tall as me/.test(out[2]); }), 'Undara townsfolk, Jak and the ticket clerk say something new at each step of the story');
  },
  async 'tunnel-party'(p) {
    // the tunnel behind the falls (room 53): the party drawn at a good size beside the dying gobo
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(() => window.__g.startChapter3(1)); await wait(2600);
    for (let i = 0; i < 10; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; const cb = g.DLG.onEnd; g.DLG.onEnd = null; cb && cb(); }); await wait(300); }
    await g_(() => { const g = window.__g; g.DLG.active = false; g.WEVENT.on = false; g.C3.party = 1; g.C3.mtIn = g.C3.mtLost = g.C3.mtFalls = 1; g.C3.tunGobo = 1; g.C3.tunPot = 1; g.enterMT(false); }); await wait(600);
    await g_(() => { const g = window.__g; g.lum.x = g.MTX + g.MT_DOOR.x; g.lum.y = g.MTY + g.MT_DOOR.y + 22; }); await wait(700);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1800);
    for (let i = 0; i < 6; i++) { await g_(() => { const g = window.__g; g.DLG.active = false; }); await wait(150); }
    await g_(() => { const g = window.__g; g.lum.y -= 70; }); await wait(1500);
    check(await g_(() => window.__g.SCENE === 'dun' && window.__g.DUNX.room === 53), 'in the tunnel');
    await p.screenshot({ path: path.join(SHOTS, `tunnel-party-${vp}.png`) });
  },
  async 'foe-layout'(p) {
    // foes stand well back on the right; ranged gobos take the slots furthest away
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(() => { window.__g.startChapter2(); window.__g.c2Skip(); }); await wait(1500);
    await g_(() => window.__g.startEncounter({ kind: 'goblin', kinds: ['garcher', 'goblin', 'grock'], scene: 'thorn', x: 0, y: 0, s: 1, pack: 3, calm: 0 }, 'normal'));
    for (let i = 0; i < 60; i++) { await wait(150); if (await g_(() => window.__g.BATTLE.phase) === 'heroMenu') break; }
    const xs = await g_(() => { const B = window.__g.BATTLE, W = innerWidth; return B.foes.map(f => [f.type, f.x / W]); });
    const m = Object.fromEntries(xs);
    check(m.goblin < m.garcher && m.goblin < m.grock && Math.min(...xs.map(x => x[1])) > .62, 'foes should stand well back, ranged ones furthest right: ' + JSON.stringify(xs));
    await wait(800); await p.screenshot({ path: path.join(SHOTS, `foe-layout-${vp}.png`) });
  },
  async 'dryad-foe'(p) {
    // the Forest Dryad enemy: the large painting floating at rest, sheet frames to gather magic and burst flowers from her hand (placeholder stats; not on a map yet)
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(() => { window.__g.startChapter2(); window.__g.c2Skip(); }); await wait(1500);
    await g_(() => window.__g.startEncounter({ kind: 'dryad', scene: 'thorn', x: 0, y: 0, s: 1, pack: 1, calm: 0 }, 'normal'));
    for (let i = 0; i < 60; i++) { await wait(150); if (await g_(() => window.__g.BATTLE.phase) === 'heroMenu') break; }
    check(await g_(() => window.__g.BATTLE.foes[0].name) === 'Forest Dryad', 'the dryad should be in battle'); await wait(1800);
    await p.screenshot({ path: path.join(SHOTS, `dryad-idle-${vp}.png`) });
    await g_(() => { const B = window.__g.BATTLE; B.foeI = 0; B.phase = 'foeLeap'; B.leapD = 9; B.t = 8.5; B.foes[0].tgt = B.heroes[0]; }); await wait(80);
    await p.screenshot({ path: path.join(SHOTS, `dryad-cast-${vp}.png`) });
  },
  async 'goblin-archer-foe'(p) {
    // the Goblin Archer: the painting at rest, nocking and drawing on the wind-up, the loose, an arrow flying to its target (placeholder stats)
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(() => { window.__g.startChapter2(); window.__g.c2Skip(); }); await wait(1500);
    await g_(() => window.__g.startEncounter({ kind: 'garcher', scene: 'thorn', x: 0, y: 0, s: 1, pack: 2, calm: 0 }, 'normal'));
    for (let i = 0; i < 60; i++) { await wait(150); if (await g_(() => window.__g.BATTLE.phase) === 'heroMenu') break; }
    check(await g_(() => window.__g.BATTLE.foes[0].name) === 'Gobo Archer', 'the Goblin Archer should be in battle'); await wait(1800);
    await p.screenshot({ path: path.join(SHOTS, `garcher-idle-${vp}.png`) });
    await g_(() => { const B = window.__g.BATTLE; B.foeI = 0; B.phase = 'foeWind'; B.windD = 99; B.t = .7; B.foes[0].tgt = B.heroes[0]; }); await wait(60);
    await p.screenshot({ path: path.join(SHOTS, `garcher-draw-${vp}.png`) });
    await g_(() => { const B = window.__g.BATTLE; B.phase = 'foeLeap'; B.leapD = 99; B.t = 45; }); await wait(60);
    await p.screenshot({ path: path.join(SHOTS, `garcher-arrow-${vp}.png`) });
  },
  async 'goblin-rock-foe'(p) {
    // the Goblin Rock Thrower: holding its rock at rest, heaving it overhead, the throw, a rock tumbling to its target (placeholder stats)
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(() => { window.__g.startChapter2(); window.__g.c2Skip(); }); await wait(1500);
    await g_(() => window.__g.startEncounter({ kind: 'grock', scene: 'thorn', x: 0, y: 0, s: 1, pack: 2, calm: 0 }, 'normal'));
    for (let i = 0; i < 60; i++) { await wait(150); if (await g_(() => window.__g.BATTLE.phase) === 'heroMenu') break; }
    check(await g_(() => window.__g.BATTLE.foes[0].name) === 'Gobo Rock Thrower', 'the Goblin Rock Thrower should be in battle'); await wait(1800);
    await p.screenshot({ path: path.join(SHOTS, `grock-idle-${vp}.png`) });
    await g_(() => { const B = window.__g.BATTLE; B.foeI = 0; B.phase = 'foeWind'; B.windD = 99; B.t = .5; B.foes[0].tgt = B.heroes[0]; }); await wait(60);
    await p.screenshot({ path: path.join(SHOTS, `grock-heave-${vp}.png`) });
    await g_(() => { const B = window.__g.BATTLE; B.phase = 'foeLeap'; B.leapD = 99; B.t = 50; }); await wait(60);
    await p.screenshot({ path: path.join(SHOTS, `grock-rock-${vp}.png`) });
  },
  async 'rockdragon-foe'(p) {
    // the Rock Dragon: the large painting at rest, rearing up to roar, leaping, and stomping in a burst of rock (placeholder stats; not placed yet)
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = f => p.evaluate(f);
    await g_(() => { window.__g.startChapter2(); window.__g.c2Skip(); }); await wait(1500);
    await g_(() => window.__g.startEncounter({ kind: 'rockdragon', scene: 'thorn', x: 0, y: 0, s: 1, pack: 1, calm: 0 }, 'normal'));
    for (let i = 0; i < 60; i++) { await wait(150); if (await g_(() => window.__g.BATTLE.phase) === 'heroMenu') break; }
    check(await g_(() => window.__g.BATTLE.foes[0].name) === 'Rock Dragon', 'the Rock Dragon should be in battle'); await wait(1800);
    await p.screenshot({ path: path.join(SHOTS, `rockdragon-idle-${vp}.png`) });
    await g_(() => { const B = window.__g.BATTLE; B.foeI = 0; B.phase = 'foeWind'; B.windD = 99; B.t = .5; B.foes[0].tgt = B.heroes[0]; }); await wait(80);
    await p.screenshot({ path: path.join(SHOTS, `rockdragon-rear-${vp}.png`) });
    await g_(() => { const B = window.__g.BATTLE; B.phase = 'foeBack'; B.t = 0; B.foes[0].ox = 0; B.foes[0].oy = 0; }); await wait(60);
    await g_(() => { window.__g.BATTLE.t = .05; }); await p.screenshot({ path: path.join(SHOTS, `rockdragon-stomp-${vp}.png`) });
  },
  async 'jak-leaves'(p) {
    // back in Breezevale after Mai joins Lum, Jak sends Lum to Sage Luma, plans to trade the serpent skin in the harbor town, and walks home; he waits in the islet house after
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    const end = async () => { for (let i = 0; i < 8; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; g.DLG.onEnd && g.DLG.onEnd(); }); await wait(250); } };
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); }); await wait(1000);
    await g_(() => { const g = window.__g; g.WB10.st = 2; g.chPlaytestBreezeway(); Object.assign(g.C2, { lumaMet: 1, jak: 1, maiJoined: 1, jakLeft: 0 }); g.PARTY_ORDER.includes('jak') || g.PARTY_ORDER.push('jak'); setInterval(() => g.THFOES.forEach(f => f.calm = 99), 50); g.enterBreezevale(); });
    for (let i = 0; i < 30 && !await g_(() => window.__g.DLG.active); i++) await wait(250);
    check(await g_(() => window.__g.DLG.active && /Sage Luma/.test(window.__g.DLG.lines.map(l => l[1]).join(' ')) && /passage north/.test(window.__g.DLG.lines.map(l => l[1]).join(' '))), 'Jak should send Lum to Sage Luma and talk of sailing north');
    await p.screenshot({ path: path.join(SHOTS, `jak-leaves-${vp}.png`) });
    await end(); await wait(1200);
    check(await g_(() => { const g = window.__g; return g.C2.jakLeft && !g.jak2In() && !g.PARTY_ORDER.includes('jak') && g.JKLEAVE.t > 0; }), 'Jak should leave the party and walk off');
    await p.screenshot({ path: path.join(SHOTS, `jak-walks-home-${vp}.png`) });
    check(await g_(() => { const g = window.__g, J = g.JKLEAVE; let a = [J.x, J.y]; if (!J.pts || J.pts.length < 2) return false; for (const b of J.pts) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 8); for (let t = 1; t <= n; t++) if (!g.bvFree(a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n)) return false; a = b; } return true; }), 'Jak should walk home only over ground Lum can walk');
    await g_(() => { const J = window.__g.JKLEAVE; const P = J.pts[Math.floor(J.pts.length / 2)]; window.__g.cam.x = P[0]; window.__g.cam.y = P[1]; }); await wait(4000);
    await p.screenshot({ path: path.join(SHOTS, `jak-walks-home2-${vp}.png`) });
    await g_(() => window.__g.jakTalk()); await wait(200);
    check(await g_(() => /journey of my own/.test(window.__g.DLG.lines[0][1])), 'at home Jak should say he has a journey of his own'); await end();
  },
  async 'world-reactions'(p) {
    // after the rain stops the townsfolk have new lines; Amroth and Alma greet Jak, then react after the ruins
    const g_ = (f, a) => p.evaluate(f, a);
    const end = async () => { for (let i = 0; i < 8; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; g.DLG.onEnd && g.DLG.onEnd(); }); await wait(200); } };
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); }); await wait(800);
    const first = () => g_(() => window.__g.DLG.lines.map(l => l[1]).join(' | '));
    await g_(() => { const g = window.__g; g.C2.rainDone = 0; g.bvNpcTalk(g.BVNPC.find(n => n.name === 'Townsman')); }); await wait(200);
    check(/out of the rain/.test(await first()), 'before the rain stops the Townsman should mention the rain');
    await end();
    for (const [who, re] of [['Townsman', /Blue sky/], ['Townswoman', /sun in the window/], ['Fisherman', /gone quiet/], ['Fisherwoman', /back out deep/]]) {
      await g_((who) => { const g = window.__g; g.C2.rainDone = 1; g.bvNpcTalk(g.BVNPC.find(n => n.name === who)); }, who); await wait(200);
      const t = await first(); check(re.test(t) && !/rain\./.test(t), `${who} should have a new line once the rain stops: ${t}`); await end();
    }
    await g_(() => window.__g.bvGirlTalk()); await wait(200); check(/rain stopped/.test(await first()), 'the townsgirl should notice the rain has stopped'); await end();
    await g_(() => { const g = window.__g; g.innRest(g.BVNPC.find(n => n.name === 'Innkeeper')); }); await wait(200); check(/dry for once/.test(await first()), 'the innkeeper should notice Lum is dry'); await end();
    await g_(() => { const g = window.__g; g.CHOICE && (g.CHOICE.on = false); g.HST.st = 7; Object.assign(g.C2, { babyGrow: 0, maiJoined: 0, homeMai: 0, babyN: 0, venom: 1, lumaMet: 1, rainDone: 0, jak: 0, ruinsIn: 0, wraithBeat: 0 }); g.almaTalk(); }); await wait(200);
    check(/outgrown the basket/.test(await first()) && /proper name/.test(await first()), 'after Lum meets Sage Luma, Alma should talk about the baby growing and his name'); await end();
    await g_(() => { const g = window.__g; g.C2.rainDone = 1; g.almaTalk(); }); await wait(200);
    check(/crawled right to the window/.test(await first()), 'after the rain stops, Alma should have a new baby comment'); await end();
    await g_(() => { const g = window.__g; g.C2.jak = 1; g.hsBabyGrow(); }); await wait(200);
    { const t = await first(); check(/companion/.test(t) && /bare hands/.test(t), 'Amroth and Alma should greet Jak, then talk about the baby: ' + t); } await end();
    await g_(() => { const g = window.__g; g.C2.ruinsIn = 1; g.hsBabyGrow(); }); await wait(200);
    check(/lifted my shield/.test(await first()) && /settled on a name/.test(await first()), 'after the ruins open up, Amroth and Alma should talk about the baby again'); await end();
    await g_(() => { const g = window.__g; g.C2.maiJoined = 1; g.hsBabyGrow(); }); await wait(200);
    check(/brighter/.test(await first()) && /Mai/.test(await first()), 'after the ruins Alma and Amroth should react to Mai'); await end();
    check(await g_(() => window.__g.C2.homeMai === 1), 'the after-the-ruins talk should only play once');
  },
  async 'ch2-ending'(p) {
    // back to Sage Luma with Mai within her: the last talk, End of Chapter 2, and the results card (snakeskin gear for 5 stars, a serpent keepsake)
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    const end = async () => { for (let i = 0; i < 12; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; g.DLG.onEnd && g.DLG.onEnd(); }); await wait(200); } };
    await g_(() => { localStorage.removeItem('lums-magic-shop-progress'); const g = window.__g; g.startChapter2(); g.c2Skip(); Object.assign(g.C2, { lumaMet: 1, maiJoined: 1, done: 0 }); g.enterDun(31, 688, 720, 1); }); await wait(1200);
    check(await g_(() => window.__g.ch2Score().snake === 0), 'with no snakeskin gear the count should be 0');
    await g_(() => { const g = window.__g; for (const id of ['taipanhat', 'serpentarmor', 'wbboots', 'serpentcharm', 'serpentpouch']) g.BAG.includes(id) || g.BAG.push(id); Object.assign(g.STATS, { time: 2400, atk: 20, nice: 19, foeAtk: 10, guards: 9, kos: 0 }); g.C2.wraithBeat = 1; });
    check(await g_(() => window.__g.ch2Score().snake === 5 && window.__g.ch2Score().stars === 5), 'all five snakeskin pieces and a clean run should give 5 stars');
    await g_(() => { const g = window.__g, n = g.BVNPC.find(n => n.name === 'Sage Luma'); g.lum.x = n.x; g.lum.y = n.y + 90; g.bvNpcTalk(n); }); await wait(1400);
    await p.screenshot({ path: path.join(SHOTS, `ch2-ending-luma-${vp}.png`) });
    check(await g_(() => { const g = window.__g, n = g.BVNPC.find(n => n.name === 'Sage Luma'); return n.x < n.x0 - 60 && g.lum.face === -1; }), 'Sage Luma should step left and Lum should turn to face her');
    check(await g_(() => window.__g.DLG.active && window.__g.DLG.lines[0][0] === 'Sage Luma' && /another presence/.test(window.__g.DLG.lines[0][1])), 'Sage Luma should begin the chapter\'s last talk');
    await end(); await wait(3500); await p.screenshot({ path: path.join(SHOTS, `ch2-ending-title-${vp}.png`) });
    await wait(9000);
    check(await g_(() => window.__g.RESULTS.ch === 'ch2' && window.__g.C1RES.t > 6.5 && window.__g.RESULTS.r && window.__g.RESULTS.r.stars === 5), 'the Chapter 2 results card should show 5 stars');
    check(await g_(() => window.__g.RESULTS.keep && window.__g.RESULTS.keep.id === 'serpentmedal'), '5 stars should give the Serpent Medallion keepsake');
    check(await g_(() => { const p = window.__g.readProg(); return p.ch2 && p.ch2.done && p.ch2.keepsake && p.ch2.keepsake.id === 'serpentmedal'; }), 'Chapter 2 should be recorded as finished, with its keepsake');
    await p.screenshot({ path: path.join(SHOTS, `ch2-results-${vp}.png`) });
    check(await g_(() => { const s = window.__g.ch2Score; window.__g.BAG.splice(window.__g.BAG.indexOf('taipanhat'), 1); return s().snake === 4 && s().stars <= 4.5; }), 'without every snakeskin piece the stars should stop at 4.5');
  },
  async 'island-mai'(p) {
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    const end = async () => { for (let i = 0; i < 8; i++) { if (!await g_(() => window.__g.DLG.active)) break; await g_(() => { const g = window.__g; g.DLG.active = false; g.DLG.onEnd && g.DLG.onEnd(); }); await wait(250); } };
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.WB10.st = 2; g.chPlaytestIsle(); g.enterIsland(); Object.assign(g.C2, { isl: 0, maiSeen: 0, maiJoined: 0 }); setInterval(() => g.THFOES.forEach(f => { if (f.isl) f.calm = 99; }), 30); }); await wait(600);
    for (let i = 0; i < 4; i++) { await g_(i => window.__g.isInspect(i), i); await wait(200); await end(); }
    await wait(3500);
    check(await g_(() => window.__g.C2.maiSeen && !window.__g.WEVENT.on), 'after all four inspect spots the screen should glow and Mai appear');
    await g_(() => { const g = window.__g; g.lum.x = g.ISX + g.IS_MAI.x; g.lum.y = g.ISY + g.IS_MAI.y + 90; }); await wait(600);
    await p.screenshot({ path: path.join(SHOTS, `island-mai-${vp}.png`) });
    await g_(() => window.__g.maiTalk()); await wait(200); await end(); await wait(3800);
    check(await g_(() => window.__g.C2.maiJoined && /Cantrip/.test(window.__g.LEARN.text || '') && window.__g.hasCantrip()), 'Mai merging into Lum should announce her new power, Cantrip');
    await p.screenshot({ path: path.join(SHOTS, `mai-cantrip-${vp}.png`) });
    await wait(4600);
    check(await g_(() => window.__g.DLG.active && /feel her presence/.test(window.__g.DLG.lines[0][1])), 'Mai should join with Lum');
    await end();
    check(await g_(() => /Sage Luma/.test(window.__g.GOAL.text)), 'the task should send Lum back to Sage Luma');
  },
  async 'breezevale-merchant'(p) {
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.WB10.st = 2; g.chPlaytestBreezeway(); g.MATS.foxtail = 1; g.BAG.push('foxtail'); g.MATS.seagem = 2; g.BAG.push('seagem'); g.BAG.push('demonstone'); g.C2.slippers = 0; g.enterBreezevale(); g.enterDun(25, 850, 640, 1); }); await wait(1200);
    await g_(() => window.__g.NEAR.onInteract()); await wait(400);
    await g_(() => { const g = window.__g; g.DLG.active = false; g.DLG.onEnd && g.DLG.onEnd(); }); await wait(400);
    check(await g_(() => window.__g.CHOICE.on && window.__g.CHOICE.opts.length === 5), 'the Breezevale Merchant did not open his trade menu');
    await p.screenshot({ path: path.join(SHOTS, `breezevale-merchant-${vp}.png`) });
    const pots = await g_(() => window.__g.BAG.filter(x => x === 'potion').length);
    await g_(() => window.__g.pickChoice(0)); await wait(700);
    check(await g_(n => window.__g.BAG.filter(x => x === 'potion').length === n + 1 && !window.__g.MATS.foxtail, pots), 'trading a Fox Tail did not give a Healing Potion');
    await wait(400); await g_(() => window.__g.pickChoice(2)); await wait(700);
    check(await g_(() => window.__g.BAG.includes('seabait') && !window.__g.MATS.seagem && !window.__g.C2.potency), 'two Sea Gems did not trade for Sea Bait');
    await wait(400); await g_(() => window.__g.pickChoice(3)); await wait(700);
    check(await g_(() => window.__g.BAG.includes('wbboots') && !window.__g.BAG.includes('demonstone') && window.__g.C2.slippers === 1 && window.__g.CHOICE.opts.length === 4), 'a Demon Stone did not trade (once only) for the Snake Slippers');
    await p.screenshot({ path: path.join(SHOTS, `breezevale-merchant-after-${vp}.png`) });
    await g_(() => { window.__g.DLG.active = false; window.__g.CHOICE.on = false; });
  },
  async 'coastal-breezeway'(p) {
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop', g_ = (f, a) => p.evaluate(f, a);
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.HST.st = 7; g.enterGrove(true); }); await wait(600);
    const ex = await g_(() => { const g = window.__g, d = g.THINTS().filter(o => o.door && o.reach > 0).map(o => [o, Math.hypot(o.x - g.lum.x, o.y - g.lum.y)]).sort((a, b) => a[1] - b[1])[0]; g.lum.x = d[0].x; g.lum.y = d[0].y + 30; return true; }); await wait(500);
    await g_(() => window.__g.NEAR.onInteract()); await wait(800);
    check(await g_(() => window.__g.inBW() && window.__g.bwFree(window.__g.lum.x, window.__g.lum.y)), 'the grove\'s south exit did not lead onto the Coastal Breezeway path');
    check(await g_(() => { const g = window.__g; return !g.bwFree(g.lum.x + 200, g.lum.y) && !g.bwFree(g.lum.x - 200, g.lum.y) && !g.bwFree(g.lum.x, g.lum.y - 200) && g.bwFree(g.lum.x, g.lum.y + 200); }), 'the side path down from the grove door is wrong, or Lum can walk off it');
    await wait(4500); await p.screenshot({ path: path.join(SHOTS, `breezeway-arrive-${vp}.png`) });
    check(await g_(() => window.__g.SEAB.length === 3), 'no white seabirds over the Coastal Breezeway');
    /* the west end: the archways above the path are scenery (no door), and the view starts at the map's west edge with the path running off it */
    await g_(() => { const g = window.__g; for (const q of g.THFOES || []) q.calm = 99; let x = g.BWX + 30; const P = g.BPATH_PTS.reduce((b, p) => Math.abs(p[0] - x) < Math.abs(b[0] - x) ? p : b); g.lum.x = x; g.lum.y = P[1]; }); await wait(1500);
    check(await g_(() => window.__g.bwFree(window.__g.lum.x, window.__g.lum.y) && !!(window.__g.NEAR && window.__g.NEAR.door)), 'no door to the Ruins Overlook at the west end of the Coastal Breezeway');
    check(await g_(() => { const g = window.__g; return g.cam.x > g.BWX; }), 'the view shows past the west edge of the Coastal Breezeway');
    await p.screenshot({ path: path.join(SHOTS, `breezeway-west-${vp}.png`) });
    /* the Ruins Overlook: walk up the path and the steps to the ring-walled lookout, look out at the ruins, and go back */
    await g_(() => window.__g.NEAR.onInteract()); await wait(1600);
    check(await g_(() => { const g = window.__g; return g.SCENE === 'dun' && g.DUNX.room === 24 && g.dunFree(g.lum.x, g.lum.y) && g.dunFree(830, 560) && g.dunFree(840, 450) && !g.dunFree(600, 450) && !g.dunFree(840, 380); }), 'the Ruins Overlook path, steps or lookout are not walkable as drawn');
    await wait(3500); await p.screenshot({ path: path.join(SHOTS, `ruins-overlook-${vp}.png`) });
    await g_(() => { const g = window.__g; g.lum.x = 838; g.lum.y = 455; }); await wait(500);
    await g_(() => window.__g.NEAR.onInteract()); await wait(400);
    check(await g_(() => window.__g.DLG.active && window.__g.DLG.lines.some(l => /no easy way/.test(l[1]))), 'looking out from the overlook does not say there is no easy way to the ruins');
    await p.screenshot({ path: path.join(SHOTS, `ruins-overlook-look-${vp}.png`) });
    await g_(() => { const g = window.__g; g.DLG.active = false; g.lum.x = 806; g.lum.y = 720; }); await wait(500);
    await g_(() => window.__g.NEAR.onInteract()); await wait(1600);
    check(await g_(() => window.__g.inBW() && window.__g.SCENE === 'thorn'), 'the overlook door did not lead back to the Coastal Breezeway');
    await g_(() => { const g = window.__g, P = g.BPATH_PTS[Math.floor(0.98 * g.BPATH_PTS.length)]; g.lum.x = P[0]; g.lum.y = P[1]; }); await wait(900);
    check(await g_(() => !!(window.__g.NEAR && window.__g.NEAR.door)), 'no door emote at the east end of the Coastal Breezeway');
    await p.screenshot({ path: path.join(SHOTS, `breezeway-east-${vp}.png`) });
    check(await g_(() => window.__g.BWSPL.length > 0), 'no surf splashes along the Coastal Breezeway');
    /* splashes and a seabird in view, for a look at the effects */
    await g_(() => { const g = window.__g, b = g.SEAB[0]; b.alive = true; b.t = 0; b.x = g.cam.x - 60; b.y = g.cam.y - 40; b.vx = 100; b.spr = [2, 1]; }); await wait(250);
    await p.screenshot({ path: path.join(SHOTS, `breezeway-fx-${vp}.png`) });
  },
  async 'breeze-townsfolk-atlas'(p) {
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop';
    const ok = await p.evaluate(() => { const g = window.__g, A = g.C1ATL.breeze_girl, im = g.IMG.breeze_girl, im2 = g.IMG.breeze_boy; if (!['breeze_fountain', 'breeze_clamhouse', 'breeze_shellhouse', 'breeze_mayorhouse'].every(n => g.IMG[n] && g.IMG[n].naturalWidth) || !A || !g.C1ATL.breeze_boy || !im || !im.naturalWidth || !im2 || !im2.naturalWidth) return false;
      const c = document.createElement('canvas'); c.width = 900; c.height = 300; const x = c.getContext('2d'); x.fillStyle = '#4a7a5a'; x.fillRect(0, 0, 900, 300);
      [['down', 0], ['up', 1], ['side', 2], ['run', 3], ['idle', 0]].forEach(([a, i], j) => { g.c1Frame(x, 'breeze_girl', a, i, 50 + j * 175, 270, 200, false, 1, 0); g.c1Frame(x, 'breeze_boy', a, i, 125 + j * 175, 270, 200, false, 1, 0); });
      c.id = 'bgshot'; c.style.cssText = 'position:fixed;left:0;top:0;width:900px;height:300px;z-index:99;max-width:100vw'; document.body.appendChild(c);
      return [im, im2].every(m => m.naturalWidth === A.cw * 6 && m.naturalHeight === A.ch * 5); });
    check(ok, 'the Breezevale townsfolk atlases did not load at the expected size');
    await wait(200); await p.screenshot({ path: path.join(SHOTS, `breeze-townsfolk-${vp}.png`) });
    await p.evaluate(() => document.getElementById('bgshot').remove());
  },
  async 'chapter-select-lock'(p) {
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop';
    await p.evaluate(() => { localStorage.removeItem('lums-magic-shop-progress'); window.__g.openChapterSelect(); }); await wait(900);
    check(await p.evaluate(() => window.__g.CHAPTERS.map(c => c.id).filter(id => id !== 'ch2home' && id !== 'ch2isle').join(',')) === 'prologue,ch1,ch2,ch3', 'chapter list should be Prologue, Chapter 1, Chapter 2, Chapter 3');
    await p.screenshot({ path: path.join(SHOTS, `chapter-select-locked-${vp}.png`) });
    check(await p.evaluate(() => { const g = window.__g; g.chselPick(1); return g.CHSEL.confirm === null && /unlock/.test(g.CHSEL.note); }), 'Chapter 1 could be picked before finishing the Prologue');
    await p.evaluate(() => { localStorage.setItem('lums-magic-shop-progress', JSON.stringify({ prologue: { done: 1, best: 5 } })); const g = window.__g; g.CHSEL.noteT = 0; g.CHSEL.confirm = null; });
    check(await p.evaluate(() => { const g = window.__g; g.chselPick(2); return g.CHSEL.confirm === null && /Chapter 1/.test(g.CHSEL.note); }), 'Chapter 2 should stay locked until Chapter 1 is finished');
    await p.evaluate(() => { const g = window.__g; g.CHSEL.confirm = null; });
    await p.evaluate(() => { localStorage.setItem('lums-magic-shop-progress', JSON.stringify({ prologue: { done: 1, best: 5 }, ch1: { done: 1, best: 4 } })); const g = window.__g; g.CHSEL.noteT = 0; g.CHSEL.t = 1; }); await wait(700);
    await p.screenshot({ path: path.join(SHOTS, `chapter-select-open-${vp}.png`) });
    check(await p.evaluate(() => { const g = window.__g; g.chselPick(1); return g.CHSEL.confirm === 1; }), 'Chapter 1 stayed locked after finishing the Prologue');
    check(await p.evaluate(() => { const g = window.__g; g.CHSEL.confirm = null; g.chselPick(2); return g.CHSEL.confirm === 2; }), 'Chapter 2 stayed locked after finishing Chapter 1');
    check(await p.evaluate(() => { const g = window.__g; g.CHSEL.confirm = null; g.chselPick(3); return g.CHSEL.confirm === null && /Chapter 2/.test(g.CHSEL.note); }), 'Chapter 3 should stay locked until Chapter 2 is finished');
    // Chapter 2 finished: Chapter 3's card shows its art (the Gobo Fortress yard) with five empty stars until Chapter 3 is finished
    await p.evaluate(() => { localStorage.setItem('lums-magic-shop-progress', JSON.stringify({ prologue: { done: 1, best: 5 }, ch1: { done: 1, best: 5 }, ch2: { done: 1, best: 5 } })); const g = window.__g; g.CHSEL.noteT = 0; g.CHSEL.confirm = null; g.CHSEL.t = 1; }); await wait(700);
    await p.screenshot({ path: path.join(SHOTS, `chapter-select-ch3-${vp}.png`) });
    check(await p.evaluate(() => { const g = window.__g; g.chselPick(3); return g.CHSEL.confirm === 3; }), 'Chapter 3 unlocks once Chapter 2 is finished');
  },
  async 'ch2-lose-respawn'(p) {
    // losing a battle in Chapter 2 wakes Lum at the way into the area she was in, never back in Chapter 1's Stranglethorn
    const g_ = (f, a) => p.evaluate(f, a);
    await g_(() => { const g = window.__g; g.startChapter2(); g.c2Skip(); g.HST.st = 7; }); await wait(800);
    for (const [where, enter, inside] of [['grove', 'g.enterGrove(false)', 'g.lum.x > g.GROVEX - 300 && g.lum.x < g.GROVEX + 2700'], ['breezeway', 'g.enterBreezeway()', 'g.inBW()'], ['worldbind', 'g.enterDun(12, 200, 560, 1)', 'g.SCENE === "dun" && g.DUNX.room === 12']]) {
      await g_(src => { const g = window.__g; new Function('g', src)(g); }, enter); await wait(900);
      const sc = await g_(() => window.__g.SCENE);
      await g_(sc => { const g = window.__g; g.lum.x += 30; g.BATTLE.phase = ''; g.startEncounter({ kind: 'ffox', scene: sc, x: g.lum.x + 100, y: g.lum.y, s: 1, pack: 1, calm: 0 }, 'normal'); }, sc);
      for (let i = 0; i < 50; i++) { await wait(150); if (await g_(() => window.__g.BATTLE.phase) === 'heroMenu') break; }
      await g_(() => window.__g.endBattle('lose')); await wait(2600);
      check(await g_(src => { const g = window.__g; return g.CH === 2 && !g.BATTLE.on && new Function('g', 'return ' + src)(g) && g.HEROES.lum.hp === g.HEROES.lum.maxHp; }, inside), 'losing a battle in the ' + where + ' did not wake Lum back in the ' + where + ' ' + await g_(() => { const g = window.__g; return JSON.stringify({ x: g.lum.x | 0, bw: g.BWX, gx: g.GROVEX, sc: g.SCENE, b: g.BATTLE.on, hp: g.HEROES.lum.hp, ch: g.CH, k: g.BATTLE.foes && g.BATTLE.foes.map(f => f.kind), ph: g.BATTLE.phase, fd: g.FADEX.dir, fa: g.FADEX.a, ho: g.FADEX.hold }); }));
      await g_(() => { const g = window.__g; if (g.DLG.active) g.DLG.active = false; });
    }
  },
  async 'battle-ko-fade'(p) {
    await startCh1(p);
    await p.evaluate(() => window.__g.startEncounter({ kind: 'spider', scene: 'dun', x: 0, y: 0, s: 1, pack: 1, calm: 0 }, 'normal'));
    for (let i = 0; i < 50; i++) { await wait(150); if (await p.evaluate(() => window.__g.BATTLE.phase) === 'heroMenu') break; }
    await p.evaluate(() => { const B = window.__g.BATTLE; const h = B.heroes.find(h => h.id === 'lum'); h.ko = 1; B.foes[0].dead = .001; }); await wait(1400);
    const r = await p.evaluate(() => { const B = window.__g.BATTLE; return { koF: B.heroes.find(h => h.id === 'lum').koF, dead: B.foes[0].dead }; });
    check(r.koF >= 0.9, 'a knocked-out Lum did not fade away: ' + JSON.stringify(r));
    check(r.dead > 0.72, 'the spider did not finish fading: ' + JSON.stringify(r));
  },
  async 'spar'(p) {
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop';
    await p.evaluate(() => window.__g.startThornPreview()); await wait(1500);
    await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.THFOES.length = 0; const R = g.JAKRESTX; let best = null; for (let dx = -260; dx <= 260; dx += 20) for (let dy = -40; dy <= 220; dy += 20) { const x = R.x + dx, y = R.y + dy, d = Math.hypot(dx, dy); if (d > 110 && g.thornFree(x, y) && (!best || d < best.d)) best = { x, y, d }; } g.lum.x = best.x; g.lum.y = best.y; g.lum.face = R.x < best.x ? -1 : 1; }); await wait(1500);
    await p.screenshot({ path: path.join(SHOTS, `spar-resting-${vp}.png`) });
    await p.evaluate(() => { const g = window.__g; g.DLG.active = false; g.jakJoin(); g.C1X.fkDone = 1; g.enterClearing(); g.lum.x = g.CLR.x0 + 300; g.lum.y = g.CLR.cy; }); await wait(600);
    // walk east so he follows
    await p.evaluate(() => { const g = window.__g; g.lum.x = g.TMZX.start === undefined ? g.lum.x : g.lum.x; }); for (const k of ['ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowUp']) { await p.keyboard.down(k); await wait(450); await p.keyboard.up(k); }
    await wait(400);
    const f = await p.evaluate(() => { const g = window.__g; return { inParty: g.PARTY_ORDER.join(','), moved: !!g.JAKFX && Math.round(Math.hypot(g.JAKFX.x - g.JAKRESTX.x, g.JAKFX.y - g.JAKRESTX.y)), near: !!g.JAKFX && Math.round(Math.hypot(g.lum.x - g.JAKFX.x, g.lum.y - g.JAKFX.y)) }; });
    check(f.inParty === 'lum,spar' && f.moved > 30 && f.near < 220, 'Spar did not join and follow Lum: ' + JSON.stringify(f));
    await p.screenshot({ path: path.join(SHOTS, `spar-follow-${vp}.png`) });
    // he goes with Lum through every room change: down into a room under Stranglethorn and back out
    await p.evaluate(() => window.__g.enterDun(7, 700, 650, 1)); await wait(700);
    const r7 = await p.evaluate(() => { const g = window.__g; return { scene: g.SCENE, d: Math.round(Math.hypot(g.JAKFX.x - g.lum.x, g.JAKFX.y - g.lum.y)) }; });
    check(r7.scene === 'dun' && r7.d < 6, 'Spar did not arrive with Lum in the room: ' + JSON.stringify(r7));
    await p.keyboard.down('ArrowRight'); await wait(1200); await p.keyboard.up('ArrowRight'); await wait(400);
    await p.screenshot({ path: path.join(SHOTS, `spar-in-room-${vp}.png`) });
    check(await p.evaluate(() => { const g = window.__g; return g.lum.x - g.JAKFX.x > 20; }), 'Spar did not follow Lum in the room');
    await p.evaluate(() => { const g = window.__g; g.enterClearing(); g.lum.x = g.CLR.x0 + 300; g.lum.y = g.CLR.cy; }); await wait(600);
    check(await p.evaluate(() => { const g = window.__g; return Math.hypot(g.JAKFX.x - g.lum.x, g.JAKFX.y - g.lum.y) < 6; }), 'Spar did not arrive with Lum back in Stranglethorn');
    // Spar can lead, alone
    await p.evaluate(() => { const g = window.__g; g.becomeSpar(g.lum.x, g.lum.y, 1, false); }); await wait(300);
    for (const k of ['ArrowRight', 'ArrowDown']) { await p.keyboard.down(k); await wait(500); await p.keyboard.up(k); } await wait(300);
    await p.screenshot({ path: path.join(SHOTS, `spar-leads-lum-${vp}.png`) });
    await p.evaluate(() => { const g = window.__g; g.becomeSpar(g.lum.x, g.lum.y, 1, true); }); await wait(300);
    await p.keyboard.down('ArrowDown'); await wait(500); await p.keyboard.up('ArrowDown'); await wait(200);
    check(await p.evaluate(() => window.__g.PC === 'spar' && window.__g.PARTY_ORDER.join(',') === 'spar'), 'Spar could not lead alone');
    await p.screenshot({ path: path.join(SHOTS, `spar-leader-${vp}.png`) });
    await p.evaluate(() => window.__g.startEncounter({ kind: 'spider', scene: 'thorn', x: 0, y: 0, s: 1, pack: 1, calm: 0 }, 'normal'));
    for (let i = 0; i < 50; i++) { await wait(150); if (await p.evaluate(() => window.__g.BATTLE.phase) === 'heroMenu') break; }
    check(await p.evaluate(() => window.__g.BATTLE.heroes.map(h => h.id).join(',')) === 'spar', 'Spar did not fight alone');
    // sword attack: runs right toward the foe, winds up, swings forward (no running backwards)
    const ox0 = await p.evaluate(() => { const g = window.__g; g.startBonk(); return g.BATTLE.heroes[0].ox; }); await wait(200);
    await p.screenshot({ path: path.join(SHOTS, `spar-attack-run-${vp}.png`) });
    check(await p.evaluate(o => window.__g.BATTLE.heroes[0].ox > o, ox0), 'Spar did not run toward the foe');
    for (let i = 0; i < 30 && await p.evaluate(() => window.__g.BATTLE.phase) !== 'bonkHit'; i++) await wait(60);
    await wait(150); await p.screenshot({ path: path.join(SHOTS, `spar-attack-swing-${vp}.png`) });
    for (let i = 0; i < 80 && await p.evaluate(() => window.__g.BATTLE.phase) !== 'heroMenu'; i++) await wait(150);
    await p.evaluate(() => { window.__g.C1X.comboS = 5; }); await wait(1800);
    await p.screenshot({ path: path.join(SHOTS, `spar-battle-${vp}.png`) });
    check(await p.evaluate(() => window.__g.battleMenuOpts().some(o => o[0] === 'burst' && o[1] === 'Blazing Edge')), 'no Blazing Edge combo at 5 stars');
    await p.evaluate(() => { const g = window.__g, B = g.BATTLE; B.phase = 'sflame'; B.t = 0; B.burstDone = 0; }); await wait(800);
    await p.screenshot({ path: path.join(SHOTS, `spar-blazing-edge-${vp}.png`) });
  },
  async 'battle-loot-resets'(p) {
    await startCh1(p);
    await p.evaluate(() => { const g = window.__g; g.BATTLE.loot = ['foxtail']; g.BATTLE.rewarded = 1;
      g.startEncounter({ kind: 'wisp', scene: 'dun', x: 0, y: 0, s: 1, pack: 1, calm: 0 }, 'normal'); });
    for (let i = 0; i < 40 && !(await p.evaluate(() => window.__g.BATTLE.on)); i++) await wait(100);
    const r = await p.evaluate(() => ({ loot: window.__g.BATTLE.loot.length, rewarded: window.__g.BATTLE.rewarded }));
    check(r.loot === 0 && r.rewarded === 0, 'last battle\'s loot carried into a new battle: ' + JSON.stringify(r));
  },
  async 'spar-resting-closeup'(p) {
    if (p.viewportSize().width > 600) return;
    await p.evaluate(() => window.__g.startThornPreview()); await wait(1500);
    await p.evaluate(() => { const g = window.__g, R = g.JAKRESTX; g.DLG.active = false; g.THFOES.length = 0; g.lum.x = R.x + 70; g.lum.y = R.y - 10; }); await wait(3800);
    await p.evaluate(() => { window.__g.DLG.active = false; }); await wait(300);
    await p.screenshot({ path: path.join(SHOTS, 'spar-resting-closeup.png') });
  },
  async 'deeproot-sleeping-fox'(p) {
    await startCh1(p);
    await p.evaluate(() => { const g = window.__g; g.C1X.bigVixen = 0; g.enterDun(5, 900, 600, -1);
      for (let i = g.DFOES.length - 1; i >= 0; i--) if (g.DFOES[i].kind !== 'bigvixen') g.DFOES.splice(i, 1); }); await wait(1500);
    const fox = await p.evaluate(() => { const f = window.__g.DFOES.find(f => f.kind === 'bigvixen'); return f && { face: f.face, asleep: f.asleep }; });
    check(fox && fox.asleep, 'sleeping fox missing from Deeproot');
    check(fox.face > 0, 'sleeping fox turned to face Lum instead of facing right');
  },
  async 'room-foes-stay-beaten'(p) {
    // a spider beaten in the oak hollow is still gone after the page reloads and the game continues
    await startCh1(p);
    await p.evaluate(() => { const g = window.__g; g.enterDun(3, 300, 600, 1); }); await wait(1200);
    const id = await p.evaluate(() => { const g = window.__g, f = g.DFOES.find(f => f.room === 3 && f.kind === 'spider'); g.startEncounter(f, 'normal'); return f.id; });
    for (let i = 0; i < 30 && !await p.evaluate(() => window.__g.BATTLE.on && window.__g.BATTLE.field); i++) await wait(200); await wait(600);
    await p.evaluate(() => window.__g.endBattle('win')); await wait(2500);
    check(await p.evaluate(i => (window.__g.C1X.dfDead || []).includes(i), id), 'a beaten room foe should be remembered');
    await p.evaluate(() => { window.__g.DLG.active = false; window.__g.saveGame(); }); await p.reload(); await wait(2500);
    await p.evaluate(() => window.__g.continueGame()); await wait(2500);
    await p.evaluate(() => window.__g.enterDun(3, 300, 600, 1)); await wait(800);
    check(await p.evaluate(i => !window.__g.DFOES.some(f => f.id === i), id), 'a beaten room foe should stay gone after a reload');
  },
  async 'playtest-ui'(p) {
    // the build label on the title screen and in Settings, the feedback window and its report, and the crash window
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop';
    const g_ = f => p.evaluate(f);
    check(await g_(() => /^\d{4}\.\d\d\.\d\d · \w+/.test(window.__g.BUILD_ID)), 'the build label should be filled in by the build');
    await wait(500); await p.screenshot({ path: path.join(SHOTS, `playtest-title-${vp}.png`) });
    check(await g_(() => window.__g.LOAD.done === window.__g.LOAD.n), 'every image should have loaded through the queue');
    await g_(() => window.__g.openSettings()); await wait(400);
    await p.screenshot({ path: path.join(SHOTS, `playtest-settings-${vp}.png`) });
    await g_(() => window.__g.openFeedback()); await wait(500);
    check(await g_(() => getComputedStyle(document.getElementById('fb')).display === 'flex'), 'Feedback should open its window');
    await p.fill('#fb-note', 'The gobo walked through a wall.');
    await p.keyboard.type(' Twice!');
    check(await g_(() => /Twice!/.test(document.getElementById('fb-note').value) && window.__g.SETUI.on), 'typing in the note should not reach the game');
    const rep = await g_(() => window.__g.fbReport(document.getElementById('fb-note').value));
    check(/walked through a wall/.test(rep) && /Lum's Magic Shop: \d{4}/.test(rep) && /Where: /.test(rep) && /Device: /.test(rep), 'the report should carry the note, build, place and device: ' + rep.slice(0, 200));
    await p.screenshot({ path: path.join(SHOTS, `playtest-feedback-${vp}.png`) });
    await p.click('#fb-cancel'); await wait(300);
    check(await g_(() => getComputedStyle(document.getElementById('fb')).display === 'none'), 'Cancel should close the feedback window');
    await g_(() => window.__g.closeSettings());
    // a crash: the frame loop stops, and after a moment the crash window offers a report and a reload
    p.expectErr = /test crash/;
    await g_(() => window.__g.crashTest()); await wait(3200);
    check(await g_(() => getComputedStyle(document.getElementById('fb')).display === 'flex' && /went wrong/.test(document.querySelector('#fb .fb-title').textContent) && window.__g.ERRLOG.some(e => /test crash/.test(e))), 'a crash should show the crash window');
    await p.screenshot({ path: path.join(SHOTS, `playtest-crash-${vp}.png`) });
  },
  async 'vane-cross-glint'(p) {
    // Vane's lost cross shines in the fox's nest (oak hollow room 4) once the vixen is beaten
    const vp = p.viewportSize().width < 600 ? 'phone' : 'desktop';
    await startCh1(p);
    await p.evaluate(() => { const g = window.__g; g.C1X.vixen = 1; g.C1X.charmFound = 0; g.enterDun(4, 760, 640, 1); for (let i = g.DFOES.length - 1; i >= 0; i--) g.DFOES.splice(i, 1); }); await wait(1800);
    await p.evaluate(() => { window.__g.DLG.active = false; }); await wait(400);
    await p.screenshot({ path: path.join(SHOTS, `vane-cross-glint-${vp}.png`) });
  },
};

const browser = await chromium.launch();
let failed = 0;
for (const [name, run] of Object.entries(CASES)) {
  if (only && !only.split(',').includes(name)) continue;
  for (const [vp, size] of Object.entries(VIEWPORTS)) {
    const page = await browser.newPage({ viewport: size });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    try {
      await page.goto(URL_);
      await page.waitForFunction(() => window.__g, null, { timeout: 15000 }); await wait(1200);
      await run(page);
      const errs = errors.filter(m => !(page.expectErr && page.expectErr.test(m)));   /* a case can expect an error it causes on purpose */
      check(!errs.length, 'page errors: ' + errs.slice(0, 3).join(' | '));
      console.log(`  ok    ${name} (${vp})`);
    } catch (e) {
      failed++; console.log(`  FAIL  ${name} (${vp}): ${e.message}`);
    }
    await page.screenshot({ path: path.join(SHOTS, `${name}-${vp}.png`) }).catch(() => {});
    await page.close();
  }
}
await browser.close(); server.close();
console.log(failed ? `\n${failed} failed — see tests/screenshots/` : '\nall passed — screenshots in tests/screenshots/');
process.exit(failed ? 1 : 0);
