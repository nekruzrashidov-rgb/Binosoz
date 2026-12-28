// window.RichCity.start(env) — called by rich-tour-boot.js when the tour's scene is ready (RT.env). Loads the models, builds the
// street, the yard and the shops from the API's answers and gives back { frame(dt), walk, state(), dispose() }.
import { AdditiveBlending, Box3, Color, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, SphereGeometry, TextureLoader, Vector3 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './meshopt-decoder.js';
import { BLOCKS, FIELD, PLAY, PLAZA, ROAD, RAMP_W, STOP, rampSpot, busy, toWorld, toLocal } from './layout.js';
const SITE = (window.RT && window.RT.site) || null;
import { Kit, canvasTexture, plane } from './kit.js';
import { Lights, Traffic } from './traffic.js';
import { football, playground, street, glowTexture, bench } from './yard.js';
import { Nav } from './nav.js';
import { Person, Walkers, Football, Play } from './people.js';
import { Walk } from './walk.js';
import { makeFlat } from './flat.js';
import { garage } from './garage.js';
import { Rooms } from './rooms.js';

const DIR = '/img/rich/models/';
const PHONE_CARS = ['sonata', 'hiace', 'bus', 'tucson', 'octavia', 'vestasw'];
async function start(env) {
  const { scene, camera, mobile, reduced, t } = env, root = new Group(); root.name = 'city'; scene.add(root);
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  // textures through <img> (CSP img-src blob:), not fetch(blob:) — connect-src does not allow it and stays as it is
  loader.register((p) => { p.textureLoader = new TextureLoader(p.options.manager); return { name: 'img-textures' }; }); let dead = false; const bytes = { n: 0 };
  const load = async (f) => { const r = await fetch(DIR + f); if (!r.ok) throw new Error(f + ' ' + r.status); const b = await r.arrayBuffer(); bytes.n += b.byteLength; return loader.parseAsync(b, DIR); };
  const tours = BLOCKS.map((b, i) => env.tour(i)), am = env.amenities(), has = { field: am.includes('football_field') && !!FIELD, play: am.includes('playground') && !!PLAY };
  const ramps = tours.map((r, i) => (r && r.parkingUnderground === true && r.parkingEntranceSide ? Object.assign({ i, side: r.parkingEntranceSide }, rampSpot(i, r.parkingEntranceSide)) : null)).filter((r) => r && r.len).filter((r, k) => !SITE || k === 0); // the site plan has one ramp
  const shopBlocks = BLOCKS.filter((b, i) => tours[i] && tours[i].groundFloorCommercial === true);
  // places taken by the yard and the ramps are freed from lawns, trees and lamps
  const free = ramps.map((r) => { const l = r.len + 3; return { x: r.x + (r.dx * l) / 2 - r.dx, z: r.z + (r.dz * l) / 2 - r.dz, hx: r.dx ? l / 2 : RAMP_W / 2 + 1, hz: r.dz ? l / 2 : RAMP_W / 2 + 1 }; });
  if (has.field) free.push({ ...FIELD, hx: FIELD.hx + 1.4, hz: FIELD.hz + 1.2 }); if (has.play) free.push({ ...PLAY, hx: PLAY.hx + 1, hz: PLAY.hz + 1 }); free.push({ x: STOP.x, z: STOP.z, hx: 4, hz: 2.2 });
  env.clear(free);
  const st = street(ramps, t); root.add(st.group); if (has.field) root.add(football()); if (has.play) root.add(playground());
  const rooms = new Rooms({ scene, t, lobby: env.lobby || (() => null), shops: BLOCKS.map((b, i) => i).filter((i) => shopBlocks.includes(BLOCKS[i])) }); root.add(rooms.group);
  const lights = new Lights(), lamps = [];
  const bulb = new SphereGeometry(0.1, 10, 8); for (const l of st.lamps) { // car heads: red, yellow, green; pedestrian: red, green
    const mk = (x, y, z, c) => { const m = new Mesh(bulb, new MeshBasicMaterial()); m.position.set(x, y, z); m.userData.c = new Color(c); root.add(m); lamps.push(m); return m; };
    const X = l.x + (l.car > 0 ? 0.13 : -0.13); ['#ff2a1c', '#ffb21a', '#27e06a'].forEach((c, i) => (mk(X, 3.38 - i * 0.28, l.z, c).userData.car = ['red', 'yellow', 'green'][i])); mk(l.x, 2.36, l.z + l.walk * 0.1, '#ff2a1c').userData.walk = false; mk(l.x, 2.13, l.z + l.walk * 0.1, '#27e06a').userData.walk = true;
  }
  // ---------- cars ----------
  const paints = { sonata: ['#e9eaec', '#17191c', '#8c9298', '#233a5e', '#7c1f22', '#b9b4a6'], hiace: ['#f1f1ee', '#e9edf0', '#dfe3e0'], bus: ['#2f7d5b', '#2b6aa3'],
    elantra: ['#e9eaec', '#8c9298', '#233a5e', '#17191c'], tucson: ['#f1f1ee', '#5a6066', '#1f3d63', '#7c1f22'], octavia: ['#e9eaec', '#2c3a33', '#8c9298', '#17191c'],
    vesta: ['#f1f1ee', '#8c9298', '#7c1f22'], vestasw: ['#b9b4a6', '#e9eaec', '#4d5b50', '#233a5e'], volvo: ['#dfe3e0', '#6d7f8c', '#c9b98e'] }, cars = [], glow = glowTexture(), carRoot = new Group(); root.add(carRoot);
  const traffic = new Traffic({ ramps, lights });
  const low = mobile ? '-low' : ''; const models = {};
  const blob = canvasTexture(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 4, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(0.6, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const flat = new PlaneGeometry(1, 1); flat.rotateX(-Math.PI / 2); const shadeMat = new MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false }), beamMat = new MeshBasicMaterial({ map: glow, transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0 });
  const taxiSign = canvasTexture(128, 48, (c, w, h) => { c.fillStyle = '#ffd23c'; c.fillRect(0, 0, w, h); c.fillStyle = '#141414'; c.font = '800 34px Onest, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t('city.taxi'), w / 2, h / 2 + 2); });
  const bodyMat = {}, transitSign = canvasTexture(512, 80, (c, w, h) => { c.fillStyle = '#16211f'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd98a'; c.font = '800 52px Onest, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t('city.minibus'), w / 2, h / 2 + 3, w - 30); });
  function makeCar(name, color, taxi, parent) {
    const o = models[name].scene.clone(true), wheels = [], box = new Box3().setFromObject(o), size = box.getSize(new Vector3()), outer = new Group(); let rear = null, front = null;
    o.traverse((m) => {
      if (/^wheel_/.test(m.name)) { m.rotation.order = 'YXZ'; wheels.push({ node: m, front: m.name[6] === 'f' }); } if (!m.isMesh) return; m.castShadow = false;
      const k = m.material.name; if (k === 'paint') m.material = bodyMat[name + color] ||= Object.assign(m.material.clone(), { color: new Color(color), roughness: 0.3, metalness: 0.15 });
      else if (k === 'rear') m.material = rear ||= m.material.clone(); else if (k === 'front') m.material = front ||= m.material.clone();
    });
    outer.add(o); const sh = new Mesh(flat, shadeMat); sh.scale.set(size.x * 1.35, 1, size.z * 1.14); sh.position.y = 0.025; sh.renderOrder = 1; outer.add(sh);
    const beam = new Mesh(flat, beamMat); beam.scale.set(4.4, 1, 10); beam.position.set(0, 0.05, size.z / 2 + 4.4); beam.renderOrder = 2; outer.add(beam);
    const spot = (z, c) => [-1, 1].map((s) => { const m = new Mesh(new PlaneGeometry(0.55, 0.4), new MeshBasicMaterial({ map: glow, color: c, transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0 })); m.position.set(s * size.x * 0.36, size.y * 0.42, z); if (z < 0) m.rotation.y = Math.PI; outer.add(m); return m; });
    const head = spot(size.z / 2 + 0.03, '#fff3d8'), tail = spot(-size.z / 2 - 0.03, '#ff2a1a');
    if (taxi) { const k = new Kit(), s = new Group(); k.box(0x1a1a1a, 0, 0, 0, 0.62, 0.05, 0.24); s.add(k.build(false)); for (const d of [0, Math.PI]) { const p = plane(0.56, 0.2, taxiSign, { basic: true }); p.rotation.y = d; p.position.set(0, 0.13, d ? -0.08 : 0.08); s.add(p); } s.position.set(0, size.y + 0.02, -0.15); outer.add(s); }
    if (name === 'hiace') { const p = plane(0.95, 0.15, transitSign, { basic: true }); p.position.set(0, size.y * 0.885, size.z * 0.318); p.rotation.x = -0.55; outer.add(p); }
    (parent || carRoot).add(outer); return { outer, wheels, length: size.z, half: size.x / 2, mats: { rear, front }, head, tail };
  }
  const carsReady = Promise.all((mobile ? PHONE_CARS : Object.keys(paints)).map(async (n) => { models[n] = await load('car-' + n + low + '.glb'); })).then(() => {
    if (dead) return; // buses and minibuses keep to the plaza's side, where the stop is; the order is inner lane, outer lane, inner…
    // a letter — the model, a digit — its colour; t — the taxi. A phone never shows more than 6 cars, each of its own model.
    const KIND = { s: 'sonata', t: 'sonata', h: 'hiace', b: 'bus', e: 'elantra', u: 'tucson', o: 'octavia', v: 'vesta', w: 'vestasw', x: 'volvo' };
    const plan = mobile ? ['b0', 'u0', 'h0', 't0', 'w0', 'o0'] : ['b0', 'u0', 'v0', 't0', 'h0', 'e0', 'o0', 's0', 'x0', 'w1', 'u2', 'v1'];
    plan.forEach((c, i) => { const taxi = c[0] === 't', n = KIND[c[0]], m = makeCar(n, taxi ? '#f4b81c' : paints[n][+c[1]], taxi), loop = i % 2 ? 1 : -1, transit = n === 'hiace' || n === 'bus'; traffic.add(m.outer, m.wheels, m.length, loop, (traffic.loops[loop].length / Math.ceil(plan.length / 2)) * (i >> 1) + Math.random() * 12 + 30, null); Object.assign(traffic.cars[traffic.cars.length - 1], m, { transit, half: n === 'bus' ? 1.3 : 1 }); });
    if (reduced) traffic.cars.forEach((c) => { c.v = 0; traffic.place(c, 0.016); }); env.hideCars();
  });
  // ---------- people ----------
  const solid = env.trees.filter(([x, z]) => !free.some((r) => Math.abs(x - r.x) < r.hx && Math.abs(z - r.z) < r.hz)).map(([x, z]) => ({ x, z, r: 0.28 }));
  for (const l of st.lamps) solid.push({ x: l.x, z: l.z, r: 0.12 });
  // ChatGPT's plaza: its pergolas, benches and lawns; the database's yard: the lawns of the site plan (the lamps and trees are in env.trees)
  if (!SITE) { for (const s of [-1, 1]) for (let v = 0; v < 3; v++) solid.push({ x: s * (19 + v * 6), z: 26.05, r: 1.6 }); for (const s of [-1, 1]) for (const z of [16.3, 24.3, 32.3]) solid.push({ x: s * 12.2, z, r: 0.5 }, { x: s * 13.8, z, r: 0.5 }); }
  const lawns = SITE ? SITE.lawns.map((q) => { const b = SITE.bbox(q.ring); return { x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2, hx: (b.x1 - b.x0) / 2, hz: (b.z1 - b.z0) / 2 }; }) : []; if (!SITE) for (const k of [-1, 1]) lawns.push({ x: k * 60, z: 2, hx: 4.5, hz: 34.5 }, { x: k * 20, z: -9, hx: 4.5, hz: 22 }, { x: k * 41, z: -29, hx: 14.5, hz: 4.5 }, { x: k * 26, z: 20, hx: 9, hz: 4 }, { x: k * 26, z: 32, hx: 9, hz: 4 }, { x: k * 49, z: 20, hx: 5.5, hz: 4 }, { x: k * 49, z: 32, hx: 5.5, hz: 4 }, { x: k * 6, z: 1, hx: 4, hz: 5 });
  const nav = new Nav({ lawns, field: has.field, play: has.play, ramps, solid });
  const boxes = [{ x: STOP.x, z: STOP.z - 0.55, hx: 2.1, hz: 0.1 }]; if (has.field) { boxes.push({ x: FIELD.x, z: FIELD.z - FIELD.hz - 0.2, hx: FIELD.hx, hz: 0.08 }); for (const s of [-1, 1]) boxes.push({ x: FIELD.x + s * FIELD.hx * 0.6, z: FIELD.z + FIELD.hz + 0.2, hx: FIELD.hx * 0.4, hz: 0.08 }, { x: FIELD.x + s * FIELD.hx, z: FIELD.z, hx: 0.08, hz: FIELD.hz }); }
  if (has.play) boxes.push({ x: PLAY.x - 6.5, z: PLAY.z - 2.5, hx: 0.95, hz: 0.95 }); for (const r of ramps) for (const s of [-1, 1]) boxes.push({ x: r.x + (r.dx * r.len) / 2 + Math.abs(r.dz) * s * (RAMP_W / 2 + 0.15), z: r.z + (r.dz * r.len) / 2 + Math.abs(r.dx) * s * (RAMP_W / 2 + 0.15), hx: r.dx ? r.len / 2 : 0.2, hz: r.dz ? r.len / 2 : 0.2 });
  const persons = [], groups = {}; let walkers = null, game = null, play = null;
  const peopleReady = (async () => {
    const meta = await (await fetch(DIR + 'people.json')).json(); if (dead) return; const list = mobile ? meta.filter((p) => p.phone) : meta, M = {};
    await Promise.all(list.map(async (p) => { M[p.id] = await load(p.id + low + '.glb'); })); if (dead) return;
    const adults = list.filter((p) => !p.child), kids = list.filter((p) => p.child); let ia = 0, ik = 0;
    // the same person met twice wears another colour: only the cloth's corner of the atlas is tinted, in the shader
    const TINT = [[1, 1, 1], [0.95, 0.62, 0.5], [0.55, 0.72, 0.95], [0.62, 0.85, 0.6], [0.9, 0.82, 0.55], [0.6, 0.55, 0.62]], seen = {};
    const tint = (c) => (m) => { const n = m.clone(); n.onBeforeCompile = (s) => { s.uniforms.cloth = { value: new Color().setRGB(...c) }; s.fragmentShader = 'uniform vec3 cloth;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n if(vMapUv.x<.5&&vMapUv.y>.5)diffuseColor.rgb*=cloth;'); }; n.customProgramCacheKey = () => 'cloth'; return n; };
    const make = (p) => { const k = (seen[p.id] = (seen[p.id] ?? -1) + 1), q = new Person(M[p.id], Object.assign({}, p, { tint: tint(TINT[k % TINT.length]) })); root.add(q.obj); persons.push(q); const s = new Mesh(flat, shadeMat); s.scale.set(0.62 * p.height / 1.7, 1, 0.62 * p.height / 1.7); s.position.y = 0.03; s.renderOrder = 1; q.obj.add(s); q.still = reduced; return q; };
    const adult = () => make(adults[ia++ % adults.length]), kid = () => make(kids[ik++ % kids.length]);
    walkers = new Walkers({ rooms, nav, lights, shops: shopBlocks.length > 0, visitor: () => (walk.on ? walk : null), busy: (s) => traffic.onZebra(s), bus: () => { const c = traffic.atStop(); if (!c) return null; const p = c.obj.position; return { x: p.x - (c.length > 8 ? 0.35 : 0.4), z: p.z - c.half - 0.15, left: c.stand }; } });
    const N = mobile ? { walk: 6, ball: 4, play: 2, sit: 1, pram: 1 } : { walk: 17, ball: 8, play: 5, sit: 4, pram: 2 };
    for (let i = 0; i < N.walk; i++) { const p = walkers.add(adult()); if (i < (mobile ? 1 : 3)) { p.at = p.to = walkers.places.find((q) => q.kind === 'stop'); p.x = p.at.x - 1.1 + i * 0.9; p.z = p.at.z + (i % 2) * 0.5; p.yaw = 0; p.waits = 60 + i * 20; } } for (let i = 0; i < N.pram; i++) { const p = walkers.add(adult(), { push: true }); p.obj.add(stroller()); }
    const E = PLAZA.z - 2.1, seats = has.play && !SITE ? [[PLAY.x - 8.5, PLAY.z + 7.1, Math.PI], [PLAY.x + 1.5, PLAY.z + 7.1, Math.PI], [-18, E, Math.PI], [STOP.x, STOP.z, 0]] : [[-18, E, Math.PI], [STOP.x, STOP.z, 0], [18, E, Math.PI], [-52, E, Math.PI]];
    for (let i = 0; i < N.sit; i++) { const p = adult(), [x, z, r] = seats[i]; p.sit = true; p.x = x + 0.35; p.z = z + Math.cos(r) * 0.02; p.y = i < 2 && has.play ? 0.1 : 0.06; p.yaw = r; p.play(i % 2 ? 'Sitting_Talking_Loop' : 'Sitting_Idle_Loop'); p.obj.children[p.obj.children.length - 1].visible = false; }
    if (has.field) { const b = new Mesh(new SphereGeometry(0.11, 18, 12), new MeshStandardMaterial({ map: canvasTexture(128, 64, (c) => { c.fillStyle = '#fafafa'; c.fillRect(0, 0, 128, 64); c.fillStyle = '#1b1b1b'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc((i * 37) % 128, (i * 23) % 64, 6, 0, 7); c.fill(); } }), roughness: 0.6 })); root.add(b); groups.ball = b; const pl = []; for (let i = 0; i < N.ball; i++) pl.push(kid()); game = new Football(pl, b); }
    if (has.play) { const sw = [-1.1, 1.1].map((x) => { const g = new Group(), k = new Kit(); g.position.set(5.5 + x, 2.5, -4.2); for (const s of [-0.24, 0.24]) k.cyl(0x59605f, s, -0.98, 0, 0.025, 1.95, 0.025); k.box(0x2f3a3a, 0, -1.95, 0, 0.56, 0.05, 0.26); g.add(k.build(false)); const h = new Group(); h.position.set(PLAY.x, 0, PLAY.z); h.add(g); root.add(h); return g; }); const pk = []; for (let i = 0; i < N.play; i++) pk.push(kid()); play = new Play(pk, sw); play.still = reduced; }
    traffic.people = null; env.hidePeople(); if (reduced) tick(0.4, true);
  })().catch((e) => { groups.error = String(e); });
  function stroller() { const k = new Kit(), g = new Group(); k.box(0x2b4c5a, 0, 0.66, 0.72, 0.42, 0.26, 0.72).box(0x24404c, 0, 0.93, 0.98, 0.42, 0.36, 0.26, 0, 0.5).cyl(0x9aa5a5, 0, 0.98, 0.28, 0.03, 0.5, 0.03, 0, 0, Math.PI / 2); for (const s of [-0.2, 0.2]) { k.box(0x9aa5a5, s, 0.66, 0.5, 0.03, 0.03, 0.8, 0, 0.7).box(0x9aa5a5, s, 0.36, 0.72, 0.03, 0.03, 0.75, 0, -0.5); for (const z of [0.42, 1.02]) k.cyl(0x1c1f20, s * 1.1, 0.12, z, 0.24, 0.05, 0.24, 0, 0, Math.PI / 2); } g.add(k.build(false)); return g; }
  // ---------- the walk ----------
  const ui = env.ui; const walk = new Walk({ rooms, camera, canvas: env.canvas, circles: solid, boxes, cars: () => traffic.cars, pad: ui.pad, still: reduced, onchange: (on) => { env.walking(on); ui.change(on); }, ondoor: (b) => ui.door(b), enter: (b) => { const e = walk.exit; walk.stop(); if (e) env.enterFrom(e.block, e.kind, e.ent); } });
  boxes.push(...rooms.boxes);
  // ---------- every frame ----------
  let time = 0; const bodies = []; const zebra = (s) => (walkers ? walkers.onZebra(s) : false) || (walk.on && Math.abs(walk.x) < 3 && Math.abs(walk.z * s - ROAD.z) < 7), winMats = []; root.traverse((o) => { if (o.userData.window) winMats.push(o.material); });
  function tick(dt, force) {
    const n = env.night(); for (const m of lamps) { const u = m.userData, on = u.car ? u.car === lights.cars : u.walk === lights.walk; m.material.color.copy(u.c).multiplyScalar(on ? 1 : 0.13); }
    beamMat.opacity = 0.75 * n; for (const c of traffic.cars) { c.head.forEach((m) => { m.material.opacity = Math.max(0, n * 1.2 - 0.1); }); c.tail.forEach((m) => { m.material.opacity = Math.max(n * 0.5, c.brake ? 0.95 : 0); }); if (c.mats.rear) c.mats.rear.emissive.setRGB(n * 0.35 + c.brake * 0.9, 0.01, 0.01); if (c.mats.front) c.mats.front.emissive.setScalar(0.1 + n * 1.4); }
    for (const m of winMats) m.color.setScalar(0.92 - 0.12 * n);
    bodies.length = 0; if (walk.on) bodies.push({ x: walk.x, z: walk.z, near: 1.6 }); if (walkers) for (const p of walkers.list) if (!p.hidden && p.phase) bodies.push({ x: p.x, z: p.z, near: 2.1 }); rooms.update(dt, bodies, walk.on ? walk : null, camera.position); // the doors work with reduced motion too
    if (reduced && !force) return; time += dt; lights.update(dt); if (!reduced) traffic.update(dt, zebra);
    if (walkers) walkers.update(dt); if (game) game.update(dt); if (play) play.update(dt, time); for (const p of persons) if (p.obj.visible) p.draw(dt, camera.position);
  }
  // A slow machine (software rendering, an old phone): frames longer than 60 ms for a while — part of the walkers and cars leave.
  let last = 0, slow = 0, seen = 0, level = 0; const full = { cars: 0, people: 0 };
  function lighten() {
    level++; const keep = level === 1 ? 0.55 : 0.25, drop = (o) => { root.remove(o); carRoot.remove(o); };
    if (walkers) for (const p of walkers.list.splice(Math.max(4, Math.round(walkers.list.length * keep)))) { drop(p.obj); persons.splice(persons.indexOf(p), 1); p.mixer.stopAllAction(); }
    const c = traffic.cars; for (let i = c.length - 1; i >= 0 && c.length > Math.max(4, Math.round(full.cars * keep)); i--) if (!c[i].plan && c[i].wish == null && !c[i].stand) { drop(c[i].obj); c.splice(i, 1); }
  }
  function pace() {
    const n = performance.now(), d = n - last; last = n; if (reduced || env.quality === 'high' || level > 1 || !persons.length || d > 2000 || document.hidden) return; full.cars = Math.max(full.cars, traffic.cars.length); full.people = Math.max(full.people, persons.length);
    seen++; if (d > 60) slow++; if (seen >= 40) { if (slow > 28) lighten(); seen = slow = 0; }
  }
  return {
    root, walk, traffic, people: () => walkers, ready: Promise.all([carsReady, peopleReady]),
    frame(dt, real) { if (dead) return; if (real) pace(); dt = Math.min(dt, 0.1); tick(dt); if (walk.on) walk.update(dt); },
    // the parking inside (null — the models are not here: the tour keeps its own simple cars)
    garage: (o) => (models.sonata && models.hiace && !dead ? garage({ makeCar, paints, t, kinds: Object.keys(models).filter((n) => n !== 'bus' && n !== 'hiace') }, Object.assign({ phone: mobile, still: reduced }, o)) : null),
    rooms,
    // the blocks' frames (the door along local +z, x along its facade) and the way to the scene — for the tests
    blocks: BLOCKS.map((b) => ({ x: b.x, z: b.z, rot: b.rot, code: b.code })), road: ROAD, toWorld: (i, x, z) => toWorld(BLOCKS[i], x, z), toLocal: (i, x, z) => toLocal(BLOCKS[i], x, z),
    startWalk(i) { const b = BLOCKS[i] || BLOCKS[1], [x, z] = toWorld(b, 0, 18.6); walk.start(x, z, b.rot); },
    state: () => ({ cars: traffic.cars.length, people: persons.length, placed: { cars: Math.max(full.cars, traffic.cars.length), people: Math.max(full.people, persons.length) }, level, shown: persons.filter((p) => p.obj.visible).length, football: !!root.getObjectByName('football'), playground: !!root.getObjectByName('playground'), shops: shopBlocks.map((b) => b.code), ramps: ramps.map((r) => ({ block: BLOCKS[r.i].code, side: r.side, x: r.x, z: r.z })), goals: game ? game.goals || 0 : 0, visits: traffic.cars.reduce((a, c) => a + c.visits, 0), transit: traffic.cars.filter((c) => c.transit).length, riding: walkers ? walkers.list.filter((p) => p.riding).length : 0, modelBytes: bytes.n, walking: walk.on, at: walk.on ? { x: walk.x, z: walk.z, y: camera.position.y, yaw: walk.yaw } : null, lights: lights.cars, error: groups.error || null }),
    dispose() { dead = true; walk.dispose(); scene.remove(root); root.traverse((o) => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach((x) => { if (x.map) x.map.dispose(); x.dispose(); }); if (o.skeleton) o.skeleton.dispose(); }); },
  };
}
window.RichCity = { start, makeFlat };
