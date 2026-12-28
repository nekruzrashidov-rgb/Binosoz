/* The site of the 3D tour from the database (PROMPT_FORMA_CHATGPT): the blocks stand where the API puts them (sitePosition), each
   with its own outline by floor (footprint, setbacks — the same as the drawings of PR #45 and the catalog's plan), the units of
   a floor are the plan generator's (S.geom.band, the same cut as PlanGeometry.cs on the server), the yard's zones — the site plan.
   rich-tour.js builds its towers, the plaza, the streets and the choice of a floor and an apartment from RT.site; rich-city.js
   (tools/tour-city) — the people, the cars, the doors. No shape in the API — RT.site is null and the tour keeps ChatGPT's
   three towers (the fallback). Coordinates of the scene: metres, x — east, z — south; the site plan's y is the scene's z
   (BuildingTourMath: azimuth 0 — towards −y), the middle of the site boundary is the origin.
   Loaded by rich-tour-boot.js before the bundle (needs S.geom of geometriya-blok-script.js). */
(function () {
  'use strict';
  const S = (window.S = window.S || {});
  const G = () => S.geom;

  // ---------- plane geometry (x, z) ----------
  const signed = (r) => { let s = 0; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; s += a.x * b.z - b.x * a.z; } return s / 2; };
  const inside = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i].z > z !== r[j].z > z && x < ((r[j].x - r[i].x) * (z - r[i].z)) / (r[j].z - r[i].z) + r[i].x) c = !c; return c; };
  const segD = (x, z, a, b) => { const ux = b.x - a.x, uz = b.z - a.z, q = Math.max(0, Math.min(1, ((x - a.x) * ux + (z - a.z) * uz) / (ux * ux + uz * uz || 1))); return Math.hypot(x - a.x - ux * q, z - a.z - uz * q); };
  const ringDist = (r, x, z) => Math.min(...r.map((a, i) => segD(x, z, a, r[(i + 1) % r.length])));
  const bbox = (r) => { const xs = r.map((p) => p.x), zs = r.map((p) => p.z); return { x0: Math.min(...xs), z0: Math.min(...zs), x1: Math.max(...xs), z1: Math.max(...zs) }; };
  const centroid = (r) => { let a = 0, x = 0, z = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length], c = p.x * q.z - q.x * p.z; a += c; x += (p.x + q.x) * c; z += (p.z + q.z) * c; } return Math.abs(a) < 1e-9 ? { x: r[0].x, z: r[0].z } : { x: x / (3 * a), z: z / (3 * a) }; };
  // Positive orientation (signed area > 0 in the (x, z) coordinates): the inside is on the left of a→b, the outward normal is (dz, −dx).
  const ccw = (r) => (signed(r) < 0 ? r.slice().reverse() : r.slice());
  // Neighbouring points closer than 2 cm are one point (the arcs of rounded corners are already plain vertices).
  const clean = (r) => r.filter((p, i) => { const q = r[(i + 1) % r.length]; return Math.hypot(p.x - q.x, p.z - q.z) > 0.02; });

  // Edges of a ring with their outward normals; convex — the corner at the start / end turns outwards.
  function edges(ring) {
    const r = ccw(ring), n = r.length;
    return r.map((a, i) => {
      const b = r[(i + 1) % n], L = Math.hypot(b.x - a.x, b.z - a.z) || 1, ux = (b.x - a.x) / L, uz = (b.z - a.z) / L;
      const p = r[(i - 1 + n) % n], q = r[(i + 2) % n], turn = (o, s, t) => (s.x - o.x) * (t.z - s.z) - (s.z - o.z) * (t.x - s.x);
      return { a, b, L, ux, uz, nx: uz, nz: -ux, mx: (a.x + b.x) / 2, mz: (a.z + b.z) / 2, angle: Math.atan2(uz, -ux) /* the scene's rotation.y that turns local +z to the normal */,
        convexA: turn(p, a, b) > 0, convexB: turn(a, b, q) > 0 };
    });
  }

  // Ear clipping: triangles of a simple polygon (no holes) as index triples. Enough for outlines of up to a few hundred points.
  function triangulate(ring) {
    const r = ccw(ring), idx = r.map((_, i) => i), out = [];
    const area2 = (a, b, c) => (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x);
    const inTri = (p, a, b, c) => area2(a, b, p) >= 0 && area2(b, c, p) >= 0 && area2(c, a, p) >= 0;
    let guard = 0;
    while (idx.length > 3 && guard++ < 5000) {
      let cut = false;
      for (let k = 0; k < idx.length; k++) {
        const i0 = idx[(k - 1 + idx.length) % idx.length], i1 = idx[k], i2 = idx[(k + 1) % idx.length], a = r[i0], b = r[i1], c = r[i2];
        if (area2(a, b, c) <= 1e-9) continue; // a reflex (or flat) corner is not an ear
        if (idx.some((j) => j !== i0 && j !== i1 && j !== i2 && inTri(r[j], a, b, c))) continue;
        out.push([i0, i1, i2]); idx.splice(k, 1); cut = true; break;
      }
      if (!cut) break;
    }
    if (idx.length === 3) out.push(idx.slice());
    return { ring: r, tris: out };
  }

  // A prism of a ring from y0 to y1 as flat triangles (x, y, z): the top (and the bottom) and the sides.
  function prism(ring, y0, y1, o) {
    o = o || {}; const { ring: r, tris } = triangulate(ring), p = [];
    const v = (q, y) => p.push(q.x, y, q.z);
    for (const [a, b, c] of tris) { v(r[a], y1); v(r[c], y1); v(r[b], y1); if (o.bottom) { v(r[a], y0); v(r[b], y0); v(r[c], y0); } }
    if (o.sides !== false) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; v(a, y0); v(b, y1); v(b, y0); v(a, y0); v(a, y1); v(b, y1); } // (the sides face outwards)
    return new Float32Array(p);
  }

  // The ring moved outwards by d metres (d < 0 — inwards), by the same offset as the floor band.
  function grow(ring, d) {
    const g = G(); if (!g || !d) return ring.slice();
    const off = g.offsetInward(ring.map((p) => ({ x: p.x, y: p.z })), -d);
    return clean(off.inner.map((p) => ({ x: p.x, z: p.y })));
  }

  // ---------- the site from the API's data ----------
  // data: RT.data ({ blocks: { A: { shape: { footprint, setbacks, floors, sitePosition }, tour } }, units, sitePlan }).
  function build(data) {
    const g = G(); if (!g || !data || !data.blocks) return null;
    const codes = Object.keys(data.blocks).filter((c) => /^[ABC]$/.test(c)).sort();
    const shaped = codes.filter((c) => { const s = data.blocks[c].shape; return s && s.footprint && s.footprint.length >= 3 && s.sitePosition; });
    // the three blocks of the model, each with its place — otherwise the old towers
    if (codes.length !== 3 || shaped.length !== 3) return null;
    const plan = data.sitePlan && data.sitePlan.boundary && data.sitePlan.boundary.length >= 3 ? data.sitePlan : null;
    const placeRaw = (raw, pos) => g.place(g.expand(raw), pos).map((p) => ({ x: p.x, z: p.y }));
    // the origin: the middle of the site boundary (no site plan — of the blocks)
    const all = plan ? plan.boundary.map((p) => ({ x: +p[0], z: +p[1] })) : shaped.flatMap((c) => placeRaw(data.blocks[c].shape.footprint, data.blocks[c].shape.sitePosition));
    const bb0 = bbox(all), cx = (bb0.x0 + bb0.x1) / 2, cz = (bb0.z0 + bb0.z1) / 2;
    const W = (p) => ({ x: p.x - cx, z: p.z - cz });
    const site = { cx, cz, triangulate, prism, grow, edges, inside, ringDist, bbox, centroid, ccw };
    site.boundary = plan ? clean(plan.boundary.map((p) => W({ x: +p[0], z: +p[1] }))) : null;
    site.zones = plan ? (plan.zones || []).map((z) => ({ kind: z.kind, ring: clean((z.polygon || []).map((p) => W({ x: +p[0], z: +p[1] }))) })).filter((z) => z.ring.length >= 3) : [];
    const zone = (k) => site.zones.find((z) => z.kind === k) || null;
    const rect = (z) => { if (!z) return null; const b = bbox(z.ring); return { x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2, hx: (b.x1 - b.x0) / 2, hz: (b.z1 - b.z0) / 2, ring: z.ring }; };
    site.field = rect(zone('football_field')); site.play = rect(zone('playground')); site.ramp = rect(zone('parking_ramp'));
    site.lawns = site.zones.filter((z) => z.kind === 'lawn'); site.paths = site.zones.filter((z) => z.kind === 'path');
    // the territory of the genplan (PROMPT_GENPLAN_PODYEZD): streets, driveways, sidewalks, entrances, parking, construction
    const of = (k) => site.zones.filter((z) => z.kind === k);
    site.roads = of('road'); site.driveways = of('driveway'); site.sidewalks = of('sidewalk'); site.entrances = of('entrance');
    site.parkings = of('parking_surface'); site.constructions = of('construction');

    site.blocks = codes.map((code, i) => {
      const d = data.blocks[code], s = d.shape, n = Math.max(1, +s.floors || 1);
      const ringAt = (f) => clean(placeRaw(g.footprintOf(s, f), s.sitePosition)).map(W);
      // floors with one outline go together: [from, to, ring]
      const levels = []; let prev = null;
      for (let f = 1; f <= n; f++) { const fp = g.footprintOf(s, f); if (fp !== prev) { levels.push({ from: f, to: f, ring: ringAt(f) }); prev = fp; } else levels[levels.length - 1].to = f; }
      const ground = levels[0].ring, b = bbox(ground), c = centroid(ground);
      return { code, i, n, shape: s, ground, levels, ringAt, x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2, cx: c.x, cz: c.z, box: b, hx: (b.x1 - b.x0) / 2, hz: (b.z1 - b.z0) / 2, tour: d.tour || null };
    });

    // The yard: the middle of the playground, the pitch and the lawns — towards it the main door of each block looks. The API
    // has no entrances yet (PROMPT_GENPLAN_PODYEZD, PR Б): until then the door stands in the middle of the longest facade
    // that looks to the yard (an assumption of the model, written in docs/DECISIONS.md).
    const yardRings = site.zones.filter((z) => /playground|football_field|lawn/.test(z.kind)).map((z) => z.ring);
    const yard = yardRings.length ? yardRings.map(centroid).reduce((a, p, _, l) => ({ x: a.x + p.x / l.length, z: a.z + p.z / l.length }), { x: 0, z: 0 }) : { x: 0, z: 0 };
    site.yard = yard;
    for (const blk of site.blocks) {
      let best = null;
      for (const e of edges(blk.ground)) {
        if (e.L < 8) continue;
        const dx = yard.x - e.mx, dz = yard.z - e.mz, l = Math.hypot(dx, dz) || 1, dot = (e.nx * dx + e.nz * dz) / l;
        const score = dot * 30 + Math.min(e.L, 24);
        if (!best || score > best.score) best = { score, e };
      }
      let e = best ? best.e : edges(blk.ground)[0], at = null; const doors = [];
      // the genplan's entrance at this block (PROMPT_GENPLAN_PODYEZD): the door on the facade it touches, at its middle
      for (const en of site.entrances) {
        const c = centroid(en.ring); let near = null;
        for (const ed of edges(blk.ground)) {
          if (ed.L < (blk.shape.wings ? 6 : 8)) continue; // the core of a wing is 6.4 m wide
          const u = ((c.x - ed.a.x) * (ed.b.x - ed.a.x) + (c.z - ed.a.z) * (ed.b.z - ed.a.z)) / (ed.L * ed.L);
          if (u < 0 || u > 1) continue;
          const px = ed.a.x + (ed.b.x - ed.a.x) * u, pz = ed.a.z + (ed.b.z - ed.a.z) * u, dd = Math.hypot(c.x - px, c.z - pz);
          if (dd < 4 && (!near || dd < near.dd)) near = { e: ed, x: px, z: pz, dd };
        }
        if (near) { doors.push(near); if (!at || near.dd < at.dd - 0.01) at = near; }
      }
      if (at) e = at.e;
      blk.door = { x: at ? at.x : e.mx, z: at ? at.z : e.mz, nx: e.nx, nz: e.nz, angle: e.angle, edge: e, L: e.L, fromGenplan: !!at };
      // every entrance of the block (a winged block has one per wing); the first is the block's main door
      // which entrance's core stands behind each door (1 — the left wing, 2 — the right one)
      const coreAt = blk.shape.wings && g.wingCore ? [0, 1].map((k) => { const q = g.place([g.wingCore(blk.shape.wings, k).entry], blk.shape.sitePosition)[0], v = W({ x: q.x, z: q.y }); return v; }) : null;
      const entranceOf = (q) => (coreAt ? (Math.hypot(coreAt[0].x - q.x, coreAt[0].z - q.z) <= Math.hypot(coreAt[1].x - q.x, coreAt[1].z - q.z) ? 1 : 2) : null);
      blk.door.entrance = entranceOf(blk.door);
      blk.doors = doors.length ? doors.map((q) => ({ x: q.x, z: q.z, nx: q.e.nx, nz: q.e.nz, angle: q.e.angle, edge: q.e, L: q.e.L, fromGenplan: true, entrance: entranceOf(q) })) : [blk.door];
    }

    // The plaza: the site boundary with 3 m around it; the streets 6 m further (the model's plaza was ±69 × ±45 with the streets at
    // ±75 and ±51 — the same distances).
    const span = site.boundary ? bbox(site.boundary) : (() => { const r = bbox(site.blocks.flatMap((q) => q.ground)); return { x0: r.x0 - 22, z0: r.z0 - 22, x1: r.x1 + 22, z1: r.z1 + 22 }; })();
    site.px = Math.max(Math.abs(span.x0), Math.abs(span.x1)) + 3; site.pz = Math.max(Math.abs(span.z0), Math.abs(span.z1)) + 3;
    site.road = { x: site.px + 6, z: site.pz + 6, half: 6, lane: 2.56 };
    // the streets of the genplan (zones «road»): the tour's ring of streets stands on their axes, the plaza reaches their kerb
    // (PROMPT_GENPLAN_PODYEZD: the same data on the drawing, in the tour and on the site). Strips along x give the axes ±z,
    // along z — ±x; their half width is the street's.
    if (site.roads.length) {
      const along = { x: [], z: [], half: [] };
      for (const r of site.roads) {
        const b = bbox(r.ring), w = b.x1 - b.x0, d = b.z1 - b.z0;
        if (w >= d) { along.z.push(Math.abs((b.z0 + b.z1) / 2)); along.half.push(d / 2); } else { along.x.push(Math.abs((b.x0 + b.x1) / 2)); along.half.push(w / 2); }
      }
      const avg = (l) => l.reduce((a, v) => a + v, 0) / l.length;
      if (along.x.length && along.z.length) {
        const half = avg(along.half);
        site.road = { x: avg(along.x), z: avg(along.z), half, lane: 2.56, fromGenplan: true };
        site.px = site.road.x - half; site.pz = site.road.z - half;
      }
    }

    // where a building, the pitch, the playground or the ramp stands — trees, lamps and benches keep away from it
    site.busy = (x, z, pad) => {
      pad = pad == null ? 1.5 : pad;
      for (const q of site.blocks) if (x > q.box.x0 - pad - 3 && x < q.box.x1 + pad + 3 && z > q.box.z0 - pad - 3 && z < q.box.z1 + pad + 3 && (inside(q.ground, x, z) || ringDist(q.ground, x, z) < pad + 2.6)) return true;
      for (const r of [site.field, site.play, site.ramp]) if (r && (inside(r.ring, x, z) || ringDist(r.ring, x, z) < pad)) return true;
      return false;
    };

    // The units of a floor (world polygons by plan slot) from the generator — the same cut as the catalog's plan and the server.
    const cache = {};
    site.units = (i, f) => {
      const blk = site.blocks[i]; if (!blk) return [];
      const key = i + '|' + f; if (cache[key]) return cache[key];
      const list = Object.keys(data.units || {}).filter((k) => k.startsWith(blk.code + '|' + f + '|')).map((k) => data.units[k]).filter((u) => u.slot != null && u.area > 0);
      if (!list.length) return (cache[key] = []);
      const bySlot = list.slice().sort((a, b) => a.slot - b.slot), areas = bySlot.map((u) => u.area);
      let cut; try { cut = g.band(g.footprintOf(blk.shape, f), g.depthOf(blk.shape, f), areas, g.wingsOf(blk.shape, f)); } catch (e) { cut = null; }
      if (!cut) return (cache[key] = []);
      return (cache[key] = bySlot.map((u, k) => {
        const piece = cut.units[k]; if (!piece) return null;
        const ring = clean(g.place(piece.poly, blk.shape.sitePosition).map((p) => W({ x: p.x, z: p.y })));
        const fac = (piece.facade || []).map((s) => g.place([s.a, s.b], blk.shape.sitePosition).map((p) => W({ x: p.x, z: p.y })));
        // the way out of the windows: the facade pieces' outward normals, weighted by length
        let ox = 0, oz = 0; const pcs = [];
        for (const [a, b] of fac) { const l = Math.hypot(b.x - a.x, b.z - a.z); if (l < 0.05) continue; let nx = (b.z - a.z) / l, nz = -(b.x - a.x) / l; const px = (a.x + b.x) / 2, pz = (a.z + b.z) / 2; if (inside(blk.ground, px + nx * 0.3, pz + nz * 0.3) && !inside(blk.ground, px - nx * 0.3, pz - nz * 0.3)) { nx = -nx; nz = -nz; } ox += nx * l; oz += nz * l; pcs.push({ l, nx, nz, px, pz }); }
        const ol = Math.hypot(ox, oz) || 1, c = centroid(ring);
        // a point on the facade itself (a unit round a corner averages to a point inside the block): the middle of the piece that
        // looks most the way of the unit's windows, the longer the better
        const pc = pcs.reduce((m, q) => { const sc = (q.nx * ox + q.nz * oz) / ol * Math.min(q.l, 4); return !m || sc > m.sc ? { sc, q } : m; }, null);
        return { slot: u.slot, number: String(u.number), ring, facade: fac, x: c.x, z: c.z, ox: ox / ol, oz: oz / ol, fx: pc ? pc.q.px : c.x, fz: pc ? pc.q.pz : c.z };
      }).filter(Boolean));
    };
    // Where the camera stands to look at unit U of block i from outside its windows: d metres out and `aside` metres along the
    // facade. When another block (not lower than y) is in the way or beside the camera — a long block sends the camera far — the
    // best free point is taken: a little to the other side or nearer. The unit must be seen past its own block's wings too.
    site.eye = (i, U, d, aside, y) => {
      const sx = U.oz, sz = -U.ox, own = site.blocks[i].ground, tall = site.blocks.filter((q) => q.i !== i && 0.36 + q.n * 3.24 + 5 > y);
      const gapAt = (x, z) => Math.min(...tall.map((q) => (inside(q.ground, x, z) ? 0 : ringDist(q.ground, x, z))), 1e9);
      const at = (l, a) => ({ x: U.fx + U.ox * l + sx * a, z: U.fz + U.oz * l + sz * a, d: l, aside: a });
      // the free room round the camera and along its look; 0 — something stands between it and the unit
      const room = (p) => {
        const dx = p.x - U.fx, dz = p.z - U.fz, l = Math.hypot(dx, dz); let free = gapAt(p.x, p.z);
        for (let k = 3; k < l; k += 2) {
          const x = U.fx + (dx / l) * k, z = U.fz + (dz / l) * k;
          if (inside(own, x, z)) return 0;
          const g = gapAt(x, z); if (g < 1) return 0;
          if (k > l * 0.4) free = Math.min(free, g);
        }
        return free;
      };
      const first = at(d, aside); if (!tall.length || room(first) >= 16) return first;
      let best = null;
      for (const l of [d, d * 0.85, d * 0.7, d * 0.55, d * 0.4]) for (const a of [aside, -aside, -20, 20, -35, 35, -50, 50]) {
        if (Math.abs(a) > l) continue;
        const p = at(l, a), score = Math.min(room(p), 16) * 4 + (l / d) * 40 - Math.abs(a) * 0.5;
        if (room(p) >= 1 && (!best || score > best.score)) best = Object.assign(p, { score });
      }
      return best || at(Math.min(d, 26), 0);
    };
    site.unitAt = (i, f, x, z) => site.units(i, f).find((u) => inside(u.ring, x, z)) || null;
    // The windows of a floor (PROMPT_FORMA_CHATGPT v2, PR Б): the openings of its apartments' own plans (S.plans — the same plan
    // as the catalog, the drawing and the apartment inside), in the scene: [{ a, b, slot }]. null — no plans for this floor (no
    // data or no generator): the tower keeps the model's own glazing.
    const wcache = {};
    site.windows = (i, f) => {
      const blk = site.blocks[i]; if (!blk || !window.S.plans || !window.S.plans.forUnit) return null;
      const key = i + '|' + f; if (key in wcache) return wcache[key];
      const list = Object.keys(data.units || {}).filter((k) => k.startsWith(blk.code + '|' + f + '|')).map((k) => data.units[k]).filter((u) => u.slot != null && u.area > 0 && /^(residential|penthouse)$/i.test(u.kind || ''));
      if (!list.length) return (wcache[key] = null);
      const bySlot = list.slice().sort((a, b) => a.slot - b.slot), areas = bySlot.map((u) => u.area), out = [];
      const geo = { footprint: blk.shape.footprint, setbacks: blk.shape.setbacks, floors: blk.shape.floors, wings: blk.shape.wings };
      try {
        bySlot.forEach((u, k) => {
          const gen = window.S.plans.forUnit(geo, f, areas, k, u.rooms, { terrace: /penthouse/i.test(u.kind || ''), layoutCode: u.layoutCode });
          if (!gen || !gen.frame) return;
          const lay = window.S.plans.layout(u.rooms, u.area, null, gen), { ang, x0, y0 } = gen.frame, c = Math.cos(ang), sn = Math.sin(ang);
          const toBlock = (p) => { const x = p.x + x0, y = p.y + y0; return { x: x * c - y * sn, y: x * sn + y * c }; };
          for (const w of lay.windows) {
            const [a, b] = g.place([toBlock(w.a), toBlock(w.b)], blk.shape.sitePosition).map((p) => W({ x: p.x, z: p.y }));
            out.push({ a, b, slot: u.slot, door: !!w.door });
          }
        });
      } catch (e) { return (wcache[key] = null); }
      return (wcache[key] = out);
    };
    // The floor of a winged block round one entrance (its corridor and core), the same geometry as the drawing (S.geom.wingSection,
    // wingCore): in metres, x — along the facade from the core's middle, z — from the corridor's axis to the main facade; at/turn
    // put it into the scene. doors — the entrance doors of the apartments' own plans. null — no wings or no plans here.
    const ccache = {};
    site.core = (i, f, ent) => {
      const blk = site.blocks[i], w = blk && blk.shape.wings, key = i + '|' + f + '|' + ent; if (!w || !g.wingCore) return null;
      if (key in ccache) return ccache[key];
      const W1 = g.wingsOf(blk.shape, f), P = window.S.plans; if (!W1 || !P || !P.forUnit) return null;
      const wing = ent === 2 ? 1 : 0, k = g.wingCore(w, wing), box = (r) => { const xs = r.map((p) => p.x), ys = r.map((p) => p.y); return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; };
      const hall = box(k.hall), ox = k.center.x, oy = (hall.y0 + hall.y1) / 2, L = (r) => { const b = box(r); return { x0: b.x0 - ox, x1: b.x1 - ox, z0: b.y0 - oy, z1: b.y1 - oy }; }, seg = (s) => s && L([s.a, s.b]);
      const list = Object.keys(data.units || {}).filter((q) => q.startsWith(blk.code + '|' + f + '|')).map((q) => data.units[q]).filter((u) => u.slot != null && u.area > 0 && /^(residential|penthouse)$/i.test(u.kind || '')).sort((a, b) => a.slot - b.slot);
      if (!list.length && f > 2) return (ccache[key] = null); // the floors of shops: the core is there, their units have no plans
      const areas = list.map((u) => u.area), geo = { footprint: blk.shape.footprint, setbacks: blk.shape.setbacks, floors: blk.shape.floors, wings: w }, doors = [];
      try {
        const ax = L(k.hall), end = (wing === 0 ? -1 : 1) * (3.2 + W1.floor.wings[wing].width - 0.4), sec = list.length ? g.wingSection(W1, areas) : null, cor = sec ? (sec.corridors[wing] ? L(sec.corridors[wing]) : null) : { x0: Math.min(end, ax.x0), x1: Math.max(end, ax.x1), z0: ax.z0, z1: ax.z1 };
        list.forEach((u, q) => {
          if (!sec.units[q] || sec.units[q].wing !== wing) return;
          const gen = P.forUnit(geo, f, areas, q, u.rooms, { terrace: /penthouse/i.test(u.kind || ''), layoutCode: u.layoutCode }); if (!gen || !gen.frame) return;
          const lay = P.layout(u.rooms, u.area, null, gen), d = (lay.doors || []).find((e) => e.rooms && e.rooms.includes(-1)); if (!d) return;
          const { ang, x0, y0 } = gen.frame, c = Math.cos(ang), sn = Math.sin(ang), B = (p) => { const x = p.x + x0, y = p.y + y0; return { x: x * c - y * sn - ox, z: x * sn + y * c - oy }; }, a = B(d.a), b = B(d.b);
          doors.push({ number: String(u.number), slot: u.slot, x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, along: Math.abs(a.x - b.x) > Math.abs(a.z - b.z) ? 'x' : 'z' });
        });
        const pos = blk.shape.sitePosition, o = W((([p]) => ({ x: p.x, z: p.y }))(g.place([{ x: ox, y: oy }], pos)));
        return (ccache[key] = { block: blk.code, entrance: wing + 1, floor: f, out: wing === 0 ? -1 : 1, width: w.corridor, corridor: cor, hall: L(k.hall), lifts: k.lifts.map(L), liftHall: L(k.liftHall), pass: L(k.pass), pram: L(k.pram), gallery: L(k.gallery), stair: L(k.stair),
          window: seg(k.window), passDoor: seg(k.passDoor), galleryDoor: seg(k.galleryDoor), stairDoor: seg(k.stairDoor), doors, at: o, turn: (-(pos.rotationDeg || 0) * Math.PI) / 180 });
      } catch (e) { return (ccache[key] = null); }
    };
    // A unit's polygon reaching d metres out of the facade (the tour's highlight must be seen outside the glass): its vertices on
    // the block's outline move out along the outline (the same miter as grow), the inner ones stay — neighbours still meet.
    site.reach = (i, f, ring, d) => {
      const blk = site.blocks[i], R = ccw(blk.ringAt(f)), out = grow(R, d), eds = edges(R);
      // the outline's edge a side of the unit lies on (a unit beside the glass core has one side out, not the corner's miter)
      const on = (a, b) => eds.find((ed) => segD(a.x, a.z, ed.a, ed.b) < 0.05 && segD(b.x, b.z, ed.a, ed.b) < 0.05 && Math.hypot(a.x - b.x, a.z - b.z) > 0.05);
      return ring.map((q, k) => {
        const s = [on(ring[(k + ring.length - 1) % ring.length], q), on(q, ring[(k + 1) % ring.length])].filter(Boolean);
        if (!s.length) return { x: q.x, z: q.z };
        if (s.length === 1 || s[0] === s[1]) return { x: q.x + s[0].nx * d, z: q.z + s[0].nz * d };
        let best = out[0], bd = 1e9; for (const p of out) { const e = Math.hypot(p.x - q.x, p.z - q.z); if (e < bd) { bd = e; best = p; } } return { x: best.x, z: best.z };
      });
    };
    // The ramp into the parking: the «parking_ramp» zone, from the plaza's edge nearest to it inwards across the zone (the top of
    // the ramp at the edge; dx/dz — downhill). The same for rich-tour.js and rich-city.js.
    site.rampSpot = () => {
      const r = site.ramp; if (!r) return null;
      const PX = site.px, PZ = site.pz, [, dx, dz] = [[PZ - (r.z + r.hz), 0, -1], [r.z - r.hz + PZ, 0, 1], [PX - (r.x + r.hx), -1, 0], [r.x - r.hx + PX, 1, 0]].sort((a, b) => a[0] - b[0])[0];
      return dz ? { x: r.x, z: dz < 0 ? Math.min(r.z + r.hz, PZ - 0.4) : Math.max(r.z - r.hz, -PZ + 0.4), dx: 0, dz, len: Math.max(8, 2 * r.hz) }
        : { x: dx < 0 ? Math.min(r.x + r.hx, PX - 0.4) : Math.max(r.x - r.hx, -PX + 0.4), z: r.z, dx, dz: 0, len: Math.max(8, 2 * r.hx) };
    };
    return site;
  }

  // ---------- a tower in the style of ChatGPT's tour, along any outline ----------
  // e: the emitters of rich-tour.js (Nd): O(x, z, angle) — the local frame; D/L(color, x, y, z, sx, sy, sz, rotY) — solid and
  // lit boxes; G(color, x, y, z, w, h) — a glass pane; R(x, y, z, w, h) — a glass rail; P(x, y, z, s) — a planter; T(x, y, z, s) —
  // a tree; c — the palette; rnd — the model's seeded random; ot — floor height, It — the ground floor's level.
  // The facade of each edge is ChatGPT's (rich-tour.js «ue»): glass every 1.5 m with mullions, dark slab edges, white belts every
  // third floor, balconies with glass rails and planters on long edges, white and copper fins, the podium of floors 1–2 with
  // shop glass, a parapet with a rail on the roof. A facet of a rounded corner gets the glass and the slabs only.
  // With the apartments' plans (RT.site.windows) the facade is the plans' own (PROMPT_FORMA_CHATGPT v2, PR Б): every window
  // is a window of a plan — the same place and width, the sill at 0.8 m, the lintel at 2.4 m — and the rest is wall; no
  // balconies (the concept plans have none), the belts, the slab edges and the corner posts of ChatGPT stay.
  // A block with two wings (the approved form «Мавҷ»): the left wing in light travertine, the right one in terracotta, the dark
  // glass of the core between them; the white wave of the floor slabs — S.geom.slabRings, four moulds, one mesh of each mould
  // for all its floors (rich-tour.js: rtWave).
  const SILL = 0.8, LINTEL = 2.4, WALL = 0xd9d2c4, SKIN = { left: 0xe9dfcd, right: 0xc39577 };
  function tower(blk, e) {
    const { O, D, L, Gl, R, P, c, rnd, ot, It } = e, J = c.white, xe = c.dark, Le = c.copper, rt = c.lightWarm, et = c.lightCool;
    const pick = (l) => l[Math.floor(rnd() * l.length)];
    const site = window.RT && window.RT.site, winsOf = (f) => (site && site.windows ? site.windows(blk.i, f) : null);
    // the plan windows of floor f on edge ed: their spans along the edge's local x (from its end b to its start a)
    const onEdge = (ed, wins) => {
      const k = ed.L, ux = (ed.a.x - ed.b.x) / k, uz = (ed.a.z - ed.b.z) / k, off = (p) => Math.abs((p.x - ed.mx) * uz - (p.z - ed.mz) * ux), at = (p) => (p.x - ed.mx) * ux + (p.z - ed.mz) * uz;
      return wins.filter((w) => off(w.a) < 0.35 && off(w.b) < 0.35).map((w) => { const x0 = at(w.a), x1 = at(w.b); return { x0: Math.max(-k / 2, Math.min(x0, x1)), x1: Math.min(k / 2, Math.max(x0, x1)), door: w.door }; }).filter((q) => q.x1 - q.x0 > 0.3);
    };
    for (const lv of blk.levels) {
      const lo = lv.from === 1 ? 3 : lv.from, hi = lv.to, eds = edges(lv.ring);
      // the walls at the ends of a floor's corridor: the outer ends of both wings, or the short sides of a plain section
      const ang = (((blk.shape.sitePosition || {}).rotationDeg || 0) * Math.PI) / 180, along = (q) => q.mx * Math.cos(ang) + q.mz * Math.sin(ang), reach = eds.map(along), short = Math.min(...eds.map((q) => q.L));
      const atEnd = (q) => (blk.shape.wings ? Math.abs(along(q) - Math.min(...reach)) < 0.01 || Math.abs(along(q) - Math.max(...reach)) < 0.01 : !!blk.shape.footprint && Math.abs(q.L - short) < 0.01);
      const geo = G(), W = blk.shape.wings && geo && geo.wingsOf ? geo.wingsOf(blk.shape, Math.max(lo, lv.from)) : null, shell = W ? geo.wingShell(W) : null;
      const parts = shell ? { left: toScene(blk, shell.left), right: toScene(blk, shell.right) } : null;
      const wave = W && W.k != null, skinOf = (q) => (!parts ? null : inside(parts.left, q.mx - q.nx * 0.3, q.mz - q.nz * 0.3) ? 'left' : inside(parts.right, q.mx - q.nx * 0.3, q.mz - q.nz * 0.3) ? 'right' : 'core');
      for (const ed of eds) {
        const k = ed.L; if (k < 0.3) continue;
        const skin = skinOf(ed);
        // the slabs and belts reach over a convex corner and stop short of a concave one, so the corners stay closed
        // (local +x of the frame runs from the edge's end b to its start a)
        const ext = (d) => (ed.convexA ? d : -d) * 0.5 + (ed.convexB ? d : -d) * 0.5, sh = (d) => ((ed.convexA ? d : -d) - (ed.convexB ? d : -d)) / 4;
        O(ed.mx, ed.mz, ed.angle);
        const floors = hi - lo + 1, h0 = It + (lo - 1) * ot, planned = floors > 0 && !!winsOf(lo) && skin !== 'core';
        if (floors > 0) D(xe, 0, h0 + (floors * ot) / 2, -0.23, k, floors * ot, 0.4);
        // the wall of the plans' facade (the windows stand in it)
        if (planned) D(SKIN[skin] || WALL, 0, h0 + (floors * ot) / 2, 0.0, k, floors * ot, 0.08);
        const panes = Math.max(1, Math.floor(k / 1.5)), pw = k / panes;
        const balc = planned ? [] : k >= 14 ? [-1, 1] : k >= 8 ? [0] : [], bw = k >= 20 ? 6.3 : 4.8;
        for (let f = lo; f <= hi; f++) {
          const y = It + (f - 1) * ot;
          if (skin === 'core') { coreGlass(e, ed, f, y, pick); continue; }
          if (!wave) D(7430222, sh(0.4), y + 0.22, 0.04, k + ext(0.4), 0.44, 0.23); if (!wave) D(xe, sh(0.4), y + ot - 0.16, 0.03, k + ext(0.4), 0.32, 0.21);
          const wins = planned ? winsOf(f) : null;
          if (wins) {
            // the corridor's window at the end wall (CorridorHasWindow): the middle of the wall at its end
            const tr = window.RT && RT.data && RT.data.blocks && RT.data.blocks[blk.code] && RT.data.blocks[blk.code].tour;
            if (tr && tr.corridorHasWindow === true && atEnd(ed)) {
              Gl(2504516, 0, y + 1.6, 0.09, 1.12, 1.54); for (const s of [-1, 1]) D(xe, s * 0.6, y + 1.6, 0.1, 0.07, 1.6, 0.1); D(J, 0, y + 0.77, 0.14, 1.32, 0.05, 0.2);
            }
            // the plans' windows: the glass, the frame, the sill
            for (const q of onEdge(ed, wins)) {
              const w = q.x1 - q.x0, x = (q.x0 + q.x1) / 2, lit = rnd() < 0.36, sill = q.door ? 0.12 : SILL, h = LINTEL - sill;
              Gl(pick(lit ? [16760179, 16768670, 15045456, 16768935] : [2178901, 2504516, 3164250, 6454404, 2571861]), x, y + sill + h / 2, 0.09, w - 0.08, h - 0.06);
              for (const s of [-1, 1]) D(xe, x + (s * w) / 2, y + sill + h / 2, 0.1, 0.07, h, 0.1);
              D(xe, x, y + LINTEL, 0.1, w + 0.07, 0.07, 0.1); if (q.door) D(xe, x, y + sill + h / 2, 0.1, 0.05, h, 0.1); else D(J, x, y + SILL - 0.03, 0.14, w + 0.12, 0.05, 0.2);
            }
          } else {
            for (let p = 0; p < panes; p++) {
              const x = -k / 2 + (p + 0.5) * pw, lit = rnd() < 0.36;
              Gl(pick(lit ? [16760179, 16768670, 15045456, 16768935] : [2178901, 2504516, 3164250, 6454404, 2571861]), x, y + 1.68, 0.08, pw - 0.035, 2.79);
              if (p) D(xe, x - pw / 2, y + 1.72, 0.115, 0.087, 2.87, 0.16);
            }
            D(xe, 0, y + 2.57, 0.107, k, 0.048, 0.12);
          }
          for (const s of balc) {
            const w = balc.length === 1 ? Math.min(bw, k - 2.4) : bw, A = w + 1.44, x = s ? s * (k / 2 - A / 2 - 0.3) : 0;
            if (A > k - 0.4) continue;
            D(J, x, y + 0.08, 0.84, A, 0.26, 1.69); D(9593151, x, y - 0.081, 0.84, A, 0.065, 1.63);
            R(x, y + 0.725, 1.631, A, 1.02); D(xe, x, y + 1.25, 1.64, A, 0.05, 0.05);
            for (let q = -2; q <= 2; q++) D(xe, x + (q * A) / 5, y + 0.72, 1.645, 0.036, 1.02, 0.043);
            if (rnd() < 0.55) P(x + (s || 1) * (A / 2 - 0.45), y + 0.22, 1.18, 0.94);
            if (f % 3 === 0 || f === hi) L(rt, x, y - 0.123, 1.698, A - 0.3, 0.088, 0.056);
          }
          if (!wave && (f % 3 === 0 || f === hi)) D(J, sh(0.47), y + 0.065, 0.24, k + ext(0.47) - 0.3, 0.31, 0.47);
        }
        const H = floors * ot, yM = h0 + H / 2;
        if (!planned && k >= 12 && floors > 2) {
          for (const s of [-1, 1]) {
            const x = s * (k / 2 - (k >= 20 ? 6.3 : 4.8));
            D(J, x, yM, 0.77, 0.64, H, 1.62); D(Le, x - s * 0.45, yM, 0.42, 0.18, H, 0.87); L(rt, x + s * 0.326, yM, 1.57, 0.038, H, 0.08);
          }
          for (let q = -2; q <= 2; q++) D(Le, q * 0.35, yM, 0.43, 0.15, H, 0.76);
          if (k >= 16) for (const q of [-2, -1, 1, 2]) D(J, q * 2.13, yM, 0.32, 0.23, H, 0.64);
        }
        if (ed.convexA && floors > 0) D(SKIN[skin] || xe, k / 2 - 0.05, yM, 0, 0.21, H, 0.39);
        // the podium: floors 1–2 under the first outline
        if (lv.from === 1) {
          for (let f = 0; f < 2; f++) {
            const y = It + f * ot, kk = k + ext(3);
            D(xe, sh(1.4), y + 1.55, 0.75, kk, 3.1, 1.65);
            const sp = Math.max(1, Math.floor(kk / 1.5)), sw = kk / sp;
            for (let p = 0; p < sp; p++) { const x = sh(1.4) - kk / 2 + (p + 0.5) * sw; Gl(p % 4 === 0 ? 11893063 : p % 3 ? 16767645 : 16759922, x, y + 1.43, 1.61, sw - 0.01, 2.76); if (p) D(xe, x - sw / 2, y + 1.44, 1.65, 0.082, 2.88, 0.16); }
            D(xe, sh(1.4), y + 2.18, 1.66, kk, 0.067, 0.1); D(shell ? 0x6b4a34 : 5257003, sh(1.4), y + 2.77, 1.78, kk, 0.61, shell ? 0.2 : 0.42);
            // the approved form: a white slab over each floor of the podium on round white columns, 4.2 m apart
            if (shell) {
              const n = Math.max(1, Math.round(kk / 4.2));
              for (let q = 0; q <= n; q++) { const x = sh(1.4) - kk / 2 + (q * kk) / n; if (q === n && ed.convexA) continue; e.C(J, x, y + 1.52, 1.88, 0.46, 3.05); }
            } else if (kk >= 6) for (let q = -1; q <= 1; q++) for (const z of [-1, 1]) D(Le, sh(1.4) + (q * kk) / 3 + (z * kk) / 6, y + 1.52, 1.74, 0.22, 3.05, 0.56);
            D(J, sh(2.2), y + 3.11, 1.24, k + ext(4.4), 0.31, 2); L(rt, sh(2.2), y + 2.922, 2.21, k + ext(4.4), 0.083, 0.072);
          }
        }
        // the parapet of this outline's roof (the setback's terrace or the top)
        const top = It + hi * ot;
        D(J, sh(1.7), top + 0.14, 0.7, k + ext(3.4), 0.44, 2); L(et, sh(1.7), top - 0.105, 1.68, k + ext(3.4), 0.06, 0.052);
        R(sh(1.5), top + 0.88, 1.54, k + ext(3.1), 1.15); D(xe, sh(1.5), top + 1.49, 1.54, k + ext(3.1), 0.059, 0.06);
        if (k >= 6) for (let q = -Math.floor(k / 6); q <= Math.floor(k / 6); q++) if (Math.abs(q * 2.4) < k / 2 - 1) P(q * 2.4, top + 0.4, 0.41, 1.45);
      }
    }
    // the entrance: a canopy over the door and the name (rich-tour.js draws the name)
    for (const d of blk.doors || [blk.door]) {
      const w = Math.min(7.45, d.L - 0.4); O(d.x, d.z, d.angle);
      D(xe, 0, 3.29, 3.02, w, 0.27, 3.37); L(rt, 0, 3.15, 4.71, w - 0.03, 0.055, 0.038);
      for (const s of [-1, 1]) D(Le, s * (w / 2 - 0.155), 1.76, 4.37, 0.18, 2.94, 0.21);
      D(c.step, 0, 0.1, 2.4, Math.min(10, d.L), 0.2, 1.62);
    }
    O(0, 0, 0);
  }

  const toScene = (blk, ring) => { const site = window.RT.site; return G().place(ring, blk.shape.sitePosition).map((p) => ({ x: p.x - site.cx, z: p.y - site.cz })); };
  // The core between the wings: a curtain wall of dark glass, thin mullions, a bronze panel here and there.
  function coreGlass(e, ed, f, y, pick) {
    const { D, Gl, c, rnd, ot } = e, k = ed.L, n = Math.max(1, Math.round(k / 1.25)), w = k / n;
    for (let p = 0; p < n; p++) {
      const x = -k / 2 + (p + 0.5) * w;
      if (rnd() < 0.12) D(0x92785f, x, y + ot / 2, 0.07, w - 0.04, ot - 0.1, 0.07); else Gl(pick(rnd() < 0.12 ? [0x8f7350, 0x7d6a50] : [0x1b2630, 0x222f3b, 0x2a3844, 0x1f2a35]), x, y + ot / 2, 0.08, w - 0.04, ot - 0.1);
      D(c.dark, -k / 2 + p * w, y + ot / 2, 0.11, 0.05, ot, 0.12);
    }
    D(c.dark, 0, y + 0.03, 0.1, k, 0.08, 0.12);
  }

  // The wave of a winged block: [{ prism, rail, floors }] — one slab of each wing and mould (the top at y = 0) and its glass
  // rail along its free edge (where it reaches 0.35 m out of the wall and more), and the floors it lies on.
  const SLAB = 0.24, RAIL = 1.1;
  function waves(blk) {
    const g = G(), w = blk.shape.wings; if (!g || !g.slabRings || !w || !w.slab) return [];
    const by = new Map();
    for (let f = 1; f <= blk.n; f++) { const W = g.wingsOf(blk.shape, f); if (W && W.k != null) { if (!by.has(W.k)) by.set(W.k, { W, floors: [] }); by.get(W.k).floors.push(f); } }
    const out = [];
    for (const { W, floors } of by.values()) g.slabRings(W, 1.1).forEach((r) => {
      const ring = ccw(toScene(blk, r)), base = ccw(blk.ringAt(floors[0])), p = [];
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i], b = ring[(i + 1) % ring.length]; if (inside(base, (a.x + b.x) / 2, (a.z + b.z) / 2) || ringDist(base, (a.x + b.x) / 2, (a.z + b.z) / 2) < 0.35) continue;
        p.push(a.x, 0, a.z, b.x, 0, b.z, b.x, RAIL, b.z, a.x, 0, a.z, b.x, RAIL, b.z, a.x, RAIL, a.z);
      }
      out.push({ prism: prism(ring, -SLAB, 0, { bottom: true }), rail: new Float32Array(p), floors });
    });
    return out;
  }

  // The roof machinery and the garden of the top outline (the machine room along its longest edge, trees in the free part).
  function roof(blk, e) {
    const { O, D, P, T, c, rnd, ot, It } = e, top = blk.levels[blk.levels.length - 1], ring = top.ring, y = It + blk.n * ot;
    const g = G(), pole = g ? g.pole(ring.map((p) => ({ x: p.x, y: p.z }))) : { x: blk.cx, y: blk.cz, d: 6 };
    let a = 0, len = 0; for (const ed of edges(ring)) if (ed.L > len) { len = ed.L; a = ed.angle; }
    O(pole.x, pole.y, a + Math.PI / 2);
    const w = Math.min(13, Math.max(5, pole.d * 1.6)), dd = Math.min(8, Math.max(4, pole.d * 1.1));
    D(3226948, 0, y + 1.94, 0, w, 3.3, dd); D(c.white, 0, y + 3.74, 0, w + 2, 0.41, dd + 2);
    for (let q = -Math.floor(w / 3); q <= Math.floor(w / 3); q++) for (const s of [-1, 1]) D(c.copper, q * 1.45, y + 1.94, s * (dd / 2 + 0.06), 0.12, 3.26, 0.18);
    O(0, 0, 0);
    const b = bbox(ring); let n = 0;
    for (let t = 0; t < 60 && n < 8; t++) {
      const x = b.x0 + rnd() * (b.x1 - b.x0), z = b.z0 + rnd() * (b.z1 - b.z0);
      if (!inside(ring, x, z) || ringDist(ring, x, z) < 2.6 || Math.hypot(x - pole.x, z - pole.y) < Math.max(w, dd) * 0.75 + 2) continue;
      T(x, y + 0.36, z, 3 + rnd() * 1.5); n++;
    }
    for (let t = 0; t < 30; t++) { const x = b.x0 + rnd() * (b.x1 - b.x0), z = b.z0 + rnd() * (b.z1 - b.z0); if (inside(ring, x, z) && ringDist(ring, x, z) < 2 && ringDist(ring, x, z) > 1) P(x, y + 0.4, z, 1.2); }
    // the name on the machine room's face (rich-tour.js puts the sign there)
    const A = a + Math.PI / 2, q = dd / 2 + 0.2;
    return { x: pole.x + Math.sin(A) * q, y: y + 1.99, z: pole.y + Math.cos(A) * q, angle: A };
  }

  S.richSite = { build, tower, roof, waves, toScene, triangulate, prism, grow, edges, inside, ringDist, bbox, centroid };
})();
