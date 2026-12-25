const icons = {
  pin: "M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM9 10a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
  heart: "M12 21 3 12a5.9 5.9 0 0 1 9-7.6A5.9 5.9 0 0 1 21 12Z",
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1m0-14-1 1M6 18l-1 1M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0",
  moon: "M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z",
  set: "M2 17h20M6 21h12M7 14a5 5 0 1 1 10 0M2 13h1M21 13h1M5 6l1 1m12 0 1-1M12 7V2M9 4l3 3 3-3",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  full: "M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5",
  home: "M3 10l9-7 9 7v10h-7v-7h-4v7H3Z",
  cube: "M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10",
  tree: "M12 2l-7 9h3l-5 7h18l-5-7h3ZM12 18v4",
  road: "M8 3 2 21M16 3l6 18M12 3v4m0 4v3m0 4v3",
  top: "M3 4h7v6H3Zm11 0h7v6h-7ZM3 14h7v6H3Zm11 0h7v6h-7Z",
  spin: "M8 16C-1 15 0 7 12 7s13 8 2 9m2-3-3 3 3 3",
  pause: "M8 5v14M16 5v14",
  close: "M5 5l14 14M5 19 19 5",
  mouse: "M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0ZM12 6v4",
};
for (let el of document.querySelectorAll("[data-icon]"))
  el.insertAdjacentHTML("afterbegin", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[el.dataset.icon] + '"/></svg>');
// An error while the scene is being built (no WebGL 2, a shader that does not compile): the card «3D недоступно».
window.addEventListener("error", () => {
  window.RT && !RT.started && RT.fail && RT.fail();
});
(() => {
  /**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   */ var Ii = { LEFT: 0, MIDDLE: 1, RIGHT: 2, ROTATE: 0, DOLLY: 1, PAN: 2 },
    Fi = { ROTATE: 0, PAN: 1, DOLLY_PAN: 2, DOLLY_ROTATE: 3 },
    gu = 0,
    zc = 1,
    _u = 2;
  var kc = 1,
    Bo = 2,
    Yn = 3,
    Ln = 0,
    Zt = 1,
    sn = 2,
    ui = 0,
    oi = 1,
    di = 2,
    Vc = 3,
    Hc = 4,
    xu = 5,
    Ai = 100,
    yu = 101,
    vu = 102,
    Mu = 103,
    Su = 104,
    bu = 200,
    Tu = 201,
    Eu = 202,
    wu = 203,
    no = 204,
    io = 205,
    Au = 206,
    Ru = 207,
    Cu = 208,
    Pu = 209,
    Iu = 210,
    Fu = 211,
    Lu = 212,
    Du = 213,
    Uu = 214,
    zo = 0,
    ko = 1,
    Vo = 2,
    Zi = 3,
    Ho = 4,
    Go = 5,
    Wo = 6,
    Xo = 7,
    qo = 0,
    Nu = 1,
    Ou = 2,
    fi = 0,
    Bu = 1,
    zu = 2,
    ku = 3,
    Vu = 4,
    Hu = 5,
    Gu = 6,
    Wu = 7;
  var Gc = 300,
    rs = 301,
    as = 302,
    Yo = 303,
    Zo = 304,
    ia = 306,
    zs = 1e3,
    wi = 1001,
    so = 1002,
    cn = 1003,
    Xu = 1004;
  var sa = 1005;
  var Dn = 1006,
    Jo = 1007;
  var Li = 1008;
  var Nn = 1009,
    Wc = 1010,
    Xc = 1011,
    sr = 1012,
    Ko = 1013,
    Di = 1014,
    On = 1015,
    rr = 1016,
    $o = 1017,
    jo = 1018,
    ar = 1020,
    qc = 35902,
    Yc = 35899,
    Zc = 1021,
    Jc = 1022,
    En = 1023,
    ks = 1026,
    or = 1027,
    Qo = 1028,
    el = 1029,
    Kc = 1030,
    tl = 1031;
  var nl = 1033,
    ra = 33776,
    aa = 33777,
    oa = 33778,
    la = 33779,
    il = 35840,
    sl = 35841,
    rl = 35842,
    al = 35843,
    ol = 36196,
    ll = 37492,
    cl = 37496,
    hl = 37808,
    ul = 37809,
    dl = 37810,
    fl = 37811,
    pl = 37812,
    ml = 37813,
    gl = 37814,
    _l = 37815,
    xl = 37816,
    yl = 37817,
    vl = 37818,
    Ml = 37819,
    Sl = 37820,
    bl = 37821,
    Tl = 36492,
    El = 36494,
    wl = 36495,
    Al = 36283,
    Rl = 36284,
    Cl = 36285,
    Pl = 36286;
  var Lr = 2300,
    ro = 2301,
    eo = 2302,
    Pc = 2400,
    Ic = 2401,
    Fc = 2402;
  var qu = 3200,
    Yu = 3201;
  var Il = 0,
    Zu = 1,
    pi = "",
    jt = "srgb",
    Ji = "srgb-linear",
    Dr = "linear",
    pt = "srgb";
  var Yi = 7680;
  var Lc = 519,
    Ju = 512,
    Ku = 513,
    $u = 514,
    $c = 515,
    ju = 516,
    Qu = 517,
    ed = 518,
    td = 519,
    ao = 35044;
  var jc = "300 es",
    Fn = 2e3,
    Ur = 2001;
  var Wn = class {
      addEventListener(e, t) {
        this._listeners === void 0 && (this._listeners = {});
        let n = this._listeners;
        n[e] === void 0 && (n[e] = []), n[e].indexOf(t) === -1 && n[e].push(t);
      }
      hasEventListener(e, t) {
        let n = this._listeners;
        return n === void 0 ? !1 : n[e] !== void 0 && n[e].indexOf(t) !== -1;
      }
      removeEventListener(e, t) {
        let n = this._listeners;
        if (n === void 0) return;
        let s = n[e];
        if (s !== void 0) {
          let r = s.indexOf(t);
          r !== -1 && s.splice(r, 1);
        }
      }
      dispatchEvent(e) {
        let t = this._listeners;
        if (t === void 0) return;
        let n = t[e.type];
        if (n !== void 0) {
          e.target = this;
          let s = n.slice(0);
          for (let r = 0, a = s.length; r < a; r++) s[r].call(this, e);
          e.target = null;
        }
      }
    },
    Kt = [
      "00",
      "01",
      "02",
      "03",
      "04",
      "05",
      "06",
      "07",
      "08",
      "09",
      "0a",
      "0b",
      "0c",
      "0d",
      "0e",
      "0f",
      "10",
      "11",
      "12",
      "13",
      "14",
      "15",
      "16",
      "17",
      "18",
      "19",
      "1a",
      "1b",
      "1c",
      "1d",
      "1e",
      "1f",
      "20",
      "21",
      "22",
      "23",
      "24",
      "25",
      "26",
      "27",
      "28",
      "29",
      "2a",
      "2b",
      "2c",
      "2d",
      "2e",
      "2f",
      "30",
      "31",
      "32",
      "33",
      "34",
      "35",
      "36",
      "37",
      "38",
      "39",
      "3a",
      "3b",
      "3c",
      "3d",
      "3e",
      "3f",
      "40",
      "41",
      "42",
      "43",
      "44",
      "45",
      "46",
      "47",
      "48",
      "49",
      "4a",
      "4b",
      "4c",
      "4d",
      "4e",
      "4f",
      "50",
      "51",
      "52",
      "53",
      "54",
      "55",
      "56",
      "57",
      "58",
      "59",
      "5a",
      "5b",
      "5c",
      "5d",
      "5e",
      "5f",
      "60",
      "61",
      "62",
      "63",
      "64",
      "65",
      "66",
      "67",
      "68",
      "69",
      "6a",
      "6b",
      "6c",
      "6d",
      "6e",
      "6f",
      "70",
      "71",
      "72",
      "73",
      "74",
      "75",
      "76",
      "77",
      "78",
      "79",
      "7a",
      "7b",
      "7c",
      "7d",
      "7e",
      "7f",
      "80",
      "81",
      "82",
      "83",
      "84",
      "85",
      "86",
      "87",
      "88",
      "89",
      "8a",
      "8b",
      "8c",
      "8d",
      "8e",
      "8f",
      "90",
      "91",
      "92",
      "93",
      "94",
      "95",
      "96",
      "97",
      "98",
      "99",
      "9a",
      "9b",
      "9c",
      "9d",
      "9e",
      "9f",
      "a0",
      "a1",
      "a2",
      "a3",
      "a4",
      "a5",
      "a6",
      "a7",
      "a8",
      "a9",
      "aa",
      "ab",
      "ac",
      "ad",
      "ae",
      "af",
      "b0",
      "b1",
      "b2",
      "b3",
      "b4",
      "b5",
      "b6",
      "b7",
      "b8",
      "b9",
      "ba",
      "bb",
      "bc",
      "bd",
      "be",
      "bf",
      "c0",
      "c1",
      "c2",
      "c3",
      "c4",
      "c5",
      "c6",
      "c7",
      "c8",
      "c9",
      "ca",
      "cb",
      "cc",
      "cd",
      "ce",
      "cf",
      "d0",
      "d1",
      "d2",
      "d3",
      "d4",
      "d5",
      "d6",
      "d7",
      "d8",
      "d9",
      "da",
      "db",
      "dc",
      "dd",
      "de",
      "df",
      "e0",
      "e1",
      "e2",
      "e3",
      "e4",
      "e5",
      "e6",
      "e7",
      "e8",
      "e9",
      "ea",
      "eb",
      "ec",
      "ed",
      "ee",
      "ef",
      "f0",
      "f1",
      "f2",
      "f3",
      "f4",
      "f5",
      "f6",
      "f7",
      "f8",
      "f9",
      "fa",
      "fb",
      "fc",
      "fd",
      "fe",
      "ff",
    ],
    Uh = 1234567,
    Os = Math.PI / 180,
    Vs = 180 / Math.PI;
  function ri() {
    let i = (Math.random() * 4294967295) | 0,
      e = (Math.random() * 4294967295) | 0,
      t = (Math.random() * 4294967295) | 0,
      n = (Math.random() * 4294967295) | 0;
    return (
      Kt[i & 255] +
      Kt[(i >> 8) & 255] +
      Kt[(i >> 16) & 255] +
      Kt[(i >> 24) & 255] +
      "-" +
      Kt[e & 255] +
      Kt[(e >> 8) & 255] +
      "-" +
      Kt[((e >> 16) & 15) | 64] +
      Kt[(e >> 24) & 255] +
      "-" +
      Kt[(t & 63) | 128] +
      Kt[(t >> 8) & 255] +
      "-" +
      Kt[(t >> 16) & 255] +
      Kt[(t >> 24) & 255] +
      Kt[n & 255] +
      Kt[(n >> 8) & 255] +
      Kt[(n >> 16) & 255] +
      Kt[(n >> 24) & 255]
    ).toLowerCase();
  }
  function nt(i, e, t) {
    return Math.max(e, Math.min(t, i));
  }
  function Qc(i, e) {
    return ((i % e) + e) % e;
  }
  function ff(i, e, t, n, s) {
    return n + ((i - e) * (s - n)) / (t - e);
  }
  function pf(i, e, t) {
    return i !== e ? (t - i) / (e - i) : 0;
  }
  function Pr(i, e, t) {
    return (1 - t) * i + t * e;
  }
  function mf(i, e, t, n) {
    return Pr(i, e, 1 - Math.exp(-t * n));
  }
  function gf(i, e = 1) {
    return e - Math.abs(Qc(i, e * 2) - e);
  }
  function _f(i, e, t) {
    return i <= e ? 0 : i >= t ? 1 : ((i = (i - e) / (t - e)), i * i * (3 - 2 * i));
  }
  function xf(i, e, t) {
    return i <= e ? 0 : i >= t ? 1 : ((i = (i - e) / (t - e)), i * i * i * (i * (i * 6 - 15) + 10));
  }
  function yf(i, e) {
    return i + Math.floor(Math.random() * (e - i + 1));
  }
  function vf(i, e) {
    return i + Math.random() * (e - i);
  }
  function Mf(i) {
    return i * (0.5 - Math.random());
  }
  function Sf(i) {
    i !== void 0 && (Uh = i);
    let e = (Uh += 1831565813);
    return (e = Math.imul(e ^ (e >>> 15), e | 1)), (e ^= e + Math.imul(e ^ (e >>> 7), e | 61)), ((e ^ (e >>> 14)) >>> 0) / 4294967296;
  }
  function bf(i) {
    return i * Os;
  }
  function Tf(i) {
    return i * Vs;
  }
  function Ef(i) {
    return (i & (i - 1)) === 0 && i !== 0;
  }
  function wf(i) {
    return Math.pow(2, Math.ceil(Math.log(i) / Math.LN2));
  }
  function Af(i) {
    return Math.pow(2, Math.floor(Math.log(i) / Math.LN2));
  }
  function Rf(i, e, t, n, s) {
    let r = Math.cos,
      a = Math.sin,
      o = r(t / 2),
      c = a(t / 2),
      l = r((e + n) / 2),
      u = a((e + n) / 2),
      d = r((e - n) / 2),
      f = a((e - n) / 2),
      p = r((n - e) / 2),
      g = a((n - e) / 2);
    switch (s) {
      case "XYX":
        i.set(o * u, c * d, c * f, o * l);
        break;
      case "YZY":
        i.set(c * f, o * u, c * d, o * l);
        break;
      case "ZXZ":
        i.set(c * d, c * f, o * u, o * l);
        break;
      case "XZX":
        i.set(o * u, c * g, c * p, o * l);
        break;
      case "YXY":
        i.set(c * p, o * u, c * g, o * l);
        break;
      case "ZYZ":
        i.set(c * g, c * p, o * u, o * l);
        break;
      default:
        console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: " + s);
    }
  }
  function In(i, e) {
    switch (e.constructor) {
      case Float32Array:
        return i;
      case Uint32Array:
        return i / 4294967295;
      case Uint16Array:
        return i / 65535;
      case Uint8Array:
        return i / 255;
      case Int32Array:
        return Math.max(i / 2147483647, -1);
      case Int16Array:
        return Math.max(i / 32767, -1);
      case Int8Array:
        return Math.max(i / 127, -1);
      default:
        throw new Error("Invalid component type.");
    }
  }
  function dt(i, e) {
    switch (e.constructor) {
      case Float32Array:
        return i;
      case Uint32Array:
        return Math.round(i * 4294967295);
      case Uint16Array:
        return Math.round(i * 65535);
      case Uint8Array:
        return Math.round(i * 255);
      case Int32Array:
        return Math.round(i * 2147483647);
      case Int16Array:
        return Math.round(i * 32767);
      case Int8Array:
        return Math.round(i * 127);
      default:
        throw new Error("Invalid component type.");
    }
  }
  var Ui = {
      DEG2RAD: Os,
      RAD2DEG: Vs,
      generateUUID: ri,
      clamp: nt,
      euclideanModulo: Qc,
      mapLinear: ff,
      inverseLerp: pf,
      lerp: Pr,
      damp: mf,
      pingpong: gf,
      smoothstep: _f,
      smootherstep: xf,
      randInt: yf,
      randFloat: vf,
      randFloatSpread: Mf,
      seededRandom: Sf,
      degToRad: bf,
      radToDeg: Tf,
      isPowerOfTwo: Ef,
      ceilPowerOfTwo: wf,
      floorPowerOfTwo: Af,
      setQuaternionFromProperEuler: Rf,
      normalize: dt,
      denormalize: In,
    },
    Pe = class i {
      constructor(e = 0, t = 0) {
        (i.prototype.isVector2 = !0), (this.x = e), (this.y = t);
      }
      get width() {
        return this.x;
      }
      set width(e) {
        this.x = e;
      }
      get height() {
        return this.y;
      }
      set height(e) {
        this.y = e;
      }
      set(e, t) {
        return (this.x = e), (this.y = t), this;
      }
      setScalar(e) {
        return (this.x = e), (this.y = e), this;
      }
      setX(e) {
        return (this.x = e), this;
      }
      setY(e) {
        return (this.y = e), this;
      }
      setComponent(e, t) {
        switch (e) {
          case 0:
            this.x = t;
            break;
          case 1:
            this.y = t;
            break;
          default:
            throw new Error("index is out of range: " + e);
        }
        return this;
      }
      getComponent(e) {
        switch (e) {
          case 0:
            return this.x;
          case 1:
            return this.y;
          default:
            throw new Error("index is out of range: " + e);
        }
      }
      clone() {
        return new this.constructor(this.x, this.y);
      }
      copy(e) {
        return (this.x = e.x), (this.y = e.y), this;
      }
      add(e) {
        return (this.x += e.x), (this.y += e.y), this;
      }
      addScalar(e) {
        return (this.x += e), (this.y += e), this;
      }
      addVectors(e, t) {
        return (this.x = e.x + t.x), (this.y = e.y + t.y), this;
      }
      addScaledVector(e, t) {
        return (this.x += e.x * t), (this.y += e.y * t), this;
      }
      sub(e) {
        return (this.x -= e.x), (this.y -= e.y), this;
      }
      subScalar(e) {
        return (this.x -= e), (this.y -= e), this;
      }
      subVectors(e, t) {
        return (this.x = e.x - t.x), (this.y = e.y - t.y), this;
      }
      multiply(e) {
        return (this.x *= e.x), (this.y *= e.y), this;
      }
      multiplyScalar(e) {
        return (this.x *= e), (this.y *= e), this;
      }
      divide(e) {
        return (this.x /= e.x), (this.y /= e.y), this;
      }
      divideScalar(e) {
        return this.multiplyScalar(1 / e);
      }
      applyMatrix3(e) {
        let t = this.x,
          n = this.y,
          s = e.elements;
        return (this.x = s[0] * t + s[3] * n + s[6]), (this.y = s[1] * t + s[4] * n + s[7]), this;
      }
      min(e) {
        return (this.x = Math.min(this.x, e.x)), (this.y = Math.min(this.y, e.y)), this;
      }
      max(e) {
        return (this.x = Math.max(this.x, e.x)), (this.y = Math.max(this.y, e.y)), this;
      }
      clamp(e, t) {
        return (this.x = nt(this.x, e.x, t.x)), (this.y = nt(this.y, e.y, t.y)), this;
      }
      clampScalar(e, t) {
        return (this.x = nt(this.x, e, t)), (this.y = nt(this.y, e, t)), this;
      }
      clampLength(e, t) {
        let n = this.length();
        return this.divideScalar(n || 1).multiplyScalar(nt(n, e, t));
      }
      floor() {
        return (this.x = Math.floor(this.x)), (this.y = Math.floor(this.y)), this;
      }
      ceil() {
        return (this.x = Math.ceil(this.x)), (this.y = Math.ceil(this.y)), this;
      }
      round() {
        return (this.x = Math.round(this.x)), (this.y = Math.round(this.y)), this;
      }
      roundToZero() {
        return (this.x = Math.trunc(this.x)), (this.y = Math.trunc(this.y)), this;
      }
      negate() {
        return (this.x = -this.x), (this.y = -this.y), this;
      }
      dot(e) {
        return this.x * e.x + this.y * e.y;
      }
      cross(e) {
        return this.x * e.y - this.y * e.x;
      }
      lengthSq() {
        return this.x * this.x + this.y * this.y;
      }
      length() {
        return Math.sqrt(this.x * this.x + this.y * this.y);
      }
      manhattanLength() {
        return Math.abs(this.x) + Math.abs(this.y);
      }
      normalize() {
        return this.divideScalar(this.length() || 1);
      }
      angle() {
        return Math.atan2(-this.y, -this.x) + Math.PI;
      }
      angleTo(e) {
        let t = Math.sqrt(this.lengthSq() * e.lengthSq());
        if (t === 0) return Math.PI / 2;
        let n = this.dot(e) / t;
        return Math.acos(nt(n, -1, 1));
      }
      distanceTo(e) {
        return Math.sqrt(this.distanceToSquared(e));
      }
      distanceToSquared(e) {
        let t = this.x - e.x,
          n = this.y - e.y;
        return t * t + n * n;
      }
      manhattanDistanceTo(e) {
        return Math.abs(this.x - e.x) + Math.abs(this.y - e.y);
      }
      setLength(e) {
        return this.normalize().multiplyScalar(e);
      }
      lerp(e, t) {
        return (this.x += (e.x - this.x) * t), (this.y += (e.y - this.y) * t), this;
      }
      lerpVectors(e, t, n) {
        return (this.x = e.x + (t.x - e.x) * n), (this.y = e.y + (t.y - e.y) * n), this;
      }
      equals(e) {
        return e.x === this.x && e.y === this.y;
      }
      fromArray(e, t = 0) {
        return (this.x = e[t]), (this.y = e[t + 1]), this;
      }
      toArray(e = [], t = 0) {
        return (e[t] = this.x), (e[t + 1] = this.y), e;
      }
      fromBufferAttribute(e, t) {
        return (this.x = e.getX(t)), (this.y = e.getY(t)), this;
      }
      rotateAround(e, t) {
        let n = Math.cos(t),
          s = Math.sin(t),
          r = this.x - e.x,
          a = this.y - e.y;
        return (this.x = r * n - a * s + e.x), (this.y = r * s + a * n + e.y), this;
      }
      random() {
        return (this.x = Math.random()), (this.y = Math.random()), this;
      }
      *[Symbol.iterator]() {
        yield this.x, yield this.y;
      }
    },
    hn = class {
      constructor(e = 0, t = 0, n = 0, s = 1) {
        (this.isQuaternion = !0), (this._x = e), (this._y = t), (this._z = n), (this._w = s);
      }
      static slerpFlat(e, t, n, s, r, a, o) {
        let c = n[s + 0],
          l = n[s + 1],
          u = n[s + 2],
          d = n[s + 3],
          f = r[a + 0],
          p = r[a + 1],
          g = r[a + 2],
          x = r[a + 3];
        if (o === 0) {
          (e[t + 0] = c), (e[t + 1] = l), (e[t + 2] = u), (e[t + 3] = d);
          return;
        }
        if (o === 1) {
          (e[t + 0] = f), (e[t + 1] = p), (e[t + 2] = g), (e[t + 3] = x);
          return;
        }
        if (d !== x || c !== f || l !== p || u !== g) {
          let m = 1 - o,
            h = c * f + l * p + u * g + d * x,
            v = h >= 0 ? 1 : -1,
            T = 1 - h * h;
          if (T > Number.EPSILON) {
            let P = Math.sqrt(T),
              C = Math.atan2(P, h * v);
            (m = Math.sin(m * C) / P), (o = Math.sin(o * C) / P);
          }
          let y = o * v;
          if (((c = c * m + f * y), (l = l * m + p * y), (u = u * m + g * y), (d = d * m + x * y), m === 1 - o)) {
            let P = 1 / Math.sqrt(c * c + l * l + u * u + d * d);
            (c *= P), (l *= P), (u *= P), (d *= P);
          }
        }
        (e[t] = c), (e[t + 1] = l), (e[t + 2] = u), (e[t + 3] = d);
      }
      static multiplyQuaternionsFlat(e, t, n, s, r, a) {
        let o = n[s],
          c = n[s + 1],
          l = n[s + 2],
          u = n[s + 3],
          d = r[a],
          f = r[a + 1],
          p = r[a + 2],
          g = r[a + 3];
        return (
          (e[t] = o * g + u * d + c * p - l * f),
          (e[t + 1] = c * g + u * f + l * d - o * p),
          (e[t + 2] = l * g + u * p + o * f - c * d),
          (e[t + 3] = u * g - o * d - c * f - l * p),
          e
        );
      }
      get x() {
        return this._x;
      }
      set x(e) {
        (this._x = e), this._onChangeCallback();
      }
      get y() {
        return this._y;
      }
      set y(e) {
        (this._y = e), this._onChangeCallback();
      }
      get z() {
        return this._z;
      }
      set z(e) {
        (this._z = e), this._onChangeCallback();
      }
      get w() {
        return this._w;
      }
      set w(e) {
        (this._w = e), this._onChangeCallback();
      }
      set(e, t, n, s) {
        return (this._x = e), (this._y = t), (this._z = n), (this._w = s), this._onChangeCallback(), this;
      }
      clone() {
        return new this.constructor(this._x, this._y, this._z, this._w);
      }
      copy(e) {
        return (this._x = e.x), (this._y = e.y), (this._z = e.z), (this._w = e.w), this._onChangeCallback(), this;
      }
      setFromEuler(e, t = !0) {
        let n = e._x,
          s = e._y,
          r = e._z,
          a = e._order,
          o = Math.cos,
          c = Math.sin,
          l = o(n / 2),
          u = o(s / 2),
          d = o(r / 2),
          f = c(n / 2),
          p = c(s / 2),
          g = c(r / 2);
        switch (a) {
          case "XYZ":
            (this._x = f * u * d + l * p * g),
              (this._y = l * p * d - f * u * g),
              (this._z = l * u * g + f * p * d),
              (this._w = l * u * d - f * p * g);
            break;
          case "YXZ":
            (this._x = f * u * d + l * p * g),
              (this._y = l * p * d - f * u * g),
              (this._z = l * u * g - f * p * d),
              (this._w = l * u * d + f * p * g);
            break;
          case "ZXY":
            (this._x = f * u * d - l * p * g),
              (this._y = l * p * d + f * u * g),
              (this._z = l * u * g + f * p * d),
              (this._w = l * u * d - f * p * g);
            break;
          case "ZYX":
            (this._x = f * u * d - l * p * g),
              (this._y = l * p * d + f * u * g),
              (this._z = l * u * g - f * p * d),
              (this._w = l * u * d + f * p * g);
            break;
          case "YZX":
            (this._x = f * u * d + l * p * g),
              (this._y = l * p * d + f * u * g),
              (this._z = l * u * g - f * p * d),
              (this._w = l * u * d - f * p * g);
            break;
          case "XZY":
            (this._x = f * u * d - l * p * g),
              (this._y = l * p * d - f * u * g),
              (this._z = l * u * g + f * p * d),
              (this._w = l * u * d + f * p * g);
            break;
          default:
            console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: " + a);
        }
        return t === !0 && this._onChangeCallback(), this;
      }
      setFromAxisAngle(e, t) {
        let n = t / 2,
          s = Math.sin(n);
        return (this._x = e.x * s), (this._y = e.y * s), (this._z = e.z * s), (this._w = Math.cos(n)), this._onChangeCallback(), this;
      }
      setFromRotationMatrix(e) {
        let t = e.elements,
          n = t[0],
          s = t[4],
          r = t[8],
          a = t[1],
          o = t[5],
          c = t[9],
          l = t[2],
          u = t[6],
          d = t[10],
          f = n + o + d;
        if (f > 0) {
          let p = 0.5 / Math.sqrt(f + 1);
          (this._w = 0.25 / p), (this._x = (u - c) * p), (this._y = (r - l) * p), (this._z = (a - s) * p);
        } else if (n > o && n > d) {
          let p = 2 * Math.sqrt(1 + n - o - d);
          (this._w = (u - c) / p), (this._x = 0.25 * p), (this._y = (s + a) / p), (this._z = (r + l) / p);
        } else if (o > d) {
          let p = 2 * Math.sqrt(1 + o - n - d);
          (this._w = (r - l) / p), (this._x = (s + a) / p), (this._y = 0.25 * p), (this._z = (c + u) / p);
        } else {
          let p = 2 * Math.sqrt(1 + d - n - o);
          (this._w = (a - s) / p), (this._x = (r + l) / p), (this._y = (c + u) / p), (this._z = 0.25 * p);
        }
        return this._onChangeCallback(), this;
      }
      setFromUnitVectors(e, t) {
        let n = e.dot(t) + 1;
        return (
          n < 1e-8
            ? ((n = 0),
              Math.abs(e.x) > Math.abs(e.z)
                ? ((this._x = -e.y), (this._y = e.x), (this._z = 0), (this._w = n))
                : ((this._x = 0), (this._y = -e.z), (this._z = e.y), (this._w = n)))
            : ((this._x = e.y * t.z - e.z * t.y), (this._y = e.z * t.x - e.x * t.z), (this._z = e.x * t.y - e.y * t.x), (this._w = n)),
          this.normalize()
        );
      }
      angleTo(e) {
        return 2 * Math.acos(Math.abs(nt(this.dot(e), -1, 1)));
      }
      rotateTowards(e, t) {
        let n = this.angleTo(e);
        if (n === 0) return this;
        let s = Math.min(1, t / n);
        return this.slerp(e, s), this;
      }
      identity() {
        return this.set(0, 0, 0, 1);
      }
      invert() {
        return this.conjugate();
      }
      conjugate() {
        return (this._x *= -1), (this._y *= -1), (this._z *= -1), this._onChangeCallback(), this;
      }
      dot(e) {
        return this._x * e._x + this._y * e._y + this._z * e._z + this._w * e._w;
      }
      lengthSq() {
        return this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w;
      }
      length() {
        return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w);
      }
      normalize() {
        let e = this.length();
        return (
          e === 0
            ? ((this._x = 0), (this._y = 0), (this._z = 0), (this._w = 1))
            : ((e = 1 / e), (this._x = this._x * e), (this._y = this._y * e), (this._z = this._z * e), (this._w = this._w * e)),
          this._onChangeCallback(),
          this
        );
      }
      multiply(e) {
        return this.multiplyQuaternions(this, e);
      }
      premultiply(e) {
        return this.multiplyQuaternions(e, this);
      }
      multiplyQuaternions(e, t) {
        let n = e._x,
          s = e._y,
          r = e._z,
          a = e._w,
          o = t._x,
          c = t._y,
          l = t._z,
          u = t._w;
        return (
          (this._x = n * u + a * o + s * l - r * c),
          (this._y = s * u + a * c + r * o - n * l),
          (this._z = r * u + a * l + n * c - s * o),
          (this._w = a * u - n * o - s * c - r * l),
          this._onChangeCallback(),
          this
        );
      }
      slerp(e, t) {
        if (t === 0) return this;
        if (t === 1) return this.copy(e);
        let n = this._x,
          s = this._y,
          r = this._z,
          a = this._w,
          o = a * e._w + n * e._x + s * e._y + r * e._z;
        if ((o < 0 ? ((this._w = -e._w), (this._x = -e._x), (this._y = -e._y), (this._z = -e._z), (o = -o)) : this.copy(e), o >= 1))
          return (this._w = a), (this._x = n), (this._y = s), (this._z = r), this;
        let c = 1 - o * o;
        if (c <= Number.EPSILON) {
          let p = 1 - t;
          return (
            (this._w = p * a + t * this._w),
            (this._x = p * n + t * this._x),
            (this._y = p * s + t * this._y),
            (this._z = p * r + t * this._z),
            this.normalize(),
            this
          );
        }
        let l = Math.sqrt(c),
          u = Math.atan2(l, o),
          d = Math.sin((1 - t) * u) / l,
          f = Math.sin(t * u) / l;
        return (
          (this._w = a * d + this._w * f),
          (this._x = n * d + this._x * f),
          (this._y = s * d + this._y * f),
          (this._z = r * d + this._z * f),
          this._onChangeCallback(),
          this
        );
      }
      slerpQuaternions(e, t, n) {
        return this.copy(e).slerp(t, n);
      }
      random() {
        let e = 2 * Math.PI * Math.random(),
          t = 2 * Math.PI * Math.random(),
          n = Math.random(),
          s = Math.sqrt(1 - n),
          r = Math.sqrt(n);
        return this.set(s * Math.sin(e), s * Math.cos(e), r * Math.sin(t), r * Math.cos(t));
      }
      equals(e) {
        return e._x === this._x && e._y === this._y && e._z === this._z && e._w === this._w;
      }
      fromArray(e, t = 0) {
        return (this._x = e[t]), (this._y = e[t + 1]), (this._z = e[t + 2]), (this._w = e[t + 3]), this._onChangeCallback(), this;
      }
      toArray(e = [], t = 0) {
        return (e[t] = this._x), (e[t + 1] = this._y), (e[t + 2] = this._z), (e[t + 3] = this._w), e;
      }
      fromBufferAttribute(e, t) {
        return (this._x = e.getX(t)), (this._y = e.getY(t)), (this._z = e.getZ(t)), (this._w = e.getW(t)), this._onChangeCallback(), this;
      }
      toJSON() {
        return this.toArray();
      }
      _onChange(e) {
        return (this._onChangeCallback = e), this;
      }
      _onChangeCallback() {}
      *[Symbol.iterator]() {
        yield this._x, yield this._y, yield this._z, yield this._w;
      }
    },
    L = class i {
      constructor(e = 0, t = 0, n = 0) {
        (i.prototype.isVector3 = !0), (this.x = e), (this.y = t), (this.z = n);
      }
      set(e, t, n) {
        return n === void 0 && (n = this.z), (this.x = e), (this.y = t), (this.z = n), this;
      }
      setScalar(e) {
        return (this.x = e), (this.y = e), (this.z = e), this;
      }
      setX(e) {
        return (this.x = e), this;
      }
      setY(e) {
        return (this.y = e), this;
      }
      setZ(e) {
        return (this.z = e), this;
      }
      setComponent(e, t) {
        switch (e) {
          case 0:
            this.x = t;
            break;
          case 1:
            this.y = t;
            break;
          case 2:
            this.z = t;
            break;
          default:
            throw new Error("index is out of range: " + e);
        }
        return this;
      }
      getComponent(e) {
        switch (e) {
          case 0:
            return this.x;
          case 1:
            return this.y;
          case 2:
            return this.z;
          default:
            throw new Error("index is out of range: " + e);
        }
      }
      clone() {
        return new this.constructor(this.x, this.y, this.z);
      }
      copy(e) {
        return (this.x = e.x), (this.y = e.y), (this.z = e.z), this;
      }
      add(e) {
        return (this.x += e.x), (this.y += e.y), (this.z += e.z), this;
      }
      addScalar(e) {
        return (this.x += e), (this.y += e), (this.z += e), this;
      }
      addVectors(e, t) {
        return (this.x = e.x + t.x), (this.y = e.y + t.y), (this.z = e.z + t.z), this;
      }
      addScaledVector(e, t) {
        return (this.x += e.x * t), (this.y += e.y * t), (this.z += e.z * t), this;
      }
      sub(e) {
        return (this.x -= e.x), (this.y -= e.y), (this.z -= e.z), this;
      }
      subScalar(e) {
        return (this.x -= e), (this.y -= e), (this.z -= e), this;
      }
      subVectors(e, t) {
        return (this.x = e.x - t.x), (this.y = e.y - t.y), (this.z = e.z - t.z), this;
      }
      multiply(e) {
        return (this.x *= e.x), (this.y *= e.y), (this.z *= e.z), this;
      }
      multiplyScalar(e) {
        return (this.x *= e), (this.y *= e), (this.z *= e), this;
      }
      multiplyVectors(e, t) {
        return (this.x = e.x * t.x), (this.y = e.y * t.y), (this.z = e.z * t.z), this;
      }
      applyEuler(e) {
        return this.applyQuaternion(Nh.setFromEuler(e));
      }
      applyAxisAngle(e, t) {
        return this.applyQuaternion(Nh.setFromAxisAngle(e, t));
      }
      applyMatrix3(e) {
        let t = this.x,
          n = this.y,
          s = this.z,
          r = e.elements;
        return (
          (this.x = r[0] * t + r[3] * n + r[6] * s),
          (this.y = r[1] * t + r[4] * n + r[7] * s),
          (this.z = r[2] * t + r[5] * n + r[8] * s),
          this
        );
      }
      applyNormalMatrix(e) {
        return this.applyMatrix3(e).normalize();
      }
      applyMatrix4(e) {
        let t = this.x,
          n = this.y,
          s = this.z,
          r = e.elements,
          a = 1 / (r[3] * t + r[7] * n + r[11] * s + r[15]);
        return (
          (this.x = (r[0] * t + r[4] * n + r[8] * s + r[12]) * a),
          (this.y = (r[1] * t + r[5] * n + r[9] * s + r[13]) * a),
          (this.z = (r[2] * t + r[6] * n + r[10] * s + r[14]) * a),
          this
        );
      }
      applyQuaternion(e) {
        let t = this.x,
          n = this.y,
          s = this.z,
          r = e.x,
          a = e.y,
          o = e.z,
          c = e.w,
          l = 2 * (a * s - o * n),
          u = 2 * (o * t - r * s),
          d = 2 * (r * n - a * t);
        return (this.x = t + c * l + a * d - o * u), (this.y = n + c * u + o * l - r * d), (this.z = s + c * d + r * u - a * l), this;
      }
      project(e) {
        return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix);
      }
      unproject(e) {
        return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld);
      }
      transformDirection(e) {
        let t = this.x,
          n = this.y,
          s = this.z,
          r = e.elements;
        return (
          (this.x = r[0] * t + r[4] * n + r[8] * s),
          (this.y = r[1] * t + r[5] * n + r[9] * s),
          (this.z = r[2] * t + r[6] * n + r[10] * s),
          this.normalize()
        );
      }
      divide(e) {
        return (this.x /= e.x), (this.y /= e.y), (this.z /= e.z), this;
      }
      divideScalar(e) {
        return this.multiplyScalar(1 / e);
      }
      min(e) {
        return (this.x = Math.min(this.x, e.x)), (this.y = Math.min(this.y, e.y)), (this.z = Math.min(this.z, e.z)), this;
      }
      max(e) {
        return (this.x = Math.max(this.x, e.x)), (this.y = Math.max(this.y, e.y)), (this.z = Math.max(this.z, e.z)), this;
      }
      clamp(e, t) {
        return (this.x = nt(this.x, e.x, t.x)), (this.y = nt(this.y, e.y, t.y)), (this.z = nt(this.z, e.z, t.z)), this;
      }
      clampScalar(e, t) {
        return (this.x = nt(this.x, e, t)), (this.y = nt(this.y, e, t)), (this.z = nt(this.z, e, t)), this;
      }
      clampLength(e, t) {
        let n = this.length();
        return this.divideScalar(n || 1).multiplyScalar(nt(n, e, t));
      }
      floor() {
        return (this.x = Math.floor(this.x)), (this.y = Math.floor(this.y)), (this.z = Math.floor(this.z)), this;
      }
      ceil() {
        return (this.x = Math.ceil(this.x)), (this.y = Math.ceil(this.y)), (this.z = Math.ceil(this.z)), this;
      }
      round() {
        return (this.x = Math.round(this.x)), (this.y = Math.round(this.y)), (this.z = Math.round(this.z)), this;
      }
      roundToZero() {
        return (this.x = Math.trunc(this.x)), (this.y = Math.trunc(this.y)), (this.z = Math.trunc(this.z)), this;
      }
      negate() {
        return (this.x = -this.x), (this.y = -this.y), (this.z = -this.z), this;
      }
      dot(e) {
        return this.x * e.x + this.y * e.y + this.z * e.z;
      }
      lengthSq() {
        return this.x * this.x + this.y * this.y + this.z * this.z;
      }
      length() {
        return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
      }
      manhattanLength() {
        return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z);
      }
      normalize() {
        return this.divideScalar(this.length() || 1);
      }
      setLength(e) {
        return this.normalize().multiplyScalar(e);
      }
      lerp(e, t) {
        return (this.x += (e.x - this.x) * t), (this.y += (e.y - this.y) * t), (this.z += (e.z - this.z) * t), this;
      }
      lerpVectors(e, t, n) {
        return (this.x = e.x + (t.x - e.x) * n), (this.y = e.y + (t.y - e.y) * n), (this.z = e.z + (t.z - e.z) * n), this;
      }
      cross(e) {
        return this.crossVectors(this, e);
      }
      crossVectors(e, t) {
        let n = e.x,
          s = e.y,
          r = e.z,
          a = t.x,
          o = t.y,
          c = t.z;
        return (this.x = s * c - r * o), (this.y = r * a - n * c), (this.z = n * o - s * a), this;
      }
      projectOnVector(e) {
        let t = e.lengthSq();
        if (t === 0) return this.set(0, 0, 0);
        let n = e.dot(this) / t;
        return this.copy(e).multiplyScalar(n);
      }
      projectOnPlane(e) {
        return tc.copy(this).projectOnVector(e), this.sub(tc);
      }
      reflect(e) {
        return this.sub(tc.copy(e).multiplyScalar(2 * this.dot(e)));
      }
      angleTo(e) {
        let t = Math.sqrt(this.lengthSq() * e.lengthSq());
        if (t === 0) return Math.PI / 2;
        let n = this.dot(e) / t;
        return Math.acos(nt(n, -1, 1));
      }
      distanceTo(e) {
        return Math.sqrt(this.distanceToSquared(e));
      }
      distanceToSquared(e) {
        let t = this.x - e.x,
          n = this.y - e.y,
          s = this.z - e.z;
        return t * t + n * n + s * s;
      }
      manhattanDistanceTo(e) {
        return Math.abs(this.x - e.x) + Math.abs(this.y - e.y) + Math.abs(this.z - e.z);
      }
      setFromSpherical(e) {
        return this.setFromSphericalCoords(e.radius, e.phi, e.theta);
      }
      setFromSphericalCoords(e, t, n) {
        let s = Math.sin(t) * e;
        return (this.x = s * Math.sin(n)), (this.y = Math.cos(t) * e), (this.z = s * Math.cos(n)), this;
      }
      setFromCylindrical(e) {
        return this.setFromCylindricalCoords(e.radius, e.theta, e.y);
      }
      setFromCylindricalCoords(e, t, n) {
        return (this.x = e * Math.sin(t)), (this.y = n), (this.z = e * Math.cos(t)), this;
      }
      setFromMatrixPosition(e) {
        let t = e.elements;
        return (this.x = t[12]), (this.y = t[13]), (this.z = t[14]), this;
      }
      setFromMatrixScale(e) {
        let t = this.setFromMatrixColumn(e, 0).length(),
          n = this.setFromMatrixColumn(e, 1).length(),
          s = this.setFromMatrixColumn(e, 2).length();
        return (this.x = t), (this.y = n), (this.z = s), this;
      }
      setFromMatrixColumn(e, t) {
        return this.fromArray(e.elements, t * 4);
      }
      setFromMatrix3Column(e, t) {
        return this.fromArray(e.elements, t * 3);
      }
      setFromEuler(e) {
        return (this.x = e._x), (this.y = e._y), (this.z = e._z), this;
      }
      setFromColor(e) {
        return (this.x = e.r), (this.y = e.g), (this.z = e.b), this;
      }
      equals(e) {
        return e.x === this.x && e.y === this.y && e.z === this.z;
      }
      fromArray(e, t = 0) {
        return (this.x = e[t]), (this.y = e[t + 1]), (this.z = e[t + 2]), this;
      }
      toArray(e = [], t = 0) {
        return (e[t] = this.x), (e[t + 1] = this.y), (e[t + 2] = this.z), e;
      }
      fromBufferAttribute(e, t) {
        return (this.x = e.getX(t)), (this.y = e.getY(t)), (this.z = e.getZ(t)), this;
      }
      random() {
        return (this.x = Math.random()), (this.y = Math.random()), (this.z = Math.random()), this;
      }
      randomDirection() {
        let e = Math.random() * Math.PI * 2,
          t = Math.random() * 2 - 1,
          n = Math.sqrt(1 - t * t);
        return (this.x = n * Math.cos(e)), (this.y = t), (this.z = n * Math.sin(e)), this;
      }
      *[Symbol.iterator]() {
        yield this.x, yield this.y, yield this.z;
      }
    },
    tc = new L(),
    Nh = new hn(),
    Qe = class i {
      constructor(e, t, n, s, r, a, o, c, l) {
        (i.prototype.isMatrix3 = !0), (this.elements = [1, 0, 0, 0, 1, 0, 0, 0, 1]), e !== void 0 && this.set(e, t, n, s, r, a, o, c, l);
      }
      set(e, t, n, s, r, a, o, c, l) {
        let u = this.elements;
        return (u[0] = e), (u[1] = s), (u[2] = o), (u[3] = t), (u[4] = r), (u[5] = c), (u[6] = n), (u[7] = a), (u[8] = l), this;
      }
      identity() {
        return this.set(1, 0, 0, 0, 1, 0, 0, 0, 1), this;
      }
      copy(e) {
        let t = this.elements,
          n = e.elements;
        return (
          (t[0] = n[0]),
          (t[1] = n[1]),
          (t[2] = n[2]),
          (t[3] = n[3]),
          (t[4] = n[4]),
          (t[5] = n[5]),
          (t[6] = n[6]),
          (t[7] = n[7]),
          (t[8] = n[8]),
          this
        );
      }
      extractBasis(e, t, n) {
        return e.setFromMatrix3Column(this, 0), t.setFromMatrix3Column(this, 1), n.setFromMatrix3Column(this, 2), this;
      }
      setFromMatrix4(e) {
        let t = e.elements;
        return this.set(t[0], t[4], t[8], t[1], t[5], t[9], t[2], t[6], t[10]), this;
      }
      multiply(e) {
        return this.multiplyMatrices(this, e);
      }
      premultiply(e) {
        return this.multiplyMatrices(e, this);
      }
      multiplyMatrices(e, t) {
        let n = e.elements,
          s = t.elements,
          r = this.elements,
          a = n[0],
          o = n[3],
          c = n[6],
          l = n[1],
          u = n[4],
          d = n[7],
          f = n[2],
          p = n[5],
          g = n[8],
          x = s[0],
          m = s[3],
          h = s[6],
          v = s[1],
          T = s[4],
          y = s[7],
          P = s[2],
          C = s[5],
          I = s[8];
        return (
          (r[0] = a * x + o * v + c * P),
          (r[3] = a * m + o * T + c * C),
          (r[6] = a * h + o * y + c * I),
          (r[1] = l * x + u * v + d * P),
          (r[4] = l * m + u * T + d * C),
          (r[7] = l * h + u * y + d * I),
          (r[2] = f * x + p * v + g * P),
          (r[5] = f * m + p * T + g * C),
          (r[8] = f * h + p * y + g * I),
          this
        );
      }
      multiplyScalar(e) {
        let t = this.elements;
        return (t[0] *= e), (t[3] *= e), (t[6] *= e), (t[1] *= e), (t[4] *= e), (t[7] *= e), (t[2] *= e), (t[5] *= e), (t[8] *= e), this;
      }
      determinant() {
        let e = this.elements,
          t = e[0],
          n = e[1],
          s = e[2],
          r = e[3],
          a = e[4],
          o = e[5],
          c = e[6],
          l = e[7],
          u = e[8];
        return t * a * u - t * o * l - n * r * u + n * o * c + s * r * l - s * a * c;
      }
      invert() {
        let e = this.elements,
          t = e[0],
          n = e[1],
          s = e[2],
          r = e[3],
          a = e[4],
          o = e[5],
          c = e[6],
          l = e[7],
          u = e[8],
          d = u * a - o * l,
          f = o * c - u * r,
          p = l * r - a * c,
          g = t * d + n * f + s * p;
        if (g === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0);
        let x = 1 / g;
        return (
          (e[0] = d * x),
          (e[1] = (s * l - u * n) * x),
          (e[2] = (o * n - s * a) * x),
          (e[3] = f * x),
          (e[4] = (u * t - s * c) * x),
          (e[5] = (s * r - o * t) * x),
          (e[6] = p * x),
          (e[7] = (n * c - l * t) * x),
          (e[8] = (a * t - n * r) * x),
          this
        );
      }
      transpose() {
        let e,
          t = this.elements;
        return (e = t[1]), (t[1] = t[3]), (t[3] = e), (e = t[2]), (t[2] = t[6]), (t[6] = e), (e = t[5]), (t[5] = t[7]), (t[7] = e), this;
      }
      getNormalMatrix(e) {
        return this.setFromMatrix4(e).invert().transpose();
      }
      transposeIntoArray(e) {
        let t = this.elements;
        return (
          (e[0] = t[0]),
          (e[1] = t[3]),
          (e[2] = t[6]),
          (e[3] = t[1]),
          (e[4] = t[4]),
          (e[5] = t[7]),
          (e[6] = t[2]),
          (e[7] = t[5]),
          (e[8] = t[8]),
          this
        );
      }
      setUvTransform(e, t, n, s, r, a, o) {
        let c = Math.cos(r),
          l = Math.sin(r);
        return this.set(n * c, n * l, -n * (c * a + l * o) + a + e, -s * l, s * c, -s * (-l * a + c * o) + o + t, 0, 0, 1), this;
      }
      scale(e, t) {
        return this.premultiply(nc.makeScale(e, t)), this;
      }
      rotate(e) {
        return this.premultiply(nc.makeRotation(-e)), this;
      }
      translate(e, t) {
        return this.premultiply(nc.makeTranslation(e, t)), this;
      }
      makeTranslation(e, t) {
        return e.isVector2 ? this.set(1, 0, e.x, 0, 1, e.y, 0, 0, 1) : this.set(1, 0, e, 0, 1, t, 0, 0, 1), this;
      }
      makeRotation(e) {
        let t = Math.cos(e),
          n = Math.sin(e);
        return this.set(t, -n, 0, n, t, 0, 0, 0, 1), this;
      }
      makeScale(e, t) {
        return this.set(e, 0, 0, 0, t, 0, 0, 0, 1), this;
      }
      equals(e) {
        let t = this.elements,
          n = e.elements;
        for (let s = 0; s < 9; s++) if (t[s] !== n[s]) return !1;
        return !0;
      }
      fromArray(e, t = 0) {
        for (let n = 0; n < 9; n++) this.elements[n] = e[n + t];
        return this;
      }
      toArray(e = [], t = 0) {
        let n = this.elements;
        return (
          (e[t] = n[0]),
          (e[t + 1] = n[1]),
          (e[t + 2] = n[2]),
          (e[t + 3] = n[3]),
          (e[t + 4] = n[4]),
          (e[t + 5] = n[5]),
          (e[t + 6] = n[6]),
          (e[t + 7] = n[7]),
          (e[t + 8] = n[8]),
          e
        );
      }
      clone() {
        return new this.constructor().fromArray(this.elements);
      }
    },
    nc = new Qe();
  function eh(i) {
    for (let e = i.length - 1; e >= 0; --e) if (i[e] >= 65535) return !0;
    return !1;
  }
  function Hs(i) {
    return document.createElementNS("http://www.w3.org/1999/xhtml", i);
  }
  function nd() {
    let i = Hs("canvas");
    return (i.style.display = "block"), i;
  }
  var Oh = {};
  function Gs(i) {
    i in Oh || ((Oh[i] = !0), console.warn(i));
  }
  function id(i, e, t) {
    return new Promise(function (n, s) {
      function r() {
        switch (i.clientWaitSync(e, i.SYNC_FLUSH_COMMANDS_BIT, 0)) {
          case i.WAIT_FAILED:
            s();
            break;
          case i.TIMEOUT_EXPIRED:
            setTimeout(r, t);
            break;
          default:
            n();
        }
      }
      setTimeout(r, t);
    });
  }
  var Bh = new Qe().set(0.4123908, 0.3575843, 0.1804808, 0.212639, 0.7151687, 0.0721923, 0.0193308, 0.1191948, 0.9505322),
    zh = new Qe().set(3.2409699, -1.5373832, -0.4986108, -0.9692436, 1.8759675, 0.0415551, 0.0556301, -0.203977, 1.0569715);
  function Cf() {
    let i = {
        enabled: !0,
        workingColorSpace: Ji,
        spaces: {},
        convert: function (s, r, a) {
          return (
            this.enabled === !1 ||
              r === a ||
              !r ||
              !a ||
              (this.spaces[r].transfer === pt && ((s.r = ai(s.r)), (s.g = ai(s.g)), (s.b = ai(s.b))),
              this.spaces[r].primaries !== this.spaces[a].primaries &&
                (s.applyMatrix3(this.spaces[r].toXYZ), s.applyMatrix3(this.spaces[a].fromXYZ)),
              this.spaces[a].transfer === pt && ((s.r = Bs(s.r)), (s.g = Bs(s.g)), (s.b = Bs(s.b)))),
            s
          );
        },
        workingToColorSpace: function (s, r) {
          return this.convert(s, this.workingColorSpace, r);
        },
        colorSpaceToWorking: function (s, r) {
          return this.convert(s, r, this.workingColorSpace);
        },
        getPrimaries: function (s) {
          return this.spaces[s].primaries;
        },
        getTransfer: function (s) {
          return s === pi ? Dr : this.spaces[s].transfer;
        },
        getToneMappingMode: function (s) {
          return this.spaces[s].outputColorSpaceConfig.toneMappingMode || "standard";
        },
        getLuminanceCoefficients: function (s, r = this.workingColorSpace) {
          return s.fromArray(this.spaces[r].luminanceCoefficients);
        },
        define: function (s) {
          Object.assign(this.spaces, s);
        },
        _getMatrix: function (s, r, a) {
          return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ);
        },
        _getDrawingBufferColorSpace: function (s) {
          return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace;
        },
        _getUnpackColorSpace: function (s = this.workingColorSpace) {
          return this.spaces[s].workingColorSpaceConfig.unpackColorSpace;
        },
        fromWorkingColorSpace: function (s, r) {
          return (
            Gs("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."), i.workingToColorSpace(s, r)
          );
        },
        toWorkingColorSpace: function (s, r) {
          return (
            Gs("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."), i.colorSpaceToWorking(s, r)
          );
        },
      },
      e = [0.64, 0.33, 0.3, 0.6, 0.15, 0.06],
      t = [0.2126, 0.7152, 0.0722],
      n = [0.3127, 0.329];
    return (
      i.define({
        [Ji]: {
          primaries: e,
          whitePoint: n,
          transfer: Dr,
          toXYZ: Bh,
          fromXYZ: zh,
          luminanceCoefficients: t,
          workingColorSpaceConfig: { unpackColorSpace: jt },
          outputColorSpaceConfig: { drawingBufferColorSpace: jt },
        },
        [jt]: {
          primaries: e,
          whitePoint: n,
          transfer: pt,
          toXYZ: Bh,
          fromXYZ: zh,
          luminanceCoefficients: t,
          outputColorSpaceConfig: { drawingBufferColorSpace: jt },
        },
      }),
      i
    );
  }
  var lt = Cf();
  function ai(i) {
    return i < 0.04045 ? i * 0.0773993808 : Math.pow(i * 0.9478672986 + 0.0521327014, 2.4);
  }
  function Bs(i) {
    return i < 0.0031308 ? i * 12.92 : 1.055 * Math.pow(i, 0.41666) - 0.055;
  }
  var ys,
    oo = class {
      static getDataURL(e, t = "image/png") {
        if (/^data:/i.test(e.src) || typeof HTMLCanvasElement > "u") return e.src;
        let n;
        if (e instanceof HTMLCanvasElement) n = e;
        else {
          ys === void 0 && (ys = Hs("canvas")), (ys.width = e.width), (ys.height = e.height);
          let s = ys.getContext("2d");
          e instanceof ImageData ? s.putImageData(e, 0, 0) : s.drawImage(e, 0, 0, e.width, e.height), (n = ys);
        }
        return n.toDataURL(t);
      }
      static sRGBToLinear(e) {
        if (
          (typeof HTMLImageElement < "u" && e instanceof HTMLImageElement) ||
          (typeof HTMLCanvasElement < "u" && e instanceof HTMLCanvasElement) ||
          (typeof ImageBitmap < "u" && e instanceof ImageBitmap)
        ) {
          let t = Hs("canvas");
          (t.width = e.width), (t.height = e.height);
          let n = t.getContext("2d");
          n.drawImage(e, 0, 0, e.width, e.height);
          let s = n.getImageData(0, 0, e.width, e.height),
            r = s.data;
          for (let a = 0; a < r.length; a++) r[a] = ai(r[a] / 255) * 255;
          return n.putImageData(s, 0, 0), t;
        } else if (e.data) {
          let t = e.data.slice(0);
          for (let n = 0; n < t.length; n++)
            t instanceof Uint8Array || t instanceof Uint8ClampedArray ? (t[n] = Math.floor(ai(t[n] / 255) * 255)) : (t[n] = ai(t[n]));
          return { data: t, width: e.width, height: e.height };
        } else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."), e;
      }
    },
    Pf = 0,
    Ws = class {
      constructor(e = null) {
        (this.isSource = !0),
          Object.defineProperty(this, "id", { value: Pf++ }),
          (this.uuid = ri()),
          (this.data = e),
          (this.dataReady = !0),
          (this.version = 0);
      }
      getSize(e) {
        let t = this.data;
        return (
          typeof HTMLVideoElement < "u" && t instanceof HTMLVideoElement
            ? e.set(t.videoWidth, t.videoHeight, 0)
            : t instanceof VideoFrame
              ? e.set(t.displayHeight, t.displayWidth, 0)
              : t !== null
                ? e.set(t.width, t.height, t.depth || 0)
                : e.set(0, 0, 0),
          e
        );
      }
      set needsUpdate(e) {
        e === !0 && this.version++;
      }
      toJSON(e) {
        let t = e === void 0 || typeof e == "string";
        if (!t && e.images[this.uuid] !== void 0) return e.images[this.uuid];
        let n = { uuid: this.uuid, url: "" },
          s = this.data;
        if (s !== null) {
          let r;
          if (Array.isArray(s)) {
            r = [];
            for (let a = 0, o = s.length; a < o; a++) s[a].isDataTexture ? r.push(ic(s[a].image)) : r.push(ic(s[a]));
          } else r = ic(s);
          n.url = r;
        }
        return t || (e.images[this.uuid] = n), n;
      }
    };
  function ic(i) {
    return (typeof HTMLImageElement < "u" && i instanceof HTMLImageElement) ||
      (typeof HTMLCanvasElement < "u" && i instanceof HTMLCanvasElement) ||
      (typeof ImageBitmap < "u" && i instanceof ImageBitmap)
      ? oo.getDataURL(i)
      : i.data
        ? { data: Array.from(i.data), width: i.width, height: i.height, type: i.data.constructor.name }
        : (console.warn("THREE.Texture: Unable to serialize Texture."), {});
  }
  var If = 0,
    sc = new L(),
    Qt = class i extends Wn {
      constructor(
        e = i.DEFAULT_IMAGE,
        t = i.DEFAULT_MAPPING,
        n = wi,
        s = wi,
        r = Dn,
        a = Li,
        o = En,
        c = Nn,
        l = i.DEFAULT_ANISOTROPY,
        u = pi,
      ) {
        super(),
          (this.isTexture = !0),
          Object.defineProperty(this, "id", { value: If++ }),
          (this.uuid = ri()),
          (this.name = ""),
          (this.source = new Ws(e)),
          (this.mipmaps = []),
          (this.mapping = t),
          (this.channel = 0),
          (this.wrapS = n),
          (this.wrapT = s),
          (this.magFilter = r),
          (this.minFilter = a),
          (this.anisotropy = l),
          (this.format = o),
          (this.internalFormat = null),
          (this.type = c),
          (this.offset = new Pe(0, 0)),
          (this.repeat = new Pe(1, 1)),
          (this.center = new Pe(0, 0)),
          (this.rotation = 0),
          (this.matrixAutoUpdate = !0),
          (this.matrix = new Qe()),
          (this.generateMipmaps = !0),
          (this.premultiplyAlpha = !1),
          (this.flipY = !0),
          (this.unpackAlignment = 4),
          (this.colorSpace = u),
          (this.userData = {}),
          (this.updateRanges = []),
          (this.version = 0),
          (this.onUpdate = null),
          (this.renderTarget = null),
          (this.isRenderTargetTexture = !1),
          (this.isArrayTexture = !!(e && e.depth && e.depth > 1)),
          (this.pmremVersion = 0);
      }
      get width() {
        return this.source.getSize(sc).x;
      }
      get height() {
        return this.source.getSize(sc).y;
      }
      get depth() {
        return this.source.getSize(sc).z;
      }
      get image() {
        return this.source.data;
      }
      set image(e = null) {
        this.source.data = e;
      }
      updateMatrix() {
        this.matrix.setUvTransform(this.offset.x, this.offset.y, this.repeat.x, this.repeat.y, this.rotation, this.center.x, this.center.y);
      }
      addUpdateRange(e, t) {
        this.updateRanges.push({ start: e, count: t });
      }
      clearUpdateRanges() {
        this.updateRanges.length = 0;
      }
      clone() {
        return new this.constructor().copy(this);
      }
      copy(e) {
        return (
          (this.name = e.name),
          (this.source = e.source),
          (this.mipmaps = e.mipmaps.slice(0)),
          (this.mapping = e.mapping),
          (this.channel = e.channel),
          (this.wrapS = e.wrapS),
          (this.wrapT = e.wrapT),
          (this.magFilter = e.magFilter),
          (this.minFilter = e.minFilter),
          (this.anisotropy = e.anisotropy),
          (this.format = e.format),
          (this.internalFormat = e.internalFormat),
          (this.type = e.type),
          this.offset.copy(e.offset),
          this.repeat.copy(e.repeat),
          this.center.copy(e.center),
          (this.rotation = e.rotation),
          (this.matrixAutoUpdate = e.matrixAutoUpdate),
          this.matrix.copy(e.matrix),
          (this.generateMipmaps = e.generateMipmaps),
          (this.premultiplyAlpha = e.premultiplyAlpha),
          (this.flipY = e.flipY),
          (this.unpackAlignment = e.unpackAlignment),
          (this.colorSpace = e.colorSpace),
          (this.renderTarget = e.renderTarget),
          (this.isRenderTargetTexture = e.isRenderTargetTexture),
          (this.isArrayTexture = e.isArrayTexture),
          (this.userData = JSON.parse(JSON.stringify(e.userData))),
          (this.needsUpdate = !0),
          this
        );
      }
      setValues(e) {
        for (let t in e) {
          let n = e[t];
          if (n === void 0) {
            console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);
            continue;
          }
          let s = this[t];
          if (s === void 0) {
            console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);
            continue;
          }
          (s && n && s.isVector2 && n.isVector2) || (s && n && s.isVector3 && n.isVector3) || (s && n && s.isMatrix3 && n.isMatrix3)
            ? s.copy(n)
            : (this[t] = n);
        }
      }
      toJSON(e) {
        let t = e === void 0 || typeof e == "string";
        if (!t && e.textures[this.uuid] !== void 0) return e.textures[this.uuid];
        let n = {
          metadata: { version: 4.7, type: "Texture", generator: "Texture.toJSON" },
          uuid: this.uuid,
          name: this.name,
          image: this.source.toJSON(e).uuid,
          mapping: this.mapping,
          channel: this.channel,
          repeat: [this.repeat.x, this.repeat.y],
          offset: [this.offset.x, this.offset.y],
          center: [this.center.x, this.center.y],
          rotation: this.rotation,
          wrap: [this.wrapS, this.wrapT],
          format: this.format,
          internalFormat: this.internalFormat,
          type: this.type,
          colorSpace: this.colorSpace,
          minFilter: this.minFilter,
          magFilter: this.magFilter,
          anisotropy: this.anisotropy,
          flipY: this.flipY,
          generateMipmaps: this.generateMipmaps,
          premultiplyAlpha: this.premultiplyAlpha,
          unpackAlignment: this.unpackAlignment,
        };
        return Object.keys(this.userData).length > 0 && (n.userData = this.userData), t || (e.textures[this.uuid] = n), n;
      }
      dispose() {
        this.dispatchEvent({ type: "dispose" });
      }
      transformUv(e) {
        if (this.mapping !== Gc) return e;
        if ((e.applyMatrix3(this.matrix), e.x < 0 || e.x > 1))
          switch (this.wrapS) {
            case zs:
              e.x = e.x - Math.floor(e.x);
              break;
            case wi:
              e.x = e.x < 0 ? 0 : 1;
              break;
            case so:
              Math.abs(Math.floor(e.x) % 2) === 1 ? (e.x = Math.ceil(e.x) - e.x) : (e.x = e.x - Math.floor(e.x));
              break;
          }
        if (e.y < 0 || e.y > 1)
          switch (this.wrapT) {
            case zs:
              e.y = e.y - Math.floor(e.y);
              break;
            case wi:
              e.y = e.y < 0 ? 0 : 1;
              break;
            case so:
              Math.abs(Math.floor(e.y) % 2) === 1 ? (e.y = Math.ceil(e.y) - e.y) : (e.y = e.y - Math.floor(e.y));
              break;
          }
        return this.flipY && (e.y = 1 - e.y), e;
      }
      set needsUpdate(e) {
        e === !0 && (this.version++, (this.source.needsUpdate = !0));
      }
      set needsPMREMUpdate(e) {
        e === !0 && this.pmremVersion++;
      }
    };
  Qt.DEFAULT_IMAGE = null;
  Qt.DEFAULT_MAPPING = Gc;
  Qt.DEFAULT_ANISOTROPY = 1;
  var ft = class i {
      constructor(e = 0, t = 0, n = 0, s = 1) {
        (i.prototype.isVector4 = !0), (this.x = e), (this.y = t), (this.z = n), (this.w = s);
      }
      get width() {
        return this.z;
      }
      set width(e) {
        this.z = e;
      }
      get height() {
        return this.w;
      }
      set height(e) {
        this.w = e;
      }
      set(e, t, n, s) {
        return (this.x = e), (this.y = t), (this.z = n), (this.w = s), this;
      }
      setScalar(e) {
        return (this.x = e), (this.y = e), (this.z = e), (this.w = e), this;
      }
      setX(e) {
        return (this.x = e), this;
      }
      setY(e) {
        return (this.y = e), this;
      }
      setZ(e) {
        return (this.z = e), this;
      }
      setW(e) {
        return (this.w = e), this;
      }
      setComponent(e, t) {
        switch (e) {
          case 0:
            this.x = t;
            break;
          case 1:
            this.y = t;
            break;
          case 2:
            this.z = t;
            break;
          case 3:
            this.w = t;
            break;
          default:
            throw new Error("index is out of range: " + e);
        }
        return this;
      }
      getComponent(e) {
        switch (e) {
          case 0:
            return this.x;
          case 1:
            return this.y;
          case 2:
            return this.z;
          case 3:
            return this.w;
          default:
            throw new Error("index is out of range: " + e);
        }
      }
      clone() {
        return new this.constructor(this.x, this.y, this.z, this.w);
      }
      copy(e) {
        return (this.x = e.x), (this.y = e.y), (this.z = e.z), (this.w = e.w !== void 0 ? e.w : 1), this;
      }
      add(e) {
        return (this.x += e.x), (this.y += e.y), (this.z += e.z), (this.w += e.w), this;
      }
      addScalar(e) {
        return (this.x += e), (this.y += e), (this.z += e), (this.w += e), this;
      }
      addVectors(e, t) {
        return (this.x = e.x + t.x), (this.y = e.y + t.y), (this.z = e.z + t.z), (this.w = e.w + t.w), this;
      }
      addScaledVector(e, t) {
        return (this.x += e.x * t), (this.y += e.y * t), (this.z += e.z * t), (this.w += e.w * t), this;
      }
      sub(e) {
        return (this.x -= e.x), (this.y -= e.y), (this.z -= e.z), (this.w -= e.w), this;
      }
      subScalar(e) {
        return (this.x -= e), (this.y -= e), (this.z -= e), (this.w -= e), this;
      }
      subVectors(e, t) {
        return (this.x = e.x - t.x), (this.y = e.y - t.y), (this.z = e.z - t.z), (this.w = e.w - t.w), this;
      }
      multiply(e) {
        return (this.x *= e.x), (this.y *= e.y), (this.z *= e.z), (this.w *= e.w), this;
      }
      multiplyScalar(e) {
        return (this.x *= e), (this.y *= e), (this.z *= e), (this.w *= e), this;
      }
      applyMatrix4(e) {
        let t = this.x,
          n = this.y,
          s = this.z,
          r = this.w,
          a = e.elements;
        return (
          (this.x = a[0] * t + a[4] * n + a[8] * s + a[12] * r),
          (this.y = a[1] * t + a[5] * n + a[9] * s + a[13] * r),
          (this.z = a[2] * t + a[6] * n + a[10] * s + a[14] * r),
          (this.w = a[3] * t + a[7] * n + a[11] * s + a[15] * r),
          this
        );
      }
      divide(e) {
        return (this.x /= e.x), (this.y /= e.y), (this.z /= e.z), (this.w /= e.w), this;
      }
      divideScalar(e) {
        return this.multiplyScalar(1 / e);
      }
      setAxisAngleFromQuaternion(e) {
        this.w = 2 * Math.acos(e.w);
        let t = Math.sqrt(1 - e.w * e.w);
        return t < 1e-4 ? ((this.x = 1), (this.y = 0), (this.z = 0)) : ((this.x = e.x / t), (this.y = e.y / t), (this.z = e.z / t)), this;
      }
      setAxisAngleFromRotationMatrix(e) {
        let t,
          n,
          s,
          r,
          c = e.elements,
          l = c[0],
          u = c[4],
          d = c[8],
          f = c[1],
          p = c[5],
          g = c[9],
          x = c[2],
          m = c[6],
          h = c[10];
        if (Math.abs(u - f) < 0.01 && Math.abs(d - x) < 0.01 && Math.abs(g - m) < 0.01) {
          if (Math.abs(u + f) < 0.1 && Math.abs(d + x) < 0.1 && Math.abs(g + m) < 0.1 && Math.abs(l + p + h - 3) < 0.1)
            return this.set(1, 0, 0, 0), this;
          t = Math.PI;
          let T = (l + 1) / 2,
            y = (p + 1) / 2,
            P = (h + 1) / 2,
            C = (u + f) / 4,
            I = (d + x) / 4,
            N = (g + m) / 4;
          return (
            T > y && T > P
              ? T < 0.01
                ? ((n = 0), (s = 0.707106781), (r = 0.707106781))
                : ((n = Math.sqrt(T)), (s = C / n), (r = I / n))
              : y > P
                ? y < 0.01
                  ? ((n = 0.707106781), (s = 0), (r = 0.707106781))
                  : ((s = Math.sqrt(y)), (n = C / s), (r = N / s))
                : P < 0.01
                  ? ((n = 0.707106781), (s = 0.707106781), (r = 0))
                  : ((r = Math.sqrt(P)), (n = I / r), (s = N / r)),
            this.set(n, s, r, t),
            this
          );
        }
        let v = Math.sqrt((m - g) * (m - g) + (d - x) * (d - x) + (f - u) * (f - u));
        return (
          Math.abs(v) < 0.001 && (v = 1),
          (this.x = (m - g) / v),
          (this.y = (d - x) / v),
          (this.z = (f - u) / v),
          (this.w = Math.acos((l + p + h - 1) / 2)),
          this
        );
      }
      setFromMatrixPosition(e) {
        let t = e.elements;
        return (this.x = t[12]), (this.y = t[13]), (this.z = t[14]), (this.w = t[15]), this;
      }
      min(e) {
        return (
          (this.x = Math.min(this.x, e.x)),
          (this.y = Math.min(this.y, e.y)),
          (this.z = Math.min(this.z, e.z)),
          (this.w = Math.min(this.w, e.w)),
          this
        );
      }
      max(e) {
        return (
          (this.x = Math.max(this.x, e.x)),
          (this.y = Math.max(this.y, e.y)),
          (this.z = Math.max(this.z, e.z)),
          (this.w = Math.max(this.w, e.w)),
          this
        );
      }
      clamp(e, t) {
        return (
          (this.x = nt(this.x, e.x, t.x)),
          (this.y = nt(this.y, e.y, t.y)),
          (this.z = nt(this.z, e.z, t.z)),
          (this.w = nt(this.w, e.w, t.w)),
          this
        );
      }
      clampScalar(e, t) {
        return (this.x = nt(this.x, e, t)), (this.y = nt(this.y, e, t)), (this.z = nt(this.z, e, t)), (this.w = nt(this.w, e, t)), this;
      }
      clampLength(e, t) {
        let n = this.length();
        return this.divideScalar(n || 1).multiplyScalar(nt(n, e, t));
      }
      floor() {
        return (
          (this.x = Math.floor(this.x)), (this.y = Math.floor(this.y)), (this.z = Math.floor(this.z)), (this.w = Math.floor(this.w)), this
        );
      }
      ceil() {
        return (this.x = Math.ceil(this.x)), (this.y = Math.ceil(this.y)), (this.z = Math.ceil(this.z)), (this.w = Math.ceil(this.w)), this;
      }
      round() {
        return (
          (this.x = Math.round(this.x)), (this.y = Math.round(this.y)), (this.z = Math.round(this.z)), (this.w = Math.round(this.w)), this
        );
      }
      roundToZero() {
        return (
          (this.x = Math.trunc(this.x)), (this.y = Math.trunc(this.y)), (this.z = Math.trunc(this.z)), (this.w = Math.trunc(this.w)), this
        );
      }
      negate() {
        return (this.x = -this.x), (this.y = -this.y), (this.z = -this.z), (this.w = -this.w), this;
      }
      dot(e) {
        return this.x * e.x + this.y * e.y + this.z * e.z + this.w * e.w;
      }
      lengthSq() {
        return this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w;
      }
      length() {
        return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w);
      }
      manhattanLength() {
        return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z) + Math.abs(this.w);
      }
      normalize() {
        return this.divideScalar(this.length() || 1);
      }
      setLength(e) {
        return this.normalize().multiplyScalar(e);
      }
      lerp(e, t) {
        return (
          (this.x += (e.x - this.x) * t),
          (this.y += (e.y - this.y) * t),
          (this.z += (e.z - this.z) * t),
          (this.w += (e.w - this.w) * t),
          this
        );
      }
      lerpVectors(e, t, n) {
        return (
          (this.x = e.x + (t.x - e.x) * n),
          (this.y = e.y + (t.y - e.y) * n),
          (this.z = e.z + (t.z - e.z) * n),
          (this.w = e.w + (t.w - e.w) * n),
          this
        );
      }
      equals(e) {
        return e.x === this.x && e.y === this.y && e.z === this.z && e.w === this.w;
      }
      fromArray(e, t = 0) {
        return (this.x = e[t]), (this.y = e[t + 1]), (this.z = e[t + 2]), (this.w = e[t + 3]), this;
      }
      toArray(e = [], t = 0) {
        return (e[t] = this.x), (e[t + 1] = this.y), (e[t + 2] = this.z), (e[t + 3] = this.w), e;
      }
      fromBufferAttribute(e, t) {
        return (this.x = e.getX(t)), (this.y = e.getY(t)), (this.z = e.getZ(t)), (this.w = e.getW(t)), this;
      }
      random() {
        return (this.x = Math.random()), (this.y = Math.random()), (this.z = Math.random()), (this.w = Math.random()), this;
      }
      *[Symbol.iterator]() {
        yield this.x, yield this.y, yield this.z, yield this.w;
      }
    },
    lo = class extends Wn {
      constructor(e = 1, t = 1, n = {}) {
        super(),
          (n = Object.assign(
            {
              generateMipmaps: !1,
              internalFormat: null,
              minFilter: Dn,
              depthBuffer: !0,
              stencilBuffer: !1,
              resolveDepthBuffer: !0,
              resolveStencilBuffer: !0,
              depthTexture: null,
              samples: 0,
              count: 1,
              depth: 1,
              multiview: !1,
            },
            n,
          )),
          (this.isRenderTarget = !0),
          (this.width = e),
          (this.height = t),
          (this.depth = n.depth),
          (this.scissor = new ft(0, 0, e, t)),
          (this.scissorTest = !1),
          (this.viewport = new ft(0, 0, e, t));
        let s = { width: e, height: t, depth: n.depth },
          r = new Qt(s);
        this.textures = [];
        let a = n.count;
        for (let o = 0; o < a; o++)
          (this.textures[o] = r.clone()), (this.textures[o].isRenderTargetTexture = !0), (this.textures[o].renderTarget = this);
        this._setTextureOptions(n),
          (this.depthBuffer = n.depthBuffer),
          (this.stencilBuffer = n.stencilBuffer),
          (this.resolveDepthBuffer = n.resolveDepthBuffer),
          (this.resolveStencilBuffer = n.resolveStencilBuffer),
          (this._depthTexture = null),
          (this.depthTexture = n.depthTexture),
          (this.samples = n.samples),
          (this.multiview = n.multiview);
      }
      _setTextureOptions(e = {}) {
        let t = { minFilter: Dn, generateMipmaps: !1, flipY: !1, internalFormat: null };
        e.mapping !== void 0 && (t.mapping = e.mapping),
          e.wrapS !== void 0 && (t.wrapS = e.wrapS),
          e.wrapT !== void 0 && (t.wrapT = e.wrapT),
          e.wrapR !== void 0 && (t.wrapR = e.wrapR),
          e.magFilter !== void 0 && (t.magFilter = e.magFilter),
          e.minFilter !== void 0 && (t.minFilter = e.minFilter),
          e.format !== void 0 && (t.format = e.format),
          e.type !== void 0 && (t.type = e.type),
          e.anisotropy !== void 0 && (t.anisotropy = e.anisotropy),
          e.colorSpace !== void 0 && (t.colorSpace = e.colorSpace),
          e.flipY !== void 0 && (t.flipY = e.flipY),
          e.generateMipmaps !== void 0 && (t.generateMipmaps = e.generateMipmaps),
          e.internalFormat !== void 0 && (t.internalFormat = e.internalFormat);
        for (let n = 0; n < this.textures.length; n++) this.textures[n].setValues(t);
      }
      get texture() {
        return this.textures[0];
      }
      set texture(e) {
        this.textures[0] = e;
      }
      set depthTexture(e) {
        this._depthTexture !== null && (this._depthTexture.renderTarget = null),
          e !== null && (e.renderTarget = this),
          (this._depthTexture = e);
      }
      get depthTexture() {
        return this._depthTexture;
      }
      setSize(e, t, n = 1) {
        if (this.width !== e || this.height !== t || this.depth !== n) {
          (this.width = e), (this.height = t), (this.depth = n);
          for (let s = 0, r = this.textures.length; s < r; s++)
            (this.textures[s].image.width = e),
              (this.textures[s].image.height = t),
              (this.textures[s].image.depth = n),
              (this.textures[s].isArrayTexture = this.textures[s].image.depth > 1);
          this.dispose();
        }
        this.viewport.set(0, 0, e, t), this.scissor.set(0, 0, e, t);
      }
      clone() {
        return new this.constructor().copy(this);
      }
      copy(e) {
        (this.width = e.width),
          (this.height = e.height),
          (this.depth = e.depth),
          this.scissor.copy(e.scissor),
          (this.scissorTest = e.scissorTest),
          this.viewport.copy(e.viewport),
          (this.textures.length = 0);
        for (let t = 0, n = e.textures.length; t < n; t++) {
          (this.textures[t] = e.textures[t].clone()), (this.textures[t].isRenderTargetTexture = !0), (this.textures[t].renderTarget = this);
          let s = Object.assign({}, e.textures[t].image);
          this.textures[t].source = new Ws(s);
        }
        return (
          (this.depthBuffer = e.depthBuffer),
          (this.stencilBuffer = e.stencilBuffer),
          (this.resolveDepthBuffer = e.resolveDepthBuffer),
          (this.resolveStencilBuffer = e.resolveStencilBuffer),
          e.depthTexture !== null && (this.depthTexture = e.depthTexture.clone()),
          (this.samples = e.samples),
          this
        );
      }
      dispose() {
        this.dispatchEvent({ type: "dispose" });
      }
    },
    Xn = class extends lo {
      constructor(e = 1, t = 1, n = {}) {
        super(e, t, n), (this.isWebGLRenderTarget = !0);
      }
    },
    Nr = class extends Qt {
      constructor(e = null, t = 1, n = 1, s = 1) {
        super(null),
          (this.isDataArrayTexture = !0),
          (this.image = { data: e, width: t, height: n, depth: s }),
          (this.magFilter = cn),
          (this.minFilter = cn),
          (this.wrapR = wi),
          (this.generateMipmaps = !1),
          (this.flipY = !1),
          (this.unpackAlignment = 1),
          (this.layerUpdates = new Set());
      }
      addLayerUpdate(e) {
        this.layerUpdates.add(e);
      }
      clearLayerUpdates() {
        this.layerUpdates.clear();
      }
    };
  var co = class extends Qt {
    constructor(e = null, t = 1, n = 1, s = 1) {
      super(null),
        (this.isData3DTexture = !0),
        (this.image = { data: e, width: t, height: n, depth: s }),
        (this.magFilter = cn),
        (this.minFilter = cn),
        (this.wrapR = wi),
        (this.generateMipmaps = !1),
        (this.flipY = !1),
        (this.unpackAlignment = 1);
    }
  };
  var Sn = class {
      constructor(e = new L(1 / 0, 1 / 0, 1 / 0), t = new L(-1 / 0, -1 / 0, -1 / 0)) {
        (this.isBox3 = !0), (this.min = e), (this.max = t);
      }
      set(e, t) {
        return this.min.copy(e), this.max.copy(t), this;
      }
      setFromArray(e) {
        this.makeEmpty();
        for (let t = 0, n = e.length; t < n; t += 3) this.expandByPoint(Rn.fromArray(e, t));
        return this;
      }
      setFromBufferAttribute(e) {
        this.makeEmpty();
        for (let t = 0, n = e.count; t < n; t++) this.expandByPoint(Rn.fromBufferAttribute(e, t));
        return this;
      }
      setFromPoints(e) {
        this.makeEmpty();
        for (let t = 0, n = e.length; t < n; t++) this.expandByPoint(e[t]);
        return this;
      }
      setFromCenterAndSize(e, t) {
        let n = Rn.copy(t).multiplyScalar(0.5);
        return this.min.copy(e).sub(n), this.max.copy(e).add(n), this;
      }
      setFromObject(e, t = !1) {
        return this.makeEmpty(), this.expandByObject(e, t);
      }
      clone() {
        return new this.constructor().copy(this);
      }
      copy(e) {
        return this.min.copy(e.min), this.max.copy(e.max), this;
      }
      makeEmpty() {
        return (this.min.x = this.min.y = this.min.z = 1 / 0), (this.max.x = this.max.y = this.max.z = -1 / 0), this;
      }
      isEmpty() {
        return this.max.x < this.min.x || this.max.y < this.min.y || this.max.z < this.min.z;
      }
      getCenter(e) {
        return this.isEmpty() ? e.set(0, 0, 0) : e.addVectors(this.min, this.max).multiplyScalar(0.5);
      }
      getSize(e) {
        return this.isEmpty() ? e.set(0, 0, 0) : e.subVectors(this.max, this.min);
      }
      expandByPoint(e) {
        return this.min.min(e), this.max.max(e), this;
      }
      expandByVector(e) {
        return this.min.sub(e), this.max.add(e), this;
      }
      expandByScalar(e) {
        return this.min.addScalar(-e), this.max.addScalar(e), this;
      }
      expandByObject(e, t = !1) {
        e.updateWorldMatrix(!1, !1);
        let n = e.geometry;
        if (n !== void 0) {
          let r = n.getAttribute("position");
          if (t === !0 && r !== void 0 && e.isInstancedMesh !== !0)
            for (let a = 0, o = r.count; a < o; a++)
              e.isMesh === !0 ? e.getVertexPosition(a, Rn) : Rn.fromBufferAttribute(r, a),
                Rn.applyMatrix4(e.matrixWorld),
                this.expandByPoint(Rn);
          else
            e.boundingBox !== void 0
              ? (e.boundingBox === null && e.computeBoundingBox(), Ta.copy(e.boundingBox))
              : (n.boundingBox === null && n.computeBoundingBox(), Ta.copy(n.boundingBox)),
              Ta.applyMatrix4(e.matrixWorld),
              this.union(Ta);
        }
        let s = e.children;
        for (let r = 0, a = s.length; r < a; r++) this.expandByObject(s[r], t);
        return this;
      }
      containsPoint(e) {
        return e.x >= this.min.x && e.x <= this.max.x && e.y >= this.min.y && e.y <= this.max.y && e.z >= this.min.z && e.z <= this.max.z;
      }
      containsBox(e) {
        return (
          this.min.x <= e.min.x &&
          e.max.x <= this.max.x &&
          this.min.y <= e.min.y &&
          e.max.y <= this.max.y &&
          this.min.z <= e.min.z &&
          e.max.z <= this.max.z
        );
      }
      getParameter(e, t) {
        return t.set(
          (e.x - this.min.x) / (this.max.x - this.min.x),
          (e.y - this.min.y) / (this.max.y - this.min.y),
          (e.z - this.min.z) / (this.max.z - this.min.z),
        );
      }
      intersectsBox(e) {
        return (
          e.max.x >= this.min.x &&
          e.min.x <= this.max.x &&
          e.max.y >= this.min.y &&
          e.min.y <= this.max.y &&
          e.max.z >= this.min.z &&
          e.min.z <= this.max.z
        );
      }
      intersectsSphere(e) {
        return this.clampPoint(e.center, Rn), Rn.distanceToSquared(e.center) <= e.radius * e.radius;
      }
      intersectsPlane(e) {
        let t, n;
        return (
          e.normal.x > 0
            ? ((t = e.normal.x * this.min.x), (n = e.normal.x * this.max.x))
            : ((t = e.normal.x * this.max.x), (n = e.normal.x * this.min.x)),
          e.normal.y > 0
            ? ((t += e.normal.y * this.min.y), (n += e.normal.y * this.max.y))
            : ((t += e.normal.y * this.max.y), (n += e.normal.y * this.min.y)),
          e.normal.z > 0
            ? ((t += e.normal.z * this.min.z), (n += e.normal.z * this.max.z))
            : ((t += e.normal.z * this.max.z), (n += e.normal.z * this.min.z)),
          t <= -e.constant && n >= -e.constant
        );
      }
      intersectsTriangle(e) {
        if (this.isEmpty()) return !1;
        this.getCenter(yr),
          Ea.subVectors(this.max, yr),
          vs.subVectors(e.a, yr),
          Ms.subVectors(e.b, yr),
          Ss.subVectors(e.c, yr),
          vi.subVectors(Ms, vs),
          Mi.subVectors(Ss, Ms),
          Gi.subVectors(vs, Ss);
        let t = [
          0,
          -vi.z,
          vi.y,
          0,
          -Mi.z,
          Mi.y,
          0,
          -Gi.z,
          Gi.y,
          vi.z,
          0,
          -vi.x,
          Mi.z,
          0,
          -Mi.x,
          Gi.z,
          0,
          -Gi.x,
          -vi.y,
          vi.x,
          0,
          -Mi.y,
          Mi.x,
          0,
          -Gi.y,
          Gi.x,
          0,
        ];
        return !rc(t, vs, Ms, Ss, Ea) || ((t = [1, 0, 0, 0, 1, 0, 0, 0, 1]), !rc(t, vs, Ms, Ss, Ea))
          ? !1
          : (wa.crossVectors(vi, Mi), (t = [wa.x, wa.y, wa.z]), rc(t, vs, Ms, Ss, Ea));
      }
      clampPoint(e, t) {
        return t.copy(e).clamp(this.min, this.max);
      }
      distanceToPoint(e) {
        return this.clampPoint(e, Rn).distanceTo(e);
      }
      getBoundingSphere(e) {
        return this.isEmpty() ? e.makeEmpty() : (this.getCenter(e.center), (e.radius = this.getSize(Rn).length() * 0.5)), e;
      }
      intersect(e) {
        return this.min.max(e.min), this.max.min(e.max), this.isEmpty() && this.makeEmpty(), this;
      }
      union(e) {
        return this.min.min(e.min), this.max.max(e.max), this;
      }
      applyMatrix4(e) {
        return this.isEmpty()
          ? this
          : (ei[0].set(this.min.x, this.min.y, this.min.z).applyMatrix4(e),
            ei[1].set(this.min.x, this.min.y, this.max.z).applyMatrix4(e),
            ei[2].set(this.min.x, this.max.y, this.min.z).applyMatrix4(e),
            ei[3].set(this.min.x, this.max.y, this.max.z).applyMatrix4(e),
            ei[4].set(this.max.x, this.min.y, this.min.z).applyMatrix4(e),
            ei[5].set(this.max.x, this.min.y, this.max.z).applyMatrix4(e),
            ei[6].set(this.max.x, this.max.y, this.min.z).applyMatrix4(e),
            ei[7].set(this.max.x, this.max.y, this.max.z).applyMatrix4(e),
            this.setFromPoints(ei),
            this);
      }
      translate(e) {
        return this.min.add(e), this.max.add(e), this;
      }
      equals(e) {
        return e.min.equals(this.min) && e.max.equals(this.max);
      }
      toJSON() {
        return { min: this.min.toArray(), max: this.max.toArray() };
      }
      fromJSON(e) {
        return this.min.fromArray(e.min), this.max.fromArray(e.max), this;
      }
    },
    ei = [new L(), new L(), new L(), new L(), new L(), new L(), new L(), new L()],
    Rn = new L(),
    Ta = new Sn(),
    vs = new L(),
    Ms = new L(),
    Ss = new L(),
    vi = new L(),
    Mi = new L(),
    Gi = new L(),
    yr = new L(),
    Ea = new L(),
    wa = new L(),
    Wi = new L();
  function rc(i, e, t, n, s) {
    for (let r = 0, a = i.length - 3; r <= a; r += 3) {
      Wi.fromArray(i, r);
      let o = s.x * Math.abs(Wi.x) + s.y * Math.abs(Wi.y) + s.z * Math.abs(Wi.z),
        c = e.dot(Wi),
        l = t.dot(Wi),
        u = n.dot(Wi);
      if (Math.max(-Math.max(c, l, u), Math.min(c, l, u)) > o) return !1;
    }
    return !0;
  }
  var Ff = new Sn(),
    vr = new L(),
    ac = new L(),
    qn = class {
      constructor(e = new L(), t = -1) {
        (this.isSphere = !0), (this.center = e), (this.radius = t);
      }
      set(e, t) {
        return this.center.copy(e), (this.radius = t), this;
      }
      setFromPoints(e, t) {
        let n = this.center;
        t !== void 0 ? n.copy(t) : Ff.setFromPoints(e).getCenter(n);
        let s = 0;
        for (let r = 0, a = e.length; r < a; r++) s = Math.max(s, n.distanceToSquared(e[r]));
        return (this.radius = Math.sqrt(s)), this;
      }
      copy(e) {
        return this.center.copy(e.center), (this.radius = e.radius), this;
      }
      isEmpty() {
        return this.radius < 0;
      }
      makeEmpty() {
        return this.center.set(0, 0, 0), (this.radius = -1), this;
      }
      containsPoint(e) {
        return e.distanceToSquared(this.center) <= this.radius * this.radius;
      }
      distanceToPoint(e) {
        return e.distanceTo(this.center) - this.radius;
      }
      intersectsSphere(e) {
        let t = this.radius + e.radius;
        return e.center.distanceToSquared(this.center) <= t * t;
      }
      intersectsBox(e) {
        return e.intersectsSphere(this);
      }
      intersectsPlane(e) {
        return Math.abs(e.distanceToPoint(this.center)) <= this.radius;
      }
      clampPoint(e, t) {
        let n = this.center.distanceToSquared(e);
        return (
          t.copy(e), n > this.radius * this.radius && (t.sub(this.center).normalize(), t.multiplyScalar(this.radius).add(this.center)), t
        );
      }
      getBoundingBox(e) {
        return this.isEmpty() ? (e.makeEmpty(), e) : (e.set(this.center, this.center), e.expandByScalar(this.radius), e);
      }
      applyMatrix4(e) {
        return this.center.applyMatrix4(e), (this.radius = this.radius * e.getMaxScaleOnAxis()), this;
      }
      translate(e) {
        return this.center.add(e), this;
      }
      expandByPoint(e) {
        if (this.isEmpty()) return this.center.copy(e), (this.radius = 0), this;
        vr.subVectors(e, this.center);
        let t = vr.lengthSq();
        if (t > this.radius * this.radius) {
          let n = Math.sqrt(t),
            s = (n - this.radius) * 0.5;
          this.center.addScaledVector(vr, s / n), (this.radius += s);
        }
        return this;
      }
      union(e) {
        return e.isEmpty()
          ? this
          : this.isEmpty()
            ? (this.copy(e), this)
            : (this.center.equals(e.center) === !0
                ? (this.radius = Math.max(this.radius, e.radius))
                : (ac.subVectors(e.center, this.center).setLength(e.radius),
                  this.expandByPoint(vr.copy(e.center).add(ac)),
                  this.expandByPoint(vr.copy(e.center).sub(ac))),
              this);
      }
      equals(e) {
        return e.center.equals(this.center) && e.radius === this.radius;
      }
      clone() {
        return new this.constructor().copy(this);
      }
      toJSON() {
        return { radius: this.radius, center: this.center.toArray() };
      }
      fromJSON(e) {
        return (this.radius = e.radius), this.center.fromArray(e.center), this;
      }
    },
    ti = new L(),
    oc = new L(),
    Aa = new L(),
    Si = new L(),
    lc = new L(),
    Ra = new L(),
    cc = new L(),
    li = class {
      constructor(e = new L(), t = new L(0, 0, -1)) {
        (this.origin = e), (this.direction = t);
      }
      set(e, t) {
        return this.origin.copy(e), this.direction.copy(t), this;
      }
      copy(e) {
        return this.origin.copy(e.origin), this.direction.copy(e.direction), this;
      }
      at(e, t) {
        return t.copy(this.origin).addScaledVector(this.direction, e);
      }
      lookAt(e) {
        return this.direction.copy(e).sub(this.origin).normalize(), this;
      }
      recast(e) {
        return this.origin.copy(this.at(e, ti)), this;
      }
      closestPointToPoint(e, t) {
        t.subVectors(e, this.origin);
        let n = t.dot(this.direction);
        return n < 0 ? t.copy(this.origin) : t.copy(this.origin).addScaledVector(this.direction, n);
      }
      distanceToPoint(e) {
        return Math.sqrt(this.distanceSqToPoint(e));
      }
      distanceSqToPoint(e) {
        let t = ti.subVectors(e, this.origin).dot(this.direction);
        return t < 0
          ? this.origin.distanceToSquared(e)
          : (ti.copy(this.origin).addScaledVector(this.direction, t), ti.distanceToSquared(e));
      }
      distanceSqToSegment(e, t, n, s) {
        oc.copy(e).add(t).multiplyScalar(0.5), Aa.copy(t).sub(e).normalize(), Si.copy(this.origin).sub(oc);
        let r = e.distanceTo(t) * 0.5,
          a = -this.direction.dot(Aa),
          o = Si.dot(this.direction),
          c = -Si.dot(Aa),
          l = Si.lengthSq(),
          u = Math.abs(1 - a * a),
          d,
          f,
          p,
          g;
        if (u > 0)
          if (((d = a * c - o), (f = a * o - c), (g = r * u), d >= 0))
            if (f >= -g)
              if (f <= g) {
                let x = 1 / u;
                (d *= x), (f *= x), (p = d * (d + a * f + 2 * o) + f * (a * d + f + 2 * c) + l);
              } else (f = r), (d = Math.max(0, -(a * f + o))), (p = -d * d + f * (f + 2 * c) + l);
            else (f = -r), (d = Math.max(0, -(a * f + o))), (p = -d * d + f * (f + 2 * c) + l);
          else
            f <= -g
              ? ((d = Math.max(0, -(-a * r + o))), (f = d > 0 ? -r : Math.min(Math.max(-r, -c), r)), (p = -d * d + f * (f + 2 * c) + l))
              : f <= g
                ? ((d = 0), (f = Math.min(Math.max(-r, -c), r)), (p = f * (f + 2 * c) + l))
                : ((d = Math.max(0, -(a * r + o))), (f = d > 0 ? r : Math.min(Math.max(-r, -c), r)), (p = -d * d + f * (f + 2 * c) + l));
        else (f = a > 0 ? -r : r), (d = Math.max(0, -(a * f + o))), (p = -d * d + f * (f + 2 * c) + l);
        return n && n.copy(this.origin).addScaledVector(this.direction, d), s && s.copy(oc).addScaledVector(Aa, f), p;
      }
      intersectSphere(e, t) {
        ti.subVectors(e.center, this.origin);
        let n = ti.dot(this.direction),
          s = ti.dot(ti) - n * n,
          r = e.radius * e.radius;
        if (s > r) return null;
        let a = Math.sqrt(r - s),
          o = n - a,
          c = n + a;
        return c < 0 ? null : o < 0 ? this.at(c, t) : this.at(o, t);
      }
      intersectsSphere(e) {
        return e.radius < 0 ? !1 : this.distanceSqToPoint(e.center) <= e.radius * e.radius;
      }
      distanceToPlane(e) {
        let t = e.normal.dot(this.direction);
        if (t === 0) return e.distanceToPoint(this.origin) === 0 ? 0 : null;
        let n = -(this.origin.dot(e.normal) + e.constant) / t;
        return n >= 0 ? n : null;
      }
      intersectPlane(e, t) {
        let n = this.distanceToPlane(e);
        return n === null ? null : this.at(n, t);
      }
      intersectsPlane(e) {
        let t = e.distanceToPoint(this.origin);
        return t === 0 || e.normal.dot(this.direction) * t < 0;
      }
      intersectBox(e, t) {
        let n,
          s,
          r,
          a,
          o,
          c,
          l = 1 / this.direction.x,
          u = 1 / this.direction.y,
          d = 1 / this.direction.z,
          f = this.origin;
        return (
          l >= 0 ? ((n = (e.min.x - f.x) * l), (s = (e.max.x - f.x) * l)) : ((n = (e.max.x - f.x) * l), (s = (e.min.x - f.x) * l)),
          u >= 0 ? ((r = (e.min.y - f.y) * u), (a = (e.max.y - f.y) * u)) : ((r = (e.max.y - f.y) * u), (a = (e.min.y - f.y) * u)),
          n > a ||
          r > s ||
          ((r > n || isNaN(n)) && (n = r),
          (a < s || isNaN(s)) && (s = a),
          d >= 0 ? ((o = (e.min.z - f.z) * d), (c = (e.max.z - f.z) * d)) : ((o = (e.max.z - f.z) * d), (c = (e.min.z - f.z) * d)),
          n > c || o > s) ||
          ((o > n || n !== n) && (n = o), (c < s || s !== s) && (s = c), s < 0)
            ? null
            : this.at(n >= 0 ? n : s, t)
        );
      }
      intersectsBox(e) {
        return this.intersectBox(e, ti) !== null;
      }
      intersectTriangle(e, t, n, s, r) {
        lc.subVectors(t, e), Ra.subVectors(n, e), cc.crossVectors(lc, Ra);
        let a = this.direction.dot(cc),
          o;
        if (a > 0) {
          if (s) return null;
          o = 1;
        } else if (a < 0) (o = -1), (a = -a);
        else return null;
        Si.subVectors(this.origin, e);
        let c = o * this.direction.dot(Ra.crossVectors(Si, Ra));
        if (c < 0) return null;
        let l = o * this.direction.dot(lc.cross(Si));
        if (l < 0 || c + l > a) return null;
        let u = -o * Si.dot(cc);
        return u < 0 ? null : this.at(u / a, r);
      }
      applyMatrix4(e) {
        return this.origin.applyMatrix4(e), this.direction.transformDirection(e), this;
      }
      equals(e) {
        return e.origin.equals(this.origin) && e.direction.equals(this.direction);
      }
      clone() {
        return new this.constructor().copy(this);
      }
    },
    at = class i {
      constructor(e, t, n, s, r, a, o, c, l, u, d, f, p, g, x, m) {
        (i.prototype.isMatrix4 = !0),
          (this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
          e !== void 0 && this.set(e, t, n, s, r, a, o, c, l, u, d, f, p, g, x, m);
      }
      set(e, t, n, s, r, a, o, c, l, u, d, f, p, g, x, m) {
        let h = this.elements;
        return (
          (h[0] = e),
          (h[4] = t),
          (h[8] = n),
          (h[12] = s),
          (h[1] = r),
          (h[5] = a),
          (h[9] = o),
          (h[13] = c),
          (h[2] = l),
          (h[6] = u),
          (h[10] = d),
          (h[14] = f),
          (h[3] = p),
          (h[7] = g),
          (h[11] = x),
          (h[15] = m),
          this
        );
      }
      identity() {
        return this.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
      }
      clone() {
        return new i().fromArray(this.elements);
      }
      copy(e) {
        let t = this.elements,
          n = e.elements;
        return (
          (t[0] = n[0]),
          (t[1] = n[1]),
          (t[2] = n[2]),
          (t[3] = n[3]),
          (t[4] = n[4]),
          (t[5] = n[5]),
          (t[6] = n[6]),
          (t[7] = n[7]),
          (t[8] = n[8]),
          (t[9] = n[9]),
          (t[10] = n[10]),
          (t[11] = n[11]),
          (t[12] = n[12]),
          (t[13] = n[13]),
          (t[14] = n[14]),
          (t[15] = n[15]),
          this
        );
      }
      copyPosition(e) {
        let t = this.elements,
          n = e.elements;
        return (t[12] = n[12]), (t[13] = n[13]), (t[14] = n[14]), this;
      }
      setFromMatrix3(e) {
        let t = e.elements;
        return this.set(t[0], t[3], t[6], 0, t[1], t[4], t[7], 0, t[2], t[5], t[8], 0, 0, 0, 0, 1), this;
      }
      extractBasis(e, t, n) {
        return e.setFromMatrixColumn(this, 0), t.setFromMatrixColumn(this, 1), n.setFromMatrixColumn(this, 2), this;
      }
      makeBasis(e, t, n) {
        return this.set(e.x, t.x, n.x, 0, e.y, t.y, n.y, 0, e.z, t.z, n.z, 0, 0, 0, 0, 1), this;
      }
      extractRotation(e) {
        let t = this.elements,
          n = e.elements,
          s = 1 / bs.setFromMatrixColumn(e, 0).length(),
          r = 1 / bs.setFromMatrixColumn(e, 1).length(),
          a = 1 / bs.setFromMatrixColumn(e, 2).length();
        return (
          (t[0] = n[0] * s),
          (t[1] = n[1] * s),
          (t[2] = n[2] * s),
          (t[3] = 0),
          (t[4] = n[4] * r),
          (t[5] = n[5] * r),
          (t[6] = n[6] * r),
          (t[7] = 0),
          (t[8] = n[8] * a),
          (t[9] = n[9] * a),
          (t[10] = n[10] * a),
          (t[11] = 0),
          (t[12] = 0),
          (t[13] = 0),
          (t[14] = 0),
          (t[15] = 1),
          this
        );
      }
      makeRotationFromEuler(e) {
        let t = this.elements,
          n = e.x,
          s = e.y,
          r = e.z,
          a = Math.cos(n),
          o = Math.sin(n),
          c = Math.cos(s),
          l = Math.sin(s),
          u = Math.cos(r),
          d = Math.sin(r);
        if (e.order === "XYZ") {
          let f = a * u,
            p = a * d,
            g = o * u,
            x = o * d;
          (t[0] = c * u),
            (t[4] = -c * d),
            (t[8] = l),
            (t[1] = p + g * l),
            (t[5] = f - x * l),
            (t[9] = -o * c),
            (t[2] = x - f * l),
            (t[6] = g + p * l),
            (t[10] = a * c);
        } else if (e.order === "YXZ") {
          let f = c * u,
            p = c * d,
            g = l * u,
            x = l * d;
          (t[0] = f + x * o),
            (t[4] = g * o - p),
            (t[8] = a * l),
            (t[1] = a * d),
            (t[5] = a * u),
            (t[9] = -o),
            (t[2] = p * o - g),
            (t[6] = x + f * o),
            (t[10] = a * c);
        } else if (e.order === "ZXY") {
          let f = c * u,
            p = c * d,
            g = l * u,
            x = l * d;
          (t[0] = f - x * o),
            (t[4] = -a * d),
            (t[8] = g + p * o),
            (t[1] = p + g * o),
            (t[5] = a * u),
            (t[9] = x - f * o),
            (t[2] = -a * l),
            (t[6] = o),
            (t[10] = a * c);
        } else if (e.order === "ZYX") {
          let f = a * u,
            p = a * d,
            g = o * u,
            x = o * d;
          (t[0] = c * u),
            (t[4] = g * l - p),
            (t[8] = f * l + x),
            (t[1] = c * d),
            (t[5] = x * l + f),
            (t[9] = p * l - g),
            (t[2] = -l),
            (t[6] = o * c),
            (t[10] = a * c);
        } else if (e.order === "YZX") {
          let f = a * c,
            p = a * l,
            g = o * c,
            x = o * l;
          (t[0] = c * u),
            (t[4] = x - f * d),
            (t[8] = g * d + p),
            (t[1] = d),
            (t[5] = a * u),
            (t[9] = -o * u),
            (t[2] = -l * u),
            (t[6] = p * d + g),
            (t[10] = f - x * d);
        } else if (e.order === "XZY") {
          let f = a * c,
            p = a * l,
            g = o * c,
            x = o * l;
          (t[0] = c * u),
            (t[4] = -d),
            (t[8] = l * u),
            (t[1] = f * d + x),
            (t[5] = a * u),
            (t[9] = p * d - g),
            (t[2] = g * d - p),
            (t[6] = o * u),
            (t[10] = x * d + f);
        }
        return (t[3] = 0), (t[7] = 0), (t[11] = 0), (t[12] = 0), (t[13] = 0), (t[14] = 0), (t[15] = 1), this;
      }
      makeRotationFromQuaternion(e) {
        return this.compose(Lf, e, Df);
      }
      lookAt(e, t, n) {
        let s = this.elements;
        return (
          dn.subVectors(e, t),
          dn.lengthSq() === 0 && (dn.z = 1),
          dn.normalize(),
          bi.crossVectors(n, dn),
          bi.lengthSq() === 0 && (Math.abs(n.z) === 1 ? (dn.x += 1e-4) : (dn.z += 1e-4), dn.normalize(), bi.crossVectors(n, dn)),
          bi.normalize(),
          Ca.crossVectors(dn, bi),
          (s[0] = bi.x),
          (s[4] = Ca.x),
          (s[8] = dn.x),
          (s[1] = bi.y),
          (s[5] = Ca.y),
          (s[9] = dn.y),
          (s[2] = bi.z),
          (s[6] = Ca.z),
          (s[10] = dn.z),
          this
        );
      }
      multiply(e) {
        return this.multiplyMatrices(this, e);
      }
      premultiply(e) {
        return this.multiplyMatrices(e, this);
      }
      multiplyMatrices(e, t) {
        let n = e.elements,
          s = t.elements,
          r = this.elements,
          a = n[0],
          o = n[4],
          c = n[8],
          l = n[12],
          u = n[1],
          d = n[5],
          f = n[9],
          p = n[13],
          g = n[2],
          x = n[6],
          m = n[10],
          h = n[14],
          v = n[3],
          T = n[7],
          y = n[11],
          P = n[15],
          C = s[0],
          I = s[4],
          N = s[8],
          E = s[12],
          S = s[1],
          O = s[5],
          z = s[9],
          D = s[13],
          $ = s[2],
          oe = s[6],
          ne = s[10],
          he = s[14],
          J = s[3],
          Ce = s[7],
          xe = s[11],
          Le = s[15];
        return (
          (r[0] = a * C + o * S + c * $ + l * J),
          (r[4] = a * I + o * O + c * oe + l * Ce),
          (r[8] = a * N + o * z + c * ne + l * xe),
          (r[12] = a * E + o * D + c * he + l * Le),
          (r[1] = u * C + d * S + f * $ + p * J),
          (r[5] = u * I + d * O + f * oe + p * Ce),
          (r[9] = u * N + d * z + f * ne + p * xe),
          (r[13] = u * E + d * D + f * he + p * Le),
          (r[2] = g * C + x * S + m * $ + h * J),
          (r[6] = g * I + x * O + m * oe + h * Ce),
          (r[10] = g * N + x * z + m * ne + h * xe),
          (r[14] = g * E + x * D + m * he + h * Le),
          (r[3] = v * C + T * S + y * $ + P * J),
          (r[7] = v * I + T * O + y * oe + P * Ce),
          (r[11] = v * N + T * z + y * ne + P * xe),
          (r[15] = v * E + T * D + y * he + P * Le),
          this
        );
      }
      multiplyScalar(e) {
        let t = this.elements;
        return (
          (t[0] *= e),
          (t[4] *= e),
          (t[8] *= e),
          (t[12] *= e),
          (t[1] *= e),
          (t[5] *= e),
          (t[9] *= e),
          (t[13] *= e),
          (t[2] *= e),
          (t[6] *= e),
          (t[10] *= e),
          (t[14] *= e),
          (t[3] *= e),
          (t[7] *= e),
          (t[11] *= e),
          (t[15] *= e),
          this
        );
      }
      determinant() {
        let e = this.elements,
          t = e[0],
          n = e[4],
          s = e[8],
          r = e[12],
          a = e[1],
          o = e[5],
          c = e[9],
          l = e[13],
          u = e[2],
          d = e[6],
          f = e[10],
          p = e[14],
          g = e[3],
          x = e[7],
          m = e[11],
          h = e[15];
        return (
          g * (+r * c * d - s * l * d - r * o * f + n * l * f + s * o * p - n * c * p) +
          x * (+t * c * p - t * l * f + r * a * f - s * a * p + s * l * u - r * c * u) +
          m * (+t * l * d - t * o * p - r * a * d + n * a * p + r * o * u - n * l * u) +
          h * (-s * o * u - t * c * d + t * o * f + s * a * d - n * a * f + n * c * u)
        );
      }
      transpose() {
        let e = this.elements,
          t;
        return (
          (t = e[1]),
          (e[1] = e[4]),
          (e[4] = t),
          (t = e[2]),
          (e[2] = e[8]),
          (e[8] = t),
          (t = e[6]),
          (e[6] = e[9]),
          (e[9] = t),
          (t = e[3]),
          (e[3] = e[12]),
          (e[12] = t),
          (t = e[7]),
          (e[7] = e[13]),
          (e[13] = t),
          (t = e[11]),
          (e[11] = e[14]),
          (e[14] = t),
          this
        );
      }
      setPosition(e, t, n) {
        let s = this.elements;
        return e.isVector3 ? ((s[12] = e.x), (s[13] = e.y), (s[14] = e.z)) : ((s[12] = e), (s[13] = t), (s[14] = n)), this;
      }
      invert() {
        let e = this.elements,
          t = e[0],
          n = e[1],
          s = e[2],
          r = e[3],
          a = e[4],
          o = e[5],
          c = e[6],
          l = e[7],
          u = e[8],
          d = e[9],
          f = e[10],
          p = e[11],
          g = e[12],
          x = e[13],
          m = e[14],
          h = e[15],
          v = d * m * l - x * f * l + x * c * p - o * m * p - d * c * h + o * f * h,
          T = g * f * l - u * m * l - g * c * p + a * m * p + u * c * h - a * f * h,
          y = u * x * l - g * d * l + g * o * p - a * x * p - u * o * h + a * d * h,
          P = g * d * c - u * x * c - g * o * f + a * x * f + u * o * m - a * d * m,
          C = t * v + n * T + s * y + r * P;
        if (C === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
        let I = 1 / C;
        return (
          (e[0] = v * I),
          (e[1] = (x * f * r - d * m * r - x * s * p + n * m * p + d * s * h - n * f * h) * I),
          (e[2] = (o * m * r - x * c * r + x * s * l - n * m * l - o * s * h + n * c * h) * I),
          (e[3] = (d * c * r - o * f * r - d * s * l + n * f * l + o * s * p - n * c * p) * I),
          (e[4] = T * I),
          (e[5] = (u * m * r - g * f * r + g * s * p - t * m * p - u * s * h + t * f * h) * I),
          (e[6] = (g * c * r - a * m * r - g * s * l + t * m * l + a * s * h - t * c * h) * I),
          (e[7] = (a * f * r - u * c * r + u * s * l - t * f * l - a * s * p + t * c * p) * I),
          (e[8] = y * I),
          (e[9] = (g * d * r - u * x * r - g * n * p + t * x * p + u * n * h - t * d * h) * I),
          (e[10] = (a * x * r - g * o * r + g * n * l - t * x * l - a * n * h + t * o * h) * I),
          (e[11] = (u * o * r - a * d * r - u * n * l + t * d * l + a * n * p - t * o * p) * I),
          (e[12] = P * I),
          (e[13] = (u * x * s - g * d * s + g * n * f - t * x * f - u * n * m + t * d * m) * I),
          (e[14] = (g * o * s - a * x * s - g * n * c + t * x * c + a * n * m - t * o * m) * I),
          (e[15] = (a * d * s - u * o * s + u * n * c - t * d * c - a * n * f + t * o * f) * I),
          this
        );
      }
      scale(e) {
        let t = this.elements,
          n = e.x,
          s = e.y,
          r = e.z;
        return (
          (t[0] *= n),
          (t[4] *= s),
          (t[8] *= r),
          (t[1] *= n),
          (t[5] *= s),
          (t[9] *= r),
          (t[2] *= n),
          (t[6] *= s),
          (t[10] *= r),
          (t[3] *= n),
          (t[7] *= s),
          (t[11] *= r),
          this
        );
      }
      getMaxScaleOnAxis() {
        let e = this.elements,
          t = e[0] * e[0] + e[1] * e[1] + e[2] * e[2],
          n = e[4] * e[4] + e[5] * e[5] + e[6] * e[6],
          s = e[8] * e[8] + e[9] * e[9] + e[10] * e[10];
        return Math.sqrt(Math.max(t, n, s));
      }
      makeTranslation(e, t, n) {
        return (
          e.isVector3
            ? this.set(1, 0, 0, e.x, 0, 1, 0, e.y, 0, 0, 1, e.z, 0, 0, 0, 1)
            : this.set(1, 0, 0, e, 0, 1, 0, t, 0, 0, 1, n, 0, 0, 0, 1),
          this
        );
      }
      makeRotationX(e) {
        let t = Math.cos(e),
          n = Math.sin(e);
        return this.set(1, 0, 0, 0, 0, t, -n, 0, 0, n, t, 0, 0, 0, 0, 1), this;
      }
      makeRotationY(e) {
        let t = Math.cos(e),
          n = Math.sin(e);
        return this.set(t, 0, n, 0, 0, 1, 0, 0, -n, 0, t, 0, 0, 0, 0, 1), this;
      }
      makeRotationZ(e) {
        let t = Math.cos(e),
          n = Math.sin(e);
        return this.set(t, -n, 0, 0, n, t, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
      }
      makeRotationAxis(e, t) {
        let n = Math.cos(t),
          s = Math.sin(t),
          r = 1 - n,
          a = e.x,
          o = e.y,
          c = e.z,
          l = r * a,
          u = r * o;
        return (
          this.set(
            l * a + n,
            l * o - s * c,
            l * c + s * o,
            0,
            l * o + s * c,
            u * o + n,
            u * c - s * a,
            0,
            l * c - s * o,
            u * c + s * a,
            r * c * c + n,
            0,
            0,
            0,
            0,
            1,
          ),
          this
        );
      }
      makeScale(e, t, n) {
        return this.set(e, 0, 0, 0, 0, t, 0, 0, 0, 0, n, 0, 0, 0, 0, 1), this;
      }
      makeShear(e, t, n, s, r, a) {
        return this.set(1, n, r, 0, e, 1, a, 0, t, s, 1, 0, 0, 0, 0, 1), this;
      }
      compose(e, t, n) {
        let s = this.elements,
          r = t._x,
          a = t._y,
          o = t._z,
          c = t._w,
          l = r + r,
          u = a + a,
          d = o + o,
          f = r * l,
          p = r * u,
          g = r * d,
          x = a * u,
          m = a * d,
          h = o * d,
          v = c * l,
          T = c * u,
          y = c * d,
          P = n.x,
          C = n.y,
          I = n.z;
        return (
          (s[0] = (1 - (x + h)) * P),
          (s[1] = (p + y) * P),
          (s[2] = (g - T) * P),
          (s[3] = 0),
          (s[4] = (p - y) * C),
          (s[5] = (1 - (f + h)) * C),
          (s[6] = (m + v) * C),
          (s[7] = 0),
          (s[8] = (g + T) * I),
          (s[9] = (m - v) * I),
          (s[10] = (1 - (f + x)) * I),
          (s[11] = 0),
          (s[12] = e.x),
          (s[13] = e.y),
          (s[14] = e.z),
          (s[15] = 1),
          this
        );
      }
      decompose(e, t, n) {
        let s = this.elements,
          r = bs.set(s[0], s[1], s[2]).length(),
          a = bs.set(s[4], s[5], s[6]).length(),
          o = bs.set(s[8], s[9], s[10]).length();
        this.determinant() < 0 && (r = -r), (e.x = s[12]), (e.y = s[13]), (e.z = s[14]), Cn.copy(this);
        let l = 1 / r,
          u = 1 / a,
          d = 1 / o;
        return (
          (Cn.elements[0] *= l),
          (Cn.elements[1] *= l),
          (Cn.elements[2] *= l),
          (Cn.elements[4] *= u),
          (Cn.elements[5] *= u),
          (Cn.elements[6] *= u),
          (Cn.elements[8] *= d),
          (Cn.elements[9] *= d),
          (Cn.elements[10] *= d),
          t.setFromRotationMatrix(Cn),
          (n.x = r),
          (n.y = a),
          (n.z = o),
          this
        );
      }
      makePerspective(e, t, n, s, r, a, o = Fn, c = !1) {
        let l = this.elements,
          u = (2 * r) / (t - e),
          d = (2 * r) / (n - s),
          f = (t + e) / (t - e),
          p = (n + s) / (n - s),
          g,
          x;
        if (c) (g = r / (a - r)), (x = (a * r) / (a - r));
        else if (o === Fn) (g = -(a + r) / (a - r)), (x = (-2 * a * r) / (a - r));
        else if (o === Ur) (g = -a / (a - r)), (x = (-a * r) / (a - r));
        else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: " + o);
        return (
          (l[0] = u),
          (l[4] = 0),
          (l[8] = f),
          (l[12] = 0),
          (l[1] = 0),
          (l[5] = d),
          (l[9] = p),
          (l[13] = 0),
          (l[2] = 0),
          (l[6] = 0),
          (l[10] = g),
          (l[14] = x),
          (l[3] = 0),
          (l[7] = 0),
          (l[11] = -1),
          (l[15] = 0),
          this
        );
      }
      makeOrthographic(e, t, n, s, r, a, o = Fn, c = !1) {
        let l = this.elements,
          u = 2 / (t - e),
          d = 2 / (n - s),
          f = -(t + e) / (t - e),
          p = -(n + s) / (n - s),
          g,
          x;
        if (c) (g = 1 / (a - r)), (x = a / (a - r));
        else if (o === Fn) (g = -2 / (a - r)), (x = -(a + r) / (a - r));
        else if (o === Ur) (g = -1 / (a - r)), (x = -r / (a - r));
        else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: " + o);
        return (
          (l[0] = u),
          (l[4] = 0),
          (l[8] = 0),
          (l[12] = f),
          (l[1] = 0),
          (l[5] = d),
          (l[9] = 0),
          (l[13] = p),
          (l[2] = 0),
          (l[6] = 0),
          (l[10] = g),
          (l[14] = x),
          (l[3] = 0),
          (l[7] = 0),
          (l[11] = 0),
          (l[15] = 1),
          this
        );
      }
      equals(e) {
        let t = this.elements,
          n = e.elements;
        for (let s = 0; s < 16; s++) if (t[s] !== n[s]) return !1;
        return !0;
      }
      fromArray(e, t = 0) {
        for (let n = 0; n < 16; n++) this.elements[n] = e[n + t];
        return this;
      }
      toArray(e = [], t = 0) {
        let n = this.elements;
        return (
          (e[t] = n[0]),
          (e[t + 1] = n[1]),
          (e[t + 2] = n[2]),
          (e[t + 3] = n[3]),
          (e[t + 4] = n[4]),
          (e[t + 5] = n[5]),
          (e[t + 6] = n[6]),
          (e[t + 7] = n[7]),
          (e[t + 8] = n[8]),
          (e[t + 9] = n[9]),
          (e[t + 10] = n[10]),
          (e[t + 11] = n[11]),
          (e[t + 12] = n[12]),
          (e[t + 13] = n[13]),
          (e[t + 14] = n[14]),
          (e[t + 15] = n[15]),
          e
        );
      }
    },
    bs = new L(),
    Cn = new at(),
    Lf = new L(0, 0, 0),
    Df = new L(1, 1, 1),
    bi = new L(),
    Ca = new L(),
    dn = new L(),
    kh = new at(),
    Vh = new hn(),
    bn = class i {
      constructor(e = 0, t = 0, n = 0, s = i.DEFAULT_ORDER) {
        (this.isEuler = !0), (this._x = e), (this._y = t), (this._z = n), (this._order = s);
      }
      get x() {
        return this._x;
      }
      set x(e) {
        (this._x = e), this._onChangeCallback();
      }
      get y() {
        return this._y;
      }
      set y(e) {
        (this._y = e), this._onChangeCallback();
      }
      get z() {
        return this._z;
      }
      set z(e) {
        (this._z = e), this._onChangeCallback();
      }
      get order() {
        return this._order;
      }
      set order(e) {
        (this._order = e), this._onChangeCallback();
      }
      set(e, t, n, s = this._order) {
        return (this._x = e), (this._y = t), (this._z = n), (this._order = s), this._onChangeCallback(), this;
      }
      clone() {
        return new this.constructor(this._x, this._y, this._z, this._order);
      }
      copy(e) {
        return (this._x = e._x), (this._y = e._y), (this._z = e._z), (this._order = e._order), this._onChangeCallback(), this;
      }
      setFromRotationMatrix(e, t = this._order, n = !0) {
        let s = e.elements,
          r = s[0],
          a = s[4],
          o = s[8],
          c = s[1],
          l = s[5],
          u = s[9],
          d = s[2],
          f = s[6],
          p = s[10];
        switch (t) {
          case "XYZ":
            (this._y = Math.asin(nt(o, -1, 1))),
              Math.abs(o) < 0.9999999
                ? ((this._x = Math.atan2(-u, p)), (this._z = Math.atan2(-a, r)))
                : ((this._x = Math.atan2(f, l)), (this._z = 0));
            break;
          case "YXZ":
            (this._x = Math.asin(-nt(u, -1, 1))),
              Math.abs(u) < 0.9999999
                ? ((this._y = Math.atan2(o, p)), (this._z = Math.atan2(c, l)))
                : ((this._y = Math.atan2(-d, r)), (this._z = 0));
            break;
          case "ZXY":
            (this._x = Math.asin(nt(f, -1, 1))),
              Math.abs(f) < 0.9999999
                ? ((this._y = Math.atan2(-d, p)), (this._z = Math.atan2(-a, l)))
                : ((this._y = 0), (this._z = Math.atan2(c, r)));
            break;
          case "ZYX":
            (this._y = Math.asin(-nt(d, -1, 1))),
              Math.abs(d) < 0.9999999
                ? ((this._x = Math.atan2(f, p)), (this._z = Math.atan2(c, r)))
                : ((this._x = 0), (this._z = Math.atan2(-a, l)));
            break;
          case "YZX":
            (this._z = Math.asin(nt(c, -1, 1))),
              Math.abs(c) < 0.9999999
                ? ((this._x = Math.atan2(-u, l)), (this._y = Math.atan2(-d, r)))
                : ((this._x = 0), (this._y = Math.atan2(o, p)));
            break;
          case "XZY":
            (this._z = Math.asin(-nt(a, -1, 1))),
              Math.abs(a) < 0.9999999
                ? ((this._x = Math.atan2(f, l)), (this._y = Math.atan2(o, r)))
                : ((this._x = Math.atan2(-u, p)), (this._y = 0));
            break;
          default:
            console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: " + t);
        }
        return (this._order = t), n === !0 && this._onChangeCallback(), this;
      }
      setFromQuaternion(e, t, n) {
        return kh.makeRotationFromQuaternion(e), this.setFromRotationMatrix(kh, t, n);
      }
      setFromVector3(e, t = this._order) {
        return this.set(e.x, e.y, e.z, t);
      }
      reorder(e) {
        return Vh.setFromEuler(this), this.setFromQuaternion(Vh, e);
      }
      equals(e) {
        return e._x === this._x && e._y === this._y && e._z === this._z && e._order === this._order;
      }
      fromArray(e) {
        return (
          (this._x = e[0]), (this._y = e[1]), (this._z = e[2]), e[3] !== void 0 && (this._order = e[3]), this._onChangeCallback(), this
        );
      }
      toArray(e = [], t = 0) {
        return (e[t] = this._x), (e[t + 1] = this._y), (e[t + 2] = this._z), (e[t + 3] = this._order), e;
      }
      _onChange(e) {
        return (this._onChangeCallback = e), this;
      }
      _onChangeCallback() {}
      *[Symbol.iterator]() {
        yield this._x, yield this._y, yield this._z, yield this._order;
      }
    };
  bn.DEFAULT_ORDER = "XYZ";
  var Xs = class {
      constructor() {
        this.mask = 1;
      }
      set(e) {
        this.mask = ((1 << e) | 0) >>> 0;
      }
      enable(e) {
        this.mask |= (1 << e) | 0;
      }
      enableAll() {
        this.mask = -1;
      }
      toggle(e) {
        this.mask ^= (1 << e) | 0;
      }
      disable(e) {
        this.mask &= ~((1 << e) | 0);
      }
      disableAll() {
        this.mask = 0;
      }
      test(e) {
        return (this.mask & e.mask) !== 0;
      }
      isEnabled(e) {
        return (this.mask & ((1 << e) | 0)) !== 0;
      }
    },
    Uf = 0,
    Hh = new L(),
    Ts = new hn(),
    ni = new at(),
    Pa = new L(),
    Mr = new L(),
    Nf = new L(),
    Of = new hn(),
    Gh = new L(1, 0, 0),
    Wh = new L(0, 1, 0),
    Xh = new L(0, 0, 1),
    qh = { type: "added" },
    Bf = { type: "removed" },
    Es = { type: "childadded", child: null },
    hc = { type: "childremoved", child: null },
    yt = class i extends Wn {
      constructor() {
        super(),
          (this.isObject3D = !0),
          Object.defineProperty(this, "id", { value: Uf++ }),
          (this.uuid = ri()),
          (this.name = ""),
          (this.type = "Object3D"),
          (this.parent = null),
          (this.children = []),
          (this.up = i.DEFAULT_UP.clone());
        let e = new L(),
          t = new bn(),
          n = new hn(),
          s = new L(1, 1, 1);
        function r() {
          n.setFromEuler(t, !1);
        }
        function a() {
          t.setFromQuaternion(n, void 0, !1);
        }
        t._onChange(r),
          n._onChange(a),
          Object.defineProperties(this, {
            position: { configurable: !0, enumerable: !0, value: e },
            rotation: { configurable: !0, enumerable: !0, value: t },
            quaternion: { configurable: !0, enumerable: !0, value: n },
            scale: { configurable: !0, enumerable: !0, value: s },
            modelViewMatrix: { value: new at() },
            normalMatrix: { value: new Qe() },
          }),
          (this.matrix = new at()),
          (this.matrixWorld = new at()),
          (this.matrixAutoUpdate = i.DEFAULT_MATRIX_AUTO_UPDATE),
          (this.matrixWorldAutoUpdate = i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE),
          (this.matrixWorldNeedsUpdate = !1),
          (this.layers = new Xs()),
          (this.visible = !0),
          (this.castShadow = !1),
          (this.receiveShadow = !1),
          (this.frustumCulled = !0),
          (this.renderOrder = 0),
          (this.animations = []),
          (this.customDepthMaterial = void 0),
          (this.customDistanceMaterial = void 0),
          (this.userData = {});
      }
      onBeforeShadow() {}
      onAfterShadow() {}
      onBeforeRender() {}
      onAfterRender() {}
      applyMatrix4(e) {
        this.matrixAutoUpdate && this.updateMatrix(),
          this.matrix.premultiply(e),
          this.matrix.decompose(this.position, this.quaternion, this.scale);
      }
      applyQuaternion(e) {
        return this.quaternion.premultiply(e), this;
      }
      setRotationFromAxisAngle(e, t) {
        this.quaternion.setFromAxisAngle(e, t);
      }
      setRotationFromEuler(e) {
        this.quaternion.setFromEuler(e, !0);
      }
      setRotationFromMatrix(e) {
        this.quaternion.setFromRotationMatrix(e);
      }
      setRotationFromQuaternion(e) {
        this.quaternion.copy(e);
      }
      rotateOnAxis(e, t) {
        return Ts.setFromAxisAngle(e, t), this.quaternion.multiply(Ts), this;
      }
      rotateOnWorldAxis(e, t) {
        return Ts.setFromAxisAngle(e, t), this.quaternion.premultiply(Ts), this;
      }
      rotateX(e) {
        return this.rotateOnAxis(Gh, e);
      }
      rotateY(e) {
        return this.rotateOnAxis(Wh, e);
      }
      rotateZ(e) {
        return this.rotateOnAxis(Xh, e);
      }
      translateOnAxis(e, t) {
        return Hh.copy(e).applyQuaternion(this.quaternion), this.position.add(Hh.multiplyScalar(t)), this;
      }
      translateX(e) {
        return this.translateOnAxis(Gh, e);
      }
      translateY(e) {
        return this.translateOnAxis(Wh, e);
      }
      translateZ(e) {
        return this.translateOnAxis(Xh, e);
      }
      localToWorld(e) {
        return this.updateWorldMatrix(!0, !1), e.applyMatrix4(this.matrixWorld);
      }
      worldToLocal(e) {
        return this.updateWorldMatrix(!0, !1), e.applyMatrix4(ni.copy(this.matrixWorld).invert());
      }
      lookAt(e, t, n) {
        e.isVector3 ? Pa.copy(e) : Pa.set(e, t, n);
        let s = this.parent;
        this.updateWorldMatrix(!0, !1),
          Mr.setFromMatrixPosition(this.matrixWorld),
          this.isCamera || this.isLight ? ni.lookAt(Mr, Pa, this.up) : ni.lookAt(Pa, Mr, this.up),
          this.quaternion.setFromRotationMatrix(ni),
          s && (ni.extractRotation(s.matrixWorld), Ts.setFromRotationMatrix(ni), this.quaternion.premultiply(Ts.invert()));
      }
      add(e) {
        if (arguments.length > 1) {
          for (let t = 0; t < arguments.length; t++) this.add(arguments[t]);
          return this;
        }
        return e === this
          ? (console.error("THREE.Object3D.add: object can't be added as a child of itself.", e), this)
          : (e && e.isObject3D
              ? (e.removeFromParent(),
                (e.parent = this),
                this.children.push(e),
                e.dispatchEvent(qh),
                (Es.child = e),
                this.dispatchEvent(Es),
                (Es.child = null))
              : console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.", e),
            this);
      }
      remove(e) {
        if (arguments.length > 1) {
          for (let n = 0; n < arguments.length; n++) this.remove(arguments[n]);
          return this;
        }
        let t = this.children.indexOf(e);
        return (
          t !== -1 &&
            ((e.parent = null), this.children.splice(t, 1), e.dispatchEvent(Bf), (hc.child = e), this.dispatchEvent(hc), (hc.child = null)),
          this
        );
      }
      removeFromParent() {
        let e = this.parent;
        return e !== null && e.remove(this), this;
      }
      clear() {
        return this.remove(...this.children);
      }
      attach(e) {
        return (
          this.updateWorldMatrix(!0, !1),
          ni.copy(this.matrixWorld).invert(),
          e.parent !== null && (e.parent.updateWorldMatrix(!0, !1), ni.multiply(e.parent.matrixWorld)),
          e.applyMatrix4(ni),
          e.removeFromParent(),
          (e.parent = this),
          this.children.push(e),
          e.updateWorldMatrix(!1, !0),
          e.dispatchEvent(qh),
          (Es.child = e),
          this.dispatchEvent(Es),
          (Es.child = null),
          this
        );
      }
      getObjectById(e) {
        return this.getObjectByProperty("id", e);
      }
      getObjectByName(e) {
        return this.getObjectByProperty("name", e);
      }
      getObjectByProperty(e, t) {
        if (this[e] === t) return this;
        for (let n = 0, s = this.children.length; n < s; n++) {
          let a = this.children[n].getObjectByProperty(e, t);
          if (a !== void 0) return a;
        }
      }
      getObjectsByProperty(e, t, n = []) {
        this[e] === t && n.push(this);
        let s = this.children;
        for (let r = 0, a = s.length; r < a; r++) s[r].getObjectsByProperty(e, t, n);
        return n;
      }
      getWorldPosition(e) {
        return this.updateWorldMatrix(!0, !1), e.setFromMatrixPosition(this.matrixWorld);
      }
      getWorldQuaternion(e) {
        return this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(Mr, e, Nf), e;
      }
      getWorldScale(e) {
        return this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(Mr, Of, e), e;
      }
      getWorldDirection(e) {
        this.updateWorldMatrix(!0, !1);
        let t = this.matrixWorld.elements;
        return e.set(t[8], t[9], t[10]).normalize();
      }
      raycast() {}
      traverse(e) {
        e(this);
        let t = this.children;
        for (let n = 0, s = t.length; n < s; n++) t[n].traverse(e);
      }
      traverseVisible(e) {
        if (this.visible === !1) return;
        e(this);
        let t = this.children;
        for (let n = 0, s = t.length; n < s; n++) t[n].traverseVisible(e);
      }
      traverseAncestors(e) {
        let t = this.parent;
        t !== null && (e(t), t.traverseAncestors(e));
      }
      updateMatrix() {
        this.matrix.compose(this.position, this.quaternion, this.scale), (this.matrixWorldNeedsUpdate = !0);
      }
      updateMatrixWorld(e) {
        this.matrixAutoUpdate && this.updateMatrix(),
          (this.matrixWorldNeedsUpdate || e) &&
            (this.matrixWorldAutoUpdate === !0 &&
              (this.parent === null
                ? this.matrixWorld.copy(this.matrix)
                : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)),
            (this.matrixWorldNeedsUpdate = !1),
            (e = !0));
        let t = this.children;
        for (let n = 0, s = t.length; n < s; n++) t[n].updateMatrixWorld(e);
      }
      updateWorldMatrix(e, t) {
        let n = this.parent;
        if (
          (e === !0 && n !== null && n.updateWorldMatrix(!0, !1),
          this.matrixAutoUpdate && this.updateMatrix(),
          this.matrixWorldAutoUpdate === !0 &&
            (this.parent === null
              ? this.matrixWorld.copy(this.matrix)
              : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)),
          t === !0)
        ) {
          let s = this.children;
          for (let r = 0, a = s.length; r < a; r++) s[r].updateWorldMatrix(!1, !0);
        }
      }
      toJSON(e) {
        let t = e === void 0 || typeof e == "string",
          n = {};
        t &&
          ((e = { geometries: {}, materials: {}, textures: {}, images: {}, shapes: {}, skeletons: {}, animations: {}, nodes: {} }),
          (n.metadata = { version: 4.7, type: "Object", generator: "Object3D.toJSON" }));
        let s = {};
        (s.uuid = this.uuid),
          (s.type = this.type),
          this.name !== "" && (s.name = this.name),
          this.castShadow === !0 && (s.castShadow = !0),
          this.receiveShadow === !0 && (s.receiveShadow = !0),
          this.visible === !1 && (s.visible = !1),
          this.frustumCulled === !1 && (s.frustumCulled = !1),
          this.renderOrder !== 0 && (s.renderOrder = this.renderOrder),
          Object.keys(this.userData).length > 0 && (s.userData = this.userData),
          (s.layers = this.layers.mask),
          (s.matrix = this.matrix.toArray()),
          (s.up = this.up.toArray()),
          this.matrixAutoUpdate === !1 && (s.matrixAutoUpdate = !1),
          this.isInstancedMesh &&
            ((s.type = "InstancedMesh"),
            (s.count = this.count),
            (s.instanceMatrix = this.instanceMatrix.toJSON()),
            this.instanceColor !== null && (s.instanceColor = this.instanceColor.toJSON())),
          this.isBatchedMesh &&
            ((s.type = "BatchedMesh"),
            (s.perObjectFrustumCulled = this.perObjectFrustumCulled),
            (s.sortObjects = this.sortObjects),
            (s.drawRanges = this._drawRanges),
            (s.reservedRanges = this._reservedRanges),
            (s.geometryInfo = this._geometryInfo.map((o) => ({
              ...o,
              boundingBox: o.boundingBox ? o.boundingBox.toJSON() : void 0,
              boundingSphere: o.boundingSphere ? o.boundingSphere.toJSON() : void 0,
            }))),
            (s.instanceInfo = this._instanceInfo.map((o) => ({ ...o }))),
            (s.availableInstanceIds = this._availableInstanceIds.slice()),
            (s.availableGeometryIds = this._availableGeometryIds.slice()),
            (s.nextIndexStart = this._nextIndexStart),
            (s.nextVertexStart = this._nextVertexStart),
            (s.geometryCount = this._geometryCount),
            (s.maxInstanceCount = this._maxInstanceCount),
            (s.maxVertexCount = this._maxVertexCount),
            (s.maxIndexCount = this._maxIndexCount),
            (s.geometryInitialized = this._geometryInitialized),
            (s.matricesTexture = this._matricesTexture.toJSON(e)),
            (s.indirectTexture = this._indirectTexture.toJSON(e)),
            this._colorsTexture !== null && (s.colorsTexture = this._colorsTexture.toJSON(e)),
            this.boundingSphere !== null && (s.boundingSphere = this.boundingSphere.toJSON()),
            this.boundingBox !== null && (s.boundingBox = this.boundingBox.toJSON()));
        function r(o, c) {
          return o[c.uuid] === void 0 && (o[c.uuid] = c.toJSON(e)), c.uuid;
        }
        if (this.isScene)
          this.background &&
            (this.background.isColor
              ? (s.background = this.background.toJSON())
              : this.background.isTexture && (s.background = this.background.toJSON(e).uuid)),
            this.environment &&
              this.environment.isTexture &&
              this.environment.isRenderTargetTexture !== !0 &&
              (s.environment = this.environment.toJSON(e).uuid);
        else if (this.isMesh || this.isLine || this.isPoints) {
          s.geometry = r(e.geometries, this.geometry);
          let o = this.geometry.parameters;
          if (o !== void 0 && o.shapes !== void 0) {
            let c = o.shapes;
            if (Array.isArray(c))
              for (let l = 0, u = c.length; l < u; l++) {
                let d = c[l];
                r(e.shapes, d);
              }
            else r(e.shapes, c);
          }
        }
        if (
          (this.isSkinnedMesh &&
            ((s.bindMode = this.bindMode),
            (s.bindMatrix = this.bindMatrix.toArray()),
            this.skeleton !== void 0 && (r(e.skeletons, this.skeleton), (s.skeleton = this.skeleton.uuid))),
          this.material !== void 0)
        )
          if (Array.isArray(this.material)) {
            let o = [];
            for (let c = 0, l = this.material.length; c < l; c++) o.push(r(e.materials, this.material[c]));
            s.material = o;
          } else s.material = r(e.materials, this.material);
        if (this.children.length > 0) {
          s.children = [];
          for (let o = 0; o < this.children.length; o++) s.children.push(this.children[o].toJSON(e).object);
        }
        if (this.animations.length > 0) {
          s.animations = [];
          for (let o = 0; o < this.animations.length; o++) {
            let c = this.animations[o];
            s.animations.push(r(e.animations, c));
          }
        }
        if (t) {
          let o = a(e.geometries),
            c = a(e.materials),
            l = a(e.textures),
            u = a(e.images),
            d = a(e.shapes),
            f = a(e.skeletons),
            p = a(e.animations),
            g = a(e.nodes);
          o.length > 0 && (n.geometries = o),
            c.length > 0 && (n.materials = c),
            l.length > 0 && (n.textures = l),
            u.length > 0 && (n.images = u),
            d.length > 0 && (n.shapes = d),
            f.length > 0 && (n.skeletons = f),
            p.length > 0 && (n.animations = p),
            g.length > 0 && (n.nodes = g);
        }
        return (n.object = s), n;
        function a(o) {
          let c = [];
          for (let l in o) {
            let u = o[l];
            delete u.metadata, c.push(u);
          }
          return c;
        }
      }
      clone(e) {
        return new this.constructor().copy(this, e);
      }
      copy(e, t = !0) {
        if (
          ((this.name = e.name),
          this.up.copy(e.up),
          this.position.copy(e.position),
          (this.rotation.order = e.rotation.order),
          this.quaternion.copy(e.quaternion),
          this.scale.copy(e.scale),
          this.matrix.copy(e.matrix),
          this.matrixWorld.copy(e.matrixWorld),
          (this.matrixAutoUpdate = e.matrixAutoUpdate),
          (this.matrixWorldAutoUpdate = e.matrixWorldAutoUpdate),
          (this.matrixWorldNeedsUpdate = e.matrixWorldNeedsUpdate),
          (this.layers.mask = e.layers.mask),
          (this.visible = e.visible),
          (this.castShadow = e.castShadow),
          (this.receiveShadow = e.receiveShadow),
          (this.frustumCulled = e.frustumCulled),
          (this.renderOrder = e.renderOrder),
          (this.animations = e.animations.slice()),
          (this.userData = JSON.parse(JSON.stringify(e.userData))),
          t === !0)
        )
          for (let n = 0; n < e.children.length; n++) {
            let s = e.children[n];
            this.add(s.clone());
          }
        return this;
      }
    };
  yt.DEFAULT_UP = new L(0, 1, 0);
  yt.DEFAULT_MATRIX_AUTO_UPDATE = !0;
  yt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE = !0;
  var Pn = new L(),
    ii = new L(),
    uc = new L(),
    si = new L(),
    ws = new L(),
    As = new L(),
    Yh = new L(),
    dc = new L(),
    fc = new L(),
    pc = new L(),
    mc = new ft(),
    gc = new ft(),
    _c = new ft(),
    Gn = class i {
      constructor(e = new L(), t = new L(), n = new L()) {
        (this.a = e), (this.b = t), (this.c = n);
      }
      static getNormal(e, t, n, s) {
        s.subVectors(n, t), Pn.subVectors(e, t), s.cross(Pn);
        let r = s.lengthSq();
        return r > 0 ? s.multiplyScalar(1 / Math.sqrt(r)) : s.set(0, 0, 0);
      }
      static getBarycoord(e, t, n, s, r) {
        Pn.subVectors(s, t), ii.subVectors(n, t), uc.subVectors(e, t);
        let a = Pn.dot(Pn),
          o = Pn.dot(ii),
          c = Pn.dot(uc),
          l = ii.dot(ii),
          u = ii.dot(uc),
          d = a * l - o * o;
        if (d === 0) return r.set(0, 0, 0), null;
        let f = 1 / d,
          p = (l * c - o * u) * f,
          g = (a * u - o * c) * f;
        return r.set(1 - p - g, g, p);
      }
      static containsPoint(e, t, n, s) {
        return this.getBarycoord(e, t, n, s, si) === null ? !1 : si.x >= 0 && si.y >= 0 && si.x + si.y <= 1;
      }
      static getInterpolation(e, t, n, s, r, a, o, c) {
        return this.getBarycoord(e, t, n, s, si) === null
          ? ((c.x = 0), (c.y = 0), "z" in c && (c.z = 0), "w" in c && (c.w = 0), null)
          : (c.setScalar(0), c.addScaledVector(r, si.x), c.addScaledVector(a, si.y), c.addScaledVector(o, si.z), c);
      }
      static getInterpolatedAttribute(e, t, n, s, r, a) {
        return (
          mc.setScalar(0),
          gc.setScalar(0),
          _c.setScalar(0),
          mc.fromBufferAttribute(e, t),
          gc.fromBufferAttribute(e, n),
          _c.fromBufferAttribute(e, s),
          a.setScalar(0),
          a.addScaledVector(mc, r.x),
          a.addScaledVector(gc, r.y),
          a.addScaledVector(_c, r.z),
          a
        );
      }
      static isFrontFacing(e, t, n, s) {
        return Pn.subVectors(n, t), ii.subVectors(e, t), Pn.cross(ii).dot(s) < 0;
      }
      set(e, t, n) {
        return this.a.copy(e), this.b.copy(t), this.c.copy(n), this;
      }
      setFromPointsAndIndices(e, t, n, s) {
        return this.a.copy(e[t]), this.b.copy(e[n]), this.c.copy(e[s]), this;
      }
      setFromAttributeAndIndices(e, t, n, s) {
        return this.a.fromBufferAttribute(e, t), this.b.fromBufferAttribute(e, n), this.c.fromBufferAttribute(e, s), this;
      }
      clone() {
        return new this.constructor().copy(this);
      }
      copy(e) {
        return this.a.copy(e.a), this.b.copy(e.b), this.c.copy(e.c), this;
      }
      getArea() {
        return Pn.subVectors(this.c, this.b), ii.subVectors(this.a, this.b), Pn.cross(ii).length() * 0.5;
      }
      getMidpoint(e) {
        return e
          .addVectors(this.a, this.b)
          .add(this.c)
          .multiplyScalar(1 / 3);
      }
      getNormal(e) {
        return i.getNormal(this.a, this.b, this.c, e);
      }
      getPlane(e) {
        return e.setFromCoplanarPoints(this.a, this.b, this.c);
      }
      getBarycoord(e, t) {
        return i.getBarycoord(e, this.a, this.b, this.c, t);
      }
      getInterpolation(e, t, n, s, r) {
        return i.getInterpolation(e, this.a, this.b, this.c, t, n, s, r);
      }
      containsPoint(e) {
        return i.containsPoint(e, this.a, this.b, this.c);
      }
      isFrontFacing(e) {
        return i.isFrontFacing(this.a, this.b, this.c, e);
      }
      intersectsBox(e) {
        return e.intersectsTriangle(this);
      }
      closestPointToPoint(e, t) {
        let n = this.a,
          s = this.b,
          r = this.c,
          a,
          o;
        ws.subVectors(s, n), As.subVectors(r, n), dc.subVectors(e, n);
        let c = ws.dot(dc),
          l = As.dot(dc);
        if (c <= 0 && l <= 0) return t.copy(n);
        fc.subVectors(e, s);
        let u = ws.dot(fc),
          d = As.dot(fc);
        if (u >= 0 && d <= u) return t.copy(s);
        let f = c * d - u * l;
        if (f <= 0 && c >= 0 && u <= 0) return (a = c / (c - u)), t.copy(n).addScaledVector(ws, a);
        pc.subVectors(e, r);
        let p = ws.dot(pc),
          g = As.dot(pc);
        if (g >= 0 && p <= g) return t.copy(r);
        let x = p * l - c * g;
        if (x <= 0 && l >= 0 && g <= 0) return (o = l / (l - g)), t.copy(n).addScaledVector(As, o);
        let m = u * g - p * d;
        if (m <= 0 && d - u >= 0 && p - g >= 0)
          return Yh.subVectors(r, s), (o = (d - u) / (d - u + (p - g))), t.copy(s).addScaledVector(Yh, o);
        let h = 1 / (m + x + f);
        return (a = x * h), (o = f * h), t.copy(n).addScaledVector(ws, a).addScaledVector(As, o);
      }
      equals(e) {
        return e.a.equals(this.a) && e.b.equals(this.b) && e.c.equals(this.c);
      }
    },
    sd = {
      aliceblue: 15792383,
      antiquewhite: 16444375,
      aqua: 65535,
      aquamarine: 8388564,
      azure: 15794175,
      beige: 16119260,
      bisque: 16770244,
      black: 0,
      blanchedalmond: 16772045,
      blue: 255,
      blueviolet: 9055202,
      brown: 10824234,
      burlywood: 14596231,
      cadetblue: 6266528,
      chartreuse: 8388352,
      chocolate: 13789470,
      coral: 16744272,
      cornflowerblue: 6591981,
      cornsilk: 16775388,
      crimson: 14423100,
      cyan: 65535,
      darkblue: 139,
      darkcyan: 35723,
      darkgoldenrod: 12092939,
      darkgray: 11119017,
      darkgreen: 25600,
      darkgrey: 11119017,
      darkkhaki: 12433259,
      darkmagenta: 9109643,
      darkolivegreen: 5597999,
      darkorange: 16747520,
      darkorchid: 10040012,
      darkred: 9109504,
      darksalmon: 15308410,
      darkseagreen: 9419919,
      darkslateblue: 4734347,
      darkslategray: 3100495,
      darkslategrey: 3100495,
      darkturquoise: 52945,
      darkviolet: 9699539,
      deeppink: 16716947,
      deepskyblue: 49151,
      dimgray: 6908265,
      dimgrey: 6908265,
      dodgerblue: 2003199,
      firebrick: 11674146,
      floralwhite: 16775920,
      forestgreen: 2263842,
      fuchsia: 16711935,
      gainsboro: 14474460,
      ghostwhite: 16316671,
      gold: 16766720,
      goldenrod: 14329120,
      gray: 8421504,
      green: 32768,
      greenyellow: 11403055,
      grey: 8421504,
      honeydew: 15794160,
      hotpink: 16738740,
      indianred: 13458524,
      indigo: 4915330,
      ivory: 16777200,
      khaki: 15787660,
      lavender: 15132410,
      lavenderblush: 16773365,
      lawngreen: 8190976,
      lemonchiffon: 16775885,
      lightblue: 11393254,
      lightcoral: 15761536,
      lightcyan: 14745599,
      lightgoldenrodyellow: 16448210,
      lightgray: 13882323,
      lightgreen: 9498256,
      lightgrey: 13882323,
      lightpink: 16758465,
      lightsalmon: 16752762,
      lightseagreen: 2142890,
      lightskyblue: 8900346,
      lightslategray: 7833753,
      lightslategrey: 7833753,
      lightsteelblue: 11584734,
      lightyellow: 16777184,
      lime: 65280,
      limegreen: 3329330,
      linen: 16445670,
      magenta: 16711935,
      maroon: 8388608,
      mediumaquamarine: 6737322,
      mediumblue: 205,
      mediumorchid: 12211667,
      mediumpurple: 9662683,
      mediumseagreen: 3978097,
      mediumslateblue: 8087790,
      mediumspringgreen: 64154,
      mediumturquoise: 4772300,
      mediumvioletred: 13047173,
      midnightblue: 1644912,
      mintcream: 16121850,
      mistyrose: 16770273,
      moccasin: 16770229,
      navajowhite: 16768685,
      navy: 128,
      oldlace: 16643558,
      olive: 8421376,
      olivedrab: 7048739,
      orange: 16753920,
      orangered: 16729344,
      orchid: 14315734,
      palegoldenrod: 15657130,
      palegreen: 10025880,
      paleturquoise: 11529966,
      palevioletred: 14381203,
      papayawhip: 16773077,
      peachpuff: 16767673,
      peru: 13468991,
      pink: 16761035,
      plum: 14524637,
      powderblue: 11591910,
      purple: 8388736,
      rebeccapurple: 6697881,
      red: 16711680,
      rosybrown: 12357519,
      royalblue: 4286945,
      saddlebrown: 9127187,
      salmon: 16416882,
      sandybrown: 16032864,
      seagreen: 3050327,
      seashell: 16774638,
      sienna: 10506797,
      silver: 12632256,
      skyblue: 8900331,
      slateblue: 6970061,
      slategray: 7372944,
      slategrey: 7372944,
      snow: 16775930,
      springgreen: 65407,
      steelblue: 4620980,
      tan: 13808780,
      teal: 32896,
      thistle: 14204888,
      tomato: 16737095,
      turquoise: 4251856,
      violet: 15631086,
      wheat: 16113331,
      white: 16777215,
      whitesmoke: 16119285,
      yellow: 16776960,
      yellowgreen: 10145074,
    },
    Ti = { h: 0, s: 0, l: 0 },
    Ia = { h: 0, s: 0, l: 0 };
  function xc(i, e, t) {
    return (
      t < 0 && (t += 1), t > 1 && (t -= 1), t < 1 / 6 ? i + (e - i) * 6 * t : t < 1 / 2 ? e : t < 2 / 3 ? i + (e - i) * 6 * (2 / 3 - t) : i
    );
  }
  var $e = class {
      constructor(e, t, n) {
        return (this.isColor = !0), (this.r = 1), (this.g = 1), (this.b = 1), this.set(e, t, n);
      }
      set(e, t, n) {
        if (t === void 0 && n === void 0) {
          let s = e;
          s && s.isColor ? this.copy(s) : typeof s == "number" ? this.setHex(s) : typeof s == "string" && this.setStyle(s);
        } else this.setRGB(e, t, n);
        return this;
      }
      setScalar(e) {
        return (this.r = e), (this.g = e), (this.b = e), this;
      }
      setHex(e, t = jt) {
        return (
          (e = Math.floor(e)),
          (this.r = ((e >> 16) & 255) / 255),
          (this.g = ((e >> 8) & 255) / 255),
          (this.b = (e & 255) / 255),
          lt.colorSpaceToWorking(this, t),
          this
        );
      }
      setRGB(e, t, n, s = lt.workingColorSpace) {
        return (this.r = e), (this.g = t), (this.b = n), lt.colorSpaceToWorking(this, s), this;
      }
      setHSL(e, t, n, s = lt.workingColorSpace) {
        if (((e = Qc(e, 1)), (t = nt(t, 0, 1)), (n = nt(n, 0, 1)), t === 0)) this.r = this.g = this.b = n;
        else {
          let r = n <= 0.5 ? n * (1 + t) : n + t - n * t,
            a = 2 * n - r;
          (this.r = xc(a, r, e + 1 / 3)), (this.g = xc(a, r, e)), (this.b = xc(a, r, e - 1 / 3));
        }
        return lt.colorSpaceToWorking(this, s), this;
      }
      setStyle(e, t = jt) {
        function n(r) {
          r !== void 0 && parseFloat(r) < 1 && console.warn("THREE.Color: Alpha component of " + e + " will be ignored.");
        }
        let s;
        if ((s = /^(\w+)\(([^\)]*)\)/.exec(e))) {
          let r,
            a = s[1],
            o = s[2];
          switch (a) {
            case "rgb":
            case "rgba":
              if ((r = /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o)))
                return (
                  n(r[4]),
                  this.setRGB(
                    Math.min(255, parseInt(r[1], 10)) / 255,
                    Math.min(255, parseInt(r[2], 10)) / 255,
                    Math.min(255, parseInt(r[3], 10)) / 255,
                    t,
                  )
                );
              if ((r = /^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o)))
                return (
                  n(r[4]),
                  this.setRGB(
                    Math.min(100, parseInt(r[1], 10)) / 100,
                    Math.min(100, parseInt(r[2], 10)) / 100,
                    Math.min(100, parseInt(r[3], 10)) / 100,
                    t,
                  )
                );
              break;
            case "hsl":
            case "hsla":
              if ((r = /^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o)))
                return n(r[4]), this.setHSL(parseFloat(r[1]) / 360, parseFloat(r[2]) / 100, parseFloat(r[3]) / 100, t);
              break;
            default:
              console.warn("THREE.Color: Unknown color model " + e);
          }
        } else if ((s = /^\#([A-Fa-f\d]+)$/.exec(e))) {
          let r = s[1],
            a = r.length;
          if (a === 3)
            return this.setRGB(parseInt(r.charAt(0), 16) / 15, parseInt(r.charAt(1), 16) / 15, parseInt(r.charAt(2), 16) / 15, t);
          if (a === 6) return this.setHex(parseInt(r, 16), t);
          console.warn("THREE.Color: Invalid hex color " + e);
        } else if (e && e.length > 0) return this.setColorName(e, t);
        return this;
      }
      setColorName(e, t = jt) {
        let n = sd[e.toLowerCase()];
        return n !== void 0 ? this.setHex(n, t) : console.warn("THREE.Color: Unknown color " + e), this;
      }
      clone() {
        return new this.constructor(this.r, this.g, this.b);
      }
      copy(e) {
        return (this.r = e.r), (this.g = e.g), (this.b = e.b), this;
      }
      copySRGBToLinear(e) {
        return (this.r = ai(e.r)), (this.g = ai(e.g)), (this.b = ai(e.b)), this;
      }
      copyLinearToSRGB(e) {
        return (this.r = Bs(e.r)), (this.g = Bs(e.g)), (this.b = Bs(e.b)), this;
      }
      convertSRGBToLinear() {
        return this.copySRGBToLinear(this), this;
      }
      convertLinearToSRGB() {
        return this.copyLinearToSRGB(this), this;
      }
      getHex(e = jt) {
        return (
          lt.workingToColorSpace($t.copy(this), e),
          Math.round(nt($t.r * 255, 0, 255)) * 65536 + Math.round(nt($t.g * 255, 0, 255)) * 256 + Math.round(nt($t.b * 255, 0, 255))
        );
      }
      getHexString(e = jt) {
        return ("000000" + this.getHex(e).toString(16)).slice(-6);
      }
      getHSL(e, t = lt.workingColorSpace) {
        lt.workingToColorSpace($t.copy(this), t);
        let n = $t.r,
          s = $t.g,
          r = $t.b,
          a = Math.max(n, s, r),
          o = Math.min(n, s, r),
          c,
          l,
          u = (o + a) / 2;
        if (o === a) (c = 0), (l = 0);
        else {
          let d = a - o;
          switch (((l = u <= 0.5 ? d / (a + o) : d / (2 - a - o)), a)) {
            case n:
              c = (s - r) / d + (s < r ? 6 : 0);
              break;
            case s:
              c = (r - n) / d + 2;
              break;
            case r:
              c = (n - s) / d + 4;
              break;
          }
          c /= 6;
        }
        return (e.h = c), (e.s = l), (e.l = u), e;
      }
      getRGB(e, t = lt.workingColorSpace) {
        return lt.workingToColorSpace($t.copy(this), t), (e.r = $t.r), (e.g = $t.g), (e.b = $t.b), e;
      }
      getStyle(e = jt) {
        lt.workingToColorSpace($t.copy(this), e);
        let t = $t.r,
          n = $t.g,
          s = $t.b;
        return e !== jt
          ? `color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`
          : `rgb(${Math.round(t * 255)},${Math.round(n * 255)},${Math.round(s * 255)})`;
      }
      offsetHSL(e, t, n) {
        return this.getHSL(Ti), this.setHSL(Ti.h + e, Ti.s + t, Ti.l + n);
      }
      add(e) {
        return (this.r += e.r), (this.g += e.g), (this.b += e.b), this;
      }
      addColors(e, t) {
        return (this.r = e.r + t.r), (this.g = e.g + t.g), (this.b = e.b + t.b), this;
      }
      addScalar(e) {
        return (this.r += e), (this.g += e), (this.b += e), this;
      }
      sub(e) {
        return (this.r = Math.max(0, this.r - e.r)), (this.g = Math.max(0, this.g - e.g)), (this.b = Math.max(0, this.b - e.b)), this;
      }
      multiply(e) {
        return (this.r *= e.r), (this.g *= e.g), (this.b *= e.b), this;
      }
      multiplyScalar(e) {
        return (this.r *= e), (this.g *= e), (this.b *= e), this;
      }
      lerp(e, t) {
        return (this.r += (e.r - this.r) * t), (this.g += (e.g - this.g) * t), (this.b += (e.b - this.b) * t), this;
      }
      lerpColors(e, t, n) {
        return (this.r = e.r + (t.r - e.r) * n), (this.g = e.g + (t.g - e.g) * n), (this.b = e.b + (t.b - e.b) * n), this;
      }
      lerpHSL(e, t) {
        this.getHSL(Ti), e.getHSL(Ia);
        let n = Pr(Ti.h, Ia.h, t),
          s = Pr(Ti.s, Ia.s, t),
          r = Pr(Ti.l, Ia.l, t);
        return this.setHSL(n, s, r), this;
      }
      setFromVector3(e) {
        return (this.r = e.x), (this.g = e.y), (this.b = e.z), this;
      }
      applyMatrix3(e) {
        let t = this.r,
          n = this.g,
          s = this.b,
          r = e.elements;
        return (
          (this.r = r[0] * t + r[3] * n + r[6] * s),
          (this.g = r[1] * t + r[4] * n + r[7] * s),
          (this.b = r[2] * t + r[5] * n + r[8] * s),
          this
        );
      }
      equals(e) {
        return e.r === this.r && e.g === this.g && e.b === this.b;
      }
      fromArray(e, t = 0) {
        return (this.r = e[t]), (this.g = e[t + 1]), (this.b = e[t + 2]), this;
      }
      toArray(e = [], t = 0) {
        return (e[t] = this.r), (e[t + 1] = this.g), (e[t + 2] = this.b), e;
      }
      fromBufferAttribute(e, t) {
        return (this.r = e.getX(t)), (this.g = e.getY(t)), (this.b = e.getZ(t)), this;
      }
      toJSON() {
        return this.getHex();
      }
      *[Symbol.iterator]() {
        yield this.r, yield this.g, yield this.b;
      }
    },
    $t = new $e();
  $e.NAMES = sd;
  var zf = 0,
    Tn = class extends Wn {
      constructor() {
        super(),
          (this.isMaterial = !0),
          Object.defineProperty(this, "id", { value: zf++ }),
          (this.uuid = ri()),
          (this.name = ""),
          (this.type = "Material"),
          (this.blending = oi),
          (this.side = Ln),
          (this.vertexColors = !1),
          (this.opacity = 1),
          (this.transparent = !1),
          (this.alphaHash = !1),
          (this.blendSrc = no),
          (this.blendDst = io),
          (this.blendEquation = Ai),
          (this.blendSrcAlpha = null),
          (this.blendDstAlpha = null),
          (this.blendEquationAlpha = null),
          (this.blendColor = new $e(0, 0, 0)),
          (this.blendAlpha = 0),
          (this.depthFunc = Zi),
          (this.depthTest = !0),
          (this.depthWrite = !0),
          (this.stencilWriteMask = 255),
          (this.stencilFunc = Lc),
          (this.stencilRef = 0),
          (this.stencilFuncMask = 255),
          (this.stencilFail = Yi),
          (this.stencilZFail = Yi),
          (this.stencilZPass = Yi),
          (this.stencilWrite = !1),
          (this.clippingPlanes = null),
          (this.clipIntersection = !1),
          (this.clipShadows = !1),
          (this.shadowSide = null),
          (this.colorWrite = !0),
          (this.precision = null),
          (this.polygonOffset = !1),
          (this.polygonOffsetFactor = 0),
          (this.polygonOffsetUnits = 0),
          (this.dithering = !1),
          (this.alphaToCoverage = !1),
          (this.premultipliedAlpha = !1),
          (this.forceSinglePass = !1),
          (this.allowOverride = !0),
          (this.visible = !0),
          (this.toneMapped = !0),
          (this.userData = {}),
          (this.version = 0),
          (this._alphaTest = 0);
      }
      get alphaTest() {
        return this._alphaTest;
      }
      set alphaTest(e) {
        this._alphaTest > 0 != e > 0 && this.version++, (this._alphaTest = e);
      }
      onBeforeRender() {}
      onBeforeCompile() {}
      customProgramCacheKey() {
        return this.onBeforeCompile.toString();
      }
      setValues(e) {
        if (e !== void 0)
          for (let t in e) {
            let n = e[t];
            if (n === void 0) {
              console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);
              continue;
            }
            let s = this[t];
            if (s === void 0) {
              console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);
              continue;
            }
            s && s.isColor ? s.set(n) : s && s.isVector3 && n && n.isVector3 ? s.copy(n) : (this[t] = n);
          }
      }
      toJSON(e) {
        let t = e === void 0 || typeof e == "string";
        t && (e = { textures: {}, images: {} });
        let n = { metadata: { version: 4.7, type: "Material", generator: "Material.toJSON" } };
        (n.uuid = this.uuid),
          (n.type = this.type),
          this.name !== "" && (n.name = this.name),
          this.color && this.color.isColor && (n.color = this.color.getHex()),
          this.roughness !== void 0 && (n.roughness = this.roughness),
          this.metalness !== void 0 && (n.metalness = this.metalness),
          this.sheen !== void 0 && (n.sheen = this.sheen),
          this.sheenColor && this.sheenColor.isColor && (n.sheenColor = this.sheenColor.getHex()),
          this.sheenRoughness !== void 0 && (n.sheenRoughness = this.sheenRoughness),
          this.emissive && this.emissive.isColor && (n.emissive = this.emissive.getHex()),
          this.emissiveIntensity !== void 0 && this.emissiveIntensity !== 1 && (n.emissiveIntensity = this.emissiveIntensity),
          this.specular && this.specular.isColor && (n.specular = this.specular.getHex()),
          this.specularIntensity !== void 0 && (n.specularIntensity = this.specularIntensity),
          this.specularColor && this.specularColor.isColor && (n.specularColor = this.specularColor.getHex()),
          this.shininess !== void 0 && (n.shininess = this.shininess),
          this.clearcoat !== void 0 && (n.clearcoat = this.clearcoat),
          this.clearcoatRoughness !== void 0 && (n.clearcoatRoughness = this.clearcoatRoughness),
          this.clearcoatMap && this.clearcoatMap.isTexture && (n.clearcoatMap = this.clearcoatMap.toJSON(e).uuid),
          this.clearcoatRoughnessMap &&
            this.clearcoatRoughnessMap.isTexture &&
            (n.clearcoatRoughnessMap = this.clearcoatRoughnessMap.toJSON(e).uuid),
          this.clearcoatNormalMap &&
            this.clearcoatNormalMap.isTexture &&
            ((n.clearcoatNormalMap = this.clearcoatNormalMap.toJSON(e).uuid),
            (n.clearcoatNormalScale = this.clearcoatNormalScale.toArray())),
          this.sheenColorMap && this.sheenColorMap.isTexture && (n.sheenColorMap = this.sheenColorMap.toJSON(e).uuid),
          this.sheenRoughnessMap && this.sheenRoughnessMap.isTexture && (n.sheenRoughnessMap = this.sheenRoughnessMap.toJSON(e).uuid),
          this.dispersion !== void 0 && (n.dispersion = this.dispersion),
          this.iridescence !== void 0 && (n.iridescence = this.iridescence),
          this.iridescenceIOR !== void 0 && (n.iridescenceIOR = this.iridescenceIOR),
          this.iridescenceThicknessRange !== void 0 && (n.iridescenceThicknessRange = this.iridescenceThicknessRange),
          this.iridescenceMap && this.iridescenceMap.isTexture && (n.iridescenceMap = this.iridescenceMap.toJSON(e).uuid),
          this.iridescenceThicknessMap &&
            this.iridescenceThicknessMap.isTexture &&
            (n.iridescenceThicknessMap = this.iridescenceThicknessMap.toJSON(e).uuid),
          this.anisotropy !== void 0 && (n.anisotropy = this.anisotropy),
          this.anisotropyRotation !== void 0 && (n.anisotropyRotation = this.anisotropyRotation),
          this.anisotropyMap && this.anisotropyMap.isTexture && (n.anisotropyMap = this.anisotropyMap.toJSON(e).uuid),
          this.map && this.map.isTexture && (n.map = this.map.toJSON(e).uuid),
          this.matcap && this.matcap.isTexture && (n.matcap = this.matcap.toJSON(e).uuid),
          this.alphaMap && this.alphaMap.isTexture && (n.alphaMap = this.alphaMap.toJSON(e).uuid),
          this.lightMap &&
            this.lightMap.isTexture &&
            ((n.lightMap = this.lightMap.toJSON(e).uuid), (n.lightMapIntensity = this.lightMapIntensity)),
          this.aoMap && this.aoMap.isTexture && ((n.aoMap = this.aoMap.toJSON(e).uuid), (n.aoMapIntensity = this.aoMapIntensity)),
          this.bumpMap && this.bumpMap.isTexture && ((n.bumpMap = this.bumpMap.toJSON(e).uuid), (n.bumpScale = this.bumpScale)),
          this.normalMap &&
            this.normalMap.isTexture &&
            ((n.normalMap = this.normalMap.toJSON(e).uuid),
            (n.normalMapType = this.normalMapType),
            (n.normalScale = this.normalScale.toArray())),
          this.displacementMap &&
            this.displacementMap.isTexture &&
            ((n.displacementMap = this.displacementMap.toJSON(e).uuid),
            (n.displacementScale = this.displacementScale),
            (n.displacementBias = this.displacementBias)),
          this.roughnessMap && this.roughnessMap.isTexture && (n.roughnessMap = this.roughnessMap.toJSON(e).uuid),
          this.metalnessMap && this.metalnessMap.isTexture && (n.metalnessMap = this.metalnessMap.toJSON(e).uuid),
          this.emissiveMap && this.emissiveMap.isTexture && (n.emissiveMap = this.emissiveMap.toJSON(e).uuid),
          this.specularMap && this.specularMap.isTexture && (n.specularMap = this.specularMap.toJSON(e).uuid),
          this.specularIntensityMap &&
            this.specularIntensityMap.isTexture &&
            (n.specularIntensityMap = this.specularIntensityMap.toJSON(e).uuid),
          this.specularColorMap && this.specularColorMap.isTexture && (n.specularColorMap = this.specularColorMap.toJSON(e).uuid),
          this.envMap &&
            this.envMap.isTexture &&
            ((n.envMap = this.envMap.toJSON(e).uuid), this.combine !== void 0 && (n.combine = this.combine)),
          this.envMapRotation !== void 0 && (n.envMapRotation = this.envMapRotation.toArray()),
          this.envMapIntensity !== void 0 && (n.envMapIntensity = this.envMapIntensity),
          this.reflectivity !== void 0 && (n.reflectivity = this.reflectivity),
          this.refractionRatio !== void 0 && (n.refractionRatio = this.refractionRatio),
          this.gradientMap && this.gradientMap.isTexture && (n.gradientMap = this.gradientMap.toJSON(e).uuid),
          this.transmission !== void 0 && (n.transmission = this.transmission),
          this.transmissionMap && this.transmissionMap.isTexture && (n.transmissionMap = this.transmissionMap.toJSON(e).uuid),
          this.thickness !== void 0 && (n.thickness = this.thickness),
          this.thicknessMap && this.thicknessMap.isTexture && (n.thicknessMap = this.thicknessMap.toJSON(e).uuid),
          this.attenuationDistance !== void 0 && this.attenuationDistance !== 1 / 0 && (n.attenuationDistance = this.attenuationDistance),
          this.attenuationColor !== void 0 && (n.attenuationColor = this.attenuationColor.getHex()),
          this.size !== void 0 && (n.size = this.size),
          this.shadowSide !== null && (n.shadowSide = this.shadowSide),
          this.sizeAttenuation !== void 0 && (n.sizeAttenuation = this.sizeAttenuation),
          this.blending !== oi && (n.blending = this.blending),
          this.side !== Ln && (n.side = this.side),
          this.vertexColors === !0 && (n.vertexColors = !0),
          this.opacity < 1 && (n.opacity = this.opacity),
          this.transparent === !0 && (n.transparent = !0),
          this.blendSrc !== no && (n.blendSrc = this.blendSrc),
          this.blendDst !== io && (n.blendDst = this.blendDst),
          this.blendEquation !== Ai && (n.blendEquation = this.blendEquation),
          this.blendSrcAlpha !== null && (n.blendSrcAlpha = this.blendSrcAlpha),
          this.blendDstAlpha !== null && (n.blendDstAlpha = this.blendDstAlpha),
          this.blendEquationAlpha !== null && (n.blendEquationAlpha = this.blendEquationAlpha),
          this.blendColor && this.blendColor.isColor && (n.blendColor = this.blendColor.getHex()),
          this.blendAlpha !== 0 && (n.blendAlpha = this.blendAlpha),
          this.depthFunc !== Zi && (n.depthFunc = this.depthFunc),
          this.depthTest === !1 && (n.depthTest = this.depthTest),
          this.depthWrite === !1 && (n.depthWrite = this.depthWrite),
          this.colorWrite === !1 && (n.colorWrite = this.colorWrite),
          this.stencilWriteMask !== 255 && (n.stencilWriteMask = this.stencilWriteMask),
          this.stencilFunc !== Lc && (n.stencilFunc = this.stencilFunc),
          this.stencilRef !== 0 && (n.stencilRef = this.stencilRef),
          this.stencilFuncMask !== 255 && (n.stencilFuncMask = this.stencilFuncMask),
          this.stencilFail !== Yi && (n.stencilFail = this.stencilFail),
          this.stencilZFail !== Yi && (n.stencilZFail = this.stencilZFail),
          this.stencilZPass !== Yi && (n.stencilZPass = this.stencilZPass),
          this.stencilWrite === !0 && (n.stencilWrite = this.stencilWrite),
          this.rotation !== void 0 && this.rotation !== 0 && (n.rotation = this.rotation),
          this.polygonOffset === !0 && (n.polygonOffset = !0),
          this.polygonOffsetFactor !== 0 && (n.polygonOffsetFactor = this.polygonOffsetFactor),
          this.polygonOffsetUnits !== 0 && (n.polygonOffsetUnits = this.polygonOffsetUnits),
          this.linewidth !== void 0 && this.linewidth !== 1 && (n.linewidth = this.linewidth),
          this.dashSize !== void 0 && (n.dashSize = this.dashSize),
          this.gapSize !== void 0 && (n.gapSize = this.gapSize),
          this.scale !== void 0 && (n.scale = this.scale),
          this.dithering === !0 && (n.dithering = !0),
          this.alphaTest > 0 && (n.alphaTest = this.alphaTest),
          this.alphaHash === !0 && (n.alphaHash = !0),
          this.alphaToCoverage === !0 && (n.alphaToCoverage = !0),
          this.premultipliedAlpha === !0 && (n.premultipliedAlpha = !0),
          this.forceSinglePass === !0 && (n.forceSinglePass = !0),
          this.wireframe === !0 && (n.wireframe = !0),
          this.wireframeLinewidth > 1 && (n.wireframeLinewidth = this.wireframeLinewidth),
          this.wireframeLinecap !== "round" && (n.wireframeLinecap = this.wireframeLinecap),
          this.wireframeLinejoin !== "round" && (n.wireframeLinejoin = this.wireframeLinejoin),
          this.flatShading === !0 && (n.flatShading = !0),
          this.visible === !1 && (n.visible = !1),
          this.toneMapped === !1 && (n.toneMapped = !1),
          this.fog === !1 && (n.fog = !1),
          Object.keys(this.userData).length > 0 && (n.userData = this.userData);
        function s(r) {
          let a = [];
          for (let o in r) {
            let c = r[o];
            delete c.metadata, a.push(c);
          }
          return a;
        }
        if (t) {
          let r = s(e.textures),
            a = s(e.images);
          r.length > 0 && (n.textures = r), a.length > 0 && (n.images = a);
        }
        return n;
      }
      clone() {
        return new this.constructor().copy(this);
      }
      copy(e) {
        (this.name = e.name),
          (this.blending = e.blending),
          (this.side = e.side),
          (this.vertexColors = e.vertexColors),
          (this.opacity = e.opacity),
          (this.transparent = e.transparent),
          (this.blendSrc = e.blendSrc),
          (this.blendDst = e.blendDst),
          (this.blendEquation = e.blendEquation),
          (this.blendSrcAlpha = e.blendSrcAlpha),
          (this.blendDstAlpha = e.blendDstAlpha),
          (this.blendEquationAlpha = e.blendEquationAlpha),
          this.blendColor.copy(e.blendColor),
          (this.blendAlpha = e.blendAlpha),
          (this.depthFunc = e.depthFunc),
          (this.depthTest = e.depthTest),
          (this.depthWrite = e.depthWrite),
          (this.stencilWriteMask = e.stencilWriteMask),
          (this.stencilFunc = e.stencilFunc),
          (this.stencilRef = e.stencilRef),
          (this.stencilFuncMask = e.stencilFuncMask),
          (this.stencilFail = e.stencilFail),
          (this.stencilZFail = e.stencilZFail),
          (this.stencilZPass = e.stencilZPass),
          (this.stencilWrite = e.stencilWrite);
        let t = e.clippingPlanes,
          n = null;
        if (t !== null) {
          let s = t.length;
          n = new Array(s);
          for (let r = 0; r !== s; ++r) n[r] = t[r].clone();
        }
        return (
          (this.clippingPlanes = n),
          (this.clipIntersection = e.clipIntersection),
          (this.clipShadows = e.clipShadows),
          (this.shadowSide = e.shadowSide),
          (this.colorWrite = e.colorWrite),
          (this.precision = e.precision),
          (this.polygonOffset = e.polygonOffset),
          (this.polygonOffsetFactor = e.polygonOffsetFactor),
          (this.polygonOffsetUnits = e.polygonOffsetUnits),
          (this.dithering = e.dithering),
          (this.alphaTest = e.alphaTest),
          (this.alphaHash = e.alphaHash),
          (this.alphaToCoverage = e.alphaToCoverage),
          (this.premultipliedAlpha = e.premultipliedAlpha),
          (this.forceSinglePass = e.forceSinglePass),
          (this.visible = e.visible),
          (this.toneMapped = e.toneMapped),
          (this.userData = JSON.parse(JSON.stringify(e.userData))),
          this
        );
      }
      dispose() {
        this.dispatchEvent({ type: "dispose" });
      }
      set needsUpdate(e) {
        e === !0 && this.version++;
      }
    },
    Pt = class extends Tn {
      constructor(e) {
        super(),
          (this.isMeshBasicMaterial = !0),
          (this.type = "MeshBasicMaterial"),
          (this.color = new $e(16777215)),
          (this.map = null),
          (this.lightMap = null),
          (this.lightMapIntensity = 1),
          (this.aoMap = null),
          (this.aoMapIntensity = 1),
          (this.specularMap = null),
          (this.alphaMap = null),
          (this.envMap = null),
          (this.envMapRotation = new bn()),
          (this.combine = qo),
          (this.reflectivity = 1),
          (this.refractionRatio = 0.98),
          (this.wireframe = !1),
          (this.wireframeLinewidth = 1),
          (this.wireframeLinecap = "round"),
          (this.wireframeLinejoin = "round"),
          (this.fog = !0),
          this.setValues(e);
      }
      copy(e) {
        return (
          super.copy(e),
          this.color.copy(e.color),
          (this.map = e.map),
          (this.lightMap = e.lightMap),
          (this.lightMapIntensity = e.lightMapIntensity),
          (this.aoMap = e.aoMap),
          (this.aoMapIntensity = e.aoMapIntensity),
          (this.specularMap = e.specularMap),
          (this.alphaMap = e.alphaMap),
          (this.envMap = e.envMap),
          this.envMapRotation.copy(e.envMapRotation),
          (this.combine = e.combine),
          (this.reflectivity = e.reflectivity),
          (this.refractionRatio = e.refractionRatio),
          (this.wireframe = e.wireframe),
          (this.wireframeLinewidth = e.wireframeLinewidth),
          (this.wireframeLinecap = e.wireframeLinecap),
          (this.wireframeLinejoin = e.wireframeLinejoin),
          (this.fog = e.fog),
          this
        );
      }
    };
  var Lt = new L(),
    Fa = new Pe(),
    kf = 0,
    qt = class {
      constructor(e, t, n = !1) {
        if (Array.isArray(e)) throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");
        (this.isBufferAttribute = !0),
          Object.defineProperty(this, "id", { value: kf++ }),
          (this.name = ""),
          (this.array = e),
          (this.itemSize = t),
          (this.count = e !== void 0 ? e.length / t : 0),
          (this.normalized = n),
          (this.usage = ao),
          (this.updateRanges = []),
          (this.gpuType = On),
          (this.version = 0);
      }
      onUploadCallback() {}
      set needsUpdate(e) {
        e === !0 && this.version++;
      }
      setUsage(e) {
        return (this.usage = e), this;
      }
      addUpdateRange(e, t) {
        this.updateRanges.push({ start: e, count: t });
      }
      clearUpdateRanges() {
        this.updateRanges.length = 0;
      }
      copy(e) {
        return (
          (this.name = e.name),
          (this.array = new e.array.constructor(e.array)),
          (this.itemSize = e.itemSize),
          (this.count = e.count),
          (this.normalized = e.normalized),
          (this.usage = e.usage),
          (this.gpuType = e.gpuType),
          this
        );
      }
      copyAt(e, t, n) {
        (e *= this.itemSize), (n *= t.itemSize);
        for (let s = 0, r = this.itemSize; s < r; s++) this.array[e + s] = t.array[n + s];
        return this;
      }
      copyArray(e) {
        return this.array.set(e), this;
      }
      applyMatrix3(e) {
        if (this.itemSize === 2)
          for (let t = 0, n = this.count; t < n; t++) Fa.fromBufferAttribute(this, t), Fa.applyMatrix3(e), this.setXY(t, Fa.x, Fa.y);
        else if (this.itemSize === 3)
          for (let t = 0, n = this.count; t < n; t++) Lt.fromBufferAttribute(this, t), Lt.applyMatrix3(e), this.setXYZ(t, Lt.x, Lt.y, Lt.z);
        return this;
      }
      applyMatrix4(e) {
        for (let t = 0, n = this.count; t < n; t++) Lt.fromBufferAttribute(this, t), Lt.applyMatrix4(e), this.setXYZ(t, Lt.x, Lt.y, Lt.z);
        return this;
      }
      applyNormalMatrix(e) {
        for (let t = 0, n = this.count; t < n; t++)
          Lt.fromBufferAttribute(this, t), Lt.applyNormalMatrix(e), this.setXYZ(t, Lt.x, Lt.y, Lt.z);
        return this;
      }
      transformDirection(e) {
        for (let t = 0, n = this.count; t < n; t++)
          Lt.fromBufferAttribute(this, t), Lt.transformDirection(e), this.setXYZ(t, Lt.x, Lt.y, Lt.z);
        return this;
      }
      set(e, t = 0) {
        return this.array.set(e, t), this;
      }
      getComponent(e, t) {
        let n = this.array[e * this.itemSize + t];
        return this.normalized && (n = In(n, this.array)), n;
      }
      setComponent(e, t, n) {
        return this.normalized && (n = dt(n, this.array)), (this.array[e * this.itemSize + t] = n), this;
      }
      getX(e) {
        let t = this.array[e * this.itemSize];
        return this.normalized && (t = In(t, this.array)), t;
      }
      setX(e, t) {
        return this.normalized && (t = dt(t, this.array)), (this.array[e * this.itemSize] = t), this;
      }
      getY(e) {
        let t = this.array[e * this.itemSize + 1];
        return this.normalized && (t = In(t, this.array)), t;
      }
      setY(e, t) {
        return this.normalized && (t = dt(t, this.array)), (this.array[e * this.itemSize + 1] = t), this;
      }
      getZ(e) {
        let t = this.array[e * this.itemSize + 2];
        return this.normalized && (t = In(t, this.array)), t;
      }
      setZ(e, t) {
        return this.normalized && (t = dt(t, this.array)), (this.array[e * this.itemSize + 2] = t), this;
      }
      getW(e) {
        let t = this.array[e * this.itemSize + 3];
        return this.normalized && (t = In(t, this.array)), t;
      }
      setW(e, t) {
        return this.normalized && (t = dt(t, this.array)), (this.array[e * this.itemSize + 3] = t), this;
      }
      setXY(e, t, n) {
        return (
          (e *= this.itemSize),
          this.normalized && ((t = dt(t, this.array)), (n = dt(n, this.array))),
          (this.array[e + 0] = t),
          (this.array[e + 1] = n),
          this
        );
      }
      setXYZ(e, t, n, s) {
        return (
          (e *= this.itemSize),
          this.normalized && ((t = dt(t, this.array)), (n = dt(n, this.array)), (s = dt(s, this.array))),
          (this.array[e + 0] = t),
          (this.array[e + 1] = n),
          (this.array[e + 2] = s),
          this
        );
      }
      setXYZW(e, t, n, s, r) {
        return (
          (e *= this.itemSize),
          this.normalized && ((t = dt(t, this.array)), (n = dt(n, this.array)), (s = dt(s, this.array)), (r = dt(r, this.array))),
          (this.array[e + 0] = t),
          (this.array[e + 1] = n),
          (this.array[e + 2] = s),
          (this.array[e + 3] = r),
          this
        );
      }
      onUpload(e) {
        return (this.onUploadCallback = e), this;
      }
      clone() {
        return new this.constructor(this.array, this.itemSize).copy(this);
      }
      toJSON() {
        let e = { itemSize: this.itemSize, type: this.array.constructor.name, array: Array.from(this.array), normalized: this.normalized };
        return this.name !== "" && (e.name = this.name), this.usage !== ao && (e.usage = this.usage), e;
      }
    };
  var Or = class extends qt {
    constructor(e, t, n) {
      super(new Uint16Array(e), t, n);
    }
  };
  var Br = class extends qt {
    constructor(e, t, n) {
      super(new Uint32Array(e), t, n);
    }
  };
  var Mt = class extends qt {
      constructor(e, t, n) {
        super(new Float32Array(e), t, n);
      }
    },
    Vf = 0,
    vn = new at(),
    yc = new yt(),
    Rs = new L(),
    fn = new Sn(),
    Sr = new Sn(),
    Ht = new L(),
    Wt = class i extends Wn {
      constructor() {
        super(),
          (this.isBufferGeometry = !0),
          Object.defineProperty(this, "id", { value: Vf++ }),
          (this.uuid = ri()),
          (this.name = ""),
          (this.type = "BufferGeometry"),
          (this.index = null),
          (this.indirect = null),
          (this.attributes = {}),
          (this.morphAttributes = {}),
          (this.morphTargetsRelative = !1),
          (this.groups = []),
          (this.boundingBox = null),
          (this.boundingSphere = null),
          (this.drawRange = { start: 0, count: 1 / 0 }),
          (this.userData = {});
      }
      getIndex() {
        return this.index;
      }
      setIndex(e) {
        return Array.isArray(e) ? (this.index = new (eh(e) ? Br : Or)(e, 1)) : (this.index = e), this;
      }
      setIndirect(e) {
        return (this.indirect = e), this;
      }
      getIndirect() {
        return this.indirect;
      }
      getAttribute(e) {
        return this.attributes[e];
      }
      setAttribute(e, t) {
        return (this.attributes[e] = t), this;
      }
      deleteAttribute(e) {
        return delete this.attributes[e], this;
      }
      hasAttribute(e) {
        return this.attributes[e] !== void 0;
      }
      addGroup(e, t, n = 0) {
        this.groups.push({ start: e, count: t, materialIndex: n });
      }
      clearGroups() {
        this.groups = [];
      }
      setDrawRange(e, t) {
        (this.drawRange.start = e), (this.drawRange.count = t);
      }
      applyMatrix4(e) {
        let t = this.attributes.position;
        t !== void 0 && (t.applyMatrix4(e), (t.needsUpdate = !0));
        let n = this.attributes.normal;
        if (n !== void 0) {
          let r = new Qe().getNormalMatrix(e);
          n.applyNormalMatrix(r), (n.needsUpdate = !0);
        }
        let s = this.attributes.tangent;
        return (
          s !== void 0 && (s.transformDirection(e), (s.needsUpdate = !0)),
          this.boundingBox !== null && this.computeBoundingBox(),
          this.boundingSphere !== null && this.computeBoundingSphere(),
          this
        );
      }
      applyQuaternion(e) {
        return vn.makeRotationFromQuaternion(e), this.applyMatrix4(vn), this;
      }
      rotateX(e) {
        return vn.makeRotationX(e), this.applyMatrix4(vn), this;
      }
      rotateY(e) {
        return vn.makeRotationY(e), this.applyMatrix4(vn), this;
      }
      rotateZ(e) {
        return vn.makeRotationZ(e), this.applyMatrix4(vn), this;
      }
      translate(e, t, n) {
        return vn.makeTranslation(e, t, n), this.applyMatrix4(vn), this;
      }
      scale(e, t, n) {
        return vn.makeScale(e, t, n), this.applyMatrix4(vn), this;
      }
      lookAt(e) {
        return yc.lookAt(e), yc.updateMatrix(), this.applyMatrix4(yc.matrix), this;
      }
      center() {
        return this.computeBoundingBox(), this.boundingBox.getCenter(Rs).negate(), this.translate(Rs.x, Rs.y, Rs.z), this;
      }
      setFromPoints(e) {
        let t = this.getAttribute("position");
        if (t === void 0) {
          let n = [];
          for (let s = 0, r = e.length; s < r; s++) {
            let a = e[s];
            n.push(a.x, a.y, a.z || 0);
          }
          this.setAttribute("position", new Mt(n, 3));
        } else {
          let n = Math.min(e.length, t.count);
          for (let s = 0; s < n; s++) {
            let r = e[s];
            t.setXYZ(s, r.x, r.y, r.z || 0);
          }
          e.length > t.count &&
            console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),
            (t.needsUpdate = !0);
        }
        return this;
      }
      computeBoundingBox() {
        this.boundingBox === null && (this.boundingBox = new Sn());
        let e = this.attributes.position,
          t = this.morphAttributes.position;
        if (e && e.isGLBufferAttribute) {
          console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.", this),
            this.boundingBox.set(new L(-1 / 0, -1 / 0, -1 / 0), new L(1 / 0, 1 / 0, 1 / 0));
          return;
        }
        if (e !== void 0) {
          if ((this.boundingBox.setFromBufferAttribute(e), t))
            for (let n = 0, s = t.length; n < s; n++) {
              let r = t[n];
              fn.setFromBufferAttribute(r),
                this.morphTargetsRelative
                  ? (Ht.addVectors(this.boundingBox.min, fn.min),
                    this.boundingBox.expandByPoint(Ht),
                    Ht.addVectors(this.boundingBox.max, fn.max),
                    this.boundingBox.expandByPoint(Ht))
                  : (this.boundingBox.expandByPoint(fn.min), this.boundingBox.expandByPoint(fn.max));
            }
        } else this.boundingBox.makeEmpty();
        (isNaN(this.boundingBox.min.x) || isNaN(this.boundingBox.min.y) || isNaN(this.boundingBox.min.z)) &&
          console.error(
            'THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',
            this,
          );
      }
      computeBoundingSphere() {
        this.boundingSphere === null && (this.boundingSphere = new qn());
        let e = this.attributes.position,
          t = this.morphAttributes.position;
        if (e && e.isGLBufferAttribute) {
          console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.", this),
            this.boundingSphere.set(new L(), 1 / 0);
          return;
        }
        if (e) {
          let n = this.boundingSphere.center;
          if ((fn.setFromBufferAttribute(e), t))
            for (let r = 0, a = t.length; r < a; r++) {
              let o = t[r];
              Sr.setFromBufferAttribute(o),
                this.morphTargetsRelative
                  ? (Ht.addVectors(fn.min, Sr.min), fn.expandByPoint(Ht), Ht.addVectors(fn.max, Sr.max), fn.expandByPoint(Ht))
                  : (fn.expandByPoint(Sr.min), fn.expandByPoint(Sr.max));
            }
          fn.getCenter(n);
          let s = 0;
          for (let r = 0, a = e.count; r < a; r++) Ht.fromBufferAttribute(e, r), (s = Math.max(s, n.distanceToSquared(Ht)));
          if (t)
            for (let r = 0, a = t.length; r < a; r++) {
              let o = t[r],
                c = this.morphTargetsRelative;
              for (let l = 0, u = o.count; l < u; l++)
                Ht.fromBufferAttribute(o, l), c && (Rs.fromBufferAttribute(e, l), Ht.add(Rs)), (s = Math.max(s, n.distanceToSquared(Ht)));
            }
          (this.boundingSphere.radius = Math.sqrt(s)),
            isNaN(this.boundingSphere.radius) &&
              console.error(
                'THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',
                this,
              );
        }
      }
      computeTangents() {
        let e = this.index,
          t = this.attributes;
        if (e === null || t.position === void 0 || t.normal === void 0 || t.uv === void 0) {
          console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");
          return;
        }
        let n = t.position,
          s = t.normal,
          r = t.uv;
        this.hasAttribute("tangent") === !1 && this.setAttribute("tangent", new qt(new Float32Array(4 * n.count), 4));
        let a = this.getAttribute("tangent"),
          o = [],
          c = [];
        for (let N = 0; N < n.count; N++) (o[N] = new L()), (c[N] = new L());
        let l = new L(),
          u = new L(),
          d = new L(),
          f = new Pe(),
          p = new Pe(),
          g = new Pe(),
          x = new L(),
          m = new L();
        function h(N, E, S) {
          l.fromBufferAttribute(n, N),
            u.fromBufferAttribute(n, E),
            d.fromBufferAttribute(n, S),
            f.fromBufferAttribute(r, N),
            p.fromBufferAttribute(r, E),
            g.fromBufferAttribute(r, S),
            u.sub(l),
            d.sub(l),
            p.sub(f),
            g.sub(f);
          let O = 1 / (p.x * g.y - g.x * p.y);
          isFinite(O) &&
            (x.copy(u).multiplyScalar(g.y).addScaledVector(d, -p.y).multiplyScalar(O),
            m.copy(d).multiplyScalar(p.x).addScaledVector(u, -g.x).multiplyScalar(O),
            o[N].add(x),
            o[E].add(x),
            o[S].add(x),
            c[N].add(m),
            c[E].add(m),
            c[S].add(m));
        }
        let v = this.groups;
        v.length === 0 && (v = [{ start: 0, count: e.count }]);
        for (let N = 0, E = v.length; N < E; ++N) {
          let S = v[N],
            O = S.start,
            z = S.count;
          for (let D = O, $ = O + z; D < $; D += 3) h(e.getX(D + 0), e.getX(D + 1), e.getX(D + 2));
        }
        let T = new L(),
          y = new L(),
          P = new L(),
          C = new L();
        function I(N) {
          P.fromBufferAttribute(s, N), C.copy(P);
          let E = o[N];
          T.copy(E), T.sub(P.multiplyScalar(P.dot(E))).normalize(), y.crossVectors(C, E);
          let O = y.dot(c[N]) < 0 ? -1 : 1;
          a.setXYZW(N, T.x, T.y, T.z, O);
        }
        for (let N = 0, E = v.length; N < E; ++N) {
          let S = v[N],
            O = S.start,
            z = S.count;
          for (let D = O, $ = O + z; D < $; D += 3) I(e.getX(D + 0)), I(e.getX(D + 1)), I(e.getX(D + 2));
        }
      }
      computeVertexNormals() {
        let e = this.index,
          t = this.getAttribute("position");
        if (t !== void 0) {
          let n = this.getAttribute("normal");
          if (n === void 0) (n = new qt(new Float32Array(t.count * 3), 3)), this.setAttribute("normal", n);
          else for (let f = 0, p = n.count; f < p; f++) n.setXYZ(f, 0, 0, 0);
          let s = new L(),
            r = new L(),
            a = new L(),
            o = new L(),
            c = new L(),
            l = new L(),
            u = new L(),
            d = new L();
          if (e)
            for (let f = 0, p = e.count; f < p; f += 3) {
              let g = e.getX(f + 0),
                x = e.getX(f + 1),
                m = e.getX(f + 2);
              s.fromBufferAttribute(t, g),
                r.fromBufferAttribute(t, x),
                a.fromBufferAttribute(t, m),
                u.subVectors(a, r),
                d.subVectors(s, r),
                u.cross(d),
                o.fromBufferAttribute(n, g),
                c.fromBufferAttribute(n, x),
                l.fromBufferAttribute(n, m),
                o.add(u),
                c.add(u),
                l.add(u),
                n.setXYZ(g, o.x, o.y, o.z),
                n.setXYZ(x, c.x, c.y, c.z),
                n.setXYZ(m, l.x, l.y, l.z);
            }
          else
            for (let f = 0, p = t.count; f < p; f += 3)
              s.fromBufferAttribute(t, f + 0),
                r.fromBufferAttribute(t, f + 1),
                a.fromBufferAttribute(t, f + 2),
                u.subVectors(a, r),
                d.subVectors(s, r),
                u.cross(d),
                n.setXYZ(f + 0, u.x, u.y, u.z),
                n.setXYZ(f + 1, u.x, u.y, u.z),
                n.setXYZ(f + 2, u.x, u.y, u.z);
          this.normalizeNormals(), (n.needsUpdate = !0);
        }
      }
      normalizeNormals() {
        let e = this.attributes.normal;
        for (let t = 0, n = e.count; t < n; t++) Ht.fromBufferAttribute(e, t), Ht.normalize(), e.setXYZ(t, Ht.x, Ht.y, Ht.z);
      }
      toNonIndexed() {
        function e(o, c) {
          let l = o.array,
            u = o.itemSize,
            d = o.normalized,
            f = new l.constructor(c.length * u),
            p = 0,
            g = 0;
          for (let x = 0, m = c.length; x < m; x++) {
            o.isInterleavedBufferAttribute ? (p = c[x] * o.data.stride + o.offset) : (p = c[x] * u);
            for (let h = 0; h < u; h++) f[g++] = l[p++];
          }
          return new qt(f, u, d);
        }
        if (this.index === null) return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."), this;
        let t = new i(),
          n = this.index.array,
          s = this.attributes;
        for (let o in s) {
          let c = s[o],
            l = e(c, n);
          t.setAttribute(o, l);
        }
        let r = this.morphAttributes;
        for (let o in r) {
          let c = [],
            l = r[o];
          for (let u = 0, d = l.length; u < d; u++) {
            let f = l[u],
              p = e(f, n);
            c.push(p);
          }
          t.morphAttributes[o] = c;
        }
        t.morphTargetsRelative = this.morphTargetsRelative;
        let a = this.groups;
        for (let o = 0, c = a.length; o < c; o++) {
          let l = a[o];
          t.addGroup(l.start, l.count, l.materialIndex);
        }
        return t;
      }
      toJSON() {
        let e = { metadata: { version: 4.7, type: "BufferGeometry", generator: "BufferGeometry.toJSON" } };
        if (
          ((e.uuid = this.uuid),
          (e.type = this.type),
          this.name !== "" && (e.name = this.name),
          Object.keys(this.userData).length > 0 && (e.userData = this.userData),
          this.parameters !== void 0)
        ) {
          let c = this.parameters;
          for (let l in c) c[l] !== void 0 && (e[l] = c[l]);
          return e;
        }
        e.data = { attributes: {} };
        let t = this.index;
        t !== null && (e.data.index = { type: t.array.constructor.name, array: Array.prototype.slice.call(t.array) });
        let n = this.attributes;
        for (let c in n) {
          let l = n[c];
          e.data.attributes[c] = l.toJSON(e.data);
        }
        let s = {},
          r = !1;
        for (let c in this.morphAttributes) {
          let l = this.morphAttributes[c],
            u = [];
          for (let d = 0, f = l.length; d < f; d++) {
            let p = l[d];
            u.push(p.toJSON(e.data));
          }
          u.length > 0 && ((s[c] = u), (r = !0));
        }
        r && ((e.data.morphAttributes = s), (e.data.morphTargetsRelative = this.morphTargetsRelative));
        let a = this.groups;
        a.length > 0 && (e.data.groups = JSON.parse(JSON.stringify(a)));
        let o = this.boundingSphere;
        return o !== null && (e.data.boundingSphere = o.toJSON()), e;
      }
      clone() {
        return new this.constructor().copy(this);
      }
      copy(e) {
        (this.index = null),
          (this.attributes = {}),
          (this.morphAttributes = {}),
          (this.groups = []),
          (this.boundingBox = null),
          (this.boundingSphere = null);
        let t = {};
        this.name = e.name;
        let n = e.index;
        n !== null && this.setIndex(n.clone());
        let s = e.attributes;
        for (let l in s) {
          let u = s[l];
          this.setAttribute(l, u.clone(t));
        }
        let r = e.morphAttributes;
        for (let l in r) {
          let u = [],
            d = r[l];
          for (let f = 0, p = d.length; f < p; f++) u.push(d[f].clone(t));
          this.morphAttributes[l] = u;
        }
        this.morphTargetsRelative = e.morphTargetsRelative;
        let a = e.groups;
        for (let l = 0, u = a.length; l < u; l++) {
          let d = a[l];
          this.addGroup(d.start, d.count, d.materialIndex);
        }
        let o = e.boundingBox;
        o !== null && (this.boundingBox = o.clone());
        let c = e.boundingSphere;
        return (
          c !== null && (this.boundingSphere = c.clone()),
          (this.drawRange.start = e.drawRange.start),
          (this.drawRange.count = e.drawRange.count),
          (this.userData = e.userData),
          this
        );
      }
      dispose() {
        this.dispatchEvent({ type: "dispose" });
      }
    },
    Zh = new at(),
    Xi = new li(),
    La = new qn(),
    Jh = new L(),
    Da = new L(),
    Ua = new L(),
    Na = new L(),
    vc = new L(),
    Oa = new L(),
    Kh = new L(),
    Ba = new L(),
    _t = class extends yt {
      constructor(e = new Wt(), t = new Pt()) {
        super(),
          (this.isMesh = !0),
          (this.type = "Mesh"),
          (this.geometry = e),
          (this.material = t),
          (this.morphTargetDictionary = void 0),
          (this.morphTargetInfluences = void 0),
          (this.count = 1),
          this.updateMorphTargets();
      }
      copy(e, t) {
        return (
          super.copy(e, t),
          e.morphTargetInfluences !== void 0 && (this.morphTargetInfluences = e.morphTargetInfluences.slice()),
          e.morphTargetDictionary !== void 0 && (this.morphTargetDictionary = Object.assign({}, e.morphTargetDictionary)),
          (this.material = Array.isArray(e.material) ? e.material.slice() : e.material),
          (this.geometry = e.geometry),
          this
        );
      }
      updateMorphTargets() {
        let t = this.geometry.morphAttributes,
          n = Object.keys(t);
        if (n.length > 0) {
          let s = t[n[0]];
          if (s !== void 0) {
            (this.morphTargetInfluences = []), (this.morphTargetDictionary = {});
            for (let r = 0, a = s.length; r < a; r++) {
              let o = s[r].name || String(r);
              this.morphTargetInfluences.push(0), (this.morphTargetDictionary[o] = r);
            }
          }
        }
      }
      getVertexPosition(e, t) {
        let n = this.geometry,
          s = n.attributes.position,
          r = n.morphAttributes.position,
          a = n.morphTargetsRelative;
        t.fromBufferAttribute(s, e);
        let o = this.morphTargetInfluences;
        if (r && o) {
          Oa.set(0, 0, 0);
          for (let c = 0, l = r.length; c < l; c++) {
            let u = o[c],
              d = r[c];
            u !== 0 && (vc.fromBufferAttribute(d, e), a ? Oa.addScaledVector(vc, u) : Oa.addScaledVector(vc.sub(t), u));
          }
          t.add(Oa);
        }
        return t;
      }
      raycast(e, t) {
        let n = this.geometry,
          s = this.material,
          r = this.matrixWorld;
        s !== void 0 &&
          (n.boundingSphere === null && n.computeBoundingSphere(),
          La.copy(n.boundingSphere),
          La.applyMatrix4(r),
          Xi.copy(e.ray).recast(e.near),
          !(
            La.containsPoint(Xi.origin) === !1 &&
            (Xi.intersectSphere(La, Jh) === null || Xi.origin.distanceToSquared(Jh) > (e.far - e.near) ** 2)
          ) &&
            (Zh.copy(r).invert(),
            Xi.copy(e.ray).applyMatrix4(Zh),
            !(n.boundingBox !== null && Xi.intersectsBox(n.boundingBox) === !1) && this._computeIntersections(e, t, Xi)));
      }
      _computeIntersections(e, t, n) {
        let s,
          r = this.geometry,
          a = this.material,
          o = r.index,
          c = r.attributes.position,
          l = r.attributes.uv,
          u = r.attributes.uv1,
          d = r.attributes.normal,
          f = r.groups,
          p = r.drawRange;
        if (o !== null)
          if (Array.isArray(a))
            for (let g = 0, x = f.length; g < x; g++) {
              let m = f[g],
                h = a[m.materialIndex],
                v = Math.max(m.start, p.start),
                T = Math.min(o.count, Math.min(m.start + m.count, p.start + p.count));
              for (let y = v, P = T; y < P; y += 3) {
                let C = o.getX(y),
                  I = o.getX(y + 1),
                  N = o.getX(y + 2);
                (s = za(this, h, e, n, l, u, d, C, I, N)),
                  s && ((s.faceIndex = Math.floor(y / 3)), (s.face.materialIndex = m.materialIndex), t.push(s));
              }
            }
          else {
            let g = Math.max(0, p.start),
              x = Math.min(o.count, p.start + p.count);
            for (let m = g, h = x; m < h; m += 3) {
              let v = o.getX(m),
                T = o.getX(m + 1),
                y = o.getX(m + 2);
              (s = za(this, a, e, n, l, u, d, v, T, y)), s && ((s.faceIndex = Math.floor(m / 3)), t.push(s));
            }
          }
        else if (c !== void 0)
          if (Array.isArray(a))
            for (let g = 0, x = f.length; g < x; g++) {
              let m = f[g],
                h = a[m.materialIndex],
                v = Math.max(m.start, p.start),
                T = Math.min(c.count, Math.min(m.start + m.count, p.start + p.count));
              for (let y = v, P = T; y < P; y += 3) {
                let C = y,
                  I = y + 1,
                  N = y + 2;
                (s = za(this, h, e, n, l, u, d, C, I, N)),
                  s && ((s.faceIndex = Math.floor(y / 3)), (s.face.materialIndex = m.materialIndex), t.push(s));
              }
            }
          else {
            let g = Math.max(0, p.start),
              x = Math.min(c.count, p.start + p.count);
            for (let m = g, h = x; m < h; m += 3) {
              let v = m,
                T = m + 1,
                y = m + 2;
              (s = za(this, a, e, n, l, u, d, v, T, y)), s && ((s.faceIndex = Math.floor(m / 3)), t.push(s));
            }
          }
      }
    };
  function Hf(i, e, t, n, s, r, a, o) {
    let c;
    if ((e.side === Zt ? (c = n.intersectTriangle(a, r, s, !0, o)) : (c = n.intersectTriangle(s, r, a, e.side === Ln, o)), c === null))
      return null;
    Ba.copy(o), Ba.applyMatrix4(i.matrixWorld);
    let l = t.ray.origin.distanceTo(Ba);
    return l < t.near || l > t.far ? null : { distance: l, point: Ba.clone(), object: i };
  }
  function za(i, e, t, n, s, r, a, o, c, l) {
    i.getVertexPosition(o, Da), i.getVertexPosition(c, Ua), i.getVertexPosition(l, Na);
    let u = Hf(i, e, t, n, Da, Ua, Na, Kh);
    if (u) {
      let d = new L();
      Gn.getBarycoord(Kh, Da, Ua, Na, d),
        s && (u.uv = Gn.getInterpolatedAttribute(s, o, c, l, d, new Pe())),
        r && (u.uv1 = Gn.getInterpolatedAttribute(r, o, c, l, d, new Pe())),
        a &&
          ((u.normal = Gn.getInterpolatedAttribute(a, o, c, l, d, new L())), u.normal.dot(n.direction) > 0 && u.normal.multiplyScalar(-1));
      let f = { a: o, b: c, c: l, normal: new L(), materialIndex: 0 };
      Gn.getNormal(Da, Ua, Na, f.normal), (u.face = f), (u.barycoord = d);
    }
    return u;
  }
  var Yt = class i extends Wt {
    constructor(e = 1, t = 1, n = 1, s = 1, r = 1, a = 1) {
      super(),
        (this.type = "BoxGeometry"),
        (this.parameters = { width: e, height: t, depth: n, widthSegments: s, heightSegments: r, depthSegments: a });
      let o = this;
      (s = Math.floor(s)), (r = Math.floor(r)), (a = Math.floor(a));
      let c = [],
        l = [],
        u = [],
        d = [],
        f = 0,
        p = 0;
      g("z", "y", "x", -1, -1, n, t, e, a, r, 0),
        g("z", "y", "x", 1, -1, n, t, -e, a, r, 1),
        g("x", "z", "y", 1, 1, e, n, t, s, a, 2),
        g("x", "z", "y", 1, -1, e, n, -t, s, a, 3),
        g("x", "y", "z", 1, -1, e, t, n, s, r, 4),
        g("x", "y", "z", -1, -1, e, t, -n, s, r, 5),
        this.setIndex(c),
        this.setAttribute("position", new Mt(l, 3)),
        this.setAttribute("normal", new Mt(u, 3)),
        this.setAttribute("uv", new Mt(d, 2));
      function g(x, m, h, v, T, y, P, C, I, N, E) {
        let S = y / I,
          O = P / N,
          z = y / 2,
          D = P / 2,
          $ = C / 2,
          oe = I + 1,
          ne = N + 1,
          he = 0,
          J = 0,
          Ce = new L();
        for (let xe = 0; xe < ne; xe++) {
          let Le = xe * O - D;
          for (let je = 0; je < oe; je++) {
            let rt = je * S - z;
            (Ce[x] = rt * v),
              (Ce[m] = Le * T),
              (Ce[h] = $),
              l.push(Ce.x, Ce.y, Ce.z),
              (Ce[x] = 0),
              (Ce[m] = 0),
              (Ce[h] = C > 0 ? 1 : -1),
              u.push(Ce.x, Ce.y, Ce.z),
              d.push(je / I),
              d.push(1 - xe / N),
              (he += 1);
          }
        }
        for (let xe = 0; xe < N; xe++)
          for (let Le = 0; Le < I; Le++) {
            let je = f + Le + oe * xe,
              rt = f + Le + oe * (xe + 1),
              et = f + (Le + 1) + oe * (xe + 1),
              ee = f + (Le + 1) + oe * xe;
            c.push(je, rt, ee), c.push(rt, et, ee), (J += 6);
          }
        o.addGroup(p, J, E), (p += J), (f += he);
      }
    }
    copy(e) {
      return super.copy(e), (this.parameters = Object.assign({}, e.parameters)), this;
    }
    static fromJSON(e) {
      return new i(e.width, e.height, e.depth, e.widthSegments, e.heightSegments, e.depthSegments);
    }
  };
  function os(i) {
    let e = {};
    for (let t in i) {
      e[t] = {};
      for (let n in i[t]) {
        let s = i[t][n];
        s && (s.isColor || s.isMatrix3 || s.isMatrix4 || s.isVector2 || s.isVector3 || s.isVector4 || s.isTexture || s.isQuaternion)
          ? s.isRenderTargetTexture
            ? (console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),
              (e[t][n] = null))
            : (e[t][n] = s.clone())
          : Array.isArray(s)
            ? (e[t][n] = s.slice())
            : (e[t][n] = s);
      }
    }
    return e;
  }
  function en(i) {
    let e = {};
    for (let t = 0; t < i.length; t++) {
      let n = os(i[t]);
      for (let s in n) e[s] = n[s];
    }
    return e;
  }
  function Gf(i) {
    let e = [];
    for (let t = 0; t < i.length; t++) e.push(i[t].clone());
    return e;
  }
  function th(i) {
    let e = i.getRenderTarget();
    return e === null ? i.outputColorSpace : e.isXRRenderTarget === !0 ? e.texture.colorSpace : lt.workingColorSpace;
  }
  var rd = { clone: os, merge: en },
    Wf = `void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,
    Xf = `void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,
    pn = class extends Tn {
      constructor(e) {
        super(),
          (this.isShaderMaterial = !0),
          (this.type = "ShaderMaterial"),
          (this.defines = {}),
          (this.uniforms = {}),
          (this.uniformsGroups = []),
          (this.vertexShader = Wf),
          (this.fragmentShader = Xf),
          (this.linewidth = 1),
          (this.wireframe = !1),
          (this.wireframeLinewidth = 1),
          (this.fog = !1),
          (this.lights = !1),
          (this.clipping = !1),
          (this.forceSinglePass = !0),
          (this.extensions = { clipCullDistance: !1, multiDraw: !1 }),
          (this.defaultAttributeValues = { color: [1, 1, 1], uv: [0, 0], uv1: [0, 0] }),
          (this.index0AttributeName = void 0),
          (this.uniformsNeedUpdate = !1),
          (this.glslVersion = null),
          e !== void 0 && this.setValues(e);
      }
      copy(e) {
        return (
          super.copy(e),
          (this.fragmentShader = e.fragmentShader),
          (this.vertexShader = e.vertexShader),
          (this.uniforms = os(e.uniforms)),
          (this.uniformsGroups = Gf(e.uniformsGroups)),
          (this.defines = Object.assign({}, e.defines)),
          (this.wireframe = e.wireframe),
          (this.wireframeLinewidth = e.wireframeLinewidth),
          (this.fog = e.fog),
          (this.lights = e.lights),
          (this.clipping = e.clipping),
          (this.extensions = Object.assign({}, e.extensions)),
          (this.glslVersion = e.glslVersion),
          this
        );
      }
      toJSON(e) {
        let t = super.toJSON(e);
        (t.glslVersion = this.glslVersion), (t.uniforms = {});
        for (let s in this.uniforms) {
          let a = this.uniforms[s].value;
          a && a.isTexture
            ? (t.uniforms[s] = { type: "t", value: a.toJSON(e).uuid })
            : a && a.isColor
              ? (t.uniforms[s] = { type: "c", value: a.getHex() })
              : a && a.isVector2
                ? (t.uniforms[s] = { type: "v2", value: a.toArray() })
                : a && a.isVector3
                  ? (t.uniforms[s] = { type: "v3", value: a.toArray() })
                  : a && a.isVector4
                    ? (t.uniforms[s] = { type: "v4", value: a.toArray() })
                    : a && a.isMatrix3
                      ? (t.uniforms[s] = { type: "m3", value: a.toArray() })
                      : a && a.isMatrix4
                        ? (t.uniforms[s] = { type: "m4", value: a.toArray() })
                        : (t.uniforms[s] = { value: a });
        }
        Object.keys(this.defines).length > 0 && (t.defines = this.defines),
          (t.vertexShader = this.vertexShader),
          (t.fragmentShader = this.fragmentShader),
          (t.lights = this.lights),
          (t.clipping = this.clipping);
        let n = {};
        for (let s in this.extensions) this.extensions[s] === !0 && (n[s] = !0);
        return Object.keys(n).length > 0 && (t.extensions = n), t;
      }
    },
    zr = class extends yt {
      constructor() {
        super(),
          (this.isCamera = !0),
          (this.type = "Camera"),
          (this.matrixWorldInverse = new at()),
          (this.projectionMatrix = new at()),
          (this.projectionMatrixInverse = new at()),
          (this.coordinateSystem = Fn),
          (this._reversedDepth = !1);
      }
      get reversedDepth() {
        return this._reversedDepth;
      }
      copy(e, t) {
        return (
          super.copy(e, t),
          this.matrixWorldInverse.copy(e.matrixWorldInverse),
          this.projectionMatrix.copy(e.projectionMatrix),
          this.projectionMatrixInverse.copy(e.projectionMatrixInverse),
          (this.coordinateSystem = e.coordinateSystem),
          this
        );
      }
      getWorldDirection(e) {
        return super.getWorldDirection(e).negate();
      }
      updateMatrixWorld(e) {
        super.updateMatrixWorld(e), this.matrixWorldInverse.copy(this.matrixWorld).invert();
      }
      updateWorldMatrix(e, t) {
        super.updateWorldMatrix(e, t), this.matrixWorldInverse.copy(this.matrixWorld).invert();
      }
      clone() {
        return new this.constructor().copy(this);
      }
    },
    Ei = new L(),
    $h = new Pe(),
    jh = new Pe(),
    Dt = class extends zr {
      constructor(e = 50, t = 1, n = 0.1, s = 2e3) {
        super(),
          (this.isPerspectiveCamera = !0),
          (this.type = "PerspectiveCamera"),
          (this.fov = e),
          (this.zoom = 1),
          (this.near = n),
          (this.far = s),
          (this.focus = 10),
          (this.aspect = t),
          (this.view = null),
          (this.filmGauge = 35),
          (this.filmOffset = 0),
          this.updateProjectionMatrix();
      }
      copy(e, t) {
        return (
          super.copy(e, t),
          (this.fov = e.fov),
          (this.zoom = e.zoom),
          (this.near = e.near),
          (this.far = e.far),
          (this.focus = e.focus),
          (this.aspect = e.aspect),
          (this.view = e.view === null ? null : Object.assign({}, e.view)),
          (this.filmGauge = e.filmGauge),
          (this.filmOffset = e.filmOffset),
          this
        );
      }
      setFocalLength(e) {
        let t = (0.5 * this.getFilmHeight()) / e;
        (this.fov = Vs * 2 * Math.atan(t)), this.updateProjectionMatrix();
      }
      getFocalLength() {
        let e = Math.tan(Os * 0.5 * this.fov);
        return (0.5 * this.getFilmHeight()) / e;
      }
      getEffectiveFOV() {
        return Vs * 2 * Math.atan(Math.tan(Os * 0.5 * this.fov) / this.zoom);
      }
      getFilmWidth() {
        return this.filmGauge * Math.min(this.aspect, 1);
      }
      getFilmHeight() {
        return this.filmGauge / Math.max(this.aspect, 1);
      }
      getViewBounds(e, t, n) {
        Ei.set(-1, -1, 0.5).applyMatrix4(this.projectionMatrixInverse),
          t.set(Ei.x, Ei.y).multiplyScalar(-e / Ei.z),
          Ei.set(1, 1, 0.5).applyMatrix4(this.projectionMatrixInverse),
          n.set(Ei.x, Ei.y).multiplyScalar(-e / Ei.z);
      }
      getViewSize(e, t) {
        return this.getViewBounds(e, $h, jh), t.subVectors(jh, $h);
      }
      setViewOffset(e, t, n, s, r, a) {
        (this.aspect = e / t),
          this.view === null && (this.view = { enabled: !0, fullWidth: 1, fullHeight: 1, offsetX: 0, offsetY: 0, width: 1, height: 1 }),
          (this.view.enabled = !0),
          (this.view.fullWidth = e),
          (this.view.fullHeight = t),
          (this.view.offsetX = n),
          (this.view.offsetY = s),
          (this.view.width = r),
          (this.view.height = a),
          this.updateProjectionMatrix();
      }
      clearViewOffset() {
        this.view !== null && (this.view.enabled = !1), this.updateProjectionMatrix();
      }
      updateProjectionMatrix() {
        let e = this.near,
          t = (e * Math.tan(Os * 0.5 * this.fov)) / this.zoom,
          n = 2 * t,
          s = this.aspect * n,
          r = -0.5 * s,
          a = this.view;
        if (this.view !== null && this.view.enabled) {
          let c = a.fullWidth,
            l = a.fullHeight;
          (r += (a.offsetX * s) / c), (t -= (a.offsetY * n) / l), (s *= a.width / c), (n *= a.height / l);
        }
        let o = this.filmOffset;
        o !== 0 && (r += (e * o) / this.getFilmWidth()),
          this.projectionMatrix.makePerspective(r, r + s, t, t - n, e, this.far, this.coordinateSystem, this.reversedDepth),
          this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
      }
      toJSON(e) {
        let t = super.toJSON(e);
        return (
          (t.object.fov = this.fov),
          (t.object.zoom = this.zoom),
          (t.object.near = this.near),
          (t.object.far = this.far),
          (t.object.focus = this.focus),
          (t.object.aspect = this.aspect),
          this.view !== null && (t.object.view = Object.assign({}, this.view)),
          (t.object.filmGauge = this.filmGauge),
          (t.object.filmOffset = this.filmOffset),
          t
        );
      }
    },
    Cs = -90,
    Ps = 1,
    ho = class extends yt {
      constructor(e, t, n) {
        super(), (this.type = "CubeCamera"), (this.renderTarget = n), (this.coordinateSystem = null), (this.activeMipmapLevel = 0);
        let s = new Dt(Cs, Ps, e, t);
        (s.layers = this.layers), this.add(s);
        let r = new Dt(Cs, Ps, e, t);
        (r.layers = this.layers), this.add(r);
        let a = new Dt(Cs, Ps, e, t);
        (a.layers = this.layers), this.add(a);
        let o = new Dt(Cs, Ps, e, t);
        (o.layers = this.layers), this.add(o);
        let c = new Dt(Cs, Ps, e, t);
        (c.layers = this.layers), this.add(c);
        let l = new Dt(Cs, Ps, e, t);
        (l.layers = this.layers), this.add(l);
      }
      updateCoordinateSystem() {
        let e = this.coordinateSystem,
          t = this.children.concat(),
          [n, s, r, a, o, c] = t;
        for (let l of t) this.remove(l);
        if (e === Fn)
          n.up.set(0, 1, 0),
            n.lookAt(1, 0, 0),
            s.up.set(0, 1, 0),
            s.lookAt(-1, 0, 0),
            r.up.set(0, 0, -1),
            r.lookAt(0, 1, 0),
            a.up.set(0, 0, 1),
            a.lookAt(0, -1, 0),
            o.up.set(0, 1, 0),
            o.lookAt(0, 0, 1),
            c.up.set(0, 1, 0),
            c.lookAt(0, 0, -1);
        else if (e === Ur)
          n.up.set(0, -1, 0),
            n.lookAt(-1, 0, 0),
            s.up.set(0, -1, 0),
            s.lookAt(1, 0, 0),
            r.up.set(0, 0, 1),
            r.lookAt(0, 1, 0),
            a.up.set(0, 0, -1),
            a.lookAt(0, -1, 0),
            o.up.set(0, -1, 0),
            o.lookAt(0, 0, 1),
            c.up.set(0, -1, 0),
            c.lookAt(0, 0, -1);
        else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: " + e);
        for (let l of t) this.add(l), l.updateMatrixWorld();
      }
      update(e, t) {
        this.parent === null && this.updateMatrixWorld();
        let { renderTarget: n, activeMipmapLevel: s } = this;
        this.coordinateSystem !== e.coordinateSystem && ((this.coordinateSystem = e.coordinateSystem), this.updateCoordinateSystem());
        let [r, a, o, c, l, u] = this.children,
          d = e.getRenderTarget(),
          f = e.getActiveCubeFace(),
          p = e.getActiveMipmapLevel(),
          g = e.xr.enabled;
        e.xr.enabled = !1;
        let x = n.texture.generateMipmaps;
        (n.texture.generateMipmaps = !1),
          e.setRenderTarget(n, 0, s),
          e.render(t, r),
          e.setRenderTarget(n, 1, s),
          e.render(t, a),
          e.setRenderTarget(n, 2, s),
          e.render(t, o),
          e.setRenderTarget(n, 3, s),
          e.render(t, c),
          e.setRenderTarget(n, 4, s),
          e.render(t, l),
          (n.texture.generateMipmaps = x),
          e.setRenderTarget(n, 5, s),
          e.render(t, u),
          e.setRenderTarget(d, f, p),
          (e.xr.enabled = g),
          (n.texture.needsPMREMUpdate = !0);
      }
    },
    kr = class extends Qt {
      constructor(e = [], t = rs, n, s, r, a, o, c, l, u) {
        super(e, t, n, s, r, a, o, c, l, u), (this.isCubeTexture = !0), (this.flipY = !1);
      }
      get images() {
        return this.image;
      }
      set images(e) {
        this.image = e;
      }
    },
    uo = class extends Xn {
      constructor(e = 1, t = {}) {
        super(e, e, t), (this.isWebGLCubeRenderTarget = !0);
        let n = { width: e, height: e, depth: 1 },
          s = [n, n, n, n, n, n];
        (this.texture = new kr(s)), this._setTextureOptions(t), (this.texture.isRenderTargetTexture = !0);
      }
      fromEquirectangularTexture(e, t) {
        (this.texture.type = t.type),
          (this.texture.colorSpace = t.colorSpace),
          (this.texture.generateMipmaps = t.generateMipmaps),
          (this.texture.minFilter = t.minFilter),
          (this.texture.magFilter = t.magFilter);
        let n = {
            uniforms: { tEquirect: { value: null } },
            vertexShader: `

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,
            fragmentShader: `

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`,
          },
          s = new Yt(5, 5, 5),
          r = new pn({
            name: "CubemapFromEquirect",
            uniforms: os(n.uniforms),
            vertexShader: n.vertexShader,
            fragmentShader: n.fragmentShader,
            side: Zt,
            blending: ui,
          });
        r.uniforms.tEquirect.value = t;
        let a = new _t(s, r),
          o = t.minFilter;
        return (
          t.minFilter === Li && (t.minFilter = Dn),
          new ho(1, 10, this).update(e, a),
          (t.minFilter = o),
          a.geometry.dispose(),
          a.material.dispose(),
          this
        );
      }
      clear(e, t = !0, n = !0, s = !0) {
        let r = e.getRenderTarget();
        for (let a = 0; a < 6; a++) e.setRenderTarget(this, a), e.clear(t, n, s);
        e.setRenderTarget(r);
      }
    },
    Gt = class extends yt {
      constructor() {
        super(), (this.isGroup = !0), (this.type = "Group");
      }
    },
    qf = { type: "move" },
    qs = class {
      constructor() {
        (this._targetRay = null), (this._grip = null), (this._hand = null);
      }
      getHandSpace() {
        return (
          this._hand === null &&
            ((this._hand = new Gt()),
            (this._hand.matrixAutoUpdate = !1),
            (this._hand.visible = !1),
            (this._hand.joints = {}),
            (this._hand.inputState = { pinching: !1 })),
          this._hand
        );
      }
      getTargetRaySpace() {
        return (
          this._targetRay === null &&
            ((this._targetRay = new Gt()),
            (this._targetRay.matrixAutoUpdate = !1),
            (this._targetRay.visible = !1),
            (this._targetRay.hasLinearVelocity = !1),
            (this._targetRay.linearVelocity = new L()),
            (this._targetRay.hasAngularVelocity = !1),
            (this._targetRay.angularVelocity = new L())),
          this._targetRay
        );
      }
      getGripSpace() {
        return (
          this._grip === null &&
            ((this._grip = new Gt()),
            (this._grip.matrixAutoUpdate = !1),
            (this._grip.visible = !1),
            (this._grip.hasLinearVelocity = !1),
            (this._grip.linearVelocity = new L()),
            (this._grip.hasAngularVelocity = !1),
            (this._grip.angularVelocity = new L())),
          this._grip
        );
      }
      dispatchEvent(e) {
        return (
          this._targetRay !== null && this._targetRay.dispatchEvent(e),
          this._grip !== null && this._grip.dispatchEvent(e),
          this._hand !== null && this._hand.dispatchEvent(e),
          this
        );
      }
      connect(e) {
        if (e && e.hand) {
          let t = this._hand;
          if (t) for (let n of e.hand.values()) this._getHandJoint(t, n);
        }
        return this.dispatchEvent({ type: "connected", data: e }), this;
      }
      disconnect(e) {
        return (
          this.dispatchEvent({ type: "disconnected", data: e }),
          this._targetRay !== null && (this._targetRay.visible = !1),
          this._grip !== null && (this._grip.visible = !1),
          this._hand !== null && (this._hand.visible = !1),
          this
        );
      }
      update(e, t, n) {
        let s = null,
          r = null,
          a = null,
          o = this._targetRay,
          c = this._grip,
          l = this._hand;
        if (e && t.session.visibilityState !== "visible-blurred") {
          if (l && e.hand) {
            a = !0;
            for (let x of e.hand.values()) {
              let m = t.getJointPose(x, n),
                h = this._getHandJoint(l, x);
              m !== null &&
                (h.matrix.fromArray(m.transform.matrix),
                h.matrix.decompose(h.position, h.rotation, h.scale),
                (h.matrixWorldNeedsUpdate = !0),
                (h.jointRadius = m.radius)),
                (h.visible = m !== null);
            }
            let u = l.joints["index-finger-tip"],
              d = l.joints["thumb-tip"],
              f = u.position.distanceTo(d.position),
              p = 0.02,
              g = 0.005;
            l.inputState.pinching && f > p + g
              ? ((l.inputState.pinching = !1), this.dispatchEvent({ type: "pinchend", handedness: e.handedness, target: this }))
              : !l.inputState.pinching &&
                f <= p - g &&
                ((l.inputState.pinching = !0), this.dispatchEvent({ type: "pinchstart", handedness: e.handedness, target: this }));
          } else
            c !== null &&
              e.gripSpace &&
              ((r = t.getPose(e.gripSpace, n)),
              r !== null &&
                (c.matrix.fromArray(r.transform.matrix),
                c.matrix.decompose(c.position, c.rotation, c.scale),
                (c.matrixWorldNeedsUpdate = !0),
                r.linearVelocity ? ((c.hasLinearVelocity = !0), c.linearVelocity.copy(r.linearVelocity)) : (c.hasLinearVelocity = !1),
                r.angularVelocity
                  ? ((c.hasAngularVelocity = !0), c.angularVelocity.copy(r.angularVelocity))
                  : (c.hasAngularVelocity = !1)));
          o !== null &&
            ((s = t.getPose(e.targetRaySpace, n)),
            s === null && r !== null && (s = r),
            s !== null &&
              (o.matrix.fromArray(s.transform.matrix),
              o.matrix.decompose(o.position, o.rotation, o.scale),
              (o.matrixWorldNeedsUpdate = !0),
              s.linearVelocity ? ((o.hasLinearVelocity = !0), o.linearVelocity.copy(s.linearVelocity)) : (o.hasLinearVelocity = !1),
              s.angularVelocity ? ((o.hasAngularVelocity = !0), o.angularVelocity.copy(s.angularVelocity)) : (o.hasAngularVelocity = !1),
              this.dispatchEvent(qf)));
        }
        return o !== null && (o.visible = s !== null), c !== null && (c.visible = r !== null), l !== null && (l.visible = a !== null), this;
      }
      _getHandJoint(e, t) {
        if (e.joints[t.jointName] === void 0) {
          let n = new Gt();
          (n.matrixAutoUpdate = !1), (n.visible = !1), (e.joints[t.jointName] = n), e.add(n);
        }
        return e.joints[t.jointName];
      }
    },
    Vr = class i {
      constructor(e, t = 25e-5) {
        (this.isFogExp2 = !0), (this.name = ""), (this.color = new $e(e)), (this.density = t);
      }
      clone() {
        return new i(this.color, this.density);
      }
      toJSON() {
        return { type: "FogExp2", name: this.name, color: this.color.getHex(), density: this.density };
      }
    };
  var Ki = class extends yt {
      constructor() {
        super(),
          (this.isScene = !0),
          (this.type = "Scene"),
          (this.background = null),
          (this.environment = null),
          (this.fog = null),
          (this.backgroundBlurriness = 0),
          (this.backgroundIntensity = 1),
          (this.backgroundRotation = new bn()),
          (this.environmentIntensity = 1),
          (this.environmentRotation = new bn()),
          (this.overrideMaterial = null),
          typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
      }
      copy(e, t) {
        return (
          super.copy(e, t),
          e.background !== null && (this.background = e.background.clone()),
          e.environment !== null && (this.environment = e.environment.clone()),
          e.fog !== null && (this.fog = e.fog.clone()),
          (this.backgroundBlurriness = e.backgroundBlurriness),
          (this.backgroundIntensity = e.backgroundIntensity),
          this.backgroundRotation.copy(e.backgroundRotation),
          (this.environmentIntensity = e.environmentIntensity),
          this.environmentRotation.copy(e.environmentRotation),
          e.overrideMaterial !== null && (this.overrideMaterial = e.overrideMaterial.clone()),
          (this.matrixAutoUpdate = e.matrixAutoUpdate),
          this
        );
      }
      toJSON(e) {
        let t = super.toJSON(e);
        return (
          this.fog !== null && (t.object.fog = this.fog.toJSON()),
          this.backgroundBlurriness > 0 && (t.object.backgroundBlurriness = this.backgroundBlurriness),
          this.backgroundIntensity !== 1 && (t.object.backgroundIntensity = this.backgroundIntensity),
          (t.object.backgroundRotation = this.backgroundRotation.toArray()),
          this.environmentIntensity !== 1 && (t.object.environmentIntensity = this.environmentIntensity),
          (t.object.environmentRotation = this.environmentRotation.toArray()),
          t
        );
      }
    },
    fo = class {
      constructor(e, t) {
        (this.isInterleavedBuffer = !0),
          (this.array = e),
          (this.stride = t),
          (this.count = e !== void 0 ? e.length / t : 0),
          (this.usage = ao),
          (this.updateRanges = []),
          (this.version = 0),
          (this.uuid = ri());
      }
      onUploadCallback() {}
      set needsUpdate(e) {
        e === !0 && this.version++;
      }
      setUsage(e) {
        return (this.usage = e), this;
      }
      addUpdateRange(e, t) {
        this.updateRanges.push({ start: e, count: t });
      }
      clearUpdateRanges() {
        this.updateRanges.length = 0;
      }
      copy(e) {
        return (
          (this.array = new e.array.constructor(e.array)), (this.count = e.count), (this.stride = e.stride), (this.usage = e.usage), this
        );
      }
      copyAt(e, t, n) {
        (e *= this.stride), (n *= t.stride);
        for (let s = 0, r = this.stride; s < r; s++) this.array[e + s] = t.array[n + s];
        return this;
      }
      set(e, t = 0) {
        return this.array.set(e, t), this;
      }
      clone(e) {
        e.arrayBuffers === void 0 && (e.arrayBuffers = {}),
          this.array.buffer._uuid === void 0 && (this.array.buffer._uuid = ri()),
          e.arrayBuffers[this.array.buffer._uuid] === void 0 && (e.arrayBuffers[this.array.buffer._uuid] = this.array.slice(0).buffer);
        let t = new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),
          n = new this.constructor(t, this.stride);
        return n.setUsage(this.usage), n;
      }
      onUpload(e) {
        return (this.onUploadCallback = e), this;
      }
      toJSON(e) {
        return (
          e.arrayBuffers === void 0 && (e.arrayBuffers = {}),
          this.array.buffer._uuid === void 0 && (this.array.buffer._uuid = ri()),
          e.arrayBuffers[this.array.buffer._uuid] === void 0 &&
            (e.arrayBuffers[this.array.buffer._uuid] = Array.from(new Uint32Array(this.array.buffer))),
          { uuid: this.uuid, buffer: this.array.buffer._uuid, type: this.array.constructor.name, stride: this.stride }
        );
      }
    },
    tn = new L(),
    Hr = class i {
      constructor(e, t, n, s = !1) {
        (this.isInterleavedBufferAttribute = !0),
          (this.name = ""),
          (this.data = e),
          (this.itemSize = t),
          (this.offset = n),
          (this.normalized = s);
      }
      get count() {
        return this.data.count;
      }
      get array() {
        return this.data.array;
      }
      set needsUpdate(e) {
        this.data.needsUpdate = e;
      }
      applyMatrix4(e) {
        for (let t = 0, n = this.data.count; t < n; t++)
          tn.fromBufferAttribute(this, t), tn.applyMatrix4(e), this.setXYZ(t, tn.x, tn.y, tn.z);
        return this;
      }
      applyNormalMatrix(e) {
        for (let t = 0, n = this.count; t < n; t++)
          tn.fromBufferAttribute(this, t), tn.applyNormalMatrix(e), this.setXYZ(t, tn.x, tn.y, tn.z);
        return this;
      }
      transformDirection(e) {
        for (let t = 0, n = this.count; t < n; t++)
          tn.fromBufferAttribute(this, t), tn.transformDirection(e), this.setXYZ(t, tn.x, tn.y, tn.z);
        return this;
      }
      getComponent(e, t) {
        let n = this.array[e * this.data.stride + this.offset + t];
        return this.normalized && (n = In(n, this.array)), n;
      }
      setComponent(e, t, n) {
        return this.normalized && (n = dt(n, this.array)), (this.data.array[e * this.data.stride + this.offset + t] = n), this;
      }
      setX(e, t) {
        return this.normalized && (t = dt(t, this.array)), (this.data.array[e * this.data.stride + this.offset] = t), this;
      }
      setY(e, t) {
        return this.normalized && (t = dt(t, this.array)), (this.data.array[e * this.data.stride + this.offset + 1] = t), this;
      }
      setZ(e, t) {
        return this.normalized && (t = dt(t, this.array)), (this.data.array[e * this.data.stride + this.offset + 2] = t), this;
      }
      setW(e, t) {
        return this.normalized && (t = dt(t, this.array)), (this.data.array[e * this.data.stride + this.offset + 3] = t), this;
      }
      getX(e) {
        let t = this.data.array[e * this.data.stride + this.offset];
        return this.normalized && (t = In(t, this.array)), t;
      }
      getY(e) {
        let t = this.data.array[e * this.data.stride + this.offset + 1];
        return this.normalized && (t = In(t, this.array)), t;
      }
      getZ(e) {
        let t = this.data.array[e * this.data.stride + this.offset + 2];
        return this.normalized && (t = In(t, this.array)), t;
      }
      getW(e) {
        let t = this.data.array[e * this.data.stride + this.offset + 3];
        return this.normalized && (t = In(t, this.array)), t;
      }
      setXY(e, t, n) {
        return (
          (e = e * this.data.stride + this.offset),
          this.normalized && ((t = dt(t, this.array)), (n = dt(n, this.array))),
          (this.data.array[e + 0] = t),
          (this.data.array[e + 1] = n),
          this
        );
      }
      setXYZ(e, t, n, s) {
        return (
          (e = e * this.data.stride + this.offset),
          this.normalized && ((t = dt(t, this.array)), (n = dt(n, this.array)), (s = dt(s, this.array))),
          (this.data.array[e + 0] = t),
          (this.data.array[e + 1] = n),
          (this.data.array[e + 2] = s),
          this
        );
      }
      setXYZW(e, t, n, s, r) {
        return (
          (e = e * this.data.stride + this.offset),
          this.normalized && ((t = dt(t, this.array)), (n = dt(n, this.array)), (s = dt(s, this.array)), (r = dt(r, this.array))),
          (this.data.array[e + 0] = t),
          (this.data.array[e + 1] = n),
          (this.data.array[e + 2] = s),
          (this.data.array[e + 3] = r),
          this
        );
      }
      clone(e) {
        if (e === void 0) {
          console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");
          let t = [];
          for (let n = 0; n < this.count; n++) {
            let s = n * this.data.stride + this.offset;
            for (let r = 0; r < this.itemSize; r++) t.push(this.data.array[s + r]);
          }
          return new qt(new this.array.constructor(t), this.itemSize, this.normalized);
        } else
          return (
            e.interleavedBuffers === void 0 && (e.interleavedBuffers = {}),
            e.interleavedBuffers[this.data.uuid] === void 0 && (e.interleavedBuffers[this.data.uuid] = this.data.clone(e)),
            new i(e.interleavedBuffers[this.data.uuid], this.itemSize, this.offset, this.normalized)
          );
      }
      toJSON(e) {
        if (e === void 0) {
          console.log(
            "THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.",
          );
          let t = [];
          for (let n = 0; n < this.count; n++) {
            let s = n * this.data.stride + this.offset;
            for (let r = 0; r < this.itemSize; r++) t.push(this.data.array[s + r]);
          }
          return { itemSize: this.itemSize, type: this.array.constructor.name, array: t, normalized: this.normalized };
        } else
          return (
            e.interleavedBuffers === void 0 && (e.interleavedBuffers = {}),
            e.interleavedBuffers[this.data.uuid] === void 0 && (e.interleavedBuffers[this.data.uuid] = this.data.toJSON(e)),
            {
              isInterleavedBufferAttribute: !0,
              itemSize: this.itemSize,
              data: this.data.uuid,
              offset: this.offset,
              normalized: this.normalized,
            }
          );
      }
    },
    Ys = class extends Tn {
      constructor(e) {
        super(),
          (this.isSpriteMaterial = !0),
          (this.type = "SpriteMaterial"),
          (this.color = new $e(16777215)),
          (this.map = null),
          (this.alphaMap = null),
          (this.rotation = 0),
          (this.sizeAttenuation = !0),
          (this.transparent = !0),
          (this.fog = !0),
          this.setValues(e);
      }
      copy(e) {
        return (
          super.copy(e),
          this.color.copy(e.color),
          (this.map = e.map),
          (this.alphaMap = e.alphaMap),
          (this.rotation = e.rotation),
          (this.sizeAttenuation = e.sizeAttenuation),
          (this.fog = e.fog),
          this
        );
      }
    },
    Is,
    br = new L(),
    Fs = new L(),
    Ls = new L(),
    Ds = new Pe(),
    Tr = new Pe(),
    ad = new at(),
    ka = new L(),
    Er = new L(),
    Va = new L(),
    Qh = new Pe(),
    Mc = new Pe(),
    eu = new Pe(),
    $i = class extends yt {
      constructor(e = new Ys()) {
        if ((super(), (this.isSprite = !0), (this.type = "Sprite"), Is === void 0)) {
          Is = new Wt();
          let t = new Float32Array([-0.5, -0.5, 0, 0, 0, 0.5, -0.5, 0, 1, 0, 0.5, 0.5, 0, 1, 1, -0.5, 0.5, 0, 0, 1]),
            n = new fo(t, 5);
          Is.setIndex([0, 1, 2, 0, 2, 3]), Is.setAttribute("position", new Hr(n, 3, 0, !1)), Is.setAttribute("uv", new Hr(n, 2, 3, !1));
        }
        (this.geometry = Is), (this.material = e), (this.center = new Pe(0.5, 0.5)), (this.count = 1);
      }
      raycast(e, t) {
        e.camera === null && console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),
          Fs.setFromMatrixScale(this.matrixWorld),
          ad.copy(e.camera.matrixWorld),
          this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse, this.matrixWorld),
          Ls.setFromMatrixPosition(this.modelViewMatrix),
          e.camera.isPerspectiveCamera && this.material.sizeAttenuation === !1 && Fs.multiplyScalar(-Ls.z);
        let n = this.material.rotation,
          s,
          r;
        n !== 0 && ((r = Math.cos(n)), (s = Math.sin(n)));
        let a = this.center;
        Ha(ka.set(-0.5, -0.5, 0), Ls, a, Fs, s, r),
          Ha(Er.set(0.5, -0.5, 0), Ls, a, Fs, s, r),
          Ha(Va.set(0.5, 0.5, 0), Ls, a, Fs, s, r),
          Qh.set(0, 0),
          Mc.set(1, 0),
          eu.set(1, 1);
        let o = e.ray.intersectTriangle(ka, Er, Va, !1, br);
        if (
          o === null &&
          (Ha(Er.set(-0.5, 0.5, 0), Ls, a, Fs, s, r), Mc.set(0, 1), (o = e.ray.intersectTriangle(ka, Va, Er, !1, br)), o === null)
        )
          return;
        let c = e.ray.origin.distanceTo(br);
        c < e.near ||
          c > e.far ||
          t.push({
            distance: c,
            point: br.clone(),
            uv: Gn.getInterpolation(br, ka, Er, Va, Qh, Mc, eu, new Pe()),
            face: null,
            object: this,
          });
      }
      copy(e, t) {
        return super.copy(e, t), e.center !== void 0 && this.center.copy(e.center), (this.material = e.material), this;
      }
    };
  function Ha(i, e, t, n, s, r) {
    Ds.subVectors(i, t).addScalar(0.5).multiply(n),
      s !== void 0 ? ((Tr.x = r * Ds.x - s * Ds.y), (Tr.y = s * Ds.x + r * Ds.y)) : Tr.copy(Ds),
      i.copy(e),
      (i.x += Tr.x),
      (i.y += Tr.y),
      i.applyMatrix4(ad);
  }
  var po = class extends Qt {
    constructor(e = null, t = 1, n = 1, s, r, a, o, c, l = cn, u = cn, d, f) {
      super(null, a, o, c, l, u, s, r, d, f),
        (this.isDataTexture = !0),
        (this.image = { data: e, width: t, height: n }),
        (this.generateMipmaps = !1),
        (this.flipY = !1),
        (this.unpackAlignment = 1);
    }
  };
  var Gr = class extends qt {
      constructor(e, t, n, s = 1) {
        super(e, t, n), (this.isInstancedBufferAttribute = !0), (this.meshPerAttribute = s);
      }
      copy(e) {
        return super.copy(e), (this.meshPerAttribute = e.meshPerAttribute), this;
      }
      toJSON() {
        let e = super.toJSON();
        return (e.meshPerAttribute = this.meshPerAttribute), (e.isInstancedBufferAttribute = !0), e;
      }
    },
    Us = new at(),
    tu = new at(),
    Ga = [],
    nu = new Sn(),
    Yf = new at(),
    wr = new _t(),
    Ar = new qn(),
    ci = class extends _t {
      constructor(e, t, n) {
        super(e, t),
          (this.isInstancedMesh = !0),
          (this.instanceMatrix = new Gr(new Float32Array(n * 16), 16)),
          (this.instanceColor = null),
          (this.morphTexture = null),
          (this.count = n),
          (this.boundingBox = null),
          (this.boundingSphere = null);
        for (let s = 0; s < n; s++) this.setMatrixAt(s, Yf);
      }
      computeBoundingBox() {
        let e = this.geometry,
          t = this.count;
        this.boundingBox === null && (this.boundingBox = new Sn()),
          e.boundingBox === null && e.computeBoundingBox(),
          this.boundingBox.makeEmpty();
        for (let n = 0; n < t; n++) this.getMatrixAt(n, Us), nu.copy(e.boundingBox).applyMatrix4(Us), this.boundingBox.union(nu);
      }
      computeBoundingSphere() {
        let e = this.geometry,
          t = this.count;
        this.boundingSphere === null && (this.boundingSphere = new qn()),
          e.boundingSphere === null && e.computeBoundingSphere(),
          this.boundingSphere.makeEmpty();
        for (let n = 0; n < t; n++) this.getMatrixAt(n, Us), Ar.copy(e.boundingSphere).applyMatrix4(Us), this.boundingSphere.union(Ar);
      }
      copy(e, t) {
        return (
          super.copy(e, t),
          this.instanceMatrix.copy(e.instanceMatrix),
          e.morphTexture !== null && (this.morphTexture = e.morphTexture.clone()),
          e.instanceColor !== null && (this.instanceColor = e.instanceColor.clone()),
          (this.count = e.count),
          e.boundingBox !== null && (this.boundingBox = e.boundingBox.clone()),
          e.boundingSphere !== null && (this.boundingSphere = e.boundingSphere.clone()),
          this
        );
      }
      getColorAt(e, t) {
        t.fromArray(this.instanceColor.array, e * 3);
      }
      getMatrixAt(e, t) {
        t.fromArray(this.instanceMatrix.array, e * 16);
      }
      getMorphAt(e, t) {
        let n = t.morphTargetInfluences,
          s = this.morphTexture.source.data.data,
          r = n.length + 1,
          a = e * r + 1;
        for (let o = 0; o < n.length; o++) n[o] = s[a + o];
      }
      raycast(e, t) {
        let n = this.matrixWorld,
          s = this.count;
        if (
          ((wr.geometry = this.geometry),
          (wr.material = this.material),
          wr.material !== void 0 &&
            (this.boundingSphere === null && this.computeBoundingSphere(),
            Ar.copy(this.boundingSphere),
            Ar.applyMatrix4(n),
            e.ray.intersectsSphere(Ar) !== !1))
        )
          for (let r = 0; r < s; r++) {
            this.getMatrixAt(r, Us), tu.multiplyMatrices(n, Us), (wr.matrixWorld = tu), wr.raycast(e, Ga);
            for (let a = 0, o = Ga.length; a < o; a++) {
              let c = Ga[a];
              (c.instanceId = r), (c.object = this), t.push(c);
            }
            Ga.length = 0;
          }
      }
      setColorAt(e, t) {
        this.instanceColor === null && (this.instanceColor = new Gr(new Float32Array(this.instanceMatrix.count * 3).fill(1), 3)),
          t.toArray(this.instanceColor.array, e * 3);
      }
      setMatrixAt(e, t) {
        t.toArray(this.instanceMatrix.array, e * 16);
      }
      setMorphAt(e, t) {
        let n = t.morphTargetInfluences,
          s = n.length + 1;
        this.morphTexture === null && (this.morphTexture = new po(new Float32Array(s * this.count), s, this.count, Qo, On));
        let r = this.morphTexture.source.data.data,
          a = 0;
        for (let l = 0; l < n.length; l++) a += n[l];
        let o = this.geometry.morphTargetsRelative ? 1 : 1 - a,
          c = s * e;
        (r[c] = o), r.set(n, c + 1);
      }
      updateMorphTargets() {}
      dispose() {
        this.dispatchEvent({ type: "dispose" }), this.morphTexture !== null && (this.morphTexture.dispose(), (this.morphTexture = null));
      }
    },
    Sc = new L(),
    Zf = new L(),
    Jf = new Qe(),
    Mn = class {
      constructor(e = new L(1, 0, 0), t = 0) {
        (this.isPlane = !0), (this.normal = e), (this.constant = t);
      }
      set(e, t) {
        return this.normal.copy(e), (this.constant = t), this;
      }
      setComponents(e, t, n, s) {
        return this.normal.set(e, t, n), (this.constant = s), this;
      }
      setFromNormalAndCoplanarPoint(e, t) {
        return this.normal.copy(e), (this.constant = -t.dot(this.normal)), this;
      }
      setFromCoplanarPoints(e, t, n) {
        let s = Sc.subVectors(n, t).cross(Zf.subVectors(e, t)).normalize();
        return this.setFromNormalAndCoplanarPoint(s, e), this;
      }
      copy(e) {
        return this.normal.copy(e.normal), (this.constant = e.constant), this;
      }
      normalize() {
        let e = 1 / this.normal.length();
        return this.normal.multiplyScalar(e), (this.constant *= e), this;
      }
      negate() {
        return (this.constant *= -1), this.normal.negate(), this;
      }
      distanceToPoint(e) {
        return this.normal.dot(e) + this.constant;
      }
      distanceToSphere(e) {
        return this.distanceToPoint(e.center) - e.radius;
      }
      projectPoint(e, t) {
        return t.copy(e).addScaledVector(this.normal, -this.distanceToPoint(e));
      }
      intersectLine(e, t) {
        let n = e.delta(Sc),
          s = this.normal.dot(n);
        if (s === 0) return this.distanceToPoint(e.start) === 0 ? t.copy(e.start) : null;
        let r = -(e.start.dot(this.normal) + this.constant) / s;
        return r < 0 || r > 1 ? null : t.copy(e.start).addScaledVector(n, r);
      }
      intersectsLine(e) {
        let t = this.distanceToPoint(e.start),
          n = this.distanceToPoint(e.end);
        return (t < 0 && n > 0) || (n < 0 && t > 0);
      }
      intersectsBox(e) {
        return e.intersectsPlane(this);
      }
      intersectsSphere(e) {
        return e.intersectsPlane(this);
      }
      coplanarPoint(e) {
        return e.copy(this.normal).multiplyScalar(-this.constant);
      }
      applyMatrix4(e, t) {
        let n = t || Jf.getNormalMatrix(e),
          s = this.coplanarPoint(Sc).applyMatrix4(e),
          r = this.normal.applyMatrix3(n).normalize();
        return (this.constant = -s.dot(r)), this;
      }
      translate(e) {
        return (this.constant -= e.dot(this.normal)), this;
      }
      equals(e) {
        return e.normal.equals(this.normal) && e.constant === this.constant;
      }
      clone() {
        return new this.constructor().copy(this);
      }
    },
    qi = new qn(),
    Kf = new Pe(0.5, 0.5),
    Wa = new L(),
    Zs = class {
      constructor(e = new Mn(), t = new Mn(), n = new Mn(), s = new Mn(), r = new Mn(), a = new Mn()) {
        this.planes = [e, t, n, s, r, a];
      }
      set(e, t, n, s, r, a) {
        let o = this.planes;
        return o[0].copy(e), o[1].copy(t), o[2].copy(n), o[3].copy(s), o[4].copy(r), o[5].copy(a), this;
      }
      copy(e) {
        let t = this.planes;
        for (let n = 0; n < 6; n++) t[n].copy(e.planes[n]);
        return this;
      }
      setFromProjectionMatrix(e, t = Fn, n = !1) {
        let s = this.planes,
          r = e.elements,
          a = r[0],
          o = r[1],
          c = r[2],
          l = r[3],
          u = r[4],
          d = r[5],
          f = r[6],
          p = r[7],
          g = r[8],
          x = r[9],
          m = r[10],
          h = r[11],
          v = r[12],
          T = r[13],
          y = r[14],
          P = r[15];
        if (
          (s[0].setComponents(l - a, p - u, h - g, P - v).normalize(),
          s[1].setComponents(l + a, p + u, h + g, P + v).normalize(),
          s[2].setComponents(l + o, p + d, h + x, P + T).normalize(),
          s[3].setComponents(l - o, p - d, h - x, P - T).normalize(),
          n)
        )
          s[4].setComponents(c, f, m, y).normalize(), s[5].setComponents(l - c, p - f, h - m, P - y).normalize();
        else if ((s[4].setComponents(l - c, p - f, h - m, P - y).normalize(), t === Fn))
          s[5].setComponents(l + c, p + f, h + m, P + y).normalize();
        else if (t === Ur) s[5].setComponents(c, f, m, y).normalize();
        else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: " + t);
        return this;
      }
      intersectsObject(e) {
        if (e.boundingSphere !== void 0)
          e.boundingSphere === null && e.computeBoundingSphere(), qi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);
        else {
          let t = e.geometry;
          t.boundingSphere === null && t.computeBoundingSphere(), qi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld);
        }
        return this.intersectsSphere(qi);
      }
      intersectsSprite(e) {
        qi.center.set(0, 0, 0);
        let t = Kf.distanceTo(e.center);
        return (qi.radius = 0.7071067811865476 + t), qi.applyMatrix4(e.matrixWorld), this.intersectsSphere(qi);
      }
      intersectsSphere(e) {
        let t = this.planes,
          n = e.center,
          s = -e.radius;
        for (let r = 0; r < 6; r++) if (t[r].distanceToPoint(n) < s) return !1;
        return !0;
      }
      intersectsBox(e) {
        let t = this.planes;
        for (let n = 0; n < 6; n++) {
          let s = t[n];
          if (
            ((Wa.x = s.normal.x > 0 ? e.max.x : e.min.x),
            (Wa.y = s.normal.y > 0 ? e.max.y : e.min.y),
            (Wa.z = s.normal.z > 0 ? e.max.z : e.min.z),
            s.distanceToPoint(Wa) < 0)
          )
            return !1;
        }
        return !0;
      }
      containsPoint(e) {
        let t = this.planes;
        for (let n = 0; n < 6; n++) if (t[n].distanceToPoint(e) < 0) return !1;
        return !0;
      }
      clone() {
        return new this.constructor().copy(this);
      }
    };
  var ji = class extends Tn {
      constructor(e) {
        super(),
          (this.isLineBasicMaterial = !0),
          (this.type = "LineBasicMaterial"),
          (this.color = new $e(16777215)),
          (this.map = null),
          (this.linewidth = 1),
          (this.linecap = "round"),
          (this.linejoin = "round"),
          (this.fog = !0),
          this.setValues(e);
      }
      copy(e) {
        return (
          super.copy(e),
          this.color.copy(e.color),
          (this.map = e.map),
          (this.linewidth = e.linewidth),
          (this.linecap = e.linecap),
          (this.linejoin = e.linejoin),
          (this.fog = e.fog),
          this
        );
      }
    },
    mo = new L(),
    go = new L(),
    iu = new at(),
    Rr = new li(),
    Xa = new qn(),
    bc = new L(),
    su = new L(),
    _o = class extends yt {
      constructor(e = new Wt(), t = new ji()) {
        super(),
          (this.isLine = !0),
          (this.type = "Line"),
          (this.geometry = e),
          (this.material = t),
          (this.morphTargetDictionary = void 0),
          (this.morphTargetInfluences = void 0),
          this.updateMorphTargets();
      }
      copy(e, t) {
        return (
          super.copy(e, t),
          (this.material = Array.isArray(e.material) ? e.material.slice() : e.material),
          (this.geometry = e.geometry),
          this
        );
      }
      computeLineDistances() {
        let e = this.geometry;
        if (e.index === null) {
          let t = e.attributes.position,
            n = [0];
          for (let s = 1, r = t.count; s < r; s++)
            mo.fromBufferAttribute(t, s - 1), go.fromBufferAttribute(t, s), (n[s] = n[s - 1]), (n[s] += mo.distanceTo(go));
          e.setAttribute("lineDistance", new Mt(n, 1));
        } else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");
        return this;
      }
      raycast(e, t) {
        let n = this.geometry,
          s = this.matrixWorld,
          r = e.params.Line.threshold,
          a = n.drawRange;
        if (
          (n.boundingSphere === null && n.computeBoundingSphere(),
          Xa.copy(n.boundingSphere),
          Xa.applyMatrix4(s),
          (Xa.radius += r),
          e.ray.intersectsSphere(Xa) === !1)
        )
          return;
        iu.copy(s).invert(), Rr.copy(e.ray).applyMatrix4(iu);
        let o = r / ((this.scale.x + this.scale.y + this.scale.z) / 3),
          c = o * o,
          l = this.isLineSegments ? 2 : 1,
          u = n.index,
          f = n.attributes.position;
        if (u !== null) {
          let p = Math.max(0, a.start),
            g = Math.min(u.count, a.start + a.count);
          for (let x = p, m = g - 1; x < m; x += l) {
            let h = u.getX(x),
              v = u.getX(x + 1),
              T = qa(this, e, Rr, c, h, v, x);
            T && t.push(T);
          }
          if (this.isLineLoop) {
            let x = u.getX(g - 1),
              m = u.getX(p),
              h = qa(this, e, Rr, c, x, m, g - 1);
            h && t.push(h);
          }
        } else {
          let p = Math.max(0, a.start),
            g = Math.min(f.count, a.start + a.count);
          for (let x = p, m = g - 1; x < m; x += l) {
            let h = qa(this, e, Rr, c, x, x + 1, x);
            h && t.push(h);
          }
          if (this.isLineLoop) {
            let x = qa(this, e, Rr, c, g - 1, p, g - 1);
            x && t.push(x);
          }
        }
      }
      updateMorphTargets() {
        let t = this.geometry.morphAttributes,
          n = Object.keys(t);
        if (n.length > 0) {
          let s = t[n[0]];
          if (s !== void 0) {
            (this.morphTargetInfluences = []), (this.morphTargetDictionary = {});
            for (let r = 0, a = s.length; r < a; r++) {
              let o = s[r].name || String(r);
              this.morphTargetInfluences.push(0), (this.morphTargetDictionary[o] = r);
            }
          }
        }
      }
    };
  function qa(i, e, t, n, s, r, a) {
    let o = i.geometry.attributes.position;
    if ((mo.fromBufferAttribute(o, s), go.fromBufferAttribute(o, r), t.distanceSqToSegment(mo, go, bc, su) > n)) return;
    bc.applyMatrix4(i.matrixWorld);
    let l = e.ray.origin.distanceTo(bc);
    if (!(l < e.near || l > e.far))
      return {
        distance: l,
        point: su.clone().applyMatrix4(i.matrixWorld),
        index: a,
        face: null,
        faceIndex: null,
        barycoord: null,
        object: i,
      };
  }
  var ru = new L(),
    au = new L(),
    Js = class extends _o {
      constructor(e, t) {
        super(e, t), (this.isLineSegments = !0), (this.type = "LineSegments");
      }
      computeLineDistances() {
        let e = this.geometry;
        if (e.index === null) {
          let t = e.attributes.position,
            n = [];
          for (let s = 0, r = t.count; s < r; s += 2)
            ru.fromBufferAttribute(t, s),
              au.fromBufferAttribute(t, s + 1),
              (n[s] = s === 0 ? 0 : n[s - 1]),
              (n[s + 1] = n[s] + ru.distanceTo(au));
          e.setAttribute("lineDistance", new Mt(n, 1));
        } else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");
        return this;
      }
    };
  var Ks = class extends Tn {
      constructor(e) {
        super(),
          (this.isPointsMaterial = !0),
          (this.type = "PointsMaterial"),
          (this.color = new $e(16777215)),
          (this.map = null),
          (this.alphaMap = null),
          (this.size = 1),
          (this.sizeAttenuation = !0),
          (this.fog = !0),
          this.setValues(e);
      }
      copy(e) {
        return (
          super.copy(e),
          this.color.copy(e.color),
          (this.map = e.map),
          (this.alphaMap = e.alphaMap),
          (this.size = e.size),
          (this.sizeAttenuation = e.sizeAttenuation),
          (this.fog = e.fog),
          this
        );
      }
    },
    ou = new at(),
    Dc = new li(),
    Ya = new qn(),
    Za = new L(),
    Wr = class extends yt {
      constructor(e = new Wt(), t = new Ks()) {
        super(),
          (this.isPoints = !0),
          (this.type = "Points"),
          (this.geometry = e),
          (this.material = t),
          (this.morphTargetDictionary = void 0),
          (this.morphTargetInfluences = void 0),
          this.updateMorphTargets();
      }
      copy(e, t) {
        return (
          super.copy(e, t),
          (this.material = Array.isArray(e.material) ? e.material.slice() : e.material),
          (this.geometry = e.geometry),
          this
        );
      }
      raycast(e, t) {
        let n = this.geometry,
          s = this.matrixWorld,
          r = e.params.Points.threshold,
          a = n.drawRange;
        if (
          (n.boundingSphere === null && n.computeBoundingSphere(),
          Ya.copy(n.boundingSphere),
          Ya.applyMatrix4(s),
          (Ya.radius += r),
          e.ray.intersectsSphere(Ya) === !1)
        )
          return;
        ou.copy(s).invert(), Dc.copy(e.ray).applyMatrix4(ou);
        let o = r / ((this.scale.x + this.scale.y + this.scale.z) / 3),
          c = o * o,
          l = n.index,
          d = n.attributes.position;
        if (l !== null) {
          let f = Math.max(0, a.start),
            p = Math.min(l.count, a.start + a.count);
          for (let g = f, x = p; g < x; g++) {
            let m = l.getX(g);
            Za.fromBufferAttribute(d, m), lu(Za, m, c, s, e, t, this);
          }
        } else {
          let f = Math.max(0, a.start),
            p = Math.min(d.count, a.start + a.count);
          for (let g = f, x = p; g < x; g++) Za.fromBufferAttribute(d, g), lu(Za, g, c, s, e, t, this);
        }
      }
      updateMorphTargets() {
        let t = this.geometry.morphAttributes,
          n = Object.keys(t);
        if (n.length > 0) {
          let s = t[n[0]];
          if (s !== void 0) {
            (this.morphTargetInfluences = []), (this.morphTargetDictionary = {});
            for (let r = 0, a = s.length; r < a; r++) {
              let o = s[r].name || String(r);
              this.morphTargetInfluences.push(0), (this.morphTargetDictionary[o] = r);
            }
          }
        }
      }
    };
  function lu(i, e, t, n, s, r, a) {
    let o = Dc.distanceSqToPoint(i);
    if (o < t) {
      let c = new L();
      Dc.closestPointToPoint(i, c), c.applyMatrix4(n);
      let l = s.ray.origin.distanceTo(c);
      if (l < s.near || l > s.far) return;
      r.push({ distance: l, distanceToRay: Math.sqrt(o), point: c, index: e, face: null, faceIndex: null, barycoord: null, object: a });
    }
  }
  var Xr = class extends Qt {
      constructor(e, t, n, s, r, a, o, c, l) {
        super(e, t, n, s, r, a, o, c, l), (this.isCanvasTexture = !0), (this.needsUpdate = !0);
      }
    },
    qr = class extends Qt {
      constructor(e, t, n = Di, s, r, a, o = cn, c = cn, l, u = ks, d = 1) {
        if (u !== ks && u !== or) throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");
        let f = { width: e, height: t, depth: d };
        super(f, s, r, a, o, c, u, n, l),
          (this.isDepthTexture = !0),
          (this.flipY = !1),
          (this.generateMipmaps = !1),
          (this.compareFunction = null);
      }
      copy(e) {
        return super.copy(e), (this.source = new Ws(Object.assign({}, e.image))), (this.compareFunction = e.compareFunction), this;
      }
      toJSON(e) {
        let t = super.toJSON(e);
        return this.compareFunction !== null && (t.compareFunction = this.compareFunction), t;
      }
    },
    Yr = class extends Qt {
      constructor(e = null) {
        super(), (this.sourceTexture = e), (this.isExternalTexture = !0);
      }
      copy(e) {
        return super.copy(e), (this.sourceTexture = e.sourceTexture), this;
      }
    };
  var Ri = class i extends Wt {
      constructor(e = 1, t = 1, n = 1, s = 32, r = 1, a = !1, o = 0, c = Math.PI * 2) {
        super(),
          (this.type = "CylinderGeometry"),
          (this.parameters = {
            radiusTop: e,
            radiusBottom: t,
            height: n,
            radialSegments: s,
            heightSegments: r,
            openEnded: a,
            thetaStart: o,
            thetaLength: c,
          });
        let l = this;
        (s = Math.floor(s)), (r = Math.floor(r));
        let u = [],
          d = [],
          f = [],
          p = [],
          g = 0,
          x = [],
          m = n / 2,
          h = 0;
        v(),
          a === !1 && (e > 0 && T(!0), t > 0 && T(!1)),
          this.setIndex(u),
          this.setAttribute("position", new Mt(d, 3)),
          this.setAttribute("normal", new Mt(f, 3)),
          this.setAttribute("uv", new Mt(p, 2));
        function v() {
          let y = new L(),
            P = new L(),
            C = 0,
            I = (t - e) / n;
          for (let N = 0; N <= r; N++) {
            let E = [],
              S = N / r,
              O = S * (t - e) + e;
            for (let z = 0; z <= s; z++) {
              let D = z / s,
                $ = D * c + o,
                oe = Math.sin($),
                ne = Math.cos($);
              (P.x = O * oe),
                (P.y = -S * n + m),
                (P.z = O * ne),
                d.push(P.x, P.y, P.z),
                y.set(oe, I, ne).normalize(),
                f.push(y.x, y.y, y.z),
                p.push(D, 1 - S),
                E.push(g++);
            }
            x.push(E);
          }
          for (let N = 0; N < s; N++)
            for (let E = 0; E < r; E++) {
              let S = x[E][N],
                O = x[E + 1][N],
                z = x[E + 1][N + 1],
                D = x[E][N + 1];
              (e > 0 || E !== 0) && (u.push(S, O, D), (C += 3)), (t > 0 || E !== r - 1) && (u.push(O, z, D), (C += 3));
            }
          l.addGroup(h, C, 0), (h += C);
        }
        function T(y) {
          let P = g,
            C = new Pe(),
            I = new L(),
            N = 0,
            E = y === !0 ? e : t,
            S = y === !0 ? 1 : -1;
          for (let z = 1; z <= s; z++) d.push(0, m * S, 0), f.push(0, S, 0), p.push(0.5, 0.5), g++;
          let O = g;
          for (let z = 0; z <= s; z++) {
            let $ = (z / s) * c + o,
              oe = Math.cos($),
              ne = Math.sin($);
            (I.x = E * ne),
              (I.y = m * S),
              (I.z = E * oe),
              d.push(I.x, I.y, I.z),
              f.push(0, S, 0),
              (C.x = oe * 0.5 + 0.5),
              (C.y = ne * 0.5 * S + 0.5),
              p.push(C.x, C.y),
              g++;
          }
          for (let z = 0; z < s; z++) {
            let D = P + z,
              $ = O + z;
            y === !0 ? u.push($, $ + 1, D) : u.push($ + 1, $, D), (N += 3);
          }
          l.addGroup(h, N, y === !0 ? 1 : 2), (h += N);
        }
      }
      copy(e) {
        return super.copy(e), (this.parameters = Object.assign({}, e.parameters)), this;
      }
      static fromJSON(e) {
        return new i(e.radiusTop, e.radiusBottom, e.height, e.radialSegments, e.heightSegments, e.openEnded, e.thetaStart, e.thetaLength);
      }
    },
    hi = class i extends Ri {
      constructor(e = 1, t = 1, n = 32, s = 1, r = !1, a = 0, o = Math.PI * 2) {
        super(0, e, t, n, s, r, a, o),
          (this.type = "ConeGeometry"),
          (this.parameters = { radius: e, height: t, radialSegments: n, heightSegments: s, openEnded: r, thetaStart: a, thetaLength: o });
      }
      static fromJSON(e) {
        return new i(e.radius, e.height, e.radialSegments, e.heightSegments, e.openEnded, e.thetaStart, e.thetaLength);
      }
    },
    Zr = class i extends Wt {
      constructor(e = [], t = [], n = 1, s = 0) {
        super(), (this.type = "PolyhedronGeometry"), (this.parameters = { vertices: e, indices: t, radius: n, detail: s });
        let r = [],
          a = [];
        o(s),
          l(n),
          u(),
          this.setAttribute("position", new Mt(r, 3)),
          this.setAttribute("normal", new Mt(r.slice(), 3)),
          this.setAttribute("uv", new Mt(a, 2)),
          s === 0 ? this.computeVertexNormals() : this.normalizeNormals();
        function o(v) {
          let T = new L(),
            y = new L(),
            P = new L();
          for (let C = 0; C < t.length; C += 3) p(t[C + 0], T), p(t[C + 1], y), p(t[C + 2], P), c(T, y, P, v);
        }
        function c(v, T, y, P) {
          let C = P + 1,
            I = [];
          for (let N = 0; N <= C; N++) {
            I[N] = [];
            let E = v.clone().lerp(y, N / C),
              S = T.clone().lerp(y, N / C),
              O = C - N;
            for (let z = 0; z <= O; z++) z === 0 && N === C ? (I[N][z] = E) : (I[N][z] = E.clone().lerp(S, z / O));
          }
          for (let N = 0; N < C; N++)
            for (let E = 0; E < 2 * (C - N) - 1; E++) {
              let S = Math.floor(E / 2);
              E % 2 === 0 ? (f(I[N][S + 1]), f(I[N + 1][S]), f(I[N][S])) : (f(I[N][S + 1]), f(I[N + 1][S + 1]), f(I[N + 1][S]));
            }
        }
        function l(v) {
          let T = new L();
          for (let y = 0; y < r.length; y += 3)
            (T.x = r[y + 0]),
              (T.y = r[y + 1]),
              (T.z = r[y + 2]),
              T.normalize().multiplyScalar(v),
              (r[y + 0] = T.x),
              (r[y + 1] = T.y),
              (r[y + 2] = T.z);
        }
        function u() {
          let v = new L();
          for (let T = 0; T < r.length; T += 3) {
            (v.x = r[T + 0]), (v.y = r[T + 1]), (v.z = r[T + 2]);
            let y = m(v) / 2 / Math.PI + 0.5,
              P = h(v) / Math.PI + 0.5;
            a.push(y, 1 - P);
          }
          g(), d();
        }
        function d() {
          for (let v = 0; v < a.length; v += 6) {
            let T = a[v + 0],
              y = a[v + 2],
              P = a[v + 4],
              C = Math.max(T, y, P),
              I = Math.min(T, y, P);
            C > 0.9 && I < 0.1 && (T < 0.2 && (a[v + 0] += 1), y < 0.2 && (a[v + 2] += 1), P < 0.2 && (a[v + 4] += 1));
          }
        }
        function f(v) {
          r.push(v.x, v.y, v.z);
        }
        function p(v, T) {
          let y = v * 3;
          (T.x = e[y + 0]), (T.y = e[y + 1]), (T.z = e[y + 2]);
        }
        function g() {
          let v = new L(),
            T = new L(),
            y = new L(),
            P = new L(),
            C = new Pe(),
            I = new Pe(),
            N = new Pe();
          for (let E = 0, S = 0; E < r.length; E += 9, S += 6) {
            v.set(r[E + 0], r[E + 1], r[E + 2]),
              T.set(r[E + 3], r[E + 4], r[E + 5]),
              y.set(r[E + 6], r[E + 7], r[E + 8]),
              C.set(a[S + 0], a[S + 1]),
              I.set(a[S + 2], a[S + 3]),
              N.set(a[S + 4], a[S + 5]),
              P.copy(v).add(T).add(y).divideScalar(3);
            let O = m(P);
            x(C, S + 0, v, O), x(I, S + 2, T, O), x(N, S + 4, y, O);
          }
        }
        function x(v, T, y, P) {
          P < 0 && v.x === 1 && (a[T] = v.x - 1), y.x === 0 && y.z === 0 && (a[T] = P / 2 / Math.PI + 0.5);
        }
        function m(v) {
          return Math.atan2(v.z, -v.x);
        }
        function h(v) {
          return Math.atan2(-v.y, Math.sqrt(v.x * v.x + v.z * v.z));
        }
      }
      copy(e) {
        return super.copy(e), (this.parameters = Object.assign({}, e.parameters)), this;
      }
      static fromJSON(e) {
        return new i(e.vertices, e.indices, e.radius, e.details);
      }
    },
    Jr = class i extends Zr {
      constructor(e = 1, t = 0) {
        let n = (1 + Math.sqrt(5)) / 2,
          s = 1 / n,
          r = [
            -1,
            -1,
            -1,
            -1,
            -1,
            1,
            -1,
            1,
            -1,
            -1,
            1,
            1,
            1,
            -1,
            -1,
            1,
            -1,
            1,
            1,
            1,
            -1,
            1,
            1,
            1,
            0,
            -s,
            -n,
            0,
            -s,
            n,
            0,
            s,
            -n,
            0,
            s,
            n,
            -s,
            -n,
            0,
            -s,
            n,
            0,
            s,
            -n,
            0,
            s,
            n,
            0,
            -n,
            0,
            -s,
            n,
            0,
            -s,
            -n,
            0,
            s,
            n,
            0,
            s,
          ],
          a = [
            3, 11, 7, 3, 7, 15, 3, 15, 13, 7, 19, 17, 7, 17, 6, 7, 6, 15, 17, 4, 8, 17, 8, 10, 17, 10, 6, 8, 0, 16, 8, 16, 2, 8, 2, 10, 0,
            12, 1, 0, 1, 18, 0, 18, 16, 6, 10, 2, 6, 2, 13, 6, 13, 15, 2, 16, 18, 2, 18, 3, 2, 3, 13, 18, 1, 9, 18, 9, 11, 18, 11, 3, 4, 14,
            12, 4, 12, 0, 4, 0, 8, 11, 9, 5, 11, 5, 19, 11, 19, 7, 19, 5, 14, 19, 14, 4, 19, 4, 17, 1, 12, 14, 1, 14, 5, 1, 5, 9,
          ];
        super(r, a, e, t), (this.type = "DodecahedronGeometry"), (this.parameters = { radius: e, detail: t });
      }
      static fromJSON(e) {
        return new i(e.radius, e.detail);
      }
    },
    Ja = new L(),
    Ka = new L(),
    Tc = new L(),
    $a = new Gn(),
    $s = class extends Wt {
      constructor(e = null, t = 1) {
        if ((super(), (this.type = "EdgesGeometry"), (this.parameters = { geometry: e, thresholdAngle: t }), e !== null)) {
          let s = Math.pow(10, 4),
            r = Math.cos(Os * t),
            a = e.getIndex(),
            o = e.getAttribute("position"),
            c = a ? a.count : o.count,
            l = [0, 0, 0],
            u = ["a", "b", "c"],
            d = new Array(3),
            f = {},
            p = [];
          for (let g = 0; g < c; g += 3) {
            a ? ((l[0] = a.getX(g)), (l[1] = a.getX(g + 1)), (l[2] = a.getX(g + 2))) : ((l[0] = g), (l[1] = g + 1), (l[2] = g + 2));
            let { a: x, b: m, c: h } = $a;
            if (
              (x.fromBufferAttribute(o, l[0]),
              m.fromBufferAttribute(o, l[1]),
              h.fromBufferAttribute(o, l[2]),
              $a.getNormal(Tc),
              (d[0] = `${Math.round(x.x * s)},${Math.round(x.y * s)},${Math.round(x.z * s)}`),
              (d[1] = `${Math.round(m.x * s)},${Math.round(m.y * s)},${Math.round(m.z * s)}`),
              (d[2] = `${Math.round(h.x * s)},${Math.round(h.y * s)},${Math.round(h.z * s)}`),
              !(d[0] === d[1] || d[1] === d[2] || d[2] === d[0]))
            )
              for (let v = 0; v < 3; v++) {
                let T = (v + 1) % 3,
                  y = d[v],
                  P = d[T],
                  C = $a[u[v]],
                  I = $a[u[T]],
                  N = `${y}_${P}`,
                  E = `${P}_${y}`;
                E in f && f[E]
                  ? (Tc.dot(f[E].normal) <= r && (p.push(C.x, C.y, C.z), p.push(I.x, I.y, I.z)), (f[E] = null))
                  : N in f || (f[N] = { index0: l[v], index1: l[T], normal: Tc.clone() });
              }
          }
          for (let g in f)
            if (f[g]) {
              let { index0: x, index1: m } = f[g];
              Ja.fromBufferAttribute(o, x), Ka.fromBufferAttribute(o, m), p.push(Ja.x, Ja.y, Ja.z), p.push(Ka.x, Ka.y, Ka.z);
            }
          this.setAttribute("position", new Mt(p, 3));
        }
      }
      copy(e) {
        return super.copy(e), (this.parameters = Object.assign({}, e.parameters)), this;
      }
    },
    mn = class {
      constructor() {
        (this.type = "Curve"), (this.arcLengthDivisions = 200), (this.needsUpdate = !1), (this.cacheArcLengths = null);
      }
      getPoint() {
        console.warn("THREE.Curve: .getPoint() not implemented.");
      }
      getPointAt(e, t) {
        let n = this.getUtoTmapping(e);
        return this.getPoint(n, t);
      }
      getPoints(e = 5) {
        let t = [];
        for (let n = 0; n <= e; n++) t.push(this.getPoint(n / e));
        return t;
      }
      getSpacedPoints(e = 5) {
        let t = [];
        for (let n = 0; n <= e; n++) t.push(this.getPointAt(n / e));
        return t;
      }
      getLength() {
        let e = this.getLengths();
        return e[e.length - 1];
      }
      getLengths(e = this.arcLengthDivisions) {
        if (this.cacheArcLengths && this.cacheArcLengths.length === e + 1 && !this.needsUpdate) return this.cacheArcLengths;
        this.needsUpdate = !1;
        let t = [],
          n,
          s = this.getPoint(0),
          r = 0;
        t.push(0);
        for (let a = 1; a <= e; a++) (n = this.getPoint(a / e)), (r += n.distanceTo(s)), t.push(r), (s = n);
        return (this.cacheArcLengths = t), t;
      }
      updateArcLengths() {
        (this.needsUpdate = !0), this.getLengths();
      }
      getUtoTmapping(e, t = null) {
        let n = this.getLengths(),
          s = 0,
          r = n.length,
          a;
        t ? (a = t) : (a = e * n[r - 1]);
        let o = 0,
          c = r - 1,
          l;
        for (; o <= c; )
          if (((s = Math.floor(o + (c - o) / 2)), (l = n[s] - a), l < 0)) o = s + 1;
          else if (l > 0) c = s - 1;
          else {
            c = s;
            break;
          }
        if (((s = c), n[s] === a)) return s / (r - 1);
        let u = n[s],
          f = n[s + 1] - u,
          p = (a - u) / f;
        return (s + p) / (r - 1);
      }
      getTangent(e, t) {
        let s = e - 1e-4,
          r = e + 1e-4;
        s < 0 && (s = 0), r > 1 && (r = 1);
        let a = this.getPoint(s),
          o = this.getPoint(r),
          c = t || (a.isVector2 ? new Pe() : new L());
        return c.copy(o).sub(a).normalize(), c;
      }
      getTangentAt(e, t) {
        let n = this.getUtoTmapping(e);
        return this.getTangent(n, t);
      }
      computeFrenetFrames(e, t = !1) {
        let n = new L(),
          s = [],
          r = [],
          a = [],
          o = new L(),
          c = new at();
        for (let p = 0; p <= e; p++) {
          let g = p / e;
          s[p] = this.getTangentAt(g, new L());
        }
        (r[0] = new L()), (a[0] = new L());
        let l = Number.MAX_VALUE,
          u = Math.abs(s[0].x),
          d = Math.abs(s[0].y),
          f = Math.abs(s[0].z);
        u <= l && ((l = u), n.set(1, 0, 0)),
          d <= l && ((l = d), n.set(0, 1, 0)),
          f <= l && n.set(0, 0, 1),
          o.crossVectors(s[0], n).normalize(),
          r[0].crossVectors(s[0], o),
          a[0].crossVectors(s[0], r[0]);
        for (let p = 1; p <= e; p++) {
          if (((r[p] = r[p - 1].clone()), (a[p] = a[p - 1].clone()), o.crossVectors(s[p - 1], s[p]), o.length() > Number.EPSILON)) {
            o.normalize();
            let g = Math.acos(nt(s[p - 1].dot(s[p]), -1, 1));
            r[p].applyMatrix4(c.makeRotationAxis(o, g));
          }
          a[p].crossVectors(s[p], r[p]);
        }
        if (t === !0) {
          let p = Math.acos(nt(r[0].dot(r[e]), -1, 1));
          (p /= e), s[0].dot(o.crossVectors(r[0], r[e])) > 0 && (p = -p);
          for (let g = 1; g <= e; g++) r[g].applyMatrix4(c.makeRotationAxis(s[g], p * g)), a[g].crossVectors(s[g], r[g]);
        }
        return { tangents: s, normals: r, binormals: a };
      }
      clone() {
        return new this.constructor().copy(this);
      }
      copy(e) {
        return (this.arcLengthDivisions = e.arcLengthDivisions), this;
      }
      toJSON() {
        let e = { metadata: { version: 4.7, type: "Curve", generator: "Curve.toJSON" } };
        return (e.arcLengthDivisions = this.arcLengthDivisions), (e.type = this.type), e;
      }
      fromJSON(e) {
        return (this.arcLengthDivisions = e.arcLengthDivisions), this;
      }
    },
    Kr = class extends mn {
      constructor(e = 0, t = 0, n = 1, s = 1, r = 0, a = Math.PI * 2, o = !1, c = 0) {
        super(),
          (this.isEllipseCurve = !0),
          (this.type = "EllipseCurve"),
          (this.aX = e),
          (this.aY = t),
          (this.xRadius = n),
          (this.yRadius = s),
          (this.aStartAngle = r),
          (this.aEndAngle = a),
          (this.aClockwise = o),
          (this.aRotation = c);
      }
      getPoint(e, t = new Pe()) {
        let n = t,
          s = Math.PI * 2,
          r = this.aEndAngle - this.aStartAngle,
          a = Math.abs(r) < Number.EPSILON;
        for (; r < 0; ) r += s;
        for (; r > s; ) r -= s;
        r < Number.EPSILON && (a ? (r = 0) : (r = s)), this.aClockwise === !0 && !a && (r === s ? (r = -s) : (r = r - s));
        let o = this.aStartAngle + e * r,
          c = this.aX + this.xRadius * Math.cos(o),
          l = this.aY + this.yRadius * Math.sin(o);
        if (this.aRotation !== 0) {
          let u = Math.cos(this.aRotation),
            d = Math.sin(this.aRotation),
            f = c - this.aX,
            p = l - this.aY;
          (c = f * u - p * d + this.aX), (l = f * d + p * u + this.aY);
        }
        return n.set(c, l);
      }
      copy(e) {
        return (
          super.copy(e),
          (this.aX = e.aX),
          (this.aY = e.aY),
          (this.xRadius = e.xRadius),
          (this.yRadius = e.yRadius),
          (this.aStartAngle = e.aStartAngle),
          (this.aEndAngle = e.aEndAngle),
          (this.aClockwise = e.aClockwise),
          (this.aRotation = e.aRotation),
          this
        );
      }
      toJSON() {
        let e = super.toJSON();
        return (
          (e.aX = this.aX),
          (e.aY = this.aY),
          (e.xRadius = this.xRadius),
          (e.yRadius = this.yRadius),
          (e.aStartAngle = this.aStartAngle),
          (e.aEndAngle = this.aEndAngle),
          (e.aClockwise = this.aClockwise),
          (e.aRotation = this.aRotation),
          e
        );
      }
      fromJSON(e) {
        return (
          super.fromJSON(e),
          (this.aX = e.aX),
          (this.aY = e.aY),
          (this.xRadius = e.xRadius),
          (this.yRadius = e.yRadius),
          (this.aStartAngle = e.aStartAngle),
          (this.aEndAngle = e.aEndAngle),
          (this.aClockwise = e.aClockwise),
          (this.aRotation = e.aRotation),
          this
        );
      }
    },
    xo = class extends Kr {
      constructor(e, t, n, s, r, a) {
        super(e, t, n, n, s, r, a), (this.isArcCurve = !0), (this.type = "ArcCurve");
      }
    };
  function nh() {
    let i = 0,
      e = 0,
      t = 0,
      n = 0;
    function s(r, a, o, c) {
      (i = r), (e = o), (t = -3 * r + 3 * a - 2 * o - c), (n = 2 * r - 2 * a + o + c);
    }
    return {
      initCatmullRom: function (r, a, o, c, l) {
        s(a, o, l * (o - r), l * (c - a));
      },
      initNonuniformCatmullRom: function (r, a, o, c, l, u, d) {
        let f = (a - r) / l - (o - r) / (l + u) + (o - a) / u,
          p = (o - a) / u - (c - a) / (u + d) + (c - o) / d;
        (f *= u), (p *= u), s(a, o, f, p);
      },
      calc: function (r) {
        let a = r * r,
          o = a * r;
        return i + e * r + t * a + n * o;
      },
    };
  }
  var ja = new L(),
    Ec = new nh(),
    wc = new nh(),
    Ac = new nh(),
    yo = class extends mn {
      constructor(e = [], t = !1, n = "centripetal", s = 0.5) {
        super(),
          (this.isCatmullRomCurve3 = !0),
          (this.type = "CatmullRomCurve3"),
          (this.points = e),
          (this.closed = t),
          (this.curveType = n),
          (this.tension = s);
      }
      getPoint(e, t = new L()) {
        let n = t,
          s = this.points,
          r = s.length,
          a = (r - (this.closed ? 0 : 1)) * e,
          o = Math.floor(a),
          c = a - o;
        this.closed ? (o += o > 0 ? 0 : (Math.floor(Math.abs(o) / r) + 1) * r) : c === 0 && o === r - 1 && ((o = r - 2), (c = 1));
        let l, u;
        this.closed || o > 0 ? (l = s[(o - 1) % r]) : (ja.subVectors(s[0], s[1]).add(s[0]), (l = ja));
        let d = s[o % r],
          f = s[(o + 1) % r];
        if (
          (this.closed || o + 2 < r ? (u = s[(o + 2) % r]) : (ja.subVectors(s[r - 1], s[r - 2]).add(s[r - 1]), (u = ja)),
          this.curveType === "centripetal" || this.curveType === "chordal")
        ) {
          let p = this.curveType === "chordal" ? 0.5 : 0.25,
            g = Math.pow(l.distanceToSquared(d), p),
            x = Math.pow(d.distanceToSquared(f), p),
            m = Math.pow(f.distanceToSquared(u), p);
          x < 1e-4 && (x = 1),
            g < 1e-4 && (g = x),
            m < 1e-4 && (m = x),
            Ec.initNonuniformCatmullRom(l.x, d.x, f.x, u.x, g, x, m),
            wc.initNonuniformCatmullRom(l.y, d.y, f.y, u.y, g, x, m),
            Ac.initNonuniformCatmullRom(l.z, d.z, f.z, u.z, g, x, m);
        } else
          this.curveType === "catmullrom" &&
            (Ec.initCatmullRom(l.x, d.x, f.x, u.x, this.tension),
            wc.initCatmullRom(l.y, d.y, f.y, u.y, this.tension),
            Ac.initCatmullRom(l.z, d.z, f.z, u.z, this.tension));
        return n.set(Ec.calc(c), wc.calc(c), Ac.calc(c)), n;
      }
      copy(e) {
        super.copy(e), (this.points = []);
        for (let t = 0, n = e.points.length; t < n; t++) {
          let s = e.points[t];
          this.points.push(s.clone());
        }
        return (this.closed = e.closed), (this.curveType = e.curveType), (this.tension = e.tension), this;
      }
      toJSON() {
        let e = super.toJSON();
        e.points = [];
        for (let t = 0, n = this.points.length; t < n; t++) {
          let s = this.points[t];
          e.points.push(s.toArray());
        }
        return (e.closed = this.closed), (e.curveType = this.curveType), (e.tension = this.tension), e;
      }
      fromJSON(e) {
        super.fromJSON(e), (this.points = []);
        for (let t = 0, n = e.points.length; t < n; t++) {
          let s = e.points[t];
          this.points.push(new L().fromArray(s));
        }
        return (this.closed = e.closed), (this.curveType = e.curveType), (this.tension = e.tension), this;
      }
    };
  function cu(i, e, t, n, s) {
    let r = (n - e) * 0.5,
      a = (s - t) * 0.5,
      o = i * i,
      c = i * o;
    return (2 * t - 2 * n + r + a) * c + (-3 * t + 3 * n - 2 * r - a) * o + r * i + t;
  }
  function $f(i, e) {
    let t = 1 - i;
    return t * t * e;
  }
  function jf(i, e) {
    return 2 * (1 - i) * i * e;
  }
  function Qf(i, e) {
    return i * i * e;
  }
  function Ir(i, e, t, n) {
    return $f(i, e) + jf(i, t) + Qf(i, n);
  }
  function ep(i, e) {
    let t = 1 - i;
    return t * t * t * e;
  }
  function tp(i, e) {
    let t = 1 - i;
    return 3 * t * t * i * e;
  }
  function np(i, e) {
    return 3 * (1 - i) * i * i * e;
  }
  function ip(i, e) {
    return i * i * i * e;
  }
  function Fr(i, e, t, n, s) {
    return ep(i, e) + tp(i, t) + np(i, n) + ip(i, s);
  }
  var vo = class extends mn {
      constructor(e = new Pe(), t = new Pe(), n = new Pe(), s = new Pe()) {
        super(),
          (this.isCubicBezierCurve = !0),
          (this.type = "CubicBezierCurve"),
          (this.v0 = e),
          (this.v1 = t),
          (this.v2 = n),
          (this.v3 = s);
      }
      getPoint(e, t = new Pe()) {
        let n = t,
          s = this.v0,
          r = this.v1,
          a = this.v2,
          o = this.v3;
        return n.set(Fr(e, s.x, r.x, a.x, o.x), Fr(e, s.y, r.y, a.y, o.y)), n;
      }
      copy(e) {
        return super.copy(e), this.v0.copy(e.v0), this.v1.copy(e.v1), this.v2.copy(e.v2), this.v3.copy(e.v3), this;
      }
      toJSON() {
        let e = super.toJSON();
        return (e.v0 = this.v0.toArray()), (e.v1 = this.v1.toArray()), (e.v2 = this.v2.toArray()), (e.v3 = this.v3.toArray()), e;
      }
      fromJSON(e) {
        return super.fromJSON(e), this.v0.fromArray(e.v0), this.v1.fromArray(e.v1), this.v2.fromArray(e.v2), this.v3.fromArray(e.v3), this;
      }
    },
    Mo = class extends mn {
      constructor(e = new L(), t = new L(), n = new L(), s = new L()) {
        super(),
          (this.isCubicBezierCurve3 = !0),
          (this.type = "CubicBezierCurve3"),
          (this.v0 = e),
          (this.v1 = t),
          (this.v2 = n),
          (this.v3 = s);
      }
      getPoint(e, t = new L()) {
        let n = t,
          s = this.v0,
          r = this.v1,
          a = this.v2,
          o = this.v3;
        return n.set(Fr(e, s.x, r.x, a.x, o.x), Fr(e, s.y, r.y, a.y, o.y), Fr(e, s.z, r.z, a.z, o.z)), n;
      }
      copy(e) {
        return super.copy(e), this.v0.copy(e.v0), this.v1.copy(e.v1), this.v2.copy(e.v2), this.v3.copy(e.v3), this;
      }
      toJSON() {
        let e = super.toJSON();
        return (e.v0 = this.v0.toArray()), (e.v1 = this.v1.toArray()), (e.v2 = this.v2.toArray()), (e.v3 = this.v3.toArray()), e;
      }
      fromJSON(e) {
        return super.fromJSON(e), this.v0.fromArray(e.v0), this.v1.fromArray(e.v1), this.v2.fromArray(e.v2), this.v3.fromArray(e.v3), this;
      }
    },
    So = class extends mn {
      constructor(e = new Pe(), t = new Pe()) {
        super(), (this.isLineCurve = !0), (this.type = "LineCurve"), (this.v1 = e), (this.v2 = t);
      }
      getPoint(e, t = new Pe()) {
        let n = t;
        return e === 1 ? n.copy(this.v2) : (n.copy(this.v2).sub(this.v1), n.multiplyScalar(e).add(this.v1)), n;
      }
      getPointAt(e, t) {
        return this.getPoint(e, t);
      }
      getTangent(e, t = new Pe()) {
        return t.subVectors(this.v2, this.v1).normalize();
      }
      getTangentAt(e, t) {
        return this.getTangent(e, t);
      }
      copy(e) {
        return super.copy(e), this.v1.copy(e.v1), this.v2.copy(e.v2), this;
      }
      toJSON() {
        let e = super.toJSON();
        return (e.v1 = this.v1.toArray()), (e.v2 = this.v2.toArray()), e;
      }
      fromJSON(e) {
        return super.fromJSON(e), this.v1.fromArray(e.v1), this.v2.fromArray(e.v2), this;
      }
    },
    js = class extends mn {
      constructor(e = new L(), t = new L()) {
        super(), (this.isLineCurve3 = !0), (this.type = "LineCurve3"), (this.v1 = e), (this.v2 = t);
      }
      getPoint(e, t = new L()) {
        let n = t;
        return e === 1 ? n.copy(this.v2) : (n.copy(this.v2).sub(this.v1), n.multiplyScalar(e).add(this.v1)), n;
      }
      getPointAt(e, t) {
        return this.getPoint(e, t);
      }
      getTangent(e, t = new L()) {
        return t.subVectors(this.v2, this.v1).normalize();
      }
      getTangentAt(e, t) {
        return this.getTangent(e, t);
      }
      copy(e) {
        return super.copy(e), this.v1.copy(e.v1), this.v2.copy(e.v2), this;
      }
      toJSON() {
        let e = super.toJSON();
        return (e.v1 = this.v1.toArray()), (e.v2 = this.v2.toArray()), e;
      }
      fromJSON(e) {
        return super.fromJSON(e), this.v1.fromArray(e.v1), this.v2.fromArray(e.v2), this;
      }
    },
    bo = class extends mn {
      constructor(e = new Pe(), t = new Pe(), n = new Pe()) {
        super(), (this.isQuadraticBezierCurve = !0), (this.type = "QuadraticBezierCurve"), (this.v0 = e), (this.v1 = t), (this.v2 = n);
      }
      getPoint(e, t = new Pe()) {
        let n = t,
          s = this.v0,
          r = this.v1,
          a = this.v2;
        return n.set(Ir(e, s.x, r.x, a.x), Ir(e, s.y, r.y, a.y)), n;
      }
      copy(e) {
        return super.copy(e), this.v0.copy(e.v0), this.v1.copy(e.v1), this.v2.copy(e.v2), this;
      }
      toJSON() {
        let e = super.toJSON();
        return (e.v0 = this.v0.toArray()), (e.v1 = this.v1.toArray()), (e.v2 = this.v2.toArray()), e;
      }
      fromJSON(e) {
        return super.fromJSON(e), this.v0.fromArray(e.v0), this.v1.fromArray(e.v1), this.v2.fromArray(e.v2), this;
      }
    },
    Qs = class extends mn {
      constructor(e = new L(), t = new L(), n = new L()) {
        super(), (this.isQuadraticBezierCurve3 = !0), (this.type = "QuadraticBezierCurve3"), (this.v0 = e), (this.v1 = t), (this.v2 = n);
      }
      getPoint(e, t = new L()) {
        let n = t,
          s = this.v0,
          r = this.v1,
          a = this.v2;
        return n.set(Ir(e, s.x, r.x, a.x), Ir(e, s.y, r.y, a.y), Ir(e, s.z, r.z, a.z)), n;
      }
      copy(e) {
        return super.copy(e), this.v0.copy(e.v0), this.v1.copy(e.v1), this.v2.copy(e.v2), this;
      }
      toJSON() {
        let e = super.toJSON();
        return (e.v0 = this.v0.toArray()), (e.v1 = this.v1.toArray()), (e.v2 = this.v2.toArray()), e;
      }
      fromJSON(e) {
        return super.fromJSON(e), this.v0.fromArray(e.v0), this.v1.fromArray(e.v1), this.v2.fromArray(e.v2), this;
      }
    },
    To = class extends mn {
      constructor(e = []) {
        super(), (this.isSplineCurve = !0), (this.type = "SplineCurve"), (this.points = e);
      }
      getPoint(e, t = new Pe()) {
        let n = t,
          s = this.points,
          r = (s.length - 1) * e,
          a = Math.floor(r),
          o = r - a,
          c = s[a === 0 ? a : a - 1],
          l = s[a],
          u = s[a > s.length - 2 ? s.length - 1 : a + 1],
          d = s[a > s.length - 3 ? s.length - 1 : a + 2];
        return n.set(cu(o, c.x, l.x, u.x, d.x), cu(o, c.y, l.y, u.y, d.y)), n;
      }
      copy(e) {
        super.copy(e), (this.points = []);
        for (let t = 0, n = e.points.length; t < n; t++) {
          let s = e.points[t];
          this.points.push(s.clone());
        }
        return this;
      }
      toJSON() {
        let e = super.toJSON();
        e.points = [];
        for (let t = 0, n = this.points.length; t < n; t++) {
          let s = this.points[t];
          e.points.push(s.toArray());
        }
        return e;
      }
      fromJSON(e) {
        super.fromJSON(e), (this.points = []);
        for (let t = 0, n = e.points.length; t < n; t++) {
          let s = e.points[t];
          this.points.push(new Pe().fromArray(s));
        }
        return this;
      }
    },
    hu = Object.freeze({
      __proto__: null,
      ArcCurve: xo,
      CatmullRomCurve3: yo,
      CubicBezierCurve: vo,
      CubicBezierCurve3: Mo,
      EllipseCurve: Kr,
      LineCurve: So,
      LineCurve3: js,
      QuadraticBezierCurve: bo,
      QuadraticBezierCurve3: Qs,
      SplineCurve: To,
    }),
    $r = class extends mn {
      constructor() {
        super(), (this.type = "CurvePath"), (this.curves = []), (this.autoClose = !1);
      }
      add(e) {
        this.curves.push(e);
      }
      closePath() {
        let e = this.curves[0].getPoint(0),
          t = this.curves[this.curves.length - 1].getPoint(1);
        if (!e.equals(t)) {
          let n = e.isVector2 === !0 ? "LineCurve" : "LineCurve3";
          this.curves.push(new hu[n](t, e));
        }
        return this;
      }
      getPoint(e, t) {
        let n = e * this.getLength(),
          s = this.getCurveLengths(),
          r = 0;
        for (; r < s.length; ) {
          if (s[r] >= n) {
            let a = s[r] - n,
              o = this.curves[r],
              c = o.getLength(),
              l = c === 0 ? 0 : 1 - a / c;
            return o.getPointAt(l, t);
          }
          r++;
        }
        return null;
      }
      getLength() {
        let e = this.getCurveLengths();
        return e[e.length - 1];
      }
      updateArcLengths() {
        (this.needsUpdate = !0), (this.cacheLengths = null), this.getCurveLengths();
      }
      getCurveLengths() {
        if (this.cacheLengths && this.cacheLengths.length === this.curves.length) return this.cacheLengths;
        let e = [],
          t = 0;
        for (let n = 0, s = this.curves.length; n < s; n++) (t += this.curves[n].getLength()), e.push(t);
        return (this.cacheLengths = e), e;
      }
      getSpacedPoints(e = 40) {
        let t = [];
        for (let n = 0; n <= e; n++) t.push(this.getPoint(n / e));
        return this.autoClose && t.push(t[0]), t;
      }
      getPoints(e = 12) {
        let t = [],
          n;
        for (let s = 0, r = this.curves; s < r.length; s++) {
          let a = r[s],
            o = a.isEllipseCurve ? e * 2 : a.isLineCurve || a.isLineCurve3 ? 1 : a.isSplineCurve ? e * a.points.length : e,
            c = a.getPoints(o);
          for (let l = 0; l < c.length; l++) {
            let u = c[l];
            (n && n.equals(u)) || (t.push(u), (n = u));
          }
        }
        return this.autoClose && t.length > 1 && !t[t.length - 1].equals(t[0]) && t.push(t[0]), t;
      }
      copy(e) {
        super.copy(e), (this.curves = []);
        for (let t = 0, n = e.curves.length; t < n; t++) {
          let s = e.curves[t];
          this.curves.push(s.clone());
        }
        return (this.autoClose = e.autoClose), this;
      }
      toJSON() {
        let e = super.toJSON();
        (e.autoClose = this.autoClose), (e.curves = []);
        for (let t = 0, n = this.curves.length; t < n; t++) {
          let s = this.curves[t];
          e.curves.push(s.toJSON());
        }
        return e;
      }
      fromJSON(e) {
        super.fromJSON(e), (this.autoClose = e.autoClose), (this.curves = []);
        for (let t = 0, n = e.curves.length; t < n; t++) {
          let s = e.curves[t];
          this.curves.push(new hu[s.type]().fromJSON(s));
        }
        return this;
      }
    };
  var jr = class i extends Zr {
    constructor(e = 1, t = 0) {
      let n = (1 + Math.sqrt(5)) / 2,
        s = [-1, n, 0, 1, n, 0, -1, -n, 0, 1, -n, 0, 0, -1, n, 0, 1, n, 0, -1, -n, 0, 1, -n, n, 0, -1, n, 0, 1, -n, 0, -1, -n, 0, 1],
        r = [
          0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6,
          8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1,
        ];
      super(s, r, e, t), (this.type = "IcosahedronGeometry"), (this.parameters = { radius: e, detail: t });
    }
    static fromJSON(e) {
      return new i(e.radius, e.detail);
    }
  };
  var nn = class i extends Wt {
    constructor(e = 1, t = 1, n = 1, s = 1) {
      super(), (this.type = "PlaneGeometry"), (this.parameters = { width: e, height: t, widthSegments: n, heightSegments: s });
      let r = e / 2,
        a = t / 2,
        o = Math.floor(n),
        c = Math.floor(s),
        l = o + 1,
        u = c + 1,
        d = e / o,
        f = t / c,
        p = [],
        g = [],
        x = [],
        m = [];
      for (let h = 0; h < u; h++) {
        let v = h * f - a;
        for (let T = 0; T < l; T++) {
          let y = T * d - r;
          g.push(y, -v, 0), x.push(0, 0, 1), m.push(T / o), m.push(1 - h / c);
        }
      }
      for (let h = 0; h < c; h++)
        for (let v = 0; v < o; v++) {
          let T = v + l * h,
            y = v + l * (h + 1),
            P = v + 1 + l * (h + 1),
            C = v + 1 + l * h;
          p.push(T, y, C), p.push(y, P, C);
        }
      this.setIndex(p),
        this.setAttribute("position", new Mt(g, 3)),
        this.setAttribute("normal", new Mt(x, 3)),
        this.setAttribute("uv", new Mt(m, 2));
    }
    copy(e) {
      return super.copy(e), (this.parameters = Object.assign({}, e.parameters)), this;
    }
    static fromJSON(e) {
      return new i(e.width, e.height, e.widthSegments, e.heightSegments);
    }
  };
  var Qi = class i extends Wt {
    constructor(e = 1, t = 32, n = 16, s = 0, r = Math.PI * 2, a = 0, o = Math.PI) {
      super(),
        (this.type = "SphereGeometry"),
        (this.parameters = { radius: e, widthSegments: t, heightSegments: n, phiStart: s, phiLength: r, thetaStart: a, thetaLength: o }),
        (t = Math.max(3, Math.floor(t))),
        (n = Math.max(2, Math.floor(n)));
      let c = Math.min(a + o, Math.PI),
        l = 0,
        u = [],
        d = new L(),
        f = new L(),
        p = [],
        g = [],
        x = [],
        m = [];
      for (let h = 0; h <= n; h++) {
        let v = [],
          T = h / n,
          y = 0;
        h === 0 && a === 0 ? (y = 0.5 / t) : h === n && c === Math.PI && (y = -0.5 / t);
        for (let P = 0; P <= t; P++) {
          let C = P / t;
          (d.x = -e * Math.cos(s + C * r) * Math.sin(a + T * o)),
            (d.y = e * Math.cos(a + T * o)),
            (d.z = e * Math.sin(s + C * r) * Math.sin(a + T * o)),
            g.push(d.x, d.y, d.z),
            f.copy(d).normalize(),
            x.push(f.x, f.y, f.z),
            m.push(C + y, 1 - T),
            v.push(l++);
        }
        u.push(v);
      }
      for (let h = 0; h < n; h++)
        for (let v = 0; v < t; v++) {
          let T = u[h][v + 1],
            y = u[h][v],
            P = u[h + 1][v],
            C = u[h + 1][v + 1];
          (h !== 0 || a > 0) && p.push(T, y, C), (h !== n - 1 || c < Math.PI) && p.push(y, P, C);
        }
      this.setIndex(p),
        this.setAttribute("position", new Mt(g, 3)),
        this.setAttribute("normal", new Mt(x, 3)),
        this.setAttribute("uv", new Mt(m, 2));
    }
    copy(e) {
      return super.copy(e), (this.parameters = Object.assign({}, e.parameters)), this;
    }
    static fromJSON(e) {
      return new i(e.radius, e.widthSegments, e.heightSegments, e.phiStart, e.phiLength, e.thetaStart, e.thetaLength);
    }
  };
  var es = class extends Tn {
    constructor(e) {
      super(),
        (this.isMeshStandardMaterial = !0),
        (this.type = "MeshStandardMaterial"),
        (this.defines = { STANDARD: "" }),
        (this.color = new $e(16777215)),
        (this.roughness = 1),
        (this.metalness = 0),
        (this.map = null),
        (this.lightMap = null),
        (this.lightMapIntensity = 1),
        (this.aoMap = null),
        (this.aoMapIntensity = 1),
        (this.emissive = new $e(0)),
        (this.emissiveIntensity = 1),
        (this.emissiveMap = null),
        (this.bumpMap = null),
        (this.bumpScale = 1),
        (this.normalMap = null),
        (this.normalMapType = Il),
        (this.normalScale = new Pe(1, 1)),
        (this.displacementMap = null),
        (this.displacementScale = 1),
        (this.displacementBias = 0),
        (this.roughnessMap = null),
        (this.metalnessMap = null),
        (this.alphaMap = null),
        (this.envMap = null),
        (this.envMapRotation = new bn()),
        (this.envMapIntensity = 1),
        (this.wireframe = !1),
        (this.wireframeLinewidth = 1),
        (this.wireframeLinecap = "round"),
        (this.wireframeLinejoin = "round"),
        (this.flatShading = !1),
        (this.fog = !0),
        this.setValues(e);
    }
    copy(e) {
      return (
        super.copy(e),
        (this.defines = { STANDARD: "" }),
        this.color.copy(e.color),
        (this.roughness = e.roughness),
        (this.metalness = e.metalness),
        (this.map = e.map),
        (this.lightMap = e.lightMap),
        (this.lightMapIntensity = e.lightMapIntensity),
        (this.aoMap = e.aoMap),
        (this.aoMapIntensity = e.aoMapIntensity),
        this.emissive.copy(e.emissive),
        (this.emissiveMap = e.emissiveMap),
        (this.emissiveIntensity = e.emissiveIntensity),
        (this.bumpMap = e.bumpMap),
        (this.bumpScale = e.bumpScale),
        (this.normalMap = e.normalMap),
        (this.normalMapType = e.normalMapType),
        this.normalScale.copy(e.normalScale),
        (this.displacementMap = e.displacementMap),
        (this.displacementScale = e.displacementScale),
        (this.displacementBias = e.displacementBias),
        (this.roughnessMap = e.roughnessMap),
        (this.metalnessMap = e.metalnessMap),
        (this.alphaMap = e.alphaMap),
        (this.envMap = e.envMap),
        this.envMapRotation.copy(e.envMapRotation),
        (this.envMapIntensity = e.envMapIntensity),
        (this.wireframe = e.wireframe),
        (this.wireframeLinewidth = e.wireframeLinewidth),
        (this.wireframeLinecap = e.wireframeLinecap),
        (this.wireframeLinejoin = e.wireframeLinejoin),
        (this.flatShading = e.flatShading),
        (this.fog = e.fog),
        this
      );
    }
  };
  var Un = class extends Tn {
      constructor(e) {
        super(),
          (this.isMeshLambertMaterial = !0),
          (this.type = "MeshLambertMaterial"),
          (this.color = new $e(16777215)),
          (this.map = null),
          (this.lightMap = null),
          (this.lightMapIntensity = 1),
          (this.aoMap = null),
          (this.aoMapIntensity = 1),
          (this.emissive = new $e(0)),
          (this.emissiveIntensity = 1),
          (this.emissiveMap = null),
          (this.bumpMap = null),
          (this.bumpScale = 1),
          (this.normalMap = null),
          (this.normalMapType = Il),
          (this.normalScale = new Pe(1, 1)),
          (this.displacementMap = null),
          (this.displacementScale = 1),
          (this.displacementBias = 0),
          (this.specularMap = null),
          (this.alphaMap = null),
          (this.envMap = null),
          (this.envMapRotation = new bn()),
          (this.combine = qo),
          (this.reflectivity = 1),
          (this.refractionRatio = 0.98),
          (this.wireframe = !1),
          (this.wireframeLinewidth = 1),
          (this.wireframeLinecap = "round"),
          (this.wireframeLinejoin = "round"),
          (this.flatShading = !1),
          (this.fog = !0),
          this.setValues(e);
      }
      copy(e) {
        return (
          super.copy(e),
          this.color.copy(e.color),
          (this.map = e.map),
          (this.lightMap = e.lightMap),
          (this.lightMapIntensity = e.lightMapIntensity),
          (this.aoMap = e.aoMap),
          (this.aoMapIntensity = e.aoMapIntensity),
          this.emissive.copy(e.emissive),
          (this.emissiveMap = e.emissiveMap),
          (this.emissiveIntensity = e.emissiveIntensity),
          (this.bumpMap = e.bumpMap),
          (this.bumpScale = e.bumpScale),
          (this.normalMap = e.normalMap),
          (this.normalMapType = e.normalMapType),
          this.normalScale.copy(e.normalScale),
          (this.displacementMap = e.displacementMap),
          (this.displacementScale = e.displacementScale),
          (this.displacementBias = e.displacementBias),
          (this.specularMap = e.specularMap),
          (this.alphaMap = e.alphaMap),
          (this.envMap = e.envMap),
          this.envMapRotation.copy(e.envMapRotation),
          (this.combine = e.combine),
          (this.reflectivity = e.reflectivity),
          (this.refractionRatio = e.refractionRatio),
          (this.wireframe = e.wireframe),
          (this.wireframeLinewidth = e.wireframeLinewidth),
          (this.wireframeLinecap = e.wireframeLinecap),
          (this.wireframeLinejoin = e.wireframeLinejoin),
          (this.flatShading = e.flatShading),
          (this.fog = e.fog),
          this
        );
      }
    },
    Eo = class extends Tn {
      constructor(e) {
        super(),
          (this.isMeshDepthMaterial = !0),
          (this.type = "MeshDepthMaterial"),
          (this.depthPacking = qu),
          (this.map = null),
          (this.alphaMap = null),
          (this.displacementMap = null),
          (this.displacementScale = 1),
          (this.displacementBias = 0),
          (this.wireframe = !1),
          (this.wireframeLinewidth = 1),
          this.setValues(e);
      }
      copy(e) {
        return (
          super.copy(e),
          (this.depthPacking = e.depthPacking),
          (this.map = e.map),
          (this.alphaMap = e.alphaMap),
          (this.displacementMap = e.displacementMap),
          (this.displacementScale = e.displacementScale),
          (this.displacementBias = e.displacementBias),
          (this.wireframe = e.wireframe),
          (this.wireframeLinewidth = e.wireframeLinewidth),
          this
        );
      }
    },
    wo = class extends Tn {
      constructor(e) {
        super(),
          (this.isMeshDistanceMaterial = !0),
          (this.type = "MeshDistanceMaterial"),
          (this.map = null),
          (this.alphaMap = null),
          (this.displacementMap = null),
          (this.displacementScale = 1),
          (this.displacementBias = 0),
          this.setValues(e);
      }
      copy(e) {
        return (
          super.copy(e),
          (this.map = e.map),
          (this.alphaMap = e.alphaMap),
          (this.displacementMap = e.displacementMap),
          (this.displacementScale = e.displacementScale),
          (this.displacementBias = e.displacementBias),
          this
        );
      }
    };
  function Qa(i, e) {
    return !i || i.constructor === e ? i : typeof e.BYTES_PER_ELEMENT == "number" ? new e(i) : Array.prototype.slice.call(i);
  }
  function sp(i) {
    return ArrayBuffer.isView(i) && !(i instanceof DataView);
  }
  var ts = class {
      constructor(e, t, n, s) {
        (this.parameterPositions = e),
          (this._cachedIndex = 0),
          (this.resultBuffer = s !== void 0 ? s : new t.constructor(n)),
          (this.sampleValues = t),
          (this.valueSize = n),
          (this.settings = null),
          (this.DefaultSettings_ = {});
      }
      evaluate(e) {
        let t = this.parameterPositions,
          n = this._cachedIndex,
          s = t[n],
          r = t[n - 1];
        n: {
          e: {
            let a;
            t: {
              i: if (!(e < s)) {
                for (let o = n + 2; ; ) {
                  if (s === void 0) {
                    if (e < r) break i;
                    return (n = t.length), (this._cachedIndex = n), this.copySampleValue_(n - 1);
                  }
                  if (n === o) break;
                  if (((r = s), (s = t[++n]), e < s)) break e;
                }
                a = t.length;
                break t;
              }
              if (!(e >= r)) {
                let o = t[1];
                e < o && ((n = 2), (r = o));
                for (let c = n - 2; ; ) {
                  if (r === void 0) return (this._cachedIndex = 0), this.copySampleValue_(0);
                  if (n === c) break;
                  if (((s = r), (r = t[--n - 1]), e >= r)) break e;
                }
                (a = n), (n = 0);
                break t;
              }
              break n;
            }
            for (; n < a; ) {
              let o = (n + a) >>> 1;
              e < t[o] ? (a = o) : (n = o + 1);
            }
            if (((s = t[n]), (r = t[n - 1]), r === void 0)) return (this._cachedIndex = 0), this.copySampleValue_(0);
            if (s === void 0) return (n = t.length), (this._cachedIndex = n), this.copySampleValue_(n - 1);
          }
          (this._cachedIndex = n), this.intervalChanged_(n, r, s);
        }
        return this.interpolate_(n, r, e, s);
      }
      getSettings_() {
        return this.settings || this.DefaultSettings_;
      }
      copySampleValue_(e) {
        let t = this.resultBuffer,
          n = this.sampleValues,
          s = this.valueSize,
          r = e * s;
        for (let a = 0; a !== s; ++a) t[a] = n[r + a];
        return t;
      }
      interpolate_() {
        throw new Error("call to abstract method");
      }
      intervalChanged_() {}
    },
    Ao = class extends ts {
      constructor(e, t, n, s) {
        super(e, t, n, s),
          (this._weightPrev = -0),
          (this._offsetPrev = -0),
          (this._weightNext = -0),
          (this._offsetNext = -0),
          (this.DefaultSettings_ = { endingStart: Pc, endingEnd: Pc });
      }
      intervalChanged_(e, t, n) {
        let s = this.parameterPositions,
          r = e - 2,
          a = e + 1,
          o = s[r],
          c = s[a];
        if (o === void 0)
          switch (this.getSettings_().endingStart) {
            case Ic:
              (r = e), (o = 2 * t - n);
              break;
            case Fc:
              (r = s.length - 2), (o = t + s[r] - s[r + 1]);
              break;
            default:
              (r = e), (o = n);
          }
        if (c === void 0)
          switch (this.getSettings_().endingEnd) {
            case Ic:
              (a = e), (c = 2 * n - t);
              break;
            case Fc:
              (a = 1), (c = n + s[1] - s[0]);
              break;
            default:
              (a = e - 1), (c = t);
          }
        let l = (n - t) * 0.5,
          u = this.valueSize;
        (this._weightPrev = l / (t - o)), (this._weightNext = l / (c - n)), (this._offsetPrev = r * u), (this._offsetNext = a * u);
      }
      interpolate_(e, t, n, s) {
        let r = this.resultBuffer,
          a = this.sampleValues,
          o = this.valueSize,
          c = e * o,
          l = c - o,
          u = this._offsetPrev,
          d = this._offsetNext,
          f = this._weightPrev,
          p = this._weightNext,
          g = (n - t) / (s - t),
          x = g * g,
          m = x * g,
          h = -f * m + 2 * f * x - f * g,
          v = (1 + f) * m + (-1.5 - 2 * f) * x + (-0.5 + f) * g + 1,
          T = (-1 - p) * m + (1.5 + p) * x + 0.5 * g,
          y = p * m - p * x;
        for (let P = 0; P !== o; ++P) r[P] = h * a[u + P] + v * a[l + P] + T * a[c + P] + y * a[d + P];
        return r;
      }
    },
    Ro = class extends ts {
      constructor(e, t, n, s) {
        super(e, t, n, s);
      }
      interpolate_(e, t, n, s) {
        let r = this.resultBuffer,
          a = this.sampleValues,
          o = this.valueSize,
          c = e * o,
          l = c - o,
          u = (n - t) / (s - t),
          d = 1 - u;
        for (let f = 0; f !== o; ++f) r[f] = a[l + f] * d + a[c + f] * u;
        return r;
      }
    },
    Co = class extends ts {
      constructor(e, t, n, s) {
        super(e, t, n, s);
      }
      interpolate_(e) {
        return this.copySampleValue_(e - 1);
      }
    },
    gn = class {
      constructor(e, t, n, s) {
        if (e === void 0) throw new Error("THREE.KeyframeTrack: track name is undefined");
        if (t === void 0 || t.length === 0) throw new Error("THREE.KeyframeTrack: no keyframes in track named " + e);
        (this.name = e),
          (this.times = Qa(t, this.TimeBufferType)),
          (this.values = Qa(n, this.ValueBufferType)),
          this.setInterpolation(s || this.DefaultInterpolation);
      }
      static toJSON(e) {
        let t = e.constructor,
          n;
        if (t.toJSON !== this.toJSON) n = t.toJSON(e);
        else {
          n = { name: e.name, times: Qa(e.times, Array), values: Qa(e.values, Array) };
          let s = e.getInterpolation();
          s !== e.DefaultInterpolation && (n.interpolation = s);
        }
        return (n.type = e.ValueTypeName), n;
      }
      InterpolantFactoryMethodDiscrete(e) {
        return new Co(this.times, this.values, this.getValueSize(), e);
      }
      InterpolantFactoryMethodLinear(e) {
        return new Ro(this.times, this.values, this.getValueSize(), e);
      }
      InterpolantFactoryMethodSmooth(e) {
        return new Ao(this.times, this.values, this.getValueSize(), e);
      }
      setInterpolation(e) {
        let t;
        switch (e) {
          case Lr:
            t = this.InterpolantFactoryMethodDiscrete;
            break;
          case ro:
            t = this.InterpolantFactoryMethodLinear;
            break;
          case eo:
            t = this.InterpolantFactoryMethodSmooth;
            break;
        }
        if (t === void 0) {
          let n = "unsupported interpolation for " + this.ValueTypeName + " keyframe track named " + this.name;
          if (this.createInterpolant === void 0)
            if (e !== this.DefaultInterpolation) this.setInterpolation(this.DefaultInterpolation);
            else throw new Error(n);
          return console.warn("THREE.KeyframeTrack:", n), this;
        }
        return (this.createInterpolant = t), this;
      }
      getInterpolation() {
        switch (this.createInterpolant) {
          case this.InterpolantFactoryMethodDiscrete:
            return Lr;
          case this.InterpolantFactoryMethodLinear:
            return ro;
          case this.InterpolantFactoryMethodSmooth:
            return eo;
        }
      }
      getValueSize() {
        return this.values.length / this.times.length;
      }
      shift(e) {
        if (e !== 0) {
          let t = this.times;
          for (let n = 0, s = t.length; n !== s; ++n) t[n] += e;
        }
        return this;
      }
      scale(e) {
        if (e !== 1) {
          let t = this.times;
          for (let n = 0, s = t.length; n !== s; ++n) t[n] *= e;
        }
        return this;
      }
      trim(e, t) {
        let n = this.times,
          s = n.length,
          r = 0,
          a = s - 1;
        for (; r !== s && n[r] < e; ) ++r;
        for (; a !== -1 && n[a] > t; ) --a;
        if ((++a, r !== 0 || a !== s)) {
          r >= a && ((a = Math.max(a, 1)), (r = a - 1));
          let o = this.getValueSize();
          (this.times = n.slice(r, a)), (this.values = this.values.slice(r * o, a * o));
        }
        return this;
      }
      validate() {
        let e = !0,
          t = this.getValueSize();
        t - Math.floor(t) !== 0 && (console.error("THREE.KeyframeTrack: Invalid value size in track.", this), (e = !1));
        let n = this.times,
          s = this.values,
          r = n.length;
        r === 0 && (console.error("THREE.KeyframeTrack: Track is empty.", this), (e = !1));
        let a = null;
        for (let o = 0; o !== r; o++) {
          let c = n[o];
          if (typeof c == "number" && isNaN(c)) {
            console.error("THREE.KeyframeTrack: Time is not a valid number.", this, o, c), (e = !1);
            break;
          }
          if (a !== null && a > c) {
            console.error("THREE.KeyframeTrack: Out of order keys.", this, o, c, a), (e = !1);
            break;
          }
          a = c;
        }
        if (s !== void 0 && sp(s))
          for (let o = 0, c = s.length; o !== c; ++o) {
            let l = s[o];
            if (isNaN(l)) {
              console.error("THREE.KeyframeTrack: Value is not a valid number.", this, o, l), (e = !1);
              break;
            }
          }
        return e;
      }
      optimize() {
        let e = this.times.slice(),
          t = this.values.slice(),
          n = this.getValueSize(),
          s = this.getInterpolation() === eo,
          r = e.length - 1,
          a = 1;
        for (let o = 1; o < r; ++o) {
          let c = !1,
            l = e[o],
            u = e[o + 1];
          if (l !== u && (o !== 1 || l !== e[0]))
            if (s) c = !0;
            else {
              let d = o * n,
                f = d - n,
                p = d + n;
              for (let g = 0; g !== n; ++g) {
                let x = t[d + g];
                if (x !== t[f + g] || x !== t[p + g]) {
                  c = !0;
                  break;
                }
              }
            }
          if (c) {
            if (o !== a) {
              e[a] = e[o];
              let d = o * n,
                f = a * n;
              for (let p = 0; p !== n; ++p) t[f + p] = t[d + p];
            }
            ++a;
          }
        }
        if (r > 0) {
          e[a] = e[r];
          for (let o = r * n, c = a * n, l = 0; l !== n; ++l) t[c + l] = t[o + l];
          ++a;
        }
        return (
          a !== e.length ? ((this.times = e.slice(0, a)), (this.values = t.slice(0, a * n))) : ((this.times = e), (this.values = t)), this
        );
      }
      clone() {
        let e = this.times.slice(),
          t = this.values.slice(),
          n = this.constructor,
          s = new n(this.name, e, t);
        return (s.createInterpolant = this.createInterpolant), s;
      }
    };
  gn.prototype.ValueTypeName = "";
  gn.prototype.TimeBufferType = Float32Array;
  gn.prototype.ValueBufferType = Float32Array;
  gn.prototype.DefaultInterpolation = ro;
  var Ci = class extends gn {
    constructor(e, t, n) {
      super(e, t, n);
    }
  };
  Ci.prototype.ValueTypeName = "bool";
  Ci.prototype.ValueBufferType = Array;
  Ci.prototype.DefaultInterpolation = Lr;
  Ci.prototype.InterpolantFactoryMethodLinear = void 0;
  Ci.prototype.InterpolantFactoryMethodSmooth = void 0;
  var Po = class extends gn {
    constructor(e, t, n, s) {
      super(e, t, n, s);
    }
  };
  Po.prototype.ValueTypeName = "color";
  var Io = class extends gn {
    constructor(e, t, n, s) {
      super(e, t, n, s);
    }
  };
  Io.prototype.ValueTypeName = "number";
  var Fo = class extends ts {
      constructor(e, t, n, s) {
        super(e, t, n, s);
      }
      interpolate_(e, t, n, s) {
        let r = this.resultBuffer,
          a = this.sampleValues,
          o = this.valueSize,
          c = (n - t) / (s - t),
          l = e * o;
        for (let u = l + o; l !== u; l += 4) hn.slerpFlat(r, 0, a, l - o, a, l, c);
        return r;
      }
    },
    Qr = class extends gn {
      constructor(e, t, n, s) {
        super(e, t, n, s);
      }
      InterpolantFactoryMethodLinear(e) {
        return new Fo(this.times, this.values, this.getValueSize(), e);
      }
    };
  Qr.prototype.ValueTypeName = "quaternion";
  Qr.prototype.InterpolantFactoryMethodSmooth = void 0;
  var Pi = class extends gn {
    constructor(e, t, n) {
      super(e, t, n);
    }
  };
  Pi.prototype.ValueTypeName = "string";
  Pi.prototype.ValueBufferType = Array;
  Pi.prototype.DefaultInterpolation = Lr;
  Pi.prototype.InterpolantFactoryMethodLinear = void 0;
  Pi.prototype.InterpolantFactoryMethodSmooth = void 0;
  var Lo = class extends gn {
    constructor(e, t, n, s) {
      super(e, t, n, s);
    }
  };
  Lo.prototype.ValueTypeName = "vector";
  var to = {
      enabled: !1,
      files: {},
      add: function (i, e) {
        this.enabled !== !1 && (this.files[i] = e);
      },
      get: function (i) {
        if (this.enabled !== !1) return this.files[i];
      },
      remove: function (i) {
        delete this.files[i];
      },
      clear: function () {
        this.files = {};
      },
    },
    Do = class {
      constructor(e, t, n) {
        let s = this,
          r = !1,
          a = 0,
          o = 0,
          c,
          l = [];
        (this.onStart = void 0),
          (this.onLoad = e),
          (this.onProgress = t),
          (this.onError = n),
          (this.abortController = new AbortController()),
          (this.itemStart = function (u) {
            o++, r === !1 && s.onStart !== void 0 && s.onStart(u, a, o), (r = !0);
          }),
          (this.itemEnd = function (u) {
            a++, s.onProgress !== void 0 && s.onProgress(u, a, o), a === o && ((r = !1), s.onLoad !== void 0 && s.onLoad());
          }),
          (this.itemError = function (u) {
            s.onError !== void 0 && s.onError(u);
          }),
          (this.resolveURL = function (u) {
            return c ? c(u) : u;
          }),
          (this.setURLModifier = function (u) {
            return (c = u), this;
          }),
          (this.addHandler = function (u, d) {
            return l.push(u, d), this;
          }),
          (this.removeHandler = function (u) {
            let d = l.indexOf(u);
            return d !== -1 && l.splice(d, 2), this;
          }),
          (this.getHandler = function (u) {
            for (let d = 0, f = l.length; d < f; d += 2) {
              let p = l[d],
                g = l[d + 1];
              if ((p.global && (p.lastIndex = 0), p.test(u))) return g;
            }
            return null;
          }),
          (this.abort = function () {
            return this.abortController.abort(), (this.abortController = new AbortController()), this;
          });
      }
    },
    od = new Do(),
    er = class {
      constructor(e) {
        (this.manager = e !== void 0 ? e : od),
          (this.crossOrigin = "anonymous"),
          (this.withCredentials = !1),
          (this.path = ""),
          (this.resourcePath = ""),
          (this.requestHeader = {});
      }
      load() {}
      loadAsync(e, t) {
        let n = this;
        return new Promise(function (s, r) {
          n.load(e, s, t, r);
        });
      }
      parse() {}
      setCrossOrigin(e) {
        return (this.crossOrigin = e), this;
      }
      setWithCredentials(e) {
        return (this.withCredentials = e), this;
      }
      setPath(e) {
        return (this.path = e), this;
      }
      setResourcePath(e) {
        return (this.resourcePath = e), this;
      }
      setRequestHeader(e) {
        return (this.requestHeader = e), this;
      }
      abort() {
        return this;
      }
    };
  er.DEFAULT_MATERIAL_NAME = "__DEFAULT";
  var Ns = new WeakMap(),
    Uo = class extends er {
      constructor(e) {
        super(e);
      }
      load(e, t, n, s) {
        this.path !== void 0 && (e = this.path + e), (e = this.manager.resolveURL(e));
        let r = this,
          a = to.get(`image:${e}`);
        if (a !== void 0) {
          if (a.complete === !0)
            r.manager.itemStart(e),
              setTimeout(function () {
                t && t(a), r.manager.itemEnd(e);
              }, 0);
          else {
            let d = Ns.get(a);
            d === void 0 && ((d = []), Ns.set(a, d)), d.push({ onLoad: t, onError: s });
          }
          return a;
        }
        let o = Hs("img");
        function c() {
          u(), t && t(this);
          let d = Ns.get(this) || [];
          for (let f = 0; f < d.length; f++) {
            let p = d[f];
            p.onLoad && p.onLoad(this);
          }
          Ns.delete(this), r.manager.itemEnd(e);
        }
        function l(d) {
          u(), s && s(d), to.remove(`image:${e}`);
          let f = Ns.get(this) || [];
          for (let p = 0; p < f.length; p++) {
            let g = f[p];
            g.onError && g.onError(d);
          }
          Ns.delete(this), r.manager.itemError(e), r.manager.itemEnd(e);
        }
        function u() {
          o.removeEventListener("load", c, !1), o.removeEventListener("error", l, !1);
        }
        return (
          o.addEventListener("load", c, !1),
          o.addEventListener("error", l, !1),
          e.slice(0, 5) !== "data:" && this.crossOrigin !== void 0 && (o.crossOrigin = this.crossOrigin),
          to.add(`image:${e}`, o),
          r.manager.itemStart(e),
          (o.src = e),
          o
        );
      }
    };
  var ea = class extends er {
      constructor(e) {
        super(e);
      }
      load(e, t, n, s) {
        let r = new Qt(),
          a = new Uo(this.manager);
        return (
          a.setCrossOrigin(this.crossOrigin),
          a.setPath(this.path),
          a.load(
            e,
            function (o) {
              (r.image = o), (r.needsUpdate = !0), t !== void 0 && t(r);
            },
            n,
            s,
          ),
          r
        );
      }
    },
    tr = class extends yt {
      constructor(e, t = 1) {
        super(), (this.isLight = !0), (this.type = "Light"), (this.color = new $e(e)), (this.intensity = t);
      }
      dispose() {}
      copy(e, t) {
        return super.copy(e, t), this.color.copy(e.color), (this.intensity = e.intensity), this;
      }
      toJSON(e) {
        let t = super.toJSON(e);
        return (
          (t.object.color = this.color.getHex()),
          (t.object.intensity = this.intensity),
          this.groundColor !== void 0 && (t.object.groundColor = this.groundColor.getHex()),
          this.distance !== void 0 && (t.object.distance = this.distance),
          this.angle !== void 0 && (t.object.angle = this.angle),
          this.decay !== void 0 && (t.object.decay = this.decay),
          this.penumbra !== void 0 && (t.object.penumbra = this.penumbra),
          this.shadow !== void 0 && (t.object.shadow = this.shadow.toJSON()),
          this.target !== void 0 && (t.object.target = this.target.uuid),
          t
        );
      }
    },
    ns = class extends tr {
      constructor(e, t, n) {
        super(e, n),
          (this.isHemisphereLight = !0),
          (this.type = "HemisphereLight"),
          this.position.copy(yt.DEFAULT_UP),
          this.updateMatrix(),
          (this.groundColor = new $e(t));
      }
      copy(e, t) {
        return super.copy(e, t), this.groundColor.copy(e.groundColor), this;
      }
    },
    Rc = new at(),
    uu = new L(),
    du = new L(),
    No = class {
      constructor(e) {
        (this.camera = e),
          (this.intensity = 1),
          (this.bias = 0),
          (this.normalBias = 0),
          (this.radius = 1),
          (this.blurSamples = 8),
          (this.mapSize = new Pe(512, 512)),
          (this.mapType = Nn),
          (this.map = null),
          (this.mapPass = null),
          (this.matrix = new at()),
          (this.autoUpdate = !0),
          (this.needsUpdate = !1),
          (this._frustum = new Zs()),
          (this._frameExtents = new Pe(1, 1)),
          (this._viewportCount = 1),
          (this._viewports = [new ft(0, 0, 1, 1)]);
      }
      getViewportCount() {
        return this._viewportCount;
      }
      getFrustum() {
        return this._frustum;
      }
      updateMatrices(e) {
        let t = this.camera,
          n = this.matrix;
        uu.setFromMatrixPosition(e.matrixWorld),
          t.position.copy(uu),
          du.setFromMatrixPosition(e.target.matrixWorld),
          t.lookAt(du),
          t.updateMatrixWorld(),
          Rc.multiplyMatrices(t.projectionMatrix, t.matrixWorldInverse),
          this._frustum.setFromProjectionMatrix(Rc, t.coordinateSystem, t.reversedDepth),
          t.reversedDepth
            ? n.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 1, 0, 0, 0, 0, 1)
            : n.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1),
          n.multiply(Rc);
      }
      getViewport(e) {
        return this._viewports[e];
      }
      getFrameExtents() {
        return this._frameExtents;
      }
      dispose() {
        this.map && this.map.dispose(), this.mapPass && this.mapPass.dispose();
      }
      copy(e) {
        return (
          (this.camera = e.camera.clone()),
          (this.intensity = e.intensity),
          (this.bias = e.bias),
          (this.radius = e.radius),
          (this.autoUpdate = e.autoUpdate),
          (this.needsUpdate = e.needsUpdate),
          (this.normalBias = e.normalBias),
          (this.blurSamples = e.blurSamples),
          this.mapSize.copy(e.mapSize),
          this
        );
      }
      clone() {
        return new this.constructor().copy(this);
      }
      toJSON() {
        let e = {};
        return (
          this.intensity !== 1 && (e.intensity = this.intensity),
          this.bias !== 0 && (e.bias = this.bias),
          this.normalBias !== 0 && (e.normalBias = this.normalBias),
          this.radius !== 1 && (e.radius = this.radius),
          (this.mapSize.x !== 512 || this.mapSize.y !== 512) && (e.mapSize = this.mapSize.toArray()),
          (e.camera = this.camera.toJSON(!1).object),
          delete e.camera.matrix,
          e
        );
      }
    };
  var fu = new at(),
    Cr = new L(),
    Cc = new L(),
    Uc = class extends No {
      constructor() {
        super(new Dt(90, 1, 0.5, 500)),
          (this.isPointLightShadow = !0),
          (this._frameExtents = new Pe(4, 2)),
          (this._viewportCount = 6),
          (this._viewports = [
            new ft(2, 1, 1, 1),
            new ft(0, 1, 1, 1),
            new ft(3, 1, 1, 1),
            new ft(1, 1, 1, 1),
            new ft(3, 0, 1, 1),
            new ft(1, 0, 1, 1),
          ]),
          (this._cubeDirections = [new L(1, 0, 0), new L(-1, 0, 0), new L(0, 0, 1), new L(0, 0, -1), new L(0, 1, 0), new L(0, -1, 0)]),
          (this._cubeUps = [new L(0, 1, 0), new L(0, 1, 0), new L(0, 1, 0), new L(0, 1, 0), new L(0, 0, 1), new L(0, 0, -1)]);
      }
      updateMatrices(e, t = 0) {
        let n = this.camera,
          s = this.matrix,
          r = e.distance || n.far;
        r !== n.far && ((n.far = r), n.updateProjectionMatrix()),
          Cr.setFromMatrixPosition(e.matrixWorld),
          n.position.copy(Cr),
          Cc.copy(n.position),
          Cc.add(this._cubeDirections[t]),
          n.up.copy(this._cubeUps[t]),
          n.lookAt(Cc),
          n.updateMatrixWorld(),
          s.makeTranslation(-Cr.x, -Cr.y, -Cr.z),
          fu.multiplyMatrices(n.projectionMatrix, n.matrixWorldInverse),
          this._frustum.setFromProjectionMatrix(fu, n.coordinateSystem, n.reversedDepth);
      }
    },
    nr = class extends tr {
      constructor(e, t, n = 0, s = 2) {
        super(e, t), (this.isPointLight = !0), (this.type = "PointLight"), (this.distance = n), (this.decay = s), (this.shadow = new Uc());
      }
      get power() {
        return this.intensity * 4 * Math.PI;
      }
      set power(e) {
        this.intensity = e / (4 * Math.PI);
      }
      dispose() {
        this.shadow.dispose();
      }
      copy(e, t) {
        return super.copy(e, t), (this.distance = e.distance), (this.decay = e.decay), (this.shadow = e.shadow.clone()), this;
      }
    },
    ta = class extends zr {
      constructor(e = -1, t = 1, n = 1, s = -1, r = 0.1, a = 2e3) {
        super(),
          (this.isOrthographicCamera = !0),
          (this.type = "OrthographicCamera"),
          (this.zoom = 1),
          (this.view = null),
          (this.left = e),
          (this.right = t),
          (this.top = n),
          (this.bottom = s),
          (this.near = r),
          (this.far = a),
          this.updateProjectionMatrix();
      }
      copy(e, t) {
        return (
          super.copy(e, t),
          (this.left = e.left),
          (this.right = e.right),
          (this.top = e.top),
          (this.bottom = e.bottom),
          (this.near = e.near),
          (this.far = e.far),
          (this.zoom = e.zoom),
          (this.view = e.view === null ? null : Object.assign({}, e.view)),
          this
        );
      }
      setViewOffset(e, t, n, s, r, a) {
        this.view === null && (this.view = { enabled: !0, fullWidth: 1, fullHeight: 1, offsetX: 0, offsetY: 0, width: 1, height: 1 }),
          (this.view.enabled = !0),
          (this.view.fullWidth = e),
          (this.view.fullHeight = t),
          (this.view.offsetX = n),
          (this.view.offsetY = s),
          (this.view.width = r),
          (this.view.height = a),
          this.updateProjectionMatrix();
      }
      clearViewOffset() {
        this.view !== null && (this.view.enabled = !1), this.updateProjectionMatrix();
      }
      updateProjectionMatrix() {
        let e = (this.right - this.left) / (2 * this.zoom),
          t = (this.top - this.bottom) / (2 * this.zoom),
          n = (this.right + this.left) / 2,
          s = (this.top + this.bottom) / 2,
          r = n - e,
          a = n + e,
          o = s + t,
          c = s - t;
        if (this.view !== null && this.view.enabled) {
          let l = (this.right - this.left) / this.view.fullWidth / this.zoom,
            u = (this.top - this.bottom) / this.view.fullHeight / this.zoom;
          (r += l * this.view.offsetX), (a = r + l * this.view.width), (o -= u * this.view.offsetY), (c = o - u * this.view.height);
        }
        this.projectionMatrix.makeOrthographic(r, a, o, c, this.near, this.far, this.coordinateSystem, this.reversedDepth),
          this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
      }
      toJSON(e) {
        let t = super.toJSON(e);
        return (
          (t.object.zoom = this.zoom),
          (t.object.left = this.left),
          (t.object.right = this.right),
          (t.object.top = this.top),
          (t.object.bottom = this.bottom),
          (t.object.near = this.near),
          (t.object.far = this.far),
          this.view !== null && (t.object.view = Object.assign({}, this.view)),
          t
        );
      }
    },
    Nc = class extends No {
      constructor() {
        super(new ta(-5, 5, 5, -5, 0.5, 500)), (this.isDirectionalLightShadow = !0);
      }
    },
    is = class extends tr {
      constructor(e, t) {
        super(e, t),
          (this.isDirectionalLight = !0),
          (this.type = "DirectionalLight"),
          this.position.copy(yt.DEFAULT_UP),
          this.updateMatrix(),
          (this.target = new yt()),
          (this.shadow = new Nc());
      }
      dispose() {
        this.shadow.dispose();
      }
      copy(e) {
        return super.copy(e), (this.target = e.target.clone()), (this.shadow = e.shadow.clone()), this;
      }
    };
  var Oo = class extends Dt {
    constructor(e = []) {
      super(), (this.isArrayCamera = !0), (this.isMultiViewCamera = !1), (this.cameras = e);
    }
  };
  var ih = "\\[\\]\\.:\\/",
    rp = new RegExp("[" + ih + "]", "g"),
    sh = "[^" + ih + "]",
    ap = "[^" + ih.replace("\\.", "") + "]",
    op = /((?:WC+[\/:])*)/.source.replace("WC", sh),
    lp = /(WCOD+)?/.source.replace("WCOD", ap),
    cp = /(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC", sh),
    hp = /\.(WC+)(?:\[(.+)\])?/.source.replace("WC", sh),
    up = new RegExp("^" + op + lp + cp + hp + "$"),
    dp = ["material", "materials", "bones", "map"],
    Oc = class {
      constructor(e, t, n) {
        let s = n || vt.parseTrackName(t);
        (this._targetGroup = e), (this._bindings = e.subscribe_(t, s));
      }
      getValue(e, t) {
        this.bind();
        let n = this._targetGroup.nCachedObjects_,
          s = this._bindings[n];
        s !== void 0 && s.getValue(e, t);
      }
      setValue(e, t) {
        let n = this._bindings;
        for (let s = this._targetGroup.nCachedObjects_, r = n.length; s !== r; ++s) n[s].setValue(e, t);
      }
      bind() {
        let e = this._bindings;
        for (let t = this._targetGroup.nCachedObjects_, n = e.length; t !== n; ++t) e[t].bind();
      }
      unbind() {
        let e = this._bindings;
        for (let t = this._targetGroup.nCachedObjects_, n = e.length; t !== n; ++t) e[t].unbind();
      }
    },
    vt = class i {
      constructor(e, t, n) {
        (this.path = t),
          (this.parsedPath = n || i.parseTrackName(t)),
          (this.node = i.findNode(e, this.parsedPath.nodeName)),
          (this.rootNode = e),
          (this.getValue = this._getValue_unbound),
          (this.setValue = this._setValue_unbound);
      }
      static create(e, t, n) {
        return e && e.isAnimationObjectGroup ? new i.Composite(e, t, n) : new i(e, t, n);
      }
      static sanitizeNodeName(e) {
        return e.replace(/\s/g, "_").replace(rp, "");
      }
      static parseTrackName(e) {
        let t = up.exec(e);
        if (t === null) throw new Error("PropertyBinding: Cannot parse trackName: " + e);
        let n = { nodeName: t[2], objectName: t[3], objectIndex: t[4], propertyName: t[5], propertyIndex: t[6] },
          s = n.nodeName && n.nodeName.lastIndexOf(".");
        if (s !== void 0 && s !== -1) {
          let r = n.nodeName.substring(s + 1);
          dp.indexOf(r) !== -1 && ((n.nodeName = n.nodeName.substring(0, s)), (n.objectName = r));
        }
        if (n.propertyName === null || n.propertyName.length === 0)
          throw new Error("PropertyBinding: can not parse propertyName from trackName: " + e);
        return n;
      }
      static findNode(e, t) {
        if (t === void 0 || t === "" || t === "." || t === -1 || t === e.name || t === e.uuid) return e;
        if (e.skeleton) {
          let n = e.skeleton.getBoneByName(t);
          if (n !== void 0) return n;
        }
        if (e.children) {
          let n = function (r) {
              for (let a = 0; a < r.length; a++) {
                let o = r[a];
                if (o.name === t || o.uuid === t) return o;
                let c = n(o.children);
                if (c) return c;
              }
              return null;
            },
            s = n(e.children);
          if (s) return s;
        }
        return null;
      }
      _getValue_unavailable() {}
      _setValue_unavailable() {}
      _getValue_direct(e, t) {
        e[t] = this.targetObject[this.propertyName];
      }
      _getValue_array(e, t) {
        let n = this.resolvedProperty;
        for (let s = 0, r = n.length; s !== r; ++s) e[t++] = n[s];
      }
      _getValue_arrayElement(e, t) {
        e[t] = this.resolvedProperty[this.propertyIndex];
      }
      _getValue_toArray(e, t) {
        this.resolvedProperty.toArray(e, t);
      }
      _setValue_direct(e, t) {
        this.targetObject[this.propertyName] = e[t];
      }
      _setValue_direct_setNeedsUpdate(e, t) {
        (this.targetObject[this.propertyName] = e[t]), (this.targetObject.needsUpdate = !0);
      }
      _setValue_direct_setMatrixWorldNeedsUpdate(e, t) {
        (this.targetObject[this.propertyName] = e[t]), (this.targetObject.matrixWorldNeedsUpdate = !0);
      }
      _setValue_array(e, t) {
        let n = this.resolvedProperty;
        for (let s = 0, r = n.length; s !== r; ++s) n[s] = e[t++];
      }
      _setValue_array_setNeedsUpdate(e, t) {
        let n = this.resolvedProperty;
        for (let s = 0, r = n.length; s !== r; ++s) n[s] = e[t++];
        this.targetObject.needsUpdate = !0;
      }
      _setValue_array_setMatrixWorldNeedsUpdate(e, t) {
        let n = this.resolvedProperty;
        for (let s = 0, r = n.length; s !== r; ++s) n[s] = e[t++];
        this.targetObject.matrixWorldNeedsUpdate = !0;
      }
      _setValue_arrayElement(e, t) {
        this.resolvedProperty[this.propertyIndex] = e[t];
      }
      _setValue_arrayElement_setNeedsUpdate(e, t) {
        (this.resolvedProperty[this.propertyIndex] = e[t]), (this.targetObject.needsUpdate = !0);
      }
      _setValue_arrayElement_setMatrixWorldNeedsUpdate(e, t) {
        (this.resolvedProperty[this.propertyIndex] = e[t]), (this.targetObject.matrixWorldNeedsUpdate = !0);
      }
      _setValue_fromArray(e, t) {
        this.resolvedProperty.fromArray(e, t);
      }
      _setValue_fromArray_setNeedsUpdate(e, t) {
        this.resolvedProperty.fromArray(e, t), (this.targetObject.needsUpdate = !0);
      }
      _setValue_fromArray_setMatrixWorldNeedsUpdate(e, t) {
        this.resolvedProperty.fromArray(e, t), (this.targetObject.matrixWorldNeedsUpdate = !0);
      }
      _getValue_unbound(e, t) {
        this.bind(), this.getValue(e, t);
      }
      _setValue_unbound(e, t) {
        this.bind(), this.setValue(e, t);
      }
      bind() {
        let e = this.node,
          t = this.parsedPath,
          n = t.objectName,
          s = t.propertyName,
          r = t.propertyIndex;
        if (
          (e || ((e = i.findNode(this.rootNode, t.nodeName)), (this.node = e)),
          (this.getValue = this._getValue_unavailable),
          (this.setValue = this._setValue_unavailable),
          !e)
        ) {
          console.warn("THREE.PropertyBinding: No target node found for track: " + this.path + ".");
          return;
        }
        if (n) {
          let l = t.objectIndex;
          switch (n) {
            case "materials":
              if (!e.material) {
                console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.", this);
                return;
              }
              if (!e.material.materials) {
                console.error(
                  "THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",
                  this,
                );
                return;
              }
              e = e.material.materials;
              break;
            case "bones":
              if (!e.skeleton) {
                console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.", this);
                return;
              }
              e = e.skeleton.bones;
              for (let u = 0; u < e.length; u++)
                if (e[u].name === l) {
                  l = u;
                  break;
                }
              break;
            case "map":
              if ("map" in e) {
                e = e.map;
                break;
              }
              if (!e.material) {
                console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.", this);
                return;
              }
              if (!e.material.map) {
                console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.", this);
                return;
              }
              e = e.material.map;
              break;
            default:
              if (e[n] === void 0) {
                console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.", this);
                return;
              }
              e = e[n];
          }
          if (l !== void 0) {
            if (e[l] === void 0) {
              console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.", this, e);
              return;
            }
            e = e[l];
          }
        }
        let a = e[s];
        if (a === void 0) {
          let l = t.nodeName;
          console.error("THREE.PropertyBinding: Trying to update property for track: " + l + "." + s + " but it wasn't found.", e);
          return;
        }
        let o = this.Versioning.None;
        (this.targetObject = e),
          e.isMaterial === !0 ? (o = this.Versioning.NeedsUpdate) : e.isObject3D === !0 && (o = this.Versioning.MatrixWorldNeedsUpdate);
        let c = this.BindingType.Direct;
        if (r !== void 0) {
          if (s === "morphTargetInfluences") {
            if (!e.geometry) {
              console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.", this);
              return;
            }
            if (!e.geometry.morphAttributes) {
              console.error(
                "THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",
                this,
              );
              return;
            }
            e.morphTargetDictionary[r] !== void 0 && (r = e.morphTargetDictionary[r]);
          }
          (c = this.BindingType.ArrayElement), (this.resolvedProperty = a), (this.propertyIndex = r);
        } else
          a.fromArray !== void 0 && a.toArray !== void 0
            ? ((c = this.BindingType.HasFromToArray), (this.resolvedProperty = a))
            : Array.isArray(a)
              ? ((c = this.BindingType.EntireArray), (this.resolvedProperty = a))
              : (this.propertyName = s);
        (this.getValue = this.GetterByBindingType[c]), (this.setValue = this.SetterByBindingTypeAndVersioning[c][o]);
      }
      unbind() {
        (this.node = null), (this.getValue = this._getValue_unbound), (this.setValue = this._setValue_unbound);
      }
    };
  vt.Composite = Oc;
  vt.prototype.BindingType = { Direct: 0, EntireArray: 1, ArrayElement: 2, HasFromToArray: 3 };
  vt.prototype.Versioning = { None: 0, NeedsUpdate: 1, MatrixWorldNeedsUpdate: 2 };
  vt.prototype.GetterByBindingType = [
    vt.prototype._getValue_direct,
    vt.prototype._getValue_array,
    vt.prototype._getValue_arrayElement,
    vt.prototype._getValue_toArray,
  ];
  vt.prototype.SetterByBindingTypeAndVersioning = [
    [vt.prototype._setValue_direct, vt.prototype._setValue_direct_setNeedsUpdate, vt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],
    [vt.prototype._setValue_array, vt.prototype._setValue_array_setNeedsUpdate, vt.prototype._setValue_array_setMatrixWorldNeedsUpdate],
    [
      vt.prototype._setValue_arrayElement,
      vt.prototype._setValue_arrayElement_setNeedsUpdate,
      vt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate,
    ],
    [
      vt.prototype._setValue_fromArray,
      vt.prototype._setValue_fromArray_setNeedsUpdate,
      vt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate,
    ],
  ];
  var T_ = new Float32Array(1);
  var pu = new at(),
    ss = class {
      constructor(e, t, n = 0, s = 1 / 0) {
        (this.ray = new li(e, t)),
          (this.near = n),
          (this.far = s),
          (this.camera = null),
          (this.layers = new Xs()),
          (this.params = { Mesh: {}, Line: { threshold: 1 }, LOD: {}, Points: { threshold: 1 }, Sprite: {} });
      }
      set(e, t) {
        this.ray.set(e, t);
      }
      setFromCamera(e, t) {
        t.isPerspectiveCamera
          ? (this.ray.origin.setFromMatrixPosition(t.matrixWorld),
            this.ray.direction.set(e.x, e.y, 0.5).unproject(t).sub(this.ray.origin).normalize(),
            (this.camera = t))
          : t.isOrthographicCamera
            ? (this.ray.origin.set(e.x, e.y, (t.near + t.far) / (t.near - t.far)).unproject(t),
              this.ray.direction.set(0, 0, -1).transformDirection(t.matrixWorld),
              (this.camera = t))
            : console.error("THREE.Raycaster: Unsupported camera type: " + t.type);
      }
      setFromXRController(e) {
        return (
          pu.identity().extractRotation(e.matrixWorld),
          this.ray.origin.setFromMatrixPosition(e.matrixWorld),
          this.ray.direction.set(0, 0, -1).applyMatrix4(pu),
          this
        );
      }
      intersectObject(e, t = !0, n = []) {
        return Bc(e, this, n, t), n.sort(mu), n;
      }
      intersectObjects(e, t = !0, n = []) {
        for (let s = 0, r = e.length; s < r; s++) Bc(e[s], this, n, t);
        return n.sort(mu), n;
      }
    };
  function mu(i, e) {
    return i.distance - e.distance;
  }
  function Bc(i, e, t, n) {
    let s = !0;
    if ((i.layers.test(e.layers) && i.raycast(e, t) === !1 && (s = !1), s === !0 && n === !0)) {
      let r = i.children;
      for (let a = 0, o = r.length; a < o; a++) Bc(r[a], e, t, !0);
    }
  }
  var ir = class {
    constructor(e = 1, t = 0, n = 0) {
      (this.radius = e), (this.phi = t), (this.theta = n);
    }
    set(e, t, n) {
      return (this.radius = e), (this.phi = t), (this.theta = n), this;
    }
    copy(e) {
      return (this.radius = e.radius), (this.phi = e.phi), (this.theta = e.theta), this;
    }
    makeSafe() {
      return (this.phi = nt(this.phi, 1e-6, Math.PI - 1e-6)), this;
    }
    setFromVector3(e) {
      return this.setFromCartesianCoords(e.x, e.y, e.z);
    }
    setFromCartesianCoords(e, t, n) {
      return (
        (this.radius = Math.sqrt(e * e + t * t + n * n)),
        this.radius === 0
          ? ((this.theta = 0), (this.phi = 0))
          : ((this.theta = Math.atan2(e, n)), (this.phi = Math.acos(nt(t / this.radius, -1, 1)))),
        this
      );
    }
    clone() {
      return new this.constructor().copy(this);
    }
  };
  var na = class extends Wn {
    constructor(e, t = null) {
      super(),
        (this.object = e),
        (this.domElement = t),
        (this.enabled = !0),
        (this.state = -1),
        (this.keys = {}),
        (this.mouseButtons = { LEFT: null, MIDDLE: null, RIGHT: null }),
        (this.touches = { ONE: null, TWO: null });
    }
    connect(e) {
      if (e === void 0) {
        console.warn("THREE.Controls: connect() now requires an element.");
        return;
      }
      this.domElement !== null && this.disconnect(), (this.domElement = e);
    }
    disconnect() {}
    dispose() {}
    update() {}
  };
  function rh(i, e, t, n) {
    let s = fp(n);
    switch (t) {
      case Zc:
        return i * e;
      case Qo:
        return ((i * e) / s.components) * s.byteLength;
      case el:
        return ((i * e) / s.components) * s.byteLength;
      case Kc:
        return ((i * e * 2) / s.components) * s.byteLength;
      case tl:
        return ((i * e * 2) / s.components) * s.byteLength;
      case Jc:
        return ((i * e * 3) / s.components) * s.byteLength;
      case En:
        return ((i * e * 4) / s.components) * s.byteLength;
      case nl:
        return ((i * e * 4) / s.components) * s.byteLength;
      case ra:
      case aa:
        return Math.floor((i + 3) / 4) * Math.floor((e + 3) / 4) * 8;
      case oa:
      case la:
        return Math.floor((i + 3) / 4) * Math.floor((e + 3) / 4) * 16;
      case sl:
      case al:
        return (Math.max(i, 16) * Math.max(e, 8)) / 4;
      case il:
      case rl:
        return (Math.max(i, 8) * Math.max(e, 8)) / 2;
      case ol:
      case ll:
        return Math.floor((i + 3) / 4) * Math.floor((e + 3) / 4) * 8;
      case cl:
        return Math.floor((i + 3) / 4) * Math.floor((e + 3) / 4) * 16;
      case hl:
        return Math.floor((i + 3) / 4) * Math.floor((e + 3) / 4) * 16;
      case ul:
        return Math.floor((i + 4) / 5) * Math.floor((e + 3) / 4) * 16;
      case dl:
        return Math.floor((i + 4) / 5) * Math.floor((e + 4) / 5) * 16;
      case fl:
        return Math.floor((i + 5) / 6) * Math.floor((e + 4) / 5) * 16;
      case pl:
        return Math.floor((i + 5) / 6) * Math.floor((e + 5) / 6) * 16;
      case ml:
        return Math.floor((i + 7) / 8) * Math.floor((e + 4) / 5) * 16;
      case gl:
        return Math.floor((i + 7) / 8) * Math.floor((e + 5) / 6) * 16;
      case _l:
        return Math.floor((i + 7) / 8) * Math.floor((e + 7) / 8) * 16;
      case xl:
        return Math.floor((i + 9) / 10) * Math.floor((e + 4) / 5) * 16;
      case yl:
        return Math.floor((i + 9) / 10) * Math.floor((e + 5) / 6) * 16;
      case vl:
        return Math.floor((i + 9) / 10) * Math.floor((e + 7) / 8) * 16;
      case Ml:
        return Math.floor((i + 9) / 10) * Math.floor((e + 9) / 10) * 16;
      case Sl:
        return Math.floor((i + 11) / 12) * Math.floor((e + 9) / 10) * 16;
      case bl:
        return Math.floor((i + 11) / 12) * Math.floor((e + 11) / 12) * 16;
      case Tl:
      case El:
      case wl:
        return Math.ceil(i / 4) * Math.ceil(e / 4) * 16;
      case Al:
      case Rl:
        return Math.ceil(i / 4) * Math.ceil(e / 4) * 8;
      case Cl:
      case Pl:
        return Math.ceil(i / 4) * Math.ceil(e / 4) * 16;
    }
    throw new Error(`Unable to determine texture byte length for ${t} format.`);
  }
  function fp(i) {
    switch (i) {
      case Nn:
      case Wc:
        return { byteLength: 1, components: 1 };
      case sr:
      case Xc:
      case rr:
        return { byteLength: 2, components: 1 };
      case $o:
      case jo:
        return { byteLength: 2, components: 4 };
      case Di:
      case Ko:
      case On:
        return { byteLength: 4, components: 1 };
      case qc:
      case Yc:
        return { byteLength: 4, components: 3 };
    }
    throw new Error(`Unknown texture type ${i}.`);
  }
  typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register", { detail: { revision: "180" } }));
  typeof window < "u" &&
    (window.__THREE__ ? console.warn("WARNING: Multiple instances of Three.js being imported.") : (window.__THREE__ = "180"));
  /**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   */ function Id() {
    let i = null,
      e = !1,
      t = null,
      n = null;
    function s(r, a) {
      t(r, a), (n = i.requestAnimationFrame(s));
    }
    return {
      start: function () {
        e !== !0 && t !== null && ((n = i.requestAnimationFrame(s)), (e = !0));
      },
      stop: function () {
        i.cancelAnimationFrame(n), (e = !1);
      },
      setAnimationLoop: function (r) {
        t = r;
      },
      setContext: function (r) {
        i = r;
      },
    };
  }
  function mp(i) {
    let e = new WeakMap();
    function t(o, c) {
      let l = o.array,
        u = o.usage,
        d = l.byteLength,
        f = i.createBuffer();
      i.bindBuffer(c, f), i.bufferData(c, l, u), o.onUploadCallback();
      let p;
      if (l instanceof Float32Array) p = i.FLOAT;
      else if (typeof Float16Array < "u" && l instanceof Float16Array) p = i.HALF_FLOAT;
      else if (l instanceof Uint16Array) o.isFloat16BufferAttribute ? (p = i.HALF_FLOAT) : (p = i.UNSIGNED_SHORT);
      else if (l instanceof Int16Array) p = i.SHORT;
      else if (l instanceof Uint32Array) p = i.UNSIGNED_INT;
      else if (l instanceof Int32Array) p = i.INT;
      else if (l instanceof Int8Array) p = i.BYTE;
      else if (l instanceof Uint8Array) p = i.UNSIGNED_BYTE;
      else if (l instanceof Uint8ClampedArray) p = i.UNSIGNED_BYTE;
      else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: " + l);
      return { buffer: f, type: p, bytesPerElement: l.BYTES_PER_ELEMENT, version: o.version, size: d };
    }
    function n(o, c, l) {
      let u = c.array,
        d = c.updateRanges;
      if ((i.bindBuffer(l, o), d.length === 0)) i.bufferSubData(l, 0, u);
      else {
        d.sort((p, g) => p.start - g.start);
        let f = 0;
        for (let p = 1; p < d.length; p++) {
          let g = d[f],
            x = d[p];
          x.start <= g.start + g.count + 1 ? (g.count = Math.max(g.count, x.start + x.count - g.start)) : (++f, (d[f] = x));
        }
        d.length = f + 1;
        for (let p = 0, g = d.length; p < g; p++) {
          let x = d[p];
          i.bufferSubData(l, x.start * u.BYTES_PER_ELEMENT, u, x.start, x.count);
        }
        c.clearUpdateRanges();
      }
      c.onUploadCallback();
    }
    function s(o) {
      return o.isInterleavedBufferAttribute && (o = o.data), e.get(o);
    }
    function r(o) {
      o.isInterleavedBufferAttribute && (o = o.data);
      let c = e.get(o);
      c && (i.deleteBuffer(c.buffer), e.delete(o));
    }
    function a(o, c) {
      if ((o.isInterleavedBufferAttribute && (o = o.data), o.isGLBufferAttribute)) {
        let u = e.get(o);
        (!u || u.version < o.version) && e.set(o, { buffer: o.buffer, type: o.type, bytesPerElement: o.elementSize, version: o.version });
        return;
      }
      let l = e.get(o);
      if (l === void 0) e.set(o, t(o, c));
      else if (l.version < o.version) {
        if (l.size !== o.array.byteLength)
          throw new Error(
            "THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.",
          );
        n(l.buffer, o, c), (l.version = o.version);
      }
    }
    return { get: s, remove: r, update: a };
  }
  var gp = `#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,
    _p = `#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,
    xp = `#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,
    yp = `#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,
    vp = `#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,
    Mp = `#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,
    Sp = `#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,
    bp = `#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,
    Tp = `#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,
    Ep = `#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,
    wp = `vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,
    Ap = `vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,
    Rp = `float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,
    Cp = `#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,
    Pp = `#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,
    Ip = `#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,
    Fp = `#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,
    Lp = `#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,
    Dp = `#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,
    Up = `#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,
    Np = `#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,
    Op = `#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,
    Bp = `#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,
    zp = `#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,
    kp = `#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,
    Vp = `vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,
    Hp = `#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,
    Gp = `#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,
    Wp = `#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,
    Xp = `#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,
    qp = "gl_FragColor = linearToOutputTexel( gl_FragColor );",
    Yp = `vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,
    Zp = `#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,
    Jp = `#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,
    Kp = `#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,
    $p = `#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,
    jp = `#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,
    Qp = `#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,
    em = `#ifdef USE_FOG
	varying float vFogDepth;
#endif`,
    tm = `#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,
    nm = `#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,
    im = `#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,
    sm = `#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,
    rm = `LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,
    am = `varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,
    om = `uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,
    lm = `#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,
    cm = `ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,
    hm = `varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,
    um = `BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,
    dm = `varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,
    fm = `PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,
    pm = `struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,
    mm = `
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,
    gm = `#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,
    _m = `#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,
    xm = `#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,
    ym = `#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,
    vm = `#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,
    Mm = `#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,
    Sm = `#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,
    bm = `#ifdef USE_MAP
	uniform sampler2D map;
#endif`,
    Tm = `#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,
    Em = `#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,
    wm = `float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,
    Am = `#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,
    Rm = `#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,
    Cm = `#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,
    Pm = `#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,
    Im = `#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,
    Fm = `#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,
    Lm = `float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,
    Dm = `#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,
    Um = `#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,
    Nm = `#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,
    Om = `#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,
    Bm = `#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,
    zm = `#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,
    km = `#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,
    Vm = `#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,
    Hm = `#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,
    Gm = `#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,
    Wm = `vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,
    Xm = `#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,
    qm = `vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,
    Ym = `#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,
    Zm = `#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,
    Jm = `float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,
    Km = `#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,
    $m = `#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,
    jm = `#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,
    Qm = `#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,
    e0 = `float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,
    t0 = `#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,
    n0 = `#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,
    i0 = `#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,
    s0 = `#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,
    r0 = `float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,
    a0 = `#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,
    o0 = `#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,
    l0 = `#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,
    c0 = `#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,
    h0 = `#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,
    u0 = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,
    d0 = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,
    f0 = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,
    p0 = `#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,
    m0 = `varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,
    g0 = `uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,
    _0 = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,
    x0 = `#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,
    y0 = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,
    v0 = `uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,
    M0 = `#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,
    S0 = `#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,
    b0 = `#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,
    T0 = `#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,
    E0 = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,
    w0 = `uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,
    A0 = `uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,
    R0 = `uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,
    C0 = `#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,
    P0 = `uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,
    I0 = `#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,
    F0 = `#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,
    L0 = `#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,
    D0 = `#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,
    U0 = `#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,
    N0 = `#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,
    O0 = `#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,
    B0 = `#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,
    z0 = `#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,
    k0 = `#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,
    V0 = `#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,
    H0 = `#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,
    G0 = `uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,
    W0 = `uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,
    X0 = `#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,
    q0 = `uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,
    Y0 = `uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,
    Z0 = `uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,
    it = {
      alphahash_fragment: gp,
      alphahash_pars_fragment: _p,
      alphamap_fragment: xp,
      alphamap_pars_fragment: yp,
      alphatest_fragment: vp,
      alphatest_pars_fragment: Mp,
      aomap_fragment: Sp,
      aomap_pars_fragment: bp,
      batching_pars_vertex: Tp,
      batching_vertex: Ep,
      begin_vertex: wp,
      beginnormal_vertex: Ap,
      bsdfs: Rp,
      iridescence_fragment: Cp,
      bumpmap_pars_fragment: Pp,
      clipping_planes_fragment: Ip,
      clipping_planes_pars_fragment: Fp,
      clipping_planes_pars_vertex: Lp,
      clipping_planes_vertex: Dp,
      color_fragment: Up,
      color_pars_fragment: Np,
      color_pars_vertex: Op,
      color_vertex: Bp,
      common: zp,
      cube_uv_reflection_fragment: kp,
      defaultnormal_vertex: Vp,
      displacementmap_pars_vertex: Hp,
      displacementmap_vertex: Gp,
      emissivemap_fragment: Wp,
      emissivemap_pars_fragment: Xp,
      colorspace_fragment: qp,
      colorspace_pars_fragment: Yp,
      envmap_fragment: Zp,
      envmap_common_pars_fragment: Jp,
      envmap_pars_fragment: Kp,
      envmap_pars_vertex: $p,
      envmap_physical_pars_fragment: lm,
      envmap_vertex: jp,
      fog_vertex: Qp,
      fog_pars_vertex: em,
      fog_fragment: tm,
      fog_pars_fragment: nm,
      gradientmap_pars_fragment: im,
      lightmap_pars_fragment: sm,
      lights_lambert_fragment: rm,
      lights_lambert_pars_fragment: am,
      lights_pars_begin: om,
      lights_toon_fragment: cm,
      lights_toon_pars_fragment: hm,
      lights_phong_fragment: um,
      lights_phong_pars_fragment: dm,
      lights_physical_fragment: fm,
      lights_physical_pars_fragment: pm,
      lights_fragment_begin: mm,
      lights_fragment_maps: gm,
      lights_fragment_end: _m,
      logdepthbuf_fragment: xm,
      logdepthbuf_pars_fragment: ym,
      logdepthbuf_pars_vertex: vm,
      logdepthbuf_vertex: Mm,
      map_fragment: Sm,
      map_pars_fragment: bm,
      map_particle_fragment: Tm,
      map_particle_pars_fragment: Em,
      metalnessmap_fragment: wm,
      metalnessmap_pars_fragment: Am,
      morphinstance_vertex: Rm,
      morphcolor_vertex: Cm,
      morphnormal_vertex: Pm,
      morphtarget_pars_vertex: Im,
      morphtarget_vertex: Fm,
      normal_fragment_begin: Lm,
      normal_fragment_maps: Dm,
      normal_pars_fragment: Um,
      normal_pars_vertex: Nm,
      normal_vertex: Om,
      normalmap_pars_fragment: Bm,
      clearcoat_normal_fragment_begin: zm,
      clearcoat_normal_fragment_maps: km,
      clearcoat_pars_fragment: Vm,
      iridescence_pars_fragment: Hm,
      opaque_fragment: Gm,
      packing: Wm,
      premultiplied_alpha_fragment: Xm,
      project_vertex: qm,
      dithering_fragment: Ym,
      dithering_pars_fragment: Zm,
      roughnessmap_fragment: Jm,
      roughnessmap_pars_fragment: Km,
      shadowmap_pars_fragment: $m,
      shadowmap_pars_vertex: jm,
      shadowmap_vertex: Qm,
      shadowmask_pars_fragment: e0,
      skinbase_vertex: t0,
      skinning_pars_vertex: n0,
      skinning_vertex: i0,
      skinnormal_vertex: s0,
      specularmap_fragment: r0,
      specularmap_pars_fragment: a0,
      tonemapping_fragment: o0,
      tonemapping_pars_fragment: l0,
      transmission_fragment: c0,
      transmission_pars_fragment: h0,
      uv_pars_fragment: u0,
      uv_pars_vertex: d0,
      uv_vertex: f0,
      worldpos_vertex: p0,
      background_vert: m0,
      background_frag: g0,
      backgroundCube_vert: _0,
      backgroundCube_frag: x0,
      cube_vert: y0,
      cube_frag: v0,
      depth_vert: M0,
      depth_frag: S0,
      distanceRGBA_vert: b0,
      distanceRGBA_frag: T0,
      equirect_vert: E0,
      equirect_frag: w0,
      linedashed_vert: A0,
      linedashed_frag: R0,
      meshbasic_vert: C0,
      meshbasic_frag: P0,
      meshlambert_vert: I0,
      meshlambert_frag: F0,
      meshmatcap_vert: L0,
      meshmatcap_frag: D0,
      meshnormal_vert: U0,
      meshnormal_frag: N0,
      meshphong_vert: O0,
      meshphong_frag: B0,
      meshphysical_vert: z0,
      meshphysical_frag: k0,
      meshtoon_vert: V0,
      meshtoon_frag: H0,
      points_vert: G0,
      points_frag: W0,
      shadow_vert: X0,
      shadow_frag: q0,
      sprite_vert: Y0,
      sprite_frag: Z0,
    },
    Fe = {
      common: {
        diffuse: { value: new $e(16777215) },
        opacity: { value: 1 },
        map: { value: null },
        mapTransform: { value: new Qe() },
        alphaMap: { value: null },
        alphaMapTransform: { value: new Qe() },
        alphaTest: { value: 0 },
      },
      specularmap: { specularMap: { value: null }, specularMapTransform: { value: new Qe() } },
      envmap: {
        envMap: { value: null },
        envMapRotation: { value: new Qe() },
        flipEnvMap: { value: -1 },
        reflectivity: { value: 1 },
        ior: { value: 1.5 },
        refractionRatio: { value: 0.98 },
      },
      aomap: { aoMap: { value: null }, aoMapIntensity: { value: 1 }, aoMapTransform: { value: new Qe() } },
      lightmap: { lightMap: { value: null }, lightMapIntensity: { value: 1 }, lightMapTransform: { value: new Qe() } },
      bumpmap: { bumpMap: { value: null }, bumpMapTransform: { value: new Qe() }, bumpScale: { value: 1 } },
      normalmap: { normalMap: { value: null }, normalMapTransform: { value: new Qe() }, normalScale: { value: new Pe(1, 1) } },
      displacementmap: {
        displacementMap: { value: null },
        displacementMapTransform: { value: new Qe() },
        displacementScale: { value: 1 },
        displacementBias: { value: 0 },
      },
      emissivemap: { emissiveMap: { value: null }, emissiveMapTransform: { value: new Qe() } },
      metalnessmap: { metalnessMap: { value: null }, metalnessMapTransform: { value: new Qe() } },
      roughnessmap: { roughnessMap: { value: null }, roughnessMapTransform: { value: new Qe() } },
      gradientmap: { gradientMap: { value: null } },
      fog: { fogDensity: { value: 25e-5 }, fogNear: { value: 1 }, fogFar: { value: 2e3 }, fogColor: { value: new $e(16777215) } },
      lights: {
        ambientLightColor: { value: [] },
        lightProbe: { value: [] },
        directionalLights: { value: [], properties: { direction: {}, color: {} } },
        directionalLightShadows: {
          value: [],
          properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {} },
        },
        directionalShadowMap: { value: [] },
        directionalShadowMatrix: { value: [] },
        spotLights: {
          value: [],
          properties: { color: {}, position: {}, direction: {}, distance: {}, coneCos: {}, penumbraCos: {}, decay: {} },
        },
        spotLightShadows: {
          value: [],
          properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {} },
        },
        spotLightMap: { value: [] },
        spotShadowMap: { value: [] },
        spotLightMatrix: { value: [] },
        pointLights: { value: [], properties: { color: {}, position: {}, decay: {}, distance: {} } },
        pointLightShadows: {
          value: [],
          properties: {
            shadowIntensity: 1,
            shadowBias: {},
            shadowNormalBias: {},
            shadowRadius: {},
            shadowMapSize: {},
            shadowCameraNear: {},
            shadowCameraFar: {},
          },
        },
        pointShadowMap: { value: [] },
        pointShadowMatrix: { value: [] },
        hemisphereLights: { value: [], properties: { direction: {}, skyColor: {}, groundColor: {} } },
        rectAreaLights: { value: [], properties: { color: {}, position: {}, width: {}, height: {} } },
        ltc_1: { value: null },
        ltc_2: { value: null },
      },
      points: {
        diffuse: { value: new $e(16777215) },
        opacity: { value: 1 },
        size: { value: 1 },
        scale: { value: 1 },
        map: { value: null },
        alphaMap: { value: null },
        alphaMapTransform: { value: new Qe() },
        alphaTest: { value: 0 },
        uvTransform: { value: new Qe() },
      },
      sprite: {
        diffuse: { value: new $e(16777215) },
        opacity: { value: 1 },
        center: { value: new Pe(0.5, 0.5) },
        rotation: { value: 0 },
        map: { value: null },
        mapTransform: { value: new Qe() },
        alphaMap: { value: null },
        alphaMapTransform: { value: new Qe() },
        alphaTest: { value: 0 },
      },
    },
    Zn = {
      basic: {
        uniforms: en([Fe.common, Fe.specularmap, Fe.envmap, Fe.aomap, Fe.lightmap, Fe.fog]),
        vertexShader: it.meshbasic_vert,
        fragmentShader: it.meshbasic_frag,
      },
      lambert: {
        uniforms: en([
          Fe.common,
          Fe.specularmap,
          Fe.envmap,
          Fe.aomap,
          Fe.lightmap,
          Fe.emissivemap,
          Fe.bumpmap,
          Fe.normalmap,
          Fe.displacementmap,
          Fe.fog,
          Fe.lights,
          { emissive: { value: new $e(0) } },
        ]),
        vertexShader: it.meshlambert_vert,
        fragmentShader: it.meshlambert_frag,
      },
      phong: {
        uniforms: en([
          Fe.common,
          Fe.specularmap,
          Fe.envmap,
          Fe.aomap,
          Fe.lightmap,
          Fe.emissivemap,
          Fe.bumpmap,
          Fe.normalmap,
          Fe.displacementmap,
          Fe.fog,
          Fe.lights,
          { emissive: { value: new $e(0) }, specular: { value: new $e(1118481) }, shininess: { value: 30 } },
        ]),
        vertexShader: it.meshphong_vert,
        fragmentShader: it.meshphong_frag,
      },
      standard: {
        uniforms: en([
          Fe.common,
          Fe.envmap,
          Fe.aomap,
          Fe.lightmap,
          Fe.emissivemap,
          Fe.bumpmap,
          Fe.normalmap,
          Fe.displacementmap,
          Fe.roughnessmap,
          Fe.metalnessmap,
          Fe.fog,
          Fe.lights,
          { emissive: { value: new $e(0) }, roughness: { value: 1 }, metalness: { value: 0 }, envMapIntensity: { value: 1 } },
        ]),
        vertexShader: it.meshphysical_vert,
        fragmentShader: it.meshphysical_frag,
      },
      toon: {
        uniforms: en([
          Fe.common,
          Fe.aomap,
          Fe.lightmap,
          Fe.emissivemap,
          Fe.bumpmap,
          Fe.normalmap,
          Fe.displacementmap,
          Fe.gradientmap,
          Fe.fog,
          Fe.lights,
          { emissive: { value: new $e(0) } },
        ]),
        vertexShader: it.meshtoon_vert,
        fragmentShader: it.meshtoon_frag,
      },
      matcap: {
        uniforms: en([Fe.common, Fe.bumpmap, Fe.normalmap, Fe.displacementmap, Fe.fog, { matcap: { value: null } }]),
        vertexShader: it.meshmatcap_vert,
        fragmentShader: it.meshmatcap_frag,
      },
      points: { uniforms: en([Fe.points, Fe.fog]), vertexShader: it.points_vert, fragmentShader: it.points_frag },
      dashed: {
        uniforms: en([Fe.common, Fe.fog, { scale: { value: 1 }, dashSize: { value: 1 }, totalSize: { value: 2 } }]),
        vertexShader: it.linedashed_vert,
        fragmentShader: it.linedashed_frag,
      },
      depth: { uniforms: en([Fe.common, Fe.displacementmap]), vertexShader: it.depth_vert, fragmentShader: it.depth_frag },
      normal: {
        uniforms: en([Fe.common, Fe.bumpmap, Fe.normalmap, Fe.displacementmap, { opacity: { value: 1 } }]),
        vertexShader: it.meshnormal_vert,
        fragmentShader: it.meshnormal_frag,
      },
      sprite: { uniforms: en([Fe.sprite, Fe.fog]), vertexShader: it.sprite_vert, fragmentShader: it.sprite_frag },
      background: {
        uniforms: { uvTransform: { value: new Qe() }, t2D: { value: null }, backgroundIntensity: { value: 1 } },
        vertexShader: it.background_vert,
        fragmentShader: it.background_frag,
      },
      backgroundCube: {
        uniforms: {
          envMap: { value: null },
          flipEnvMap: { value: -1 },
          backgroundBlurriness: { value: 0 },
          backgroundIntensity: { value: 1 },
          backgroundRotation: { value: new Qe() },
        },
        vertexShader: it.backgroundCube_vert,
        fragmentShader: it.backgroundCube_frag,
      },
      cube: {
        uniforms: { tCube: { value: null }, tFlip: { value: -1 }, opacity: { value: 1 } },
        vertexShader: it.cube_vert,
        fragmentShader: it.cube_frag,
      },
      equirect: { uniforms: { tEquirect: { value: null } }, vertexShader: it.equirect_vert, fragmentShader: it.equirect_frag },
      distanceRGBA: {
        uniforms: en([
          Fe.common,
          Fe.displacementmap,
          { referencePosition: { value: new L() }, nearDistance: { value: 1 }, farDistance: { value: 1e3 } },
        ]),
        vertexShader: it.distanceRGBA_vert,
        fragmentShader: it.distanceRGBA_frag,
      },
      shadow: {
        uniforms: en([Fe.lights, Fe.fog, { color: { value: new $e(0) }, opacity: { value: 1 } }]),
        vertexShader: it.shadow_vert,
        fragmentShader: it.shadow_frag,
      },
    };
  Zn.physical = {
    uniforms: en([
      Zn.standard.uniforms,
      {
        clearcoat: { value: 0 },
        clearcoatMap: { value: null },
        clearcoatMapTransform: { value: new Qe() },
        clearcoatNormalMap: { value: null },
        clearcoatNormalMapTransform: { value: new Qe() },
        clearcoatNormalScale: { value: new Pe(1, 1) },
        clearcoatRoughness: { value: 0 },
        clearcoatRoughnessMap: { value: null },
        clearcoatRoughnessMapTransform: { value: new Qe() },
        dispersion: { value: 0 },
        iridescence: { value: 0 },
        iridescenceMap: { value: null },
        iridescenceMapTransform: { value: new Qe() },
        iridescenceIOR: { value: 1.3 },
        iridescenceThicknessMinimum: { value: 100 },
        iridescenceThicknessMaximum: { value: 400 },
        iridescenceThicknessMap: { value: null },
        iridescenceThicknessMapTransform: { value: new Qe() },
        sheen: { value: 0 },
        sheenColor: { value: new $e(0) },
        sheenColorMap: { value: null },
        sheenColorMapTransform: { value: new Qe() },
        sheenRoughness: { value: 1 },
        sheenRoughnessMap: { value: null },
        sheenRoughnessMapTransform: { value: new Qe() },
        transmission: { value: 0 },
        transmissionMap: { value: null },
        transmissionMapTransform: { value: new Qe() },
        transmissionSamplerSize: { value: new Pe() },
        transmissionSamplerMap: { value: null },
        thickness: { value: 0 },
        thicknessMap: { value: null },
        thicknessMapTransform: { value: new Qe() },
        attenuationDistance: { value: 0 },
        attenuationColor: { value: new $e(0) },
        specularColor: { value: new $e(1, 1, 1) },
        specularColorMap: { value: null },
        specularColorMapTransform: { value: new Qe() },
        specularIntensity: { value: 1 },
        specularIntensityMap: { value: null },
        specularIntensityMapTransform: { value: new Qe() },
        anisotropyVector: { value: new Pe() },
        anisotropyMap: { value: null },
        anisotropyMapTransform: { value: new Qe() },
      },
    ]),
    vertexShader: it.meshphysical_vert,
    fragmentShader: it.meshphysical_frag,
  };
  var Fl = { r: 0, b: 0, g: 0 },
    ls = new bn(),
    J0 = new at();
  function K0(i, e, t, n, s, r, a) {
    let o = new $e(0),
      c = r === !0 ? 0 : 1,
      l,
      u,
      d = null,
      f = 0,
      p = null;
    function g(T) {
      let y = T.isScene === !0 ? T.background : null;
      return y && y.isTexture && (y = (T.backgroundBlurriness > 0 ? t : e).get(y)), y;
    }
    function x(T) {
      let y = !1,
        P = g(T);
      P === null ? h(o, c) : P && P.isColor && (h(P, 1), (y = !0));
      let C = i.xr.getEnvironmentBlendMode();
      C === "additive" ? n.buffers.color.setClear(0, 0, 0, 1, a) : C === "alpha-blend" && n.buffers.color.setClear(0, 0, 0, 0, a),
        (i.autoClear || y) &&
          (n.buffers.depth.setTest(!0),
          n.buffers.depth.setMask(!0),
          n.buffers.color.setMask(!0),
          i.clear(i.autoClearColor, i.autoClearDepth, i.autoClearStencil));
    }
    function m(T, y) {
      let P = g(y);
      P && (P.isCubeTexture || P.mapping === ia)
        ? (u === void 0 &&
            ((u = new _t(
              new Yt(1, 1, 1),
              new pn({
                name: "BackgroundCubeMaterial",
                uniforms: os(Zn.backgroundCube.uniforms),
                vertexShader: Zn.backgroundCube.vertexShader,
                fragmentShader: Zn.backgroundCube.fragmentShader,
                side: Zt,
                depthTest: !1,
                depthWrite: !1,
                fog: !1,
                allowOverride: !1,
              }),
            )),
            u.geometry.deleteAttribute("normal"),
            u.geometry.deleteAttribute("uv"),
            (u.onBeforeRender = function (C, I, N) {
              this.matrixWorld.copyPosition(N.matrixWorld);
            }),
            Object.defineProperty(u.material, "envMap", {
              get: function () {
                return this.uniforms.envMap.value;
              },
            }),
            s.update(u)),
          ls.copy(y.backgroundRotation),
          (ls.x *= -1),
          (ls.y *= -1),
          (ls.z *= -1),
          P.isCubeTexture && P.isRenderTargetTexture === !1 && ((ls.y *= -1), (ls.z *= -1)),
          (u.material.uniforms.envMap.value = P),
          (u.material.uniforms.flipEnvMap.value = P.isCubeTexture && P.isRenderTargetTexture === !1 ? -1 : 1),
          (u.material.uniforms.backgroundBlurriness.value = y.backgroundBlurriness),
          (u.material.uniforms.backgroundIntensity.value = y.backgroundIntensity),
          u.material.uniforms.backgroundRotation.value.setFromMatrix4(J0.makeRotationFromEuler(ls)),
          (u.material.toneMapped = lt.getTransfer(P.colorSpace) !== pt),
          (d !== P || f !== P.version || p !== i.toneMapping) &&
            ((u.material.needsUpdate = !0), (d = P), (f = P.version), (p = i.toneMapping)),
          u.layers.enableAll(),
          T.unshift(u, u.geometry, u.material, 0, 0, null))
        : P &&
          P.isTexture &&
          (l === void 0 &&
            ((l = new _t(
              new nn(2, 2),
              new pn({
                name: "BackgroundMaterial",
                uniforms: os(Zn.background.uniforms),
                vertexShader: Zn.background.vertexShader,
                fragmentShader: Zn.background.fragmentShader,
                side: Ln,
                depthTest: !1,
                depthWrite: !1,
                fog: !1,
                allowOverride: !1,
              }),
            )),
            l.geometry.deleteAttribute("normal"),
            Object.defineProperty(l.material, "map", {
              get: function () {
                return this.uniforms.t2D.value;
              },
            }),
            s.update(l)),
          (l.material.uniforms.t2D.value = P),
          (l.material.uniforms.backgroundIntensity.value = y.backgroundIntensity),
          (l.material.toneMapped = lt.getTransfer(P.colorSpace) !== pt),
          P.matrixAutoUpdate === !0 && P.updateMatrix(),
          l.material.uniforms.uvTransform.value.copy(P.matrix),
          (d !== P || f !== P.version || p !== i.toneMapping) &&
            ((l.material.needsUpdate = !0), (d = P), (f = P.version), (p = i.toneMapping)),
          l.layers.enableAll(),
          T.unshift(l, l.geometry, l.material, 0, 0, null));
    }
    function h(T, y) {
      T.getRGB(Fl, th(i)), n.buffers.color.setClear(Fl.r, Fl.g, Fl.b, y, a);
    }
    function v() {
      u !== void 0 && (u.geometry.dispose(), u.material.dispose(), (u = void 0)),
        l !== void 0 && (l.geometry.dispose(), l.material.dispose(), (l = void 0));
    }
    return {
      getClearColor: function () {
        return o;
      },
      setClearColor: function (T, y = 1) {
        o.set(T), (c = y), h(o, c);
      },
      getClearAlpha: function () {
        return c;
      },
      setClearAlpha: function (T) {
        (c = T), h(o, c);
      },
      render: x,
      addToRenderList: m,
      dispose: v,
    };
  }
  function $0(i, e) {
    let t = i.getParameter(i.MAX_VERTEX_ATTRIBS),
      n = {},
      s = f(null),
      r = s,
      a = !1;
    function o(S, O, z, D, $) {
      let oe = !1,
        ne = d(D, z, O);
      r !== ne && ((r = ne), l(r.object)),
        (oe = p(S, D, z, $)),
        oe && g(S, D, z, $),
        $ !== null && e.update($, i.ELEMENT_ARRAY_BUFFER),
        (oe || a) && ((a = !1), y(S, O, z, D), $ !== null && i.bindBuffer(i.ELEMENT_ARRAY_BUFFER, e.get($).buffer));
    }
    function c() {
      return i.createVertexArray();
    }
    function l(S) {
      return i.bindVertexArray(S);
    }
    function u(S) {
      return i.deleteVertexArray(S);
    }
    function d(S, O, z) {
      let D = z.wireframe === !0,
        $ = n[S.id];
      $ === void 0 && (($ = {}), (n[S.id] = $));
      let oe = $[O.id];
      oe === void 0 && ((oe = {}), ($[O.id] = oe));
      let ne = oe[D];
      return ne === void 0 && ((ne = f(c())), (oe[D] = ne)), ne;
    }
    function f(S) {
      let O = [],
        z = [],
        D = [];
      for (let $ = 0; $ < t; $++) (O[$] = 0), (z[$] = 0), (D[$] = 0);
      return {
        geometry: null,
        program: null,
        wireframe: !1,
        newAttributes: O,
        enabledAttributes: z,
        attributeDivisors: D,
        object: S,
        attributes: {},
        index: null,
      };
    }
    function p(S, O, z, D) {
      let $ = r.attributes,
        oe = O.attributes,
        ne = 0,
        he = z.getAttributes();
      for (let J in he)
        if (he[J].location >= 0) {
          let xe = $[J],
            Le = oe[J];
          if (
            (Le === void 0 &&
              (J === "instanceMatrix" && S.instanceMatrix && (Le = S.instanceMatrix),
              J === "instanceColor" && S.instanceColor && (Le = S.instanceColor)),
            xe === void 0 || xe.attribute !== Le || (Le && xe.data !== Le.data))
          )
            return !0;
          ne++;
        }
      return r.attributesNum !== ne || r.index !== D;
    }
    function g(S, O, z, D) {
      let $ = {},
        oe = O.attributes,
        ne = 0,
        he = z.getAttributes();
      for (let J in he)
        if (he[J].location >= 0) {
          let xe = oe[J];
          xe === void 0 &&
            (J === "instanceMatrix" && S.instanceMatrix && (xe = S.instanceMatrix),
            J === "instanceColor" && S.instanceColor && (xe = S.instanceColor));
          let Le = {};
          (Le.attribute = xe), xe && xe.data && (Le.data = xe.data), ($[J] = Le), ne++;
        }
      (r.attributes = $), (r.attributesNum = ne), (r.index = D);
    }
    function x() {
      let S = r.newAttributes;
      for (let O = 0, z = S.length; O < z; O++) S[O] = 0;
    }
    function m(S) {
      h(S, 0);
    }
    function h(S, O) {
      let z = r.newAttributes,
        D = r.enabledAttributes,
        $ = r.attributeDivisors;
      (z[S] = 1), D[S] === 0 && (i.enableVertexAttribArray(S), (D[S] = 1)), $[S] !== O && (i.vertexAttribDivisor(S, O), ($[S] = O));
    }
    function v() {
      let S = r.newAttributes,
        O = r.enabledAttributes;
      for (let z = 0, D = O.length; z < D; z++) O[z] !== S[z] && (i.disableVertexAttribArray(z), (O[z] = 0));
    }
    function T(S, O, z, D, $, oe, ne) {
      ne === !0 ? i.vertexAttribIPointer(S, O, z, $, oe) : i.vertexAttribPointer(S, O, z, D, $, oe);
    }
    function y(S, O, z, D) {
      x();
      let $ = D.attributes,
        oe = z.getAttributes(),
        ne = O.defaultAttributeValues;
      for (let he in oe) {
        let J = oe[he];
        if (J.location >= 0) {
          let Ce = $[he];
          if (
            (Ce === void 0 &&
              (he === "instanceMatrix" && S.instanceMatrix && (Ce = S.instanceMatrix),
              he === "instanceColor" && S.instanceColor && (Ce = S.instanceColor)),
            Ce !== void 0)
          ) {
            let xe = Ce.normalized,
              Le = Ce.itemSize,
              je = e.get(Ce);
            if (je === void 0) continue;
            let rt = je.buffer,
              et = je.type,
              ee = je.bytesPerElement,
              j = et === i.INT || et === i.UNSIGNED_INT || Ce.gpuType === Ko;
            if (Ce.isInterleavedBufferAttribute) {
              let re = Ce.data,
                ue = re.stride,
                Xe = Ce.offset;
              if (re.isInstancedInterleavedBuffer) {
                for (let De = 0; De < J.locationSize; De++) h(J.location + De, re.meshPerAttribute);
                S.isInstancedMesh !== !0 && D._maxInstanceCount === void 0 && (D._maxInstanceCount = re.meshPerAttribute * re.count);
              } else for (let De = 0; De < J.locationSize; De++) m(J.location + De);
              i.bindBuffer(i.ARRAY_BUFFER, rt);
              for (let De = 0; De < J.locationSize; De++)
                T(J.location + De, Le / J.locationSize, et, xe, ue * ee, (Xe + (Le / J.locationSize) * De) * ee, j);
            } else {
              if (Ce.isInstancedBufferAttribute) {
                for (let re = 0; re < J.locationSize; re++) h(J.location + re, Ce.meshPerAttribute);
                S.isInstancedMesh !== !0 && D._maxInstanceCount === void 0 && (D._maxInstanceCount = Ce.meshPerAttribute * Ce.count);
              } else for (let re = 0; re < J.locationSize; re++) m(J.location + re);
              i.bindBuffer(i.ARRAY_BUFFER, rt);
              for (let re = 0; re < J.locationSize; re++)
                T(J.location + re, Le / J.locationSize, et, xe, Le * ee, (Le / J.locationSize) * re * ee, j);
            }
          } else if (ne !== void 0) {
            let xe = ne[he];
            if (xe !== void 0)
              switch (xe.length) {
                case 2:
                  i.vertexAttrib2fv(J.location, xe);
                  break;
                case 3:
                  i.vertexAttrib3fv(J.location, xe);
                  break;
                case 4:
                  i.vertexAttrib4fv(J.location, xe);
                  break;
                default:
                  i.vertexAttrib1fv(J.location, xe);
              }
          }
        }
      }
      v();
    }
    function P() {
      N();
      for (let S in n) {
        let O = n[S];
        for (let z in O) {
          let D = O[z];
          for (let $ in D) u(D[$].object), delete D[$];
          delete O[z];
        }
        delete n[S];
      }
    }
    function C(S) {
      if (n[S.id] === void 0) return;
      let O = n[S.id];
      for (let z in O) {
        let D = O[z];
        for (let $ in D) u(D[$].object), delete D[$];
        delete O[z];
      }
      delete n[S.id];
    }
    function I(S) {
      for (let O in n) {
        let z = n[O];
        if (z[S.id] === void 0) continue;
        let D = z[S.id];
        for (let $ in D) u(D[$].object), delete D[$];
        delete z[S.id];
      }
    }
    function N() {
      E(), (a = !0), r !== s && ((r = s), l(r.object));
    }
    function E() {
      (s.geometry = null), (s.program = null), (s.wireframe = !1);
    }
    return {
      setup: o,
      reset: N,
      resetDefaultState: E,
      dispose: P,
      releaseStatesOfGeometry: C,
      releaseStatesOfProgram: I,
      initAttributes: x,
      enableAttribute: m,
      disableUnusedAttributes: v,
    };
  }
  function j0(i, e, t) {
    let n;
    function s(l) {
      n = l;
    }
    function r(l, u) {
      i.drawArrays(n, l, u), t.update(u, n, 1);
    }
    function a(l, u, d) {
      d !== 0 && (i.drawArraysInstanced(n, l, u, d), t.update(u, n, d));
    }
    function o(l, u, d) {
      if (d === 0) return;
      e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n, l, 0, u, 0, d);
      let p = 0;
      for (let g = 0; g < d; g++) p += u[g];
      t.update(p, n, 1);
    }
    function c(l, u, d, f) {
      if (d === 0) return;
      let p = e.get("WEBGL_multi_draw");
      if (p === null) for (let g = 0; g < l.length; g++) a(l[g], u[g], f[g]);
      else {
        p.multiDrawArraysInstancedWEBGL(n, l, 0, u, 0, f, 0, d);
        let g = 0;
        for (let x = 0; x < d; x++) g += u[x] * f[x];
        t.update(g, n, 1);
      }
    }
    (this.setMode = s), (this.render = r), (this.renderInstances = a), (this.renderMultiDraw = o), (this.renderMultiDrawInstances = c);
  }
  function Q0(i, e, t, n) {
    let s;
    function r() {
      if (s !== void 0) return s;
      if (e.has("EXT_texture_filter_anisotropic") === !0) {
        let I = e.get("EXT_texture_filter_anisotropic");
        s = i.getParameter(I.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
      } else s = 0;
      return s;
    }
    function a(I) {
      return !(I !== En && n.convert(I) !== i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT));
    }
    function o(I) {
      let N = I === rr && (e.has("EXT_color_buffer_half_float") || e.has("EXT_color_buffer_float"));
      return !(I !== Nn && n.convert(I) !== i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE) && I !== On && !N);
    }
    function c(I) {
      if (I === "highp") {
        if (
          i.getShaderPrecisionFormat(i.VERTEX_SHADER, i.HIGH_FLOAT).precision > 0 &&
          i.getShaderPrecisionFormat(i.FRAGMENT_SHADER, i.HIGH_FLOAT).precision > 0
        )
          return "highp";
        I = "mediump";
      }
      return I === "mediump" &&
        i.getShaderPrecisionFormat(i.VERTEX_SHADER, i.MEDIUM_FLOAT).precision > 0 &&
        i.getShaderPrecisionFormat(i.FRAGMENT_SHADER, i.MEDIUM_FLOAT).precision > 0
        ? "mediump"
        : "lowp";
    }
    let l = t.precision !== void 0 ? t.precision : "highp",
      u = c(l);
    u !== l && (console.warn("THREE.WebGLRenderer:", l, "not supported, using", u, "instead."), (l = u));
    let d = t.logarithmicDepthBuffer === !0,
      f = t.reversedDepthBuffer === !0 && e.has("EXT_clip_control"),
      p = i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),
      g = i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),
      x = i.getParameter(i.MAX_TEXTURE_SIZE),
      m = i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),
      h = i.getParameter(i.MAX_VERTEX_ATTRIBS),
      v = i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),
      T = i.getParameter(i.MAX_VARYING_VECTORS),
      y = i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),
      P = g > 0,
      C = i.getParameter(i.MAX_SAMPLES);
    return {
      isWebGL2: !0,
      getMaxAnisotropy: r,
      getMaxPrecision: c,
      textureFormatReadable: a,
      textureTypeReadable: o,
      precision: l,
      logarithmicDepthBuffer: d,
      reversedDepthBuffer: f,
      maxTextures: p,
      maxVertexTextures: g,
      maxTextureSize: x,
      maxCubemapSize: m,
      maxAttributes: h,
      maxVertexUniforms: v,
      maxVaryings: T,
      maxFragmentUniforms: y,
      vertexTextures: P,
      maxSamples: C,
    };
  }
  function eg(i) {
    let e = this,
      t = null,
      n = 0,
      s = !1,
      r = !1,
      a = new Mn(),
      o = new Qe(),
      c = { value: null, needsUpdate: !1 };
    (this.uniform = c),
      (this.numPlanes = 0),
      (this.numIntersection = 0),
      (this.init = function (d, f) {
        let p = d.length !== 0 || f || n !== 0 || s;
        return (s = f), (n = d.length), p;
      }),
      (this.beginShadows = function () {
        (r = !0), u(null);
      }),
      (this.endShadows = function () {
        r = !1;
      }),
      (this.setGlobalState = function (d, f) {
        t = u(d, f, 0);
      }),
      (this.setState = function (d, f, p) {
        let g = d.clippingPlanes,
          x = d.clipIntersection,
          m = d.clipShadows,
          h = i.get(d);
        if (!s || g === null || g.length === 0 || (r && !m)) r ? u(null) : l();
        else {
          let v = r ? 0 : n,
            T = v * 4,
            y = h.clippingState || null;
          (c.value = y), (y = u(g, f, T, p));
          for (let P = 0; P !== T; ++P) y[P] = t[P];
          (h.clippingState = y), (this.numIntersection = x ? this.numPlanes : 0), (this.numPlanes += v);
        }
      });
    function l() {
      c.value !== t && ((c.value = t), (c.needsUpdate = n > 0)), (e.numPlanes = n), (e.numIntersection = 0);
    }
    function u(d, f, p, g) {
      let x = d !== null ? d.length : 0,
        m = null;
      if (x !== 0) {
        if (((m = c.value), g !== !0 || m === null)) {
          let h = p + x * 4,
            v = f.matrixWorldInverse;
          o.getNormalMatrix(v), (m === null || m.length < h) && (m = new Float32Array(h));
          for (let T = 0, y = p; T !== x; ++T, y += 4) a.copy(d[T]).applyMatrix4(v, o), a.normal.toArray(m, y), (m[y + 3] = a.constant);
        }
        (c.value = m), (c.needsUpdate = !0);
      }
      return (e.numPlanes = x), (e.numIntersection = 0), m;
    }
  }
  function tg(i) {
    let e = new WeakMap();
    function t(a, o) {
      return o === Yo ? (a.mapping = rs) : o === Zo && (a.mapping = as), a;
    }
    function n(a) {
      if (a && a.isTexture) {
        let o = a.mapping;
        if (o === Yo || o === Zo)
          if (e.has(a)) {
            let c = e.get(a).texture;
            return t(c, a.mapping);
          } else {
            let c = a.image;
            if (c && c.height > 0) {
              let l = new uo(c.height);
              return l.fromEquirectangularTexture(i, a), e.set(a, l), a.addEventListener("dispose", s), t(l.texture, a.mapping);
            } else return null;
          }
      }
      return a;
    }
    function s(a) {
      let o = a.target;
      o.removeEventListener("dispose", s);
      let c = e.get(o);
      c !== void 0 && (e.delete(o), c.dispose());
    }
    function r() {
      e = new WeakMap();
    }
    return { get: n, dispose: r };
  }
  var cr = 4,
    ld = [0.125, 0.215, 0.35, 0.446, 0.526, 0.582],
    us = 20,
    ah = new ta(),
    cd = new $e(),
    oh = null,
    lh = 0,
    ch = 0,
    hh = !1,
    hs = (1 + Math.sqrt(5)) / 2,
    lr = 1 / hs,
    hd = [
      new L(-hs, lr, 0),
      new L(hs, lr, 0),
      new L(-lr, 0, hs),
      new L(lr, 0, hs),
      new L(0, hs, -lr),
      new L(0, hs, lr),
      new L(-1, 1, -1),
      new L(1, 1, -1),
      new L(-1, 1, 1),
      new L(1, 1, 1),
    ],
    ng = new L(),
    Ul = class {
      constructor(e) {
        (this._renderer = e),
          (this._pingPongRenderTarget = null),
          (this._lodMax = 0),
          (this._cubeSize = 0),
          (this._lodPlanes = []),
          (this._sizeLods = []),
          (this._sigmas = []),
          (this._blurMaterial = null),
          (this._cubemapMaterial = null),
          (this._equirectMaterial = null),
          this._compileMaterial(this._blurMaterial);
      }
      fromScene(e, t = 0, n = 0.1, s = 100, r = {}) {
        let { size: a = 256, position: o = ng } = r;
        (oh = this._renderer.getRenderTarget()),
          (lh = this._renderer.getActiveCubeFace()),
          (ch = this._renderer.getActiveMipmapLevel()),
          (hh = this._renderer.xr.enabled),
          (this._renderer.xr.enabled = !1),
          this._setSize(a);
        let c = this._allocateTargets();
        return (
          (c.depthBuffer = !0),
          this._sceneToCubeUV(e, n, s, c, o),
          t > 0 && this._blur(c, 0, 0, t),
          this._applyPMREM(c),
          this._cleanup(c),
          c
        );
      }
      fromEquirectangular(e, t = null) {
        return this._fromTexture(e, t);
      }
      fromCubemap(e, t = null) {
        return this._fromTexture(e, t);
      }
      compileCubemapShader() {
        this._cubemapMaterial === null && ((this._cubemapMaterial = fd()), this._compileMaterial(this._cubemapMaterial));
      }
      compileEquirectangularShader() {
        this._equirectMaterial === null && ((this._equirectMaterial = dd()), this._compileMaterial(this._equirectMaterial));
      }
      dispose() {
        this._dispose(),
          this._cubemapMaterial !== null && this._cubemapMaterial.dispose(),
          this._equirectMaterial !== null && this._equirectMaterial.dispose();
      }
      _setSize(e) {
        (this._lodMax = Math.floor(Math.log2(e))), (this._cubeSize = Math.pow(2, this._lodMax));
      }
      _dispose() {
        this._blurMaterial !== null && this._blurMaterial.dispose(),
          this._pingPongRenderTarget !== null && this._pingPongRenderTarget.dispose();
        for (let e = 0; e < this._lodPlanes.length; e++) this._lodPlanes[e].dispose();
      }
      _cleanup(e) {
        this._renderer.setRenderTarget(oh, lh, ch), (this._renderer.xr.enabled = hh), (e.scissorTest = !1), Ll(e, 0, 0, e.width, e.height);
      }
      _fromTexture(e, t) {
        e.mapping === rs || e.mapping === as
          ? this._setSize(e.image.length === 0 ? 16 : e.image[0].width || e.image[0].image.width)
          : this._setSize(e.image.width / 4),
          (oh = this._renderer.getRenderTarget()),
          (lh = this._renderer.getActiveCubeFace()),
          (ch = this._renderer.getActiveMipmapLevel()),
          (hh = this._renderer.xr.enabled),
          (this._renderer.xr.enabled = !1);
        let n = t || this._allocateTargets();
        return this._textureToCubeUV(e, n), this._applyPMREM(n), this._cleanup(n), n;
      }
      _allocateTargets() {
        let e = 3 * Math.max(this._cubeSize, 112),
          t = 4 * this._cubeSize,
          n = { magFilter: Dn, minFilter: Dn, generateMipmaps: !1, type: rr, format: En, colorSpace: Ji, depthBuffer: !1 },
          s = ud(e, t, n);
        if (this._pingPongRenderTarget === null || this._pingPongRenderTarget.width !== e || this._pingPongRenderTarget.height !== t) {
          this._pingPongRenderTarget !== null && this._dispose(), (this._pingPongRenderTarget = ud(e, t, n));
          let { _lodMax: r } = this;
          ({ sizeLods: this._sizeLods, lodPlanes: this._lodPlanes, sigmas: this._sigmas } = ig(r)), (this._blurMaterial = sg(r, e, t));
        }
        return s;
      }
      _compileMaterial(e) {
        let t = new _t(this._lodPlanes[0], e);
        this._renderer.compile(t, ah);
      }
      _sceneToCubeUV(e, t, n, s, r) {
        let c = new Dt(90, 1, t, n),
          l = [1, -1, 1, 1, 1, 1],
          u = [1, 1, 1, -1, -1, -1],
          d = this._renderer,
          f = d.autoClear,
          p = d.toneMapping;
        d.getClearColor(cd),
          (d.toneMapping = fi),
          (d.autoClear = !1),
          d.state.buffers.depth.getReversed() && (d.setRenderTarget(s), d.clearDepth(), d.setRenderTarget(null));
        let x = new Pt({ name: "PMREM.Background", side: Zt, depthWrite: !1, depthTest: !1 }),
          m = new _t(new Yt(), x),
          h = !1,
          v = e.background;
        v ? v.isColor && (x.color.copy(v), (e.background = null), (h = !0)) : (x.color.copy(cd), (h = !0));
        for (let T = 0; T < 6; T++) {
          let y = T % 3;
          y === 0
            ? (c.up.set(0, l[T], 0), c.position.set(r.x, r.y, r.z), c.lookAt(r.x + u[T], r.y, r.z))
            : y === 1
              ? (c.up.set(0, 0, l[T]), c.position.set(r.x, r.y, r.z), c.lookAt(r.x, r.y + u[T], r.z))
              : (c.up.set(0, l[T], 0), c.position.set(r.x, r.y, r.z), c.lookAt(r.x, r.y, r.z + u[T]));
          let P = this._cubeSize;
          Ll(s, y * P, T > 2 ? P : 0, P, P), d.setRenderTarget(s), h && d.render(m, c), d.render(e, c);
        }
        m.geometry.dispose(), m.material.dispose(), (d.toneMapping = p), (d.autoClear = f), (e.background = v);
      }
      _textureToCubeUV(e, t) {
        let n = this._renderer,
          s = e.mapping === rs || e.mapping === as;
        s
          ? (this._cubemapMaterial === null && (this._cubemapMaterial = fd()),
            (this._cubemapMaterial.uniforms.flipEnvMap.value = e.isRenderTargetTexture === !1 ? -1 : 1))
          : this._equirectMaterial === null && (this._equirectMaterial = dd());
        let r = s ? this._cubemapMaterial : this._equirectMaterial,
          a = new _t(this._lodPlanes[0], r),
          o = r.uniforms;
        o.envMap.value = e;
        let c = this._cubeSize;
        Ll(t, 0, 0, 3 * c, 2 * c), n.setRenderTarget(t), n.render(a, ah);
      }
      _applyPMREM(e) {
        let t = this._renderer,
          n = t.autoClear;
        t.autoClear = !1;
        let s = this._lodPlanes.length;
        for (let r = 1; r < s; r++) {
          let a = Math.sqrt(this._sigmas[r] * this._sigmas[r] - this._sigmas[r - 1] * this._sigmas[r - 1]),
            o = hd[(s - r - 1) % hd.length];
          this._blur(e, r - 1, r, a, o);
        }
        t.autoClear = n;
      }
      _blur(e, t, n, s, r) {
        let a = this._pingPongRenderTarget;
        this._halfBlur(e, a, t, n, s, "latitudinal", r), this._halfBlur(a, e, n, n, s, "longitudinal", r);
      }
      _halfBlur(e, t, n, s, r, a, o) {
        let c = this._renderer,
          l = this._blurMaterial;
        a !== "latitudinal" && a !== "longitudinal" && console.error("blur direction must be either latitudinal or longitudinal!");
        let u = 3,
          d = new _t(this._lodPlanes[s], l),
          f = l.uniforms,
          p = this._sizeLods[n] - 1,
          g = isFinite(r) ? Math.PI / (2 * p) : (2 * Math.PI) / (2 * us - 1),
          x = r / g,
          m = isFinite(r) ? 1 + Math.floor(u * x) : us;
        m > us &&
          console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${us}`);
        let h = [],
          v = 0;
        for (let I = 0; I < us; ++I) {
          let N = I / x,
            E = Math.exp((-N * N) / 2);
          h.push(E), I === 0 ? (v += E) : I < m && (v += 2 * E);
        }
        for (let I = 0; I < h.length; I++) h[I] = h[I] / v;
        (f.envMap.value = e.texture),
          (f.samples.value = m),
          (f.weights.value = h),
          (f.latitudinal.value = a === "latitudinal"),
          o && (f.poleAxis.value = o);
        let { _lodMax: T } = this;
        (f.dTheta.value = g), (f.mipInt.value = T - n);
        let y = this._sizeLods[s],
          P = 3 * y * (s > T - cr ? s - T + cr : 0),
          C = 4 * (this._cubeSize - y);
        Ll(t, P, C, 3 * y, 2 * y), c.setRenderTarget(t), c.render(d, ah);
      }
    };
  function ig(i) {
    let e = [],
      t = [],
      n = [],
      s = i,
      r = i - cr + 1 + ld.length;
    for (let a = 0; a < r; a++) {
      let o = Math.pow(2, s);
      t.push(o);
      let c = 1 / o;
      a > i - cr ? (c = ld[a - i + cr - 1]) : a === 0 && (c = 0), n.push(c);
      let l = 1 / (o - 2),
        u = -l,
        d = 1 + l,
        f = [u, u, d, u, d, d, u, u, d, d, u, d],
        p = 6,
        g = 6,
        x = 3,
        m = 2,
        h = 1,
        v = new Float32Array(x * g * p),
        T = new Float32Array(m * g * p),
        y = new Float32Array(h * g * p);
      for (let C = 0; C < p; C++) {
        let I = ((C % 3) * 2) / 3 - 1,
          N = C > 2 ? 0 : -1,
          E = [I, N, 0, I + 2 / 3, N, 0, I + 2 / 3, N + 1, 0, I, N, 0, I + 2 / 3, N + 1, 0, I, N + 1, 0];
        v.set(E, x * g * C), T.set(f, m * g * C);
        let S = [C, C, C, C, C, C];
        y.set(S, h * g * C);
      }
      let P = new Wt();
      P.setAttribute("position", new qt(v, x)),
        P.setAttribute("uv", new qt(T, m)),
        P.setAttribute("faceIndex", new qt(y, h)),
        e.push(P),
        s > cr && s--;
    }
    return { lodPlanes: e, sizeLods: t, sigmas: n };
  }
  function ud(i, e, t) {
    let n = new Xn(i, e, t);
    return (n.texture.mapping = ia), (n.texture.name = "PMREM.cubeUv"), (n.scissorTest = !0), n;
  }
  function Ll(i, e, t, n, s) {
    i.viewport.set(e, t, n, s), i.scissor.set(e, t, n, s);
  }
  function sg(i, e, t) {
    let n = new Float32Array(us),
      s = new L(0, 1, 0);
    return new pn({
      name: "SphericalGaussianBlur",
      defines: { n: us, CUBEUV_TEXEL_WIDTH: 1 / e, CUBEUV_TEXEL_HEIGHT: 1 / t, CUBEUV_MAX_MIP: `${i}.0` },
      uniforms: {
        envMap: { value: null },
        samples: { value: 1 },
        weights: { value: n },
        latitudinal: { value: !1 },
        dTheta: { value: 0 },
        mipInt: { value: 0 },
        poleAxis: { value: s },
      },
      vertexShader: vh(),
      fragmentShader: `

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,
      blending: ui,
      depthTest: !1,
      depthWrite: !1,
    });
  }
  function dd() {
    return new pn({
      name: "EquirectangularToCubeUV",
      uniforms: { envMap: { value: null } },
      vertexShader: vh(),
      fragmentShader: `

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,
      blending: ui,
      depthTest: !1,
      depthWrite: !1,
    });
  }
  function fd() {
    return new pn({
      name: "CubemapToCubeUV",
      uniforms: { envMap: { value: null }, flipEnvMap: { value: -1 } },
      vertexShader: vh(),
      fragmentShader: `

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,
      blending: ui,
      depthTest: !1,
      depthWrite: !1,
    });
  }
  function vh() {
    return `

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`;
  }
  function rg(i) {
    let e = new WeakMap(),
      t = null;
    function n(o) {
      if (o && o.isTexture) {
        let c = o.mapping,
          l = c === Yo || c === Zo,
          u = c === rs || c === as;
        if (l || u) {
          let d = e.get(o),
            f = d !== void 0 ? d.texture.pmremVersion : 0;
          if (o.isRenderTargetTexture && o.pmremVersion !== f)
            return (
              t === null && (t = new Ul(i)),
              (d = l ? t.fromEquirectangular(o, d) : t.fromCubemap(o, d)),
              (d.texture.pmremVersion = o.pmremVersion),
              e.set(o, d),
              d.texture
            );
          if (d !== void 0) return d.texture;
          {
            let p = o.image;
            return (l && p && p.height > 0) || (u && p && s(p))
              ? (t === null && (t = new Ul(i)),
                (d = l ? t.fromEquirectangular(o) : t.fromCubemap(o)),
                (d.texture.pmremVersion = o.pmremVersion),
                e.set(o, d),
                o.addEventListener("dispose", r),
                d.texture)
              : null;
          }
        }
      }
      return o;
    }
    function s(o) {
      let c = 0,
        l = 6;
      for (let u = 0; u < l; u++) o[u] !== void 0 && c++;
      return c === l;
    }
    function r(o) {
      let c = o.target;
      c.removeEventListener("dispose", r);
      let l = e.get(c);
      l !== void 0 && (e.delete(c), l.dispose());
    }
    function a() {
      (e = new WeakMap()), t !== null && (t.dispose(), (t = null));
    }
    return { get: n, dispose: a };
  }
  function ag(i) {
    let e = {};
    function t(n) {
      if (e[n] !== void 0) return e[n];
      let s;
      switch (n) {
        case "WEBGL_depth_texture":
          s =
            i.getExtension("WEBGL_depth_texture") ||
            i.getExtension("MOZ_WEBGL_depth_texture") ||
            i.getExtension("WEBKIT_WEBGL_depth_texture");
          break;
        case "EXT_texture_filter_anisotropic":
          s =
            i.getExtension("EXT_texture_filter_anisotropic") ||
            i.getExtension("MOZ_EXT_texture_filter_anisotropic") ||
            i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
          break;
        case "WEBGL_compressed_texture_s3tc":
          s =
            i.getExtension("WEBGL_compressed_texture_s3tc") ||
            i.getExtension("MOZ_WEBGL_compressed_texture_s3tc") ||
            i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");
          break;
        case "WEBGL_compressed_texture_pvrtc":
          s = i.getExtension("WEBGL_compressed_texture_pvrtc") || i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");
          break;
        default:
          s = i.getExtension(n);
      }
      return (e[n] = s), s;
    }
    return {
      has: function (n) {
        return t(n) !== null;
      },
      init: function () {
        t("EXT_color_buffer_float"),
          t("WEBGL_clip_cull_distance"),
          t("OES_texture_float_linear"),
          t("EXT_color_buffer_half_float"),
          t("WEBGL_multisampled_render_to_texture"),
          t("WEBGL_render_shared_exponent");
      },
      get: function (n) {
        let s = t(n);
        return s === null && Gs("THREE.WebGLRenderer: " + n + " extension not supported."), s;
      },
    };
  }
  function og(i, e, t, n) {
    let s = {},
      r = new WeakMap();
    function a(d) {
      let f = d.target;
      f.index !== null && e.remove(f.index);
      for (let g in f.attributes) e.remove(f.attributes[g]);
      f.removeEventListener("dispose", a), delete s[f.id];
      let p = r.get(f);
      p && (e.remove(p), r.delete(f)),
        n.releaseStatesOfGeometry(f),
        f.isInstancedBufferGeometry === !0 && delete f._maxInstanceCount,
        t.memory.geometries--;
    }
    function o(d, f) {
      return s[f.id] === !0 || (f.addEventListener("dispose", a), (s[f.id] = !0), t.memory.geometries++), f;
    }
    function c(d) {
      let f = d.attributes;
      for (let p in f) e.update(f[p], i.ARRAY_BUFFER);
    }
    function l(d) {
      let f = [],
        p = d.index,
        g = d.attributes.position,
        x = 0;
      if (p !== null) {
        let v = p.array;
        x = p.version;
        for (let T = 0, y = v.length; T < y; T += 3) {
          let P = v[T + 0],
            C = v[T + 1],
            I = v[T + 2];
          f.push(P, C, C, I, I, P);
        }
      } else if (g !== void 0) {
        let v = g.array;
        x = g.version;
        for (let T = 0, y = v.length / 3 - 1; T < y; T += 3) {
          let P = T + 0,
            C = T + 1,
            I = T + 2;
          f.push(P, C, C, I, I, P);
        }
      } else return;
      let m = new (eh(f) ? Br : Or)(f, 1);
      m.version = x;
      let h = r.get(d);
      h && e.remove(h), r.set(d, m);
    }
    function u(d) {
      let f = r.get(d);
      if (f) {
        let p = d.index;
        p !== null && f.version < p.version && l(d);
      } else l(d);
      return r.get(d);
    }
    return { get: o, update: c, getWireframeAttribute: u };
  }
  function lg(i, e, t) {
    let n;
    function s(f) {
      n = f;
    }
    let r, a;
    function o(f) {
      (r = f.type), (a = f.bytesPerElement);
    }
    function c(f, p) {
      i.drawElements(n, p, r, f * a), t.update(p, n, 1);
    }
    function l(f, p, g) {
      g !== 0 && (i.drawElementsInstanced(n, p, r, f * a, g), t.update(p, n, g));
    }
    function u(f, p, g) {
      if (g === 0) return;
      e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n, p, 0, r, f, 0, g);
      let m = 0;
      for (let h = 0; h < g; h++) m += p[h];
      t.update(m, n, 1);
    }
    function d(f, p, g, x) {
      if (g === 0) return;
      let m = e.get("WEBGL_multi_draw");
      if (m === null) for (let h = 0; h < f.length; h++) l(f[h] / a, p[h], x[h]);
      else {
        m.multiDrawElementsInstancedWEBGL(n, p, 0, r, f, 0, x, 0, g);
        let h = 0;
        for (let v = 0; v < g; v++) h += p[v] * x[v];
        t.update(h, n, 1);
      }
    }
    (this.setMode = s),
      (this.setIndex = o),
      (this.render = c),
      (this.renderInstances = l),
      (this.renderMultiDraw = u),
      (this.renderMultiDrawInstances = d);
  }
  function cg(i) {
    let e = { geometries: 0, textures: 0 },
      t = { frame: 0, calls: 0, triangles: 0, points: 0, lines: 0 };
    function n(r, a, o) {
      switch ((t.calls++, a)) {
        case i.TRIANGLES:
          t.triangles += o * (r / 3);
          break;
        case i.LINES:
          t.lines += o * (r / 2);
          break;
        case i.LINE_STRIP:
          t.lines += o * (r - 1);
          break;
        case i.LINE_LOOP:
          t.lines += o * r;
          break;
        case i.POINTS:
          t.points += o * r;
          break;
        default:
          console.error("THREE.WebGLInfo: Unknown draw mode:", a);
          break;
      }
    }
    function s() {
      (t.calls = 0), (t.triangles = 0), (t.points = 0), (t.lines = 0);
    }
    return { memory: e, render: t, programs: null, autoReset: !0, reset: s, update: n };
  }
  function hg(i, e, t) {
    let n = new WeakMap(),
      s = new ft();
    function r(a, o, c) {
      let l = a.morphTargetInfluences,
        u = o.morphAttributes.position || o.morphAttributes.normal || o.morphAttributes.color,
        d = u !== void 0 ? u.length : 0,
        f = n.get(o);
      if (f === void 0 || f.count !== d) {
        let E = function () {
          I.dispose(), n.delete(o), o.removeEventListener("dispose", E);
        };
        f !== void 0 && f.texture.dispose();
        let p = o.morphAttributes.position !== void 0,
          g = o.morphAttributes.normal !== void 0,
          x = o.morphAttributes.color !== void 0,
          m = o.morphAttributes.position || [],
          h = o.morphAttributes.normal || [],
          v = o.morphAttributes.color || [],
          T = 0;
        p === !0 && (T = 1), g === !0 && (T = 2), x === !0 && (T = 3);
        let y = o.attributes.position.count * T,
          P = 1;
        y > e.maxTextureSize && ((P = Math.ceil(y / e.maxTextureSize)), (y = e.maxTextureSize));
        let C = new Float32Array(y * P * 4 * d),
          I = new Nr(C, y, P, d);
        (I.type = On), (I.needsUpdate = !0);
        let N = T * 4;
        for (let S = 0; S < d; S++) {
          let O = m[S],
            z = h[S],
            D = v[S],
            $ = y * P * 4 * S;
          for (let oe = 0; oe < O.count; oe++) {
            let ne = oe * N;
            p === !0 &&
              (s.fromBufferAttribute(O, oe), (C[$ + ne + 0] = s.x), (C[$ + ne + 1] = s.y), (C[$ + ne + 2] = s.z), (C[$ + ne + 3] = 0)),
              g === !0 &&
                (s.fromBufferAttribute(z, oe), (C[$ + ne + 4] = s.x), (C[$ + ne + 5] = s.y), (C[$ + ne + 6] = s.z), (C[$ + ne + 7] = 0)),
              x === !0 &&
                (s.fromBufferAttribute(D, oe),
                (C[$ + ne + 8] = s.x),
                (C[$ + ne + 9] = s.y),
                (C[$ + ne + 10] = s.z),
                (C[$ + ne + 11] = D.itemSize === 4 ? s.w : 1));
          }
        }
        (f = { count: d, texture: I, size: new Pe(y, P) }), n.set(o, f), o.addEventListener("dispose", E);
      }
      if (a.isInstancedMesh === !0 && a.morphTexture !== null) c.getUniforms().setValue(i, "morphTexture", a.morphTexture, t);
      else {
        let p = 0;
        for (let x = 0; x < l.length; x++) p += l[x];
        let g = o.morphTargetsRelative ? 1 : 1 - p;
        c.getUniforms().setValue(i, "morphTargetBaseInfluence", g), c.getUniforms().setValue(i, "morphTargetInfluences", l);
      }
      c.getUniforms().setValue(i, "morphTargetsTexture", f.texture, t), c.getUniforms().setValue(i, "morphTargetsTextureSize", f.size);
    }
    return { update: r };
  }
  function ug(i, e, t, n) {
    let s = new WeakMap();
    function r(c) {
      let l = n.render.frame,
        u = c.geometry,
        d = e.get(c, u);
      if (
        (s.get(d) !== l && (e.update(d), s.set(d, l)),
        c.isInstancedMesh &&
          (c.hasEventListener("dispose", o) === !1 && c.addEventListener("dispose", o),
          s.get(c) !== l &&
            (t.update(c.instanceMatrix, i.ARRAY_BUFFER),
            c.instanceColor !== null && t.update(c.instanceColor, i.ARRAY_BUFFER),
            s.set(c, l))),
        c.isSkinnedMesh)
      ) {
        let f = c.skeleton;
        s.get(f) !== l && (f.update(), s.set(f, l));
      }
      return d;
    }
    function a() {
      s = new WeakMap();
    }
    function o(c) {
      let l = c.target;
      l.removeEventListener("dispose", o), t.remove(l.instanceMatrix), l.instanceColor !== null && t.remove(l.instanceColor);
    }
    return { update: r, dispose: a };
  }
  var Fd = new Qt(),
    pd = new qr(1, 1),
    Ld = new Nr(),
    Dd = new co(),
    Ud = new kr(),
    md = [],
    gd = [],
    _d = new Float32Array(16),
    xd = new Float32Array(9),
    yd = new Float32Array(4);
  function ur(i, e, t) {
    let n = i[0];
    if (n <= 0 || n > 0) return i;
    let s = e * t,
      r = md[s];
    if ((r === void 0 && ((r = new Float32Array(s)), (md[s] = r)), e !== 0)) {
      n.toArray(r, 0);
      for (let a = 1, o = 0; a !== e; ++a) (o += t), i[a].toArray(r, o);
    }
    return r;
  }
  function Bt(i, e) {
    if (i.length !== e.length) return !1;
    for (let t = 0, n = i.length; t < n; t++) if (i[t] !== e[t]) return !1;
    return !0;
  }
  function zt(i, e) {
    for (let t = 0, n = e.length; t < n; t++) i[t] = e[t];
  }
  function Ol(i, e) {
    let t = gd[e];
    t === void 0 && ((t = new Int32Array(e)), (gd[e] = t));
    for (let n = 0; n !== e; ++n) t[n] = i.allocateTextureUnit();
    return t;
  }
  function dg(i, e) {
    let t = this.cache;
    t[0] !== e && (i.uniform1f(this.addr, e), (t[0] = e));
  }
  function fg(i, e) {
    let t = this.cache;
    if (e.x !== void 0) (t[0] !== e.x || t[1] !== e.y) && (i.uniform2f(this.addr, e.x, e.y), (t[0] = e.x), (t[1] = e.y));
    else {
      if (Bt(t, e)) return;
      i.uniform2fv(this.addr, e), zt(t, e);
    }
  }
  function pg(i, e) {
    let t = this.cache;
    if (e.x !== void 0)
      (t[0] !== e.x || t[1] !== e.y || t[2] !== e.z) && (i.uniform3f(this.addr, e.x, e.y, e.z), (t[0] = e.x), (t[1] = e.y), (t[2] = e.z));
    else if (e.r !== void 0)
      (t[0] !== e.r || t[1] !== e.g || t[2] !== e.b) && (i.uniform3f(this.addr, e.r, e.g, e.b), (t[0] = e.r), (t[1] = e.g), (t[2] = e.b));
    else {
      if (Bt(t, e)) return;
      i.uniform3fv(this.addr, e), zt(t, e);
    }
  }
  function mg(i, e) {
    let t = this.cache;
    if (e.x !== void 0)
      (t[0] !== e.x || t[1] !== e.y || t[2] !== e.z || t[3] !== e.w) &&
        (i.uniform4f(this.addr, e.x, e.y, e.z, e.w), (t[0] = e.x), (t[1] = e.y), (t[2] = e.z), (t[3] = e.w));
    else {
      if (Bt(t, e)) return;
      i.uniform4fv(this.addr, e), zt(t, e);
    }
  }
  function gg(i, e) {
    let t = this.cache,
      n = e.elements;
    if (n === void 0) {
      if (Bt(t, e)) return;
      i.uniformMatrix2fv(this.addr, !1, e), zt(t, e);
    } else {
      if (Bt(t, n)) return;
      yd.set(n), i.uniformMatrix2fv(this.addr, !1, yd), zt(t, n);
    }
  }
  function _g(i, e) {
    let t = this.cache,
      n = e.elements;
    if (n === void 0) {
      if (Bt(t, e)) return;
      i.uniformMatrix3fv(this.addr, !1, e), zt(t, e);
    } else {
      if (Bt(t, n)) return;
      xd.set(n), i.uniformMatrix3fv(this.addr, !1, xd), zt(t, n);
    }
  }
  function xg(i, e) {
    let t = this.cache,
      n = e.elements;
    if (n === void 0) {
      if (Bt(t, e)) return;
      i.uniformMatrix4fv(this.addr, !1, e), zt(t, e);
    } else {
      if (Bt(t, n)) return;
      _d.set(n), i.uniformMatrix4fv(this.addr, !1, _d), zt(t, n);
    }
  }
  function yg(i, e) {
    let t = this.cache;
    t[0] !== e && (i.uniform1i(this.addr, e), (t[0] = e));
  }
  function vg(i, e) {
    let t = this.cache;
    if (e.x !== void 0) (t[0] !== e.x || t[1] !== e.y) && (i.uniform2i(this.addr, e.x, e.y), (t[0] = e.x), (t[1] = e.y));
    else {
      if (Bt(t, e)) return;
      i.uniform2iv(this.addr, e), zt(t, e);
    }
  }
  function Mg(i, e) {
    let t = this.cache;
    if (e.x !== void 0)
      (t[0] !== e.x || t[1] !== e.y || t[2] !== e.z) && (i.uniform3i(this.addr, e.x, e.y, e.z), (t[0] = e.x), (t[1] = e.y), (t[2] = e.z));
    else {
      if (Bt(t, e)) return;
      i.uniform3iv(this.addr, e), zt(t, e);
    }
  }
  function Sg(i, e) {
    let t = this.cache;
    if (e.x !== void 0)
      (t[0] !== e.x || t[1] !== e.y || t[2] !== e.z || t[3] !== e.w) &&
        (i.uniform4i(this.addr, e.x, e.y, e.z, e.w), (t[0] = e.x), (t[1] = e.y), (t[2] = e.z), (t[3] = e.w));
    else {
      if (Bt(t, e)) return;
      i.uniform4iv(this.addr, e), zt(t, e);
    }
  }
  function bg(i, e) {
    let t = this.cache;
    t[0] !== e && (i.uniform1ui(this.addr, e), (t[0] = e));
  }
  function Tg(i, e) {
    let t = this.cache;
    if (e.x !== void 0) (t[0] !== e.x || t[1] !== e.y) && (i.uniform2ui(this.addr, e.x, e.y), (t[0] = e.x), (t[1] = e.y));
    else {
      if (Bt(t, e)) return;
      i.uniform2uiv(this.addr, e), zt(t, e);
    }
  }
  function Eg(i, e) {
    let t = this.cache;
    if (e.x !== void 0)
      (t[0] !== e.x || t[1] !== e.y || t[2] !== e.z) && (i.uniform3ui(this.addr, e.x, e.y, e.z), (t[0] = e.x), (t[1] = e.y), (t[2] = e.z));
    else {
      if (Bt(t, e)) return;
      i.uniform3uiv(this.addr, e), zt(t, e);
    }
  }
  function wg(i, e) {
    let t = this.cache;
    if (e.x !== void 0)
      (t[0] !== e.x || t[1] !== e.y || t[2] !== e.z || t[3] !== e.w) &&
        (i.uniform4ui(this.addr, e.x, e.y, e.z, e.w), (t[0] = e.x), (t[1] = e.y), (t[2] = e.z), (t[3] = e.w));
    else {
      if (Bt(t, e)) return;
      i.uniform4uiv(this.addr, e), zt(t, e);
    }
  }
  function Ag(i, e, t) {
    let n = this.cache,
      s = t.allocateTextureUnit();
    n[0] !== s && (i.uniform1i(this.addr, s), (n[0] = s));
    let r;
    this.type === i.SAMPLER_2D_SHADOW ? ((pd.compareFunction = $c), (r = pd)) : (r = Fd), t.setTexture2D(e || r, s);
  }
  function Rg(i, e, t) {
    let n = this.cache,
      s = t.allocateTextureUnit();
    n[0] !== s && (i.uniform1i(this.addr, s), (n[0] = s)), t.setTexture3D(e || Dd, s);
  }
  function Cg(i, e, t) {
    let n = this.cache,
      s = t.allocateTextureUnit();
    n[0] !== s && (i.uniform1i(this.addr, s), (n[0] = s)), t.setTextureCube(e || Ud, s);
  }
  function Pg(i, e, t) {
    let n = this.cache,
      s = t.allocateTextureUnit();
    n[0] !== s && (i.uniform1i(this.addr, s), (n[0] = s)), t.setTexture2DArray(e || Ld, s);
  }
  function Ig(i) {
    switch (i) {
      case 5126:
        return dg;
      case 35664:
        return fg;
      case 35665:
        return pg;
      case 35666:
        return mg;
      case 35674:
        return gg;
      case 35675:
        return _g;
      case 35676:
        return xg;
      case 5124:
      case 35670:
        return yg;
      case 35667:
      case 35671:
        return vg;
      case 35668:
      case 35672:
        return Mg;
      case 35669:
      case 35673:
        return Sg;
      case 5125:
        return bg;
      case 36294:
        return Tg;
      case 36295:
        return Eg;
      case 36296:
        return wg;
      case 35678:
      case 36198:
      case 36298:
      case 36306:
      case 35682:
        return Ag;
      case 35679:
      case 36299:
      case 36307:
        return Rg;
      case 35680:
      case 36300:
      case 36308:
      case 36293:
        return Cg;
      case 36289:
      case 36303:
      case 36311:
      case 36292:
        return Pg;
    }
  }
  function Fg(i, e) {
    i.uniform1fv(this.addr, e);
  }
  function Lg(i, e) {
    let t = ur(e, this.size, 2);
    i.uniform2fv(this.addr, t);
  }
  function Dg(i, e) {
    let t = ur(e, this.size, 3);
    i.uniform3fv(this.addr, t);
  }
  function Ug(i, e) {
    let t = ur(e, this.size, 4);
    i.uniform4fv(this.addr, t);
  }
  function Ng(i, e) {
    let t = ur(e, this.size, 4);
    i.uniformMatrix2fv(this.addr, !1, t);
  }
  function Og(i, e) {
    let t = ur(e, this.size, 9);
    i.uniformMatrix3fv(this.addr, !1, t);
  }
  function Bg(i, e) {
    let t = ur(e, this.size, 16);
    i.uniformMatrix4fv(this.addr, !1, t);
  }
  function zg(i, e) {
    i.uniform1iv(this.addr, e);
  }
  function kg(i, e) {
    i.uniform2iv(this.addr, e);
  }
  function Vg(i, e) {
    i.uniform3iv(this.addr, e);
  }
  function Hg(i, e) {
    i.uniform4iv(this.addr, e);
  }
  function Gg(i, e) {
    i.uniform1uiv(this.addr, e);
  }
  function Wg(i, e) {
    i.uniform2uiv(this.addr, e);
  }
  function Xg(i, e) {
    i.uniform3uiv(this.addr, e);
  }
  function qg(i, e) {
    i.uniform4uiv(this.addr, e);
  }
  function Yg(i, e, t) {
    let n = this.cache,
      s = e.length,
      r = Ol(t, s);
    Bt(n, r) || (i.uniform1iv(this.addr, r), zt(n, r));
    for (let a = 0; a !== s; ++a) t.setTexture2D(e[a] || Fd, r[a]);
  }
  function Zg(i, e, t) {
    let n = this.cache,
      s = e.length,
      r = Ol(t, s);
    Bt(n, r) || (i.uniform1iv(this.addr, r), zt(n, r));
    for (let a = 0; a !== s; ++a) t.setTexture3D(e[a] || Dd, r[a]);
  }
  function Jg(i, e, t) {
    let n = this.cache,
      s = e.length,
      r = Ol(t, s);
    Bt(n, r) || (i.uniform1iv(this.addr, r), zt(n, r));
    for (let a = 0; a !== s; ++a) t.setTextureCube(e[a] || Ud, r[a]);
  }
  function Kg(i, e, t) {
    let n = this.cache,
      s = e.length,
      r = Ol(t, s);
    Bt(n, r) || (i.uniform1iv(this.addr, r), zt(n, r));
    for (let a = 0; a !== s; ++a) t.setTexture2DArray(e[a] || Ld, r[a]);
  }
  function $g(i) {
    switch (i) {
      case 5126:
        return Fg;
      case 35664:
        return Lg;
      case 35665:
        return Dg;
      case 35666:
        return Ug;
      case 35674:
        return Ng;
      case 35675:
        return Og;
      case 35676:
        return Bg;
      case 5124:
      case 35670:
        return zg;
      case 35667:
      case 35671:
        return kg;
      case 35668:
      case 35672:
        return Vg;
      case 35669:
      case 35673:
        return Hg;
      case 5125:
        return Gg;
      case 36294:
        return Wg;
      case 36295:
        return Xg;
      case 36296:
        return qg;
      case 35678:
      case 36198:
      case 36298:
      case 36306:
      case 35682:
        return Yg;
      case 35679:
      case 36299:
      case 36307:
        return Zg;
      case 35680:
      case 36300:
      case 36308:
      case 36293:
        return Jg;
      case 36289:
      case 36303:
      case 36311:
      case 36292:
        return Kg;
    }
  }
  var dh = class {
      constructor(e, t, n) {
        (this.id = e), (this.addr = n), (this.cache = []), (this.type = t.type), (this.setValue = Ig(t.type));
      }
    },
    fh = class {
      constructor(e, t, n) {
        (this.id = e), (this.addr = n), (this.cache = []), (this.type = t.type), (this.size = t.size), (this.setValue = $g(t.type));
      }
    },
    ph = class {
      constructor(e) {
        (this.id = e), (this.seq = []), (this.map = {});
      }
      setValue(e, t, n) {
        let s = this.seq;
        for (let r = 0, a = s.length; r !== a; ++r) {
          let o = s[r];
          o.setValue(e, t[o.id], n);
        }
      }
    },
    uh = /(\w+)(\])?(\[|\.)?/g;
  function vd(i, e) {
    i.seq.push(e), (i.map[e.id] = e);
  }
  function jg(i, e, t) {
    let n = i.name,
      s = n.length;
    for (uh.lastIndex = 0; ; ) {
      let r = uh.exec(n),
        a = uh.lastIndex,
        o = r[1],
        c = r[2] === "]",
        l = r[3];
      if ((c && (o = o | 0), l === void 0 || (l === "[" && a + 2 === s))) {
        vd(t, l === void 0 ? new dh(o, i, e) : new fh(o, i, e));
        break;
      } else {
        let d = t.map[o];
        d === void 0 && ((d = new ph(o)), vd(t, d)), (t = d);
      }
    }
  }
  var hr = class {
    constructor(e, t) {
      (this.seq = []), (this.map = {});
      let n = e.getProgramParameter(t, e.ACTIVE_UNIFORMS);
      for (let s = 0; s < n; ++s) {
        let r = e.getActiveUniform(t, s),
          a = e.getUniformLocation(t, r.name);
        jg(r, a, this);
      }
    }
    setValue(e, t, n, s) {
      let r = this.map[t];
      r !== void 0 && r.setValue(e, n, s);
    }
    setOptional(e, t, n) {
      let s = t[n];
      s !== void 0 && this.setValue(e, n, s);
    }
    static upload(e, t, n, s) {
      for (let r = 0, a = t.length; r !== a; ++r) {
        let o = t[r],
          c = n[o.id];
        c.needsUpdate !== !1 && o.setValue(e, c.value, s);
      }
    }
    static seqWithValue(e, t) {
      let n = [];
      for (let s = 0, r = e.length; s !== r; ++s) {
        let a = e[s];
        a.id in t && n.push(a);
      }
      return n;
    }
  };
  function Md(i, e, t) {
    let n = i.createShader(e);
    return i.shaderSource(n, t), i.compileShader(n), n;
  }
  var Qg = 37297,
    e1 = 0;
  function t1(i, e) {
    let t = i.split(`
`),
      n = [],
      s = Math.max(e - 6, 0),
      r = Math.min(e + 6, t.length);
    for (let a = s; a < r; a++) {
      let o = a + 1;
      n.push(`${o === e ? ">" : " "} ${o}: ${t[a]}`);
    }
    return n.join(`
`);
  }
  var Sd = new Qe();
  function n1(i) {
    lt._getMatrix(Sd, lt.workingColorSpace, i);
    let e = `mat3( ${Sd.elements.map((t) => t.toFixed(4))} )`;
    switch (lt.getTransfer(i)) {
      case Dr:
        return [e, "LinearTransferOETF"];
      case pt:
        return [e, "sRGBTransferOETF"];
      default:
        return console.warn("THREE.WebGLProgram: Unsupported color space: ", i), [e, "LinearTransferOETF"];
    }
  }
  function bd(i, e, t) {
    let n = i.getShaderParameter(e, i.COMPILE_STATUS),
      r = (i.getShaderInfoLog(e) || "").trim();
    if (n && r === "") return "";
    let a = /ERROR: 0:(\d+)/.exec(r);
    if (a) {
      let o = parseInt(a[1]);
      return (
        t.toUpperCase() +
        `

` +
        r +
        `

` +
        t1(i.getShaderSource(e), o)
      );
    } else return r;
  }
  function i1(i, e) {
    let t = n1(e);
    return [`vec4 ${i}( vec4 value ) {`, `	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`, "}"].join(`
`);
  }
  function s1(i, e) {
    let t;
    switch (e) {
      case Bu:
        t = "Linear";
        break;
      case zu:
        t = "Reinhard";
        break;
      case ku:
        t = "Cineon";
        break;
      case Vu:
        t = "ACESFilmic";
        break;
      case Gu:
        t = "AgX";
        break;
      case Wu:
        t = "Neutral";
        break;
      case Hu:
        t = "Custom";
        break;
      default:
        console.warn("THREE.WebGLProgram: Unsupported toneMapping:", e), (t = "Linear");
    }
    return "vec3 " + i + "( vec3 color ) { return " + t + "ToneMapping( color ); }";
  }
  var Dl = new L();
  function r1() {
    lt.getLuminanceCoefficients(Dl);
    let i = Dl.x.toFixed(4),
      e = Dl.y.toFixed(4),
      t = Dl.z.toFixed(4);
    return ["float luminance( const in vec3 rgb ) {", `	const vec3 weights = vec3( ${i}, ${e}, ${t} );`, "	return dot( weights, rgb );", "}"]
      .join(`
`);
  }
  function a1(i) {
    return [
      i.extensionClipCullDistance ? "#extension GL_ANGLE_clip_cull_distance : require" : "",
      i.extensionMultiDraw ? "#extension GL_ANGLE_multi_draw : require" : "",
    ].filter(ca).join(`
`);
  }
  function o1(i) {
    let e = [];
    for (let t in i) {
      let n = i[t];
      n !== !1 && e.push("#define " + t + " " + n);
    }
    return e.join(`
`);
  }
  function l1(i, e) {
    let t = {},
      n = i.getProgramParameter(e, i.ACTIVE_ATTRIBUTES);
    for (let s = 0; s < n; s++) {
      let r = i.getActiveAttrib(e, s),
        a = r.name,
        o = 1;
      r.type === i.FLOAT_MAT2 && (o = 2),
        r.type === i.FLOAT_MAT3 && (o = 3),
        r.type === i.FLOAT_MAT4 && (o = 4),
        (t[a] = { type: r.type, location: i.getAttribLocation(e, a), locationSize: o });
    }
    return t;
  }
  function ca(i) {
    return i !== "";
  }
  function Td(i, e) {
    let t = e.numSpotLightShadows + e.numSpotLightMaps - e.numSpotLightShadowsWithMaps;
    return i
      .replace(/NUM_DIR_LIGHTS/g, e.numDirLights)
      .replace(/NUM_SPOT_LIGHTS/g, e.numSpotLights)
      .replace(/NUM_SPOT_LIGHT_MAPS/g, e.numSpotLightMaps)
      .replace(/NUM_SPOT_LIGHT_COORDS/g, t)
      .replace(/NUM_RECT_AREA_LIGHTS/g, e.numRectAreaLights)
      .replace(/NUM_POINT_LIGHTS/g, e.numPointLights)
      .replace(/NUM_HEMI_LIGHTS/g, e.numHemiLights)
      .replace(/NUM_DIR_LIGHT_SHADOWS/g, e.numDirLightShadows)
      .replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g, e.numSpotLightShadowsWithMaps)
      .replace(/NUM_SPOT_LIGHT_SHADOWS/g, e.numSpotLightShadows)
      .replace(/NUM_POINT_LIGHT_SHADOWS/g, e.numPointLightShadows);
  }
  function Ed(i, e) {
    return i
      .replace(/NUM_CLIPPING_PLANES/g, e.numClippingPlanes)
      .replace(/UNION_CLIPPING_PLANES/g, e.numClippingPlanes - e.numClipIntersection);
  }
  var c1 = /^[ \t]*#include +<([\w\d./]+)>/gm;
  function mh(i) {
    return i.replace(c1, u1);
  }
  var h1 = new Map();
  function u1(i, e) {
    let t = it[e];
    if (t === void 0) {
      let n = h1.get(e);
      if (n !== void 0) (t = it[n]), console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.', e, n);
      else throw new Error("Can not resolve #include <" + e + ">");
    }
    return mh(t);
  }
  var d1 =
    /#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;
  function wd(i) {
    return i.replace(d1, f1);
  }
  function f1(i, e, t, n) {
    let s = "";
    for (let r = parseInt(e); r < parseInt(t); r++) s += n.replace(/\[\s*i\s*\]/g, "[ " + r + " ]").replace(/UNROLLED_LOOP_INDEX/g, r);
    return s;
  }
  function Ad(i) {
    let e = `precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;
    return (
      i.precision === "highp"
        ? (e += `
#define HIGH_PRECISION`)
        : i.precision === "mediump"
          ? (e += `
#define MEDIUM_PRECISION`)
          : i.precision === "lowp" &&
            (e += `
#define LOW_PRECISION`),
      e
    );
  }
  function p1(i) {
    let e = "SHADOWMAP_TYPE_BASIC";
    return (
      i.shadowMapType === kc
        ? (e = "SHADOWMAP_TYPE_PCF")
        : i.shadowMapType === Bo
          ? (e = "SHADOWMAP_TYPE_PCF_SOFT")
          : i.shadowMapType === Yn && (e = "SHADOWMAP_TYPE_VSM"),
      e
    );
  }
  function m1(i) {
    let e = "ENVMAP_TYPE_CUBE";
    if (i.envMap)
      switch (i.envMapMode) {
        case rs:
        case as:
          e = "ENVMAP_TYPE_CUBE";
          break;
        case ia:
          e = "ENVMAP_TYPE_CUBE_UV";
          break;
      }
    return e;
  }
  function g1(i) {
    let e = "ENVMAP_MODE_REFLECTION";
    if (i.envMap)
      switch (i.envMapMode) {
        case as:
          e = "ENVMAP_MODE_REFRACTION";
          break;
      }
    return e;
  }
  function _1(i) {
    let e = "ENVMAP_BLENDING_NONE";
    if (i.envMap)
      switch (i.combine) {
        case qo:
          e = "ENVMAP_BLENDING_MULTIPLY";
          break;
        case Nu:
          e = "ENVMAP_BLENDING_MIX";
          break;
        case Ou:
          e = "ENVMAP_BLENDING_ADD";
          break;
      }
    return e;
  }
  function x1(i) {
    let e = i.envMapCubeUVHeight;
    if (e === null) return null;
    let t = Math.log2(e) - 2,
      n = 1 / e;
    return { texelWidth: 1 / (3 * Math.max(Math.pow(2, t), 112)), texelHeight: n, maxMip: t };
  }
  function y1(i, e, t, n) {
    let s = i.getContext(),
      r = t.defines,
      a = t.vertexShader,
      o = t.fragmentShader,
      c = p1(t),
      l = m1(t),
      u = g1(t),
      d = _1(t),
      f = x1(t),
      p = a1(t),
      g = o1(r),
      x = s.createProgram(),
      m,
      h,
      v = t.glslVersion
        ? "#version " +
          t.glslVersion +
          `
`
        : "";
    t.isRawShaderMaterial
      ? ((m = ["#define SHADER_TYPE " + t.shaderType, "#define SHADER_NAME " + t.shaderName, g].filter(ca).join(`
`)),
        m.length > 0 &&
          (m += `
`),
        (h = ["#define SHADER_TYPE " + t.shaderType, "#define SHADER_NAME " + t.shaderName, g].filter(ca).join(`
`)),
        h.length > 0 &&
          (h += `
`))
      : ((m = [
          Ad(t),
          "#define SHADER_TYPE " + t.shaderType,
          "#define SHADER_NAME " + t.shaderName,
          g,
          t.extensionClipCullDistance ? "#define USE_CLIP_DISTANCE" : "",
          t.batching ? "#define USE_BATCHING" : "",
          t.batchingColor ? "#define USE_BATCHING_COLOR" : "",
          t.instancing ? "#define USE_INSTANCING" : "",
          t.instancingColor ? "#define USE_INSTANCING_COLOR" : "",
          t.instancingMorph ? "#define USE_INSTANCING_MORPH" : "",
          t.useFog && t.fog ? "#define USE_FOG" : "",
          t.useFog && t.fogExp2 ? "#define FOG_EXP2" : "",
          t.map ? "#define USE_MAP" : "",
          t.envMap ? "#define USE_ENVMAP" : "",
          t.envMap ? "#define " + u : "",
          t.lightMap ? "#define USE_LIGHTMAP" : "",
          t.aoMap ? "#define USE_AOMAP" : "",
          t.bumpMap ? "#define USE_BUMPMAP" : "",
          t.normalMap ? "#define USE_NORMALMAP" : "",
          t.normalMapObjectSpace ? "#define USE_NORMALMAP_OBJECTSPACE" : "",
          t.normalMapTangentSpace ? "#define USE_NORMALMAP_TANGENTSPACE" : "",
          t.displacementMap ? "#define USE_DISPLACEMENTMAP" : "",
          t.emissiveMap ? "#define USE_EMISSIVEMAP" : "",
          t.anisotropy ? "#define USE_ANISOTROPY" : "",
          t.anisotropyMap ? "#define USE_ANISOTROPYMAP" : "",
          t.clearcoatMap ? "#define USE_CLEARCOATMAP" : "",
          t.clearcoatRoughnessMap ? "#define USE_CLEARCOAT_ROUGHNESSMAP" : "",
          t.clearcoatNormalMap ? "#define USE_CLEARCOAT_NORMALMAP" : "",
          t.iridescenceMap ? "#define USE_IRIDESCENCEMAP" : "",
          t.iridescenceThicknessMap ? "#define USE_IRIDESCENCE_THICKNESSMAP" : "",
          t.specularMap ? "#define USE_SPECULARMAP" : "",
          t.specularColorMap ? "#define USE_SPECULAR_COLORMAP" : "",
          t.specularIntensityMap ? "#define USE_SPECULAR_INTENSITYMAP" : "",
          t.roughnessMap ? "#define USE_ROUGHNESSMAP" : "",
          t.metalnessMap ? "#define USE_METALNESSMAP" : "",
          t.alphaMap ? "#define USE_ALPHAMAP" : "",
          t.alphaHash ? "#define USE_ALPHAHASH" : "",
          t.transmission ? "#define USE_TRANSMISSION" : "",
          t.transmissionMap ? "#define USE_TRANSMISSIONMAP" : "",
          t.thicknessMap ? "#define USE_THICKNESSMAP" : "",
          t.sheenColorMap ? "#define USE_SHEEN_COLORMAP" : "",
          t.sheenRoughnessMap ? "#define USE_SHEEN_ROUGHNESSMAP" : "",
          t.mapUv ? "#define MAP_UV " + t.mapUv : "",
          t.alphaMapUv ? "#define ALPHAMAP_UV " + t.alphaMapUv : "",
          t.lightMapUv ? "#define LIGHTMAP_UV " + t.lightMapUv : "",
          t.aoMapUv ? "#define AOMAP_UV " + t.aoMapUv : "",
          t.emissiveMapUv ? "#define EMISSIVEMAP_UV " + t.emissiveMapUv : "",
          t.bumpMapUv ? "#define BUMPMAP_UV " + t.bumpMapUv : "",
          t.normalMapUv ? "#define NORMALMAP_UV " + t.normalMapUv : "",
          t.displacementMapUv ? "#define DISPLACEMENTMAP_UV " + t.displacementMapUv : "",
          t.metalnessMapUv ? "#define METALNESSMAP_UV " + t.metalnessMapUv : "",
          t.roughnessMapUv ? "#define ROUGHNESSMAP_UV " + t.roughnessMapUv : "",
          t.anisotropyMapUv ? "#define ANISOTROPYMAP_UV " + t.anisotropyMapUv : "",
          t.clearcoatMapUv ? "#define CLEARCOATMAP_UV " + t.clearcoatMapUv : "",
          t.clearcoatNormalMapUv ? "#define CLEARCOAT_NORMALMAP_UV " + t.clearcoatNormalMapUv : "",
          t.clearcoatRoughnessMapUv ? "#define CLEARCOAT_ROUGHNESSMAP_UV " + t.clearcoatRoughnessMapUv : "",
          t.iridescenceMapUv ? "#define IRIDESCENCEMAP_UV " + t.iridescenceMapUv : "",
          t.iridescenceThicknessMapUv ? "#define IRIDESCENCE_THICKNESSMAP_UV " + t.iridescenceThicknessMapUv : "",
          t.sheenColorMapUv ? "#define SHEEN_COLORMAP_UV " + t.sheenColorMapUv : "",
          t.sheenRoughnessMapUv ? "#define SHEEN_ROUGHNESSMAP_UV " + t.sheenRoughnessMapUv : "",
          t.specularMapUv ? "#define SPECULARMAP_UV " + t.specularMapUv : "",
          t.specularColorMapUv ? "#define SPECULAR_COLORMAP_UV " + t.specularColorMapUv : "",
          t.specularIntensityMapUv ? "#define SPECULAR_INTENSITYMAP_UV " + t.specularIntensityMapUv : "",
          t.transmissionMapUv ? "#define TRANSMISSIONMAP_UV " + t.transmissionMapUv : "",
          t.thicknessMapUv ? "#define THICKNESSMAP_UV " + t.thicknessMapUv : "",
          t.vertexTangents && t.flatShading === !1 ? "#define USE_TANGENT" : "",
          t.vertexColors ? "#define USE_COLOR" : "",
          t.vertexAlphas ? "#define USE_COLOR_ALPHA" : "",
          t.vertexUv1s ? "#define USE_UV1" : "",
          t.vertexUv2s ? "#define USE_UV2" : "",
          t.vertexUv3s ? "#define USE_UV3" : "",
          t.pointsUvs ? "#define USE_POINTS_UV" : "",
          t.flatShading ? "#define FLAT_SHADED" : "",
          t.skinning ? "#define USE_SKINNING" : "",
          t.morphTargets ? "#define USE_MORPHTARGETS" : "",
          t.morphNormals && t.flatShading === !1 ? "#define USE_MORPHNORMALS" : "",
          t.morphColors ? "#define USE_MORPHCOLORS" : "",
          t.morphTargetsCount > 0 ? "#define MORPHTARGETS_TEXTURE_STRIDE " + t.morphTextureStride : "",
          t.morphTargetsCount > 0 ? "#define MORPHTARGETS_COUNT " + t.morphTargetsCount : "",
          t.doubleSided ? "#define DOUBLE_SIDED" : "",
          t.flipSided ? "#define FLIP_SIDED" : "",
          t.shadowMapEnabled ? "#define USE_SHADOWMAP" : "",
          t.shadowMapEnabled ? "#define " + c : "",
          t.sizeAttenuation ? "#define USE_SIZEATTENUATION" : "",
          t.numLightProbes > 0 ? "#define USE_LIGHT_PROBES" : "",
          t.logarithmicDepthBuffer ? "#define USE_LOGARITHMIC_DEPTH_BUFFER" : "",
          t.reversedDepthBuffer ? "#define USE_REVERSED_DEPTH_BUFFER" : "",
          "uniform mat4 modelMatrix;",
          "uniform mat4 modelViewMatrix;",
          "uniform mat4 projectionMatrix;",
          "uniform mat4 viewMatrix;",
          "uniform mat3 normalMatrix;",
          "uniform vec3 cameraPosition;",
          "uniform bool isOrthographic;",
          "#ifdef USE_INSTANCING",
          "	attribute mat4 instanceMatrix;",
          "#endif",
          "#ifdef USE_INSTANCING_COLOR",
          "	attribute vec3 instanceColor;",
          "#endif",
          "#ifdef USE_INSTANCING_MORPH",
          "	uniform sampler2D morphTexture;",
          "#endif",
          "attribute vec3 position;",
          "attribute vec3 normal;",
          "attribute vec2 uv;",
          "#ifdef USE_UV1",
          "	attribute vec2 uv1;",
          "#endif",
          "#ifdef USE_UV2",
          "	attribute vec2 uv2;",
          "#endif",
          "#ifdef USE_UV3",
          "	attribute vec2 uv3;",
          "#endif",
          "#ifdef USE_TANGENT",
          "	attribute vec4 tangent;",
          "#endif",
          "#if defined( USE_COLOR_ALPHA )",
          "	attribute vec4 color;",
          "#elif defined( USE_COLOR )",
          "	attribute vec3 color;",
          "#endif",
          "#ifdef USE_SKINNING",
          "	attribute vec4 skinIndex;",
          "	attribute vec4 skinWeight;",
          "#endif",
          `
`,
        ].filter(ca).join(`
`)),
        (h = [
          Ad(t),
          "#define SHADER_TYPE " + t.shaderType,
          "#define SHADER_NAME " + t.shaderName,
          g,
          t.useFog && t.fog ? "#define USE_FOG" : "",
          t.useFog && t.fogExp2 ? "#define FOG_EXP2" : "",
          t.alphaToCoverage ? "#define ALPHA_TO_COVERAGE" : "",
          t.map ? "#define USE_MAP" : "",
          t.matcap ? "#define USE_MATCAP" : "",
          t.envMap ? "#define USE_ENVMAP" : "",
          t.envMap ? "#define " + l : "",
          t.envMap ? "#define " + u : "",
          t.envMap ? "#define " + d : "",
          f ? "#define CUBEUV_TEXEL_WIDTH " + f.texelWidth : "",
          f ? "#define CUBEUV_TEXEL_HEIGHT " + f.texelHeight : "",
          f ? "#define CUBEUV_MAX_MIP " + f.maxMip + ".0" : "",
          t.lightMap ? "#define USE_LIGHTMAP" : "",
          t.aoMap ? "#define USE_AOMAP" : "",
          t.bumpMap ? "#define USE_BUMPMAP" : "",
          t.normalMap ? "#define USE_NORMALMAP" : "",
          t.normalMapObjectSpace ? "#define USE_NORMALMAP_OBJECTSPACE" : "",
          t.normalMapTangentSpace ? "#define USE_NORMALMAP_TANGENTSPACE" : "",
          t.emissiveMap ? "#define USE_EMISSIVEMAP" : "",
          t.anisotropy ? "#define USE_ANISOTROPY" : "",
          t.anisotropyMap ? "#define USE_ANISOTROPYMAP" : "",
          t.clearcoat ? "#define USE_CLEARCOAT" : "",
          t.clearcoatMap ? "#define USE_CLEARCOATMAP" : "",
          t.clearcoatRoughnessMap ? "#define USE_CLEARCOAT_ROUGHNESSMAP" : "",
          t.clearcoatNormalMap ? "#define USE_CLEARCOAT_NORMALMAP" : "",
          t.dispersion ? "#define USE_DISPERSION" : "",
          t.iridescence ? "#define USE_IRIDESCENCE" : "",
          t.iridescenceMap ? "#define USE_IRIDESCENCEMAP" : "",
          t.iridescenceThicknessMap ? "#define USE_IRIDESCENCE_THICKNESSMAP" : "",
          t.specularMap ? "#define USE_SPECULARMAP" : "",
          t.specularColorMap ? "#define USE_SPECULAR_COLORMAP" : "",
          t.specularIntensityMap ? "#define USE_SPECULAR_INTENSITYMAP" : "",
          t.roughnessMap ? "#define USE_ROUGHNESSMAP" : "",
          t.metalnessMap ? "#define USE_METALNESSMAP" : "",
          t.alphaMap ? "#define USE_ALPHAMAP" : "",
          t.alphaTest ? "#define USE_ALPHATEST" : "",
          t.alphaHash ? "#define USE_ALPHAHASH" : "",
          t.sheen ? "#define USE_SHEEN" : "",
          t.sheenColorMap ? "#define USE_SHEEN_COLORMAP" : "",
          t.sheenRoughnessMap ? "#define USE_SHEEN_ROUGHNESSMAP" : "",
          t.transmission ? "#define USE_TRANSMISSION" : "",
          t.transmissionMap ? "#define USE_TRANSMISSIONMAP" : "",
          t.thicknessMap ? "#define USE_THICKNESSMAP" : "",
          t.vertexTangents && t.flatShading === !1 ? "#define USE_TANGENT" : "",
          t.vertexColors || t.instancingColor || t.batchingColor ? "#define USE_COLOR" : "",
          t.vertexAlphas ? "#define USE_COLOR_ALPHA" : "",
          t.vertexUv1s ? "#define USE_UV1" : "",
          t.vertexUv2s ? "#define USE_UV2" : "",
          t.vertexUv3s ? "#define USE_UV3" : "",
          t.pointsUvs ? "#define USE_POINTS_UV" : "",
          t.gradientMap ? "#define USE_GRADIENTMAP" : "",
          t.flatShading ? "#define FLAT_SHADED" : "",
          t.doubleSided ? "#define DOUBLE_SIDED" : "",
          t.flipSided ? "#define FLIP_SIDED" : "",
          t.shadowMapEnabled ? "#define USE_SHADOWMAP" : "",
          t.shadowMapEnabled ? "#define " + c : "",
          t.premultipliedAlpha ? "#define PREMULTIPLIED_ALPHA" : "",
          t.numLightProbes > 0 ? "#define USE_LIGHT_PROBES" : "",
          t.decodeVideoTexture ? "#define DECODE_VIDEO_TEXTURE" : "",
          t.decodeVideoTextureEmissive ? "#define DECODE_VIDEO_TEXTURE_EMISSIVE" : "",
          t.logarithmicDepthBuffer ? "#define USE_LOGARITHMIC_DEPTH_BUFFER" : "",
          t.reversedDepthBuffer ? "#define USE_REVERSED_DEPTH_BUFFER" : "",
          "uniform mat4 viewMatrix;",
          "uniform vec3 cameraPosition;",
          "uniform bool isOrthographic;",
          t.toneMapping !== fi ? "#define TONE_MAPPING" : "",
          t.toneMapping !== fi ? it.tonemapping_pars_fragment : "",
          t.toneMapping !== fi ? s1("toneMapping", t.toneMapping) : "",
          t.dithering ? "#define DITHERING" : "",
          t.opaque ? "#define OPAQUE" : "",
          it.colorspace_pars_fragment,
          i1("linearToOutputTexel", t.outputColorSpace),
          r1(),
          t.useDepthPacking ? "#define DEPTH_PACKING " + t.depthPacking : "",
          `
`,
        ].filter(ca).join(`
`))),
      (a = mh(a)),
      (a = Td(a, t)),
      (a = Ed(a, t)),
      (o = mh(o)),
      (o = Td(o, t)),
      (o = Ed(o, t)),
      (a = wd(a)),
      (o = wd(o)),
      t.isRawShaderMaterial !== !0 &&
        ((v = `#version 300 es
`),
        (m =
          [p, "#define attribute in", "#define varying out", "#define texture2D texture"].join(`
`) +
          `
` +
          m),
        (h =
          [
            "#define varying in",
            t.glslVersion === jc ? "" : "layout(location = 0) out highp vec4 pc_fragColor;",
            t.glslVersion === jc ? "" : "#define gl_FragColor pc_fragColor",
            "#define gl_FragDepthEXT gl_FragDepth",
            "#define texture2D texture",
            "#define textureCube texture",
            "#define texture2DProj textureProj",
            "#define texture2DLodEXT textureLod",
            "#define texture2DProjLodEXT textureProjLod",
            "#define textureCubeLodEXT textureLod",
            "#define texture2DGradEXT textureGrad",
            "#define texture2DProjGradEXT textureProjGrad",
            "#define textureCubeGradEXT textureGrad",
          ].join(`
`) +
          `
` +
          h));
    let T = v + m + a,
      y = v + h + o,
      P = Md(s, s.VERTEX_SHADER, T),
      C = Md(s, s.FRAGMENT_SHADER, y);
    s.attachShader(x, P),
      s.attachShader(x, C),
      t.index0AttributeName !== void 0
        ? s.bindAttribLocation(x, 0, t.index0AttributeName)
        : t.morphTargets === !0 && s.bindAttribLocation(x, 0, "position"),
      s.linkProgram(x);
    function I(O) {
      if (i.debug.checkShaderErrors) {
        let z = s.getProgramInfoLog(x) || "",
          D = s.getShaderInfoLog(P) || "",
          $ = s.getShaderInfoLog(C) || "",
          oe = z.trim(),
          ne = D.trim(),
          he = $.trim(),
          J = !0,
          Ce = !0;
        if (s.getProgramParameter(x, s.LINK_STATUS) === !1)
          if (((J = !1), typeof i.debug.onShaderError == "function")) i.debug.onShaderError(s, x, P, C);
          else {
            let xe = bd(s, P, "vertex"),
              Le = bd(s, C, "fragment");
            console.error(
              "THREE.WebGLProgram: Shader Error " +
                s.getError() +
                " - VALIDATE_STATUS " +
                s.getProgramParameter(x, s.VALIDATE_STATUS) +
                `

Material Name: ` +
                O.name +
                `
Material Type: ` +
                O.type +
                `

Program Info Log: ` +
                oe +
                `
` +
                xe +
                `
` +
                Le,
            );
          }
        else oe !== "" ? console.warn("THREE.WebGLProgram: Program Info Log:", oe) : (ne === "" || he === "") && (Ce = !1);
        Ce &&
          (O.diagnostics = { runnable: J, programLog: oe, vertexShader: { log: ne, prefix: m }, fragmentShader: { log: he, prefix: h } });
      }
      s.deleteShader(P), s.deleteShader(C), (N = new hr(s, x)), (E = l1(s, x));
    }
    let N;
    this.getUniforms = function () {
      return N === void 0 && I(this), N;
    };
    let E;
    this.getAttributes = function () {
      return E === void 0 && I(this), E;
    };
    let S = t.rendererExtensionParallelShaderCompile === !1;
    return (
      (this.isReady = function () {
        return S === !1 && (S = s.getProgramParameter(x, Qg)), S;
      }),
      (this.destroy = function () {
        n.releaseStatesOfProgram(this), s.deleteProgram(x), (this.program = void 0);
      }),
      (this.type = t.shaderType),
      (this.name = t.shaderName),
      (this.id = e1++),
      (this.cacheKey = e),
      (this.usedTimes = 1),
      (this.program = x),
      (this.vertexShader = P),
      (this.fragmentShader = C),
      this
    );
  }
  var v1 = 0,
    gh = class {
      constructor() {
        (this.shaderCache = new Map()), (this.materialCache = new Map());
      }
      update(e) {
        let t = e.vertexShader,
          n = e.fragmentShader,
          s = this._getShaderStage(t),
          r = this._getShaderStage(n),
          a = this._getShaderCacheForMaterial(e);
        return a.has(s) === !1 && (a.add(s), s.usedTimes++), a.has(r) === !1 && (a.add(r), r.usedTimes++), this;
      }
      remove(e) {
        let t = this.materialCache.get(e);
        for (let n of t) n.usedTimes--, n.usedTimes === 0 && this.shaderCache.delete(n.code);
        return this.materialCache.delete(e), this;
      }
      getVertexShaderID(e) {
        return this._getShaderStage(e.vertexShader).id;
      }
      getFragmentShaderID(e) {
        return this._getShaderStage(e.fragmentShader).id;
      }
      dispose() {
        this.shaderCache.clear(), this.materialCache.clear();
      }
      _getShaderCacheForMaterial(e) {
        let t = this.materialCache,
          n = t.get(e);
        return n === void 0 && ((n = new Set()), t.set(e, n)), n;
      }
      _getShaderStage(e) {
        let t = this.shaderCache,
          n = t.get(e);
        return n === void 0 && ((n = new _h(e)), t.set(e, n)), n;
      }
    },
    _h = class {
      constructor(e) {
        (this.id = v1++), (this.code = e), (this.usedTimes = 0);
      }
    };
  function M1(i, e, t, n, s, r, a) {
    let o = new Xs(),
      c = new gh(),
      l = new Set(),
      u = [],
      d = s.logarithmicDepthBuffer,
      f = s.vertexTextures,
      p = s.precision,
      g = {
        MeshDepthMaterial: "depth",
        MeshDistanceMaterial: "distanceRGBA",
        MeshNormalMaterial: "normal",
        MeshBasicMaterial: "basic",
        MeshLambertMaterial: "lambert",
        MeshPhongMaterial: "phong",
        MeshToonMaterial: "toon",
        MeshStandardMaterial: "physical",
        MeshPhysicalMaterial: "physical",
        MeshMatcapMaterial: "matcap",
        LineBasicMaterial: "basic",
        LineDashedMaterial: "dashed",
        PointsMaterial: "points",
        ShadowMaterial: "shadow",
        SpriteMaterial: "sprite",
      };
    function x(E) {
      return l.add(E), E === 0 ? "uv" : `uv${E}`;
    }
    function m(E, S, O, z, D) {
      let $ = z.fog,
        oe = D.geometry,
        ne = E.isMeshStandardMaterial ? z.environment : null,
        he = (E.isMeshStandardMaterial ? t : e).get(E.envMap || ne),
        J = he && he.mapping === ia ? he.image.height : null,
        Ce = g[E.type];
      E.precision !== null &&
        ((p = s.getMaxPrecision(E.precision)),
        p !== E.precision && console.warn("THREE.WebGLProgram.getParameters:", E.precision, "not supported, using", p, "instead."));
      let xe = oe.morphAttributes.position || oe.morphAttributes.normal || oe.morphAttributes.color,
        Le = xe !== void 0 ? xe.length : 0,
        je = 0;
      oe.morphAttributes.position !== void 0 && (je = 1),
        oe.morphAttributes.normal !== void 0 && (je = 2),
        oe.morphAttributes.color !== void 0 && (je = 3);
      let rt, et, ee, j;
      if (Ce) {
        let tt = Zn[Ce];
        (rt = tt.vertexShader), (et = tt.fragmentShader);
      } else (rt = E.vertexShader), (et = E.fragmentShader), c.update(E), (ee = c.getVertexShaderID(E)), (j = c.getFragmentShaderID(E));
      let re = i.getRenderTarget(),
        ue = i.state.buffers.depth.getReversed(),
        Xe = D.isInstancedMesh === !0,
        De = D.isBatchedMesh === !0,
        k = !!E.map,
        V = !!E.matcap,
        b = !!he,
        X = !!E.aoMap,
        Q = !!E.lightMap,
        q = !!E.bumpMap,
        Y = !!E.normalMap,
        le = !!E.displacementMap,
        ce = !!E.emissiveMap,
        de = !!E.metalnessMap,
        ze = !!E.roughnessMap,
        Ne = E.anisotropy > 0,
        A = E.clearcoat > 0,
        _ = E.dispersion > 0,
        H = E.iridescence > 0,
        ie = E.sheen > 0,
        fe = E.transmission > 0,
        se = Ne && !!E.anisotropyMap,
        He = A && !!E.clearcoatMap,
        Te = A && !!E.clearcoatNormalMap,
        Se = A && !!E.clearcoatRoughnessMap,
        ke = H && !!E.iridescenceMap,
        ve = H && !!E.iridescenceThicknessMap,
        Ie = ie && !!E.sheenColorMap,
        We = ie && !!E.sheenRoughnessMap,
        Ee = !!E.specularMap,
        Re = !!E.specularColorMap,
        Ge = !!E.specularIntensityMap,
        B = fe && !!E.transmissionMap,
        ge = fe && !!E.thicknessMap,
        Me = !!E.gradientMap,
        Oe = !!E.alphaMap,
        _e = E.alphaTest > 0,
        ae = !!E.alphaHash,
        Be = !!E.extensions,
        Je = fi;
      E.toneMapped && (re === null || re.isXRRenderTarget === !0) && (Je = i.toneMapping);
      let mt = {
        shaderID: Ce,
        shaderType: E.type,
        shaderName: E.name,
        vertexShader: rt,
        fragmentShader: et,
        defines: E.defines,
        customVertexShaderID: ee,
        customFragmentShaderID: j,
        isRawShaderMaterial: E.isRawShaderMaterial === !0,
        glslVersion: E.glslVersion,
        precision: p,
        batching: De,
        batchingColor: De && D._colorsTexture !== null,
        instancing: Xe,
        instancingColor: Xe && D.instanceColor !== null,
        instancingMorph: Xe && D.morphTexture !== null,
        supportsVertexTextures: f,
        outputColorSpace: re === null ? i.outputColorSpace : re.isXRRenderTarget === !0 ? re.texture.colorSpace : Ji,
        alphaToCoverage: !!E.alphaToCoverage,
        map: k,
        matcap: V,
        envMap: b,
        envMapMode: b && he.mapping,
        envMapCubeUVHeight: J,
        aoMap: X,
        lightMap: Q,
        bumpMap: q,
        normalMap: Y,
        displacementMap: f && le,
        emissiveMap: ce,
        normalMapObjectSpace: Y && E.normalMapType === Zu,
        normalMapTangentSpace: Y && E.normalMapType === Il,
        metalnessMap: de,
        roughnessMap: ze,
        anisotropy: Ne,
        anisotropyMap: se,
        clearcoat: A,
        clearcoatMap: He,
        clearcoatNormalMap: Te,
        clearcoatRoughnessMap: Se,
        dispersion: _,
        iridescence: H,
        iridescenceMap: ke,
        iridescenceThicknessMap: ve,
        sheen: ie,
        sheenColorMap: Ie,
        sheenRoughnessMap: We,
        specularMap: Ee,
        specularColorMap: Re,
        specularIntensityMap: Ge,
        transmission: fe,
        transmissionMap: B,
        thicknessMap: ge,
        gradientMap: Me,
        opaque: E.transparent === !1 && E.blending === oi && E.alphaToCoverage === !1,
        alphaMap: Oe,
        alphaTest: _e,
        alphaHash: ae,
        combine: E.combine,
        mapUv: k && x(E.map.channel),
        aoMapUv: X && x(E.aoMap.channel),
        lightMapUv: Q && x(E.lightMap.channel),
        bumpMapUv: q && x(E.bumpMap.channel),
        normalMapUv: Y && x(E.normalMap.channel),
        displacementMapUv: le && x(E.displacementMap.channel),
        emissiveMapUv: ce && x(E.emissiveMap.channel),
        metalnessMapUv: de && x(E.metalnessMap.channel),
        roughnessMapUv: ze && x(E.roughnessMap.channel),
        anisotropyMapUv: se && x(E.anisotropyMap.channel),
        clearcoatMapUv: He && x(E.clearcoatMap.channel),
        clearcoatNormalMapUv: Te && x(E.clearcoatNormalMap.channel),
        clearcoatRoughnessMapUv: Se && x(E.clearcoatRoughnessMap.channel),
        iridescenceMapUv: ke && x(E.iridescenceMap.channel),
        iridescenceThicknessMapUv: ve && x(E.iridescenceThicknessMap.channel),
        sheenColorMapUv: Ie && x(E.sheenColorMap.channel),
        sheenRoughnessMapUv: We && x(E.sheenRoughnessMap.channel),
        specularMapUv: Ee && x(E.specularMap.channel),
        specularColorMapUv: Re && x(E.specularColorMap.channel),
        specularIntensityMapUv: Ge && x(E.specularIntensityMap.channel),
        transmissionMapUv: B && x(E.transmissionMap.channel),
        thicknessMapUv: ge && x(E.thicknessMap.channel),
        alphaMapUv: Oe && x(E.alphaMap.channel),
        vertexTangents: !!oe.attributes.tangent && (Y || Ne),
        vertexColors: E.vertexColors,
        vertexAlphas: E.vertexColors === !0 && !!oe.attributes.color && oe.attributes.color.itemSize === 4,
        pointsUvs: D.isPoints === !0 && !!oe.attributes.uv && (k || Oe),
        fog: !!$,
        useFog: E.fog === !0,
        fogExp2: !!$ && $.isFogExp2,
        flatShading: E.flatShading === !0 && E.wireframe === !1,
        sizeAttenuation: E.sizeAttenuation === !0,
        logarithmicDepthBuffer: d,
        reversedDepthBuffer: ue,
        skinning: D.isSkinnedMesh === !0,
        morphTargets: oe.morphAttributes.position !== void 0,
        morphNormals: oe.morphAttributes.normal !== void 0,
        morphColors: oe.morphAttributes.color !== void 0,
        morphTargetsCount: Le,
        morphTextureStride: je,
        numDirLights: S.directional.length,
        numPointLights: S.point.length,
        numSpotLights: S.spot.length,
        numSpotLightMaps: S.spotLightMap.length,
        numRectAreaLights: S.rectArea.length,
        numHemiLights: S.hemi.length,
        numDirLightShadows: S.directionalShadowMap.length,
        numPointLightShadows: S.pointShadowMap.length,
        numSpotLightShadows: S.spotShadowMap.length,
        numSpotLightShadowsWithMaps: S.numSpotLightShadowsWithMaps,
        numLightProbes: S.numLightProbes,
        numClippingPlanes: a.numPlanes,
        numClipIntersection: a.numIntersection,
        dithering: E.dithering,
        shadowMapEnabled: i.shadowMap.enabled && O.length > 0,
        shadowMapType: i.shadowMap.type,
        toneMapping: Je,
        decodeVideoTexture: k && E.map.isVideoTexture === !0 && lt.getTransfer(E.map.colorSpace) === pt,
        decodeVideoTextureEmissive: ce && E.emissiveMap.isVideoTexture === !0 && lt.getTransfer(E.emissiveMap.colorSpace) === pt,
        premultipliedAlpha: E.premultipliedAlpha,
        doubleSided: E.side === sn,
        flipSided: E.side === Zt,
        useDepthPacking: E.depthPacking >= 0,
        depthPacking: E.depthPacking || 0,
        index0AttributeName: E.index0AttributeName,
        extensionClipCullDistance: Be && E.extensions.clipCullDistance === !0 && n.has("WEBGL_clip_cull_distance"),
        extensionMultiDraw: ((Be && E.extensions.multiDraw === !0) || De) && n.has("WEBGL_multi_draw"),
        rendererExtensionParallelShaderCompile: n.has("KHR_parallel_shader_compile"),
        customProgramCacheKey: E.customProgramCacheKey(),
      };
      return (mt.vertexUv1s = l.has(1)), (mt.vertexUv2s = l.has(2)), (mt.vertexUv3s = l.has(3)), l.clear(), mt;
    }
    function h(E) {
      let S = [];
      if ((E.shaderID ? S.push(E.shaderID) : (S.push(E.customVertexShaderID), S.push(E.customFragmentShaderID)), E.defines !== void 0))
        for (let O in E.defines) S.push(O), S.push(E.defines[O]);
      return E.isRawShaderMaterial === !1 && (v(S, E), T(S, E), S.push(i.outputColorSpace)), S.push(E.customProgramCacheKey), S.join();
    }
    function v(E, S) {
      E.push(S.precision),
        E.push(S.outputColorSpace),
        E.push(S.envMapMode),
        E.push(S.envMapCubeUVHeight),
        E.push(S.mapUv),
        E.push(S.alphaMapUv),
        E.push(S.lightMapUv),
        E.push(S.aoMapUv),
        E.push(S.bumpMapUv),
        E.push(S.normalMapUv),
        E.push(S.displacementMapUv),
        E.push(S.emissiveMapUv),
        E.push(S.metalnessMapUv),
        E.push(S.roughnessMapUv),
        E.push(S.anisotropyMapUv),
        E.push(S.clearcoatMapUv),
        E.push(S.clearcoatNormalMapUv),
        E.push(S.clearcoatRoughnessMapUv),
        E.push(S.iridescenceMapUv),
        E.push(S.iridescenceThicknessMapUv),
        E.push(S.sheenColorMapUv),
        E.push(S.sheenRoughnessMapUv),
        E.push(S.specularMapUv),
        E.push(S.specularColorMapUv),
        E.push(S.specularIntensityMapUv),
        E.push(S.transmissionMapUv),
        E.push(S.thicknessMapUv),
        E.push(S.combine),
        E.push(S.fogExp2),
        E.push(S.sizeAttenuation),
        E.push(S.morphTargetsCount),
        E.push(S.morphAttributeCount),
        E.push(S.numDirLights),
        E.push(S.numPointLights),
        E.push(S.numSpotLights),
        E.push(S.numSpotLightMaps),
        E.push(S.numHemiLights),
        E.push(S.numRectAreaLights),
        E.push(S.numDirLightShadows),
        E.push(S.numPointLightShadows),
        E.push(S.numSpotLightShadows),
        E.push(S.numSpotLightShadowsWithMaps),
        E.push(S.numLightProbes),
        E.push(S.shadowMapType),
        E.push(S.toneMapping),
        E.push(S.numClippingPlanes),
        E.push(S.numClipIntersection),
        E.push(S.depthPacking);
    }
    function T(E, S) {
      o.disableAll(),
        S.supportsVertexTextures && o.enable(0),
        S.instancing && o.enable(1),
        S.instancingColor && o.enable(2),
        S.instancingMorph && o.enable(3),
        S.matcap && o.enable(4),
        S.envMap && o.enable(5),
        S.normalMapObjectSpace && o.enable(6),
        S.normalMapTangentSpace && o.enable(7),
        S.clearcoat && o.enable(8),
        S.iridescence && o.enable(9),
        S.alphaTest && o.enable(10),
        S.vertexColors && o.enable(11),
        S.vertexAlphas && o.enable(12),
        S.vertexUv1s && o.enable(13),
        S.vertexUv2s && o.enable(14),
        S.vertexUv3s && o.enable(15),
        S.vertexTangents && o.enable(16),
        S.anisotropy && o.enable(17),
        S.alphaHash && o.enable(18),
        S.batching && o.enable(19),
        S.dispersion && o.enable(20),
        S.batchingColor && o.enable(21),
        S.gradientMap && o.enable(22),
        E.push(o.mask),
        o.disableAll(),
        S.fog && o.enable(0),
        S.useFog && o.enable(1),
        S.flatShading && o.enable(2),
        S.logarithmicDepthBuffer && o.enable(3),
        S.reversedDepthBuffer && o.enable(4),
        S.skinning && o.enable(5),
        S.morphTargets && o.enable(6),
        S.morphNormals && o.enable(7),
        S.morphColors && o.enable(8),
        S.premultipliedAlpha && o.enable(9),
        S.shadowMapEnabled && o.enable(10),
        S.doubleSided && o.enable(11),
        S.flipSided && o.enable(12),
        S.useDepthPacking && o.enable(13),
        S.dithering && o.enable(14),
        S.transmission && o.enable(15),
        S.sheen && o.enable(16),
        S.opaque && o.enable(17),
        S.pointsUvs && o.enable(18),
        S.decodeVideoTexture && o.enable(19),
        S.decodeVideoTextureEmissive && o.enable(20),
        S.alphaToCoverage && o.enable(21),
        E.push(o.mask);
    }
    function y(E) {
      let S = g[E.type],
        O;
      if (S) {
        let z = Zn[S];
        O = rd.clone(z.uniforms);
      } else O = E.uniforms;
      return O;
    }
    function P(E, S) {
      let O;
      for (let z = 0, D = u.length; z < D; z++) {
        let $ = u[z];
        if ($.cacheKey === S) {
          (O = $), ++O.usedTimes;
          break;
        }
      }
      return O === void 0 && ((O = new y1(i, S, E, r)), u.push(O)), O;
    }
    function C(E) {
      if (--E.usedTimes === 0) {
        let S = u.indexOf(E);
        (u[S] = u[u.length - 1]), u.pop(), E.destroy();
      }
    }
    function I(E) {
      c.remove(E);
    }
    function N() {
      c.dispose();
    }
    return {
      getParameters: m,
      getProgramCacheKey: h,
      getUniforms: y,
      acquireProgram: P,
      releaseProgram: C,
      releaseShaderCache: I,
      programs: u,
      dispose: N,
    };
  }
  function S1() {
    let i = new WeakMap();
    function e(a) {
      return i.has(a);
    }
    function t(a) {
      let o = i.get(a);
      return o === void 0 && ((o = {}), i.set(a, o)), o;
    }
    function n(a) {
      i.delete(a);
    }
    function s(a, o, c) {
      i.get(a)[o] = c;
    }
    function r() {
      i = new WeakMap();
    }
    return { has: e, get: t, remove: n, update: s, dispose: r };
  }
  function b1(i, e) {
    return i.groupOrder !== e.groupOrder
      ? i.groupOrder - e.groupOrder
      : i.renderOrder !== e.renderOrder
        ? i.renderOrder - e.renderOrder
        : i.material.id !== e.material.id
          ? i.material.id - e.material.id
          : i.z !== e.z
            ? i.z - e.z
            : i.id - e.id;
  }
  function Rd(i, e) {
    return i.groupOrder !== e.groupOrder
      ? i.groupOrder - e.groupOrder
      : i.renderOrder !== e.renderOrder
        ? i.renderOrder - e.renderOrder
        : i.z !== e.z
          ? e.z - i.z
          : i.id - e.id;
  }
  function Cd() {
    let i = [],
      e = 0,
      t = [],
      n = [],
      s = [];
    function r() {
      (e = 0), (t.length = 0), (n.length = 0), (s.length = 0);
    }
    function a(d, f, p, g, x, m) {
      let h = i[e];
      return (
        h === void 0
          ? ((h = { id: d.id, object: d, geometry: f, material: p, groupOrder: g, renderOrder: d.renderOrder, z: x, group: m }), (i[e] = h))
          : ((h.id = d.id),
            (h.object = d),
            (h.geometry = f),
            (h.material = p),
            (h.groupOrder = g),
            (h.renderOrder = d.renderOrder),
            (h.z = x),
            (h.group = m)),
        e++,
        h
      );
    }
    function o(d, f, p, g, x, m) {
      let h = a(d, f, p, g, x, m);
      p.transmission > 0 ? n.push(h) : p.transparent === !0 ? s.push(h) : t.push(h);
    }
    function c(d, f, p, g, x, m) {
      let h = a(d, f, p, g, x, m);
      p.transmission > 0 ? n.unshift(h) : p.transparent === !0 ? s.unshift(h) : t.unshift(h);
    }
    function l(d, f) {
      t.length > 1 && t.sort(d || b1), n.length > 1 && n.sort(f || Rd), s.length > 1 && s.sort(f || Rd);
    }
    function u() {
      for (let d = e, f = i.length; d < f; d++) {
        let p = i[d];
        if (p.id === null) break;
        (p.id = null), (p.object = null), (p.geometry = null), (p.material = null), (p.group = null);
      }
    }
    return { opaque: t, transmissive: n, transparent: s, init: r, push: o, unshift: c, finish: u, sort: l };
  }
  function T1() {
    let i = new WeakMap();
    function e(n, s) {
      let r = i.get(n),
        a;
      return r === void 0 ? ((a = new Cd()), i.set(n, [a])) : s >= r.length ? ((a = new Cd()), r.push(a)) : (a = r[s]), a;
    }
    function t() {
      i = new WeakMap();
    }
    return { get: e, dispose: t };
  }
  function E1() {
    let i = {};
    return {
      get: function (e) {
        if (i[e.id] !== void 0) return i[e.id];
        let t;
        switch (e.type) {
          case "DirectionalLight":
            t = { direction: new L(), color: new $e() };
            break;
          case "SpotLight":
            t = { position: new L(), direction: new L(), color: new $e(), distance: 0, coneCos: 0, penumbraCos: 0, decay: 0 };
            break;
          case "PointLight":
            t = { position: new L(), color: new $e(), distance: 0, decay: 0 };
            break;
          case "HemisphereLight":
            t = { direction: new L(), skyColor: new $e(), groundColor: new $e() };
            break;
          case "RectAreaLight":
            t = { color: new $e(), position: new L(), halfWidth: new L(), halfHeight: new L() };
            break;
        }
        return (i[e.id] = t), t;
      },
    };
  }
  function w1() {
    let i = {};
    return {
      get: function (e) {
        if (i[e.id] !== void 0) return i[e.id];
        let t;
        switch (e.type) {
          case "DirectionalLight":
            t = { shadowIntensity: 1, shadowBias: 0, shadowNormalBias: 0, shadowRadius: 1, shadowMapSize: new Pe() };
            break;
          case "SpotLight":
            t = { shadowIntensity: 1, shadowBias: 0, shadowNormalBias: 0, shadowRadius: 1, shadowMapSize: new Pe() };
            break;
          case "PointLight":
            t = {
              shadowIntensity: 1,
              shadowBias: 0,
              shadowNormalBias: 0,
              shadowRadius: 1,
              shadowMapSize: new Pe(),
              shadowCameraNear: 1,
              shadowCameraFar: 1e3,
            };
            break;
        }
        return (i[e.id] = t), t;
      },
    };
  }
  var A1 = 0;
  function R1(i, e) {
    return (e.castShadow ? 2 : 0) - (i.castShadow ? 2 : 0) + (e.map ? 1 : 0) - (i.map ? 1 : 0);
  }
  function C1(i) {
    let e = new E1(),
      t = w1(),
      n = {
        version: 0,
        hash: {
          directionalLength: -1,
          pointLength: -1,
          spotLength: -1,
          rectAreaLength: -1,
          hemiLength: -1,
          numDirectionalShadows: -1,
          numPointShadows: -1,
          numSpotShadows: -1,
          numSpotMaps: -1,
          numLightProbes: -1,
        },
        ambient: [0, 0, 0],
        probe: [],
        directional: [],
        directionalShadow: [],
        directionalShadowMap: [],
        directionalShadowMatrix: [],
        spot: [],
        spotLightMap: [],
        spotShadow: [],
        spotShadowMap: [],
        spotLightMatrix: [],
        rectArea: [],
        rectAreaLTC1: null,
        rectAreaLTC2: null,
        point: [],
        pointShadow: [],
        pointShadowMap: [],
        pointShadowMatrix: [],
        hemi: [],
        numSpotLightShadowsWithMaps: 0,
        numLightProbes: 0,
      };
    for (let l = 0; l < 9; l++) n.probe.push(new L());
    let s = new L(),
      r = new at(),
      a = new at();
    function o(l) {
      let u = 0,
        d = 0,
        f = 0;
      for (let E = 0; E < 9; E++) n.probe[E].set(0, 0, 0);
      let p = 0,
        g = 0,
        x = 0,
        m = 0,
        h = 0,
        v = 0,
        T = 0,
        y = 0,
        P = 0,
        C = 0,
        I = 0;
      l.sort(R1);
      for (let E = 0, S = l.length; E < S; E++) {
        let O = l[E],
          z = O.color,
          D = O.intensity,
          $ = O.distance,
          oe = O.shadow && O.shadow.map ? O.shadow.map.texture : null;
        if (O.isAmbientLight) (u += z.r * D), (d += z.g * D), (f += z.b * D);
        else if (O.isLightProbe) {
          for (let ne = 0; ne < 9; ne++) n.probe[ne].addScaledVector(O.sh.coefficients[ne], D);
          I++;
        } else if (O.isDirectionalLight) {
          let ne = e.get(O);
          if ((ne.color.copy(O.color).multiplyScalar(O.intensity), O.castShadow)) {
            let he = O.shadow,
              J = t.get(O);
            (J.shadowIntensity = he.intensity),
              (J.shadowBias = he.bias),
              (J.shadowNormalBias = he.normalBias),
              (J.shadowRadius = he.radius),
              (J.shadowMapSize = he.mapSize),
              (n.directionalShadow[p] = J),
              (n.directionalShadowMap[p] = oe),
              (n.directionalShadowMatrix[p] = O.shadow.matrix),
              v++;
          }
          (n.directional[p] = ne), p++;
        } else if (O.isSpotLight) {
          let ne = e.get(O);
          ne.position.setFromMatrixPosition(O.matrixWorld),
            ne.color.copy(z).multiplyScalar(D),
            (ne.distance = $),
            (ne.coneCos = Math.cos(O.angle)),
            (ne.penumbraCos = Math.cos(O.angle * (1 - O.penumbra))),
            (ne.decay = O.decay),
            (n.spot[x] = ne);
          let he = O.shadow;
          if (
            (O.map && ((n.spotLightMap[P] = O.map), P++, he.updateMatrices(O), O.castShadow && C++),
            (n.spotLightMatrix[x] = he.matrix),
            O.castShadow)
          ) {
            let J = t.get(O);
            (J.shadowIntensity = he.intensity),
              (J.shadowBias = he.bias),
              (J.shadowNormalBias = he.normalBias),
              (J.shadowRadius = he.radius),
              (J.shadowMapSize = he.mapSize),
              (n.spotShadow[x] = J),
              (n.spotShadowMap[x] = oe),
              y++;
          }
          x++;
        } else if (O.isRectAreaLight) {
          let ne = e.get(O);
          ne.color.copy(z).multiplyScalar(D),
            ne.halfWidth.set(O.width * 0.5, 0, 0),
            ne.halfHeight.set(0, O.height * 0.5, 0),
            (n.rectArea[m] = ne),
            m++;
        } else if (O.isPointLight) {
          let ne = e.get(O);
          if ((ne.color.copy(O.color).multiplyScalar(O.intensity), (ne.distance = O.distance), (ne.decay = O.decay), O.castShadow)) {
            let he = O.shadow,
              J = t.get(O);
            (J.shadowIntensity = he.intensity),
              (J.shadowBias = he.bias),
              (J.shadowNormalBias = he.normalBias),
              (J.shadowRadius = he.radius),
              (J.shadowMapSize = he.mapSize),
              (J.shadowCameraNear = he.camera.near),
              (J.shadowCameraFar = he.camera.far),
              (n.pointShadow[g] = J),
              (n.pointShadowMap[g] = oe),
              (n.pointShadowMatrix[g] = O.shadow.matrix),
              T++;
          }
          (n.point[g] = ne), g++;
        } else if (O.isHemisphereLight) {
          let ne = e.get(O);
          ne.skyColor.copy(O.color).multiplyScalar(D), ne.groundColor.copy(O.groundColor).multiplyScalar(D), (n.hemi[h] = ne), h++;
        }
      }
      m > 0 &&
        (i.has("OES_texture_float_linear") === !0
          ? ((n.rectAreaLTC1 = Fe.LTC_FLOAT_1), (n.rectAreaLTC2 = Fe.LTC_FLOAT_2))
          : ((n.rectAreaLTC1 = Fe.LTC_HALF_1), (n.rectAreaLTC2 = Fe.LTC_HALF_2))),
        (n.ambient[0] = u),
        (n.ambient[1] = d),
        (n.ambient[2] = f);
      let N = n.hash;
      (N.directionalLength !== p ||
        N.pointLength !== g ||
        N.spotLength !== x ||
        N.rectAreaLength !== m ||
        N.hemiLength !== h ||
        N.numDirectionalShadows !== v ||
        N.numPointShadows !== T ||
        N.numSpotShadows !== y ||
        N.numSpotMaps !== P ||
        N.numLightProbes !== I) &&
        ((n.directional.length = p),
        (n.spot.length = x),
        (n.rectArea.length = m),
        (n.point.length = g),
        (n.hemi.length = h),
        (n.directionalShadow.length = v),
        (n.directionalShadowMap.length = v),
        (n.pointShadow.length = T),
        (n.pointShadowMap.length = T),
        (n.spotShadow.length = y),
        (n.spotShadowMap.length = y),
        (n.directionalShadowMatrix.length = v),
        (n.pointShadowMatrix.length = T),
        (n.spotLightMatrix.length = y + P - C),
        (n.spotLightMap.length = P),
        (n.numSpotLightShadowsWithMaps = C),
        (n.numLightProbes = I),
        (N.directionalLength = p),
        (N.pointLength = g),
        (N.spotLength = x),
        (N.rectAreaLength = m),
        (N.hemiLength = h),
        (N.numDirectionalShadows = v),
        (N.numPointShadows = T),
        (N.numSpotShadows = y),
        (N.numSpotMaps = P),
        (N.numLightProbes = I),
        (n.version = A1++));
    }
    function c(l, u) {
      let d = 0,
        f = 0,
        p = 0,
        g = 0,
        x = 0,
        m = u.matrixWorldInverse;
      for (let h = 0, v = l.length; h < v; h++) {
        let T = l[h];
        if (T.isDirectionalLight) {
          let y = n.directional[d];
          y.direction.setFromMatrixPosition(T.matrixWorld),
            s.setFromMatrixPosition(T.target.matrixWorld),
            y.direction.sub(s),
            y.direction.transformDirection(m),
            d++;
        } else if (T.isSpotLight) {
          let y = n.spot[p];
          y.position.setFromMatrixPosition(T.matrixWorld),
            y.position.applyMatrix4(m),
            y.direction.setFromMatrixPosition(T.matrixWorld),
            s.setFromMatrixPosition(T.target.matrixWorld),
            y.direction.sub(s),
            y.direction.transformDirection(m),
            p++;
        } else if (T.isRectAreaLight) {
          let y = n.rectArea[g];
          y.position.setFromMatrixPosition(T.matrixWorld),
            y.position.applyMatrix4(m),
            a.identity(),
            r.copy(T.matrixWorld),
            r.premultiply(m),
            a.extractRotation(r),
            y.halfWidth.set(T.width * 0.5, 0, 0),
            y.halfHeight.set(0, T.height * 0.5, 0),
            y.halfWidth.applyMatrix4(a),
            y.halfHeight.applyMatrix4(a),
            g++;
        } else if (T.isPointLight) {
          let y = n.point[f];
          y.position.setFromMatrixPosition(T.matrixWorld), y.position.applyMatrix4(m), f++;
        } else if (T.isHemisphereLight) {
          let y = n.hemi[x];
          y.direction.setFromMatrixPosition(T.matrixWorld), y.direction.transformDirection(m), x++;
        }
      }
    }
    return { setup: o, setupView: c, state: n };
  }
  function Pd(i) {
    let e = new C1(i),
      t = [],
      n = [];
    function s(u) {
      (l.camera = u), (t.length = 0), (n.length = 0);
    }
    function r(u) {
      t.push(u);
    }
    function a(u) {
      n.push(u);
    }
    function o() {
      e.setup(t);
    }
    function c(u) {
      e.setupView(t, u);
    }
    let l = { lightsArray: t, shadowsArray: n, camera: null, lights: e, transmissionRenderTarget: {} };
    return { init: s, state: l, setupLights: o, setupLightsView: c, pushLight: r, pushShadow: a };
  }
  function P1(i) {
    let e = new WeakMap();
    function t(s, r = 0) {
      let a = e.get(s),
        o;
      return a === void 0 ? ((o = new Pd(i)), e.set(s, [o])) : r >= a.length ? ((o = new Pd(i)), a.push(o)) : (o = a[r]), o;
    }
    function n() {
      e = new WeakMap();
    }
    return { get: t, dispose: n };
  }
  var I1 = `void main() {
	gl_Position = vec4( position, 1.0 );
}`,
    F1 = `uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;
  function L1(i, e, t) {
    let n = new Zs(),
      s = new Pe(),
      r = new Pe(),
      a = new ft(),
      o = new Eo({ depthPacking: Yu }),
      c = new wo(),
      l = {},
      u = t.maxTextureSize,
      d = { [Ln]: Zt, [Zt]: Ln, [sn]: sn },
      f = new pn({
        defines: { VSM_SAMPLES: 8 },
        uniforms: { shadow_pass: { value: null }, resolution: { value: new Pe() }, radius: { value: 4 } },
        vertexShader: I1,
        fragmentShader: F1,
      }),
      p = f.clone();
    p.defines.HORIZONTAL_PASS = 1;
    let g = new Wt();
    g.setAttribute("position", new qt(new Float32Array([-1, -1, 0.5, 3, -1, 0.5, -1, 3, 0.5]), 3));
    let x = new _t(g, f),
      m = this;
    (this.enabled = !1), (this.autoUpdate = !0), (this.needsUpdate = !1), (this.type = kc);
    let h = this.type;
    this.render = function (C, I, N) {
      if (m.enabled === !1 || (m.autoUpdate === !1 && m.needsUpdate === !1) || C.length === 0) return;
      let E = i.getRenderTarget(),
        S = i.getActiveCubeFace(),
        O = i.getActiveMipmapLevel(),
        z = i.state;
      z.setBlending(ui),
        z.buffers.depth.getReversed() === !0 ? z.buffers.color.setClear(0, 0, 0, 0) : z.buffers.color.setClear(1, 1, 1, 1),
        z.buffers.depth.setTest(!0),
        z.setScissorTest(!1);
      let D = h !== Yn && this.type === Yn,
        $ = h === Yn && this.type !== Yn;
      for (let oe = 0, ne = C.length; oe < ne; oe++) {
        let he = C[oe],
          J = he.shadow;
        if (J === void 0) {
          console.warn("THREE.WebGLShadowMap:", he, "has no shadow.");
          continue;
        }
        if (J.autoUpdate === !1 && J.needsUpdate === !1) continue;
        s.copy(J.mapSize);
        let Ce = J.getFrameExtents();
        if (
          (s.multiply(Ce),
          r.copy(J.mapSize),
          (s.x > u || s.y > u) &&
            (s.x > u && ((r.x = Math.floor(u / Ce.x)), (s.x = r.x * Ce.x), (J.mapSize.x = r.x)),
            s.y > u && ((r.y = Math.floor(u / Ce.y)), (s.y = r.y * Ce.y), (J.mapSize.y = r.y))),
          J.map === null || D === !0 || $ === !0)
        ) {
          let Le = this.type !== Yn ? { minFilter: cn, magFilter: cn } : {};
          J.map !== null && J.map.dispose(),
            (J.map = new Xn(s.x, s.y, Le)),
            (J.map.texture.name = he.name + ".shadowMap"),
            J.camera.updateProjectionMatrix();
        }
        i.setRenderTarget(J.map), i.clear();
        let xe = J.getViewportCount();
        for (let Le = 0; Le < xe; Le++) {
          let je = J.getViewport(Le);
          a.set(r.x * je.x, r.y * je.y, r.x * je.z, r.y * je.w),
            z.viewport(a),
            J.updateMatrices(he, Le),
            (n = J.getFrustum()),
            y(I, N, J.camera, he, this.type);
        }
        J.isPointLightShadow !== !0 && this.type === Yn && v(J, N), (J.needsUpdate = !1);
      }
      (h = this.type), (m.needsUpdate = !1), i.setRenderTarget(E, S, O);
    };
    function v(C, I) {
      let N = e.update(x);
      f.defines.VSM_SAMPLES !== C.blurSamples &&
        ((f.defines.VSM_SAMPLES = C.blurSamples), (p.defines.VSM_SAMPLES = C.blurSamples), (f.needsUpdate = !0), (p.needsUpdate = !0)),
        C.mapPass === null && (C.mapPass = new Xn(s.x, s.y)),
        (f.uniforms.shadow_pass.value = C.map.texture),
        (f.uniforms.resolution.value = C.mapSize),
        (f.uniforms.radius.value = C.radius),
        i.setRenderTarget(C.mapPass),
        i.clear(),
        i.renderBufferDirect(I, null, N, f, x, null),
        (p.uniforms.shadow_pass.value = C.mapPass.texture),
        (p.uniforms.resolution.value = C.mapSize),
        (p.uniforms.radius.value = C.radius),
        i.setRenderTarget(C.map),
        i.clear(),
        i.renderBufferDirect(I, null, N, p, x, null);
    }
    function T(C, I, N, E) {
      let S = null,
        O = N.isPointLight === !0 ? C.customDistanceMaterial : C.customDepthMaterial;
      if (O !== void 0) S = O;
      else if (
        ((S = N.isPointLight === !0 ? c : o),
        (i.localClippingEnabled && I.clipShadows === !0 && Array.isArray(I.clippingPlanes) && I.clippingPlanes.length !== 0) ||
          (I.displacementMap && I.displacementScale !== 0) ||
          (I.alphaMap && I.alphaTest > 0) ||
          (I.map && I.alphaTest > 0) ||
          I.alphaToCoverage === !0)
      ) {
        let z = S.uuid,
          D = I.uuid,
          $ = l[z];
        $ === void 0 && (($ = {}), (l[z] = $));
        let oe = $[D];
        oe === void 0 && ((oe = S.clone()), ($[D] = oe), I.addEventListener("dispose", P)), (S = oe);
      }
      if (
        ((S.visible = I.visible),
        (S.wireframe = I.wireframe),
        E === Yn ? (S.side = I.shadowSide !== null ? I.shadowSide : I.side) : (S.side = I.shadowSide !== null ? I.shadowSide : d[I.side]),
        (S.alphaMap = I.alphaMap),
        (S.alphaTest = I.alphaToCoverage === !0 ? 0.5 : I.alphaTest),
        (S.map = I.map),
        (S.clipShadows = I.clipShadows),
        (S.clippingPlanes = I.clippingPlanes),
        (S.clipIntersection = I.clipIntersection),
        (S.displacementMap = I.displacementMap),
        (S.displacementScale = I.displacementScale),
        (S.displacementBias = I.displacementBias),
        (S.wireframeLinewidth = I.wireframeLinewidth),
        (S.linewidth = I.linewidth),
        N.isPointLight === !0 && S.isMeshDistanceMaterial === !0)
      ) {
        let z = i.properties.get(S);
        z.light = N;
      }
      return S;
    }
    function y(C, I, N, E, S) {
      if (C.visible === !1) return;
      if (
        C.layers.test(I.layers) &&
        (C.isMesh || C.isLine || C.isPoints) &&
        (C.castShadow || (C.receiveShadow && S === Yn)) &&
        (!C.frustumCulled || n.intersectsObject(C))
      ) {
        C.modelViewMatrix.multiplyMatrices(N.matrixWorldInverse, C.matrixWorld);
        let D = e.update(C),
          $ = C.material;
        if (Array.isArray($)) {
          let oe = D.groups;
          for (let ne = 0, he = oe.length; ne < he; ne++) {
            let J = oe[ne],
              Ce = $[J.materialIndex];
            if (Ce && Ce.visible) {
              let xe = T(C, Ce, E, S);
              C.onBeforeShadow(i, C, I, N, D, xe, J), i.renderBufferDirect(N, null, D, xe, C, J), C.onAfterShadow(i, C, I, N, D, xe, J);
            }
          }
        } else if ($.visible) {
          let oe = T(C, $, E, S);
          C.onBeforeShadow(i, C, I, N, D, oe, null),
            i.renderBufferDirect(N, null, D, oe, C, null),
            C.onAfterShadow(i, C, I, N, D, oe, null);
        }
      }
      let z = C.children;
      for (let D = 0, $ = z.length; D < $; D++) y(z[D], I, N, E, S);
    }
    function P(C) {
      C.target.removeEventListener("dispose", P);
      for (let N in l) {
        let E = l[N],
          S = C.target.uuid;
        S in E && (E[S].dispose(), delete E[S]);
      }
    }
  }
  var D1 = { [zo]: ko, [Vo]: Wo, [Ho]: Xo, [Zi]: Go, [ko]: zo, [Wo]: Vo, [Xo]: Ho, [Go]: Zi };
  function U1(i, e) {
    function t() {
      let B = !1,
        ge = new ft(),
        Me = null,
        Oe = new ft(0, 0, 0, 0);
      return {
        setMask: function (_e) {
          Me !== _e && !B && (i.colorMask(_e, _e, _e, _e), (Me = _e));
        },
        setLocked: function (_e) {
          B = _e;
        },
        setClear: function (_e, ae, Be, Je, mt) {
          mt === !0 && ((_e *= Je), (ae *= Je), (Be *= Je)),
            ge.set(_e, ae, Be, Je),
            Oe.equals(ge) === !1 && (i.clearColor(_e, ae, Be, Je), Oe.copy(ge));
        },
        reset: function () {
          (B = !1), (Me = null), Oe.set(-1, 0, 0, 0);
        },
      };
    }
    function n() {
      let B = !1,
        ge = !1,
        Me = null,
        Oe = null,
        _e = null;
      return {
        setReversed: function (ae) {
          if (ge !== ae) {
            let Be = e.get("EXT_clip_control");
            ae
              ? Be.clipControlEXT(Be.LOWER_LEFT_EXT, Be.ZERO_TO_ONE_EXT)
              : Be.clipControlEXT(Be.LOWER_LEFT_EXT, Be.NEGATIVE_ONE_TO_ONE_EXT),
              (ge = ae);
            let Je = _e;
            (_e = null), this.setClear(Je);
          }
        },
        getReversed: function () {
          return ge;
        },
        setTest: function (ae) {
          ae ? re(i.DEPTH_TEST) : ue(i.DEPTH_TEST);
        },
        setMask: function (ae) {
          Me !== ae && !B && (i.depthMask(ae), (Me = ae));
        },
        setFunc: function (ae) {
          if ((ge && (ae = D1[ae]), Oe !== ae)) {
            switch (ae) {
              case zo:
                i.depthFunc(i.NEVER);
                break;
              case ko:
                i.depthFunc(i.ALWAYS);
                break;
              case Vo:
                i.depthFunc(i.LESS);
                break;
              case Zi:
                i.depthFunc(i.LEQUAL);
                break;
              case Ho:
                i.depthFunc(i.EQUAL);
                break;
              case Go:
                i.depthFunc(i.GEQUAL);
                break;
              case Wo:
                i.depthFunc(i.GREATER);
                break;
              case Xo:
                i.depthFunc(i.NOTEQUAL);
                break;
              default:
                i.depthFunc(i.LEQUAL);
            }
            Oe = ae;
          }
        },
        setLocked: function (ae) {
          B = ae;
        },
        setClear: function (ae) {
          _e !== ae && (ge && (ae = 1 - ae), i.clearDepth(ae), (_e = ae));
        },
        reset: function () {
          (B = !1), (Me = null), (Oe = null), (_e = null), (ge = !1);
        },
      };
    }
    function s() {
      let B = !1,
        ge = null,
        Me = null,
        Oe = null,
        _e = null,
        ae = null,
        Be = null,
        Je = null,
        mt = null;
      return {
        setTest: function (tt) {
          B || (tt ? re(i.STENCIL_TEST) : ue(i.STENCIL_TEST));
        },
        setMask: function (tt) {
          ge !== tt && !B && (i.stencilMask(tt), (ge = tt));
        },
        setFunc: function (tt, Et, xn) {
          (Me !== tt || Oe !== Et || _e !== xn) && (i.stencilFunc(tt, Et, xn), (Me = tt), (Oe = Et), (_e = xn));
        },
        setOp: function (tt, Et, xn) {
          (ae !== tt || Be !== Et || Je !== xn) && (i.stencilOp(tt, Et, xn), (ae = tt), (Be = Et), (Je = xn));
        },
        setLocked: function (tt) {
          B = tt;
        },
        setClear: function (tt) {
          mt !== tt && (i.clearStencil(tt), (mt = tt));
        },
        reset: function () {
          (B = !1), (ge = null), (Me = null), (Oe = null), (_e = null), (ae = null), (Be = null), (Je = null), (mt = null);
        },
      };
    }
    let r = new t(),
      a = new n(),
      o = new s(),
      c = new WeakMap(),
      l = new WeakMap(),
      u = {},
      d = {},
      f = new WeakMap(),
      p = [],
      g = null,
      x = !1,
      m = null,
      h = null,
      v = null,
      T = null,
      y = null,
      P = null,
      C = null,
      I = new $e(0, 0, 0),
      N = 0,
      E = !1,
      S = null,
      O = null,
      z = null,
      D = null,
      $ = null,
      oe = i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),
      ne = !1,
      he = 0,
      J = i.getParameter(i.VERSION);
    J.indexOf("WebGL") !== -1
      ? ((he = parseFloat(/^WebGL (\d)/.exec(J)[1])), (ne = he >= 1))
      : J.indexOf("OpenGL ES") !== -1 && ((he = parseFloat(/^OpenGL ES (\d)/.exec(J)[1])), (ne = he >= 2));
    let Ce = null,
      xe = {},
      Le = i.getParameter(i.SCISSOR_BOX),
      je = i.getParameter(i.VIEWPORT),
      rt = new ft().fromArray(Le),
      et = new ft().fromArray(je);
    function ee(B, ge, Me, Oe) {
      let _e = new Uint8Array(4),
        ae = i.createTexture();
      i.bindTexture(B, ae), i.texParameteri(B, i.TEXTURE_MIN_FILTER, i.NEAREST), i.texParameteri(B, i.TEXTURE_MAG_FILTER, i.NEAREST);
      for (let Be = 0; Be < Me; Be++)
        B === i.TEXTURE_3D || B === i.TEXTURE_2D_ARRAY
          ? i.texImage3D(ge, 0, i.RGBA, 1, 1, Oe, 0, i.RGBA, i.UNSIGNED_BYTE, _e)
          : i.texImage2D(ge + Be, 0, i.RGBA, 1, 1, 0, i.RGBA, i.UNSIGNED_BYTE, _e);
      return ae;
    }
    let j = {};
    (j[i.TEXTURE_2D] = ee(i.TEXTURE_2D, i.TEXTURE_2D, 1)),
      (j[i.TEXTURE_CUBE_MAP] = ee(i.TEXTURE_CUBE_MAP, i.TEXTURE_CUBE_MAP_POSITIVE_X, 6)),
      (j[i.TEXTURE_2D_ARRAY] = ee(i.TEXTURE_2D_ARRAY, i.TEXTURE_2D_ARRAY, 1, 1)),
      (j[i.TEXTURE_3D] = ee(i.TEXTURE_3D, i.TEXTURE_3D, 1, 1)),
      r.setClear(0, 0, 0, 1),
      a.setClear(1),
      o.setClear(0),
      re(i.DEPTH_TEST),
      a.setFunc(Zi),
      q(!1),
      Y(zc),
      re(i.CULL_FACE),
      X(ui);
    function re(B) {
      u[B] !== !0 && (i.enable(B), (u[B] = !0));
    }
    function ue(B) {
      u[B] !== !1 && (i.disable(B), (u[B] = !1));
    }
    function Xe(B, ge) {
      return d[B] !== ge
        ? (i.bindFramebuffer(B, ge),
          (d[B] = ge),
          B === i.DRAW_FRAMEBUFFER && (d[i.FRAMEBUFFER] = ge),
          B === i.FRAMEBUFFER && (d[i.DRAW_FRAMEBUFFER] = ge),
          !0)
        : !1;
    }
    function De(B, ge) {
      let Me = p,
        Oe = !1;
      if (B) {
        (Me = f.get(ge)), Me === void 0 && ((Me = []), f.set(ge, Me));
        let _e = B.textures;
        if (Me.length !== _e.length || Me[0] !== i.COLOR_ATTACHMENT0) {
          for (let ae = 0, Be = _e.length; ae < Be; ae++) Me[ae] = i.COLOR_ATTACHMENT0 + ae;
          (Me.length = _e.length), (Oe = !0);
        }
      } else Me[0] !== i.BACK && ((Me[0] = i.BACK), (Oe = !0));
      Oe && i.drawBuffers(Me);
    }
    function k(B) {
      return g !== B ? (i.useProgram(B), (g = B), !0) : !1;
    }
    let V = { [Ai]: i.FUNC_ADD, [yu]: i.FUNC_SUBTRACT, [vu]: i.FUNC_REVERSE_SUBTRACT };
    (V[Mu] = i.MIN), (V[Su] = i.MAX);
    let b = {
      [bu]: i.ZERO,
      [Tu]: i.ONE,
      [Eu]: i.SRC_COLOR,
      [no]: i.SRC_ALPHA,
      [Iu]: i.SRC_ALPHA_SATURATE,
      [Cu]: i.DST_COLOR,
      [Au]: i.DST_ALPHA,
      [wu]: i.ONE_MINUS_SRC_COLOR,
      [io]: i.ONE_MINUS_SRC_ALPHA,
      [Pu]: i.ONE_MINUS_DST_COLOR,
      [Ru]: i.ONE_MINUS_DST_ALPHA,
      [Fu]: i.CONSTANT_COLOR,
      [Lu]: i.ONE_MINUS_CONSTANT_COLOR,
      [Du]: i.CONSTANT_ALPHA,
      [Uu]: i.ONE_MINUS_CONSTANT_ALPHA,
    };
    function X(B, ge, Me, Oe, _e, ae, Be, Je, mt, tt) {
      if (B === ui) {
        x === !0 && (ue(i.BLEND), (x = !1));
        return;
      }
      if ((x === !1 && (re(i.BLEND), (x = !0)), B !== xu)) {
        if (B !== m || tt !== E) {
          if (((h !== Ai || y !== Ai) && (i.blendEquation(i.FUNC_ADD), (h = Ai), (y = Ai)), tt))
            switch (B) {
              case oi:
                i.blendFuncSeparate(i.ONE, i.ONE_MINUS_SRC_ALPHA, i.ONE, i.ONE_MINUS_SRC_ALPHA);
                break;
              case di:
                i.blendFunc(i.ONE, i.ONE);
                break;
              case Vc:
                i.blendFuncSeparate(i.ZERO, i.ONE_MINUS_SRC_COLOR, i.ZERO, i.ONE);
                break;
              case Hc:
                i.blendFuncSeparate(i.DST_COLOR, i.ONE_MINUS_SRC_ALPHA, i.ZERO, i.ONE);
                break;
              default:
                console.error("THREE.WebGLState: Invalid blending: ", B);
                break;
            }
          else
            switch (B) {
              case oi:
                i.blendFuncSeparate(i.SRC_ALPHA, i.ONE_MINUS_SRC_ALPHA, i.ONE, i.ONE_MINUS_SRC_ALPHA);
                break;
              case di:
                i.blendFuncSeparate(i.SRC_ALPHA, i.ONE, i.ONE, i.ONE);
                break;
              case Vc:
                console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");
                break;
              case Hc:
                console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");
                break;
              default:
                console.error("THREE.WebGLState: Invalid blending: ", B);
                break;
            }
          (v = null), (T = null), (P = null), (C = null), I.set(0, 0, 0), (N = 0), (m = B), (E = tt);
        }
        return;
      }
      (_e = _e || ge),
        (ae = ae || Me),
        (Be = Be || Oe),
        (ge !== h || _e !== y) && (i.blendEquationSeparate(V[ge], V[_e]), (h = ge), (y = _e)),
        (Me !== v || Oe !== T || ae !== P || Be !== C) &&
          (i.blendFuncSeparate(b[Me], b[Oe], b[ae], b[Be]), (v = Me), (T = Oe), (P = ae), (C = Be)),
        (Je.equals(I) === !1 || mt !== N) && (i.blendColor(Je.r, Je.g, Je.b, mt), I.copy(Je), (N = mt)),
        (m = B),
        (E = !1);
    }
    function Q(B, ge) {
      B.side === sn ? ue(i.CULL_FACE) : re(i.CULL_FACE);
      let Me = B.side === Zt;
      ge && (Me = !Me),
        q(Me),
        B.blending === oi && B.transparent === !1
          ? X(ui)
          : X(
              B.blending,
              B.blendEquation,
              B.blendSrc,
              B.blendDst,
              B.blendEquationAlpha,
              B.blendSrcAlpha,
              B.blendDstAlpha,
              B.blendColor,
              B.blendAlpha,
              B.premultipliedAlpha,
            ),
        a.setFunc(B.depthFunc),
        a.setTest(B.depthTest),
        a.setMask(B.depthWrite),
        r.setMask(B.colorWrite);
      let Oe = B.stencilWrite;
      o.setTest(Oe),
        Oe &&
          (o.setMask(B.stencilWriteMask),
          o.setFunc(B.stencilFunc, B.stencilRef, B.stencilFuncMask),
          o.setOp(B.stencilFail, B.stencilZFail, B.stencilZPass)),
        ce(B.polygonOffset, B.polygonOffsetFactor, B.polygonOffsetUnits),
        B.alphaToCoverage === !0 ? re(i.SAMPLE_ALPHA_TO_COVERAGE) : ue(i.SAMPLE_ALPHA_TO_COVERAGE);
    }
    function q(B) {
      S !== B && (B ? i.frontFace(i.CW) : i.frontFace(i.CCW), (S = B));
    }
    function Y(B) {
      B !== gu
        ? (re(i.CULL_FACE), B !== O && (B === zc ? i.cullFace(i.BACK) : B === _u ? i.cullFace(i.FRONT) : i.cullFace(i.FRONT_AND_BACK)))
        : ue(i.CULL_FACE),
        (O = B);
    }
    function le(B) {
      B !== z && (ne && i.lineWidth(B), (z = B));
    }
    function ce(B, ge, Me) {
      B ? (re(i.POLYGON_OFFSET_FILL), (D !== ge || $ !== Me) && (i.polygonOffset(ge, Me), (D = ge), ($ = Me))) : ue(i.POLYGON_OFFSET_FILL);
    }
    function de(B) {
      B ? re(i.SCISSOR_TEST) : ue(i.SCISSOR_TEST);
    }
    function ze(B) {
      B === void 0 && (B = i.TEXTURE0 + oe - 1), Ce !== B && (i.activeTexture(B), (Ce = B));
    }
    function Ne(B, ge, Me) {
      Me === void 0 && (Ce === null ? (Me = i.TEXTURE0 + oe - 1) : (Me = Ce));
      let Oe = xe[Me];
      Oe === void 0 && ((Oe = { type: void 0, texture: void 0 }), (xe[Me] = Oe)),
        (Oe.type !== B || Oe.texture !== ge) &&
          (Ce !== Me && (i.activeTexture(Me), (Ce = Me)), i.bindTexture(B, ge || j[B]), (Oe.type = B), (Oe.texture = ge));
    }
    function A() {
      let B = xe[Ce];
      B !== void 0 && B.type !== void 0 && (i.bindTexture(B.type, null), (B.type = void 0), (B.texture = void 0));
    }
    function _() {
      try {
        i.compressedTexImage2D(...arguments);
      } catch (B) {
        console.error("THREE.WebGLState:", B);
      }
    }
    function H() {
      try {
        i.compressedTexImage3D(...arguments);
      } catch (B) {
        console.error("THREE.WebGLState:", B);
      }
    }
    function ie() {
      try {
        i.texSubImage2D(...arguments);
      } catch (B) {
        console.error("THREE.WebGLState:", B);
      }
    }
    function fe() {
      try {
        i.texSubImage3D(...arguments);
      } catch (B) {
        console.error("THREE.WebGLState:", B);
      }
    }
    function se() {
      try {
        i.compressedTexSubImage2D(...arguments);
      } catch (B) {
        console.error("THREE.WebGLState:", B);
      }
    }
    function He() {
      try {
        i.compressedTexSubImage3D(...arguments);
      } catch (B) {
        console.error("THREE.WebGLState:", B);
      }
    }
    function Te() {
      try {
        i.texStorage2D(...arguments);
      } catch (B) {
        console.error("THREE.WebGLState:", B);
      }
    }
    function Se() {
      try {
        i.texStorage3D(...arguments);
      } catch (B) {
        console.error("THREE.WebGLState:", B);
      }
    }
    function ke() {
      try {
        i.texImage2D(...arguments);
      } catch (B) {
        console.error("THREE.WebGLState:", B);
      }
    }
    function ve() {
      try {
        i.texImage3D(...arguments);
      } catch (B) {
        console.error("THREE.WebGLState:", B);
      }
    }
    function Ie(B) {
      rt.equals(B) === !1 && (i.scissor(B.x, B.y, B.z, B.w), rt.copy(B));
    }
    function We(B) {
      et.equals(B) === !1 && (i.viewport(B.x, B.y, B.z, B.w), et.copy(B));
    }
    function Ee(B, ge) {
      let Me = l.get(ge);
      Me === void 0 && ((Me = new WeakMap()), l.set(ge, Me));
      let Oe = Me.get(B);
      Oe === void 0 && ((Oe = i.getUniformBlockIndex(ge, B.name)), Me.set(B, Oe));
    }
    function Re(B, ge) {
      let Oe = l.get(ge).get(B);
      c.get(ge) !== Oe && (i.uniformBlockBinding(ge, Oe, B.__bindingPointIndex), c.set(ge, Oe));
    }
    function Ge() {
      i.disable(i.BLEND),
        i.disable(i.CULL_FACE),
        i.disable(i.DEPTH_TEST),
        i.disable(i.POLYGON_OFFSET_FILL),
        i.disable(i.SCISSOR_TEST),
        i.disable(i.STENCIL_TEST),
        i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),
        i.blendEquation(i.FUNC_ADD),
        i.blendFunc(i.ONE, i.ZERO),
        i.blendFuncSeparate(i.ONE, i.ZERO, i.ONE, i.ZERO),
        i.blendColor(0, 0, 0, 0),
        i.colorMask(!0, !0, !0, !0),
        i.clearColor(0, 0, 0, 0),
        i.depthMask(!0),
        i.depthFunc(i.LESS),
        a.setReversed(!1),
        i.clearDepth(1),
        i.stencilMask(4294967295),
        i.stencilFunc(i.ALWAYS, 0, 4294967295),
        i.stencilOp(i.KEEP, i.KEEP, i.KEEP),
        i.clearStencil(0),
        i.cullFace(i.BACK),
        i.frontFace(i.CCW),
        i.polygonOffset(0, 0),
        i.activeTexture(i.TEXTURE0),
        i.bindFramebuffer(i.FRAMEBUFFER, null),
        i.bindFramebuffer(i.DRAW_FRAMEBUFFER, null),
        i.bindFramebuffer(i.READ_FRAMEBUFFER, null),
        i.useProgram(null),
        i.lineWidth(1),
        i.scissor(0, 0, i.canvas.width, i.canvas.height),
        i.viewport(0, 0, i.canvas.width, i.canvas.height),
        (u = {}),
        (Ce = null),
        (xe = {}),
        (d = {}),
        (f = new WeakMap()),
        (p = []),
        (g = null),
        (x = !1),
        (m = null),
        (h = null),
        (v = null),
        (T = null),
        (y = null),
        (P = null),
        (C = null),
        (I = new $e(0, 0, 0)),
        (N = 0),
        (E = !1),
        (S = null),
        (O = null),
        (z = null),
        (D = null),
        ($ = null),
        rt.set(0, 0, i.canvas.width, i.canvas.height),
        et.set(0, 0, i.canvas.width, i.canvas.height),
        r.reset(),
        a.reset(),
        o.reset();
    }
    return {
      buffers: { color: r, depth: a, stencil: o },
      enable: re,
      disable: ue,
      bindFramebuffer: Xe,
      drawBuffers: De,
      useProgram: k,
      setBlending: X,
      setMaterial: Q,
      setFlipSided: q,
      setCullFace: Y,
      setLineWidth: le,
      setPolygonOffset: ce,
      setScissorTest: de,
      activeTexture: ze,
      bindTexture: Ne,
      unbindTexture: A,
      compressedTexImage2D: _,
      compressedTexImage3D: H,
      texImage2D: ke,
      texImage3D: ve,
      updateUBOMapping: Ee,
      uniformBlockBinding: Re,
      texStorage2D: Te,
      texStorage3D: Se,
      texSubImage2D: ie,
      texSubImage3D: fe,
      compressedTexSubImage2D: se,
      compressedTexSubImage3D: He,
      scissor: Ie,
      viewport: We,
      reset: Ge,
    };
  }
  function N1(i, e, t, n, s, r, a) {
    let o = e.has("WEBGL_multisampled_render_to_texture") ? e.get("WEBGL_multisampled_render_to_texture") : null,
      c = typeof navigator > "u" ? !1 : /OculusBrowser/g.test(navigator.userAgent),
      l = new Pe(),
      u = new WeakMap(),
      d,
      f = new WeakMap(),
      p = !1;
    try {
      p = typeof OffscreenCanvas < "u" && new OffscreenCanvas(1, 1).getContext("2d") !== null;
    } catch {}
    function g(A, _) {
      return p ? new OffscreenCanvas(A, _) : Hs("canvas");
    }
    function x(A, _, H) {
      let ie = 1,
        fe = Ne(A);
      if (((fe.width > H || fe.height > H) && (ie = H / Math.max(fe.width, fe.height)), ie < 1))
        if (
          (typeof HTMLImageElement < "u" && A instanceof HTMLImageElement) ||
          (typeof HTMLCanvasElement < "u" && A instanceof HTMLCanvasElement) ||
          (typeof ImageBitmap < "u" && A instanceof ImageBitmap) ||
          (typeof VideoFrame < "u" && A instanceof VideoFrame)
        ) {
          let se = Math.floor(ie * fe.width),
            He = Math.floor(ie * fe.height);
          d === void 0 && (d = g(se, He));
          let Te = _ ? g(se, He) : d;
          return (
            (Te.width = se),
            (Te.height = He),
            Te.getContext("2d").drawImage(A, 0, 0, se, He),
            console.warn(
              "THREE.WebGLRenderer: Texture has been resized from (" + fe.width + "x" + fe.height + ") to (" + se + "x" + He + ").",
            ),
            Te
          );
        } else
          return (
            "data" in A && console.warn("THREE.WebGLRenderer: Image in DataTexture is too big (" + fe.width + "x" + fe.height + ")."), A
          );
      return A;
    }
    function m(A) {
      return A.generateMipmaps;
    }
    function h(A) {
      i.generateMipmap(A);
    }
    function v(A) {
      return A.isWebGLCubeRenderTarget
        ? i.TEXTURE_CUBE_MAP
        : A.isWebGL3DRenderTarget
          ? i.TEXTURE_3D
          : A.isWebGLArrayRenderTarget || A.isCompressedArrayTexture
            ? i.TEXTURE_2D_ARRAY
            : i.TEXTURE_2D;
    }
    function T(A, _, H, ie, fe = !1) {
      if (A !== null) {
        if (i[A] !== void 0) return i[A];
        console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '" + A + "'");
      }
      let se = _;
      if (
        (_ === i.RED && (H === i.FLOAT && (se = i.R32F), H === i.HALF_FLOAT && (se = i.R16F), H === i.UNSIGNED_BYTE && (se = i.R8)),
        _ === i.RED_INTEGER &&
          (H === i.UNSIGNED_BYTE && (se = i.R8UI),
          H === i.UNSIGNED_SHORT && (se = i.R16UI),
          H === i.UNSIGNED_INT && (se = i.R32UI),
          H === i.BYTE && (se = i.R8I),
          H === i.SHORT && (se = i.R16I),
          H === i.INT && (se = i.R32I)),
        _ === i.RG && (H === i.FLOAT && (se = i.RG32F), H === i.HALF_FLOAT && (se = i.RG16F), H === i.UNSIGNED_BYTE && (se = i.RG8)),
        _ === i.RG_INTEGER &&
          (H === i.UNSIGNED_BYTE && (se = i.RG8UI),
          H === i.UNSIGNED_SHORT && (se = i.RG16UI),
          H === i.UNSIGNED_INT && (se = i.RG32UI),
          H === i.BYTE && (se = i.RG8I),
          H === i.SHORT && (se = i.RG16I),
          H === i.INT && (se = i.RG32I)),
        _ === i.RGB_INTEGER &&
          (H === i.UNSIGNED_BYTE && (se = i.RGB8UI),
          H === i.UNSIGNED_SHORT && (se = i.RGB16UI),
          H === i.UNSIGNED_INT && (se = i.RGB32UI),
          H === i.BYTE && (se = i.RGB8I),
          H === i.SHORT && (se = i.RGB16I),
          H === i.INT && (se = i.RGB32I)),
        _ === i.RGBA_INTEGER &&
          (H === i.UNSIGNED_BYTE && (se = i.RGBA8UI),
          H === i.UNSIGNED_SHORT && (se = i.RGBA16UI),
          H === i.UNSIGNED_INT && (se = i.RGBA32UI),
          H === i.BYTE && (se = i.RGBA8I),
          H === i.SHORT && (se = i.RGBA16I),
          H === i.INT && (se = i.RGBA32I)),
        _ === i.RGB &&
          (H === i.UNSIGNED_INT_5_9_9_9_REV && (se = i.RGB9_E5), H === i.UNSIGNED_INT_10F_11F_11F_REV && (se = i.R11F_G11F_B10F)),
        _ === i.RGBA)
      ) {
        let He = fe ? Dr : lt.getTransfer(ie);
        H === i.FLOAT && (se = i.RGBA32F),
          H === i.HALF_FLOAT && (se = i.RGBA16F),
          H === i.UNSIGNED_BYTE && (se = He === pt ? i.SRGB8_ALPHA8 : i.RGBA8),
          H === i.UNSIGNED_SHORT_4_4_4_4 && (se = i.RGBA4),
          H === i.UNSIGNED_SHORT_5_5_5_1 && (se = i.RGB5_A1);
      }
      return (
        (se === i.R16F || se === i.R32F || se === i.RG16F || se === i.RG32F || se === i.RGBA16F || se === i.RGBA32F) &&
          e.get("EXT_color_buffer_float"),
        se
      );
    }
    function y(A, _) {
      let H;
      return (
        A
          ? _ === null || _ === Di || _ === ar
            ? (H = i.DEPTH24_STENCIL8)
            : _ === On
              ? (H = i.DEPTH32F_STENCIL8)
              : _ === sr &&
                ((H = i.DEPTH24_STENCIL8),
                console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment."))
          : _ === null || _ === Di || _ === ar
            ? (H = i.DEPTH_COMPONENT24)
            : _ === On
              ? (H = i.DEPTH_COMPONENT32F)
              : _ === sr && (H = i.DEPTH_COMPONENT16),
        H
      );
    }
    function P(A, _) {
      return m(A) === !0 || (A.isFramebufferTexture && A.minFilter !== cn && A.minFilter !== Dn)
        ? Math.log2(Math.max(_.width, _.height)) + 1
        : A.mipmaps !== void 0 && A.mipmaps.length > 0
          ? A.mipmaps.length
          : A.isCompressedTexture && Array.isArray(A.image)
            ? _.mipmaps.length
            : 1;
    }
    function C(A) {
      let _ = A.target;
      _.removeEventListener("dispose", C), N(_), _.isVideoTexture && u.delete(_);
    }
    function I(A) {
      let _ = A.target;
      _.removeEventListener("dispose", I), S(_);
    }
    function N(A) {
      let _ = n.get(A);
      if (_.__webglInit === void 0) return;
      let H = A.source,
        ie = f.get(H);
      if (ie) {
        let fe = ie[_.__cacheKey];
        fe.usedTimes--, fe.usedTimes === 0 && E(A), Object.keys(ie).length === 0 && f.delete(H);
      }
      n.remove(A);
    }
    function E(A) {
      let _ = n.get(A);
      i.deleteTexture(_.__webglTexture);
      let H = A.source,
        ie = f.get(H);
      delete ie[_.__cacheKey], a.memory.textures--;
    }
    function S(A) {
      let _ = n.get(A);
      if ((A.depthTexture && (A.depthTexture.dispose(), n.remove(A.depthTexture)), A.isWebGLCubeRenderTarget))
        for (let ie = 0; ie < 6; ie++) {
          if (Array.isArray(_.__webglFramebuffer[ie]))
            for (let fe = 0; fe < _.__webglFramebuffer[ie].length; fe++) i.deleteFramebuffer(_.__webglFramebuffer[ie][fe]);
          else i.deleteFramebuffer(_.__webglFramebuffer[ie]);
          _.__webglDepthbuffer && i.deleteRenderbuffer(_.__webglDepthbuffer[ie]);
        }
      else {
        if (Array.isArray(_.__webglFramebuffer))
          for (let ie = 0; ie < _.__webglFramebuffer.length; ie++) i.deleteFramebuffer(_.__webglFramebuffer[ie]);
        else i.deleteFramebuffer(_.__webglFramebuffer);
        if (
          (_.__webglDepthbuffer && i.deleteRenderbuffer(_.__webglDepthbuffer),
          _.__webglMultisampledFramebuffer && i.deleteFramebuffer(_.__webglMultisampledFramebuffer),
          _.__webglColorRenderbuffer)
        )
          for (let ie = 0; ie < _.__webglColorRenderbuffer.length; ie++)
            _.__webglColorRenderbuffer[ie] && i.deleteRenderbuffer(_.__webglColorRenderbuffer[ie]);
        _.__webglDepthRenderbuffer && i.deleteRenderbuffer(_.__webglDepthRenderbuffer);
      }
      let H = A.textures;
      for (let ie = 0, fe = H.length; ie < fe; ie++) {
        let se = n.get(H[ie]);
        se.__webglTexture && (i.deleteTexture(se.__webglTexture), a.memory.textures--), n.remove(H[ie]);
      }
      n.remove(A);
    }
    let O = 0;
    function z() {
      O = 0;
    }
    function D() {
      let A = O;
      return (
        A >= s.maxTextures &&
          console.warn("THREE.WebGLTextures: Trying to use " + A + " texture units while this GPU supports only " + s.maxTextures),
        (O += 1),
        A
      );
    }
    function $(A) {
      let _ = [];
      return (
        _.push(A.wrapS),
        _.push(A.wrapT),
        _.push(A.wrapR || 0),
        _.push(A.magFilter),
        _.push(A.minFilter),
        _.push(A.anisotropy),
        _.push(A.internalFormat),
        _.push(A.format),
        _.push(A.type),
        _.push(A.generateMipmaps),
        _.push(A.premultiplyAlpha),
        _.push(A.flipY),
        _.push(A.unpackAlignment),
        _.push(A.colorSpace),
        _.join()
      );
    }
    function oe(A, _) {
      let H = n.get(A);
      if (
        (A.isVideoTexture && de(A),
        A.isRenderTargetTexture === !1 && A.isExternalTexture !== !0 && A.version > 0 && H.__version !== A.version)
      ) {
        let ie = A.image;
        if (ie === null) console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");
        else if (ie.complete === !1) console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");
        else {
          j(H, A, _);
          return;
        }
      } else A.isExternalTexture && (H.__webglTexture = A.sourceTexture ? A.sourceTexture : null);
      t.bindTexture(i.TEXTURE_2D, H.__webglTexture, i.TEXTURE0 + _);
    }
    function ne(A, _) {
      let H = n.get(A);
      if (A.isRenderTargetTexture === !1 && A.version > 0 && H.__version !== A.version) {
        j(H, A, _);
        return;
      }
      t.bindTexture(i.TEXTURE_2D_ARRAY, H.__webglTexture, i.TEXTURE0 + _);
    }
    function he(A, _) {
      let H = n.get(A);
      if (A.isRenderTargetTexture === !1 && A.version > 0 && H.__version !== A.version) {
        j(H, A, _);
        return;
      }
      t.bindTexture(i.TEXTURE_3D, H.__webglTexture, i.TEXTURE0 + _);
    }
    function J(A, _) {
      let H = n.get(A);
      if (A.version > 0 && H.__version !== A.version) {
        re(H, A, _);
        return;
      }
      t.bindTexture(i.TEXTURE_CUBE_MAP, H.__webglTexture, i.TEXTURE0 + _);
    }
    let Ce = { [zs]: i.REPEAT, [wi]: i.CLAMP_TO_EDGE, [so]: i.MIRRORED_REPEAT },
      xe = {
        [cn]: i.NEAREST,
        [Xu]: i.NEAREST_MIPMAP_NEAREST,
        [sa]: i.NEAREST_MIPMAP_LINEAR,
        [Dn]: i.LINEAR,
        [Jo]: i.LINEAR_MIPMAP_NEAREST,
        [Li]: i.LINEAR_MIPMAP_LINEAR,
      },
      Le = {
        [Ju]: i.NEVER,
        [td]: i.ALWAYS,
        [Ku]: i.LESS,
        [$c]: i.LEQUAL,
        [$u]: i.EQUAL,
        [ed]: i.GEQUAL,
        [ju]: i.GREATER,
        [Qu]: i.NOTEQUAL,
      };
    function je(A, _) {
      if (
        (_.type === On &&
          e.has("OES_texture_float_linear") === !1 &&
          (_.magFilter === Dn ||
            _.magFilter === Jo ||
            _.magFilter === sa ||
            _.magFilter === Li ||
            _.minFilter === Dn ||
            _.minFilter === Jo ||
            _.minFilter === sa ||
            _.minFilter === Li) &&
          console.warn(
            "THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.",
          ),
        i.texParameteri(A, i.TEXTURE_WRAP_S, Ce[_.wrapS]),
        i.texParameteri(A, i.TEXTURE_WRAP_T, Ce[_.wrapT]),
        (A === i.TEXTURE_3D || A === i.TEXTURE_2D_ARRAY) && i.texParameteri(A, i.TEXTURE_WRAP_R, Ce[_.wrapR]),
        i.texParameteri(A, i.TEXTURE_MAG_FILTER, xe[_.magFilter]),
        i.texParameteri(A, i.TEXTURE_MIN_FILTER, xe[_.minFilter]),
        _.compareFunction &&
          (i.texParameteri(A, i.TEXTURE_COMPARE_MODE, i.COMPARE_REF_TO_TEXTURE),
          i.texParameteri(A, i.TEXTURE_COMPARE_FUNC, Le[_.compareFunction])),
        e.has("EXT_texture_filter_anisotropic") === !0)
      ) {
        if (_.magFilter === cn || (_.minFilter !== sa && _.minFilter !== Li) || (_.type === On && e.has("OES_texture_float_linear") === !1))
          return;
        if (_.anisotropy > 1 || n.get(_).__currentAnisotropy) {
          let H = e.get("EXT_texture_filter_anisotropic");
          i.texParameterf(A, H.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(_.anisotropy, s.getMaxAnisotropy())),
            (n.get(_).__currentAnisotropy = _.anisotropy);
        }
      }
    }
    function rt(A, _) {
      let H = !1;
      A.__webglInit === void 0 && ((A.__webglInit = !0), _.addEventListener("dispose", C));
      let ie = _.source,
        fe = f.get(ie);
      fe === void 0 && ((fe = {}), f.set(ie, fe));
      let se = $(_);
      if (se !== A.__cacheKey) {
        fe[se] === void 0 && ((fe[se] = { texture: i.createTexture(), usedTimes: 0 }), a.memory.textures++, (H = !0)), fe[se].usedTimes++;
        let He = fe[A.__cacheKey];
        He !== void 0 && (fe[A.__cacheKey].usedTimes--, He.usedTimes === 0 && E(_)),
          (A.__cacheKey = se),
          (A.__webglTexture = fe[se].texture);
      }
      return H;
    }
    function et(A, _, H) {
      return Math.floor(Math.floor(A / H) / _);
    }
    function ee(A, _, H, ie) {
      let se = A.updateRanges;
      if (se.length === 0) t.texSubImage2D(i.TEXTURE_2D, 0, 0, 0, _.width, _.height, H, ie, _.data);
      else {
        se.sort((ve, Ie) => ve.start - Ie.start);
        let He = 0;
        for (let ve = 1; ve < se.length; ve++) {
          let Ie = se[He],
            We = se[ve],
            Ee = Ie.start + Ie.count,
            Re = et(We.start, _.width, 4),
            Ge = et(Ie.start, _.width, 4);
          We.start <= Ee + 1 && Re === Ge && et(We.start + We.count - 1, _.width, 4) === Re
            ? (Ie.count = Math.max(Ie.count, We.start + We.count - Ie.start))
            : (++He, (se[He] = We));
        }
        se.length = He + 1;
        let Te = i.getParameter(i.UNPACK_ROW_LENGTH),
          Se = i.getParameter(i.UNPACK_SKIP_PIXELS),
          ke = i.getParameter(i.UNPACK_SKIP_ROWS);
        i.pixelStorei(i.UNPACK_ROW_LENGTH, _.width);
        for (let ve = 0, Ie = se.length; ve < Ie; ve++) {
          let We = se[ve],
            Ee = Math.floor(We.start / 4),
            Re = Math.ceil(We.count / 4),
            Ge = Ee % _.width,
            B = Math.floor(Ee / _.width),
            ge = Re,
            Me = 1;
          i.pixelStorei(i.UNPACK_SKIP_PIXELS, Ge),
            i.pixelStorei(i.UNPACK_SKIP_ROWS, B),
            t.texSubImage2D(i.TEXTURE_2D, 0, Ge, B, ge, Me, H, ie, _.data);
        }
        A.clearUpdateRanges(),
          i.pixelStorei(i.UNPACK_ROW_LENGTH, Te),
          i.pixelStorei(i.UNPACK_SKIP_PIXELS, Se),
          i.pixelStorei(i.UNPACK_SKIP_ROWS, ke);
      }
    }
    function j(A, _, H) {
      let ie = i.TEXTURE_2D;
      (_.isDataArrayTexture || _.isCompressedArrayTexture) && (ie = i.TEXTURE_2D_ARRAY), _.isData3DTexture && (ie = i.TEXTURE_3D);
      let fe = rt(A, _),
        se = _.source;
      t.bindTexture(ie, A.__webglTexture, i.TEXTURE0 + H);
      let He = n.get(se);
      if (se.version !== He.__version || fe === !0) {
        t.activeTexture(i.TEXTURE0 + H);
        let Te = lt.getPrimaries(lt.workingColorSpace),
          Se = _.colorSpace === pi ? null : lt.getPrimaries(_.colorSpace),
          ke = _.colorSpace === pi || Te === Se ? i.NONE : i.BROWSER_DEFAULT_WEBGL;
        i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL, _.flipY),
          i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL, _.premultiplyAlpha),
          i.pixelStorei(i.UNPACK_ALIGNMENT, _.unpackAlignment),
          i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL, ke);
        let ve = x(_.image, !1, s.maxTextureSize);
        ve = ze(_, ve);
        let Ie = r.convert(_.format, _.colorSpace),
          We = r.convert(_.type),
          Ee = T(_.internalFormat, Ie, We, _.colorSpace, _.isVideoTexture);
        je(ie, _);
        let Re,
          Ge = _.mipmaps,
          B = _.isVideoTexture !== !0,
          ge = He.__version === void 0 || fe === !0,
          Me = se.dataReady,
          Oe = P(_, ve);
        if (_.isDepthTexture)
          (Ee = y(_.format === or, _.type)),
            ge &&
              (B
                ? t.texStorage2D(i.TEXTURE_2D, 1, Ee, ve.width, ve.height)
                : t.texImage2D(i.TEXTURE_2D, 0, Ee, ve.width, ve.height, 0, Ie, We, null));
        else if (_.isDataTexture)
          if (Ge.length > 0) {
            B && ge && t.texStorage2D(i.TEXTURE_2D, Oe, Ee, Ge[0].width, Ge[0].height);
            for (let _e = 0, ae = Ge.length; _e < ae; _e++)
              (Re = Ge[_e]),
                B
                  ? Me && t.texSubImage2D(i.TEXTURE_2D, _e, 0, 0, Re.width, Re.height, Ie, We, Re.data)
                  : t.texImage2D(i.TEXTURE_2D, _e, Ee, Re.width, Re.height, 0, Ie, We, Re.data);
            _.generateMipmaps = !1;
          } else
            B
              ? (ge && t.texStorage2D(i.TEXTURE_2D, Oe, Ee, ve.width, ve.height), Me && ee(_, ve, Ie, We))
              : t.texImage2D(i.TEXTURE_2D, 0, Ee, ve.width, ve.height, 0, Ie, We, ve.data);
        else if (_.isCompressedTexture)
          if (_.isCompressedArrayTexture) {
            B && ge && t.texStorage3D(i.TEXTURE_2D_ARRAY, Oe, Ee, Ge[0].width, Ge[0].height, ve.depth);
            for (let _e = 0, ae = Ge.length; _e < ae; _e++)
              if (((Re = Ge[_e]), _.format !== En))
                if (Ie !== null)
                  if (B) {
                    if (Me)
                      if (_.layerUpdates.size > 0) {
                        let Be = rh(Re.width, Re.height, _.format, _.type);
                        for (let Je of _.layerUpdates) {
                          let mt = Re.data.subarray((Je * Be) / Re.data.BYTES_PER_ELEMENT, ((Je + 1) * Be) / Re.data.BYTES_PER_ELEMENT);
                          t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY, _e, 0, 0, Je, Re.width, Re.height, 1, Ie, mt);
                        }
                        _.clearLayerUpdates();
                      } else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY, _e, 0, 0, 0, Re.width, Re.height, ve.depth, Ie, Re.data);
                  } else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY, _e, Ee, Re.width, Re.height, ve.depth, 0, Re.data, 0, 0);
                else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");
              else
                B
                  ? Me && t.texSubImage3D(i.TEXTURE_2D_ARRAY, _e, 0, 0, 0, Re.width, Re.height, ve.depth, Ie, We, Re.data)
                  : t.texImage3D(i.TEXTURE_2D_ARRAY, _e, Ee, Re.width, Re.height, ve.depth, 0, Ie, We, Re.data);
          } else {
            B && ge && t.texStorage2D(i.TEXTURE_2D, Oe, Ee, Ge[0].width, Ge[0].height);
            for (let _e = 0, ae = Ge.length; _e < ae; _e++)
              (Re = Ge[_e]),
                _.format !== En
                  ? Ie !== null
                    ? B
                      ? Me && t.compressedTexSubImage2D(i.TEXTURE_2D, _e, 0, 0, Re.width, Re.height, Ie, Re.data)
                      : t.compressedTexImage2D(i.TEXTURE_2D, _e, Ee, Re.width, Re.height, 0, Re.data)
                    : console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()")
                  : B
                    ? Me && t.texSubImage2D(i.TEXTURE_2D, _e, 0, 0, Re.width, Re.height, Ie, We, Re.data)
                    : t.texImage2D(i.TEXTURE_2D, _e, Ee, Re.width, Re.height, 0, Ie, We, Re.data);
          }
        else if (_.isDataArrayTexture)
          if (B) {
            if ((ge && t.texStorage3D(i.TEXTURE_2D_ARRAY, Oe, Ee, ve.width, ve.height, ve.depth), Me))
              if (_.layerUpdates.size > 0) {
                let _e = rh(ve.width, ve.height, _.format, _.type);
                for (let ae of _.layerUpdates) {
                  let Be = ve.data.subarray((ae * _e) / ve.data.BYTES_PER_ELEMENT, ((ae + 1) * _e) / ve.data.BYTES_PER_ELEMENT);
                  t.texSubImage3D(i.TEXTURE_2D_ARRAY, 0, 0, 0, ae, ve.width, ve.height, 1, Ie, We, Be);
                }
                _.clearLayerUpdates();
              } else t.texSubImage3D(i.TEXTURE_2D_ARRAY, 0, 0, 0, 0, ve.width, ve.height, ve.depth, Ie, We, ve.data);
          } else t.texImage3D(i.TEXTURE_2D_ARRAY, 0, Ee, ve.width, ve.height, ve.depth, 0, Ie, We, ve.data);
        else if (_.isData3DTexture)
          B
            ? (ge && t.texStorage3D(i.TEXTURE_3D, Oe, Ee, ve.width, ve.height, ve.depth),
              Me && t.texSubImage3D(i.TEXTURE_3D, 0, 0, 0, 0, ve.width, ve.height, ve.depth, Ie, We, ve.data))
            : t.texImage3D(i.TEXTURE_3D, 0, Ee, ve.width, ve.height, ve.depth, 0, Ie, We, ve.data);
        else if (_.isFramebufferTexture) {
          if (ge)
            if (B) t.texStorage2D(i.TEXTURE_2D, Oe, Ee, ve.width, ve.height);
            else {
              let _e = ve.width,
                ae = ve.height;
              for (let Be = 0; Be < Oe; Be++) t.texImage2D(i.TEXTURE_2D, Be, Ee, _e, ae, 0, Ie, We, null), (_e >>= 1), (ae >>= 1);
            }
        } else if (Ge.length > 0) {
          if (B && ge) {
            let _e = Ne(Ge[0]);
            t.texStorage2D(i.TEXTURE_2D, Oe, Ee, _e.width, _e.height);
          }
          for (let _e = 0, ae = Ge.length; _e < ae; _e++)
            (Re = Ge[_e]), B ? Me && t.texSubImage2D(i.TEXTURE_2D, _e, 0, 0, Ie, We, Re) : t.texImage2D(i.TEXTURE_2D, _e, Ee, Ie, We, Re);
          _.generateMipmaps = !1;
        } else if (B) {
          if (ge) {
            let _e = Ne(ve);
            t.texStorage2D(i.TEXTURE_2D, Oe, Ee, _e.width, _e.height);
          }
          Me && t.texSubImage2D(i.TEXTURE_2D, 0, 0, 0, Ie, We, ve);
        } else t.texImage2D(i.TEXTURE_2D, 0, Ee, Ie, We, ve);
        m(_) && h(ie), (He.__version = se.version), _.onUpdate && _.onUpdate(_);
      }
      A.__version = _.version;
    }
    function re(A, _, H) {
      if (_.image.length !== 6) return;
      let ie = rt(A, _),
        fe = _.source;
      t.bindTexture(i.TEXTURE_CUBE_MAP, A.__webglTexture, i.TEXTURE0 + H);
      let se = n.get(fe);
      if (fe.version !== se.__version || ie === !0) {
        t.activeTexture(i.TEXTURE0 + H);
        let He = lt.getPrimaries(lt.workingColorSpace),
          Te = _.colorSpace === pi ? null : lt.getPrimaries(_.colorSpace),
          Se = _.colorSpace === pi || He === Te ? i.NONE : i.BROWSER_DEFAULT_WEBGL;
        i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL, _.flipY),
          i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL, _.premultiplyAlpha),
          i.pixelStorei(i.UNPACK_ALIGNMENT, _.unpackAlignment),
          i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL, Se);
        let ke = _.isCompressedTexture || _.image[0].isCompressedTexture,
          ve = _.image[0] && _.image[0].isDataTexture,
          Ie = [];
        for (let ae = 0; ae < 6; ae++)
          !ke && !ve ? (Ie[ae] = x(_.image[ae], !0, s.maxCubemapSize)) : (Ie[ae] = ve ? _.image[ae].image : _.image[ae]),
            (Ie[ae] = ze(_, Ie[ae]));
        let We = Ie[0],
          Ee = r.convert(_.format, _.colorSpace),
          Re = r.convert(_.type),
          Ge = T(_.internalFormat, Ee, Re, _.colorSpace),
          B = _.isVideoTexture !== !0,
          ge = se.__version === void 0 || ie === !0,
          Me = fe.dataReady,
          Oe = P(_, We);
        je(i.TEXTURE_CUBE_MAP, _);
        let _e;
        if (ke) {
          B && ge && t.texStorage2D(i.TEXTURE_CUBE_MAP, Oe, Ge, We.width, We.height);
          for (let ae = 0; ae < 6; ae++) {
            _e = Ie[ae].mipmaps;
            for (let Be = 0; Be < _e.length; Be++) {
              let Je = _e[Be];
              _.format !== En
                ? Ee !== null
                  ? B
                    ? Me && t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + ae, Be, 0, 0, Je.width, Je.height, Ee, Je.data)
                    : t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + ae, Be, Ge, Je.width, Je.height, 0, Je.data)
                  : console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()")
                : B
                  ? Me && t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + ae, Be, 0, 0, Je.width, Je.height, Ee, Re, Je.data)
                  : t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + ae, Be, Ge, Je.width, Je.height, 0, Ee, Re, Je.data);
            }
          }
        } else {
          if (((_e = _.mipmaps), B && ge)) {
            _e.length > 0 && Oe++;
            let ae = Ne(Ie[0]);
            t.texStorage2D(i.TEXTURE_CUBE_MAP, Oe, Ge, ae.width, ae.height);
          }
          for (let ae = 0; ae < 6; ae++)
            if (ve) {
              B
                ? Me && t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + ae, 0, 0, 0, Ie[ae].width, Ie[ae].height, Ee, Re, Ie[ae].data)
                : t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + ae, 0, Ge, Ie[ae].width, Ie[ae].height, 0, Ee, Re, Ie[ae].data);
              for (let Be = 0; Be < _e.length; Be++) {
                let mt = _e[Be].image[ae].image;
                B
                  ? Me && t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + ae, Be + 1, 0, 0, mt.width, mt.height, Ee, Re, mt.data)
                  : t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + ae, Be + 1, Ge, mt.width, mt.height, 0, Ee, Re, mt.data);
              }
            } else {
              B
                ? Me && t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + ae, 0, 0, 0, Ee, Re, Ie[ae])
                : t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + ae, 0, Ge, Ee, Re, Ie[ae]);
              for (let Be = 0; Be < _e.length; Be++) {
                let Je = _e[Be];
                B
                  ? Me && t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + ae, Be + 1, 0, 0, Ee, Re, Je.image[ae])
                  : t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + ae, Be + 1, Ge, Ee, Re, Je.image[ae]);
              }
            }
        }
        m(_) && h(i.TEXTURE_CUBE_MAP), (se.__version = fe.version), _.onUpdate && _.onUpdate(_);
      }
      A.__version = _.version;
    }
    function ue(A, _, H, ie, fe, se) {
      let He = r.convert(H.format, H.colorSpace),
        Te = r.convert(H.type),
        Se = T(H.internalFormat, He, Te, H.colorSpace),
        ke = n.get(_),
        ve = n.get(H);
      if (((ve.__renderTarget = _), !ke.__hasExternalTextures)) {
        let Ie = Math.max(1, _.width >> se),
          We = Math.max(1, _.height >> se);
        fe === i.TEXTURE_3D || fe === i.TEXTURE_2D_ARRAY
          ? t.texImage3D(fe, se, Se, Ie, We, _.depth, 0, He, Te, null)
          : t.texImage2D(fe, se, Se, Ie, We, 0, He, Te, null);
      }
      t.bindFramebuffer(i.FRAMEBUFFER, A),
        ce(_)
          ? o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER, ie, fe, ve.__webglTexture, 0, le(_))
          : (fe === i.TEXTURE_2D || (fe >= i.TEXTURE_CUBE_MAP_POSITIVE_X && fe <= i.TEXTURE_CUBE_MAP_NEGATIVE_Z)) &&
            i.framebufferTexture2D(i.FRAMEBUFFER, ie, fe, ve.__webglTexture, se),
        t.bindFramebuffer(i.FRAMEBUFFER, null);
    }
    function Xe(A, _, H) {
      if ((i.bindRenderbuffer(i.RENDERBUFFER, A), _.depthBuffer)) {
        let ie = _.depthTexture,
          fe = ie && ie.isDepthTexture ? ie.type : null,
          se = y(_.stencilBuffer, fe),
          He = _.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT,
          Te = le(_);
        ce(_)
          ? o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER, Te, se, _.width, _.height)
          : H
            ? i.renderbufferStorageMultisample(i.RENDERBUFFER, Te, se, _.width, _.height)
            : i.renderbufferStorage(i.RENDERBUFFER, se, _.width, _.height),
          i.framebufferRenderbuffer(i.FRAMEBUFFER, He, i.RENDERBUFFER, A);
      } else {
        let ie = _.textures;
        for (let fe = 0; fe < ie.length; fe++) {
          let se = ie[fe],
            He = r.convert(se.format, se.colorSpace),
            Te = r.convert(se.type),
            Se = T(se.internalFormat, He, Te, se.colorSpace),
            ke = le(_);
          H && ce(_) === !1
            ? i.renderbufferStorageMultisample(i.RENDERBUFFER, ke, Se, _.width, _.height)
            : ce(_)
              ? o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER, ke, Se, _.width, _.height)
              : i.renderbufferStorage(i.RENDERBUFFER, Se, _.width, _.height);
        }
      }
      i.bindRenderbuffer(i.RENDERBUFFER, null);
    }
    function De(A, _) {
      if (_ && _.isWebGLCubeRenderTarget) throw new Error("Depth Texture with cube render targets is not supported");
      if ((t.bindFramebuffer(i.FRAMEBUFFER, A), !(_.depthTexture && _.depthTexture.isDepthTexture)))
        throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");
      let ie = n.get(_.depthTexture);
      (ie.__renderTarget = _),
        (!ie.__webglTexture || _.depthTexture.image.width !== _.width || _.depthTexture.image.height !== _.height) &&
          ((_.depthTexture.image.width = _.width), (_.depthTexture.image.height = _.height), (_.depthTexture.needsUpdate = !0)),
        oe(_.depthTexture, 0);
      let fe = ie.__webglTexture,
        se = le(_);
      if (_.depthTexture.format === ks)
        ce(_)
          ? o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER, i.DEPTH_ATTACHMENT, i.TEXTURE_2D, fe, 0, se)
          : i.framebufferTexture2D(i.FRAMEBUFFER, i.DEPTH_ATTACHMENT, i.TEXTURE_2D, fe, 0);
      else if (_.depthTexture.format === or)
        ce(_)
          ? o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER, i.DEPTH_STENCIL_ATTACHMENT, i.TEXTURE_2D, fe, 0, se)
          : i.framebufferTexture2D(i.FRAMEBUFFER, i.DEPTH_STENCIL_ATTACHMENT, i.TEXTURE_2D, fe, 0);
      else throw new Error("Unknown depthTexture format");
    }
    function k(A) {
      let _ = n.get(A),
        H = A.isWebGLCubeRenderTarget === !0;
      if (_.__boundDepthTexture !== A.depthTexture) {
        let ie = A.depthTexture;
        if ((_.__depthDisposeCallback && _.__depthDisposeCallback(), ie)) {
          let fe = () => {
            delete _.__boundDepthTexture, delete _.__depthDisposeCallback, ie.removeEventListener("dispose", fe);
          };
          ie.addEventListener("dispose", fe), (_.__depthDisposeCallback = fe);
        }
        _.__boundDepthTexture = ie;
      }
      if (A.depthTexture && !_.__autoAllocateDepthBuffer) {
        if (H) throw new Error("target.depthTexture not supported in Cube render targets");
        let ie = A.texture.mipmaps;
        ie && ie.length > 0 ? De(_.__webglFramebuffer[0], A) : De(_.__webglFramebuffer, A);
      } else if (H) {
        _.__webglDepthbuffer = [];
        for (let ie = 0; ie < 6; ie++)
          if ((t.bindFramebuffer(i.FRAMEBUFFER, _.__webglFramebuffer[ie]), _.__webglDepthbuffer[ie] === void 0))
            (_.__webglDepthbuffer[ie] = i.createRenderbuffer()), Xe(_.__webglDepthbuffer[ie], A, !1);
          else {
            let fe = A.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT,
              se = _.__webglDepthbuffer[ie];
            i.bindRenderbuffer(i.RENDERBUFFER, se), i.framebufferRenderbuffer(i.FRAMEBUFFER, fe, i.RENDERBUFFER, se);
          }
      } else {
        let ie = A.texture.mipmaps;
        if (
          (ie && ie.length > 0
            ? t.bindFramebuffer(i.FRAMEBUFFER, _.__webglFramebuffer[0])
            : t.bindFramebuffer(i.FRAMEBUFFER, _.__webglFramebuffer),
          _.__webglDepthbuffer === void 0)
        )
          (_.__webglDepthbuffer = i.createRenderbuffer()), Xe(_.__webglDepthbuffer, A, !1);
        else {
          let fe = A.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT,
            se = _.__webglDepthbuffer;
          i.bindRenderbuffer(i.RENDERBUFFER, se), i.framebufferRenderbuffer(i.FRAMEBUFFER, fe, i.RENDERBUFFER, se);
        }
      }
      t.bindFramebuffer(i.FRAMEBUFFER, null);
    }
    function V(A, _, H) {
      let ie = n.get(A);
      _ !== void 0 && ue(ie.__webglFramebuffer, A, A.texture, i.COLOR_ATTACHMENT0, i.TEXTURE_2D, 0), H !== void 0 && k(A);
    }
    function b(A) {
      let _ = A.texture,
        H = n.get(A),
        ie = n.get(_);
      A.addEventListener("dispose", I);
      let fe = A.textures,
        se = A.isWebGLCubeRenderTarget === !0,
        He = fe.length > 1;
      if (
        (He || (ie.__webglTexture === void 0 && (ie.__webglTexture = i.createTexture()), (ie.__version = _.version), a.memory.textures++),
        se)
      ) {
        H.__webglFramebuffer = [];
        for (let Te = 0; Te < 6; Te++)
          if (_.mipmaps && _.mipmaps.length > 0) {
            H.__webglFramebuffer[Te] = [];
            for (let Se = 0; Se < _.mipmaps.length; Se++) H.__webglFramebuffer[Te][Se] = i.createFramebuffer();
          } else H.__webglFramebuffer[Te] = i.createFramebuffer();
      } else {
        if (_.mipmaps && _.mipmaps.length > 0) {
          H.__webglFramebuffer = [];
          for (let Te = 0; Te < _.mipmaps.length; Te++) H.__webglFramebuffer[Te] = i.createFramebuffer();
        } else H.__webglFramebuffer = i.createFramebuffer();
        if (He)
          for (let Te = 0, Se = fe.length; Te < Se; Te++) {
            let ke = n.get(fe[Te]);
            ke.__webglTexture === void 0 && ((ke.__webglTexture = i.createTexture()), a.memory.textures++);
          }
        if (A.samples > 0 && ce(A) === !1) {
          (H.__webglMultisampledFramebuffer = i.createFramebuffer()),
            (H.__webglColorRenderbuffer = []),
            t.bindFramebuffer(i.FRAMEBUFFER, H.__webglMultisampledFramebuffer);
          for (let Te = 0; Te < fe.length; Te++) {
            let Se = fe[Te];
            (H.__webglColorRenderbuffer[Te] = i.createRenderbuffer()), i.bindRenderbuffer(i.RENDERBUFFER, H.__webglColorRenderbuffer[Te]);
            let ke = r.convert(Se.format, Se.colorSpace),
              ve = r.convert(Se.type),
              Ie = T(Se.internalFormat, ke, ve, Se.colorSpace, A.isXRRenderTarget === !0),
              We = le(A);
            i.renderbufferStorageMultisample(i.RENDERBUFFER, We, Ie, A.width, A.height),
              i.framebufferRenderbuffer(i.FRAMEBUFFER, i.COLOR_ATTACHMENT0 + Te, i.RENDERBUFFER, H.__webglColorRenderbuffer[Te]);
          }
          i.bindRenderbuffer(i.RENDERBUFFER, null),
            A.depthBuffer && ((H.__webglDepthRenderbuffer = i.createRenderbuffer()), Xe(H.__webglDepthRenderbuffer, A, !0)),
            t.bindFramebuffer(i.FRAMEBUFFER, null);
        }
      }
      if (se) {
        t.bindTexture(i.TEXTURE_CUBE_MAP, ie.__webglTexture), je(i.TEXTURE_CUBE_MAP, _);
        for (let Te = 0; Te < 6; Te++)
          if (_.mipmaps && _.mipmaps.length > 0)
            for (let Se = 0; Se < _.mipmaps.length; Se++)
              ue(H.__webglFramebuffer[Te][Se], A, _, i.COLOR_ATTACHMENT0, i.TEXTURE_CUBE_MAP_POSITIVE_X + Te, Se);
          else ue(H.__webglFramebuffer[Te], A, _, i.COLOR_ATTACHMENT0, i.TEXTURE_CUBE_MAP_POSITIVE_X + Te, 0);
        m(_) && h(i.TEXTURE_CUBE_MAP), t.unbindTexture();
      } else if (He) {
        for (let Te = 0, Se = fe.length; Te < Se; Te++) {
          let ke = fe[Te],
            ve = n.get(ke),
            Ie = i.TEXTURE_2D;
          (A.isWebGL3DRenderTarget || A.isWebGLArrayRenderTarget) && (Ie = A.isWebGL3DRenderTarget ? i.TEXTURE_3D : i.TEXTURE_2D_ARRAY),
            t.bindTexture(Ie, ve.__webglTexture),
            je(Ie, ke),
            ue(H.__webglFramebuffer, A, ke, i.COLOR_ATTACHMENT0 + Te, Ie, 0),
            m(ke) && h(Ie);
        }
        t.unbindTexture();
      } else {
        let Te = i.TEXTURE_2D;
        if (
          ((A.isWebGL3DRenderTarget || A.isWebGLArrayRenderTarget) && (Te = A.isWebGL3DRenderTarget ? i.TEXTURE_3D : i.TEXTURE_2D_ARRAY),
          t.bindTexture(Te, ie.__webglTexture),
          je(Te, _),
          _.mipmaps && _.mipmaps.length > 0)
        )
          for (let Se = 0; Se < _.mipmaps.length; Se++) ue(H.__webglFramebuffer[Se], A, _, i.COLOR_ATTACHMENT0, Te, Se);
        else ue(H.__webglFramebuffer, A, _, i.COLOR_ATTACHMENT0, Te, 0);
        m(_) && h(Te), t.unbindTexture();
      }
      A.depthBuffer && k(A);
    }
    function X(A) {
      let _ = A.textures;
      for (let H = 0, ie = _.length; H < ie; H++) {
        let fe = _[H];
        if (m(fe)) {
          let se = v(A),
            He = n.get(fe).__webglTexture;
          t.bindTexture(se, He), h(se), t.unbindTexture();
        }
      }
    }
    let Q = [],
      q = [];
    function Y(A) {
      if (A.samples > 0) {
        if (ce(A) === !1) {
          let _ = A.textures,
            H = A.width,
            ie = A.height,
            fe = i.COLOR_BUFFER_BIT,
            se = A.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT,
            He = n.get(A),
            Te = _.length > 1;
          if (Te)
            for (let ke = 0; ke < _.length; ke++)
              t.bindFramebuffer(i.FRAMEBUFFER, He.__webglMultisampledFramebuffer),
                i.framebufferRenderbuffer(i.FRAMEBUFFER, i.COLOR_ATTACHMENT0 + ke, i.RENDERBUFFER, null),
                t.bindFramebuffer(i.FRAMEBUFFER, He.__webglFramebuffer),
                i.framebufferTexture2D(i.DRAW_FRAMEBUFFER, i.COLOR_ATTACHMENT0 + ke, i.TEXTURE_2D, null, 0);
          t.bindFramebuffer(i.READ_FRAMEBUFFER, He.__webglMultisampledFramebuffer);
          let Se = A.texture.mipmaps;
          Se && Se.length > 0
            ? t.bindFramebuffer(i.DRAW_FRAMEBUFFER, He.__webglFramebuffer[0])
            : t.bindFramebuffer(i.DRAW_FRAMEBUFFER, He.__webglFramebuffer);
          for (let ke = 0; ke < _.length; ke++) {
            if (
              (A.resolveDepthBuffer &&
                (A.depthBuffer && (fe |= i.DEPTH_BUFFER_BIT), A.stencilBuffer && A.resolveStencilBuffer && (fe |= i.STENCIL_BUFFER_BIT)),
              Te)
            ) {
              i.framebufferRenderbuffer(i.READ_FRAMEBUFFER, i.COLOR_ATTACHMENT0, i.RENDERBUFFER, He.__webglColorRenderbuffer[ke]);
              let ve = n.get(_[ke]).__webglTexture;
              i.framebufferTexture2D(i.DRAW_FRAMEBUFFER, i.COLOR_ATTACHMENT0, i.TEXTURE_2D, ve, 0);
            }
            i.blitFramebuffer(0, 0, H, ie, 0, 0, H, ie, fe, i.NEAREST),
              c === !0 &&
                ((Q.length = 0),
                (q.length = 0),
                Q.push(i.COLOR_ATTACHMENT0 + ke),
                A.depthBuffer && A.resolveDepthBuffer === !1 && (Q.push(se), q.push(se), i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER, q)),
                i.invalidateFramebuffer(i.READ_FRAMEBUFFER, Q));
          }
          if ((t.bindFramebuffer(i.READ_FRAMEBUFFER, null), t.bindFramebuffer(i.DRAW_FRAMEBUFFER, null), Te))
            for (let ke = 0; ke < _.length; ke++) {
              t.bindFramebuffer(i.FRAMEBUFFER, He.__webglMultisampledFramebuffer),
                i.framebufferRenderbuffer(i.FRAMEBUFFER, i.COLOR_ATTACHMENT0 + ke, i.RENDERBUFFER, He.__webglColorRenderbuffer[ke]);
              let ve = n.get(_[ke]).__webglTexture;
              t.bindFramebuffer(i.FRAMEBUFFER, He.__webglFramebuffer),
                i.framebufferTexture2D(i.DRAW_FRAMEBUFFER, i.COLOR_ATTACHMENT0 + ke, i.TEXTURE_2D, ve, 0);
            }
          t.bindFramebuffer(i.DRAW_FRAMEBUFFER, He.__webglMultisampledFramebuffer);
        } else if (A.depthBuffer && A.resolveDepthBuffer === !1 && c) {
          let _ = A.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT;
          i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER, [_]);
        }
      }
    }
    function le(A) {
      return Math.min(s.maxSamples, A.samples);
    }
    function ce(A) {
      let _ = n.get(A);
      return A.samples > 0 && e.has("WEBGL_multisampled_render_to_texture") === !0 && _.__useRenderToTexture !== !1;
    }
    function de(A) {
      let _ = a.render.frame;
      u.get(A) !== _ && (u.set(A, _), A.update());
    }
    function ze(A, _) {
      let H = A.colorSpace,
        ie = A.format,
        fe = A.type;
      return (
        A.isCompressedTexture === !0 ||
          A.isVideoTexture === !0 ||
          (H !== Ji &&
            H !== pi &&
            (lt.getTransfer(H) === pt
              ? (ie !== En || fe !== Nn) &&
                console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.")
              : console.error("THREE.WebGLTextures: Unsupported texture color space:", H))),
        _
      );
    }
    function Ne(A) {
      return (
        typeof HTMLImageElement < "u" && A instanceof HTMLImageElement
          ? ((l.width = A.naturalWidth || A.width), (l.height = A.naturalHeight || A.height))
          : typeof VideoFrame < "u" && A instanceof VideoFrame
            ? ((l.width = A.displayWidth), (l.height = A.displayHeight))
            : ((l.width = A.width), (l.height = A.height)),
        l
      );
    }
    (this.allocateTextureUnit = D),
      (this.resetTextureUnits = z),
      (this.setTexture2D = oe),
      (this.setTexture2DArray = ne),
      (this.setTexture3D = he),
      (this.setTextureCube = J),
      (this.rebindTextures = V),
      (this.setupRenderTarget = b),
      (this.updateRenderTargetMipmap = X),
      (this.updateMultisampleRenderTarget = Y),
      (this.setupDepthRenderbuffer = k),
      (this.setupFrameBufferTexture = ue),
      (this.useMultisampledRTT = ce);
  }
  function O1(i, e) {
    function t(n, s = pi) {
      let r,
        a = lt.getTransfer(s);
      if (n === Nn) return i.UNSIGNED_BYTE;
      if (n === $o) return i.UNSIGNED_SHORT_4_4_4_4;
      if (n === jo) return i.UNSIGNED_SHORT_5_5_5_1;
      if (n === qc) return i.UNSIGNED_INT_5_9_9_9_REV;
      if (n === Yc) return i.UNSIGNED_INT_10F_11F_11F_REV;
      if (n === Wc) return i.BYTE;
      if (n === Xc) return i.SHORT;
      if (n === sr) return i.UNSIGNED_SHORT;
      if (n === Ko) return i.INT;
      if (n === Di) return i.UNSIGNED_INT;
      if (n === On) return i.FLOAT;
      if (n === rr) return i.HALF_FLOAT;
      if (n === Zc) return i.ALPHA;
      if (n === Jc) return i.RGB;
      if (n === En) return i.RGBA;
      if (n === ks) return i.DEPTH_COMPONENT;
      if (n === or) return i.DEPTH_STENCIL;
      if (n === Qo) return i.RED;
      if (n === el) return i.RED_INTEGER;
      if (n === Kc) return i.RG;
      if (n === tl) return i.RG_INTEGER;
      if (n === nl) return i.RGBA_INTEGER;
      if (n === ra || n === aa || n === oa || n === la)
        if (a === pt)
          if (((r = e.get("WEBGL_compressed_texture_s3tc_srgb")), r !== null)) {
            if (n === ra) return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;
            if (n === aa) return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;
            if (n === oa) return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;
            if (n === la) return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT;
          } else return null;
        else if (((r = e.get("WEBGL_compressed_texture_s3tc")), r !== null)) {
          if (n === ra) return r.COMPRESSED_RGB_S3TC_DXT1_EXT;
          if (n === aa) return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;
          if (n === oa) return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;
          if (n === la) return r.COMPRESSED_RGBA_S3TC_DXT5_EXT;
        } else return null;
      if (n === il || n === sl || n === rl || n === al)
        if (((r = e.get("WEBGL_compressed_texture_pvrtc")), r !== null)) {
          if (n === il) return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;
          if (n === sl) return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;
          if (n === rl) return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;
          if (n === al) return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG;
        } else return null;
      if (n === ol || n === ll || n === cl)
        if (((r = e.get("WEBGL_compressed_texture_etc")), r !== null)) {
          if (n === ol || n === ll) return a === pt ? r.COMPRESSED_SRGB8_ETC2 : r.COMPRESSED_RGB8_ETC2;
          if (n === cl) return a === pt ? r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC : r.COMPRESSED_RGBA8_ETC2_EAC;
        } else return null;
      if (
        n === hl ||
        n === ul ||
        n === dl ||
        n === fl ||
        n === pl ||
        n === ml ||
        n === gl ||
        n === _l ||
        n === xl ||
        n === yl ||
        n === vl ||
        n === Ml ||
        n === Sl ||
        n === bl
      )
        if (((r = e.get("WEBGL_compressed_texture_astc")), r !== null)) {
          if (n === hl) return a === pt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR : r.COMPRESSED_RGBA_ASTC_4x4_KHR;
          if (n === ul) return a === pt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR : r.COMPRESSED_RGBA_ASTC_5x4_KHR;
          if (n === dl) return a === pt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR : r.COMPRESSED_RGBA_ASTC_5x5_KHR;
          if (n === fl) return a === pt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR : r.COMPRESSED_RGBA_ASTC_6x5_KHR;
          if (n === pl) return a === pt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR : r.COMPRESSED_RGBA_ASTC_6x6_KHR;
          if (n === ml) return a === pt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR : r.COMPRESSED_RGBA_ASTC_8x5_KHR;
          if (n === gl) return a === pt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR : r.COMPRESSED_RGBA_ASTC_8x6_KHR;
          if (n === _l) return a === pt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR : r.COMPRESSED_RGBA_ASTC_8x8_KHR;
          if (n === xl) return a === pt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR : r.COMPRESSED_RGBA_ASTC_10x5_KHR;
          if (n === yl) return a === pt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR : r.COMPRESSED_RGBA_ASTC_10x6_KHR;
          if (n === vl) return a === pt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR : r.COMPRESSED_RGBA_ASTC_10x8_KHR;
          if (n === Ml) return a === pt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR : r.COMPRESSED_RGBA_ASTC_10x10_KHR;
          if (n === Sl) return a === pt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR : r.COMPRESSED_RGBA_ASTC_12x10_KHR;
          if (n === bl) return a === pt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR : r.COMPRESSED_RGBA_ASTC_12x12_KHR;
        } else return null;
      if (n === Tl || n === El || n === wl)
        if (((r = e.get("EXT_texture_compression_bptc")), r !== null)) {
          if (n === Tl) return a === pt ? r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT : r.COMPRESSED_RGBA_BPTC_UNORM_EXT;
          if (n === El) return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;
          if (n === wl) return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT;
        } else return null;
      if (n === Al || n === Rl || n === Cl || n === Pl)
        if (((r = e.get("EXT_texture_compression_rgtc")), r !== null)) {
          if (n === Al) return r.COMPRESSED_RED_RGTC1_EXT;
          if (n === Rl) return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;
          if (n === Cl) return r.COMPRESSED_RED_GREEN_RGTC2_EXT;
          if (n === Pl) return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT;
        } else return null;
      return n === ar ? i.UNSIGNED_INT_24_8 : i[n] !== void 0 ? i[n] : null;
    }
    return { convert: t };
  }
  var B1 = `
void main() {

	gl_Position = vec4( position, 1.0 );

}`,
    z1 = `
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,
    xh = class {
      constructor() {
        (this.texture = null), (this.mesh = null), (this.depthNear = 0), (this.depthFar = 0);
      }
      init(e, t) {
        if (this.texture === null) {
          let n = new Yr(e.texture);
          (e.depthNear !== t.depthNear || e.depthFar !== t.depthFar) && ((this.depthNear = e.depthNear), (this.depthFar = e.depthFar)),
            (this.texture = n);
        }
      }
      getMesh(e) {
        if (this.texture !== null && this.mesh === null) {
          let t = e.cameras[0].viewport,
            n = new pn({
              vertexShader: B1,
              fragmentShader: z1,
              uniforms: { depthColor: { value: this.texture }, depthWidth: { value: t.z }, depthHeight: { value: t.w } },
            });
          this.mesh = new _t(new nn(20, 20), n);
        }
        return this.mesh;
      }
      reset() {
        (this.texture = null), (this.mesh = null);
      }
      getDepthTexture() {
        return this.texture;
      }
    },
    yh = class extends Wn {
      constructor(e, t) {
        super();
        let n = this,
          s = null,
          r = 1,
          a = null,
          o = "local-floor",
          c = 1,
          l = null,
          u = null,
          d = null,
          f = null,
          p = null,
          g = null,
          x = typeof XRWebGLBinding < "u",
          m = new xh(),
          h = {},
          v = t.getContextAttributes(),
          T = null,
          y = null,
          P = [],
          C = [],
          I = new Pe(),
          N = null,
          E = new Dt();
        E.viewport = new ft();
        let S = new Dt();
        S.viewport = new ft();
        let O = [E, S],
          z = new Oo(),
          D = null,
          $ = null;
        (this.cameraAutoUpdate = !0),
          (this.enabled = !1),
          (this.isPresenting = !1),
          (this.getController = function (j) {
            let re = P[j];
            return re === void 0 && ((re = new qs()), (P[j] = re)), re.getTargetRaySpace();
          }),
          (this.getControllerGrip = function (j) {
            let re = P[j];
            return re === void 0 && ((re = new qs()), (P[j] = re)), re.getGripSpace();
          }),
          (this.getHand = function (j) {
            let re = P[j];
            return re === void 0 && ((re = new qs()), (P[j] = re)), re.getHandSpace();
          });
        function oe(j) {
          let re = C.indexOf(j.inputSource);
          if (re === -1) return;
          let ue = P[re];
          ue !== void 0 && (ue.update(j.inputSource, j.frame, l || a), ue.dispatchEvent({ type: j.type, data: j.inputSource }));
        }
        function ne() {
          s.removeEventListener("select", oe),
            s.removeEventListener("selectstart", oe),
            s.removeEventListener("selectend", oe),
            s.removeEventListener("squeeze", oe),
            s.removeEventListener("squeezestart", oe),
            s.removeEventListener("squeezeend", oe),
            s.removeEventListener("end", ne),
            s.removeEventListener("inputsourceschange", he);
          for (let j = 0; j < P.length; j++) {
            let re = C[j];
            re !== null && ((C[j] = null), P[j].disconnect(re));
          }
          (D = null), ($ = null), m.reset();
          for (let j in h) delete h[j];
          e.setRenderTarget(T),
            (p = null),
            (f = null),
            (d = null),
            (s = null),
            (y = null),
            ee.stop(),
            (n.isPresenting = !1),
            e.setPixelRatio(N),
            e.setSize(I.width, I.height, !1),
            n.dispatchEvent({ type: "sessionend" });
        }
        (this.setFramebufferScaleFactor = function (j) {
          (r = j), n.isPresenting === !0 && console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.");
        }),
          (this.setReferenceSpaceType = function (j) {
            (o = j), n.isPresenting === !0 && console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.");
          }),
          (this.getReferenceSpace = function () {
            return l || a;
          }),
          (this.setReferenceSpace = function (j) {
            l = j;
          }),
          (this.getBaseLayer = function () {
            return f !== null ? f : p;
          }),
          (this.getBinding = function () {
            return d === null && x && (d = new XRWebGLBinding(s, t)), d;
          }),
          (this.getFrame = function () {
            return g;
          }),
          (this.getSession = function () {
            return s;
          }),
          (this.setSession = async function (j) {
            if (((s = j), s !== null)) {
              if (
                ((T = e.getRenderTarget()),
                s.addEventListener("select", oe),
                s.addEventListener("selectstart", oe),
                s.addEventListener("selectend", oe),
                s.addEventListener("squeeze", oe),
                s.addEventListener("squeezestart", oe),
                s.addEventListener("squeezeend", oe),
                s.addEventListener("end", ne),
                s.addEventListener("inputsourceschange", he),
                v.xrCompatible !== !0 && (await t.makeXRCompatible()),
                (N = e.getPixelRatio()),
                e.getSize(I),
                x && "createProjectionLayer" in XRWebGLBinding.prototype)
              ) {
                let ue = null,
                  Xe = null,
                  De = null;
                v.depth &&
                  ((De = v.stencil ? t.DEPTH24_STENCIL8 : t.DEPTH_COMPONENT24), (ue = v.stencil ? or : ks), (Xe = v.stencil ? ar : Di));
                let k = { colorFormat: t.RGBA8, depthFormat: De, scaleFactor: r };
                (d = this.getBinding()),
                  (f = d.createProjectionLayer(k)),
                  s.updateRenderState({ layers: [f] }),
                  e.setPixelRatio(1),
                  e.setSize(f.textureWidth, f.textureHeight, !1),
                  (y = new Xn(f.textureWidth, f.textureHeight, {
                    format: En,
                    type: Nn,
                    depthTexture: new qr(f.textureWidth, f.textureHeight, Xe, void 0, void 0, void 0, void 0, void 0, void 0, ue),
                    stencilBuffer: v.stencil,
                    colorSpace: e.outputColorSpace,
                    samples: v.antialias ? 4 : 0,
                    resolveDepthBuffer: f.ignoreDepthValues === !1,
                    resolveStencilBuffer: f.ignoreDepthValues === !1,
                  }));
              } else {
                let ue = { antialias: v.antialias, alpha: !0, depth: v.depth, stencil: v.stencil, framebufferScaleFactor: r };
                (p = new XRWebGLLayer(s, t, ue)),
                  s.updateRenderState({ baseLayer: p }),
                  e.setPixelRatio(1),
                  e.setSize(p.framebufferWidth, p.framebufferHeight, !1),
                  (y = new Xn(p.framebufferWidth, p.framebufferHeight, {
                    format: En,
                    type: Nn,
                    colorSpace: e.outputColorSpace,
                    stencilBuffer: v.stencil,
                    resolveDepthBuffer: p.ignoreDepthValues === !1,
                    resolveStencilBuffer: p.ignoreDepthValues === !1,
                  }));
              }
              (y.isXRRenderTarget = !0),
                this.setFoveation(c),
                (l = null),
                (a = await s.requestReferenceSpace(o)),
                ee.setContext(s),
                ee.start(),
                (n.isPresenting = !0),
                n.dispatchEvent({ type: "sessionstart" });
            }
          }),
          (this.getEnvironmentBlendMode = function () {
            if (s !== null) return s.environmentBlendMode;
          }),
          (this.getDepthTexture = function () {
            return m.getDepthTexture();
          });
        function he(j) {
          for (let re = 0; re < j.removed.length; re++) {
            let ue = j.removed[re],
              Xe = C.indexOf(ue);
            Xe >= 0 && ((C[Xe] = null), P[Xe].disconnect(ue));
          }
          for (let re = 0; re < j.added.length; re++) {
            let ue = j.added[re],
              Xe = C.indexOf(ue);
            if (Xe === -1) {
              for (let k = 0; k < P.length; k++)
                if (k >= C.length) {
                  C.push(ue), (Xe = k);
                  break;
                } else if (C[k] === null) {
                  (C[k] = ue), (Xe = k);
                  break;
                }
              if (Xe === -1) break;
            }
            let De = P[Xe];
            De && De.connect(ue);
          }
        }
        let J = new L(),
          Ce = new L();
        function xe(j, re, ue) {
          J.setFromMatrixPosition(re.matrixWorld), Ce.setFromMatrixPosition(ue.matrixWorld);
          let Xe = J.distanceTo(Ce),
            De = re.projectionMatrix.elements,
            k = ue.projectionMatrix.elements,
            V = De[14] / (De[10] - 1),
            b = De[14] / (De[10] + 1),
            X = (De[9] + 1) / De[5],
            Q = (De[9] - 1) / De[5],
            q = (De[8] - 1) / De[0],
            Y = (k[8] + 1) / k[0],
            le = V * q,
            ce = V * Y,
            de = Xe / (-q + Y),
            ze = de * -q;
          if (
            (re.matrixWorld.decompose(j.position, j.quaternion, j.scale),
            j.translateX(ze),
            j.translateZ(de),
            j.matrixWorld.compose(j.position, j.quaternion, j.scale),
            j.matrixWorldInverse.copy(j.matrixWorld).invert(),
            De[10] === -1)
          )
            j.projectionMatrix.copy(re.projectionMatrix), j.projectionMatrixInverse.copy(re.projectionMatrixInverse);
          else {
            let Ne = V + de,
              A = b + de,
              _ = le - ze,
              H = ce + (Xe - ze),
              ie = ((X * b) / A) * Ne,
              fe = ((Q * b) / A) * Ne;
            j.projectionMatrix.makePerspective(_, H, ie, fe, Ne, A), j.projectionMatrixInverse.copy(j.projectionMatrix).invert();
          }
        }
        function Le(j, re) {
          re === null ? j.matrixWorld.copy(j.matrix) : j.matrixWorld.multiplyMatrices(re.matrixWorld, j.matrix),
            j.matrixWorldInverse.copy(j.matrixWorld).invert();
        }
        this.updateCamera = function (j) {
          if (s === null) return;
          let re = j.near,
            ue = j.far;
          m.texture !== null && (m.depthNear > 0 && (re = m.depthNear), m.depthFar > 0 && (ue = m.depthFar)),
            (z.near = S.near = E.near = re),
            (z.far = S.far = E.far = ue),
            (D !== z.near || $ !== z.far) && (s.updateRenderState({ depthNear: z.near, depthFar: z.far }), (D = z.near), ($ = z.far)),
            (z.layers.mask = j.layers.mask | 6),
            (E.layers.mask = z.layers.mask & 3),
            (S.layers.mask = z.layers.mask & 5);
          let Xe = j.parent,
            De = z.cameras;
          Le(z, Xe);
          for (let k = 0; k < De.length; k++) Le(De[k], Xe);
          De.length === 2 ? xe(z, E, S) : z.projectionMatrix.copy(E.projectionMatrix), je(j, z, Xe);
        };
        function je(j, re, ue) {
          ue === null
            ? j.matrix.copy(re.matrixWorld)
            : (j.matrix.copy(ue.matrixWorld), j.matrix.invert(), j.matrix.multiply(re.matrixWorld)),
            j.matrix.decompose(j.position, j.quaternion, j.scale),
            j.updateMatrixWorld(!0),
            j.projectionMatrix.copy(re.projectionMatrix),
            j.projectionMatrixInverse.copy(re.projectionMatrixInverse),
            j.isPerspectiveCamera && ((j.fov = Vs * 2 * Math.atan(1 / j.projectionMatrix.elements[5])), (j.zoom = 1));
        }
        (this.getCamera = function () {
          return z;
        }),
          (this.getFoveation = function () {
            if (!(f === null && p === null)) return c;
          }),
          (this.setFoveation = function (j) {
            (c = j), f !== null && (f.fixedFoveation = j), p !== null && p.fixedFoveation !== void 0 && (p.fixedFoveation = j);
          }),
          (this.hasDepthSensing = function () {
            return m.texture !== null;
          }),
          (this.getDepthSensingMesh = function () {
            return m.getMesh(z);
          }),
          (this.getCameraTexture = function (j) {
            return h[j];
          });
        let rt = null;
        function et(j, re) {
          if (((u = re.getViewerPose(l || a)), (g = re), u !== null)) {
            let ue = u.views;
            p !== null && (e.setRenderTargetFramebuffer(y, p.framebuffer), e.setRenderTarget(y));
            let Xe = !1;
            ue.length !== z.cameras.length && ((z.cameras.length = 0), (Xe = !0));
            for (let b = 0; b < ue.length; b++) {
              let X = ue[b],
                Q = null;
              if (p !== null) Q = p.getViewport(X);
              else {
                let Y = d.getViewSubImage(f, X);
                (Q = Y.viewport), b === 0 && (e.setRenderTargetTextures(y, Y.colorTexture, Y.depthStencilTexture), e.setRenderTarget(y));
              }
              let q = O[b];
              q === void 0 && ((q = new Dt()), q.layers.enable(b), (q.viewport = new ft()), (O[b] = q)),
                q.matrix.fromArray(X.transform.matrix),
                q.matrix.decompose(q.position, q.quaternion, q.scale),
                q.projectionMatrix.fromArray(X.projectionMatrix),
                q.projectionMatrixInverse.copy(q.projectionMatrix).invert(),
                q.viewport.set(Q.x, Q.y, Q.width, Q.height),
                b === 0 && (z.matrix.copy(q.matrix), z.matrix.decompose(z.position, z.quaternion, z.scale)),
                Xe === !0 && z.cameras.push(q);
            }
            let De = s.enabledFeatures;
            if (De && De.includes("depth-sensing") && s.depthUsage == "gpu-optimized" && x) {
              d = n.getBinding();
              let b = d.getDepthInformation(ue[0]);
              b && b.isValid && b.texture && m.init(b, s.renderState);
            }
            if (De && De.includes("camera-access") && x) {
              e.state.unbindTexture(), (d = n.getBinding());
              for (let b = 0; b < ue.length; b++) {
                let X = ue[b].camera;
                if (X) {
                  let Q = h[X];
                  Q || ((Q = new Yr()), (h[X] = Q));
                  let q = d.getCameraImage(X);
                  Q.sourceTexture = q;
                }
              }
            }
          }
          for (let ue = 0; ue < P.length; ue++) {
            let Xe = C[ue],
              De = P[ue];
            Xe !== null && De !== void 0 && De.update(Xe, re, l || a);
          }
          rt && rt(j, re), re.detectedPlanes && n.dispatchEvent({ type: "planesdetected", data: re }), (g = null);
        }
        let ee = new Id();
        ee.setAnimationLoop(et),
          (this.setAnimationLoop = function (j) {
            rt = j;
          }),
          (this.dispose = function () {});
      }
    },
    cs = new bn(),
    k1 = new at();
  function V1(i, e) {
    function t(m, h) {
      m.matrixAutoUpdate === !0 && m.updateMatrix(), h.value.copy(m.matrix);
    }
    function n(m, h) {
      h.color.getRGB(m.fogColor.value, th(i)),
        h.isFog ? ((m.fogNear.value = h.near), (m.fogFar.value = h.far)) : h.isFogExp2 && (m.fogDensity.value = h.density);
    }
    function s(m, h, v, T, y) {
      h.isMeshBasicMaterial || h.isMeshLambertMaterial
        ? r(m, h)
        : h.isMeshToonMaterial
          ? (r(m, h), d(m, h))
          : h.isMeshPhongMaterial
            ? (r(m, h), u(m, h))
            : h.isMeshStandardMaterial
              ? (r(m, h), f(m, h), h.isMeshPhysicalMaterial && p(m, h, y))
              : h.isMeshMatcapMaterial
                ? (r(m, h), g(m, h))
                : h.isMeshDepthMaterial
                  ? r(m, h)
                  : h.isMeshDistanceMaterial
                    ? (r(m, h), x(m, h))
                    : h.isMeshNormalMaterial
                      ? r(m, h)
                      : h.isLineBasicMaterial
                        ? (a(m, h), h.isLineDashedMaterial && o(m, h))
                        : h.isPointsMaterial
                          ? c(m, h, v, T)
                          : h.isSpriteMaterial
                            ? l(m, h)
                            : h.isShadowMaterial
                              ? (m.color.value.copy(h.color), (m.opacity.value = h.opacity))
                              : h.isShaderMaterial && (h.uniformsNeedUpdate = !1);
    }
    function r(m, h) {
      (m.opacity.value = h.opacity),
        h.color && m.diffuse.value.copy(h.color),
        h.emissive && m.emissive.value.copy(h.emissive).multiplyScalar(h.emissiveIntensity),
        h.map && ((m.map.value = h.map), t(h.map, m.mapTransform)),
        h.alphaMap && ((m.alphaMap.value = h.alphaMap), t(h.alphaMap, m.alphaMapTransform)),
        h.bumpMap &&
          ((m.bumpMap.value = h.bumpMap),
          t(h.bumpMap, m.bumpMapTransform),
          (m.bumpScale.value = h.bumpScale),
          h.side === Zt && (m.bumpScale.value *= -1)),
        h.normalMap &&
          ((m.normalMap.value = h.normalMap),
          t(h.normalMap, m.normalMapTransform),
          m.normalScale.value.copy(h.normalScale),
          h.side === Zt && m.normalScale.value.negate()),
        h.displacementMap &&
          ((m.displacementMap.value = h.displacementMap),
          t(h.displacementMap, m.displacementMapTransform),
          (m.displacementScale.value = h.displacementScale),
          (m.displacementBias.value = h.displacementBias)),
        h.emissiveMap && ((m.emissiveMap.value = h.emissiveMap), t(h.emissiveMap, m.emissiveMapTransform)),
        h.specularMap && ((m.specularMap.value = h.specularMap), t(h.specularMap, m.specularMapTransform)),
        h.alphaTest > 0 && (m.alphaTest.value = h.alphaTest);
      let v = e.get(h),
        T = v.envMap,
        y = v.envMapRotation;
      T &&
        ((m.envMap.value = T),
        cs.copy(y),
        (cs.x *= -1),
        (cs.y *= -1),
        (cs.z *= -1),
        T.isCubeTexture && T.isRenderTargetTexture === !1 && ((cs.y *= -1), (cs.z *= -1)),
        m.envMapRotation.value.setFromMatrix4(k1.makeRotationFromEuler(cs)),
        (m.flipEnvMap.value = T.isCubeTexture && T.isRenderTargetTexture === !1 ? -1 : 1),
        (m.reflectivity.value = h.reflectivity),
        (m.ior.value = h.ior),
        (m.refractionRatio.value = h.refractionRatio)),
        h.lightMap &&
          ((m.lightMap.value = h.lightMap), (m.lightMapIntensity.value = h.lightMapIntensity), t(h.lightMap, m.lightMapTransform)),
        h.aoMap && ((m.aoMap.value = h.aoMap), (m.aoMapIntensity.value = h.aoMapIntensity), t(h.aoMap, m.aoMapTransform));
    }
    function a(m, h) {
      m.diffuse.value.copy(h.color), (m.opacity.value = h.opacity), h.map && ((m.map.value = h.map), t(h.map, m.mapTransform));
    }
    function o(m, h) {
      (m.dashSize.value = h.dashSize), (m.totalSize.value = h.dashSize + h.gapSize), (m.scale.value = h.scale);
    }
    function c(m, h, v, T) {
      m.diffuse.value.copy(h.color),
        (m.opacity.value = h.opacity),
        (m.size.value = h.size * v),
        (m.scale.value = T * 0.5),
        h.map && ((m.map.value = h.map), t(h.map, m.uvTransform)),
        h.alphaMap && ((m.alphaMap.value = h.alphaMap), t(h.alphaMap, m.alphaMapTransform)),
        h.alphaTest > 0 && (m.alphaTest.value = h.alphaTest);
    }
    function l(m, h) {
      m.diffuse.value.copy(h.color),
        (m.opacity.value = h.opacity),
        (m.rotation.value = h.rotation),
        h.map && ((m.map.value = h.map), t(h.map, m.mapTransform)),
        h.alphaMap && ((m.alphaMap.value = h.alphaMap), t(h.alphaMap, m.alphaMapTransform)),
        h.alphaTest > 0 && (m.alphaTest.value = h.alphaTest);
    }
    function u(m, h) {
      m.specular.value.copy(h.specular), (m.shininess.value = Math.max(h.shininess, 1e-4));
    }
    function d(m, h) {
      h.gradientMap && (m.gradientMap.value = h.gradientMap);
    }
    function f(m, h) {
      (m.metalness.value = h.metalness),
        h.metalnessMap && ((m.metalnessMap.value = h.metalnessMap), t(h.metalnessMap, m.metalnessMapTransform)),
        (m.roughness.value = h.roughness),
        h.roughnessMap && ((m.roughnessMap.value = h.roughnessMap), t(h.roughnessMap, m.roughnessMapTransform)),
        h.envMap && (m.envMapIntensity.value = h.envMapIntensity);
    }
    function p(m, h, v) {
      (m.ior.value = h.ior),
        h.sheen > 0 &&
          (m.sheenColor.value.copy(h.sheenColor).multiplyScalar(h.sheen),
          (m.sheenRoughness.value = h.sheenRoughness),
          h.sheenColorMap && ((m.sheenColorMap.value = h.sheenColorMap), t(h.sheenColorMap, m.sheenColorMapTransform)),
          h.sheenRoughnessMap && ((m.sheenRoughnessMap.value = h.sheenRoughnessMap), t(h.sheenRoughnessMap, m.sheenRoughnessMapTransform))),
        h.clearcoat > 0 &&
          ((m.clearcoat.value = h.clearcoat),
          (m.clearcoatRoughness.value = h.clearcoatRoughness),
          h.clearcoatMap && ((m.clearcoatMap.value = h.clearcoatMap), t(h.clearcoatMap, m.clearcoatMapTransform)),
          h.clearcoatRoughnessMap &&
            ((m.clearcoatRoughnessMap.value = h.clearcoatRoughnessMap), t(h.clearcoatRoughnessMap, m.clearcoatRoughnessMapTransform)),
          h.clearcoatNormalMap &&
            ((m.clearcoatNormalMap.value = h.clearcoatNormalMap),
            t(h.clearcoatNormalMap, m.clearcoatNormalMapTransform),
            m.clearcoatNormalScale.value.copy(h.clearcoatNormalScale),
            h.side === Zt && m.clearcoatNormalScale.value.negate())),
        h.dispersion > 0 && (m.dispersion.value = h.dispersion),
        h.iridescence > 0 &&
          ((m.iridescence.value = h.iridescence),
          (m.iridescenceIOR.value = h.iridescenceIOR),
          (m.iridescenceThicknessMinimum.value = h.iridescenceThicknessRange[0]),
          (m.iridescenceThicknessMaximum.value = h.iridescenceThicknessRange[1]),
          h.iridescenceMap && ((m.iridescenceMap.value = h.iridescenceMap), t(h.iridescenceMap, m.iridescenceMapTransform)),
          h.iridescenceThicknessMap &&
            ((m.iridescenceThicknessMap.value = h.iridescenceThicknessMap),
            t(h.iridescenceThicknessMap, m.iridescenceThicknessMapTransform))),
        h.transmission > 0 &&
          ((m.transmission.value = h.transmission),
          (m.transmissionSamplerMap.value = v.texture),
          m.transmissionSamplerSize.value.set(v.width, v.height),
          h.transmissionMap && ((m.transmissionMap.value = h.transmissionMap), t(h.transmissionMap, m.transmissionMapTransform)),
          (m.thickness.value = h.thickness),
          h.thicknessMap && ((m.thicknessMap.value = h.thicknessMap), t(h.thicknessMap, m.thicknessMapTransform)),
          (m.attenuationDistance.value = h.attenuationDistance),
          m.attenuationColor.value.copy(h.attenuationColor)),
        h.anisotropy > 0 &&
          (m.anisotropyVector.value.set(h.anisotropy * Math.cos(h.anisotropyRotation), h.anisotropy * Math.sin(h.anisotropyRotation)),
          h.anisotropyMap && ((m.anisotropyMap.value = h.anisotropyMap), t(h.anisotropyMap, m.anisotropyMapTransform))),
        (m.specularIntensity.value = h.specularIntensity),
        m.specularColor.value.copy(h.specularColor),
        h.specularColorMap && ((m.specularColorMap.value = h.specularColorMap), t(h.specularColorMap, m.specularColorMapTransform)),
        h.specularIntensityMap &&
          ((m.specularIntensityMap.value = h.specularIntensityMap), t(h.specularIntensityMap, m.specularIntensityMapTransform));
    }
    function g(m, h) {
      h.matcap && (m.matcap.value = h.matcap);
    }
    function x(m, h) {
      let v = e.get(h).light;
      m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),
        (m.nearDistance.value = v.shadow.camera.near),
        (m.farDistance.value = v.shadow.camera.far);
    }
    return { refreshFogUniforms: n, refreshMaterialUniforms: s };
  }
  function H1(i, e, t, n) {
    let s = {},
      r = {},
      a = [],
      o = i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);
    function c(v, T) {
      let y = T.program;
      n.uniformBlockBinding(v, y);
    }
    function l(v, T) {
      let y = s[v.id];
      y === void 0 && (g(v), (y = u(v)), (s[v.id] = y), v.addEventListener("dispose", m));
      let P = T.program;
      n.updateUBOMapping(v, P);
      let C = e.render.frame;
      r[v.id] !== C && (f(v), (r[v.id] = C));
    }
    function u(v) {
      let T = d();
      v.__bindingPointIndex = T;
      let y = i.createBuffer(),
        P = v.__size,
        C = v.usage;
      return (
        i.bindBuffer(i.UNIFORM_BUFFER, y),
        i.bufferData(i.UNIFORM_BUFFER, P, C),
        i.bindBuffer(i.UNIFORM_BUFFER, null),
        i.bindBufferBase(i.UNIFORM_BUFFER, T, y),
        y
      );
    }
    function d() {
      for (let v = 0; v < o; v++) if (a.indexOf(v) === -1) return a.push(v), v;
      return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."), 0;
    }
    function f(v) {
      let T = s[v.id],
        y = v.uniforms,
        P = v.__cache;
      i.bindBuffer(i.UNIFORM_BUFFER, T);
      for (let C = 0, I = y.length; C < I; C++) {
        let N = Array.isArray(y[C]) ? y[C] : [y[C]];
        for (let E = 0, S = N.length; E < S; E++) {
          let O = N[E];
          if (p(O, C, E, P) === !0) {
            let z = O.__offset,
              D = Array.isArray(O.value) ? O.value : [O.value],
              $ = 0;
            for (let oe = 0; oe < D.length; oe++) {
              let ne = D[oe],
                he = x(ne);
              typeof ne == "number" || typeof ne == "boolean"
                ? ((O.__data[0] = ne), i.bufferSubData(i.UNIFORM_BUFFER, z + $, O.__data))
                : ne.isMatrix3
                  ? ((O.__data[0] = ne.elements[0]),
                    (O.__data[1] = ne.elements[1]),
                    (O.__data[2] = ne.elements[2]),
                    (O.__data[3] = 0),
                    (O.__data[4] = ne.elements[3]),
                    (O.__data[5] = ne.elements[4]),
                    (O.__data[6] = ne.elements[5]),
                    (O.__data[7] = 0),
                    (O.__data[8] = ne.elements[6]),
                    (O.__data[9] = ne.elements[7]),
                    (O.__data[10] = ne.elements[8]),
                    (O.__data[11] = 0))
                  : (ne.toArray(O.__data, $), ($ += he.storage / Float32Array.BYTES_PER_ELEMENT));
            }
            i.bufferSubData(i.UNIFORM_BUFFER, z, O.__data);
          }
        }
      }
      i.bindBuffer(i.UNIFORM_BUFFER, null);
    }
    function p(v, T, y, P) {
      let C = v.value,
        I = T + "_" + y;
      if (P[I] === void 0) return typeof C == "number" || typeof C == "boolean" ? (P[I] = C) : (P[I] = C.clone()), !0;
      {
        let N = P[I];
        if (typeof C == "number" || typeof C == "boolean") {
          if (N !== C) return (P[I] = C), !0;
        } else if (N.equals(C) === !1) return N.copy(C), !0;
      }
      return !1;
    }
    function g(v) {
      let T = v.uniforms,
        y = 0,
        P = 16;
      for (let I = 0, N = T.length; I < N; I++) {
        let E = Array.isArray(T[I]) ? T[I] : [T[I]];
        for (let S = 0, O = E.length; S < O; S++) {
          let z = E[S],
            D = Array.isArray(z.value) ? z.value : [z.value];
          for (let $ = 0, oe = D.length; $ < oe; $++) {
            let ne = D[$],
              he = x(ne),
              J = y % P,
              Ce = J % he.boundary,
              xe = J + Ce;
            (y += Ce),
              xe !== 0 && P - xe < he.storage && (y += P - xe),
              (z.__data = new Float32Array(he.storage / Float32Array.BYTES_PER_ELEMENT)),
              (z.__offset = y),
              (y += he.storage);
          }
        }
      }
      let C = y % P;
      return C > 0 && (y += P - C), (v.__size = y), (v.__cache = {}), this;
    }
    function x(v) {
      let T = { boundary: 0, storage: 0 };
      return (
        typeof v == "number" || typeof v == "boolean"
          ? ((T.boundary = 4), (T.storage = 4))
          : v.isVector2
            ? ((T.boundary = 8), (T.storage = 8))
            : v.isVector3 || v.isColor
              ? ((T.boundary = 16), (T.storage = 12))
              : v.isVector4
                ? ((T.boundary = 16), (T.storage = 16))
                : v.isMatrix3
                  ? ((T.boundary = 48), (T.storage = 48))
                  : v.isMatrix4
                    ? ((T.boundary = 64), (T.storage = 64))
                    : v.isTexture
                      ? console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group.")
                      : console.warn("THREE.WebGLRenderer: Unsupported uniform value type.", v),
        T
      );
    }
    function m(v) {
      let T = v.target;
      T.removeEventListener("dispose", m);
      let y = a.indexOf(T.__bindingPointIndex);
      a.splice(y, 1), i.deleteBuffer(s[T.id]), delete s[T.id], delete r[T.id];
    }
    function h() {
      for (let v in s) i.deleteBuffer(s[v]);
      (a = []), (s = {}), (r = {});
    }
    return { bind: c, update: l, dispose: h };
  }
  var Nl = class {
    constructor(e = {}) {
      let {
        canvas: t = nd(),
        context: n = null,
        depth: s = !0,
        stencil: r = !1,
        alpha: a = !1,
        antialias: o = !1,
        premultipliedAlpha: c = !0,
        preserveDrawingBuffer: l = !1,
        powerPreference: u = "default",
        failIfMajorPerformanceCaveat: d = !1,
        reversedDepthBuffer: f = !1,
      } = e;
      this.isWebGLRenderer = !0;
      let p;
      if (n !== null) {
        if (typeof WebGLRenderingContext < "u" && n instanceof WebGLRenderingContext)
          throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");
        p = n.getContextAttributes().alpha;
      } else p = a;
      let g = new Uint32Array(4),
        x = new Int32Array(4),
        m = null,
        h = null,
        v = [],
        T = [];
      (this.domElement = t),
        (this.debug = { checkShaderErrors: !0, onShaderError: null }),
        (this.autoClear = !0),
        (this.autoClearColor = !0),
        (this.autoClearDepth = !0),
        (this.autoClearStencil = !0),
        (this.sortObjects = !0),
        (this.clippingPlanes = []),
        (this.localClippingEnabled = !1),
        (this.toneMapping = fi),
        (this.toneMappingExposure = 1),
        (this.transmissionResolutionScale = 1);
      let y = this,
        P = !1;
      this._outputColorSpace = jt;
      let C = 0,
        I = 0,
        N = null,
        E = -1,
        S = null,
        O = new ft(),
        z = new ft(),
        D = null,
        $ = new $e(0),
        oe = 0,
        ne = t.width,
        he = t.height,
        J = 1,
        Ce = null,
        xe = null,
        Le = new ft(0, 0, ne, he),
        je = new ft(0, 0, ne, he),
        rt = !1,
        et = new Zs(),
        ee = !1,
        j = !1,
        re = new at(),
        ue = new L(),
        Xe = new ft(),
        De = { background: null, fog: null, environment: null, overrideMaterial: null, isScene: !0 },
        k = !1;
      function V() {
        return N === null ? J : 1;
      }
      let b = n;
      function X(M, G) {
        return t.getContext(M, G);
      }
      try {
        let M = {
          alpha: !0,
          depth: s,
          stencil: r,
          antialias: o,
          premultipliedAlpha: c,
          preserveDrawingBuffer: l,
          powerPreference: u,
          failIfMajorPerformanceCaveat: d,
        };
        if (
          ("setAttribute" in t && t.setAttribute("data-engine", `three.js r${"180"}`),
          t.addEventListener("webglcontextlost", Me, !1),
          t.addEventListener("webglcontextrestored", Oe, !1),
          t.addEventListener("webglcontextcreationerror", _e, !1),
          b === null)
        ) {
          let G = "webgl2";
          if (((b = X(G, M)), b === null))
            throw X(G)
              ? new Error("Error creating WebGL context with your selected attributes.")
              : new Error("Error creating WebGL context.");
        }
      } catch (M) {
        throw (console.error("THREE.WebGLRenderer: " + M.message), M);
      }
      let Q, q, Y, le, ce, de, ze, Ne, A, _, H, ie, fe, se, He, Te, Se, ke, ve, Ie, We, Ee, Re, Ge;
      function B() {
        (Q = new ag(b)),
          Q.init(),
          (Ee = new O1(b, Q)),
          (q = new Q0(b, Q, e, Ee)),
          (Y = new U1(b, Q)),
          q.reversedDepthBuffer && f && Y.buffers.depth.setReversed(!0),
          (le = new cg(b)),
          (ce = new S1()),
          (de = new N1(b, Q, Y, ce, q, Ee, le)),
          (ze = new tg(y)),
          (Ne = new rg(y)),
          (A = new mp(b)),
          (Re = new $0(b, A)),
          (_ = new og(b, A, le, Re)),
          (H = new ug(b, _, A, le)),
          (ve = new hg(b, q, de)),
          (Te = new eg(ce)),
          (ie = new M1(y, ze, Ne, Q, q, Re, Te)),
          (fe = new V1(y, ce)),
          (se = new T1()),
          (He = new P1(Q)),
          (ke = new K0(y, ze, Ne, Y, H, p, c)),
          (Se = new L1(y, H, q)),
          (Ge = new H1(b, le, q, Y)),
          (Ie = new j0(b, Q, le)),
          (We = new lg(b, Q, le)),
          (le.programs = ie.programs),
          (y.capabilities = q),
          (y.extensions = Q),
          (y.properties = ce),
          (y.renderLists = se),
          (y.shadowMap = Se),
          (y.state = Y),
          (y.info = le);
      }
      B();
      let ge = new yh(y, b);
      (this.xr = ge),
        (this.getContext = function () {
          return b;
        }),
        (this.getContextAttributes = function () {
          return b.getContextAttributes();
        }),
        (this.forceContextLoss = function () {
          let M = Q.get("WEBGL_lose_context");
          M && M.loseContext();
        }),
        (this.forceContextRestore = function () {
          let M = Q.get("WEBGL_lose_context");
          M && M.restoreContext();
        }),
        (this.getPixelRatio = function () {
          return J;
        }),
        (this.setPixelRatio = function (M) {
          M !== void 0 && ((J = M), this.setSize(ne, he, !1));
        }),
        (this.getSize = function (M) {
          return M.set(ne, he);
        }),
        (this.setSize = function (M, G, w = !0) {
          if (ge.isPresenting) {
            console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");
            return;
          }
          (ne = M),
            (he = G),
            (t.width = Math.floor(M * J)),
            (t.height = Math.floor(G * J)),
            w === !0 && ((t.style.width = M + "px"), (t.style.height = G + "px")),
            this.setViewport(0, 0, M, G);
        }),
        (this.getDrawingBufferSize = function (M) {
          return M.set(ne * J, he * J).floor();
        }),
        (this.setDrawingBufferSize = function (M, G, w) {
          (ne = M), (he = G), (J = w), (t.width = Math.floor(M * w)), (t.height = Math.floor(G * w)), this.setViewport(0, 0, M, G);
        }),
        (this.getCurrentViewport = function (M) {
          return M.copy(O);
        }),
        (this.getViewport = function (M) {
          return M.copy(Le);
        }),
        (this.setViewport = function (M, G, w, F) {
          M.isVector4 ? Le.set(M.x, M.y, M.z, M.w) : Le.set(M, G, w, F), Y.viewport(O.copy(Le).multiplyScalar(J).round());
        }),
        (this.getScissor = function (M) {
          return M.copy(je);
        }),
        (this.setScissor = function (M, G, w, F) {
          M.isVector4 ? je.set(M.x, M.y, M.z, M.w) : je.set(M, G, w, F), Y.scissor(z.copy(je).multiplyScalar(J).round());
        }),
        (this.getScissorTest = function () {
          return rt;
        }),
        (this.setScissorTest = function (M) {
          Y.setScissorTest((rt = M));
        }),
        (this.setOpaqueSort = function (M) {
          Ce = M;
        }),
        (this.setTransparentSort = function (M) {
          xe = M;
        }),
        (this.getClearColor = function (M) {
          return M.copy(ke.getClearColor());
        }),
        (this.setClearColor = function () {
          ke.setClearColor(...arguments);
        }),
        (this.getClearAlpha = function () {
          return ke.getClearAlpha();
        }),
        (this.setClearAlpha = function () {
          ke.setClearAlpha(...arguments);
        }),
        (this.clear = function (M = !0, G = !0, w = !0) {
          let F = 0;
          if (M) {
            let R = !1;
            if (N !== null) {
              let U = N.texture.format;
              R = U === nl || U === tl || U === el;
            }
            if (R) {
              let U = N.texture.type,
                W = U === Nn || U === Di || U === sr || U === ar || U === $o || U === jo,
                Z = ke.getClearColor(),
                te = ke.getClearAlpha(),
                ye = Z.r,
                be = Z.g,
                Ae = Z.b;
              W
                ? ((g[0] = ye), (g[1] = be), (g[2] = Ae), (g[3] = te), b.clearBufferuiv(b.COLOR, 0, g))
                : ((x[0] = ye), (x[1] = be), (x[2] = Ae), (x[3] = te), b.clearBufferiv(b.COLOR, 0, x));
            } else F |= b.COLOR_BUFFER_BIT;
          }
          G && (F |= b.DEPTH_BUFFER_BIT), w && ((F |= b.STENCIL_BUFFER_BIT), this.state.buffers.stencil.setMask(4294967295)), b.clear(F);
        }),
        (this.clearColor = function () {
          this.clear(!0, !1, !1);
        }),
        (this.clearDepth = function () {
          this.clear(!1, !0, !1);
        }),
        (this.clearStencil = function () {
          this.clear(!1, !1, !0);
        }),
        (this.dispose = function () {
          t.removeEventListener("webglcontextlost", Me, !1),
            t.removeEventListener("webglcontextrestored", Oe, !1),
            t.removeEventListener("webglcontextcreationerror", _e, !1),
            ke.dispose(),
            se.dispose(),
            He.dispose(),
            ce.dispose(),
            ze.dispose(),
            Ne.dispose(),
            H.dispose(),
            Re.dispose(),
            Ge.dispose(),
            ie.dispose(),
            ge.dispose(),
            ge.removeEventListener("sessionstart", xn),
            ge.removeEventListener("sessionend", $l),
            _i.stop();
        });
      function Me(M) {
        M.preventDefault(), console.log("THREE.WebGLRenderer: Context Lost."), (P = !0);
      }
      function Oe() {
        console.log("THREE.WebGLRenderer: Context Restored."), (P = !1);
        let M = le.autoReset,
          G = Se.enabled,
          w = Se.autoUpdate,
          F = Se.needsUpdate,
          R = Se.type;
        B(), (le.autoReset = M), (Se.enabled = G), (Se.autoUpdate = w), (Se.needsUpdate = F), (Se.type = R);
      }
      function _e(M) {
        console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ", M.statusMessage);
      }
      function ae(M) {
        let G = M.target;
        G.removeEventListener("dispose", ae), Be(G);
      }
      function Be(M) {
        Je(M), ce.remove(M);
      }
      function Je(M) {
        let G = ce.get(M).programs;
        G !== void 0 &&
          (G.forEach(function (w) {
            ie.releaseProgram(w);
          }),
          M.isShaderMaterial && ie.releaseShaderCache(M));
      }
      this.renderBufferDirect = function (M, G, w, F, R, U) {
        G === null && (G = De);
        let W = R.isMesh && R.matrixWorld.determinant() < 0,
          Z = yn(M, G, w, F, R);
        Y.setMaterial(F, W);
        let te = w.index,
          ye = 1;
        if (F.wireframe === !0) {
          if (((te = _.getWireframeAttribute(w)), te === void 0)) return;
          ye = 2;
        }
        let be = w.drawRange,
          Ae = w.attributes.position,
          Ye = be.start * ye,
          qe = (be.start + be.count) * ye;
        U !== null && ((Ye = Math.max(Ye, U.start * ye)), (qe = Math.min(qe, (U.start + U.count) * ye))),
          te !== null
            ? ((Ye = Math.max(Ye, 0)), (qe = Math.min(qe, te.count)))
            : Ae != null && ((Ye = Math.max(Ye, 0)), (qe = Math.min(qe, Ae.count)));
        let K = qe - Ye;
        if (K < 0 || K === 1 / 0) return;
        Re.setup(R, F, Z, w, te);
        let pe,
          me = Ie;
        if ((te !== null && ((pe = A.get(te)), (me = We), me.setIndex(pe)), R.isMesh))
          F.wireframe === !0 ? (Y.setLineWidth(F.wireframeLinewidth * V()), me.setMode(b.LINES)) : me.setMode(b.TRIANGLES);
        else if (R.isLine) {
          let we = F.linewidth;
          we === void 0 && (we = 1),
            Y.setLineWidth(we * V()),
            R.isLineSegments ? me.setMode(b.LINES) : R.isLineLoop ? me.setMode(b.LINE_LOOP) : me.setMode(b.LINE_STRIP);
        } else R.isPoints ? me.setMode(b.POINTS) : R.isSprite && me.setMode(b.TRIANGLES);
        if (R.isBatchedMesh)
          if (R._multiDrawInstances !== null)
            Gs(
              "THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection.",
            ),
              me.renderMultiDrawInstances(R._multiDrawStarts, R._multiDrawCounts, R._multiDrawCount, R._multiDrawInstances);
          else if (Q.get("WEBGL_multi_draw")) me.renderMultiDraw(R._multiDrawStarts, R._multiDrawCounts, R._multiDrawCount);
          else {
            let we = R._multiDrawStarts,
              Ve = R._multiDrawCounts,
              Ze = R._multiDrawCount,
              wt = te ? A.get(te).bytesPerElement : 1,
              At = ce.get(F).currentProgram.getUniforms();
            for (let ut = 0; ut < Ze; ut++) At.setValue(b, "_gl_DrawID", ut), me.render(we[ut] / wt, Ve[ut]);
          }
        else if (R.isInstancedMesh) me.renderInstances(Ye, K, R.count);
        else if (w.isInstancedBufferGeometry) {
          let we = w._maxInstanceCount !== void 0 ? w._maxInstanceCount : 1 / 0,
            Ve = Math.min(w.instanceCount, we);
          me.renderInstances(Ye, K, Ve);
        } else me.render(Ye, K);
      };
      function mt(M, G, w) {
        M.transparent === !0 && M.side === sn && M.forceSinglePass === !1
          ? ((M.side = Zt), (M.needsUpdate = !0), ki(M, G, w), (M.side = Ln), (M.needsUpdate = !0), ki(M, G, w), (M.side = sn))
          : ki(M, G, w);
      }
      (this.compile = function (M, G, w = null) {
        w === null && (w = M),
          (h = He.get(w)),
          h.init(G),
          T.push(h),
          w.traverseVisible(function (R) {
            R.isLight && R.layers.test(G.layers) && (h.pushLight(R), R.castShadow && h.pushShadow(R));
          }),
          M !== w &&
            M.traverseVisible(function (R) {
              R.isLight && R.layers.test(G.layers) && (h.pushLight(R), R.castShadow && h.pushShadow(R));
            }),
          h.setupLights();
        let F = new Set();
        return (
          M.traverse(function (R) {
            if (!(R.isMesh || R.isPoints || R.isLine || R.isSprite)) return;
            let U = R.material;
            if (U)
              if (Array.isArray(U))
                for (let W = 0; W < U.length; W++) {
                  let Z = U[W];
                  mt(Z, w, R), F.add(Z);
                }
              else mt(U, w, R), F.add(U);
          }),
          (h = T.pop()),
          F
        );
      }),
        (this.compileAsync = function (M, G, w = null) {
          let F = this.compile(M, G, w);
          return new Promise((R) => {
            function U() {
              if (
                (F.forEach(function (W) {
                  ce.get(W).currentProgram.isReady() && F.delete(W);
                }),
                F.size === 0)
              ) {
                R(M);
                return;
              }
              setTimeout(U, 10);
            }
            Q.get("KHR_parallel_shader_compile") !== null ? U() : setTimeout(U, 10);
          });
        });
      let tt = null;
      function Et(M) {
        tt && tt(M);
      }
      function xn() {
        _i.stop();
      }
      function $l() {
        _i.start();
      }
      let _i = new Id();
      _i.setAnimationLoop(Et),
        typeof self < "u" && _i.setContext(self),
        (this.setAnimationLoop = function (M) {
          (tt = M), ge.setAnimationLoop(M), M === null ? _i.stop() : _i.start();
        }),
        ge.addEventListener("sessionstart", xn),
        ge.addEventListener("sessionend", $l),
        (this.render = function (M, G) {
          if (G !== void 0 && G.isCamera !== !0) {
            console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");
            return;
          }
          if (P === !0) return;
          if (
            (M.matrixWorldAutoUpdate === !0 && M.updateMatrixWorld(),
            G.parent === null && G.matrixWorldAutoUpdate === !0 && G.updateMatrixWorld(),
            ge.enabled === !0 && ge.isPresenting === !0 && (ge.cameraAutoUpdate === !0 && ge.updateCamera(G), (G = ge.getCamera())),
            M.isScene === !0 && M.onBeforeRender(y, M, G, N),
            (h = He.get(M, T.length)),
            h.init(G),
            T.push(h),
            re.multiplyMatrices(G.projectionMatrix, G.matrixWorldInverse),
            et.setFromProjectionMatrix(re, Fn, G.reversedDepth),
            (j = this.localClippingEnabled),
            (ee = Te.init(this.clippingPlanes, j)),
            (m = se.get(M, v.length)),
            m.init(),
            v.push(m),
            ge.enabled === !0 && ge.isPresenting === !0)
          ) {
            let U = y.xr.getDepthSensingMesh();
            U !== null && gs(U, G, -1 / 0, y.sortObjects);
          }
          gs(M, G, 0, y.sortObjects),
            m.finish(),
            y.sortObjects === !0 && m.sort(Ce, xe),
            (k = ge.enabled === !1 || ge.isPresenting === !1 || ge.hasDepthSensing() === !1),
            k && ke.addToRenderList(m, M),
            this.info.render.frame++,
            ee === !0 && Te.beginShadows();
          let w = h.state.shadowsArray;
          Se.render(w, M, G), ee === !0 && Te.endShadows(), this.info.autoReset === !0 && this.info.reset();
          let F = m.opaque,
            R = m.transmissive;
          if ((h.setupLights(), G.isArrayCamera)) {
            let U = G.cameras;
            if (R.length > 0)
              for (let W = 0, Z = U.length; W < Z; W++) {
                let te = U[W];
                xi(F, R, M, te);
              }
            k && ke.render(M);
            for (let W = 0, Z = U.length; W < Z; W++) {
              let te = U[W];
              _s(m, M, te, te.viewport);
            }
          } else R.length > 0 && xi(F, R, M, G), k && ke.render(M), _s(m, M, G);
          N !== null && I === 0 && (de.updateMultisampleRenderTarget(N), de.updateRenderTargetMipmap(N)),
            M.isScene === !0 && M.onAfterRender(y, M, G),
            Re.resetDefaultState(),
            (E = -1),
            (S = null),
            T.pop(),
            T.length > 0 ? ((h = T[T.length - 1]), ee === !0 && Te.setGlobalState(y.clippingPlanes, h.state.camera)) : (h = null),
            v.pop(),
            v.length > 0 ? (m = v[v.length - 1]) : (m = null);
        });
      function gs(M, G, w, F) {
        if (M.visible === !1) return;
        if (M.layers.test(G.layers)) {
          if (M.isGroup) w = M.renderOrder;
          else if (M.isLOD) M.autoUpdate === !0 && M.update(G);
          else if (M.isLight) h.pushLight(M), M.castShadow && h.pushShadow(M);
          else if (M.isSprite) {
            if (!M.frustumCulled || et.intersectsSprite(M)) {
              F && Xe.setFromMatrixPosition(M.matrixWorld).applyMatrix4(re);
              let W = H.update(M),
                Z = M.material;
              Z.visible && m.push(M, W, Z, w, Xe.z, null);
            }
          } else if ((M.isMesh || M.isLine || M.isPoints) && (!M.frustumCulled || et.intersectsObject(M))) {
            let W = H.update(M),
              Z = M.material;
            if (
              (F &&
                (M.boundingSphere !== void 0
                  ? (M.boundingSphere === null && M.computeBoundingSphere(), Xe.copy(M.boundingSphere.center))
                  : (W.boundingSphere === null && W.computeBoundingSphere(), Xe.copy(W.boundingSphere.center)),
                Xe.applyMatrix4(M.matrixWorld).applyMatrix4(re)),
              Array.isArray(Z))
            ) {
              let te = W.groups;
              for (let ye = 0, be = te.length; ye < be; ye++) {
                let Ae = te[ye],
                  Ye = Z[Ae.materialIndex];
                Ye && Ye.visible && m.push(M, W, Ye, w, Xe.z, Ae);
              }
            } else Z.visible && m.push(M, W, Z, w, Xe.z, null);
          }
        }
        let U = M.children;
        for (let W = 0, Z = U.length; W < Z; W++) gs(U[W], G, w, F);
      }
      function _s(M, G, w, F) {
        let R = M.opaque,
          U = M.transmissive,
          W = M.transparent;
        h.setupLightsView(w),
          ee === !0 && Te.setGlobalState(y.clippingPlanes, w),
          F && Y.viewport(O.copy(F)),
          R.length > 0 && xs(R, G, w),
          U.length > 0 && xs(U, G, w),
          W.length > 0 && xs(W, G, w),
          Y.buffers.depth.setTest(!0),
          Y.buffers.depth.setMask(!0),
          Y.buffers.color.setMask(!0),
          Y.setPolygonOffset(!1);
      }
      function xi(M, G, w, F) {
        if ((w.isScene === !0 ? w.overrideMaterial : null) !== null) return;
        h.state.transmissionRenderTarget[F.id] === void 0 &&
          (h.state.transmissionRenderTarget[F.id] = new Xn(1, 1, {
            generateMipmaps: !0,
            type: Q.has("EXT_color_buffer_half_float") || Q.has("EXT_color_buffer_float") ? rr : Nn,
            minFilter: Li,
            samples: 4,
            stencilBuffer: r,
            resolveDepthBuffer: !1,
            resolveStencilBuffer: !1,
            colorSpace: lt.workingColorSpace,
          }));
        let U = h.state.transmissionRenderTarget[F.id],
          W = F.viewport || O;
        U.setSize(W.z * y.transmissionResolutionScale, W.w * y.transmissionResolutionScale);
        let Z = y.getRenderTarget(),
          te = y.getActiveCubeFace(),
          ye = y.getActiveMipmapLevel();
        y.setRenderTarget(U),
          y.getClearColor($),
          (oe = y.getClearAlpha()),
          oe < 1 && y.setClearColor(16777215, 0.5),
          y.clear(),
          k && ke.render(w);
        let be = y.toneMapping;
        y.toneMapping = fi;
        let Ae = F.viewport;
        if (
          (F.viewport !== void 0 && (F.viewport = void 0),
          h.setupLightsView(F),
          ee === !0 && Te.setGlobalState(y.clippingPlanes, F),
          xs(M, w, F),
          de.updateMultisampleRenderTarget(U),
          de.updateRenderTargetMipmap(U),
          Q.has("WEBGL_multisampled_render_to_texture") === !1)
        ) {
          let Ye = !1;
          for (let qe = 0, K = G.length; qe < K; qe++) {
            let pe = G[qe],
              me = pe.object,
              we = pe.geometry,
              Ve = pe.material,
              Ze = pe.group;
            if (Ve.side === sn && me.layers.test(F.layers)) {
              let wt = Ve.side;
              (Ve.side = Zt), (Ve.needsUpdate = !0), jn(me, w, F, we, Ve, Ze), (Ve.side = wt), (Ve.needsUpdate = !0), (Ye = !0);
            }
          }
          Ye === !0 && (de.updateMultisampleRenderTarget(U), de.updateRenderTargetMipmap(U));
        }
        y.setRenderTarget(Z, te, ye), y.setClearColor($, oe), Ae !== void 0 && (F.viewport = Ae), (y.toneMapping = be);
      }
      function xs(M, G, w) {
        let F = G.isScene === !0 ? G.overrideMaterial : null;
        for (let R = 0, U = M.length; R < U; R++) {
          let W = M[R],
            Z = W.object,
            te = W.geometry,
            ye = W.group,
            be = W.material;
          be.allowOverride === !0 && F !== null && (be = F), Z.layers.test(w.layers) && jn(Z, G, w, te, be, ye);
        }
      }
      function jn(M, G, w, F, R, U) {
        M.onBeforeRender(y, G, w, F, R, U),
          M.modelViewMatrix.multiplyMatrices(w.matrixWorldInverse, M.matrixWorld),
          M.normalMatrix.getNormalMatrix(M.modelViewMatrix),
          R.onBeforeRender(y, G, w, F, M, U),
          R.transparent === !0 && R.side === sn && R.forceSinglePass === !1
            ? ((R.side = Zt),
              (R.needsUpdate = !0),
              y.renderBufferDirect(w, G, F, R, M, U),
              (R.side = Ln),
              (R.needsUpdate = !0),
              y.renderBufferDirect(w, G, F, R, M, U),
              (R.side = sn))
            : y.renderBufferDirect(w, G, F, R, M, U),
          M.onAfterRender(y, G, w, F, R, U);
      }
      function ki(M, G, w) {
        G.isScene !== !0 && (G = De);
        let F = ce.get(M),
          R = h.state.lights,
          U = h.state.shadowsArray,
          W = R.state.version,
          Z = ie.getParameters(M, R.state, U, G, w),
          te = ie.getProgramCacheKey(Z),
          ye = F.programs;
        (F.environment = M.isMeshStandardMaterial ? G.environment : null),
          (F.fog = G.fog),
          (F.envMap = (M.isMeshStandardMaterial ? Ne : ze).get(M.envMap || F.environment)),
          (F.envMapRotation = F.environment !== null && M.envMap === null ? G.environmentRotation : M.envMapRotation),
          ye === void 0 && (M.addEventListener("dispose", ae), (ye = new Map()), (F.programs = ye));
        let be = ye.get(te);
        if (be !== void 0) {
          if (F.currentProgram === be && F.lightsStateVersion === W) return Sa(M, Z), be;
        } else
          (Z.uniforms = ie.getUniforms(M)),
            M.onBeforeCompile(Z, y),
            (be = ie.acquireProgram(Z, te)),
            ye.set(te, be),
            (F.uniforms = Z.uniforms);
        let Ae = F.uniforms;
        return (
          ((!M.isShaderMaterial && !M.isRawShaderMaterial) || M.clipping === !0) && (Ae.clippingPlanes = Te.uniform),
          Sa(M, Z),
          (F.needsLights = jl(M)),
          (F.lightsStateVersion = W),
          F.needsLights &&
            ((Ae.ambientLightColor.value = R.state.ambient),
            (Ae.lightProbe.value = R.state.probe),
            (Ae.directionalLights.value = R.state.directional),
            (Ae.directionalLightShadows.value = R.state.directionalShadow),
            (Ae.spotLights.value = R.state.spot),
            (Ae.spotLightShadows.value = R.state.spotShadow),
            (Ae.rectAreaLights.value = R.state.rectArea),
            (Ae.ltc_1.value = R.state.rectAreaLTC1),
            (Ae.ltc_2.value = R.state.rectAreaLTC2),
            (Ae.pointLights.value = R.state.point),
            (Ae.pointLightShadows.value = R.state.pointShadow),
            (Ae.hemisphereLights.value = R.state.hemi),
            (Ae.directionalShadowMap.value = R.state.directionalShadowMap),
            (Ae.directionalShadowMatrix.value = R.state.directionalShadowMatrix),
            (Ae.spotShadowMap.value = R.state.spotShadowMap),
            (Ae.spotLightMatrix.value = R.state.spotLightMatrix),
            (Ae.spotLightMap.value = R.state.spotLightMap),
            (Ae.pointShadowMap.value = R.state.pointShadowMap),
            (Ae.pointShadowMatrix.value = R.state.pointShadowMatrix)),
          (F.currentProgram = be),
          (F.uniformsList = null),
          be
        );
      }
      function Vi(M) {
        if (M.uniformsList === null) {
          let G = M.currentProgram.getUniforms();
          M.uniformsList = hr.seqWithValue(G.seq, M.uniforms);
        }
        return M.uniformsList;
      }
      function Sa(M, G) {
        let w = ce.get(M);
        (w.outputColorSpace = G.outputColorSpace),
          (w.batching = G.batching),
          (w.batchingColor = G.batchingColor),
          (w.instancing = G.instancing),
          (w.instancingColor = G.instancingColor),
          (w.instancingMorph = G.instancingMorph),
          (w.skinning = G.skinning),
          (w.morphTargets = G.morphTargets),
          (w.morphNormals = G.morphNormals),
          (w.morphColors = G.morphColors),
          (w.morphTargetsCount = G.morphTargetsCount),
          (w.numClippingPlanes = G.numClippingPlanes),
          (w.numIntersection = G.numClipIntersection),
          (w.vertexAlphas = G.vertexAlphas),
          (w.vertexTangents = G.vertexTangents),
          (w.toneMapping = G.toneMapping);
      }
      function yn(M, G, w, F, R) {
        G.isScene !== !0 && (G = De), de.resetTextureUnits();
        let U = G.fog,
          W = F.isMeshStandardMaterial ? G.environment : null,
          Z = N === null ? y.outputColorSpace : N.isXRRenderTarget === !0 ? N.texture.colorSpace : Ji,
          te = (F.isMeshStandardMaterial ? Ne : ze).get(F.envMap || W),
          ye = F.vertexColors === !0 && !!w.attributes.color && w.attributes.color.itemSize === 4,
          be = !!w.attributes.tangent && (!!F.normalMap || F.anisotropy > 0),
          Ae = !!w.morphAttributes.position,
          Ye = !!w.morphAttributes.normal,
          qe = !!w.morphAttributes.color,
          K = fi;
        F.toneMapped && (N === null || N.isXRRenderTarget === !0) && (K = y.toneMapping);
        let pe = w.morphAttributes.position || w.morphAttributes.normal || w.morphAttributes.color,
          me = pe !== void 0 ? pe.length : 0,
          we = ce.get(F),
          Ve = h.state.lights;
        if (ee === !0 && (j === !0 || M !== S)) {
          let Rt = M === S && F.id === E;
          Te.setState(F, M, Rt);
        }
        let Ze = !1;
        F.version === we.__version
          ? ((we.needsLights && we.lightsStateVersion !== Ve.state.version) ||
              we.outputColorSpace !== Z ||
              (R.isBatchedMesh && we.batching === !1) ||
              (!R.isBatchedMesh && we.batching === !0) ||
              (R.isBatchedMesh && we.batchingColor === !0 && R.colorTexture === null) ||
              (R.isBatchedMesh && we.batchingColor === !1 && R.colorTexture !== null) ||
              (R.isInstancedMesh && we.instancing === !1) ||
              (!R.isInstancedMesh && we.instancing === !0) ||
              (R.isSkinnedMesh && we.skinning === !1) ||
              (!R.isSkinnedMesh && we.skinning === !0) ||
              (R.isInstancedMesh && we.instancingColor === !0 && R.instanceColor === null) ||
              (R.isInstancedMesh && we.instancingColor === !1 && R.instanceColor !== null) ||
              (R.isInstancedMesh && we.instancingMorph === !0 && R.morphTexture === null) ||
              (R.isInstancedMesh && we.instancingMorph === !1 && R.morphTexture !== null) ||
              we.envMap !== te ||
              (F.fog === !0 && we.fog !== U) ||
              (we.numClippingPlanes !== void 0 && (we.numClippingPlanes !== Te.numPlanes || we.numIntersection !== Te.numIntersection)) ||
              we.vertexAlphas !== ye ||
              we.vertexTangents !== be ||
              we.morphTargets !== Ae ||
              we.morphNormals !== Ye ||
              we.morphColors !== qe ||
              we.toneMapping !== K ||
              we.morphTargetsCount !== me) &&
            (Ze = !0)
          : ((Ze = !0), (we.__version = F.version));
        let wt = we.currentProgram;
        Ze === !0 && (wt = ki(F, G, R));
        let At = !1,
          ut = !1,
          yi = !1,
          xt = wt.getUniforms(),
          bt = we.uniforms;
        if ((Y.useProgram(wt.program) && ((At = !0), (ut = !0), (yi = !0)), F.id !== E && ((E = F.id), (ut = !0)), At || S !== M)) {
          Y.buffers.depth.getReversed() && M.reversedDepth !== !0 && ((M._reversedDepth = !0), M.updateProjectionMatrix()),
            xt.setValue(b, "projectionMatrix", M.projectionMatrix),
            xt.setValue(b, "viewMatrix", M.matrixWorldInverse);
          let Ot = xt.map.cameraPosition;
          Ot !== void 0 && Ot.setValue(b, ue.setFromMatrixPosition(M.matrixWorld)),
            q.logarithmicDepthBuffer && xt.setValue(b, "logDepthBufFC", 2 / (Math.log(M.far + 1) / Math.LN2)),
            (F.isMeshPhongMaterial ||
              F.isMeshToonMaterial ||
              F.isMeshLambertMaterial ||
              F.isMeshBasicMaterial ||
              F.isMeshStandardMaterial ||
              F.isShaderMaterial) &&
              xt.setValue(b, "isOrthographic", M.isOrthographicCamera === !0),
            S !== M && ((S = M), (ut = !0), (yi = !0));
        }
        if (R.isSkinnedMesh) {
          xt.setOptional(b, R, "bindMatrix"), xt.setOptional(b, R, "bindMatrixInverse");
          let Rt = R.skeleton;
          Rt && (Rt.boneTexture === null && Rt.computeBoneTexture(), xt.setValue(b, "boneTexture", Rt.boneTexture, de));
        }
        R.isBatchedMesh &&
          (xt.setOptional(b, R, "batchingTexture"),
          xt.setValue(b, "batchingTexture", R._matricesTexture, de),
          xt.setOptional(b, R, "batchingIdTexture"),
          xt.setValue(b, "batchingIdTexture", R._indirectTexture, de),
          xt.setOptional(b, R, "batchingColorTexture"),
          R._colorsTexture !== null && xt.setValue(b, "batchingColorTexture", R._colorsTexture, de));
        let Vt = w.morphAttributes;
        if (
          ((Vt.position !== void 0 || Vt.normal !== void 0 || Vt.color !== void 0) && ve.update(R, w, wt),
          (ut || we.receiveShadow !== R.receiveShadow) &&
            ((we.receiveShadow = R.receiveShadow), xt.setValue(b, "receiveShadow", R.receiveShadow)),
          F.isMeshGouraudMaterial &&
            F.envMap !== null &&
            ((bt.envMap.value = te), (bt.flipEnvMap.value = te.isCubeTexture && te.isRenderTargetTexture === !1 ? -1 : 1)),
          F.isMeshStandardMaterial && F.envMap === null && G.environment !== null && (bt.envMapIntensity.value = G.environmentIntensity),
          ut &&
            (xt.setValue(b, "toneMappingExposure", y.toneMappingExposure),
            we.needsLights && xr(bt, yi),
            U && F.fog === !0 && fe.refreshFogUniforms(bt, U),
            fe.refreshMaterialUniforms(bt, F, J, he, h.state.transmissionRenderTarget[M.id]),
            hr.upload(b, Vi(we), bt, de)),
          F.isShaderMaterial && F.uniformsNeedUpdate === !0 && (hr.upload(b, Vi(we), bt, de), (F.uniformsNeedUpdate = !1)),
          F.isSpriteMaterial && xt.setValue(b, "center", R.center),
          xt.setValue(b, "modelViewMatrix", R.modelViewMatrix),
          xt.setValue(b, "normalMatrix", R.normalMatrix),
          xt.setValue(b, "modelMatrix", R.matrixWorld),
          F.isShaderMaterial || F.isRawShaderMaterial)
        ) {
          let Rt = F.uniformsGroups;
          for (let Ot = 0, Hn = Rt.length; Ot < Hn; Ot++) {
            let ln = Rt[Ot];
            Ge.update(ln, wt), Ge.bind(ln, wt);
          }
        }
        return wt;
      }
      function xr(M, G) {
        (M.ambientLightColor.needsUpdate = G),
          (M.lightProbe.needsUpdate = G),
          (M.directionalLights.needsUpdate = G),
          (M.directionalLightShadows.needsUpdate = G),
          (M.pointLights.needsUpdate = G),
          (M.pointLightShadows.needsUpdate = G),
          (M.spotLights.needsUpdate = G),
          (M.spotLightShadows.needsUpdate = G),
          (M.rectAreaLights.needsUpdate = G),
          (M.hemisphereLights.needsUpdate = G);
      }
      function jl(M) {
        return (
          M.isMeshLambertMaterial ||
          M.isMeshToonMaterial ||
          M.isMeshPhongMaterial ||
          M.isMeshStandardMaterial ||
          M.isShadowMaterial ||
          (M.isShaderMaterial && M.lights === !0)
        );
      }
      (this.getActiveCubeFace = function () {
        return C;
      }),
        (this.getActiveMipmapLevel = function () {
          return I;
        }),
        (this.getRenderTarget = function () {
          return N;
        }),
        (this.setRenderTargetTextures = function (M, G, w) {
          let F = ce.get(M);
          (F.__autoAllocateDepthBuffer = M.resolveDepthBuffer === !1),
            F.__autoAllocateDepthBuffer === !1 && (F.__useRenderToTexture = !1),
            (ce.get(M.texture).__webglTexture = G),
            (ce.get(M.depthTexture).__webglTexture = F.__autoAllocateDepthBuffer ? void 0 : w),
            (F.__hasExternalTextures = !0);
        }),
        (this.setRenderTargetFramebuffer = function (M, G) {
          let w = ce.get(M);
          (w.__webglFramebuffer = G), (w.__useDefaultFramebuffer = G === void 0);
        });
      let Ql = b.createFramebuffer();
      (this.setRenderTarget = function (M, G = 0, w = 0) {
        (N = M), (C = G), (I = w);
        let F = !0,
          R = null,
          U = !1,
          W = !1;
        if (M) {
          let te = ce.get(M);
          if (te.__useDefaultFramebuffer !== void 0) Y.bindFramebuffer(b.FRAMEBUFFER, null), (F = !1);
          else if (te.__webglFramebuffer === void 0) de.setupRenderTarget(M);
          else if (te.__hasExternalTextures) de.rebindTextures(M, ce.get(M.texture).__webglTexture, ce.get(M.depthTexture).__webglTexture);
          else if (M.depthBuffer) {
            let Ae = M.depthTexture;
            if (te.__boundDepthTexture !== Ae) {
              if (Ae !== null && ce.has(Ae) && (M.width !== Ae.image.width || M.height !== Ae.image.height))
                throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");
              de.setupDepthRenderbuffer(M);
            }
          }
          let ye = M.texture;
          (ye.isData3DTexture || ye.isDataArrayTexture || ye.isCompressedArrayTexture) && (W = !0);
          let be = ce.get(M).__webglFramebuffer;
          M.isWebGLCubeRenderTarget
            ? (Array.isArray(be[G]) ? (R = be[G][w]) : (R = be[G]), (U = !0))
            : M.samples > 0 && de.useMultisampledRTT(M) === !1
              ? (R = ce.get(M).__webglMultisampledFramebuffer)
              : Array.isArray(be)
                ? (R = be[w])
                : (R = be),
            O.copy(M.viewport),
            z.copy(M.scissor),
            (D = M.scissorTest);
        } else O.copy(Le).multiplyScalar(J).floor(), z.copy(je).multiplyScalar(J).floor(), (D = rt);
        if (
          (w !== 0 && (R = Ql),
          Y.bindFramebuffer(b.FRAMEBUFFER, R) && F && Y.drawBuffers(M, R),
          Y.viewport(O),
          Y.scissor(z),
          Y.setScissorTest(D),
          U)
        ) {
          let te = ce.get(M.texture);
          b.framebufferTexture2D(b.FRAMEBUFFER, b.COLOR_ATTACHMENT0, b.TEXTURE_CUBE_MAP_POSITIVE_X + G, te.__webglTexture, w);
        } else if (W) {
          let te = G;
          for (let ye = 0; ye < M.textures.length; ye++) {
            let be = ce.get(M.textures[ye]);
            b.framebufferTextureLayer(b.FRAMEBUFFER, b.COLOR_ATTACHMENT0 + ye, be.__webglTexture, w, te);
          }
        } else if (M !== null && w !== 0) {
          let te = ce.get(M.texture);
          b.framebufferTexture2D(b.FRAMEBUFFER, b.COLOR_ATTACHMENT0, b.TEXTURE_2D, te.__webglTexture, w);
        }
        E = -1;
      }),
        (this.readRenderTargetPixels = function (M, G, w, F, R, U, W, Z = 0) {
          if (!(M && M.isWebGLRenderTarget)) {
            console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");
            return;
          }
          let te = ce.get(M).__webglFramebuffer;
          if ((M.isWebGLCubeRenderTarget && W !== void 0 && (te = te[W]), te)) {
            Y.bindFramebuffer(b.FRAMEBUFFER, te);
            try {
              let ye = M.textures[Z],
                be = ye.format,
                Ae = ye.type;
              if (!q.textureFormatReadable(be)) {
                console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");
                return;
              }
              if (!q.textureTypeReadable(Ae)) {
                console.error(
                  "THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.",
                );
                return;
              }
              G >= 0 &&
                G <= M.width - F &&
                w >= 0 &&
                w <= M.height - R &&
                (M.textures.length > 1 && b.readBuffer(b.COLOR_ATTACHMENT0 + Z),
                b.readPixels(G, w, F, R, Ee.convert(be), Ee.convert(Ae), U));
            } finally {
              let ye = N !== null ? ce.get(N).__webglFramebuffer : null;
              Y.bindFramebuffer(b.FRAMEBUFFER, ye);
            }
          }
        }),
        (this.readRenderTargetPixelsAsync = async function (M, G, w, F, R, U, W, Z = 0) {
          if (!(M && M.isWebGLRenderTarget))
            throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");
          let te = ce.get(M).__webglFramebuffer;
          if ((M.isWebGLCubeRenderTarget && W !== void 0 && (te = te[W]), te))
            if (G >= 0 && G <= M.width - F && w >= 0 && w <= M.height - R) {
              Y.bindFramebuffer(b.FRAMEBUFFER, te);
              let ye = M.textures[Z],
                be = ye.format,
                Ae = ye.type;
              if (!q.textureFormatReadable(be))
                throw new Error(
                  "THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.",
                );
              if (!q.textureTypeReadable(Ae))
                throw new Error(
                  "THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.",
                );
              let Ye = b.createBuffer();
              b.bindBuffer(b.PIXEL_PACK_BUFFER, Ye),
                b.bufferData(b.PIXEL_PACK_BUFFER, U.byteLength, b.STREAM_READ),
                M.textures.length > 1 && b.readBuffer(b.COLOR_ATTACHMENT0 + Z),
                b.readPixels(G, w, F, R, Ee.convert(be), Ee.convert(Ae), 0);
              let qe = N !== null ? ce.get(N).__webglFramebuffer : null;
              Y.bindFramebuffer(b.FRAMEBUFFER, qe);
              let K = b.fenceSync(b.SYNC_GPU_COMMANDS_COMPLETE, 0);
              return (
                b.flush(),
                await id(b, K, 4),
                b.bindBuffer(b.PIXEL_PACK_BUFFER, Ye),
                b.getBufferSubData(b.PIXEL_PACK_BUFFER, 0, U),
                b.deleteBuffer(Ye),
                b.deleteSync(K),
                U
              );
            } else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.");
        }),
        (this.copyFramebufferToTexture = function (M, G = null, w = 0) {
          let F = Math.pow(2, -w),
            R = Math.floor(M.image.width * F),
            U = Math.floor(M.image.height * F),
            W = G !== null ? G.x : 0,
            Z = G !== null ? G.y : 0;
          de.setTexture2D(M, 0), b.copyTexSubImage2D(b.TEXTURE_2D, w, 0, 0, W, Z, R, U), Y.unbindTexture();
        });
      let ba = b.createFramebuffer(),
        ec = b.createFramebuffer();
      (this.copyTextureToTexture = function (M, G, w = null, F = null, R = 0, U = null) {
        U === null &&
          (R !== 0
            ? (Gs("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),
              (U = R),
              (R = 0))
            : (U = 0));
        let W,
          Z,
          te,
          ye,
          be,
          Ae,
          Ye,
          qe,
          K,
          pe = M.isCompressedTexture ? M.mipmaps[U] : M.image;
        if (w !== null)
          (W = w.max.x - w.min.x),
            (Z = w.max.y - w.min.y),
            (te = w.isBox3 ? w.max.z - w.min.z : 1),
            (ye = w.min.x),
            (be = w.min.y),
            (Ae = w.isBox3 ? w.min.z : 0);
        else {
          let Vt = Math.pow(2, -R);
          (W = Math.floor(pe.width * Vt)),
            (Z = Math.floor(pe.height * Vt)),
            M.isDataArrayTexture ? (te = pe.depth) : M.isData3DTexture ? (te = Math.floor(pe.depth * Vt)) : (te = 1),
            (ye = 0),
            (be = 0),
            (Ae = 0);
        }
        F !== null ? ((Ye = F.x), (qe = F.y), (K = F.z)) : ((Ye = 0), (qe = 0), (K = 0));
        let me = Ee.convert(G.format),
          we = Ee.convert(G.type),
          Ve;
        G.isData3DTexture
          ? (de.setTexture3D(G, 0), (Ve = b.TEXTURE_3D))
          : G.isDataArrayTexture || G.isCompressedArrayTexture
            ? (de.setTexture2DArray(G, 0), (Ve = b.TEXTURE_2D_ARRAY))
            : (de.setTexture2D(G, 0), (Ve = b.TEXTURE_2D)),
          b.pixelStorei(b.UNPACK_FLIP_Y_WEBGL, G.flipY),
          b.pixelStorei(b.UNPACK_PREMULTIPLY_ALPHA_WEBGL, G.premultiplyAlpha),
          b.pixelStorei(b.UNPACK_ALIGNMENT, G.unpackAlignment);
        let Ze = b.getParameter(b.UNPACK_ROW_LENGTH),
          wt = b.getParameter(b.UNPACK_IMAGE_HEIGHT),
          At = b.getParameter(b.UNPACK_SKIP_PIXELS),
          ut = b.getParameter(b.UNPACK_SKIP_ROWS),
          yi = b.getParameter(b.UNPACK_SKIP_IMAGES);
        b.pixelStorei(b.UNPACK_ROW_LENGTH, pe.width),
          b.pixelStorei(b.UNPACK_IMAGE_HEIGHT, pe.height),
          b.pixelStorei(b.UNPACK_SKIP_PIXELS, ye),
          b.pixelStorei(b.UNPACK_SKIP_ROWS, be),
          b.pixelStorei(b.UNPACK_SKIP_IMAGES, Ae);
        let xt = M.isDataArrayTexture || M.isData3DTexture,
          bt = G.isDataArrayTexture || G.isData3DTexture;
        if (M.isDepthTexture) {
          let Vt = ce.get(M),
            Rt = ce.get(G),
            Ot = ce.get(Vt.__renderTarget),
            Hn = ce.get(Rt.__renderTarget);
          Y.bindFramebuffer(b.READ_FRAMEBUFFER, Ot.__webglFramebuffer), Y.bindFramebuffer(b.DRAW_FRAMEBUFFER, Hn.__webglFramebuffer);
          for (let ln = 0; ln < te; ln++)
            xt &&
              (b.framebufferTextureLayer(b.READ_FRAMEBUFFER, b.COLOR_ATTACHMENT0, ce.get(M).__webglTexture, R, Ae + ln),
              b.framebufferTextureLayer(b.DRAW_FRAMEBUFFER, b.COLOR_ATTACHMENT0, ce.get(G).__webglTexture, U, K + ln)),
              b.blitFramebuffer(ye, be, W, Z, Ye, qe, W, Z, b.DEPTH_BUFFER_BIT, b.NEAREST);
          Y.bindFramebuffer(b.READ_FRAMEBUFFER, null), Y.bindFramebuffer(b.DRAW_FRAMEBUFFER, null);
        } else if (R !== 0 || M.isRenderTargetTexture || ce.has(M)) {
          let Vt = ce.get(M),
            Rt = ce.get(G);
          Y.bindFramebuffer(b.READ_FRAMEBUFFER, ba), Y.bindFramebuffer(b.DRAW_FRAMEBUFFER, ec);
          for (let Ot = 0; Ot < te; Ot++)
            xt
              ? b.framebufferTextureLayer(b.READ_FRAMEBUFFER, b.COLOR_ATTACHMENT0, Vt.__webglTexture, R, Ae + Ot)
              : b.framebufferTexture2D(b.READ_FRAMEBUFFER, b.COLOR_ATTACHMENT0, b.TEXTURE_2D, Vt.__webglTexture, R),
              bt
                ? b.framebufferTextureLayer(b.DRAW_FRAMEBUFFER, b.COLOR_ATTACHMENT0, Rt.__webglTexture, U, K + Ot)
                : b.framebufferTexture2D(b.DRAW_FRAMEBUFFER, b.COLOR_ATTACHMENT0, b.TEXTURE_2D, Rt.__webglTexture, U),
              R !== 0
                ? b.blitFramebuffer(ye, be, W, Z, Ye, qe, W, Z, b.COLOR_BUFFER_BIT, b.NEAREST)
                : bt
                  ? b.copyTexSubImage3D(Ve, U, Ye, qe, K + Ot, ye, be, W, Z)
                  : b.copyTexSubImage2D(Ve, U, Ye, qe, ye, be, W, Z);
          Y.bindFramebuffer(b.READ_FRAMEBUFFER, null), Y.bindFramebuffer(b.DRAW_FRAMEBUFFER, null);
        } else
          bt
            ? M.isDataTexture || M.isData3DTexture
              ? b.texSubImage3D(Ve, U, Ye, qe, K, W, Z, te, me, we, pe.data)
              : G.isCompressedArrayTexture
                ? b.compressedTexSubImage3D(Ve, U, Ye, qe, K, W, Z, te, me, pe.data)
                : b.texSubImage3D(Ve, U, Ye, qe, K, W, Z, te, me, we, pe)
            : M.isDataTexture
              ? b.texSubImage2D(b.TEXTURE_2D, U, Ye, qe, W, Z, me, we, pe.data)
              : M.isCompressedTexture
                ? b.compressedTexSubImage2D(b.TEXTURE_2D, U, Ye, qe, pe.width, pe.height, me, pe.data)
                : b.texSubImage2D(b.TEXTURE_2D, U, Ye, qe, W, Z, me, we, pe);
        b.pixelStorei(b.UNPACK_ROW_LENGTH, Ze),
          b.pixelStorei(b.UNPACK_IMAGE_HEIGHT, wt),
          b.pixelStorei(b.UNPACK_SKIP_PIXELS, At),
          b.pixelStorei(b.UNPACK_SKIP_ROWS, ut),
          b.pixelStorei(b.UNPACK_SKIP_IMAGES, yi),
          U === 0 && G.generateMipmaps && b.generateMipmap(Ve),
          Y.unbindTexture();
      }),
        (this.initRenderTarget = function (M) {
          ce.get(M).__webglFramebuffer === void 0 && de.setupRenderTarget(M);
        }),
        (this.initTexture = function (M) {
          M.isCubeTexture
            ? de.setTextureCube(M, 0)
            : M.isData3DTexture
              ? de.setTexture3D(M, 0)
              : M.isDataArrayTexture || M.isCompressedArrayTexture
                ? de.setTexture2DArray(M, 0)
                : de.setTexture2D(M, 0),
            Y.unbindTexture();
        }),
        (this.resetState = function () {
          (C = 0), (I = 0), (N = null), Y.reset(), Re.reset();
        }),
        typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
    }
    get coordinateSystem() {
      return Fn;
    }
    get outputColorSpace() {
      return this._outputColorSpace;
    }
    set outputColorSpace(e) {
      this._outputColorSpace = e;
      let t = this.getContext();
      (t.drawingBufferColorSpace = lt._getDrawingBufferColorSpace(e)), (t.unpackColorSpace = lt._getUnpackColorSpace());
    }
  };
  // PROMPT_FORMA_CHATGPT: the blocks from the database (RT.site, rich-site.js) — their places, outlines and floors; no data —
  // ChatGPT's three towers. rtPX/rtPZ — half the plaza, rtRX/rtRZ — the streets' axes (the model's ±69 × ±45 and ±75, ±51).
  var rtS = (window.RT && RT.site) || null,
    rtPX = rtS ? rtS.px : 69,
    rtPZ = rtS ? rtS.pz : 45,
    rtRX = rtS ? rtS.road.x : 75,
    rtRZ = rtS ? rtS.road.z : 51;
  // The units of the model with the database's site: every apartment, shop and penthouse of RT.data by its plan slot (the same
  // rows as ChatGPT's list below: block, floor, slot, number, rooms, area, kind).
  function rtRows() {
    let U = (window.RT && RT.data && RT.data.units) || {},
      out = [];
    for (let k of Object.keys(U)) {
      let [c, f, no] = k.split("|"),
        i = "ABC".indexOf(c),
        a = U[k];
      if (i < 0 || a.slot == null) continue;
      out.push([i, +f, +a.slot, isNaN(+no) ? no : +no, a.rooms || 0, a.area || 30, /commercial/i.test(a.kind) ? "Commercial" : /penthouse/i.test(a.kind) ? "Penthouse" : "Residential"]);
    }
    return out;
  }
  // a unit of the database's site: its polygon on the floor, the way out of its windows (rich-site.js)
  function rtU(i, f, u) {
    return rtS ? rtS.units(i, f).find((q) => q.slot === u) || null : null;
  }
  // A highlight (a floor, a unit) as the prism of a polygon in the scene; the outline (a child LineSegments) follows.
  function rtShape(m, ring, y0, y1) {
    let geo = new Wt();
    geo.setAttribute("position", new qt(window.S.richSite.prism(ring, y0, y1, { bottom: !0 }), 3)), geo.computeVertexNormals(), (geo.userData.rt = !0);
    m.geometry.userData.rt && m.geometry.dispose(), (m.geometry = geo), m.position.set(0, 0, 0), m.scale.set(1, 1, 1);
    for (let c of m.children) c.isLineSegments && (c.geometry.userData.rt && c.geometry.dispose(), (c.geometry = new $s(geo)), (c.geometry.userData.rt = !0));
    m.visible = !0;
  }
  var Ft = rtS
    ? rtS.blocks.map((b) => ({ x: b.x, z: b.z, n: b.n, letter: b.code, b }))
    : [
      { x: -42, z: -2, n: 22, letter: "A" },
      { x: 0, z: -19, n: 20, letter: "B" },
      { x: 42, z: -1, n: 20, letter: "C" },
    ],
    ot = 3.24,
    It = 0.36;
  function Nd(i = !0) {
    let e = 129,
      t = () => (e = (Math.imul(e, 1664525) + 1013904223) >>> 0) / 4294967296,
      n = new Gt(),
      s = {},
      r = {},
      a = {},
      o = [],
      c = [],
      l = [],
      u = [],
      d = [],
      f = [],
      p = new hi(0.5, 1, 4),
      g = new Yt(),
      x = new nn(),
      m = new Ri(0.5, 0.5, 1, 16),
      h = new Jr(0.5, 0),
      v = new jr(0.5, 1),
      T = new hi(0.5, 1, 9),
      y = new yt(),
      P = new $e(),
      C = null,
      I = "Plaza",
      N = 0,
      E = 0,
      S = 0;
    function O(k = 0, V = 0, b = 0) {
      (N = k), (E = V), (S = b);
    }
    function z(k, V, b, X, Q, q, Y, le, ce, de = 0, ze = 0, Ne = 0) {
      let A = I + "-" + k.uuid + V,
        _ = (r[A] ??= { g: k, m: V, group: I, tr: [], colors: [], lots: [] });
      y.position.set(N + Math.cos(S) * X + Math.sin(S) * q, Q, E + Math.cos(S) * q - Math.sin(S) * X),
        y.rotation.set(Ne, de + S, ze, "YXZ"),
        y.scale.set(Y, le, ce),
        y.updateMatrix(),
        _.lots.push(C),
        _.tr.push(y.matrix.clone()),
        _.colors.push(P.set(b).clone());
    }
    let D = (k, ...V) => z(g, "solid", k, ...V),
      $ = (k, ...V) => z(g, "light", k, ...V),
      oe = (k, V, b, X, Q, q) => z(x, "glass", k, V, b, X, Q, q, 1),
      ne = (k, V, b, X, Q) => z(x, "rail", 8760247, k, V, b, X, Q, 1),
      he = (k, ...V) => z(m, "solid", k, ...V),
      J = 16379867,
      Ce = 13483942,
      xe = 2700085,
      Le = 12943427,
      je = 8409138,
      rt = 16761719,
      et = 16772549,
      ee = (k) => k[Math.floor(t() * k.length)];
    function j(k, V, b, X) {
      D(8485484, k, V + 0.19 * X, b, 1.62 * X, 0.38 * X, 0.57 * X);
      for (let Q = -1; Q <= 1; Q++)
        z(h, "green", ee([5400115, 6585409, 8556613]), k + Q * X * 0.49, V + 0.52 * X, b, 0.78 * X, (0.51 + t() * 0.43) * X, 0.68 * X, t());
    }
    function re(k, V, b, X, Q = 0) {
      let q = X * (Q ? 0.23 : 0.65),
        Y = ee([5665080, 5399345, 7901772, 3693891, 4613689, 6914104, 8884804]);
      if ((he(6441271, k, V + X * 0.25, b, X * 0.047, X * 0.5, X * 0.047), Q))
        for (let le = 0; le < 3; le++)
          z(T, "green", Y, k, V + X * (0.42 + le * 0.14), b, q * (1 - le * 0.13), X * 0.65, q * (1 - le * 0.13), t());
      else
        for (let le = 0; le < 10; le++) {
          let ce = le * 2.4,
            de = q * (0.42 + t() * 0.29),
            ze = le < 7 ? 0.29 : 0.13;
          z(
            h,
            "green",
            P.set(Y)
              .multiplyScalar(0.72 + t() * 0.56)
              .getHex(),
            k + Math.sin(ce) * q * ze,
            V + X * (le < 7 ? 0.61 + t() * 0.17 : 0.82),
            b + Math.cos(ce) * q * ze,
            de,
            de * (0.97 + t() * 0.4),
            de,
            t(),
            t(),
          );
        }
      V < 1 && o.push([k, b, q]);
    }
    function ue(k, V, b, X) {
      let Q = k / 1.5;
      D(xe, 0, It + (b * ot) / 2, V - 0.23, k, b * ot, 0.4);
      for (let le = 2; le < b; le++) {
        let ce = It + le * ot;
        D(7430222, 0, ce + 0.22, V + 0.04, k, 0.44, 0.23), D(xe, 0, ce + ot - 0.16, V + 0.03, k, 0.32, 0.21);
        for (let de = 0; de < Q; de++) {
          let ze = -k / 2 + de * 1.5 + 0.75,
            Ne = t() < 0.36;
          oe(
            ee(Ne ? [16760179, 16768670, 15045456, 16768935] : [2178901, 2504516, 3164250, 6454404, 2571861]),
            ze,
            ce + 1.68,
            V + 0.08,
            1.465,
            2.79,
          ),
            D(xe, ze - 0.75, ce + 1.72, V + 0.115, 0.087, 2.87, 0.16);
        }
        D(xe, 0, ce + 2.57, V + 0.107, k, 0.048, 0.12);
        for (let de of [-1, 1]) {
          let ze = X ? 6.3 : 4.8,
            Ne = de * (k / 2 - ze / 2 + 0.72),
            A = ze + 1.44;
          D(J, Ne, ce + 0.08, V + 0.84, A, 0.26, 1.69),
            D(9593151, Ne, ce - 0.081, V + 0.84, A, 0.065, 1.63),
            ne(Ne, ce + 0.725, V + 1.631, A, 1.02),
            D(xe, Ne, ce + 1.25, V + 1.64, A, 0.05, 0.05);
          for (let _ = -2; _ <= 2; _++) D(xe, Ne + (_ * A) / 5, ce + 0.72, V + 1.645, 0.036, 1.02, 0.043);
          D(xe, Ne - de * A * 0.5, ce + 1.25, V + 0.83, 0.047, 0.05, 1.65),
            t() < 0.55 && j(Ne + de * 1.27, ce + 0.22, V + 1.18, 0.94),
            (le % 3 === 0 || le === b - 1) && $(rt, Ne, ce - 0.123, V + 1.698, A - 0.3, 0.088, 0.056);
        }
        (le % 3 === 0 || le === b - 1) && D(J, 0, ce + 0.065, V + 0.24, k - 0.3, 0.31, 0.47);
      }
      let q = ot * b;
      for (let le of [-1, 1]) {
        let ce = le * (k / 2 - (X ? 6.3 : 4.8));
        D(J, ce, It + ot + q / 2, V + 0.77, 0.64, q - 2 * ot, 1.62),
          D(Le, ce - le * 0.45, It + ot + q / 2, V + 0.42, 0.18, q - 2 * ot, 0.87),
          $(rt, ce + le * 0.326, It + ot + q / 2, V + 1.57, 0.038, q - 2 * ot, 0.08),
          D(xe, le * (k / 2 - 0.05), It + ot + q / 2, V, 0.21, q - 2 * ot, 0.39);
      }
      for (let le = -2; le <= 2; le++) D(Le, le * 0.35, It + ot + q / 2, V + 0.43, 0.15, q - 2 * ot, 0.76);
      for (let le of [-2, -1, 1, 2]) D(J, le * 2.13, It + ot + q / 2, V + 0.32, 0.23, q - 2 * ot, 0.64);
      for (let le = 0; le < 2; le++) {
        let ce = It + le * ot;
        D(xe, 0, ce + 1.55, V + 0.75, k + 2.7, 3.1, 1.65);
        for (let de = 0; de < Q + 2; de++) {
          let ze = -(k + 3) / 2 + de * 1.5 + 0.75;
          oe(de % 4 === 0 ? 11893063 : de % 3 ? 16767645 : 16759922, ze, ce + 1.43, V + 1.61, 1.49, 2.76),
            D(xe, ze - 0.75, ce + 1.44, V + 1.65, 0.082, 2.88, 0.16);
        }
        D(xe, 0, ce + 2.18, V + 1.66, k + 3, 0.067, 0.1), D(5257003, 0, ce + 2.77, V + 1.78, k + 3, 0.61, 0.42);
        for (let de = -1; de <= 1; de++)
          for (let ze of [-1, 1]) D(Le, (de * (k + 3)) / 3 + (ze * (k + 3)) / 6, ce + 1.52, V + 1.74, 0.22, 3.05, 0.56);
        D(J, 0, ce + 3.11, V + 1.24, k + 4.36, 0.31, 2), $(rt, 0, ce + 2.922, V + 2.21, k + 4.32, 0.083, 0.072);
      }
      if (X) {
        D(xe, 0, 3.29, V + 3.02, 7.45, 0.27, 3.37), $(rt, 0, 3.15, V + 4.71, 7.42, 0.055, 0.038);
        for (let le of [-1, 1]) D(Le, le * 3.57, 1.76, V + 4.37, 0.18, 2.94, 0.21);
      }
      let Y = It + q;
      D(J, 0, Y + 0.14, V + 0.7, k + 3.36, 0.44, 2),
        $(et, 0, Y - 0.105, V + 1.68, k + 3.35, 0.06, 0.052),
        ne(0, Y + 0.88, V + 1.54, k + 3.12, 1.15),
        D(xe, 0, Y + 1.49, V + 1.54, k + 3.12, 0.059, 0.06);
      for (let le = -3; le <= 3; le++) j(le * 2.4, Y + 0.4, V + 0.41, 1.45);
    }
    // a tower of the database: ChatGPT's facade along each edge of its outline (window.S.richSite.tower), the slabs as polygons
    let rtE = {
        O,
        D: (c, ...a) => D(c, ...a),
        L: (c, ...a) => $(c, ...a),
        Gl: (c, x, y, zz, w, h) => oe(c, x, y, zz, w, h),
        R: (x, y, zz, w, h) => ne(x, y, zz, w, h),
        P: (x, y, zz, w) => j(x, y, zz, w),
        T: (x, y, zz, w) => re(x, y, zz, w),
        c: { white: J, dark: xe, copper: Le, lightWarm: rt, lightCool: et, step: Ce },
        rnd: t,
        ot,
        It,
      },
      rtPoly = [];
    for (let F of Ft) {
      if (!F.b) continue;
      I = "Tower " + F.letter;
      window.S.richSite.tower(F.b, rtE);
      let sign = window.S.richSite.roof(F.b, rtE);
      f.push([sign.x, sign.y, sign.z, F.letter, sign.angle]);
      rtPoly.push([I, window.S.richSite.grow(F.b.ground, 2.6), 0, 0.36, 14669512]);
      for (let lv of F.b.levels) rtPoly.push([I, lv.ring, It + lv.to * ot - 0.1, It + lv.to * ot + 0.37, 10064778]);
    }
    for (let { x: k, z: V, n: b, letter: X, b: rtB } of Ft) {
      if (rtB) continue;
      I = "Tower " + X;
      let Q = It + b * ot;
      for (let q = 0; q < 4; q++) O(k, V, (q * Math.PI) / 2), ue(q % 2 ? 18 : 24, q % 2 ? 12 : 9, b, !(q % 2));
      O(k, V), D(10064778, 0, Q + 0.14, 0, 24, 0.47, 18), D(3226948, 0, Q + 1.94, -1, 13, 3.3, 8), D(J, 0, Q + 3.74, -1, 15, 0.41, 10);
      for (let q of [-1, 1]) {
        for (let Y = -4; Y <= 4; Y++) D(Le, Y * 1.45, Q + 1.94, q * 4.06 - 1, 0.12, 3.26, 0.18);
        for (let Y = -3; Y <= 3; Y++) D(je, q * 9.3, Q + 3.21, Y * 1.47, 0.23, 0.2, 1.52);
        for (let Y = -4; Y <= 4; Y++) D(Le, q * 9, Q + 3.39, Y * 1.25, 5.4, 0.15, 0.21);
        for (let Y of [-1, 1]) D(xe, q * 11.15, Q + 1.8, Y * 4.92, 0.16, 3, 0.16);
        re(q * 8.3, Q + 0.36, 5.17, 3.51), re(q * 8.37, Q + 0.36, -6, 3);
      }
      f.push([k, Q + 1.99, V + 3.14, X]), D(14669512, 0, 0.18, 0, 29, 0.36, 23), D(Ce, 0, 0.1, 11.88, 10, 0.2, 1.62);
    }
    // The yard of the database: the plaza of the site's size, the lawns and paths of the site plan, trees along the boundary and
    // the lawns, lamps along the paths and benches at the playground — on free ground only (RT.site.busy). ChatGPT's fountain,
    // pergolas and flower beds are not in the data and are left out.
    function rtYard() {
      O(), (I = "Park"), D(12236196, 0, -0.14, 0, 2 * rtPX, 0.32, 2 * rtPZ), D(14998215, 0, 0.042, 0, 2 * rtPX - 11, 0.055, 2 * rtPZ - 11);
      for (let k = -Math.floor((rtPX - 6) / 3); k <= Math.floor((rtPX - 6) / 3); k++) D(11643291, k * 3, 0.073, 0, 0.023, 0.01, 2 * rtPZ - 11);
      for (let k = -Math.floor((rtPZ - 6) / 3); k <= Math.floor((rtPZ - 6) / 3); k++) D(11643291, 0, 0.073, k * 3, 2 * rtPX - 11, 0.01, 0.023, 12);
      // the lawns just over the paving (0.07) and under the pitch and the playground (0.11): their markings stay seen
      for (let zn of rtS.lawns) rtPoly.push(["Park", zn.ring, 0.04, 0.085, 11775905], ["Park", window.S.richSite.grow(zn.ring, -0.22), 0.04, 0.09, 7508806]);
      for (let zn of rtS.paths) rtPoly.push(["Park", zn.ring, 0.04, 0.08, 15920866]);
      // the genplan's territory (PROMPT_GENPLAN_PODYEZD): sidewalks, entrances, driveways, surface parking, construction
      for (let [list, y, col] of [[rtS.sidewalks, 0.08, 14275786], [rtS.driveways, 0.081, 5922402], [rtS.parkings, 0.081, 6975090], [rtS.constructions, 0.082, 13214826], [rtS.entrances, 0.086, 9405560]])
        for (let zn of list || []) rtPoly.push(["Park", zn.ring, 0.04, y, col]);
      let along = (ring, step, off, fn) => {
        for (let ed of window.S.richSite.edges(ring)) {
          let n = Math.max(1, Math.round(ed.L / step));
          for (let q = 0; q < n; q++) {
            let u = (q + 0.5) / n, x = ed.a.x + (ed.b.x - ed.a.x) * u + ed.nx * off, zz = ed.a.z + (ed.b.z - ed.a.z) * u + ed.nz * off;
            rtS.busy(x, zz, 1.2) || fn(x, zz, ed);
          }
        }
      };
      rtS.boundary && along(rtS.boundary, 7, -3.2, (x, zz) => re(x, 0.34, zz, 4 + t() * 5, t() < 0.3));
      for (let zn of rtS.lawns) along(zn.ring, 9, -2.2, (x, zz) => re(x, 0.34, zz, 3.5 + t() * 4, t() < 0.25));
      for (let zn of rtS.lawns.concat(rtS.paths)) along(zn.ring, 14, 1.6, (x, zz) => { he(xe, x, 2.05, zz, 0.114, 4, 0.114), z(v, "light", et, x, 4.13, zz, 0.49, 0.56, 0.49), d.push([x, 4.1, zz]); });
      if (rtS.play)
        for (let sd of [-1, 1]) {
          let bx = rtS.play.x + sd * (rtS.play.hx + 2.2), bz = rtS.play.z;
          if (rtS.busy(bx, bz, 0.4)) continue;
          O(bx, bz, Math.PI / 2);
          for (let b of [0, 0.18, 0.36, 0.54]) D(je, 0, 0.61, b - 0.27, 3.2, 0.096, 0.15);
          for (let b of [-1, 1]) D(xe, b, 0.36, 0, 0.09, 0.58, 0.65);
          O();
        }
    }
    if (rtS) rtYard();
    else {
    O(), (I = "Park"), D(12236196, 0, -0.14, 0, 138, 0.32, 90), D(14998215, 0, 0.042, 4, 127, 0.055, 73);
    for (let k = -20; k <= 20; k++) D(11643291, k * 3, 0.073, 4, 0.023, 0.01, 73);
    for (let k = -10; k <= 12; k++) D(11643291, 0, 0.073, k * 3, 127, 0.01, 0.023, 12);
    function Xe(k, V, b, X) {
      D(11775905, k, 0.177, V, b, 0.28, X), D(7508806, k, 0.32, V, b - 0.44, 0.046, X - 0.44);
    }
    for (let k of [-1, 1]) {
      Xe(k * 60, 2, 9, 69);
      for (let V = 0; V < 14; V++) re(k * (58 + t() * 4), 0.34, -30 + 5 * V, 4 + t() * 6, V % 3 === 0);
      Xe(k * 20, -9, 9, 44);
      for (let V = -3; V < 4; V++) re(k * (19 + t() * 2), 0.34, -9 + V * 6, 4 + t() * 4, V % 2 === 0);
      Xe(k * 41, -29, 29, 9);
      for (let V = -3; V <= 3; V++) re(k * 41 + V * 4, 0.34, -29, 5 + t() * 4);
      for (let V of [20, 32]) {
        Xe(k * 26, V, 18, 8), Xe(k * 49, V, 11, 8);
        for (let b of [21, 27, 33, 46, 52]) {
          re(k * b, 0.34, V + t() * 2 - 1, 3.5 + t() * 3, b === 33);
          for (let X = -1; X < 2; X++) z(h, "green", 6846526, k * b + X * 1.04, 0.78, V - 2, 1.62, 1.35, 1.5, t());
        }
      }
      for (let V = 0; V < 13; V++) re(k * (4.6 + V * 5), 0, 42, 4 + t() * 3.6, V % 3 === 0);
      for (let V = 0; V < 6; V++) {
        let b = k * (8 + 10 * V);
        for (let X of [39, 14, -35])
          he(xe, b, 2.05, X, 0.114, 4, 0.114), z(v, "light", et, b, 4.13, X, 0.49, 0.56, 0.49), d.push([b, 4.1, X]);
      }
      for (let V of [16, 24, 32]) {
        for (let b of [0, 0.18, 0.36, 0.54]) D(je, k * 13, 0.61, V + b, 3.2, 0.096, 0.15);
        for (let b of [-1, 1]) D(xe, k * 13 + b, 0.36, V + 0.27, 0.09, 0.58, 0.65);
      }
      for (let V = 0; V < 12; V++) j(k * 11, 0.1, 5 + V * 2.6, 1.24);
    }
    for (let k of [-1, 1]) Xe(k * 6, 1, 8, 10), re(k * 6, 0.34, 1, 5.4);
    he(J, 0, 0.38, 21, 17, 0.63, 17),
      he(3761272, 0, 0.7, 21, 16.3, 0.08, 16.3),
      z(m, "water", 4434601, 0, 0.758, 21, 16, 0.04, 16),
      he(J, 0, 0.87, 21, 3, 0.27, 3);
    for (let k = 0; k < 24; k++) {
      let V = (k * Math.PI) / 12,
        b = 6 * Math.cos(V),
        X = 21 + 6 * Math.sin(V);
      z(v, "light", et, b, 0.82, X, 0.31, 0.19, 0.31), u.push([b, X, V]);
    }
    let De = new hi(0.5, 1, 12, 1, !0);
    for (let k of [-1, 1]) {
      for (let V = 0; V < 3; V++) {
        let b = k * (19 + V * 6),
          X = 26.05;
        he(xe, b, 1.57, X, 0.095, 3, 0.095),
          z(De, "solid", V === 1 ? 2582109 : 15117672, b, 3, X, 4.52, 0.84, 4.52),
          he(J, b, 2.59, X, 4.5, 0.09, 4.5),
          he(je, b, 0.91, X, 1.65, 0.12, 1.65);
        for (let Q = 0; Q < 4; Q++) {
          let q = (Q * Math.PI) / 2,
            Y = Math.sin(q),
            le = Math.cos(q);
          he(xe, b + Y * 1.24, 0.32, X + le * 1.24, 0.11, 0.55, 0.11),
            D(10709568, b + Y * 1.24, 0.56, X + le * 1.24, 0.61, 0.13, 0.63, q),
            D(3498585, b + Y * 1.53, 0.88, X + le * 1.53, 0.6, 0.65, 0.1, q),
            he(J, b + Y * 0.59, 1.08, X + le * 0.59, 0.15, 0.18, 0.15);
        }
      }
      for (let V of [24.18, 27.88]) {
        for (let b = 0; b <= 3; b++) he(xe, k * (16 + b * 6), 2.16, V, 0.075, 4.2, 0.075);
        for (let b = 0; b < 36; b++) {
          let X = k * (16 + b * 0.5),
            Q = ((b % 12) / 12) * Math.PI,
            q = 4.22 - 0.46 * Math.sin(Q);
          D(xe, X + k * 0.25, q - 0.06 * Math.cos(Q), V, 0.54, 0.025, 0.025, 0, -k * 0.24 * Math.cos(Q)),
            b % 2 === 1 && z(v, "light", 16763773, X, q - 0.09, V, 0.156, 0.19, 0.156);
        }
      }
      for (let V = 0; V < 70; V++) {
        let b = k * (17.75 + (V % 35) * 0.48),
          X = (V < 35 ? 23.4 : 35.58) + 0.18 * Math.sin(V * 8);
        z(h, "green", 4223812, b, 0.56, X, 0.65, 0.57, 0.68),
          z(v, "solid", [16030309, 16770227, 13322336][V % 3], b, 0.85, X, 0.32, 0.28, 0.34);
      }
    }
    }
    I = "Streets";
    for (let k of [-1, 1]) {
      let V = k * rtRZ,
        b = k * rtRX;
      D(4475218, 0, -0.098, V, i ? 900 : 2 * rtRX + 12, 0.17, 12), D(4475218, b, -0.11, 0, 12, 0.17, 2 * rtPZ);
      for (let X = -Math.floor((rtPX - 1) / 4); X <= Math.floor((rtPX - 1) / 4); X++) D(14866876, X * 4, 0.002, V, 2, 0.015, 0.11);
      for (let X = -Math.floor((rtPZ - 5) / 4); X <= Math.floor((rtPZ - 5) / 4); X++) D(14866876, b, 0.002, X * 4, 0.11, 0.015, 2);
      for (let X of [-4.6, 4.6]) D(16048312, 0, 0.002, V + X, 2 * rtPX + 1, 0.01, 0.1), D(16048312, b + X, 0.002, 0, 0.1, 0.01, 2 * rtPZ);
      for (let X = -5; X <= 5; X++) D(15920866, 0, 0.008, V + X * 0.88, 4.7, 0.015, 0.45);
    }
    if (i) {
      (I = "City"), D(8095839, 0, -0.24, 0, 2800, 0.15, 2800);
      let k = 4344148;
      for (let X of [-1, 1])
        for (let Q = 0; Q < 5; Q++) {
          let q = X * (rtRX + Q * 100),
            Y = X * (rtRZ + Q * 92);
          D(k, q, -0.098, 0, 12, 0.15, 915), Q && D(k, 0, -0.091, Y, 940, 0.162, 12);
          for (let le = -47; le < 48; le++)
            Q < 2 &&
              ((Math.abs(le) > 5 || Q) && D(15065036, q, -0.004, le * 9, 0.15, 0.015, 3.8),
              (Q || Math.abs(le) > 8) && D(15065036, le * 9, -0.003, Y, 3.8, 0.015, 0.15));
        }
      let V = (X, Q, q, Y, le, ce) => {
          C = { x: X, z: Q, h: le * 3.22 + 5 };
          let de = le * 3.22 + 1.3,
            ze = ee([14338483, 14339525, 11711152, 13149836, 14800063, 14142396, 11707275]),
            Ne = (A, _, H, ie, fe, se, He) => z(g, "city", A, _, H, ie, fe, se, He);
          if (ce === 0) {
            Ne(4614008, X, de / 2, Q, q, de, Y);
            for (let A = 0; A <= le; A += 2) D(13095888, X, A * 3.22 + 0.45, Q, q + 0.66, 0.35, Y + 0.66);
            for (let A of [-1, 1]) D(13944240, X + A * q * 0.43, de / 2, Q, 1.64, de + 0.3, Y + 0.43);
            D(xe, X, de + 0.24, Q, q + 1, 0.46, Y + 1), D(7832451, X, de + 1, Q, q * 0.79, 2, Y * 0.78);
          } else if (ce === 1) {
            Ne(ze, X, de / 2, Q, q, de, Y);
            for (let A of [-1, 1])
              Ne(8743259, X + A * q * 0.41, de * 0.445, Q, q * 0.24, de * 0.89, Y + 3),
                D(14666675, X + A * q * 0.41, de * 0.9, Q, q * 0.28, 0.65, Y + 3.8);
            D(15722198, X, de + 0.19, Q, q + 0.8, 0.65, Y + 0.8),
              z(p, "solid", ee([8868677, 5530208, 6906459]), X, de + 2.53, Q, q * 1.4, 3.8, Y * 1.4, b);
          } else if (ce === 2) {
            Ne(ze, X, de / 2, Q, q, de, Y), Ne(11117213, X, de + 1.9, Q, q * 0.72, 3.8, Y * 0.78);
            for (let A of [-1, 1])
              for (let _ = -1; _ <= 1; _++) {
                D(6315609, X + _ * q * 0.34, de / 2, Q + A * (Y / 2 + 0.32), q * 0.175, de, 0.85);
                for (let H = 1; H < le; H += 2) D(15589837, X + _ * q * 0.34, H * 3.22, Q + A * (Y / 2 + 0.95), q * 0.21, 0.41, 1.17);
              }
          } else if (ce === 3) {
            Ne(5731458, X, de * 0.5, Q, q, de, Y),
              Ne(ze, X - q * 0.21, de * 0.42, Q, q * 0.68, de * 0.84, Y + 1.67),
              D(12698301, X - q * 0.21, de * 0.84, Q, q * 0.7, 0.62, Y + 1.9);
            for (let A = 0; A < 5; A++) D(4541269, X + q * 0.5 - A * q * 0.06, de / 2, Q, 0.24, de, Y + 0.53);
            D(6909031, X, de + 0.4, Q, q * 0.95, 0.81, Y * 0.95);
          } else if (
            (Ne(ze, X, de / 2, Q, q, de, Y),
            D(15195594, X, de + 0.17, Q, q + 0.76, 0.54, Y + 0.73),
            D(11052185, X, de + 0.56, Q, q * 0.47, 0.91, Y * 0.73),
            le > 6)
          )
            for (let A of [-1, 1]) D(12367530, X + A * q * 0.395, de * 0.5, Q, 1.8, de, Y + 1.64);
          C = null;
        },
        b = Math.PI / 4;
      for (let X = -4; X <= 4; X++)
        for (let Q = -4; Q <= 4; Q++) {
          if (X === 0 && Q === 0) continue;
          let q = X === 0 ? 0 : Math.sign(X) * (rtRX + 50 + 100 * (Math.abs(X) - 1)),
            Y = Q === 0 ? 0 : Math.sign(Q) * (rtRZ + 46 + 92 * (Math.abs(Q) - 1)),
            le = X === 0 ? 2 * rtPX : 88,
            ce = Q === 0 ? 2 * rtPZ : 80;
          D(12433575, q, -0.097, Y, le, 0.172, ce), D(8294494, q, -0.051, Y, le - 5, 0.09, ce - 5);
          for (let ze of [-1, 1])
            D(11840670, q + ze * (le / 2 - 4), 0.014, Y, 1.7, 0.04, ce - 8),
              D(11840670, q, 0.015, Y + ze * (ce / 2 - 4), le - 8, 0.043, 1.65);
          let de = Math.abs(X) < 3 && Math.abs(Q) < 3;
          if (X === 0 && Q === -1) {
            D(14667442, 0, 0.09, Y, 93, 0.21, 58), D(15852228, 0, 4.1, Y - 13, 53, 8.2, 17), D(J, 0, 8.53, Y - 13, 55, 1.03, 20);
            for (let ze = -8; ze <= 8; ze++) he(J, ze * 3, 0.2 + 4, Y - 2.5, 0.98, 8, 0.98), he(Ce, ze * 3, 0.63, Y - 2.5, 1.53, 1.1, 1.53);
            D(J, 0, 8.76, Y - 2.4, 54, 1.65, 3.8),
              he(J, 0, 10.64, Y - 12, 17, 4.4, 17),
              z(v, "solid", 13280590, 0, 12.3, Y - 12, 17, 14, 17),
              he(13740611, 0, 20.6, Y - 12, 0.33, 4, 0.33),
              he(J, 0, 0.37, Y + 15, 18, 0.54, 18),
              he(3251379, 0, 0.66, Y + 15, 17, 0.12, 17),
              he(12896709, rtRX + 4, 32, Y + 33, 0.53, 64, 0.53),
              he(J, rtRX + 4, 1.36, Y + 33, 5.6, 2.7, 5.6);
            for (let ze of [-1, 1]) for (let Ne = -4; Ne < 5; Ne++) re(ze * 35, 0.03, Y + Ne * 7, 9, 1);
          } else if (X === 0 && Q === 1) {
            D(14733238, 0, 0.036, Y, 23, 0.11, 80);
            for (let ze of [-1, 1]) {
              for (let Ne = -4; Ne <= 4; Ne++) re(ze * 13, 0.02, Y + Ne * 8, 7.2), re(ze * 22, 0.02, Y + Ne * 8, 5.5, !0);
              for (let Ne of [-1, 1]) V(ze * 53, Y + Ne * 17, 21, 18, 3, 1);
            }
            D(5680819, 0, 0.12, Y, 9, 0.19, 48);
          } else {
            let ze = X === 0 ? 4 : 2;
            for (let Ne = 0; Ne < ze; Ne++)
              for (let A of [-1, 1]) {
                let _ = q + ((Ne - (ze - 1) / 2) * (le - 8)) / ze,
                  H = Y + A * 17,
                  ie = 2 + Math.floor(t() ** 1.7 * (de ? 13 : 18));
                Math.hypot(_, H) < 157 * (rtRX / 75) && (ie = Math.min(6, ie)), Math.abs(_) < rtRX + 15 && H > 0 && H < rtRZ + 159 && (ie = Math.min(4, ie));
                let fe = de ? Math.floor(t() * 5) : 4;
                V(_, H, 16 + t() * 10, 13 + t() * 9, ie, fe);
              }
          }
          for (let ze of [-1, 1])
            for (let Ne = -3; Ne <= 3; Ne++) {
              let A = q + Ne * le * 0.13,
                _ = Y + ze * (ce / 2 - 7);
              if (
                (de && Math.hypot(A, _) < 167 * (rtRX / 75)
                  ? re(A, 0.01, _, 5 + t() * 5, Ne % 3 === 0)
                  : z(h, "green", ee([5600578, 7176258, 3759421]), A, 3, _, 7, 9, 7, t()),
                de)
              ) {
                let H = q + ze * (le / 2 - 7),
                  ie = Y + Ne * ce * 0.126;
                z(h, "green", ee([6653259, 8426568, 3627573]), H, 3.15, ie, 6, 8, 6, t());
              }
            }
        }
      for (let X = 0; X < 280; X++) {
        let Q = t() * Math.PI * 2,
          q = 466 + t() * 240,
          Y = Math.sin(Q) * q,
          le = Math.cos(Q) * q,
          ce = 3 + t() * 42;
        z(g, "city", ee([12429456, 10986660, 13354685, 8887452]), Y, ce / 2, le, 10 + t() * 22, ce, 11 + t() * 19);
      }
    }
    for (let k = 0; k < (i ? 32 : 12); k++) {
      (I = "Car " + k), O();
      let V = ee([15461092, 1910572, 14145755, 8667191, 3228500, 13413985]);
      D(V, 0, 0.675, 0, 4.54, 0.75, 1.88),
        D(1649461, -0.17, 1.19, 0, 2.59, 0.58, 1.67),
        D(2897212, 2.272, 0.644, 0, 0.052, 0.33, 0.93),
        D(15462388, 2.31, 0.52, 0, 0.04, 0.16, 0.53),
        D(2435882, 0, 0.37, 0, 4.3, 0.16, 1.89),
        D(V, -0.16, 1.498, 0, 2.44, 0.089, 1.69);
      for (let Q of [-1, 1]) {
        D(xe, Q * 1.48 - 0.16, 1.19, 0, 0.06, 0.76, 1.66, 0, -Q * 0.59),
          D(V, -0.17, 1.18, Q * 0.844, 0.11, 0.57, 0.05),
          D(V, 1.08, 1.05, Q * 1.02, 0.32, 0.14, 0.26),
          D(15329759, 0.1, 0.954, Q * 0.95, 3.28, 0.036, 0.038),
          D(5987157, -0.17, 0.69, Q * 0.947, 0.02, 0.56, 0.018);
        for (let q of [-1, 1])
          he(2303018, q * 1.46, 0.385, Q * 0.925, 0.73, 0.21, 0.73, 0, 0, Math.PI / 2),
            he(10526880, q * 1.46, 0.385, Q * 1.04, 0.44, 0.035, 0.44, 0, 0, Math.PI / 2);
        $(16775132, 2.275, 0.8, Q * 0.655, 0.04, 0.17, 0.49), $(16725278, -2.275, 0.8, Q * 0.655, 0.04, 0.17, 0.49);
      }
      let b = k >= 20,
        X = k < 6 || (k >= 12 && k < 16) || (k >= 20 && k % 6 < 3) ? 1 : -1;
      c.push({
        name: I,
        x: k < 12 ? -78 + 26 * (k % 6) + t() * 11 : k < 20 ? -70 + (k % 4) * 41 + t() * 8 : (k < 26 ? -rtRX : rtRX) + X * 2.68,
        z: k < 12 ? (k < 6 ? rtRZ - 2.8 : rtRZ + 2.86) : k < 20 ? -rtRZ - 2.75 * X : -88 + (k % 3) * 56 + t() * 16,
        dir: X,
        axis: b,
      });
    }
    for (let k = 0; k < 26; k++) {
      I = "Visitor " + k;
      let V = ee([3490126, 8469041, 13024165, 15326932, 2640991, 13533511]);
      z(v, "solid", 13213307, 0, 1.64, 0, 0.32, 0.37, 0.29),
        z(v, "solid", 4797992, 0, 1.75, -0.02, 0.34, 0.23, 0.32),
        he(V, 0, 1.15, 0, 0.46, 0.68, 0.36),
        z(v, "solid", V, 0, 1.43, 0, 0.49, 0.21, 0.345);
      for (let b of [-1, 1])
        he(xe, b * 0.119, 0.48, 0, 0.155, 0.86, 0.18, 0, 0, b * 0.19),
          he(V, b * 0.275, 1.13, 0, 0.13, 0.59, 0.15, 0, b * 0.09, -b * 0.21),
          z(v, "solid", 13146484, b * 0.28, 0.819, 0, 0.13, 0.17, 0.14),
          D(2631722, b * 0.119, 0.081, 0.04, 0.175, 0.135, 0.31);
      l.push({ name: I, x: (k % 2 ? 1 : -1) * (k < 9 ? 9.55 : 37.1 + t() * 4.4), z: 12 + t() * 26, dir: k % 3 === 0 ? 1 : -1 });
    }
    for (let { g: k, m: V, group: b, tr: X, colors: Q, lots: q } of Object.values(r)) {
      let Y = (s[V] ??=
          V === "light"
            ? new Pt()
            : new Un({
                side: ["glass", "rail"].includes(V) ? sn : Ln,
                transparent: V === "rail",
                opacity: V === "rail" ? 0.46 : 1,
                depthWrite: V !== "rail",
              })),
        le = new ci(k, Y, X.length);
      if (
        (q.some(Boolean) && (le.userData.blocks = q.flatMap((ce, de) => (ce ? [{ site: ce, j: de, mat: X[de], hidden: !1 }] : []))),
        (le.name = V),
        (le.castShadow = !["light", "rail", "city", "glass"].includes(V) && b !== "City"),
        (le.receiveShadow = !0),
        X.forEach((ce, de) => {
          le.setMatrixAt(de, ce), le.setColorAt(de, Q[de]);
        }),
        !a[b])
      ) {
        let ce = new Gt();
        (ce.name = b), (a[b] = ce), n.add(ce);
      }
      a[b].add(le);
    }
    // the slabs of the database's towers: the ground plinth and the roof of each outline, as polygons (window.S.richSite.prism)
    for (let [grp, ring, y0, y1, col] of rtPoly) {
      let geo = new Wt();
      geo.setAttribute("position", new qt(window.S.richSite.prism(ring, y0, y1), 3)), geo.computeVertexNormals();
      let m = new _t(geo, new Un({ color: col, side: sn }));
      (m.name = "slab"), (m.castShadow = !0), (m.receiveShadow = !0);
      a[grp] || ((a[grp] = new Gt()), (a[grp].name = grp), n.add(a[grp])), a[grp].add(m);
    }
    for (let k of [...l, ...c])
      (k.obj = a[k.name]),
        k.obj.position.set(k.x, k.name.startsWith("Car") ? 0 : 0.1, k.z),
        (k.obj.rotation.y = k.axis ? (-k.dir * Math.PI) / 2 : (k.name.startsWith("Car"), k.dir > 0 ? 0 : Math.PI));
    return { scene: n, mats: s, trees: o, cars: c, people: l, lamps: d, signs: f, fountains: u, categories: a };
  }
  var rtT = (k, p) => (window.RT && RT.t ? RT.t(k, p) : k),
    esc = (x) => String(x == null ? "" : x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]),
    rn = (i, c) => (i == null ? "\u2014" : window.S && S.fmt ? S.fmt.money(i, String(c || "TJS").toUpperCase()) : String(Math.round(i))),
    dr = (i) => (i == null ? "\u2014" : String(+(+i).toFixed(2)).replace(".", ",") + " " + rtT("m2")),
    // The model's units: block, floor, place on the floor, number, rooms, the module size (m², only for the 3D geometry,
    // never shown) and the kind. Prices, areas and statuses come only from the API (RT.data, rtApply below).
    ha = (rtS ? rtRows() : [
      [0, 1, 0, 1, 0, 162.4, "Commercial"],
      [0, 1, 1, 2, 0, 108.3, "Commercial"],
      [0, 1, 2, 3, 0, 135.3, "Commercial"],
      [0, 1, 3, 4, 0, 162.4, "Commercial"],
      [0, 1, 4, 5, 0, 108.3, "Commercial"],
      [0, 1, 5, 6, 0, 135.3, "Commercial"],
      [0, 2, 0, 7, 0, 162.4, "Commercial"],
      [0, 2, 1, 8, 0, 108.3, "Commercial"],
      [0, 2, 2, 9, 0, 135.3, "Commercial"],
      [0, 2, 3, 10, 0, 162.4, "Commercial"],
      [0, 2, 4, 11, 0, 108.3, "Commercial"],
      [0, 2, 5, 12, 0, 135.3, "Commercial"],
      [0, 3, 4, 1, 4, 158.7, "Residential"],
      [0, 3, 5, 2, 0, 32, "Residential"],
      [0, 3, 6, 3, 2, 60.5, "Residential"],
      [0, 3, 7, 4, 4, 153, "Residential"],
      [0, 3, 0, 5, 1, 41.7, "Residential"],
      [0, 3, 1, 6, 4, 154, "Residential"],
      [0, 3, 2, 7, 2, 67.6, "Residential"],
      [0, 3, 3, 8, 1, 47.9, "Residential"],
      [0, 4, 4, 9, 4, 158.7, "Residential"],
      [0, 4, 5, 10, 0, 32, "Residential"],
      [0, 4, 6, 11, 2, 60.5, "Residential"],
      [0, 4, 7, 12, 4, 153, "Residential"],
      [0, 4, 0, 13, 1, 41.7, "Residential"],
      [0, 4, 1, 14, 4, 154, "Residential"],
      [0, 4, 2, 15, 2, 67.6, "Residential"],
      [0, 4, 3, 16, 1, 47.9, "Residential"],
      [0, 5, 4, 17, 4, 158.7, "Residential"],
      [0, 5, 5, 18, 0, 32, "Residential"],
      [0, 5, 6, 19, 2, 60.5, "Residential"],
      [0, 5, 7, 20, 4, 153, "Residential"],
      [0, 5, 0, 21, 1, 41.7, "Residential"],
      [0, 5, 1, 22, 4, 154, "Residential"],
      [0, 5, 2, 23, 2, 67.6, "Residential"],
      [0, 5, 3, 24, 1, 47.9, "Residential"],
      [0, 6, 4, 25, 4, 158.7, "Residential"],
      [0, 6, 5, 26, 0, 32, "Residential"],
      [0, 6, 6, 27, 2, 60.5, "Residential"],
      [0, 6, 7, 28, 4, 153, "Residential"],
      [0, 6, 0, 29, 1, 41.7, "Residential"],
      [0, 6, 1, 30, 4, 154, "Residential"],
      [0, 6, 2, 31, 2, 67.6, "Residential"],
      [0, 6, 3, 32, 1, 47.9, "Residential"],
      [0, 7, 4, 33, 4, 158.7, "Residential"],
      [0, 7, 5, 34, 0, 32, "Residential"],
      [0, 7, 6, 35, 2, 60.5, "Residential"],
      [0, 7, 7, 36, 4, 153, "Residential"],
      [0, 7, 0, 37, 1, 41.7, "Residential"],
      [0, 7, 1, 38, 4, 154, "Residential"],
      [0, 7, 2, 39, 2, 67.6, "Residential"],
      [0, 7, 3, 40, 1, 47.9, "Residential"],
      [0, 8, 4, 41, 4, 158.7, "Residential"],
      [0, 8, 5, 42, 0, 32, "Residential"],
      [0, 8, 6, 43, 2, 60.5, "Residential"],
      [0, 8, 7, 44, 4, 153, "Residential"],
      [0, 8, 0, 45, 1, 41.7, "Residential"],
      [0, 8, 1, 46, 4, 154, "Residential"],
      [0, 8, 2, 47, 2, 67.6, "Residential"],
      [0, 8, 3, 48, 1, 47.9, "Residential"],
      [0, 9, 4, 49, 4, 158.7, "Residential"],
      [0, 9, 5, 50, 0, 32, "Residential"],
      [0, 9, 6, 51, 2, 60.5, "Residential"],
      [0, 9, 7, 52, 4, 153, "Residential"],
      [0, 9, 0, 53, 1, 41.7, "Residential"],
      [0, 9, 1, 54, 4, 154, "Residential"],
      [0, 9, 2, 55, 2, 67.6, "Residential"],
      [0, 9, 3, 56, 1, 47.9, "Residential"],
      [0, 10, 4, 57, 4, 158.7, "Residential"],
      [0, 10, 5, 58, 0, 32, "Residential"],
      [0, 10, 6, 59, 2, 60.5, "Residential"],
      [0, 10, 7, 60, 4, 153, "Residential"],
      [0, 10, 0, 61, 1, 41.7, "Residential"],
      [0, 10, 1, 62, 4, 154, "Residential"],
      [0, 10, 2, 63, 2, 67.6, "Residential"],
      [0, 10, 3, 64, 1, 47.9, "Residential"],
      [0, 11, 4, 65, 4, 158.7, "Residential"],
      [0, 11, 5, 66, 0, 32, "Residential"],
      [0, 11, 6, 67, 2, 60.5, "Residential"],
      [0, 11, 7, 68, 4, 153, "Residential"],
      [0, 11, 0, 69, 1, 41.7, "Residential"],
      [0, 11, 1, 70, 4, 154, "Residential"],
      [0, 11, 2, 71, 2, 67.6, "Residential"],
      [0, 11, 3, 72, 1, 47.9, "Residential"],
      [0, 12, 4, 73, 4, 158.7, "Residential"],
      [0, 12, 5, 74, 0, 32, "Residential"],
      [0, 12, 6, 75, 2, 60.5, "Residential"],
      [0, 12, 7, 76, 4, 153, "Residential"],
      [0, 12, 0, 77, 1, 41.7, "Residential"],
      [0, 12, 1, 78, 4, 154, "Residential"],
      [0, 12, 2, 79, 2, 67.6, "Residential"],
      [0, 12, 3, 80, 1, 47.9, "Residential"],
      [0, 13, 4, 81, 4, 158.7, "Residential"],
      [0, 13, 5, 82, 0, 32, "Residential"],
      [0, 13, 6, 83, 2, 60.5, "Residential"],
      [0, 13, 7, 84, 4, 153, "Residential"],
      [0, 13, 0, 85, 1, 41.7, "Residential"],
      [0, 13, 1, 86, 4, 154, "Residential"],
      [0, 13, 2, 87, 2, 67.6, "Residential"],
      [0, 13, 3, 88, 1, 47.9, "Residential"],
      [0, 14, 4, 89, 4, 158.7, "Residential"],
      [0, 14, 5, 90, 0, 32, "Residential"],
      [0, 14, 6, 91, 2, 60.5, "Residential"],
      [0, 14, 7, 92, 4, 153, "Residential"],
      [0, 14, 0, 93, 1, 41.7, "Residential"],
      [0, 14, 1, 94, 4, 154, "Residential"],
      [0, 14, 2, 95, 2, 67.6, "Residential"],
      [0, 14, 3, 96, 1, 47.9, "Residential"],
      [0, 15, 4, 97, 4, 158.7, "Residential"],
      [0, 15, 5, 98, 0, 32, "Residential"],
      [0, 15, 6, 99, 2, 60.5, "Residential"],
      [0, 15, 7, 100, 4, 153, "Residential"],
      [0, 15, 0, 101, 1, 41.7, "Residential"],
      [0, 15, 1, 102, 4, 154, "Residential"],
      [0, 15, 2, 103, 2, 67.6, "Residential"],
      [0, 15, 3, 104, 1, 47.9, "Residential"],
      [0, 16, 4, 105, 4, 158.7, "Residential"],
      [0, 16, 5, 106, 0, 32, "Residential"],
      [0, 16, 6, 107, 2, 60.5, "Residential"],
      [0, 16, 7, 108, 4, 153, "Residential"],
      [0, 16, 0, 109, 1, 41.7, "Residential"],
      [0, 16, 1, 110, 4, 154, "Residential"],
      [0, 16, 2, 111, 2, 67.6, "Residential"],
      [0, 16, 3, 112, 1, 47.9, "Residential"],
      [0, 17, 4, 113, 4, 158.7, "Residential"],
      [0, 17, 5, 114, 0, 32, "Residential"],
      [0, 17, 6, 115, 2, 60.5, "Residential"],
      [0, 17, 7, 116, 4, 153, "Residential"],
      [0, 17, 0, 117, 1, 41.7, "Residential"],
      [0, 17, 1, 118, 4, 154, "Residential"],
      [0, 17, 2, 119, 2, 67.6, "Residential"],
      [0, 17, 3, 120, 1, 47.9, "Residential"],
      [0, 18, 4, 121, 4, 158.7, "Residential"],
      [0, 18, 5, 122, 0, 32, "Residential"],
      [0, 18, 6, 123, 2, 60.5, "Residential"],
      [0, 18, 7, 124, 4, 153, "Residential"],
      [0, 18, 0, 125, 1, 41.7, "Residential"],
      [0, 18, 1, 126, 4, 154, "Residential"],
      [0, 18, 2, 127, 2, 67.6, "Residential"],
      [0, 18, 3, 128, 1, 47.9, "Residential"],
      [0, 19, 4, 129, 4, 158.7, "Residential"],
      [0, 19, 5, 130, 0, 32, "Residential"],
      [0, 19, 6, 131, 2, 60.5, "Residential"],
      [0, 19, 7, 132, 4, 153, "Residential"],
      [0, 19, 0, 133, 1, 41.7, "Residential"],
      [0, 19, 1, 134, 4, 154, "Residential"],
      [0, 19, 2, 135, 2, 67.6, "Residential"],
      [0, 19, 3, 136, 1, 47.9, "Residential"],
      [0, 20, 4, 137, 4, 158.7, "Residential"],
      [0, 20, 5, 138, 0, 32, "Residential"],
      [0, 20, 6, 139, 2, 60.5, "Residential"],
      [0, 20, 7, 140, 4, 153, "Residential"],
      [0, 20, 0, 141, 1, 41.7, "Residential"],
      [0, 20, 1, 142, 4, 154, "Residential"],
      [0, 20, 2, 143, 2, 67.6, "Residential"],
      [0, 20, 3, 144, 1, 47.9, "Residential"],
      [0, 21, 4, 145, 4, 158.7, "Residential"],
      [0, 21, 5, 146, 0, 32, "Residential"],
      [0, 21, 6, 147, 2, 60.5, "Residential"],
      [0, 21, 7, 148, 4, 153, "Residential"],
      [0, 21, 0, 149, 1, 41.7, "Residential"],
      [0, 21, 1, 150, 4, 154, "Residential"],
      [0, 21, 2, 151, 2, 67.6, "Residential"],
      [0, 21, 3, 152, 1, 47.9, "Residential"],
      [0, 22, 1, 153, 4, 178.4, "Penthouse"],
      [0, 22, 2, 154, 4, 178.4, "Penthouse"],
      [0, 22, 3, 155, 4, 174.9, "Penthouse"],
      [0, 22, 0, 156, 4, 167.9, "Penthouse"],
      [1, 1, 0, 1, 0, 157.2, "Commercial"],
      [1, 1, 1, 2, 0, 104.8, "Commercial"],
      [1, 1, 2, 3, 0, 131, "Commercial"],
      [1, 1, 3, 4, 0, 157.2, "Commercial"],
      [1, 1, 4, 5, 0, 104.8, "Commercial"],
      [1, 1, 5, 6, 0, 131, "Commercial"],
      [1, 2, 0, 7, 0, 157.2, "Commercial"],
      [1, 2, 1, 8, 0, 104.8, "Commercial"],
      [1, 2, 2, 9, 0, 131, "Commercial"],
      [1, 2, 3, 10, 0, 157.2, "Commercial"],
      [1, 2, 4, 11, 0, 104.8, "Commercial"],
      [1, 2, 5, 12, 0, 131, "Commercial"],
      [1, 3, 5, 1, 1, 51.9, "Residential"],
      [1, 3, 6, 2, 4, 158.6, "Residential"],
      [1, 3, 7, 3, 3, 94.9, "Residential"],
      [1, 3, 0, 4, 1, 41.1, "Residential"],
      [1, 3, 1, 5, 1, 51.1, "Residential"],
      [1, 3, 2, 6, 4, 160, "Residential"],
      [1, 3, 3, 7, 3, 108.4, "Residential"],
      [1, 3, 4, 8, 0, 28.4, "Residential"],
      [1, 4, 5, 9, 1, 51.9, "Residential"],
      [1, 4, 6, 10, 4, 158.6, "Residential"],
      [1, 4, 7, 11, 3, 94.9, "Residential"],
      [1, 4, 0, 12, 1, 41.1, "Residential"],
      [1, 4, 1, 13, 1, 51.1, "Residential"],
      [1, 4, 2, 14, 4, 160, "Residential"],
      [1, 4, 3, 15, 3, 108.4, "Residential"],
      [1, 4, 4, 16, 0, 28.4, "Residential"],
      [1, 5, 5, 17, 1, 51.9, "Residential"],
      [1, 5, 6, 18, 4, 158.6, "Residential"],
      [1, 5, 7, 19, 3, 94.9, "Residential"],
      [1, 5, 0, 20, 1, 41.1, "Residential"],
      [1, 5, 1, 21, 1, 51.1, "Residential"],
      [1, 5, 2, 22, 4, 160, "Residential"],
      [1, 5, 3, 23, 3, 108.4, "Residential"],
      [1, 5, 4, 24, 0, 28.4, "Residential"],
      [1, 6, 5, 25, 1, 51.9, "Residential"],
      [1, 6, 6, 26, 4, 158.6, "Residential"],
      [1, 6, 7, 27, 3, 94.9, "Residential"],
      [1, 6, 0, 28, 1, 41.1, "Residential"],
      [1, 6, 1, 29, 1, 51.1, "Residential"],
      [1, 6, 2, 30, 4, 160, "Residential"],
      [1, 6, 3, 31, 3, 108.4, "Residential"],
      [1, 6, 4, 32, 0, 28.4, "Residential"],
      [1, 7, 5, 33, 1, 51.9, "Residential"],
      [1, 7, 6, 34, 4, 158.6, "Residential"],
      [1, 7, 7, 35, 3, 94.9, "Residential"],
      [1, 7, 0, 36, 1, 41.1, "Residential"],
      [1, 7, 1, 37, 1, 51.1, "Residential"],
      [1, 7, 2, 38, 4, 160, "Residential"],
      [1, 7, 3, 39, 3, 108.4, "Residential"],
      [1, 7, 4, 40, 0, 28.4, "Residential"],
      [1, 8, 5, 41, 1, 51.9, "Residential"],
      [1, 8, 6, 42, 4, 158.6, "Residential"],
      [1, 8, 7, 43, 3, 94.9, "Residential"],
      [1, 8, 0, 44, 1, 41.1, "Residential"],
      [1, 8, 1, 45, 1, 51.1, "Residential"],
      [1, 8, 2, 46, 4, 160, "Residential"],
      [1, 8, 3, 47, 3, 108.4, "Residential"],
      [1, 8, 4, 48, 0, 28.4, "Residential"],
      [1, 9, 5, 49, 1, 51.9, "Residential"],
      [1, 9, 6, 50, 4, 158.6, "Residential"],
      [1, 9, 7, 51, 3, 94.9, "Residential"],
      [1, 9, 0, 52, 1, 41.1, "Residential"],
      [1, 9, 1, 53, 1, 51.1, "Residential"],
      [1, 9, 2, 54, 4, 160, "Residential"],
      [1, 9, 3, 55, 3, 108.4, "Residential"],
      [1, 9, 4, 56, 0, 28.4, "Residential"],
      [1, 10, 5, 57, 1, 51.9, "Residential"],
      [1, 10, 6, 58, 4, 158.6, "Residential"],
      [1, 10, 7, 59, 3, 94.9, "Residential"],
      [1, 10, 0, 60, 1, 41.1, "Residential"],
      [1, 10, 1, 61, 1, 51.1, "Residential"],
      [1, 10, 2, 62, 4, 160, "Residential"],
      [1, 10, 3, 63, 3, 108.4, "Residential"],
      [1, 10, 4, 64, 0, 28.4, "Residential"],
      [1, 11, 5, 65, 1, 51.9, "Residential"],
      [1, 11, 6, 66, 4, 158.6, "Residential"],
      [1, 11, 7, 67, 3, 94.9, "Residential"],
      [1, 11, 0, 68, 1, 41.1, "Residential"],
      [1, 11, 1, 69, 1, 51.1, "Residential"],
      [1, 11, 2, 70, 4, 160, "Residential"],
      [1, 11, 3, 71, 3, 108.4, "Residential"],
      [1, 11, 4, 72, 0, 28.4, "Residential"],
      [1, 12, 5, 73, 1, 51.9, "Residential"],
      [1, 12, 6, 74, 4, 158.6, "Residential"],
      [1, 12, 7, 75, 3, 94.9, "Residential"],
      [1, 12, 0, 76, 1, 41.1, "Residential"],
      [1, 12, 1, 77, 1, 51.1, "Residential"],
      [1, 12, 2, 78, 4, 160, "Residential"],
      [1, 12, 3, 79, 3, 108.4, "Residential"],
      [1, 12, 4, 80, 0, 28.4, "Residential"],
      [1, 13, 5, 81, 1, 51.9, "Residential"],
      [1, 13, 6, 82, 4, 158.6, "Residential"],
      [1, 13, 7, 83, 3, 94.9, "Residential"],
      [1, 13, 0, 84, 1, 41.1, "Residential"],
      [1, 13, 1, 85, 1, 51.1, "Residential"],
      [1, 13, 2, 86, 4, 160, "Residential"],
      [1, 13, 3, 87, 3, 108.4, "Residential"],
      [1, 13, 4, 88, 0, 28.4, "Residential"],
      [1, 14, 5, 89, 1, 51.9, "Residential"],
      [1, 14, 6, 90, 4, 158.6, "Residential"],
      [1, 14, 7, 91, 3, 94.9, "Residential"],
      [1, 14, 0, 92, 1, 41.1, "Residential"],
      [1, 14, 1, 93, 1, 51.1, "Residential"],
      [1, 14, 2, 94, 4, 160, "Residential"],
      [1, 14, 3, 95, 3, 108.4, "Residential"],
      [1, 14, 4, 96, 0, 28.4, "Residential"],
      [1, 15, 5, 97, 1, 51.9, "Residential"],
      [1, 15, 6, 98, 4, 158.6, "Residential"],
      [1, 15, 7, 99, 3, 94.9, "Residential"],
      [1, 15, 0, 100, 1, 41.1, "Residential"],
      [1, 15, 1, 101, 1, 51.1, "Residential"],
      [1, 15, 2, 102, 4, 160, "Residential"],
      [1, 15, 3, 103, 3, 108.4, "Residential"],
      [1, 15, 4, 104, 0, 28.4, "Residential"],
      [1, 16, 5, 105, 1, 51.9, "Residential"],
      [1, 16, 6, 106, 4, 158.6, "Residential"],
      [1, 16, 7, 107, 3, 94.9, "Residential"],
      [1, 16, 0, 108, 1, 41.1, "Residential"],
      [1, 16, 1, 109, 1, 51.1, "Residential"],
      [1, 16, 2, 110, 4, 160, "Residential"],
      [1, 16, 3, 111, 3, 108.4, "Residential"],
      [1, 16, 4, 112, 0, 28.4, "Residential"],
      [1, 17, 5, 113, 1, 51.9, "Residential"],
      [1, 17, 6, 114, 4, 158.6, "Residential"],
      [1, 17, 7, 115, 3, 94.9, "Residential"],
      [1, 17, 0, 116, 1, 41.1, "Residential"],
      [1, 17, 1, 117, 1, 51.1, "Residential"],
      [1, 17, 2, 118, 4, 160, "Residential"],
      [1, 17, 3, 119, 3, 108.4, "Residential"],
      [1, 17, 4, 120, 0, 28.4, "Residential"],
      [1, 18, 5, 121, 1, 51.9, "Residential"],
      [1, 18, 6, 122, 4, 158.6, "Residential"],
      [1, 18, 7, 123, 3, 94.9, "Residential"],
      [1, 18, 0, 124, 1, 41.1, "Residential"],
      [1, 18, 1, 125, 1, 51.1, "Residential"],
      [1, 18, 2, 126, 4, 160, "Residential"],
      [1, 18, 3, 127, 3, 108.4, "Residential"],
      [1, 18, 4, 128, 0, 28.4, "Residential"],
      [1, 19, 5, 129, 1, 51.9, "Residential"],
      [1, 19, 6, 130, 4, 158.6, "Residential"],
      [1, 19, 7, 131, 3, 94.9, "Residential"],
      [1, 19, 0, 132, 1, 41.1, "Residential"],
      [1, 19, 1, 133, 1, 51.1, "Residential"],
      [1, 19, 2, 134, 4, 160, "Residential"],
      [1, 19, 3, 135, 3, 108.4, "Residential"],
      [1, 19, 4, 136, 0, 28.4, "Residential"],
      [1, 20, 2, 137, 4, 184, "Penthouse"],
      [1, 20, 3, 138, 4, 184, "Penthouse"],
      [1, 20, 0, 139, 4, 184, "Penthouse"],
      [1, 20, 1, 140, 4, 184, "Penthouse"],
      [2, 1, 0, 1, 0, 193.2, "Commercial"],
      [2, 1, 1, 2, 0, 128.8, "Commercial"],
      [2, 1, 2, 3, 0, 161, "Commercial"],
      [2, 1, 3, 4, 0, 193.2, "Commercial"],
      [2, 1, 4, 5, 0, 128.8, "Commercial"],
      [2, 1, 5, 6, 0, 161, "Commercial"],
      [2, 2, 0, 7, 0, 193.2, "Commercial"],
      [2, 2, 1, 8, 0, 128.8, "Commercial"],
      [2, 2, 2, 9, 0, 161, "Commercial"],
      [2, 2, 3, 10, 0, 193.2, "Commercial"],
      [2, 2, 4, 11, 0, 128.8, "Commercial"],
      [2, 2, 5, 12, 0, 161, "Commercial"],
      [2, 3, 6, 1, 4, 177.7, "Residential"],
      [2, 3, 7, 2, 1, 47.4, "Residential"],
      [2, 3, 0, 3, 1, 49, "Residential"],
      [2, 3, 1, 4, 4, 178, "Residential"],
      [2, 3, 2, 5, 3, 109.5, "Residential"],
      [2, 3, 3, 6, 2, 77.3, "Residential"],
      [2, 3, 4, 7, 2, 77.2, "Residential"],
      [2, 3, 5, 8, 3, 109.5, "Residential"],
      [2, 4, 6, 9, 4, 177.7, "Residential"],
      [2, 4, 7, 10, 1, 47.4, "Residential"],
      [2, 4, 0, 11, 1, 49, "Residential"],
      [2, 4, 1, 12, 4, 178, "Residential"],
      [2, 4, 2, 13, 3, 109.5, "Residential"],
      [2, 4, 3, 14, 2, 77.3, "Residential"],
      [2, 4, 4, 15, 2, 77.2, "Residential"],
      [2, 4, 5, 16, 3, 109.5, "Residential"],
      [2, 5, 6, 17, 4, 177.7, "Residential"],
      [2, 5, 7, 18, 1, 47.4, "Residential"],
      [2, 5, 0, 19, 1, 49, "Residential"],
      [2, 5, 1, 20, 4, 178, "Residential"],
      [2, 5, 2, 21, 3, 109.5, "Residential"],
      [2, 5, 3, 22, 2, 77.3, "Residential"],
      [2, 5, 4, 23, 2, 77.2, "Residential"],
      [2, 5, 5, 24, 3, 109.5, "Residential"],
      [2, 6, 6, 25, 4, 177.7, "Residential"],
      [2, 6, 7, 26, 1, 47.4, "Residential"],
      [2, 6, 0, 27, 1, 49, "Residential"],
      [2, 6, 1, 28, 4, 178, "Residential"],
      [2, 6, 2, 29, 3, 109.5, "Residential"],
      [2, 6, 3, 30, 2, 77.3, "Residential"],
      [2, 6, 4, 31, 2, 77.2, "Residential"],
      [2, 6, 5, 32, 3, 109.5, "Residential"],
      [2, 7, 6, 33, 4, 177.7, "Residential"],
      [2, 7, 7, 34, 1, 47.4, "Residential"],
      [2, 7, 0, 35, 1, 49, "Residential"],
      [2, 7, 1, 36, 4, 178, "Residential"],
      [2, 7, 2, 37, 3, 109.5, "Residential"],
      [2, 7, 3, 38, 2, 77.3, "Residential"],
      [2, 7, 4, 39, 2, 77.2, "Residential"],
      [2, 7, 5, 40, 3, 109.5, "Residential"],
      [2, 8, 6, 41, 4, 177.7, "Residential"],
      [2, 8, 7, 42, 1, 47.4, "Residential"],
      [2, 8, 0, 43, 1, 49, "Residential"],
      [2, 8, 1, 44, 4, 178, "Residential"],
      [2, 8, 2, 45, 3, 109.5, "Residential"],
      [2, 8, 3, 46, 2, 77.3, "Residential"],
      [2, 8, 4, 47, 2, 77.2, "Residential"],
      [2, 8, 5, 48, 3, 109.5, "Residential"],
      [2, 9, 6, 49, 4, 177.7, "Residential"],
      [2, 9, 7, 50, 1, 47.4, "Residential"],
      [2, 9, 0, 51, 1, 49, "Residential"],
      [2, 9, 1, 52, 4, 178, "Residential"],
      [2, 9, 2, 53, 3, 109.5, "Residential"],
      [2, 9, 3, 54, 2, 77.3, "Residential"],
      [2, 9, 4, 55, 2, 77.2, "Residential"],
      [2, 9, 5, 56, 3, 109.5, "Residential"],
      [2, 10, 6, 57, 4, 177.7, "Residential"],
      [2, 10, 7, 58, 1, 47.4, "Residential"],
      [2, 10, 0, 59, 1, 49, "Residential"],
      [2, 10, 1, 60, 4, 178, "Residential"],
      [2, 10, 2, 61, 3, 109.5, "Residential"],
      [2, 10, 3, 62, 2, 77.3, "Residential"],
      [2, 10, 4, 63, 2, 77.2, "Residential"],
      [2, 10, 5, 64, 3, 109.5, "Residential"],
      [2, 11, 6, 65, 4, 177.7, "Residential"],
      [2, 11, 7, 66, 1, 47.4, "Residential"],
      [2, 11, 0, 67, 1, 49, "Residential"],
      [2, 11, 1, 68, 4, 178, "Residential"],
      [2, 11, 2, 69, 3, 109.5, "Residential"],
      [2, 11, 3, 70, 2, 77.3, "Residential"],
      [2, 11, 4, 71, 2, 77.2, "Residential"],
      [2, 11, 5, 72, 3, 109.5, "Residential"],
      [2, 12, 6, 73, 4, 177.7, "Residential"],
      [2, 12, 7, 74, 1, 47.4, "Residential"],
      [2, 12, 0, 75, 1, 49, "Residential"],
      [2, 12, 1, 76, 4, 178, "Residential"],
      [2, 12, 2, 77, 3, 109.5, "Residential"],
      [2, 12, 3, 78, 2, 77.3, "Residential"],
      [2, 12, 4, 79, 2, 77.2, "Residential"],
      [2, 12, 5, 80, 3, 109.5, "Residential"],
      [2, 13, 6, 81, 4, 177.7, "Residential"],
      [2, 13, 7, 82, 1, 47.4, "Residential"],
      [2, 13, 0, 83, 1, 49, "Residential"],
      [2, 13, 1, 84, 4, 178, "Residential"],
      [2, 13, 2, 85, 3, 109.5, "Residential"],
      [2, 13, 3, 86, 2, 77.3, "Residential"],
      [2, 13, 4, 87, 2, 77.2, "Residential"],
      [2, 13, 5, 88, 3, 109.5, "Residential"],
      [2, 14, 6, 89, 4, 177.7, "Residential"],
      [2, 14, 7, 90, 1, 47.4, "Residential"],
      [2, 14, 0, 91, 1, 49, "Residential"],
      [2, 14, 1, 92, 4, 178, "Residential"],
      [2, 14, 2, 93, 3, 109.5, "Residential"],
      [2, 14, 3, 94, 2, 77.3, "Residential"],
      [2, 14, 4, 95, 2, 77.2, "Residential"],
      [2, 14, 5, 96, 3, 109.5, "Residential"],
      [2, 15, 6, 97, 4, 177.7, "Residential"],
      [2, 15, 7, 98, 1, 47.4, "Residential"],
      [2, 15, 0, 99, 1, 49, "Residential"],
      [2, 15, 1, 100, 4, 178, "Residential"],
      [2, 15, 2, 101, 3, 109.5, "Residential"],
      [2, 15, 3, 102, 2, 77.3, "Residential"],
      [2, 15, 4, 103, 2, 77.2, "Residential"],
      [2, 15, 5, 104, 3, 109.5, "Residential"],
      [2, 16, 6, 105, 4, 177.7, "Residential"],
      [2, 16, 7, 106, 1, 47.4, "Residential"],
      [2, 16, 0, 107, 1, 49, "Residential"],
      [2, 16, 1, 108, 4, 178, "Residential"],
      [2, 16, 2, 109, 3, 109.5, "Residential"],
      [2, 16, 3, 110, 2, 77.3, "Residential"],
      [2, 16, 4, 111, 2, 77.2, "Residential"],
      [2, 16, 5, 112, 3, 109.5, "Residential"],
      [2, 17, 6, 113, 4, 177.7, "Residential"],
      [2, 17, 7, 114, 1, 47.4, "Residential"],
      [2, 17, 0, 115, 1, 49, "Residential"],
      [2, 17, 1, 116, 4, 178, "Residential"],
      [2, 17, 2, 117, 3, 109.5, "Residential"],
      [2, 17, 3, 118, 2, 77.3, "Residential"],
      [2, 17, 4, 119, 2, 77.2, "Residential"],
      [2, 17, 5, 120, 3, 109.5, "Residential"],
      [2, 18, 6, 121, 4, 177.7, "Residential"],
      [2, 18, 7, 122, 1, 47.4, "Residential"],
      [2, 18, 0, 123, 1, 49, "Residential"],
      [2, 18, 1, 124, 4, 178, "Residential"],
      [2, 18, 2, 125, 3, 109.5, "Residential"],
      [2, 18, 3, 126, 2, 77.3, "Residential"],
      [2, 18, 4, 127, 2, 77.2, "Residential"],
      [2, 18, 5, 128, 3, 109.5, "Residential"],
      [2, 19, 6, 129, 4, 177.7, "Residential"],
      [2, 19, 7, 130, 1, 47.4, "Residential"],
      [2, 19, 0, 131, 1, 49, "Residential"],
      [2, 19, 1, 132, 4, 178, "Residential"],
      [2, 19, 2, 133, 3, 109.5, "Residential"],
      [2, 19, 3, 134, 2, 77.3, "Residential"],
      [2, 19, 4, 135, 2, 77.2, "Residential"],
      [2, 19, 5, 136, 3, 109.5, "Residential"],
      [2, 20, 2, 137, 4, 228.2, "Penthouse"],
      [2, 20, 3, 138, 4, 228.2, "Penthouse"],
      [2, 20, 0, 139, 4, 161.8, "Penthouse"],
      [2, 20, 1, 140, 4, 211.6, "Penthouse"],
    ]).map(([i, e, t, n, s, r, l]) => {
      let u = l === "Commercial",
        d = l === "Penthouse",
        f = u ? 0 : Math.max(1, s),
        p = (t + i + e) % 3,
        g = (t + e + i) % 4,
        x = Math.sqrt(r * (f >= 3 ? 1.46 : 1.03)),
        m = r / x,
        h = f >= 3 ? 1 : f === 2 ? p % 2 : 0,
        v = Math.min(3.65, (x - 2.6) / Math.max(1, f - 1)),
        T = "ABC"[i] + (u ? "M" : "") + "\u2013" + String(n).padStart(3, "0"),
        y = -x / 2 + h * v,
        P = x / 2 - Math.max(0, f - 1 - h) * v,
        C = m / 2 - (d ? 4.35 : 3.48 + p * 0.12),
        I = d ? 3.3 : 1.34 + 0.18 * p,
        N = d ? 3.4 : 2.02 + p * 0.16,
        E = Array.from({ length: Math.max(0, f - 1) }, (S, O) => (O < h ? -x / 2 + (O + 0.5) * v : P + (O - h + 0.5) * v));
      return {
        i,
        f: e,
        u: t,
        no: n,
        id: T,
        shop: u,
        ph: d,
        geoArea: r,
        modelRooms: f,
        area: null,
        rate: null,
        rooms: f,
        price: null,
        cur: null,
        status: null,
        api: null,
        number: String(n),
        state: "",
        kind: "",
        label: "",
        w: x,
        d: m,
        L: y,
        H: P,
        split: C,
        bal: I,
        bath: N,
        beds: E,
        bay: v,
        variant: p,
        style: g,
      };
    });
  // The API's data on the model: «A|floor|number» of RT.data.units (rich-tour-boot.js). No match — the unit has no price,
  // no area, no status (shown as «нет данных»); the 3D geometry keeps the model's module (geoArea, modelRooms).
  function rtApply(D) {
    let U = (D && D.units) || {};
    for (let T of ha) {
      let a = U["ABC"[T.i] + "|" + T.f + "|" + T.no] || null;
      (T.api = a),
        (T.area = a ? a.area : null),
        (T.price = a ? a.price : null),
        (T.cur = a ? a.currency : null),
        (T.rate = a ? a.pricePerSqm : null),
        (T.status = a ? a.status : null),
        (T.rooms = a ? (T.shop ? 0 : a.rooms) : T.modelRooms),
        (T.number = a ? String(a.number) : String(T.no)),
        (T.state = rtT("st." + (T.status || "none"))),
        (T.kind = T.shop ? rtT("kind.shop") : T.ph ? rtT("kind.penthouse") : T.rooms ? rtT("kind.rooms", { n: T.rooms }) : rtT("kind.studio")),
        (T.label = rtT(T.shop ? "label.shop" : T.ph ? "label.penthouse" : "label.flat", { c: "ABC"[T.i], n: T.number }));
    }
  }
  rtApply(window.RT && RT.data);
  function Jn(i, e) {
    return ha.filter((t) => t.i === i && t.f === e).sort((t, n) => t.u - n.u);
  }
  function Bn(i, e, t) {
    return Jn(i, e).find((n) => n.u === t);
  }
  function zl(i, e, t) {
    return Bn(i, e, t) ? t : (Jn(i, e)[0] || { u: 0 }).u;
  }
  function an(i, e, t) {
    let n = Jn(i, e),
      s = n.findIndex((a) => a.u === t),
      r = n.length / 2;
    return { front: s < r, x: (((s % r) + 0.5 - r / 2) * 27.6) / r, n: r };
  }
  function Od(i, e, t, n) {
    let s = (h) => document.getElementById(h),
      r = "home",
      a = new Set(),
      o = null;
    try {
      a = new Set(JSON.parse(localStorage.getItem("richTourLikes") || "[]"));
    } catch {}
    function c(h) {
      a.has(h) ? a.delete(h) : a.add(h);
      try {
        localStorage.setItem("richTourLikes", JSON.stringify([...a]));
      } catch {}
      l();
    }
    function l() {
      (s("loveCount").textContent = a.size || ""),
        o && (s("heart").classList.toggle("liked", a.has(o.id)), s("heart").setAttribute("aria-pressed", a.has(o.id))),
        s("catalog").hidden || f();
    }
    function u() {
      (s("catalog").hidden = !0),
        document.body.classList.remove("shopping"),
        document.querySelectorAll("nav button").forEach((h) => h.classList.toggle("active", h.id === "complex"));
    }
    function d(h) {
      return '<span class="status st-' + (h.status || "none") + '">' + esc(h.state) + "</span>";
    }
    function f() {
      let ok = window.RT && RT.data && RT.data.ok,
        h = ha.filter(
          (T) =>
            T.api &&
            (r === "saved" ? a.has(T.id) : r === "shop" ? T.shop : !T.shop) &&
            (!s("which").value || s("which").value === String(T.i)) &&
            (!s("bedrooms").value || +s("bedrooms").value === T.rooms) &&
            (!s("levelFilter").value || +s("levelFilter").value === T.f) &&
            (!s("maxCost").value || (T.price != null && T.price <= +s("maxCost").value)) &&
            (!s("onlyFree").checked || T.status === "free"),
        ),
        v = s("sort").value,
        P = (T) => (T.price == null ? Infinity : T.price);
      v !== "default" &&
        h.sort((T, y) => (v === "cheap" ? P(T) - P(y) : v === "big" ? (y.area || 0) - (T.area || 0) : (y.price || 0) - (T.price || 0)));
      s("found").textContent = rtT("found", {
        n: h.length,
        of: r === "saved" ? a.size : ha.filter((T) => T.api && T.shop === (r === "shop")).length,
      });
      s("matches").innerHTML = h.length
        ? h
            .map(
              (T) =>
                '<div class="listing"><button data-go="' + T.id + '"><div><b>' + esc(T.label) + "</b>" + d(T) + "</div><div>" +
                esc(T.kind) + " \xB7 " + dr(T.area) + "<small>" + esc(rtT("blockFloor", { c: "ABC"[T.i], f: T.f })) + "</small></div><div><b>" +
                (T.price == null ? esc(rtT("priceOnRequest")) : rn(T.price, T.cur)) + "</b><small>" +
                (T.rate != null ? rn(T.rate, T.cur) + " / " + rtT("m2") : "") + '</small></div></button><button title="' + esc(rtT("save")) +
                '" aria-label="' + esc(rtT("save")) + '" class="love ' + (a.has(T.id) ? "liked" : "") + '" data-save="' + T.id + '">' + s("heart").innerHTML + "</button></div>",
            )
            .join("")
        : '<div class="zero">' + esc(!ok ? rtT("soon") : r === "saved" && !a.size ? rtT("savedEmpty") : rtT("nothingFound")) + "</div>";
    }
    function p(h) {
      (r = h),
        (s("catalogTitle").textContent = rtT(h === "shop" ? "nav.shops" : h === "saved" ? "nav.saved" : "nav.homes")),
        (s("bedrooms").hidden = h === "shop"),
        (s("levelFilter").innerHTML =
          '<option value="">' + esc(rtT("f.allFloors")) + "</option>" +
          Array.from({ length: 22 }, (v, T) => T + 1)
            .filter((v) => h === "saved" || v <= 2 == (h === "shop"))
            .map((v) => '<option value="' + v + '">' + esc(rtT("floorN", { f: v })) + "</option>")
            .join("")),
        s("filters").reset(),
        (s("catalog").hidden = !1),
        document.body.classList.add("shopping"),
        document.querySelectorAll("nav button").forEach((v) => v.classList.toggle("active", v.dataset.type === h)),
        f(),
        (s("matches").scrollTop = 0);
    }
    function g() {
      let h = [17, 22, 16],
        v = s("which").value === "" ? 22 : h[+s("which").value];
      for (let T of s("levelFilter").options) T.hidden = +T.value > v;
      +s("levelFilter").value > v && (s("levelFilter").value = "");
    }
    (s("filters").oninput = () => {
      g(), f(), (s("matches").scrollTop = 0);
    }),
      (s("filters").onsubmit = (h) => h.preventDefault()),
      (s("reset").onclick = () => {
        s("filters").reset(), g(), f(), (s("matches").scrollTop = 0);
      }),
      (s("matches").onclick = (h) => {
        let v = h.target.closest("button");
        if (!v) return;
        if (v.dataset.save) {
          c(v.dataset.save);
          return;
        }
        let T = ha.find((y) => y.id === v.dataset.go);
        u(), i(T.i, T.f, T.u);
      }),
      (s("complex").onclick = s("wordmark").onclick =
        () => {
          u(), e();
        }),
      (s("choice").onclick = () => p("home")),
      (s("homes").onclick = () => p("home")),
      (s("shops").onclick = () => p("shop")),
      (s("likes").onclick = () => p("saved")),
      (s("back3d").onclick = u),
      (s("catalog").onclick = (h) => {
        h.target === s("catalog") && u();
      }),
      (s("heart").onclick = () => c(o.id)),
      (s("goFlat").onclick = () => t(o.shop ? "shop" : "flat")),
      (s("goPlan").onclick = () => t(o.shop ? "shop" : "flat", 0)),
      void 0;
    function m(h, v, T) {
      let y = (o = Bn(h, v, T)),
        D = (window.RT && RT.data) || {},
        B = (D.blocks || {})["ABC"[h]],
        q = y.api && B ? "/apartments?" + new URLSearchParams({ building: B.id, floor: y.f, unit: y.number }) : "/apartments";
      s("flat").innerHTML = "<strong>" + esc(y.label) + "</strong>" + d(y);
      s("size").textContent = dr(y.area);
      s("rooms").textContent = y.kind;
      let wa = y.api && y.api.windows != null ? y.api.windows : null,
        ws = y.api && y.api.windowSides && y.api.windowSides.length ? y.api.windowSides : null;
      s("winfo").textContent = wa == null ? "" : rtT("windows", { n: wa }) + (ws ? " \xB7 " + ws.map((k) => rtT("side." + k).toLowerCase()).join(", ") : "");
      s("winfo").hidden = wa == null;
      s("winView").hidden = !ws;
      let fx = rtFacts(rtTourOf(h));
      s("bfacts").innerHTML = fx.map((x) => "<li>" + esc(x) + "</li>").join("");
      s("bfacts").hidden = !fx.length;
      s("total").textContent = y.api ? (y.price == null ? rtT("priceOnRequest") : rn(y.price, y.cur)) : "";
      s("rate").textContent = y.rate != null ? rn(y.rate, y.cur) + " / " + rtT("m2") : "";
      let E = y.price != null && window.S && S.priceEq ? S.priceEq(y.price, y.cur, D.rate) : null;
      s("eq").hidden = !E;
      E && (s("eq").textContent = E + " \xB7 " + rtT("estimate"));
      s("soon").hidden = !!D.ok || !!D.pending;
      s("level").textContent = rtT("floorOf", { f: v, n: Ft[h].n }) + "  \xB7  " + rtT(y.shop ? "zone.shop" : y.ph ? "zone.penthouse" : "zone.home");
      s("unit").style.gridTemplateColumns = "repeat(" + Jn(h, v).length / 2 + ",1fr)";
      s("unit").innerHTML = Jn(h, v)
        .map(
          (C) =>
            '<button class="st-' + (C.status || "none") + (C.u === T ? " on" : "") + '" data-i="' + C.u + '" aria-pressed="' + (C.u === T) +
            '" title="' + esc(C.label + " \xB7 " + C.kind + " \xB7 " + C.state) + '"><span>' + (C.api ? dr(C.area) : "ABC"[C.i] + "\u2013" + C.number) + "</span><small>" +
            esc(C.api ? (C.price == null ? C.state : rn(C.price, C.cur)) : C.state) + "</small></button>",
        )
        .join("");
      s("unit")
        .querySelectorAll("button")
        .forEach((P) => (P.onclick = () => i(h, v, +P.dataset.i)));
      s("blocks")
        .querySelectorAll("button")
        .forEach((P, C) => {
          P.classList.toggle("on", C === h), P.setAttribute("aria-pressed", String(C === h)), (P.onclick = () => i(C, v, T));
        });
      let F = !!y.api && y.status === "free";
      s("inList").href = q;
      s("purchase").href = q;
      s("purchase").classList.toggle("is-off", !F);
      s("purchase").setAttribute("aria-disabled", String(!F));
      s("purchase").textContent = rtT(F || !y.api ? "book" : "bookClosed");
      s("goFlat").textContent = rtT(y.shop ? "goShop" : "goFlat");
      l();
    }
    return (
      window.addEventListener(
        "keydown",
        (h) => {
          s("catalog").hidden || (h.key === "Escape" && u(), h.stopImmediatePropagation());
        },
        !0,
      ),
      { display: m, hide: u }
    );
  }
  var ua = new L();
  function wn(i, e, t, n, s, r) {
    let a = (2 * Math.PI * s) / 4,
      o = Math.max(r - 2 * s, 0),
      c = Math.PI / 4;
    ua.copy(e), (ua[n] = 0), ua.normalize();
    let l = (0.5 * a) / (a + o),
      u = 1 - ua.angleTo(i) / c;
    return Math.sign(ua[t]) === 1 ? u * l : o / (a + o) + l + l * (1 - u);
  }
  var kl = class i extends Yt {
    constructor(e = 1, t = 1, n = 1, s = 2, r = 0.1) {
      let a = s * 2 + 1;
      if (
        ((r = Math.min(e / 2, t / 2, n / 2, r)),
        super(1, 1, 1, a, a, a),
        (this.type = "RoundedBoxGeometry"),
        (this.parameters = { width: e, height: t, depth: n, segments: s, radius: r }),
        a === 1)
      )
        return;
      let o = this.toNonIndexed();
      (this.index = null),
        (this.attributes.position = o.attributes.position),
        (this.attributes.normal = o.attributes.normal),
        (this.attributes.uv = o.attributes.uv);
      let c = new L(),
        l = new L(),
        u = new L(e, t, n).divideScalar(2).subScalar(r),
        d = this.attributes.position.array,
        f = this.attributes.normal.array,
        p = this.attributes.uv.array,
        g = d.length / 6,
        x = new L(),
        m = 0.5 / a;
      for (let h = 0, v = 0; h < d.length; h += 3, v += 2)
        switch (
          (c.fromArray(d, h),
          l.copy(c),
          (l.x -= Math.sign(l.x) * m),
          (l.y -= Math.sign(l.y) * m),
          (l.z -= Math.sign(l.z) * m),
          l.normalize(),
          (d[h + 0] = u.x * Math.sign(c.x) + l.x * r),
          (d[h + 1] = u.y * Math.sign(c.y) + l.y * r),
          (d[h + 2] = u.z * Math.sign(c.z) + l.z * r),
          (f[h + 0] = l.x),
          (f[h + 1] = l.y),
          (f[h + 2] = l.z),
          Math.floor(h / g))
        ) {
          case 0:
            x.set(1, 0, 0), (p[v + 0] = wn(x, l, "z", "y", r, n)), (p[v + 1] = 1 - wn(x, l, "y", "z", r, t));
            break;
          case 1:
            x.set(-1, 0, 0), (p[v + 0] = 1 - wn(x, l, "z", "y", r, n)), (p[v + 1] = 1 - wn(x, l, "y", "z", r, t));
            break;
          case 2:
            x.set(0, 1, 0), (p[v + 0] = 1 - wn(x, l, "x", "z", r, e)), (p[v + 1] = wn(x, l, "z", "x", r, n));
            break;
          case 3:
            x.set(0, -1, 0), (p[v + 0] = 1 - wn(x, l, "x", "z", r, e)), (p[v + 1] = 1 - wn(x, l, "z", "x", r, n));
            break;
          case 4:
            x.set(0, 0, 1), (p[v + 0] = 1 - wn(x, l, "x", "y", r, e)), (p[v + 1] = 1 - wn(x, l, "y", "x", r, t));
            break;
          case 5:
            x.set(0, 0, -1), (p[v + 0] = wn(x, l, "x", "y", r, e)), (p[v + 1] = 1 - wn(x, l, "y", "x", r, t));
            break;
        }
    }
    static fromJSON(e) {
      return new i(e.width, e.height, e.depth, e.segments, e.radius);
    }
  };
  var zd = { type: "change" },
    bh = { type: "start" },
    Vd = { type: "end" },
    Vl = new li(),
    kd = new Mn(),
    G1 = Math.cos(70 * Ui.DEG2RAD),
    kt = new L(),
    un = 2 * Math.PI,
    gt = { NONE: -1, ROTATE: 0, DOLLY: 1, PAN: 2, TOUCH_ROTATE: 3, TOUCH_PAN: 4, TOUCH_DOLLY_PAN: 5, TOUCH_DOLLY_ROTATE: 6 },
    Sh = 1e-6,
    fr = class extends na {
      constructor(e, t = null) {
        super(e, t),
          (this.state = gt.NONE),
          (this.target = new L()),
          (this.cursor = new L()),
          (this.minDistance = 0),
          (this.maxDistance = 1 / 0),
          (this.minZoom = 0),
          (this.maxZoom = 1 / 0),
          (this.minTargetRadius = 0),
          (this.maxTargetRadius = 1 / 0),
          (this.minPolarAngle = 0),
          (this.maxPolarAngle = Math.PI),
          (this.minAzimuthAngle = -1 / 0),
          (this.maxAzimuthAngle = 1 / 0),
          (this.enableDamping = !1),
          (this.dampingFactor = 0.05),
          (this.enableZoom = !0),
          (this.zoomSpeed = 1),
          (this.enableRotate = !0),
          (this.rotateSpeed = 1),
          (this.keyRotateSpeed = 1),
          (this.enablePan = !0),
          (this.panSpeed = 1),
          (this.screenSpacePanning = !0),
          (this.keyPanSpeed = 7),
          (this.zoomToCursor = !1),
          (this.autoRotate = !1),
          (this.autoRotateSpeed = 2),
          (this.keys = { LEFT: "ArrowLeft", UP: "ArrowUp", RIGHT: "ArrowRight", BOTTOM: "ArrowDown" }),
          (this.mouseButtons = { LEFT: Ii.ROTATE, MIDDLE: Ii.DOLLY, RIGHT: Ii.PAN }),
          (this.touches = { ONE: Fi.ROTATE, TWO: Fi.DOLLY_PAN }),
          (this.target0 = this.target.clone()),
          (this.position0 = this.object.position.clone()),
          (this.zoom0 = this.object.zoom),
          (this._domElementKeyEvents = null),
          (this._lastPosition = new L()),
          (this._lastQuaternion = new hn()),
          (this._lastTargetPosition = new L()),
          (this._quat = new hn().setFromUnitVectors(e.up, new L(0, 1, 0))),
          (this._quatInverse = this._quat.clone().invert()),
          (this._spherical = new ir()),
          (this._sphericalDelta = new ir()),
          (this._scale = 1),
          (this._panOffset = new L()),
          (this._rotateStart = new Pe()),
          (this._rotateEnd = new Pe()),
          (this._rotateDelta = new Pe()),
          (this._panStart = new Pe()),
          (this._panEnd = new Pe()),
          (this._panDelta = new Pe()),
          (this._dollyStart = new Pe()),
          (this._dollyEnd = new Pe()),
          (this._dollyDelta = new Pe()),
          (this._dollyDirection = new L()),
          (this._mouse = new Pe()),
          (this._performCursorZoom = !1),
          (this._pointers = []),
          (this._pointerPositions = {}),
          (this._controlActive = !1),
          (this._onPointerMove = X1.bind(this)),
          (this._onPointerDown = W1.bind(this)),
          (this._onPointerUp = q1.bind(this)),
          (this._onContextMenu = Q1.bind(this)),
          (this._onMouseWheel = J1.bind(this)),
          (this._onKeyDown = K1.bind(this)),
          (this._onTouchStart = $1.bind(this)),
          (this._onTouchMove = j1.bind(this)),
          (this._onMouseDown = Y1.bind(this)),
          (this._onMouseMove = Z1.bind(this)),
          (this._interceptControlDown = e_.bind(this)),
          (this._interceptControlUp = t_.bind(this)),
          this.domElement !== null && this.connect(this.domElement),
          this.update();
      }
      connect(e) {
        super.connect(e),
          this.domElement.addEventListener("pointerdown", this._onPointerDown),
          this.domElement.addEventListener("pointercancel", this._onPointerUp),
          this.domElement.addEventListener("contextmenu", this._onContextMenu),
          this.domElement.addEventListener("wheel", this._onMouseWheel, { passive: !1 }),
          this.domElement.getRootNode().addEventListener("keydown", this._interceptControlDown, { passive: !0, capture: !0 }),
          (this.domElement.style.touchAction = "none");
      }
      disconnect() {
        this.domElement.removeEventListener("pointerdown", this._onPointerDown),
          this.domElement.removeEventListener("pointermove", this._onPointerMove),
          this.domElement.removeEventListener("pointerup", this._onPointerUp),
          this.domElement.removeEventListener("pointercancel", this._onPointerUp),
          this.domElement.removeEventListener("wheel", this._onMouseWheel),
          this.domElement.removeEventListener("contextmenu", this._onContextMenu),
          this.stopListenToKeyEvents(),
          this.domElement.getRootNode().removeEventListener("keydown", this._interceptControlDown, { capture: !0 }),
          (this.domElement.style.touchAction = "auto");
      }
      dispose() {
        this.disconnect();
      }
      getPolarAngle() {
        return this._spherical.phi;
      }
      getAzimuthalAngle() {
        return this._spherical.theta;
      }
      getDistance() {
        return this.object.position.distanceTo(this.target);
      }
      listenToKeyEvents(e) {
        e.addEventListener("keydown", this._onKeyDown), (this._domElementKeyEvents = e);
      }
      stopListenToKeyEvents() {
        this._domElementKeyEvents !== null &&
          (this._domElementKeyEvents.removeEventListener("keydown", this._onKeyDown), (this._domElementKeyEvents = null));
      }
      saveState() {
        this.target0.copy(this.target), this.position0.copy(this.object.position), (this.zoom0 = this.object.zoom);
      }
      reset() {
        this.target.copy(this.target0),
          this.object.position.copy(this.position0),
          (this.object.zoom = this.zoom0),
          this.object.updateProjectionMatrix(),
          this.dispatchEvent(zd),
          this.update(),
          (this.state = gt.NONE);
      }
      update(e = null) {
        let t = this.object.position;
        kt.copy(t).sub(this.target),
          kt.applyQuaternion(this._quat),
          this._spherical.setFromVector3(kt),
          this.autoRotate && this.state === gt.NONE && this._rotateLeft(this._getAutoRotationAngle(e)),
          this.enableDamping
            ? ((this._spherical.theta += this._sphericalDelta.theta * this.dampingFactor),
              (this._spherical.phi += this._sphericalDelta.phi * this.dampingFactor))
            : ((this._spherical.theta += this._sphericalDelta.theta), (this._spherical.phi += this._sphericalDelta.phi));
        let n = this.minAzimuthAngle,
          s = this.maxAzimuthAngle;
        isFinite(n) &&
          isFinite(s) &&
          (n < -Math.PI ? (n += un) : n > Math.PI && (n -= un),
          s < -Math.PI ? (s += un) : s > Math.PI && (s -= un),
          n <= s
            ? (this._spherical.theta = Math.max(n, Math.min(s, this._spherical.theta)))
            : (this._spherical.theta =
                this._spherical.theta > (n + s) / 2 ? Math.max(n, this._spherical.theta) : Math.min(s, this._spherical.theta))),
          (this._spherical.phi = Math.max(this.minPolarAngle, Math.min(this.maxPolarAngle, this._spherical.phi))),
          this._spherical.makeSafe(),
          this.enableDamping === !0 ? this.target.addScaledVector(this._panOffset, this.dampingFactor) : this.target.add(this._panOffset),
          this.target.sub(this.cursor),
          this.target.clampLength(this.minTargetRadius, this.maxTargetRadius),
          this.target.add(this.cursor);
        let r = !1;
        if ((this.zoomToCursor && this._performCursorZoom) || this.object.isOrthographicCamera)
          this._spherical.radius = this._clampDistance(this._spherical.radius);
        else {
          let a = this._spherical.radius;
          (this._spherical.radius = this._clampDistance(this._spherical.radius * this._scale)), (r = a != this._spherical.radius);
        }
        if (
          (kt.setFromSpherical(this._spherical),
          kt.applyQuaternion(this._quatInverse),
          t.copy(this.target).add(kt),
          this.object.lookAt(this.target),
          this.enableDamping === !0
            ? ((this._sphericalDelta.theta *= 1 - this.dampingFactor),
              (this._sphericalDelta.phi *= 1 - this.dampingFactor),
              this._panOffset.multiplyScalar(1 - this.dampingFactor))
            : (this._sphericalDelta.set(0, 0, 0), this._panOffset.set(0, 0, 0)),
          this.zoomToCursor && this._performCursorZoom)
        ) {
          let a = null;
          if (this.object.isPerspectiveCamera) {
            let o = kt.length();
            a = this._clampDistance(o * this._scale);
            let c = o - a;
            this.object.position.addScaledVector(this._dollyDirection, c), this.object.updateMatrixWorld(), (r = !!c);
          } else if (this.object.isOrthographicCamera) {
            let o = new L(this._mouse.x, this._mouse.y, 0);
            o.unproject(this.object);
            let c = this.object.zoom;
            (this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale))),
              this.object.updateProjectionMatrix(),
              (r = c !== this.object.zoom);
            let l = new L(this._mouse.x, this._mouse.y, 0);
            l.unproject(this.object), this.object.position.sub(l).add(o), this.object.updateMatrixWorld(), (a = kt.length());
          } else
            console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),
              (this.zoomToCursor = !1);
          a !== null &&
            (this.screenSpacePanning
              ? this.target.set(0, 0, -1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position)
              : (Vl.origin.copy(this.object.position),
                Vl.direction.set(0, 0, -1).transformDirection(this.object.matrix),
                Math.abs(this.object.up.dot(Vl.direction)) < G1
                  ? this.object.lookAt(this.target)
                  : (kd.setFromNormalAndCoplanarPoint(this.object.up, this.target), Vl.intersectPlane(kd, this.target))));
        } else if (this.object.isOrthographicCamera) {
          let a = this.object.zoom;
          (this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale))),
            a !== this.object.zoom && (this.object.updateProjectionMatrix(), (r = !0));
        }
        return (
          (this._scale = 1),
          (this._performCursorZoom = !1),
          r ||
          this._lastPosition.distanceToSquared(this.object.position) > Sh ||
          8 * (1 - this._lastQuaternion.dot(this.object.quaternion)) > Sh ||
          this._lastTargetPosition.distanceToSquared(this.target) > Sh
            ? (this.dispatchEvent(zd),
              this._lastPosition.copy(this.object.position),
              this._lastQuaternion.copy(this.object.quaternion),
              this._lastTargetPosition.copy(this.target),
              !0)
            : !1
        );
      }
      _getAutoRotationAngle(e) {
        return e !== null ? (un / 60) * this.autoRotateSpeed * e : (un / 60 / 60) * this.autoRotateSpeed;
      }
      _getZoomScale(e) {
        let t = Math.abs(e * 0.01);
        return Math.pow(0.95, this.zoomSpeed * t);
      }
      _rotateLeft(e) {
        this._sphericalDelta.theta -= e;
      }
      _rotateUp(e) {
        this._sphericalDelta.phi -= e;
      }
      _panLeft(e, t) {
        kt.setFromMatrixColumn(t, 0), kt.multiplyScalar(-e), this._panOffset.add(kt);
      }
      _panUp(e, t) {
        this.screenSpacePanning === !0 ? kt.setFromMatrixColumn(t, 1) : (kt.setFromMatrixColumn(t, 0), kt.crossVectors(this.object.up, kt)),
          kt.multiplyScalar(e),
          this._panOffset.add(kt);
      }
      _pan(e, t) {
        let n = this.domElement;
        if (this.object.isPerspectiveCamera) {
          let s = this.object.position;
          kt.copy(s).sub(this.target);
          let r = kt.length();
          (r *= Math.tan(((this.object.fov / 2) * Math.PI) / 180)),
            this._panLeft((2 * e * r) / n.clientHeight, this.object.matrix),
            this._panUp((2 * t * r) / n.clientHeight, this.object.matrix);
        } else
          this.object.isOrthographicCamera
            ? (this._panLeft((e * (this.object.right - this.object.left)) / this.object.zoom / n.clientWidth, this.object.matrix),
              this._panUp((t * (this.object.top - this.object.bottom)) / this.object.zoom / n.clientHeight, this.object.matrix))
            : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."), (this.enablePan = !1));
      }
      _dollyOut(e) {
        this.object.isPerspectiveCamera || this.object.isOrthographicCamera
          ? (this._scale /= e)
          : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."), (this.enableZoom = !1));
      }
      _dollyIn(e) {
        this.object.isPerspectiveCamera || this.object.isOrthographicCamera
          ? (this._scale *= e)
          : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."), (this.enableZoom = !1));
      }
      _updateZoomParameters(e, t) {
        if (!this.zoomToCursor) return;
        this._performCursorZoom = !0;
        let n = this.domElement.getBoundingClientRect(),
          s = e - n.left,
          r = t - n.top,
          a = n.width,
          o = n.height;
        (this._mouse.x = (s / a) * 2 - 1),
          (this._mouse.y = -(r / o) * 2 + 1),
          this._dollyDirection.set(this._mouse.x, this._mouse.y, 1).unproject(this.object).sub(this.object.position).normalize();
      }
      _clampDistance(e) {
        return Math.max(this.minDistance, Math.min(this.maxDistance, e));
      }
      _handleMouseDownRotate(e) {
        this._rotateStart.set(e.clientX, e.clientY);
      }
      _handleMouseDownDolly(e) {
        this._updateZoomParameters(e.clientX, e.clientX), this._dollyStart.set(e.clientX, e.clientY);
      }
      _handleMouseDownPan(e) {
        this._panStart.set(e.clientX, e.clientY);
      }
      _handleMouseMoveRotate(e) {
        this._rotateEnd.set(e.clientX, e.clientY),
          this._rotateDelta.subVectors(this._rotateEnd, this._rotateStart).multiplyScalar(this.rotateSpeed);
        let t = this.domElement;
        this._rotateLeft((un * this._rotateDelta.x) / t.clientHeight),
          this._rotateUp((un * this._rotateDelta.y) / t.clientHeight),
          this._rotateStart.copy(this._rotateEnd),
          this.update();
      }
      _handleMouseMoveDolly(e) {
        this._dollyEnd.set(e.clientX, e.clientY),
          this._dollyDelta.subVectors(this._dollyEnd, this._dollyStart),
          this._dollyDelta.y > 0
            ? this._dollyOut(this._getZoomScale(this._dollyDelta.y))
            : this._dollyDelta.y < 0 && this._dollyIn(this._getZoomScale(this._dollyDelta.y)),
          this._dollyStart.copy(this._dollyEnd),
          this.update();
      }
      _handleMouseMovePan(e) {
        this._panEnd.set(e.clientX, e.clientY),
          this._panDelta.subVectors(this._panEnd, this._panStart).multiplyScalar(this.panSpeed),
          this._pan(this._panDelta.x, this._panDelta.y),
          this._panStart.copy(this._panEnd),
          this.update();
      }
      _handleMouseWheel(e) {
        this._updateZoomParameters(e.clientX, e.clientY),
          e.deltaY < 0 ? this._dollyIn(this._getZoomScale(e.deltaY)) : e.deltaY > 0 && this._dollyOut(this._getZoomScale(e.deltaY)),
          this.update();
      }
      _handleKeyDown(e) {
        let t = !1;
        switch (e.code) {
          case this.keys.UP:
            e.ctrlKey || e.metaKey || e.shiftKey
              ? this.enableRotate && this._rotateUp((un * this.keyRotateSpeed) / this.domElement.clientHeight)
              : this.enablePan && this._pan(0, this.keyPanSpeed),
              (t = !0);
            break;
          case this.keys.BOTTOM:
            e.ctrlKey || e.metaKey || e.shiftKey
              ? this.enableRotate && this._rotateUp((-un * this.keyRotateSpeed) / this.domElement.clientHeight)
              : this.enablePan && this._pan(0, -this.keyPanSpeed),
              (t = !0);
            break;
          case this.keys.LEFT:
            e.ctrlKey || e.metaKey || e.shiftKey
              ? this.enableRotate && this._rotateLeft((un * this.keyRotateSpeed) / this.domElement.clientHeight)
              : this.enablePan && this._pan(this.keyPanSpeed, 0),
              (t = !0);
            break;
          case this.keys.RIGHT:
            e.ctrlKey || e.metaKey || e.shiftKey
              ? this.enableRotate && this._rotateLeft((-un * this.keyRotateSpeed) / this.domElement.clientHeight)
              : this.enablePan && this._pan(-this.keyPanSpeed, 0),
              (t = !0);
            break;
        }
        t && (e.preventDefault(), this.update());
      }
      _handleTouchStartRotate(e) {
        if (this._pointers.length === 1) this._rotateStart.set(e.pageX, e.pageY);
        else {
          let t = this._getSecondPointerPosition(e),
            n = 0.5 * (e.pageX + t.x),
            s = 0.5 * (e.pageY + t.y);
          this._rotateStart.set(n, s);
        }
      }
      _handleTouchStartPan(e) {
        if (this._pointers.length === 1) this._panStart.set(e.pageX, e.pageY);
        else {
          let t = this._getSecondPointerPosition(e),
            n = 0.5 * (e.pageX + t.x),
            s = 0.5 * (e.pageY + t.y);
          this._panStart.set(n, s);
        }
      }
      _handleTouchStartDolly(e) {
        let t = this._getSecondPointerPosition(e),
          n = e.pageX - t.x,
          s = e.pageY - t.y,
          r = Math.sqrt(n * n + s * s);
        this._dollyStart.set(0, r);
      }
      _handleTouchStartDollyPan(e) {
        this.enableZoom && this._handleTouchStartDolly(e), this.enablePan && this._handleTouchStartPan(e);
      }
      _handleTouchStartDollyRotate(e) {
        this.enableZoom && this._handleTouchStartDolly(e), this.enableRotate && this._handleTouchStartRotate(e);
      }
      _handleTouchMoveRotate(e) {
        if (this._pointers.length == 1) this._rotateEnd.set(e.pageX, e.pageY);
        else {
          let n = this._getSecondPointerPosition(e),
            s = 0.5 * (e.pageX + n.x),
            r = 0.5 * (e.pageY + n.y);
          this._rotateEnd.set(s, r);
        }
        this._rotateDelta.subVectors(this._rotateEnd, this._rotateStart).multiplyScalar(this.rotateSpeed);
        let t = this.domElement;
        this._rotateLeft((un * this._rotateDelta.x) / t.clientHeight),
          this._rotateUp((un * this._rotateDelta.y) / t.clientHeight),
          this._rotateStart.copy(this._rotateEnd);
      }
      _handleTouchMovePan(e) {
        if (this._pointers.length === 1) this._panEnd.set(e.pageX, e.pageY);
        else {
          let t = this._getSecondPointerPosition(e),
            n = 0.5 * (e.pageX + t.x),
            s = 0.5 * (e.pageY + t.y);
          this._panEnd.set(n, s);
        }
        this._panDelta.subVectors(this._panEnd, this._panStart).multiplyScalar(this.panSpeed),
          this._pan(this._panDelta.x, this._panDelta.y),
          this._panStart.copy(this._panEnd);
      }
      _handleTouchMoveDolly(e) {
        let t = this._getSecondPointerPosition(e),
          n = e.pageX - t.x,
          s = e.pageY - t.y,
          r = Math.sqrt(n * n + s * s);
        this._dollyEnd.set(0, r),
          this._dollyDelta.set(0, Math.pow(this._dollyEnd.y / this._dollyStart.y, this.zoomSpeed)),
          this._dollyOut(this._dollyDelta.y),
          this._dollyStart.copy(this._dollyEnd);
        let a = (e.pageX + t.x) * 0.5,
          o = (e.pageY + t.y) * 0.5;
        this._updateZoomParameters(a, o);
      }
      _handleTouchMoveDollyPan(e) {
        this.enableZoom && this._handleTouchMoveDolly(e), this.enablePan && this._handleTouchMovePan(e);
      }
      _handleTouchMoveDollyRotate(e) {
        this.enableZoom && this._handleTouchMoveDolly(e), this.enableRotate && this._handleTouchMoveRotate(e);
      }
      _addPointer(e) {
        this._pointers.push(e.pointerId);
      }
      _removePointer(e) {
        delete this._pointerPositions[e.pointerId];
        for (let t = 0; t < this._pointers.length; t++)
          if (this._pointers[t] == e.pointerId) {
            this._pointers.splice(t, 1);
            return;
          }
      }
      _isTrackingPointer(e) {
        for (let t = 0; t < this._pointers.length; t++) if (this._pointers[t] == e.pointerId) return !0;
        return !1;
      }
      _trackPointer(e) {
        let t = this._pointerPositions[e.pointerId];
        t === void 0 && ((t = new Pe()), (this._pointerPositions[e.pointerId] = t)), t.set(e.pageX, e.pageY);
      }
      _getSecondPointerPosition(e) {
        let t = e.pointerId === this._pointers[0] ? this._pointers[1] : this._pointers[0];
        return this._pointerPositions[t];
      }
      _customWheelEvent(e) {
        let t = e.deltaMode,
          n = { clientX: e.clientX, clientY: e.clientY, deltaY: e.deltaY };
        switch (t) {
          case 1:
            n.deltaY *= 16;
            break;
          case 2:
            n.deltaY *= 100;
            break;
        }
        return e.ctrlKey && !this._controlActive && (n.deltaY *= 10), n;
      }
    };
  function W1(i) {
    this.enabled !== !1 &&
      (this._pointers.length === 0 &&
        (this.domElement.setPointerCapture(i.pointerId),
        this.domElement.addEventListener("pointermove", this._onPointerMove),
        this.domElement.addEventListener("pointerup", this._onPointerUp)),
      !this._isTrackingPointer(i) && (this._addPointer(i), i.pointerType === "touch" ? this._onTouchStart(i) : this._onMouseDown(i)));
  }
  function X1(i) {
    this.enabled !== !1 && (i.pointerType === "touch" ? this._onTouchMove(i) : this._onMouseMove(i));
  }
  function q1(i) {
    switch ((this._removePointer(i), this._pointers.length)) {
      case 0:
        this.domElement.releasePointerCapture(i.pointerId),
          this.domElement.removeEventListener("pointermove", this._onPointerMove),
          this.domElement.removeEventListener("pointerup", this._onPointerUp),
          this.dispatchEvent(Vd),
          (this.state = gt.NONE);
        break;
      case 1:
        let e = this._pointers[0],
          t = this._pointerPositions[e];
        this._onTouchStart({ pointerId: e, pageX: t.x, pageY: t.y });
        break;
    }
  }
  function Y1(i) {
    let e;
    switch (i.button) {
      case 0:
        e = this.mouseButtons.LEFT;
        break;
      case 1:
        e = this.mouseButtons.MIDDLE;
        break;
      case 2:
        e = this.mouseButtons.RIGHT;
        break;
      default:
        e = -1;
    }
    switch (e) {
      case Ii.DOLLY:
        if (this.enableZoom === !1) return;
        this._handleMouseDownDolly(i), (this.state = gt.DOLLY);
        break;
      case Ii.ROTATE:
        if (i.ctrlKey || i.metaKey || i.shiftKey) {
          if (this.enablePan === !1) return;
          this._handleMouseDownPan(i), (this.state = gt.PAN);
        } else {
          if (this.enableRotate === !1) return;
          this._handleMouseDownRotate(i), (this.state = gt.ROTATE);
        }
        break;
      case Ii.PAN:
        if (i.ctrlKey || i.metaKey || i.shiftKey) {
          if (this.enableRotate === !1) return;
          this._handleMouseDownRotate(i), (this.state = gt.ROTATE);
        } else {
          if (this.enablePan === !1) return;
          this._handleMouseDownPan(i), (this.state = gt.PAN);
        }
        break;
      default:
        this.state = gt.NONE;
    }
    this.state !== gt.NONE && this.dispatchEvent(bh);
  }
  function Z1(i) {
    switch (this.state) {
      case gt.ROTATE:
        if (this.enableRotate === !1) return;
        this._handleMouseMoveRotate(i);
        break;
      case gt.DOLLY:
        if (this.enableZoom === !1) return;
        this._handleMouseMoveDolly(i);
        break;
      case gt.PAN:
        if (this.enablePan === !1) return;
        this._handleMouseMovePan(i);
        break;
    }
  }
  function J1(i) {
    this.enabled === !1 ||
      this.enableZoom === !1 ||
      this.state !== gt.NONE ||
      (i.preventDefault(), this.dispatchEvent(bh), this._handleMouseWheel(this._customWheelEvent(i)), this.dispatchEvent(Vd));
  }
  function K1(i) {
    this.enabled !== !1 && this._handleKeyDown(i);
  }
  function $1(i) {
    switch ((this._trackPointer(i), this._pointers.length)) {
      case 1:
        switch (this.touches.ONE) {
          case Fi.ROTATE:
            if (this.enableRotate === !1) return;
            this._handleTouchStartRotate(i), (this.state = gt.TOUCH_ROTATE);
            break;
          case Fi.PAN:
            if (this.enablePan === !1) return;
            this._handleTouchStartPan(i), (this.state = gt.TOUCH_PAN);
            break;
          default:
            this.state = gt.NONE;
        }
        break;
      case 2:
        switch (this.touches.TWO) {
          case Fi.DOLLY_PAN:
            if (this.enableZoom === !1 && this.enablePan === !1) return;
            this._handleTouchStartDollyPan(i), (this.state = gt.TOUCH_DOLLY_PAN);
            break;
          case Fi.DOLLY_ROTATE:
            if (this.enableZoom === !1 && this.enableRotate === !1) return;
            this._handleTouchStartDollyRotate(i), (this.state = gt.TOUCH_DOLLY_ROTATE);
            break;
          default:
            this.state = gt.NONE;
        }
        break;
      default:
        this.state = gt.NONE;
    }
    this.state !== gt.NONE && this.dispatchEvent(bh);
  }
  function j1(i) {
    switch ((this._trackPointer(i), this.state)) {
      case gt.TOUCH_ROTATE:
        if (this.enableRotate === !1) return;
        this._handleTouchMoveRotate(i), this.update();
        break;
      case gt.TOUCH_PAN:
        if (this.enablePan === !1) return;
        this._handleTouchMovePan(i), this.update();
        break;
      case gt.TOUCH_DOLLY_PAN:
        if (this.enableZoom === !1 && this.enablePan === !1) return;
        this._handleTouchMoveDollyPan(i), this.update();
        break;
      case gt.TOUCH_DOLLY_ROTATE:
        if (this.enableZoom === !1 && this.enableRotate === !1) return;
        this._handleTouchMoveDollyRotate(i), this.update();
        break;
      default:
        this.state = gt.NONE;
    }
  }
  function Q1(i) {
    this.enabled !== !1 && i.preventDefault();
  }
  function e_(i) {
    i.key === "Control" &&
      ((this._controlActive = !0),
      this.domElement.getRootNode().addEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
  }
  function t_(i) {
    i.key === "Control" &&
      ((this._controlActive = !1),
      this.domElement.getRootNode().removeEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
  }
  var Th = (...i) => new L(...i),
    Ut = Math.PI,
    n_ = (i) => new $e(i);
  function Hd(i, e, t, n, s, r, a, o) {
    let c = (w) => document.getElementById(w),
      l = new Ki(),
      u = new Dt(44, 1, 0.028, 110),
      d = new Dt(),
      f = new fr(u, i.domElement);
    (f.enabled = !1), (f.enablePan = !1), (f.enableDamping = !0), (f.minDistance = 7), (f.maxDistance = 42), (f.maxPolarAngle = 1.31);
    let p = !1,
      g = 0,
      x = 2,
      m = 0,
      h = 0,
      v,
      T,
      y,
      P,
      C,
      I,
      N,
      E = 0,
      S = new ns(16774886, 14993069, 1.96),
      O = new is(16769469, 2.12);
    O.position.set(-4, 9, -8),
      (O.castShadow = !0),
      Object.assign(O.shadow.camera, { left: -8, right: 8, bottom: -8, top: 8, near: 0.1, far: 33 }),
      O.shadow.camera.updateProjectionMatrix(),
      O.shadow.mapSize.set(1024, 1024),
      (O.shadow.bias = -39e-5),
      (O.shadow.normalBias = 0.014),
      l.add(S, O);
    let z = new nr(16760447, 5, 10, 2),
      D = new nr(16766624, 4, 9, 2);
    l.add(z, D);
    let $ = !0;
    c("lamps").textContent = rtT("lamps.on");
    c("lamps").onclick = () => {
      ($ = !$),
        (c("lamps").textContent = rtT($ ? "lamps.on" : "lamps.off")),
        c("lamps").setAttribute("aria-pressed", $);
    };
    let oe = r(1024, 1024, (w, F, R) => {
        (w.fillStyle = "#aa8058"), w.fillRect(0, 0, F, R);
        for (let U = 0; U < 32; U++)
          for (let W = -1; W < 4; W++) {
            let Z = W * 293 + (U % 3) * 96,
              te = U * 32;
            (w.fillStyle = ["#c99e75", "#d3ad84", "#d1a678", "#d0ab82", "#c59f75"][(U + W + 5) % 5]), w.fillRect(Z, te, 292, 31);
            for (let ye = 0; ye < 65; ye++)
              (w.fillStyle = "rgba(82,46,29,.07)"),
                w.fillRect(Z + Math.random() * 156, te + Math.random() * 30, 20 + Math.random() * 100, Math.random() + 0.2);
          }
      }),
      ne = r(512, 640, (w, F, R) => {
        (w.fillStyle = "#f4eddd"), w.fillRect(0, 0, F, R), (w.fillStyle = "#c07343"), w.beginPath(), w.arc(286, 198, 115, 0, 7), w.fill();
        for (let U = 0; U < 4; U++) {
          (w.fillStyle = ["#d3aa76", "#9d6643", "#48625a", "#1c3a3b"][U]), w.beginPath(), w.moveTo(0, R);
          for (let W = 0; W <= F; W++) w.lineTo(W, 275 + U * 87 + 56 * Math.sin(W / 90 + U * 11) + 21 * Math.cos(W / 43));
          w.lineTo(F, R), w.fill();
        }
      }),
      he = r(512, 768, (w, F, R) => {
        (w.fillStyle = "#d8c8ae"), w.fillRect(0, 0, F, R);
        for (let U = 0; U < 9; U++)
          (w.strokeStyle = U % 2 ? "#8f7351" : "#fff2d2"),
            (w.lineWidth = U % 3 === 0 ? 5 : 2),
            w.strokeRect(10 + U * 4, 10 + U * 4, F - 20 - U * 8, R - 20 - U * 8);
        (w.strokeStyle = "#bea888"), (w.lineWidth = 2);
        for (let U = 1; U < 7; U++)
          for (let W = 1; W < 11; W++) {
            let Z = 79 + (U - 1) * 71,
              te = 67 + (W - 1) * 70;
            w.beginPath(),
              w.moveTo(Z, te - 29),
              w.lineTo(Z + 26, te),
              w.lineTo(Z, te + 29),
              w.lineTo(Z - 26, te),
              w.closePath(),
              w.stroke();
          }
      }),
      J = new Yt(),
      Ce = new Ri(0.5, 0.5, 1, 32),
      xe = new Qi(0.5, 14, 10),
      Le = new nn(),
      je = new Map(),
      rt = new Map();
    function et(w, F, R, U, W, Z, te, ye, be = 0, Ae = 0, Ye = 0) {
      let qe = je.get(F);
      qe || ((qe = F?.isMaterial ? F : new es({ color: F, roughness: 0.78 })), je.set(F, qe));
      let K = new _t(w, qe);
      return (
        K.position.set(R, U, W),
        K.scale.set(Z, te, ye),
        K.rotation.set(Ye, be, Ae, "YXZ"),
        (K.castShadow = !0),
        (K.receiveShadow = !0),
        N.add(K),
        K
      );
    }
    let ee = (...w) => et(J, ...w),
      j = (...w) => et(Ce, ...w),
      re = (...w) => et(xe, ...w);
    function ue(w, F, R, U, W, Z, te, ye = 0, be = 0, Ae = 0) {
      let Ye = [W, Z, te].join();
      return (
        rt.has(Ye) || rt.set(Ye, new kl(W, Z, te, 2, Math.min(0.094, Math.min(W, Z, te) * 0.29))),
        et(rt.get(Ye), w, F, R, U, 1, 1, 1, ye, be, Ae)
      );
    }
    let Xe = 15260356,
      De = 7817011,
      k = 16117472,
      V = 2567725,
      b = 11171909,
      X = 3234135,
      Q = 8622970,
      q = 11887940,
      Y = new es({ color: 1385249, roughness: 0.26, metalness: 0.23 }),
      le = new Pt({ color: 16772026 }),
      ce = new Pt({ color: 2365456, map: a, transparent: !0, depthWrite: !1, opacity: 0.7 }),
      de = new es({ map: oe }),
      ze = new Un({ map: he }),
      Ne = new Un({ map: ne });
    function A(w, F, R, U, W = 0.019) {
      let Z = et(Le, ce, w, W, F, R, 1 * U, 1, 0, 0, -Ut / 2);
      Z.castShadow = !1;
    }
    function _(w, F, R, U) {
      A(w, R, U, U, F + 0.013),
        j(10123353, w, F + 0.24 * U, R, 0.48 * U, 0.48 * U, 0.48 * U),
        j(4666155, w, F + 0.49 * U, R, 0.44 * U, 0.03 * U, 0.44 * U);
      for (let W = 0; W < 11; W++) {
        let Z = W * 2.4,
          te = U * (0.42 + 0.035 * W);
        j(4413747, w + Math.sin(Z) * 0.13 * U, F + 0.46 * U + te / 2, R + Math.cos(Z) * 0.13 * U, 0.018 * U, te, 0.018 * U, Z, 0, 0.32),
          re(
            W % 2 ? 5929283 : 3495736,
            w + Math.sin(Z) * 0.32 * U,
            F + 0.45 * U + te,
            R + Math.cos(Z) * 0.32 * U,
            0.22 * U,
            0.48 * U,
            0.085 * U,
            Z,
            0,
            0.8,
          );
      }
    }
    function H(w, F, R, top = 3) {
      j(V, w, top - R / 2, F, 0.021, R, 0.021), re(le, w, top - R, F, 0.34, 0.34, 0.34), j(b, w, top + 0.155 - R, F, 0.2, 0.1, 0.2);
    }
    function ie(w, F) {
      A(w, F, 3.4, 4),
        ue(De, w, 0.25, F, 1.9, 0.4, 2.16),
        ue(k, w, 0.51, F, 1.86, 0.28, 2.12),
        ue(X, w - 0.57, 0.69, F, 0.79, 0.18, 2.14),
        ue(Q, w - 0.22, 0.72, F, 0.19, 0.14, 2.07);
      for (let R of [-1, 1])
        ue(Xe, w + 0.63, 0.77, F + R * 0.43, 0.55, 0.22, 0.77, 0.05 * R, -0.09),
          ue(k, w + 0.44, 0.88, F + R * 0.43, 0.46, 0.19, 0.67, 0.04 * R, -0.23);
    }
    let fe = [],
      se = [];
    // rtFlat — the apartment from the plan generator (RT.flat, rich-city.js); null — the tour's typical one below.
    let rtFlat = null,
      rtC = null;
    function He() {
      N && l.remove(N), (N = new Gt()), l.add(N);
      {
        let i3 = B.charCodeAt(0) - 65,
          q = an(i3, Ee, Ge),
          K3 = Ft[i3];
        rtFlat = window.RT && RT.flat ? RT.flat(B, Ee, Et(), { x: K3.x + q.x, z: K3.z + (q.front ? 5.45 : -5.45), bx: K3.x, bz: K3.z, front: q.front }) : null;
        if (rtFlat) {
          N.add(rtFlat.group), (I = rtFlat.ceiling), (E = rtFlat.turn), (rtC = C.clone()), (C = Th(rtFlat.at.x, rtC.y, rtFlat.at.z));
          fe = [[rtT("room.plan")], ...rtFlat.rooms.map((r) => [r.name, r.x, r.z, r.yaw, r.pitch])];
          window.RT && (RT.interior = { place: "flat", generated: !0, side: rtFlat.side, sides: rtFlat.sides, rooms: rtFlat.rooms.map((r) => ({ key: r.key, area: r.area })), sun: null });
          return;
        }
      }
      let { w, d: F, L: R, H: U, split: W, bal: Z, bath: te, beds: ye, bay: be, variant: Ae, style: Ye, ph: qe, rooms: K } = Et(),
        pe = w / 2,
        me = F / 2,
        we = (R + U) / 2,
        Ve = (W - me) / 2,
        [Ze, wt, At, ut] = [
          [3561550, 11892304, 15853528, 8739384],
          [4215915, 11573367, 15065820, 5324082],
          [10047286, 14004611, 16773595, 11168832],
          [5656642, 7701864, 15854299, 4730145],
        ][Ye];
      (se = [pe - 0.22, me - 0.22, -me - Z + 0.18]),
        (fe = [
          [rtT("room.plan")],
          [rtT("room.living"), we, W + 0.31, Ae === 1 ? -0.12 : 0.12],
          [rtT("room.kitchen"), -pe + 2.8, me - 2.73, 2.63],
          [rtT("room.bath"), pe - te + 0.43, me - 1.64, -2.05],
          [rtT(qe ? "room.terrace" : "room.balcony"), we, -me - Z * 0.49, 0],
        ]),
        ee(ut, 0, -0.106, 0, w + 0.22, 0.2, F + 0.2),
        et(Le, de, 0, 0.002, 0, w, F, 1, 0, 0, -Ut / 2),
        (I = ee(At, 0, 3.12, 0, w + 0.24, 0.22, F + 0.21)),
        (I.castShadow = !1);
      for (let Ue of [-1, 1])
        ee(At, Ue * (pe + 0.055), 1.5, 0, 0.11, 3, F),
          ee(ut, Ue * (pe - 0.012), 0.07, 0, 0.04, 0.14, F),
          ee(le, Ue * (pe - 0.08), 2.96, 0, 0.07, 0.04, F - 0.14);
      ee(At, 0, 1.5, me + 0.06, w + 0.2, 3, 0.12);
      let yi = 0;
      Be(ee(ut, yi, 1.14, me - 0.05, 1.05, 2.28, 0.12), () => yn("hall")),
        ae(rtT("sign.exit"), yi, 1.57, me - 0.13, 0.81, 0.22, Ut, () => yn("hall")),
        re(b, 0.41, 1.09, me - 0.145, 0.09, 0.09, 0.07),
        ee(9535853, 0, -0.1, -me - Z / 2, w, 0.2, Z);
      for (let Ue = 0; Ue < Z; Ue += 0.18) ee(ut, 0, 0.003, -me - Ue, w, 0.009, 0.012);
      for (let Ue of [-1, 1]) ee(V, Ue * pe, 0.56, -me - Z / 2, 0.05, 1.12, Z);
      ee(V, 0, 1.12, -me - Z, w, 0.06, 0.05);
      for (let Ue = -pe; Ue <= pe; Ue += 0.62) ee(V, Ue, 0.56, -me - Z, 0.029, 1.12, 0.029);
      ee(V, 0, 2.5, -me, w, 0.059, 0.1);
      for (let Ue = -pe; Ue < pe; Ue += 1.15) Math.abs(Ue - we) > 0.73 && ee(V, Ue, 1.5, -me, 0.065, 3, 0.095);
      for (let Ue of [-1, 1]) {
        ee(V, we + Ue * 0.68, 1.5, -me, 0.06, 3, 0.1);
        for (let Jt = 0; Jt < 4; Jt++)
          j(Jt % 2 ? 14274235 : 12759961, we + Ue * ((U - R) / 2 - 0.15 - Jt * 0.11), 1.5, -me + 0.18, 0.152, 2.97, 0.19);
        _(Ue * (pe - 0.55), 0, -me - Z * 0.54, 1.15);
      }
      if (qe)
        for (let Ue of [-1, 1]) {
          ue(Ze, Ue * 5, 0.34, -me - 1.4, 3.21, 0.57, 0.91),
            ue(At, Ue * 5, 0.77, -me - 1.03, 3.21, 0.62, 0.22),
            j(ut, Ue * 5, 0.34, -me - 2.38, 0.92, 0.11, 0.92),
            j(V, Ue * 5, 0.17, -me - 2.38, 0.15, 0.34, 0.15);
          for (let Jt = 0; Jt < 4; Jt++) _(Ue * (pe - 0.63 - Jt * 0.88), 0, -me - 2.67, 1.28);
        }
      let xt = new Set();
      for (let [Ue, Jt] of ye.entries()) {
        for (let Qn of [-1, 1]) {
          let Dh = Jt + (Qn * be) / 2;
          Math.abs(Dh) < pe - 0.01 && xt.add(Dh.toFixed(4)), ee(At, Jt + (Qn * (be + 1.06)) / 4, 1.5, W, (be - 1.06) / 2, 3, 0.13);
        }
        ee(At, Jt, 2.69, W, 1.07, 0.62, 0.13);
        let Hi = Jt + 0.26;
        fe.push([rtT("room.bedroom", { n: Ue + 1 }), Jt, W - 0.28, -0.12]),
          ue(ut, Hi, 0.29, Ve, 1.62, 0.45, 2.07),
          ue(k, Hi, 0.56, Ve, 1.64, 0.23, 2.08),
          ue(Ue % 2 ? wt : Ze, Hi, 0.72, Ve + 0.32, 1.67, 0.17, 1.37),
          ue(Ze, Hi, 0.87, Ve - 1.12, 1.85, 1.47, 0.15);
        for (let Qn of [-1, 1]) ue(k, Hi + Qn * 0.36, 0.78, Ve - 0.63, 0.66, 0.22, 0.46), H(Hi + Qn * 0.97, Ve - 0.95, 1.58);
        ee(ut, Jt - be / 2 + 0.26, 1.15, Ve, 0.42, 2.3, 1.96);
        for (let Qn = -1; Qn <= 1; Qn++) ee(b, Jt - be / 2 + 0.485, 1.1, Ve + Qn * 0.61, 0.035, 1.36, 0.036);
        A(Hi, Ve, 2.38, 3.4);
      }
      for (let Ue of xt) ee(At, +Ue, 1.5, Ve, 0.13, 3, W + me);
      let bt = Ae === 1 ? -1 : 1,
        Vt = we - bt * ((U - R) / 2 - 0.11),
        Rt = we + bt * ((U - R) / 2 - 0.81);
      et(Le, ze, we, 0.014, Ve, U - R - 1, W + me - 1, 1, 0, 0, -Ut / 2);
      for (let Ue = -15; Ue <= 15; Ue++) ee(Ue % 2 ? ut : 10056791, Vt, 1.5, Ve + Ue * 0.106, 0.095, 3, 0.082);
      ee(Y, Vt + bt * 0.09, 1.44, Ve, 0.085, 1.23, 2.23),
        ee(le, Vt + bt * 0.07, 0.58, Ve, 0.028, 0.029, 2.93),
        ue(ut, Vt + bt * 0.18, 0.26, Ve, 0.5, 0.42, 3.07),
        _(Vt + bt * 0.47, 0, -me + 0.68, 1.15),
        A(Rt, Ve, 2.3, 3.4, 0.027),
        ue(Ze, Rt, 0.32, Ve, 0.99, 0.48, 2.83),
        ue(Ze, Rt + bt * 0.44, 0.69, Ve, 0.23, 0.91, 2.86);
      for (let Ue = -1; Ue <= 1; Ue++)
        ue(Ye % 2 ? Ze : Xe, Rt - bt * 0.08, 0.56, Ve + Ue * 0.846, 0.82, 0.22, 0.826),
          ue(Ye % 2 ? Ze : Xe, Rt + bt * 0.27, 0.82, Ve + Ue * 0.846, 0.24, 0.55, 0.81, 0, 0.17 * bt);
      for (let Ue of [-1, 1]) ue(Ue < 0 ? wt : k, Rt, 0.84, Ve + Ue * 0.98, 0.32, 0.5, 0.53, 0.21 * Ue, 0.19, 0.12);
      (Ae === 2 || qe) && ue(Ze, Rt - bt * 0.63, 0.37, Ve - 0.96, 0.65, 0.56, 0.82),
        j(ut, we, 0.24, Ve, 0.52, 0.44, 0.52),
        Ae === 0 ? ue(At, we, 0.51, Ve, 0.8, 0.13, 1.31) : j(At, we, 0.51, Ve, 0.89, 0.1, 0.89),
        _(we, 0.57, Ve, 0.29);
      for (let Ue = -1; Ue <= 1; Ue++) H(we + Ue * 0.37, Ve, 0.43 + 0.19 * (1 + Ue));
      (qe || K === 1) &&
        (ue(wt, we + 0.74, 0.4, -me + 0.85, 0.75, 0.65, 0.79, -0.27), ue(wt, we + 0.74, 0.76, -me + 0.51, 0.81, 0.51, 0.22, -0.27)),
        K === 1 && (ue(Ze, pe - 0.51, 0.59, W + 0.62, 0.84, 1.15, 1.34), ee(b, pe - 0.93, 0.73, W + 0.62, 0.06, 0.04, 1));
      let Ot = pe - 0.74;
      for (let Ue = -pe + 0.35; Ue < -0.89; Ue += 0.64)
        ee(Ze, Ue, 0.46, me - 0.34, 0.631, 0.9, 0.66),
          ee(b, Ue, 0.79, me - 0.69, 0.3, 0.032, 0.034),
          ee(ut, Ue, 2.26, me - 0.32, 0.631, 1.24, 0.55);
      ee(At, -pe + Ot / 2, 0.953, me - 0.37, Ot, 0.095, 0.74),
        ee(le, -pe + Ot / 2, 1.63, me - 0.59, Ot, 0.04, 0.055),
        ee(Y, -pe + 0.88, 1.015, me - 0.33, 0.61, 0.032, 0.42);
      for (let Ue = 0; Ue < 2; Ue++) j(V, -1.15 - Ue * 0.32, 1.022, me - 0.34, 0.26, 0.036, 0.26);
      let Hn = -pe + 1.03,
        ln = me - 1.72;
      Ae === 1 ? ue(ut, Hn, 0.8, ln, 1.46, 0.1, 0.78) : j(ut, Hn, 0.8, ln, 1.09, 0.085, 1.09),
        j(V, Hn, 0.4, ln, 0.34, 0.77, 0.34),
        H(Hn, ln, 1.18);
      for (let Ue of [-1, 1]) ue(wt, Hn + Ue * 0.73, 0.48, ln, 0.39, 0.16, 0.43), j(ut, Hn + Ue * 0.73, 0.24, ln, 0.14, 0.47, 0.14);
      if (qe) {
        ue(Ze, -3.3, 0.52, me - 2, 3.1, 1.03, 0.89), ee(At, -3.3, 1.07, me - 2, 3.25, 0.06, 1);
        for (let Ue = 0; Ue < 3; Ue++) H(-4.4 + Ue * 1.04, me - 2, 0.98);
      }
      ee(13026488, pe - te / 2, 0.02, me - 1.03, te, 0.04, 2.06),
        ee(At, pe - te / 2, 1.5, me - 2.1, te, 3, 0.12),
        ee(At, pe - te, 1.5, me - 0.46, 0.12, 3, 0.92),
        ee(At, pe - te, 2.66, me - 1.5, 0.12, 0.68, 1.2),
        ue(k, pe - 0.54, 0.39, me - 1.09, 0.83, 0.7, 1.75),
        ue(9351596, pe - 0.54, 0.73, me - 1.09, 0.65, 0.045, 1.51),
        ue(ut, pe - te + 0.45, 0.47, me - 0.38, 0.78, 0.83, 0.58),
        re(k, pe - te + 0.45, 0.94, me - 0.38, 0.57, 0.24, 0.42),
        j(9742767, pe - te + 0.45, 1.65, me - 0.06, 0.75, 0.049, 0.75, 0, 0, Ut / 2),
        pe - te > 1.6 && (ee(b, 1.19, 1.59, me - 0.06, 0.99, 1.38, 0.06), et(Le, Ne, 1.19, 1.59, me - 0.104, 0.93, 1.3, 1, Ut)),
        N.updateMatrixWorld();
    }
    let Te = 0,
      Se = "flat",
      ke = [],
      ve = [],
      Ie = [],
      We = null,
      Ee = 1,
      Re = 22,
      Ge = 1,
      B = "B",
      ge = 0,
      Me = new Set(),
      Oe = new Map(),
      _e = new ss();
    function ae(w, F, R, U, W, Z, te = 0, ye) {
      let be = Oe.get(w);
      if (!be) {
        let Ye = r(512, 128, (qe, K, pe) => {
          (qe.fillStyle = "#183337"),
            qe.fillRect(0, 0, K, pe),
            (qe.strokeStyle = "#dcb881"),
            (qe.lineWidth = 5),
            qe.strokeRect(4, 4, 504, 120),
            (qe.textAlign = "center"),
            (qe.fillStyle = "#ffdeaa"),
            (qe.font = "bold 58px Segoe UI, Arial"),
            qe.fillText(w, 256, 85, 486);
        });
        (be = new Pt({ map: Ye })), Oe.set(w, be);
      }
      let Ae = et(Le, be, F, R, U, W, Z, 1, te);
      (Ae.castShadow = !1), ye && Be(Ae, ye);
    }
    function Be(w, F) {
      return (w.userData.run = F), ve.push(w), w;
    }
    function Je(w, F) {
      for (let R of [-1, 1])
        ee(3157548, w + 1.04 * R, 1.28, F, 0.16, 2.56, 0.27),
          Be(ee(R === 1 ? 10003363 : 8753041, w + 0.476 * R, 1.24, F, 0.945, 2.46, 0.144), () => yn("lift"));
      ee(V, w, 2.55, F, 2.23, 0.15, 0.29),
        ee(b, w + 1.34, 1.28, F, 0.21, 0.46, 0.12),
        re(le, w + 1.34, 1.3, F + 0.071, 0.12, 0.12, 0.05),
        ae(rtT("sign.lift"), w, 2.79, F + 0.1, 1.32, 0.33, 0, () => yn("lift"));
    }
    // PROMPT_3D_ZINDA, PR А: lifts, stairs and the corridor from the API (RT.data.blocks[B].tour). No data — the model's
    // concept lifts stay, with no numbers and no signs that would claim anything.
    function rtTour() {
      let d = window.RT && RT.data && RT.data.blocks && RT.data.blocks[B];
      return (d && d.tour) || null;
    }
    function rtHallLen() {
      let tr = rtTour();
      return tr && tr.corridorLengthM != null ? Math.max(17, Math.min(40, +tr.corridorLengthM)) : 20;
    }
    // The lift bank of the API: passenger lifts, then the freight one (wider door), each with its own sign.
    function rtLiftBank(F) {
      let tr = rtTour();
      if (!tr || tr.liftsPerEntrance == null) return !1;
      let list = [];
      for (let k = 0; k < tr.liftsPerEntrance; k++) list.push(0);
      for (let k = 0; k < (tr.freightLiftsPerEntrance || 0); k++) list.push(1);
      let wid = (q) => (q ? 2 : 1.66),
        W = list.reduce((a, q) => a + wid(q), 0),
        x = -W / 2,
        H2 = 2.1; // the height of a door
      window.RT && RT.interior && (RT.interior.lifts = list.map((q) => (q ? "freight" : "passenger")));
      list.forEach((q, k) => {
        let w = wid(q), from = N.children.length,
          c = x + w / 2,
          dw = q ? 1.4 : 1.1,
          pw = (w - dw) / 2, // a pier beside the door
          call = () => rtCall(k),
          dp = q ? 1.9 : 1.5, // the cabin's depth
          zb = F - 0.16 - dp;
        x += w;
        for (let R of [-1, 1]) ee(rtStone(), c + R * (dw / 2 + pw / 2), 1.475, F, pw, 2.95, 0.2), ee(3817025, c + R * (dw / 2 + 0.022), H2 / 2, F + 0.105, 0.045, H2, 0.05);
        ee(rtStone(), c, (H2 + 2.95) / 2, F, dw, 2.95 - H2, 0.2), ee(3817025, c, H2 + 0.022, F + 0.105, dw + 0.09, 0.045, 0.05);
        ee(q ? 9541015 : 7296050, c, 0.005, F - 0.14 - dp / 2, w - 0.1, 0.03, dp);
        for (let R of [-1, 1]) ee(q ? 11252918 : 14076871, c + R * (w / 2 - 0.05), 1.25, F - 0.14 - dp / 2, 0.06, 2.5, dp);
        ee(15922158, c, 2.5, F - 0.14 - dp / 2, w, 0.05, dp), ee(le, c, 2.465, F - 0.14 - dp / 2, dw * 0.7, 0.02, dp * 0.5);
        ee(q ? 11252918 : 14076871, c, 1.25, zb, w, 2.5, 0.05), ee(rtGlass(), c, 1.5, zb + 0.035, w - 0.34, 1.5, 0.02);
        ee(b, c, 0.95, zb + 0.09, w - 0.3, 0.05, 0.05), ee(b, c + w / 2 - 0.12, 1.3, F - 0.55, 0.03, 0.62, 0.2);
        if (q) for (let R = -3; R <= 3; R++) ee(7106425, c + R * 0.24, 0.024, F - 0.14 - dp / 2, 0.05, 0.01, dp - 0.1);
        let cv = document.createElement("canvas");
        (cv.width = 192), (cv.height = 64);
        let L = { x: c, dw: dw - 0.012, kind: q ? 1 : 0, open: 0, t: null, cv, tex: new Xr(cv), leaf: [], floor: null, shown: null };
        (L.tex.colorSpace = "srgb"), rtShow(L, ge, "");
        for (let R of [-1, 1]) { let d1 = Be(ee(rtSteel(), c, H2 / 2, F + 0.02, dw / 2, H2 - 0.01, 0.06), call); (d1.userData.rtLift = q ? "freight" : "passenger"), L.leaf.push(d1); }
        rtLeaves(L), (rtLifts[k] = L);
        et(Le, new Pt({ map: L.tex }), c, 2.32, F + 0.105, 0.48, 0.16, 1);
        (L.btn = Be(et(Le, rtCallMat(!1), c + dw / 2 + pw / 2 + 0.01, 1.12, F + 0.104, 0.11, 0.24, 1), call));
        rtTag("lift " + (k + 1), from), (from = N.children.length);
        ae(q ? rtT("sign.freight") : rtT("sign.liftN", { n: k + 1 }), c, 2.66, F + 0.104, 1.1, 0.27, 0, call), rtTag("sign lift " + (k + 1), from);
      });
      return !0;
    }
    let rtStoneM = null, rtPoolM = null;
    function rtStone() {
      return (rtStoneM ||= new es({ roughness: 0.7, map: r(256, 512, (w, F, R) => {
        (w.fillStyle = "#cfc7b8"), w.fillRect(0, 0, F, R);
        for (let k = 0; k < 900; k++) (w.fillStyle = k % 2 ? "rgba(255,252,240,.16)" : "rgba(96,82,62,.09)"), w.fillRect(Math.random() * F, Math.random() * R, 2 + Math.random() * 26, 1 + Math.random() * 3);
        (w.fillStyle = "rgba(70,60,48,.35)"), w.fillRect(0, 170, F, 2), w.fillRect(0, 341, F, 2);
      }) }));
    }
    function rtPool(x, z, sx, sz) {
      rtPoolM ||= new Pt({ transparent: !0, depthWrite: !1, blending: di, opacity: 0.34, map: r(128, 128, (w, F) => { let q = w.createRadialGradient(64, 64, 4, 64, 64, 64); q.addColorStop(0, "#fff1d0"), q.addColorStop(0.45, "#a58f66"), q.addColorStop(1, "#000000"), (w.fillStyle = q), w.fillRect(0, 0, F, F); }) });
      let m1 = et(Le, rtPoolM, x, 0.034, z, sx, sz, 1, 0, 0, -Ut / 2);
      return (m1.castShadow = m1.receiveShadow = !1), m1;
    }
    // The mirror of a cabin: a bright glass with a soft gradient (a real reflection would draw the room twice).
    let rtGlassM = null;
    function rtGlass() {
      return (rtGlassM ||= new Pt({ map: r(128, 256, (w, F, R) => { let q = w.createLinearGradient(0, 0, F, R); q.addColorStop(0, "#dfeaee"), q.addColorStop(0.45, "#aebfc6"), q.addColorStop(0.5, "#f3f8fa"), q.addColorStop(0.56, "#b9c8ce"), q.addColorStop(1, "#8fa2aa"), (w.fillStyle = q), w.fillRect(0, 0, F, R); }) }));
    }
    // The stairs next to the lifts: a flight with a handrail; a click leads up to the floor corridor. Enclosed stairs get a
    // partition with a door and the sign of the API's stair type.
    function rtStairs(F) {
      let tr = rtTour();
      if (!tr || !tr.stairType) return;
      // a closed stair (the data's StairType, PROMPT_FORMA_CHATGPT v2): behind a wall and a fire door, not an open flight
      if (tr.stairType !== "Open") {
        window.RT && RT.interior && (RT.interior.stairs = tr.stairType);
        ee(16051683, 3.48, 1.47, F, 0.86, 2.94, 0.18), ee(16051683, 5.34, 1.47, F, 0.86, 2.94, 0.18), ee(16051683, 4.41, 2.52, F, 1, 0.84, 0.18);
        rtStairDoor(4.41, F + 0.02, 0);
        return;
      }
      let go = () => ((Ee = Math.max(Ee, 3)), yn("hall")),
        from = N.children.length, rs = 0.17, td = 0.29, n9 = 10, zs = -6.5, wd = 1.26, xa1 = 3.08 + wd / 2, xb1 = 4.48 + wd / 2, zl = zs - n9 * td, top = n9 * rs, a1 = Math.atan2(rs, td);
      window.RT && RT.interior && (RT.interior.stairs = tr.stairType);
      let TR = 14275786, RI = 10525316, ST = 12893612,
        step = (x, y, z, h1) => {
          Be(ee(RI, x, y - h1 / 2 - 0.03, z, wd, h1, td), go).userData.rtStair = 1; // the body and the riser
          Be(ee(TR, x, y - 0.015, z, wd, 0.03, td + 0.03), go).userData.rtStair = 1; // the tread with its nosing
        };
      for (let k = 0; k < n9; k++) {
        let y = rs * (k + 1);
        step(xa1, y, zs - (k + 0.5) * td, y - 0.03), ee(6315597, xa1, y + 0.004, zs - (k + 0.94) * td, wd, 0.006, 0.035); // the shade under the next riser
        step(xb1, top + y, zl + (k + 0.5) * td, 0.3), k < n9 - 1 && ee(6315597, xb1, top + y + 0.004, zl + (k + 0.94) * td, wd, 0.006, 0.035);
      }
      Be(ee(TR, 4.41, top - 0.08, zl - 0.6, 2.66, 0.16, 1.2), go); // the landing
      // the well: walls, the light, a window on the landing, the opening to the next floor
      for (let x of [3.02, 5.8]) ee(ST, x, 2.6, (-6.09 + zl - 1.2) / 2, 0.1, 5.2, -6.09 - zl + 1.2);
      ee(ST, 4.41, 2.6, zl - 1.25, 2.88, 5.2, 0.1), ee(16248546, 4.41, 5.25, (-6.09 + zl - 1.2) / 2, 2.88, 0.1, 5.1), ee(le, 4.41, 5.17, zl - 0.5, 1.4, 0.04, 0.2);
      ee(V, 4.41, 3.1, zl - 1.185, 1.16, 1.36, 0.03), ee(11129072, 4.41, 3.1, zl - 1.17, 1.04, 1.24, 0.02), ee(V, 4.41, 3.1, zl - 1.155, 0.04, 1.24, 0.02);
      ee(13617357, 4.41, -0.02, (-6 + zl - 1.2) / 2, 2.8, 0.05, -6 - zl + 1.2), ee(ST, 3.75, 4.3, -6.14, 1.36, 1.8, 0.1), ee(16773089, xb1, 4.3, -6.12, wd, 1.75, 0.06), ee(V, 4.46, 4.3, -6.1, 0.06, 1.8, 0.14);
      // handrails: a post on every second step, the rail along the flight, caps at its ends
      let rail = (x, z0, y0, dz) => {
        for (let k = 0; k < n9; k += 2) ee(V, x, y0 + rs * (k + 1) + 0.45, z0 + dz * (k + 0.5) * td, 0.035, 0.9, 0.035);
        let L1 = Math.hypot(n9 * td, n9 * rs), zc = z0 + (dz * n9 * td) / 2, yc = y0 + (n9 * rs) / 2 + rs / 2 + 0.92;
        ee(le, x, yc, zc, 0.055, 0.055, L1 - 0.1, 0, 0, dz < 0 ? a1 : -a1);
        for (let e1 of [-1, 1]) re(le, x, yc + (e1 * (n9 * rs)) / 2 - e1 * 0.03, zc + (e1 * dz * n9 * td) / 2 - e1 * dz * 0.05, 0.085, 0.085, 0.085);
      };
      rail(3.08 + wd - 0.05, zs, 0, -1), rail(4.48 + 0.05, zl, top, 1);
      window.RT && RT.interior && (RT.interior.stairCase = { riser: rs, tread: td, width: wd, flights: 2, landing: 1.2 });
      rtTag("stairs", from), (from = N.children.length);
      ae(rtT("sign.stair." + tr.stairType), 4.41, 3.16, -5.79, 1.5, 0.3, 0, go), rtTag("sign stairs", from);
    }
    // The stairwell (PROMPT_FORMA_CHATGPT v2, «Лестница»): a closed stair as in the data (StairType) — the fire door from the
    // corridor, a flight up to the landing, the next flight up to the floor above, handrails, the floor's number on the wall, a
    // window on the landing when the block's corridor has windows (CorridorHasWindow). Two floors high, seen from the door.
    function rtWell(be, Ae, Ye) {
      let tr = rtTour(), rs = 0.161, td = 0.3, n9 = 9, wd = 1.3, zs = 1.5, zl = zs - n9 * td, xa = 0.73, xb = -0.73, TR = 14275786, RI = 10525316,
        up = (x, y0, z0, dz) => { for (let k = 0; k < n9; k++) { let y = y0 + rs * (k + 1), z = z0 + dz * (k + 0.5) * td; ee(RI, x, y - rs / 2 - 0.02, z, wd, rs + 0.02, td), ee(TR, x, y - 0.015, z, wd, 0.03, td + 0.03); } };
      up(xa, 0, zs, -1); // the first flight, from the door's side to the landing
      ee(TR, 0, n9 * rs - 0.08, zl - 0.7, 2.8, 0.16, 1.4); // the landing
      up(xb, n9 * rs, zl, 1); // the second flight, back to the floor above
      ee(TR, xb, 2 * n9 * rs - 0.08, zs + 0.75, wd, 0.16, 1.5); // the floor above
      // the handrails: posts and a rail along the inner edge of each flight
      let L1 = Math.hypot(n9 * td, n9 * rs), a1 = Math.atan2(rs, td);
      for (let [x, y0, z0, dz] of [[xa - wd / 2 + 0.05, 0, zs, -1], [xb + wd / 2 - 0.05, n9 * rs, zl, 1]]) {
        for (let k = 0; k < n9; k += 2) ee(V, x, y0 + rs * (k + 1) + 0.45, z0 + dz * (k + 0.5) * td, 0.035, 0.9, 0.035);
        ee(le, x, y0 + (n9 * rs) / 2 + 0.98, z0 + (dz * n9 * td) / 2, 0.055, 0.055, L1, 0, 0, dz < 0 ? a1 : -a1);
      }
      ee(V, 0, n9 * rs / 2, (zs + zl) / 2, 0.12, n9 * rs * 2, n9 * td); // the wall between the flights
      // the floor's number and the sign by the door; the fire door itself
      ae(String(Ee), be / 2 - 0.02, 1.7, Ae / 2 - 0.9, 0.5, 0.42, -Ut / 2), ae(rtT("sign.stair." + ((tr && tr.stairType) || "Enclosed")), 0, 2.45, Ae / 2 - 0.1, 1.2, 0.26, Ut);
      ee(13421772, 0.73, 1.05, Ae / 2 - 0.07, 1, 2.1, 0.06), ee(b, 0.33, 1.02, Ae / 2 - 0.12, 0.16, 0.03, 0.04);
      let win = !!(tr && tr.corridorHasWindow === !0);
      win && (ee(V, 0, n9 * rs + 1.5, -Ae / 2 + 0.1, 1.2, 1.4, 0.04), (ee(11129072, 0, n9 * rs + 1.5, -Ae / 2 + 0.12, 1.08, 1.28, 0.02).userData.rtWindow = 1));
      ee(le, 0, Ye - 0.05, 0, 1.2, 0.04, 0.2);
      window.RT && RT.interior && Object.assign(RT.interior, { stairs: (tr && tr.stairType) || null, well: { flights: 2, riser: rs, tread: td, width: wd, landing: 1.4, number: Ee, window: win } });
    }
    // The fire door to the stairs on a floor corridor (beside the lifts) or in the lobby: click — the stairwell.
    function rtStairDoor(x, z, ry) {
      let from = N.children.length, go = () => yn("stairs");
      for (let q of [-1, 1]) ee(3817025, x + q * 0.53 * Math.cos(ry), 1.07, z + q * 0.53 * Math.sin(ry), ry ? 0.09 : 0.05, 2.14, ry ? 0.05 : 0.09);
      Be(ee(13421772, x, 1.05, z, ry ? 0.05 : 1, 2.1, ry ? 1 : 0.05), go).userData.rtStair = 1;
      ae(rtT("sign.stair." + ((rtTour() && rtTour().stairType) || "Enclosed")), x, 2.4, z, 1.1, 0.24, ry, go), rtTag("door stairs", from);
      window.RT && RT.interior && (RT.interior.stairDoor = !0);
    }
    // The floor corridor: its doors stand on its walls, 0.9 × 2.1 m, flush, at least 0.6 m from the lifts.
    function rtFlatDoor(x, side, number, run) {
      let from = N.children.length, z = side * 2.385, r1 = side > 0 ? Ut : 0;
      for (let q of [-1, 1]) ee(3817025, x + q * 0.475, 1.07, z, 0.05, 2.14, 0.09);
      ee(3817025, x, 2.125, z, 1, 0.05, 0.09), Be(ee(De, x, 1.05, z, 0.9, 2.1, 0.05), run);
      for (let y of [0.5, 1.3]) ee(8934718, x, y, z - side * 0.028, 0.62, y < 1 ? 0.66 : 0.5, 0.008);
      ee(b, x - side * 0.36, 1.02, z - side * 0.05, 0.13, 0.025, 0.03), re(1842204, x, 1.56, z - side * 0.028, 0.035, 0.035, 0.02), re(b, x, 1.56, z - side * 0.026, 0.055, 0.055, 0.012), rtTag("door " + number, from);
      ae(B + "\u2013" + number, x, 1.74, z - side * 0.034, 0.34, 0.13, r1, run), rtTag("door " + number, from);
    }
    // The floor corridor: the window at its end (CorridorHasWindow) and the sign with its length (estimate).
    function rtHallExtras(len) {
      let tr = rtTour();
      window.RT && RT.interior && (RT.interior.corridorLength = len);
      if (!tr) return;
      window.RT && RT.interior && (RT.interior.corridorWindow = tr.corridorHasWindow === !0);
      tr.corridorHasWindow === !0 && (ee(V, len / 2 - 0.1, 1.6, 0, 0.03, 1.78, 2.08), ee(11129072, len / 2 - 0.13, 1.6, 0, 0.02, 1.62, 1.92).userData.rtWindow = 1, ee(V, len / 2 - 0.15, 1.6, 0, 0.03, 1.62, 0.05));
      tr.corridorLengthM != null && ae(rtT("sign.corridor", { m: String(tr.corridorLengthM).replace(".", ",") }), -len / 2 + 0.13, 2.35, 0, 2.6, 0.5, Ut / 2);
    }
    function mt() {
      N && l.remove(N), (N = new Gt()), l.add(N);
      let w = Bn(B.charCodeAt(0) - 65, Ee, Ge),
        F = [6698532, 2184544, 4155215, 10840405, 6505269, 8075594][Ge];
      ee(De, 0, -0.08, 0, 9.5, 0.15, 9.4),
        et(Le, de, 0, 0.001, 0, 9.5, 9.4, 1, 0, 0, -Ut / 2),
        (I = ee(k, 0, 3.27, 0, 9.52, 0.18, 9.5)),
        (I.castShadow = !1),
        ee(F, 0, 1.62, -4.64, 9.48, 3.24, 0.13);
      for (let U of [-1, 1]) {
        ee(16773089, U * 4.68, 1.63, 0, 0.15, 3.26, 9.4);
        for (let W = -4; W <= 4; W++) ee(V, W * 1.16, 1.62, 4.63, 0.062, 3.22, 0.07);
        for (let W = 0; W < 4; W++) H(U * 2.1, W * 2 - 3, 0.45);
        _(U * 3.94, 0, 3.91, 1.26);
      }
      ae(w.kind.toUpperCase(), 0, 2.48, -4.55, 3.86, 0.9),
        ae(rtT("sign.exit"), 0, 2.66, 4.45, 1.49, 0.37, Ut, () => yn("hall"));
      for (let U of [-1, 1]) Be(ee(b, U * 0.13, 1.24, 4.52, 0.044, 0.62, 0.076), () => yn("hall"));
      ue(F, 0, 0.52, -2.8, 3.9, 1.03, 0.89);
      for (let U = -18; U <= 18; U++) ee(De, U * 0.1, 0.54, -2.33, 0.053, 0.98, 0.054);
      ee(k, 0, 1.08, -2.8, 4.02, 0.085, 1.05),
        ee(V, 0.71, 1.36, -2.83, 0.71, 0.44, 0.091),
        _(-1.55, 1.14, -2.78, 0.55),
        re(14856331, -0.66, 1.69, -3.6, 0.396, 0.43, 0.387),
        re(5124133, -0.66, 1.85, -3.61, 0.423, 0.21, 0.401),
        ue(15394261, -0.66, 1.16, -3.6, 0.58, 0.73, 0.36),
        ee(F, -0.66, 1.21, -3.41, 0.45, 0.47, 0.04);
      let R = [q, X, k, Q, b, 15780489, 7877940];
      for (let U of [-1, 1])
        if (Ge === 0)
          for (let W of [-0.83, 1.93]) {
            let Z = U * 2.57;
            j(V, Z, 0.4, W, 0.18, 0.82, 0.18), j(De, Z, 0.84, W, 1.21, 0.09, 1.21), _(Z, 0.9, W, 0.37);
            for (let te of [-1, 1])
              j(16774376, Z + te * 0.33, 0.99, W, 0.16, 0.18, 0.16),
                j(4663578, Z + te * 0.33, 1.083, W, 0.133, 0.013, 0.133),
                ue(X, Z + te * 0.91, 0.36, W, 0.61, 0.69, 0.68),
                ue(X, Z + te * 1.13, 0.88, W, 0.19, 0.68, 0.68);
          }
        else if (Ge === 4) {
          ue(Q, U * 3.55, 0.36, 0, 1.18, 0.72, 3.96), ue(Xe, U * 3.97, 0.95, 0, 0.34, 0.93, 3.94);
          for (let W of [-1.32, 0, 1.32]) ue(q, U * 3.52, 0.91, W, 0.29, 0.57, 0.68);
          j(De, U * 2.17, 0.32, 0, 1.04, 0.66, 1.04), _(U * 2.17, 0.66, 0, 0.47);
        } else if (Ge === 3)
          for (let W of [-1.69, 1.86]) {
            ee(b, U * 2.91, 1.86, W, 0.063, 0.075, 2.8);
            for (let Z of [-1, 1]) ee(b, U * 2.91, 0.94, W + 1.39 * Z, 0.061, 1.84, 0.065);
            for (let Z = 0; Z < 10; Z++) {
              let te = R[(Z + (U === 1 ? 0 : 3)) % 7],
                ye = W - 1.17 + Z * 0.25;
              ue(te, U * 2.91, 1.18, ye, 0.56, 1.02, 0.12), j(b, U * 2.91, 1.78, ye, 0.035, 0.22, 0.035);
              for (let be of [-1, 1]) ue(te, U * 2.91 + be * 0.32, 1.43, ye, 0.21, 0.52, 0.13, 0, be * 0.34);
            }
          }
        else {
          for (let W of [0.21, 0.89, 1.57, 2.25]) {
            ee(De, U * 4.19, W, 0.15, 0.82, 0.063, 6.6), ee(le, U * 3.793, W - 0.04, 0.15, 0.04, 0.024, 6.5);
            let Z = Ge === 1 ? 39 : 9;
            for (let te = 0; te < Z; te++) {
              let ye = -2.89 + (te * 6.26) / Z,
                be = R[(te + Math.floor(W * 5)) % 7];
              Ge === 2
                ? (_(U * 4.16, W + 0.04, ye, 0.46), re(be, U * 4.15, W + 0.58, ye, 0.21, 0.24, 0.23))
                : Ge === 1
                  ? ee(be, U * 4.13, W + 0.274, ye, 0.43, 0.48 + 0.05 * Math.sin(te * 9), 0.14)
                  : (ue(be, U * 4.11, W + 0.26, ye, 0.47, 0.44, 0.48), ee(k, U * 4.11, W + 0.26, ye, 0.49, 0.45, 0.067));
            }
          }
          ue(F, U * 2.44, 0.46, 0.4, 1.48, 0.9, 2.86);
          for (let W of [-1, 0, 1])
            if (Ge === 2) _(U * 2.44, 0.95, 0.4 + W * 0.89, 0.79), re(W ? q : 15244689, U * 2.45, 1.89, 0.4 + W * 0.89, 0.34, 0.4, 0.34);
            else for (let Z = 0; Z < 4; Z++) ue(R[2 + Z], U * 2.44, 0.97 + 0.097 * Z, 0.4 + W * 0.86, 0.6, 0.09, 0.46, 0.09 * Z);
        }
      (N.scale.x = w.geoArea / (9.5 * 9.4)), N.updateMatrixWorld();
    }
    let tt = -1,
      rtHintT = 0;
    // ---------- the lifts (PROMPT_3D_KATALOG_TOUR) ----------
    // The name of a thing for the tests: everything added to the room since `from` belongs to it.
    function rtTag(name, from) { for (let k = from; k < N.children.length; k++) N.children[k].userData.o ||= name; }
    function rtBoxOf(m) { return new Sn().setFromObject(m); }
    // Pairs of different things that run into each other by more than 2 cm (walls, floors and ceilings are not things).
    // The things of the room with their boxes, metres.
    function rtThings() {
      let M1 = new Map();
      N.updateMatrixWorld(!0);
      for (let m of N.children) {
        let o = m.userData.o;
        if (!o) continue;
        let q = rtBoxOf(m), t = M1.get(o);
        t ? t.union(q) : M1.set(o, q);
      }
      return [...M1].map(([o, q]) => ({ o, x0: q.min.x, x1: q.max.x, y0: q.min.y, y1: q.max.y, z0: q.min.z, z1: q.max.z }));
    }
    function rtLiftInfo() { return rtLifts.map((L) => ({ w: +(L.dw + 0.012).toFixed(2), h: 2.1, y: 0, leaves: L.leaf.length, panel: !!L.btn, display: !!L.tex, lit: L.t != null })); }
    function rtClashes() {
      let L = [], out = [];
      N.updateMatrixWorld(!0);
      for (let m of N.children) m.userData.o && m.visible && L.push([m.userData.o, rtBoxOf(m)]);
      for (let a = 0; a < L.length; a++)
        for (let b1 = a + 1; b1 < L.length; b1++) {
          if (L[a][0] === L[b1][0]) continue;
          let A = L[a][1], C1 = L[b1][1], d = ["x", "y", "z"].map((k) => Math.min(A.max[k], C1.max[k]) - Math.max(A.min[k], C1.min[k]));
          d.every((v) => v > 0.02) && out.push([L[a][0], L[b1][0], +Math.min(...d).toFixed(3)]);
        }
      return out;
    }
    // Signs, doors and lifts as they stand on the screen: { o, x0, y0, x1, y1 } in CSS pixels, only what is in front of the visitor.
    function rtOnScreen() {
      let out = [];
      u.updateMatrixWorld(), N.updateMatrixWorld(!0);
      for (let m of N.children) {
        if (!/^(sign|door|lift)/.test(m.userData.o || "")) continue;
        let q = rtBoxOf(m), r0 = [1e9, 1e9, -1e9, -1e9], ok = !0;
        for (let k = 0; k < 8; k++) {
          let v = Th(k & 1 ? q.max.x : q.min.x, k & 2 ? q.max.y : q.min.y, k & 4 ? q.max.z : q.min.z).project(u);
          (v.z > 1 || v.z < -1) && (ok = !1);
          let X = ((v.x + 1) / 2) * innerWidth, Y3 = ((1 - v.y) / 2) * innerHeight;
          (r0[0] = Math.min(r0[0], X)), (r0[1] = Math.min(r0[1], Y3)), (r0[2] = Math.max(r0[2], X)), (r0[3] = Math.max(r0[3], Y3));
        }
        ok && r0[2] > 0 && r0[0] < innerWidth && r0[3] > 0 && r0[1] < innerHeight && out.push({ o: m.userData.o, x0: r0[0], y0: r0[1], x1: r0[2], y1: r0[3] });
      }
      return out;
    }
    // Each lift of the API has steel doors with a cabin behind them, a display with the floor and an arrow, a call button.
    // A call: the display counts down to this floor, the doors open (1.2 s), then the visitor is in the cabin.
    let rtLifts = [],
      rtKind = 0, // the cabin: 0 — passenger, 1 — freight
      rtPark = null,
      rtSteelM = null;
    function rtSteel() {
      return (rtSteelM ||= new es({
        roughness: 0.42, metalness: 0.15, color: 16777215,
        map: r(256, 512, (w, F, R) => {
          let gr0 = w.createLinearGradient(0, 0, F, 0);
          gr0.addColorStop(0, "#8e979c"), gr0.addColorStop(0.28, "#cfd6d9"), gr0.addColorStop(0.46, "#eef2f3"), gr0.addColorStop(0.62, "#b5bdc1"), gr0.addColorStop(1, "#878f94");
          (w.fillStyle = gr0), w.fillRect(0, 0, F, R);
          for (let k = 0; k < 420; k++) (w.fillStyle = k % 2 ? "rgba(255,255,255,.06)" : "rgba(30,40,45,.05)"), w.fillRect(0, Math.random() * R, F, 1);
        }),
      }));
    }
    function rtShow(L, n, arrow) {
      if (L.shown === n + arrow) return;
      (L.shown = n + arrow), (L.floor = n);
      let w = L.cv.getContext("2d");
      (w.fillStyle = "#0b1210"), w.fillRect(0, 0, 192, 64), (w.fillStyle = "#ffb84a"), (w.font = "700 46px Onest, Arial, sans-serif"), (w.textAlign = "center"), (w.textBaseline = "middle"), w.fillText(n < 0 ? "P" + n : n, 74, 35);
      for (let q of ["\u2191", "\u2193"]) {
        let up = q === "\u2191", y0 = up ? 26 : 38, dy = up ? -16 : 16;
        (w.fillStyle = arrow === q ? "#ffb84a" : "#4a3a1c"), w.beginPath(), w.moveTo(146, y0), w.lineTo(170, y0), w.lineTo(158, y0 + dy), w.fill();
      }
      L.tex.needsUpdate = !0;
    }
    // The call panel: ▲ and ▼ in a steel plate, lit while the lift is on its way.
    let rtCallM = {};
    function rtCallMat(on) {
      return (rtCallM[on] ||= new Pt({ map: r(96, 208, (w, F, R) => {
        let q = w.createLinearGradient(0, 0, F, 0);
        q.addColorStop(0, "#aab2b6"), q.addColorStop(0.5, "#e2e7e9"), q.addColorStop(1, "#9aa3a8"), (w.fillStyle = q), w.fillRect(0, 0, F, R);
        for (let k of [0, 1]) {
          let cy = k ? 146 : 62;
          (w.fillStyle = on ? "#ffd98e" : "#2a3234"), w.beginPath(), w.arc(F / 2, cy, 31, 0, 7), w.fill(), (w.strokeStyle = on ? "#ff9d2e" : "#6b7579"), (w.lineWidth = 5), w.stroke();
          (w.fillStyle = on ? "#7a3d00" : "#dfe6e8"), w.beginPath(), w.moveTo(F / 2 - 15, cy + (k ? -8 : 9)), w.lineTo(F / 2 + 15, cy + (k ? -8 : 9)), w.lineTo(F / 2, cy + (k ? 14 : -13)), w.fill();
        }
      }) }));
    }
    function rtLeaves(L) {
      let w0 = L.dw / 2 - 0.004; // the seam between the leaves
      L.leaf.forEach((d, k) => { let s = k ? 1 : -1, w1 = w0 * (1 - 0.84 * L.open); (d.scale.x = w1), (d.position.x = L.x + s * (w0 + 0.004 - w1 / 2)); });
    }
    function rtCall(k) {
      let L = rtLifts[k];
      if (!L || rtLifts.some((x) => x.t != null)) return;
      (L.t = 0), (L.from = ge + (ge > 3 ? -3 : 3)), (L.btn.material = rtCallMat(!0));
    }
    function rtLiftTick(w) {
      for (let L of rtLifts) {
        if (L.t == null) continue;
        L.t += window.RT && RT.reduced ? 10 : w;
        let k = Math.min(1, L.t / 1.1), o1 = Math.min(1, Math.max(0, (L.t - 1.1) / 1.2));
        rtShow(L, k >= 1 ? ge : Math.round(L.from + (ge - L.from) * k) || ge, k >= 1 ? "" : L.from > ge ? "\u2193" : "\u2191");
        (L.open = o1 * o1 * (3 - 2 * o1)), rtLeaves(L);
        window.RT && RT.interior && (RT.interior.doors = +L.open.toFixed(2));
        if (L.t > 3) { (L.t = null), (rtKind = L.kind), yn("lift"); return; }
      }
    }
    // How far the cabin's doors are open while it rides: open → close → ride → open.
    function rtCabin(R) { return R < 0.2 ? 1 - R / 0.2 : R > 0.8 ? (R - 0.8) / 0.2 : 0; }
    function rtBankWidth() {
      let tr = rtTour();
      return tr && tr.liftsPerEntrance != null ? tr.liftsPerEntrance * 1.66 + (tr.freightLiftsPerEntrance || 0) * 2 : 0;
    }
    function rtHasStairs() { let tr = rtTour(); return !!(tr && tr.stairType); }
    function Et() {
      return Bn(B.charCodeAt(0) - 65, Ee, Ge);
    }
    function xn(w) {
      let F = B === "A",
        R = B === "B",
        U = F ? 3168586 : R ? 3621210 : 9653298,
        W = F ? 15259057 : R ? 11779274 : 15911829;
      N && l.remove(N), (N = new Gt()), l.add(N);
      // What the API put into this interior (for the e2e tests): the lifts, the stairs, the corridor window and length.
      window.RT && (RT.interior = { place: w, lifts: [], stairs: null, corridorWindow: !1, corridorLength: null });
      let Z = w === "garage",
        te = w === "lift",
        ye = w === "hall",
        st = w === "stairs",
        // a cabin as a real one (PROMPT_FORMA_CHATGPT v2): 2.1 × 1.1 m, the freight one 2.1 × 1.5 m
        be = Z ? 28 : te ? 2.1 : st ? 3 : ye ? rtHallLen() : 12,
        Ae = Z ? 22 : te ? (rtKind ? 1.5 : 1.1) : st ? 6.2 : ye ? 5 : 12,
        Ye = Z ? 3.55 : te ? 2.9 : st ? 5.9 : ye ? 3.05 : 3.42,
        qe = -Ae / 2 + 0.12;
      ee(Z ? 7830913 : F ? 14602944 : R ? 9014156 : 13084809, 0, -0.075, 0, be, 0.15, Ae),
        (I = ee(Z ? 5462106 : 16248546, 0, Ye + 0.1, 0, be, 0.21, Ae)),
        (I.castShadow = !1);
      rtLifts = [];
      Z && window.RT && RT.city && RT.city.garage && (rtPark = RT.city.garage({ level: tt, spaces: rtTour() ? rtTour().parkingSpaces : null, free: ((RT.data && RT.data.blocks[B]) || {}).parkingFree, visitor: () => (g ? u.position : null) })) && N.add(rtPark.group);
      // a wall along x; with an opening in the middle (the lifts, the ramp) — two sides and the part above
      let rtWall = (col, z, w, h, op, oh, st1) => {
        if (!op && !st1) return ee(col, 0, h / 2, z, w, h, 0.18);
        if (st1) return ee(col, (-w / 2 - op / 2) / 2, h / 2, z, w / 2 - op / 2, h, 0.18), ee(col, (op / 2 + 3.05) / 2, h / 2, z, 3.05 - op / 2, h, 0.18), ee(col, (5.77 + w / 2) / 2, h / 2, z, w / 2 - 5.77, h, 0.18), ee(col, 4.41, (h + oh) / 2, z, 2.72, h - oh, 0.18), op && ee(col, 0, (h + oh) / 2, z, op, h - oh, 0.18);
        for (let q of [-1, 1]) ee(col, (q * (w + op)) / 4, h / 2, z, (w - op) / 2, h, 0.18);
        ee(col, 0, (h + oh) / 2, z, op, h - oh, 0.18);
      };
      for (let K of [-1, 1])
        ee(Z ? 8160909 : te ? W : ye ? 16051683 : R ? 7831433 : F ? 15524300 : 16768957, (K * be) / 2, Ye / 2, 0, 0.18, Ye, Ae),
          !te && !Z && ee(De, K * (be / 2 - 0.105), 0.13, 0, 0.04, 0.26, Ae),
          rtWall(Z ? 8620167 : te ? 6711658 : 16051683, (K * Ae) / 2, be, Ye, te || st ? 0 : K < 0 ? Math.max(0, rtBankWidth() - 0.24) : Z && rtPark ? 6.2 : 0, 2.94, K < 0 && !Z && !te && !ye && !st && rtHasStairs());
      for (let K = -be / 2 + 1; K < be / 2; K += 2.1)
        for (let pe = -Ae / 2 + 1; pe < Ae / 2; pe += Z ? 5 : 3.9) ee(le, K, Ye - 0.04, pe, Z ? 1.8 : 0.82, 0.045, 0.117);
      if (!Z && !te) {
        for (let K = -be / 2 + 1; K < be / 2; K++) ee(13286309, K, 0.003, 0, 0.009, 0.004, Ae);
        for (let K = -Ae / 2 + 1; K < Ae / 2; K++) ee(13286309, 0, 0.003, K, be, 0.004, 0.009);
      }
      if (st) { rtWell(be, Ae, Ye); return; }
      if (te) {
        // the cabin (PROMPT_FORMA_CHATGPT v2): the doors of matte steel in the front wall, the floor's display over them, the panel
        // of buttons on the side wall by the door at 0.9–1.2 m, the mirror on the back wall, a handrail at 0.9 m round the
        // back and the sides, a light in the ceiling; the freight cabin has a floor of steel and a wider door
        let dw = rtKind ? 1.2 : 0.9, zf = -Ae / 2, zb = Ae / 2;
        for (let K of [-1, 1]) {
          let pe = ee(8555403, K * dw / 4, 1.05, zf + 0.07, dw / 2 - 0.01, 2.1, 0.04);
          (pe.material = rtSteel()), Ie.push(pe);
          ee(V, K * (dw / 2 + 0.03), 1.07, zf + 0.06, 0.05, 2.14, 0.06);
        }
        ee(V, 0, 2.15, zf + 0.06, dw + 0.1, 0.05, 0.06);
        // the display of the floor over the door
        ee(1842204, 0, 2.38, zf + 0.1, 0.42, 0.16, 0.02), ae(String(ge), 0, 2.38, zf + 0.115, 0.36, 0.13);
        // the panel of buttons by the door
        ee(13421772, be / 2 - 0.1, 1.05, zf + 0.3, 0.02, 0.5, 0.2);
        for (let K = 0; K < 6; K++) re(le, be / 2 - 0.115, 0.92 + 0.05 * K, zf + 0.3, 0.035, 0.035, 0.012);
        // the mirror on the back wall and the handrail at 0.9 m
        ee(rtGlass(), 0, 1.55, zb - 0.1, be - 0.3, 1.3, 0.02);
        ee(b, 0, 0.9, zb - 0.13, be - 0.3, 0.04, 0.04);
        for (let K of [-1, 1]) ee(b, K * (be / 2 - 0.13), 0.9, (zf + zb) / 2 + 0.1, 0.04, 0.04, Ae - 0.5);
        ee(le, 0, Ye - 0.02, 0, be * 0.6, 0.03, Ae * 0.5);
        if (rtKind) for (let K = -6; K <= 6; K++) ee(10332089, K * 0.16, 0.022, 0, 0.1, 0.012, Ae - 0.1);
        // the doors stand open: the leaves behind the walls beside the opening
        Ie.forEach((be0, Ae0) => (be0.position.x = (Ae0 ? 1 : -1) * (dw * 0.75)));
        window.RT && RT.interior && ((RT.interior.cabin = rtKind ? "freight" : "passenger"), (RT.interior.doors = 1), (RT.interior.cabinSize = [be, Ae]));
        return;
      }
      if (Z) {
        rtLiftBank(qe + 0.07) || Je(0, qe + 0.07);
        let tz = rtTour();
        tz && tz.parkingSpaces != null && !rtPark && ae(rtT("sign.spaces", { n: tz.parkingSpaces }), 0, 2.63, 10.8, 3.31, 0.67, Ut);
        for (let K of [-1, 1]) {
          ee(tt === -1 ? 15643972 : 5028014, K * 13.87, 1.24, 0, 0.05, 0.45, 22);
          for (let pe = -4; pe <= 4; pe++) ee(k, K * 8, 0.016, pe * 2.41, 6, 0.025, 0.087);
          for (let pe = -3; pe <= 3; pe++) {
            let me = pe * 2.41 + 1.17,
              we = K * 8.15;
            if (rtPark || (pe + 4 + (K > 0 ? 1 : 0)) % 3 === 0) continue;
            let Ve = [16184039, 2836058, 13090989, 7482919, 2501165, 6186600, 14342872][pe + 3];
            ue(Ve, we, 0.69, me, 4.58, 0.81, 1.88),
              ue(Y, we + K * 0.09, 1.18, me, 2.73, 0.69, 1.73),
              ue(Ve, we + K * 0.09, 1.55, me, 2.57, 0.11, 1.74);
            for (let Ze of [-1, 1]) {
              ee(le, we - K * 2.29, 0.82, me + Ze * 0.59, 0.06, 0.15, 0.52);
              for (let wt of [-1, 1])
                j(V, we + wt * 1.48, 0.38, me + Ze * 0.91, 0.77, 0.24, 0.77, 0, 0, Ut / 2),
                  j(11447719, we + wt * 1.48, 0.38, me + Ze * 1.038, 0.44, 0.03, 0.44, 0, 0, Ut / 2);
            }
            A(we, me, 7.47, 3.51, 0.04);
          }
          for (let pe = -1; pe <= 1; pe++) {
            ee(10198942, 4 * K, 1.75, pe * 7.2, 0.81, 3.5, 0.81),
              ee(tt === -1 ? 15510844 : 5028014, 4 * K, 1.07, pe * 7.2, 0.84, 1.79, 0.84);
            for (let me of [0.45, 0.8, 1.15]) ee(V, 4 * K, me, pe * 7.2, 0.86, 0.13, 0.86);
            ae("P " + tt, 4 * K, 2.21, pe * 7.2 + 0.425, 0.76, 0.25);
          }
          for (let pe = 0; pe < 3; pe++) j(pe ? 8799534 : 9582899, K * (2.8 + pe * 0.27), 3.18, 0, 0.135, 21.97, 0.135, 0, 0, Ut / 2);
          ee(15981724, K * 2.98, 0.025, 0, 0.111, 0.017, 21);
        }
        for (let K = -4; K <= 4; K++) ee(16772014, 0, 0.018, K * 2, 0.13, 0.012, 1);
        { let from = N.children.length; ae(rtT("sign.liftP", { n: tt }), 0, 3.16, -6, 2.6, 0.46), rtTag("sign parking", from); }
      } else if (ye) {
        let W1 = rtBankWidth() || 3, edge = W1 / 2, units1 = Jn(B.charCodeAt(0) - 65, Ee), run = (K) => () => { (Ge = K.u), o("unit", Ee, K.u); };
        rtLiftBank(qe + 0.12) || Je(0, qe + 0.12), ee(U, 0, 0.01, 0, be - 0.1, 0.016, 1.55), rtHallExtras(be);
        for (let K of [-1, 1]) {
          ee(W, 0, 0.022, K * 0.68, be - 0.1, 0.014, 0.05), ee(le, 0, Ye - 0.05, K * 1.91, be - 0.1, 0.06, 0.06);
          // a darker panel with a rail below, plaster above, a skirting board; on the lifts' side — beside the bank
          let parts = K < 0 ? [[-be / 2 + 0.1, -edge], [edge, be / 2 - 0.1]] : [[-be / 2 + 0.1, be / 2 - 0.1]];
          for (let [x0, x1] of parts) ee(R ? 10264452 : F ? 13218986 : 14071188, (x0 + x1) / 2, 0.5, K * 2.4, x1 - x0, 0.98, 0.024), ee(De, (x0 + x1) / 2, 1.01, K * 2.395, x1 - x0, 0.045, 0.045), ee(De, (x0 + x1) / 2, 0.06, K * 2.395, x1 - x0, 0.12, 0.05);
        }
        for (let K = -be / 2 + 2; K < be / 2 - 0.5; K += 4) rtPool(K, 0, 3.6, 3.6);
        // the doors: the front ones evenly, the ones on the lifts' side to the left and right of the bank
        let front = units1.filter((K) => an(K.i, Ee, K.u).front), back = units1.filter((K) => !an(K.i, Ee, K.u).front).sort((a, c) => an(a.i, Ee, a.u).x - an(c.i, Ee, c.u).x), lim = be / 2 - 2.2, st1 = Math.min(4.6, (lim * 2) / Math.max(1, front.length - 1));
        front.forEach((K, k) => rtFlatDoor((k - (front.length - 1) / 2) * st1, 1, Bn(B.charCodeAt(0) - 65, Ee, K.u).number, run(K)));
        // the stairs beside the lifts (PROMPT_FORMA_CHATGPT v2): their fire door to the right of the bank
        rtHasStairs() && rtStairDoor(edge + 0.9, -2.33, 0);
        let left = Math.ceil(back.length / 2), b0 = edge + (rtHasStairs() ? 2.4 : 1.2), st2 = (n) => (n > 1 ? Math.min(3.6, Math.max(1.4, (lim - b0) / (n - 1))) : 0);
        back.forEach((K, k) => { let l1 = k < left, n = l1 ? left : back.length - left, q = l1 ? left - 1 - k : k - left; rtFlatDoor((l1 ? -1 : 1) * (b0 + q * st2(n)), -1, Bn(B.charCodeAt(0) - 65, Ee, K.u).number, run(K)); });
        let from = N.children.length;
        ae(rtT("sign.floor", { n: Ee }), 0, 2.58, 2.39, 1.5, 0.42, Ut), rtTag("sign floor", from);
        for (let K of [-1, 1]) (from = N.children.length), _((be / 2 - 0.75) * K, 0, 1.75 * (K > 0 ? -1 : 1), 1.15), rtTag("plant " + K, from);
      } else {
        for (let K = -28; K <= 28; K++) Math.abs(K * 0.2) < rtBankWidth() / 2 + 0.1 || (rtHasStairs() && K * 0.2 > 2.95) ? ee(K % 2 ? U : De, K * 0.2, 3.19, qe, 0.17, 0.46, 0.12) : ee(K % 2 ? U : De, K * 0.2, 1.7, qe, 0.17, 3.4, 0.12);
        rtLiftBank(qe + 0.21) || (Je(-1.5, qe + 0.21), Je(1.5, qe + 0.21)), rtStairs(qe + 0.21);
        for (let K of [-1, 1])
          K < 0 && ee(le, K * 2.99, 1.6, qe + 0.21, 0.06, 3.2, 0.05),
            ee(U, 1.7 * K, 0.012, 0, 0.11, 0.019, 11.78),
            ee(le, 4.47 * K, 3.35, 0, 0.1, 0.09, 11.69);
        if (F) for (let K = -2; K < 3; K++) _(-5.53, 1.36, K, 1.08), ee(U, -5.82, 1.89, K, 0.24, 2.91, 1);
        if (R) {
          for (let K = 0; K < 8; K++) {
            let pe = (K * Ut) / 4;
            H(1.29 * Math.cos(pe), -0.6 + Math.sin(pe) * 1.29, 0.42 + (K % 2) * 0.12, 3.4); // over the line of sight to the signs of the lifts
          }
          for (let K = -1; K <= 1; K++) ee(b, -5.82, 2, K * 2, 0.11, 1.71, 1.35), et(Le, Ne, -5.74, 2, K * 2, 1.28, 1.62, 1, Ut / 2);
        }
        if (!F && !R) {
          for (let K = -2; K <= 2; K++) for (let pe = 0; pe < 4; pe++) ee(W, 5.79, 0.53 + pe * 0.64, K * 1.8, 0.25, 0.07, 1.81);
          for (let K = -2; K <= 2; K++) _(5.48, 1.86, K * 1.8, 0.64), H(5.32, K * 1.84, 0.6, 3.4);
        }
        for (let K of [-1, 1]) {
          let from = N.children.length;
          K < 0 || !rtHasStairs() ? _(K * 4.29, 0, -4.9, 1.6) : _(5.3, 0, -3.45, 1.2);
          rtTag("plant " + K, from), (from = N.children.length), _(K * 5.18, 0, 4.86, 1.3), rtTag("plant door " + K, from);
          for (let pe = 0; pe < 4; pe++) H(K * 2.41, -2 + pe * 1.19, 0.5, 3.4);
        }
        let from = N.children.length;
        ue(U, -4.82, 0.41, 0.29, 1.35, 0.76, 4.85), ue(U, -5.32, 0.92, 0.29, 0.37, 0.95, 4.85);
        for (let K = -1; K <= 1; K++) ue(Xe, -4.93, 0.915, 0.29 + K * 1.3, 0.53, 0.49, 0.57);
        rtTag("sofa", from), (from = N.children.length);
        j(De, -3.39, 0.27, 0, 0.29, 0.54, 0.29),
          j(12293217, -3.39, 0.57, 0, 1.23, 0.08, 1.23),
          _(-3.39, 0.63, 0, 0.4),
          rtTag("table", from),
          (from = N.children.length),
          rtTag("table", from),
          (from = N.children.length);
        // no reception desk: the house's data has none (PROMPT_FORMA_CHATGPT v2) — the residents' mailboxes on that wall instead
        ee(9014156, 4.6, 1.25, 0, 0.32, 1.5, 3.2);
        for (let K = 0; K < 5; K++) for (let q = -5; q <= 5; q++) ee(K % 2 ? 13286309 : 12233130, 4.43, 0.6 + K * 0.3, q * 0.29, 0.02, 0.27, 0.27), re(le, 4.42, 0.68 + K * 0.3, q * 0.29 + 0.09, 0.02, 0.02, 0.01);
        ae(rtT("sign.mail"), 4.42, 2.15, 0, 1.6, 0.3, -Ut / 2), rtTag("mailboxes", from), window.RT && RT.interior && (RT.interior.reception = !1, RT.interior.mailboxes = !0);
        for (let K = -3; K <= 3; K++) ee(5268846, K * 1.01, 1.39, 5.87, 0.97, 2.78, 0.089);
        // the way out: the same glass doors as outside, in frames, with handles and a mat
        for (let K of [-3.5, -2.35, -1.2, 0, 1.2, 2.35, 3.5]) Be(ee(V, K, 1.39, 5.8, K === 0 ? 0.05 : 0.08, 2.78, 0.08), () => xr());
        ee(V, 0, 2.74, 5.8, 7.08, 0.1, 0.1), ee(V, 0, 2.2, 5.8, 2.4, 0.09, 0.09), ee(V, 0, 0.05, 5.8, 7.08, 0.1, 0.08), ee(3752254, 0, 0.012, 5.15, 2.3, 0.02, 1);
        for (let K of [-1, 1]) Be(ee(b, K * 0.13, 1.1, 5.73, 0.035, 0.5, 0.04), () => xr());
        ae(rtT("sign.exit"), 0, 2.998, 5.82, 1.52, 0.34, Ut, () => xr());
      }
    }
    let $l = [
        rtT("room.plan"),
        rtT("room.living"),
        rtT("room.kitchen"),
        rtT("room.bedroomOne"),
        rtT("room.bath"),
        rtT("room.balcony"),
        rtT("room.second"),
      ],
      _i = [
        [0, 0, 0],
        [-1.65, 0.28, 0.42],
        [-1.48, 0.59, -2.92],
        [1.28, 0.69, -0.71],
        [2.91, 2.33, -2.23],
        [0, -4.63, 0],
        [-2.34, 1.38, 2.78],
      ],
      gs = c("pad"),
      _s = c("locations"),
      xi = c("roomNav"),
      xs = c("liftUI");
    function jn(w, F, R, U = !1) {
      let W = document.createElement("button");
      return (W.textContent = F), (W.type = "button"), W.classList.toggle("on", U), (W.onclick = R), w.append(W), W;
    }
    function ki() {
      if (((u.aspect = innerWidth / innerHeight), (u.fov = g === 0 ? 46 : rtFlat && Se === "flat" ? (innerWidth < 670 ? 75 : 70) : innerWidth < 670 ? 87 : 76), u.updateProjectionMatrix(), !g)) {
        let w = Math.max(1.16, 1.22 / u.aspect) * (rtFlat ? Math.max(0.7, rtFlat.size / 10.5) : Se === "flat" ? Math.max(0.86, Et().w / 9.8) : 1);
        // the generated apartment: from the side of its main facade, as the drawing shows it (the facade at the bottom)
        rtFlat && rtFlat.face && Se === "flat" ? u.position.set(rtFlat.face.nx * 10.07 * w, 13.8 * w, rtFlat.face.nz * 10.07 * w) : u.position.set(5.4 * w, 13.8 * w, 8.5 * w),
          (f.maxDistance = 37 * w), f.target.set(0, 0.85, 0), f.update();
      }
    }
    function Vi(w) {
      if (
        ((g = w),
        Me.clear(),
        (v = null),
        (f.enabled = w === 0),
        (I.visible = w !== 0),
        (gs.hidden = !w || Se === "lift"),
        (l.background = w ? null : n_(2373435)),
        ki(),
        w)
      ) {
        let [F, R, U] =
          Se === "flat"
            ? fe[w].slice(1)
            : Se === "shop"
              ? [0, 3.86, 0]
              : Se === "garage"
                ? [0, 6.3, 0]
                : Se === "lobby"
                  ? [0, 4.55, 0]
                  : Se === "hall"
                    ? [-1, 1.24, -0.38]
                    : Se === "lift"
                      ? [-0.62, rtKind ? 0.58 : 0.38, -0.42] // in the back corner by the mirror, looking at the doors and the panel
                      : Se === "stairs"
                        ? [0.55, 2.45, 0] // at the fire door, looking up the flight
                        : [0, 0.95, 0];
        u.position.set(F * N.scale.x, rtFlat ? 1.6 : 1.65, R * N.scale.z),
          (m = U),
          (h = rtFlat && Se === "flat" ? fe[w][4] : Se === "flat" ? (w === 3 ? -0.41 : w === 4 ? -0.13 : -0.22) : -0.14);
      }
      xi.replaceChildren(),
        Se === "flat" &&
          fe.forEach(([F], R) => {
            jn(xi, F, () => Vi(R), R === w);
          }),
        Se === "shop" &&
          (jn(xi, rtT("room.plan"), () => Vi(0), !w), jn(xi, rtT("room.shopIn"), () => Vi(1), !!w)),
        (xi.hidden = Se !== "flat" && Se !== "shop"),
        (c("flatNote").hidden = Se !== "flat"),
        // a penthouse's terrace: its area from the API, its place is not known (no terrace is built)
        (c("flatNote").textContent = rtT("flat.note") + ((T) => (T && T.ph && T.api && T.api.terraceArea > 0 ? " · " + rtT("flat.terrace", { a: dr(T.api.terraceArea) }) : ""))(Bn(B.charCodeAt(0) - 65, Ee, Ge))),
        requestAnimationFrame(() => { let a1 = xi.querySelector(".on"); a1 && (xi.scrollLeft = a1.offsetLeft - (xi.clientWidth - a1.offsetWidth) / 2); }), // the chosen room is whole in the list
        (c("moveHint").textContent = rtT(w === 0 || (Se !== "lift" && matchMedia("(pointer:coarse)").matches) ? "hint.look" : Se === "lift" ? "hint.lift" : "hint.walk")),
        Se === "hall" &&
          (c("moveHint").textContent = rtT(Ee < 3 ? "hint.shopDoor" : "hint.flatDoor")),
        // the hint: in the lower half, gone after 5 s
        (c("moveHint").hidden = !1),
        clearTimeout(rtHintT),
        (rtHintT = setTimeout(() => (c("moveHint").hidden = !0), 5e3)),
        (i.shadowMap.needsUpdate = !0);
    }
    function Sa() {
      _s.replaceChildren();
      for (let [w, F] of [
        ["lobby", rtT("lobby")],
        ["lift", rtT("loc.lift")],
        ...(rtHasStairs() ? [["stairs", rtT("loc.stairs")]] : []),
        ["hall", rtT("floorN", { f: Ee })],
        [Ee < 3 ? "shop" : "flat", rtT(Ee < 3 ? "loc.shop" : "loc.flat")],
        ["garage", "P " + tt],
      ])
        jn(_s, F, () => yn(w), w === Se).classList.contains("on") && requestAnimationFrame(() => { let a1 = _s.querySelector(".on"); a1 && (_s.scrollLeft = a1.offsetLeft - (_s.clientWidth - a1.offsetWidth) / 2); });
      // «Двор»: out of the entrance on foot when the living city is here, otherwise back to the view of the block.
      jn(_s, rtT("loc.yard"), () => {
        let b = B.charCodeAt(0) - 65;
        xr(), window.RT && RT.city && RT.city.startWalk(b);
      });
    }
    function yn(w, F = 1) {
      if (!We) {
        rtC && ((C = rtC), (rtC = null)), rtFlat && (rtFlat.dispose(), (rtFlat = null)), rtPark && (rtPark.dispose(), (rtPark = null));
        if (
          ((Se = w),
          (E = (an(B.charCodeAt(0) - 65, Ee, Ge).front ? Ut : 0) + (w === "shop" ? Ut : 0)),
          (Ie = []),
          (ve = []),
          (xs.hidden = w !== "lift"),
          (c("interior").hidden = !1),
          (p = !0),
          document.body.classList.add("inside"),
          (s.enabled = !1),
          w === "garage" && (ge = tt),
          w === "lobby" && (ge = 1),
          (w === "hall" || w === "flat" || w === "shop") && (ge = Ee),
          w === "flat" ? He() : w === "shop" ? mt() : xn(w),
          w === "lift")
        ) {
          (c("floorList").hidden = !1), c("floorList").replaceChildren(), (c("indicator").textContent = ge < 0 ? "P " + ge : ge);
          for (let R = Re; R >= -2; R--)
            R !== 0 &&
              jn(
                c("floorList"),
                R < 0 ? "P" + R : R < 3 ? rtT("lift.shop", { n: R }) : R === Re ? "PH" : String(R),
                () => {
                  We || ((We = { to: R, began: performance.now(), len: 3 + Math.abs(R - ge) * 0.1 }), (c("floorList").hidden = !0));
                },
                ge === R,
              );
        }
        // the two lamps that really shine: over the corridor's axis, not at a wall (they burnt a white spot on it)
        w === "hall" ? (z.position.set(-4.5, 2.5, 0.3), D.position.set(4.5, 2.5, 0.3)) : (z.position.set(w === "flat" ? (Et().L + Et().H) / 2 : 0, 2.45, -1.55), D.position.set(w === "flat" ? 2 - Et().w / 2 : 2, 2.35, 2.1)),
          rtFlat && rtLamps(),
          Sa(),
          N.updateMatrixWorld(!0),
          rtCut(),
          (ke = []);
        for (let R of N.children) {
          if (rtFlat || R === I || R.userData.rtSkip || R.geometry === Le || R.geometry === xe) continue;
          let U = new Sn().setFromObject(R);
          U.max.y > 0.27 && U.min.y < 1.69 && ke.push(U.expandByScalar(0.14));
        }
        (c("roomName").textContent =
          rtT("block", { c: B }) +
          "   \xB7   " +
          {
            shop: Et().label + (Et().api ? " \xB7 " + dr(Et().area) + " \xB7 " + (Et().price == null ? Et().state : rn(Et().price, Et().cur)) : ""),
            flat: Et().label + (Et().api ? " \xB7 " + dr(Et().area) + " \xB7 " + (Et().price == null ? Et().state : rn(Et().price, Et().cur)) : ""),
            hall: rtT("floorN", { f: Ee }) + (Ee < 3 ? " \xB7 " + rtT("zone.shop") : ""),
            lift: rtT("loc.lift"),
            stairs: rtT("loc.stairs") + " \xB7 " + rtT("floorN", { f: Ee }),
            lobby: rtT("lobby"),
            garage: rtT("garage", { n: tt }),
          }[w]),
          Vi(F);
      }
    }
    function xr() {
      rtUncut();
      (We = null),
        (p = !1),
        (f.enabled = !1),
        (s.enabled = !0),
        Me.clear(),
        (v = null),
        (c("interior").hidden = !0),
        document.body.classList.remove("inside"),
        (i.shadowMap.needsUpdate = !0),
        o("leave", Ee, Ge);
    }
    function jl(w, F, R, U, W, Z = 1) {
      (Te = F.x),
        (B = F.letter),
        (Ee = R),
        (Re = F.n),
        (Ge = U),
        (x = Et().modelRooms),
        w === "garage" && (tt = -1),
        w === "lift" && (ge = 1),
        (y = W),
        (E = (an(B.charCodeAt(0) - 65, Ee, U).front ? Ut : 0) + (w === "shop" ? Ut : 0)),
        (rtC = null), // the place of the apartment left before is not the place of this one
        (C = Th(F.x + an(B.charCodeAt(0) - 65, Ee, U).x, 0.36 + (R - 1) * 3.24, F.z + (an(B.charCodeAt(0) - 65, Ee, U).front ? 5 : -5))),
        yn(w, Z);
    }
    // The own tower stays in the view from the windows: only what stands in the place of the apartment is taken out of it (its part
    // of the façade, the columns and the walls that go through) and comes back when the visitor leaves.
    let rtCutL = [];
    function rtUncut() {
      for (let [m1, k, a] of rtCutL) m1.instanceMatrix.array.set(a, k * 16), (m1.instanceMatrix.needsUpdate = !0);
      rtCutL = [];
      for (let m1 of rtHidden) m1.visible = !0;
      rtHidden = [];
    }
    let rtHidden = [];
    // Before a window of the apartment, up to 30 m out (other parts of the own tower only: the neighbours stay).
    function rtInSight(x, z, hx, hz) {
      if (!rtFlat || Se !== "flat") return !1;
      for (let [wx, wz, nx, nz, w] of rtFlat.looks) {
        let t = (x - wx) * nx + (z - wz) * nz, r = Math.abs(nx) * hx + Math.abs(nz) * hz, s = Math.abs((z - wz) * nx - (x - wx) * nz), q = Math.abs(nx) * hz + Math.abs(nz) * hx;
        if (t + r > 0 && t - r < 30 && s - q < w + 0.6 + Math.max(0, t) * 0.5) return !0;
      }
      return !1;
    }
    function rtCut() {
      rtUncut();
      if (!y || (Se !== "flat" && Se !== "shop")) return;
      let x0, x1, z0, z1, e1 = rtFlat && Se === "flat" ? 1.5 : 0.45, // the own facade does not stand before the windows
         y0 = C.y + 0.3, y1 = C.y + 2.6;
      if (rtFlat && Se === "flat") { let X = rtFlat.plan.map((q) => q[0]), Z = rtFlat.plan.map((q) => q[1]); (x0 = Math.min(...X)), (x1 = Math.max(...X)), (z0 = Math.min(...Z)), (z1 = Math.max(...Z)); }
      else { let T = Et(), hw = (Se === "shop" ? 4.75 * N.scale.x : T.w / 2), hd = Se === "shop" ? 4.7 : T.d / 2; (x0 = C.x - hw), (x1 = C.x + hw), (z0 = C.z - hd), (z1 = C.z + hd); }
      for (let m1 of y.children) {
        if (!m1.isInstancedMesh) {
          // the body inside the tower: it would stand before a window that looks along the facade
          rtFlat && Se === "flat" && m1.visible && m1.isMesh && ((m1.visible = !1), rtHidden.push(m1));
          continue;
        }
        let a = m1.instanceMatrix.array;
        for (let k = 0; k < m1.count; k++) {
          let o1 = k * 16, hx = (Math.abs(a[o1]) + Math.abs(a[o1 + 4]) + Math.abs(a[o1 + 8])) / 2, hy = (Math.abs(a[o1 + 1]) + Math.abs(a[o1 + 5]) + Math.abs(a[o1 + 9])) / 2, hz = (Math.abs(a[o1 + 2]) + Math.abs(a[o1 + 6]) + Math.abs(a[o1 + 10])) / 2;
          if (hx + hy + hz < 1e-4 || a[o1 + 13] - hy > y1 || a[o1 + 13] + hy < y0) continue;
          let off1 = a[o1 + 12] - hx > x1 + e1 || a[o1 + 12] + hx < x0 - e1 || a[o1 + 14] - hz > z1 + e1 || a[o1 + 14] + hz < z0 - e1;
          if (off1 && !rtInSight(a[o1 + 12], a[o1 + 14], hx, hz)) continue;
          rtCutL.push([m1, k, a.slice(o1, o1 + 16)]), a.fill(0, o1, o1 + 16), (m1.instanceMatrix.needsUpdate = !0);
        }
      }
    }
    // The outline of the own tower on the height of the apartment, with its slabs and balconies: [x0, z0, x1, z1].
    function rtTowerBox() {
      if (!y) return null;
      let r = [1e9, 1e9, -1e9, -1e9], see = (a, o1) => {
        let hx = (Math.abs(a[o1]) + Math.abs(a[o1 + 4]) + Math.abs(a[o1 + 8])) / 2, hy = (Math.abs(a[o1 + 1]) + Math.abs(a[o1 + 5]) + Math.abs(a[o1 + 9])) / 2, hz = (Math.abs(a[o1 + 2]) + Math.abs(a[o1 + 6]) + Math.abs(a[o1 + 10])) / 2;
        if (hx + hy + hz < 1e-4 || a[o1 + 13] - hy > C.y + 2.6 || a[o1 + 13] + hy < C.y - 0.5) return;
        (r[0] = Math.min(r[0], a[o1 + 12] - hx)), (r[1] = Math.min(r[1], a[o1 + 14] - hz)), (r[2] = Math.max(r[2], a[o1 + 12] + hx)), (r[3] = Math.max(r[3], a[o1 + 14] + hz));
      };
      for (let m1 of y.children) if (m1.isInstancedMesh) for (let k = 0; k < m1.count; k++) see(m1.instanceMatrix.array, k * 16);
      for (let [, , a] of rtCutL) see(a, 0);
      return r.map((v) => +v.toFixed(2));
    }
    // For the tests: where the visitor of an apartment really is.
    function rtPlace() {
      if (Se !== "flat" || !p) return null;
      let q = u.position.clone().applyAxisAngle(Th(0, 1, 0), E).add(C);
      return { generated: !!rtFlat, plan3d: !g, fov: u.fov, shade: rtShadeOf === N, casters: l.children.filter((m1) => m1 !== N && m1.castShadow && !m1.isLight).length, inside: rtFlat ? rtFlat.inside(u.position.x, u.position.z) : null, eye: +u.position.y.toFixed(2), camera: [q.x, q.y, q.z].map((v) => +v.toFixed(2)), outer: [d.position.x, d.position.y, d.position.z].map((v) => +v.toFixed(2)),
        floorY: +C.y.toFixed(2), tower: !!(y && y.visible), cut: rtCutL.length, box: rtTowerBox(), kept: y ? y.children.reduce((a, m1) => a + (m1.count || 0), 0) - rtCutL.length : 0, over: rtFlat ? +rtFlat.over.toFixed(2) : null, plan: rtFlat ? rtFlat.plan : null };
    }
    // Daylight of the generated apartment: the real sun in its axes; the room is bright when the sun meets the windows.
    let rtShadeOf = null, // whose shadows are in the map of the rooms
      rtLampK = [1, 1], // a small room needs a weaker lamp
      rtShadeNew = !1,
      rtSunWas = null,
      rtSunAng = null;
    function rtShade(r, far) {
      Object.assign(O.shadow.camera, { left: -r, right: r, bottom: -r, top: r, far }), O.shadow.camera.updateProjectionMatrix();
    }
    function rtSunIn(F) {
      rtSunWas || ((rtSunWas = O.position.clone()), rtShade(rtFlat.size * 0.75 + 1.5, 60));
      let s = rtFlat.sun(rtSunV),
        day = 1 - F,
        k = Math.min(1, s.meets * 1.6);
      O.position.set(s.x * 22, Math.max(0.05, s.y) * 22, s.z * 22);
      (O.intensity = (g ? 2.1 : 2.4) * day * Math.min(1, s.y * 6)), (S.intensity = g ? 0.5 + day * (1.05 + 0.75 * k) : 1.7), S.groundColor.setHex(0xcfc6ba), S.color.setHex(0xffffff);
      let lamp = $ && g ? 0.08 + 0.92 * Math.max(F, 0.5 * ma.dusk.value) : 0; // warm lamps from the evening on
      (z.intensity = 6.5 * lamp * rtLampK[0]), (D.intensity = 5 * lamp * rtLampK[1]);
      (!rtSunAng || rtSunAng.distanceTo(O.position) > 0.4) && ((rtSunAng = O.position.clone()), (i.shadowMap.needsUpdate = !0));
      window.RT && RT.interior && (RT.interior.sun = { meets: +s.meets.toFixed(3), light: +S.intensity.toFixed(3) });
    }
    // The lamps of the generated apartment: one in the room where the visitor is, one in the middle of the living room.
    function rtLamps() {
      let a = rtFlat.rooms[0],
        b = rtFlat.lampAt(u.position.x, u.position.z),
        c1 = rtFlat.lampAt(a.x, a.z);
      z.position.set(b.x, 1.95, b.z), D.position.set(c1.x, 1.95, c1.z), (D.visible = Math.hypot(b.x - c1.x, b.z - c1.z) > 0.1), (rtLampK = [b.k, c1.k]);
    }
    function Ql(w, F) {
      if (rtFlat && Se === "flat") {
        let [X3, Z3] = rtFlat.move(u.position.x + w, u.position.z + F);
        if (!rtFlat.inside(X3, Z3)) return; // never out of the apartment, whatever the frame's length
        (u.position.x = X3), (u.position.z = Z3), rtLamps();
        return;
      }
      let R =
          Se === "flat"
            ? se
            : Se === "shop"
              ? [4.37 * N.scale.x, 4.37, -4.34]
              : Se === "garage"
                ? [13.64, 10.65, -10.65]
                : Se === "hall"
                  ? [rtHallLen() / 2 - 0.32, 2.18, -2.18]
                  : [5.62, 5.62, -5.62],
        U = u.position;
      function W(Z, te) {
        if (Math.abs(Z) > R[0] || te > R[1] || te < R[2] || (rtPark && rtPark.blocked(Z, te))) return !1;
        if (Se === "flat") {
          let ye = Et();
          if (Math.abs(te + ye.d / 2) < 0.16 && Math.abs(Z - (ye.L + ye.H) / 2) > 0.51) return !1;
        }
        return !ke.some((ye) => Z >= ye.min.x && Z <= ye.max.x && te >= ye.min.z && te <= ye.max.z);
      }
      W(U.x + w, U.z) && (U.x += w), W(U.x, U.z + F) && (U.z += F);
    }
    function ba(w, F) {
      _e.setFromCamera(new Pe((w / innerWidth) * 2 - 1, 1 - (F / innerHeight) * 2), u);
      let R = _e.intersectObjects(N.children, !1).find((U) => U.object.visible && U.object.material !== ce);
      R?.object.userData.run && R.object.userData.run();
    }
    function ec(w) {
      if (p) {
        if (w.code === "Escape") {
          w.preventDefault(), xr();
          return;
        }
        if (w.code === "KeyE" && g) {
          ba(innerWidth / 2, innerHeight / 2);
          return;
        }
        g &&
          ["KeyW", "KeyS", "KeyD", "KeyA", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(w.code) &&
          (w.preventDefault(), Me.add(w.code));
      }
    }
    window.addEventListener("keydown", ec),
      window.addEventListener("keyup", (w) => Me.delete(w.code)),
      window.addEventListener("blur", () => {
        Me.clear(), (v = null);
      });
    for (let w of gs.querySelectorAll("button"))
      (w.onpointerdown = (F) => {
        F.preventDefault(), w.setPointerCapture(F.pointerId), Me.add(w.dataset.key);
      }),
        (w.onlostpointercapture = w.onpointerup = w.onpointercancel = () => Me.delete(w.dataset.key));
    let M = i.domElement;
    M.addEventListener("pointerdown", (w) => {
      !p || !g || ((v = [w.clientX, w.clientY, m, h]), M.setPointerCapture(w.pointerId));
    }),
      M.addEventListener("pointermove", (w) => {
        !p || !g || !v || ((m = v[2] - (w.clientX - v[0]) * 0.005), (h = Ui.clamp(v[3] - (w.clientY - v[1]) * 0.004, -1.26, 1.24)));
      }),
      M.addEventListener("pointerup", (w) => {
        p && g && v && Math.hypot(w.clientX - v[0], w.clientY - v[1]) < 6 && ba(w.clientX, w.clientY), (v = null);
      }),
      M.addEventListener("pointercancel", () => (v = null));
    function G(w, F) {
      rtLifts.length && (window.RT && RT.interior && (RT.interior.liftDoors = rtLiftInfo()), rtLiftTick(Ni ? 0 : w)), rtPark && (rtPark.tick(Ni ? 0 : w), window.RT && RT.interior && (RT.interior.garage = rtPark.state()));
      if (We) {
        let R = Math.min(1, (performance.now() - We.began) / (1e3 * We.len)),
          U = Math.min(1, Math.max(0, (R - 0.2) / 0.6)),
          W = [-2, -1, ...Array.from({ length: Re }, (be, Ae) => Ae + 1)],
          Z = W.indexOf(ge),
          te = W.indexOf(We.to),
          ye = W[Math.round(Z + (te - Z) * U)];
        if (
          ((c("indicator").textContent = (te >= Z ? "\u2191 " : "\u2193 ") + (ye === Re ? "PH \xB7 " + ye : ye < 0 ? "P " + ye : ye)),
          Ie.forEach((be, Ae) => (be.position.x = (Ae ? 1 : -1) * ((rtKind ? 1.2 : 0.9) / 4 + rtCabin(R) * (rtKind ? 1.2 : 0.9) / 2))),
          window.RT && RT.interior && ((RT.interior.doors = +rtCabin(R).toFixed(2)), (RT.interior.shown = ye)),
          R >= 1)
        ) {
          let be = We.to;
          (We = null),
            be > 0
              ? ((Ee = be),
                (Ge = zl(B.charCodeAt(0) - 65, Ee, Ge)),
                o("floor", Ee, Ge),
                (C.y = 0.36 + (Ee - 1) * 3.24),
                (C.x = Te + an(B.charCodeAt(0) - 65, Ee, Ge).x),
                yn(be === 1 ? "lobby" : "hall"))
              : ((tt = be), yn("garage"));
        }
      }
      if (g) {
        let R = (...te) => (te.some((ye) => Me.has(ye)) ? 1 : 0),
          U = R("KeyW", "ArrowUp") - R("KeyS", "ArrowDown"),
          W = R("KeyD", "ArrowRight") - R("KeyA", "ArrowLeft"),
          Z = (w * (Se === "garage" ? 3.9 : 2.1)) / Math.max(1, Math.hypot(W, U));
        Se !== "lift" && Ql((W * Math.cos(m) - U * Math.sin(m)) * Z, (-W * Math.sin(m) - U * Math.cos(m)) * Z),
          u.rotation.set(h, m, 0, "YXZ");
      } else f.update();
      (z.intensity = $ && g ? 5 + F * 8 : 0),
        (D.intensity = $ && g ? 4 + F * 5 : 0),
        le.color.setHex($ ? 16769446 : 7828587),
        (S.intensity = Se === "garage" ? 1.79 : Se === "flat" ? 1.93 - 0.44 * F : 2.45),
        g && !$ && (S.intensity *= 0.58),
        (O.intensity = g ? (Se === "flat" ? 1.43 - F : 1.04) : 2.22),
        rtFlat && Se === "flat" ? rtSunIn(F) : rtSunWas && (O.position.copy(rtSunWas), S.groundColor.setHex(14993069), S.color.setHex(16774886), (D.visible = !0), rtShade(8, 33), (rtSunWas = null), (rtSunAng = null), (i.shadowMap.needsUpdate = !0)),
        (Se === "flat" || Se === "shop") &&
          g &&
          (d.position
            .copy(u.position)
            .applyAxisAngle(Th(0, 1, 0), E)
            .add(C),
          d.quaternion.setFromAxisAngle(Th(0, 1, 0), E).multiply(u.quaternion),
          (d.fov = u.fov),
          (d.near = 0.1),
          (d.far = 1700),
          (d.aspect = u.aspect),
          d.updateProjectionMatrix(),
          e.children.find((R) => R.geometry?.type === "SphereGeometry" && R.geometry.parameters.radius === 1120)?.position.copy(d.position),
          (rtShadeNew = i.shadowMap.needsUpdate || !O.shadow.map),
          i.render(e, d),
          (i.autoClear = !1),
          i.clearDepth(),
          (i.shadowMap.needsUpdate = rtShadeNew)), // the street has just taken the flag: the rooms draw their own shadows too
        (i.shadowMap.needsUpdate && (rtShadeOf = N)),
        i.render(l, u),
        (i.autoClear = !0);
    }
    return {
      enter: jl,
      call: rtCall,
      park: () => rtPark,
      clashes: () => (rtFlat && Se === "flat" ? rtFlat.clashes() : rtClashes()),
      things: rtThings,
      place: rtPlace,
      // the plans have come while the visitor is in the typical apartment: the same room of the real one
      plans: () => { p && Se === "flat" && !rtFlat && yn("flat", Math.min(g, 1)); },
      furniture: () => (rtFlat ? { items: rtFlat.items.map((q) => ({ o: q.o, room: q.room, key: q.key, y0: +q.y0.toFixed(2), y1: +q.y1.toFixed(2) })), windows: rtFlat.windows } : null),
      rooms: () => (rtFlat ? rtFlat.rooms.map((q) => ({ i: q.i, key: q.key, free: +(q.free || 0).toFixed(2), seen: +(q.seen || 0).toFixed(2), name: q.name, x: +q.x.toFixed(2), z: +q.z.toFixed(2), yaw: +q.yaw.toFixed(2), clear: +(q.clear || 0).toFixed(2), area: q.area })) : null),
      onScreen: rtOnScreen,
      // the visitor of a test: stand there and look that way
      stand: (x3, z3, yaw, pitch) => { (u.position.x = x3), (u.position.z = z3), (m = yaw), (h = pitch == null ? h : pitch); },
      at: () => ({ x: u.position.x, z: u.position.z }),
      // the lobby of a block as a group, without going there: the living city puts it behind the real doors
      lobby: (i) => {
        if (p) return null;
        let keep = [B, N, I, Se, ge, ve, rtLifts, window.RT && RT.interior];
        (B = Ft[i].letter), (N = null), (ge = 1), (ve = []), (Se = "lobby"), xn("lobby");
        let q = N;
        l.remove(q), ([B, N, I, Se, ge, ve, rtLifts] = keep), window.RT && (RT.interior = keep[7]);
        return q;
      },
      resize: ki,
      tick: G,
      get open() {
        return p;
      },
    };
  }
  function Gd(i, e, t, n, s, r) {
    let a = Math.PI,
      o = new Gt();
    i.add(o);
    for (let g of Ft.filter((q) => q.b)) {
      let d = g.b.door,
        T = r(512, 64, (P, C) => {
          (P.textAlign = "center"), (P.fillStyle = "#ffdfa9"), (P.font = "bold 54px Georgia"), P.fillText("RICH TOWER   \xB7   " + g.letter, C / 2, 53, C - 24);
        }),
        y = new _t(new nn(4.37, 0.55), new Pt({ map: T, transparent: !0, depthWrite: !1 }));
      y.position.set(d.x + d.nx * 4.76, 3.74, d.z + d.nz * 4.76), (y.rotation.y = d.angle), o.add(y);
    }
    for (let g of Ft.filter((q) => !q.b))
      for (let x of [1, -1])
        for (let m = 0; m < 2; m++)
          for (let h = -1; h <= 1; h++) {
            let v =
                m === 0 && h === 0
                  ? "RICH TOWER   \xB7   " + g.letter
                  : "",
              T = r(512, 64, (P, C, I) => {
                (P.textAlign = "center"), (P.fillStyle = "#ffdfa9"), (P.font = "bold 54px Georgia"), P.fillText(v, C / 2, 53, C - 24);
              }),
              y = new _t(new nn(4.37, 0.55), new Pt({ map: T, transparent: !0, depthWrite: !1 }));
            // over the entrance the name stands on the edge of the canopy (under it the canopy cut it off)
            m === 0 && h === 0 && x === 1 ? y.position.set(g.x, 3.74, g.z + 13.6) : y.position.set(g.x + 9 * h, It + 2.77 + ot * m, g.z + x * 11.014), (y.rotation.y = x === 1 ? 0 : a), o.add(y);
          }
    let c = new at(),
      l = new L(),
      u = new hn(),
      d = new L(),
      f = new yt();
    for (let g of t) {
      let x = [];
      for (let m of g.obj.children) {
        m.castShadow = !1;
        for (let h = 0; h < m.count; h++)
          m.getMatrixAt(h, c),
            c.decompose(l, u, d),
            !(l.y > 1.25 || Math.abs(l.x) < 0.06) &&
              x.push({ mesh: m, i: h, at: l.clone(), scale: d.clone(), side: Math.sign(l.x), arm: Math.abs(l.x) > 0.18 });
      }
      g.limbs = x;
    }
    for (let g of e) {
      for (let m of g.obj.children) m.castShadow = !1;
      for (let m of [-1, 1]) {
        let h = new $i(n);
        h.position.set(2.35, 0.81, 0.65 * m), h.scale.set(1.64, 1.64, 1), g.obj.add(h);
      }
      let x = new _t(s, new Pt({ map: n.map, color: 16768936, opacity: 0.48, transparent: !0, depthWrite: !1, blending: di }));
      x.position.set(4.85, 0.04, 0), x.scale.set(9, 1, 3.6), g.obj.add(x), (g.beam = x);
    }
    function p(g, x, m) {
      for (let { obj: h, z: v, dir: T, limbs: y, x: P } of t) {
        let C = 0.88 + 0.23 * Math.cos(P * 6),
          I = (v + g * C) % 48,
          N = I < 24;
        (h.position.z = 12 + (N ? I : 48 - I)), (h.rotation.y = N ? 0 : a);
        let E = g * C * 6 + v;
        h.position.y = 0.098 + 0.033 * Math.abs(Math.sin(E));
        for (let { mesh: S, i: O, at: z, scale: D, side: $, arm: oe } of y) {
          let ne = Math.sin(E) * $ * (oe ? -0.37 : 0.44),
            he = oe ? 1.42 : 0.88;
          f.position.copy(z),
            (f.position.y = he + (z.y - he) * Math.cos(ne)),
            (f.position.z = z.z + (z.y - he) * Math.sin(ne)),
            f.rotation.set(ne, 0, oe ? $ * 0.093 : 0),
            f.scale.copy(D),
            f.updateMatrix(),
            S.setMatrixAt(O, f.matrix),
            (S.instanceMatrix.needsUpdate = !0);
        }
      }
      for (let { beam: h } of e) h.material.opacity = 0.05 + 0.34 * m + 0.73 * x;
    }
    return { pedestrian: p, shopSigns: o };
  }
  var RT_M = !!(window.RT && RT.mobile),
    RT_R = !!(window.RT && RT.reduced),
    RT_E = !!(window.RT && RT.embedded),
    RT_Q = (window.RT && RT.quality) || "auto",
    rtRaf = 0;
  var Ke = (i) => document.getElementById(i),
    Ct = new Ki(),
    St = new Dt(32, 1, 0.27, 1700),
    Tt = new Nl({ antialias: !0, canvas: Ke("view"), powerPreference: "high-performance" });
  Tt.shadowMap.enabled = RT_Q !== "eco";
  Tt.shadowMap.type = Bo;
  Tt.shadowMap.autoUpdate = !1;
  var ht = new fr(St, Tt.domElement);
  ht.enableDamping = !0;
  ht.dampingFactor = 0.092;
  ht.minDistance = 9;
  ht.maxDistance = 410;
  ht.maxPolarAngle = Math.PI * 0.498;
  ht.enablePan = !1;
  // In the catalog the wheel scrolls the page; the scene has its own + and − there.
  ht.enableZoom = !RT_E;
  var { scene: Qd, mats: Ah, cars: ef, people: i_, trees: s_, fountains: r_, signs: a_, lamps: tf, categories: Rh } = Nd();
  Ct.add(Qd);
  var Nt = (...i) => new L(...i),
    gr = (i) => new $e(i),
    _r = Math.PI,
    Ch = new ea().load(
      window.RT_SKY_URL || "/img/rich/sky-4096.webp",
      () => {
        window.RT && RT.ready ? RT.ready() : (Ke("wait").hidden = !0);
      },
      void 0,
      () => {
        window.RT && RT.ready ? RT.ready() : (Ke("wait").hidden = !0);
      },
    );
  Ch.wrapS = zs;
  // no small copies: where the panorama closes (straight from the entrance of block B to the fountain) the card took the smallest one
  // and drew a thin white line from the top of the screen down.
  Ch.generateMipmaps = !1;
  Ch.minFilter = 1006;
  Ch.colorSpace = jt;
  var ma = { skyPic: { value: Ch }, darkness: { value: 0 }, dusk: { value: 1 }, clockTime: { value: 0 }, drift: { value: 0 }, sunDir: { value: new L(-0.427, 0.107, -1).normalize() } },
    nf = `
uniform sampler2D skyPic;
uniform float darkness,dusk,clockTime,drift;
uniform vec3 sunDir;
float hsh(vec2 p){return fract(sin(dot(p,vec2(41.31,62.79)))*43758.5);}
vec3 skyColor(vec3 D){
 float ht=min(1.,max(D.y,0.));
 vec2 tc=vec2(.634+atan(D.x,-D.z)*.159155+drift,asin(ht)*.90);
 vec3 rgb=texture2D(skyPic,tc).rgb;
 vec3 blue=mix(vec3(.91,.85,.74),vec3(.12,.42,.73),smoothstep(0.,.42,ht));
 vec3 sunny=mix(blue,rgb, .55);
 vec3 tint=mix(vec3(1.44,.53,.22),vec3(.29,.29,.59),smoothstep(.0,.29,ht));
 vec3 evening=pow(rgb,vec3(1.38))*tint*1.74+vec3(.36,.081,.026)*exp(-ht*9.);
 float sun=distance(D,sunDir);
 evening+=vec3(1.,.59,.24)*(.38*exp(-sun*4.)+.9*exp(-sun*17.)+1.7*(1.-smoothstep(.014,.017,sun)));
 vec3 night=mix(vec3(.073,.098,.182),vec3(.001,.006,.031),smoothstep(0.,.36,ht))*rgb*1.42;
 vec2 starUV=vec2(atan(D.x,-D.z),asin(ht))*260.;
 night+=vec3(step(.995,hsh(floor(starUV)))*(1.-smoothstep(.02,.24,length(fract(starUV)-.5)))*smoothstep(.025,.26,ht));
 float moon=distance(D,normalize(vec3(.37,.151,-1.)));
 night+=vec3(.78,.88,1.)*(1.-smoothstep(.017,.019,moon)+.23*exp(-moon*24.));
 return mix(mix(sunny,evening,dusk),night,darkness);
}`,
    Ph = new _t(
      new Qi(1120, 48, 32),
      new pn({
        uniforms: ma,
        side: Zt,
        depthWrite: !1,
        vertexShader: "varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader:
          nf +
          `varying vec3 dir;void main(){gl_FragColor=vec4(skyColor(normalize(dir)),1.);
 #include <colorspace_fragment>
 }`,
      }),
    );
  Ph.renderOrder = -5;
  Ct.add(Ph);
  var Hl = new ns(16775935, 16770261, 1.39),
    $n = new is(16765603, 2.3);
  $n.position.set(-76, 80, 56);
  $n.castShadow = !0;
  $n.shadow.mapSize.set(RT_M ? 1024 : 2048, RT_M ? 1024 : 2048);
  $n.shadow.bias = -24e-5;
  $n.shadow.normalBias = 0.067;
  Object.assign($n.shadow.camera, { left: -96, right: 96, bottom: -80, top: 100, near: 2, far: 255 });
  $n.shadow.camera.updateProjectionMatrix();
  Ct.add($n, Hl);
  Tt.shadowMap.needsUpdate = !0;
  Ct.fog = new Vr(16767933, 0.0029);
  function Zl(i, e, t = "") {
    // a material the scene does not use (the database's yard has no fountain — no «water»)
    if (!Ah[i]) return;
    (Ah[i].onBeforeCompile = (n) => {
      Object.assign(n.uniforms, ma),
        (n.vertexShader =
          `varying vec3 wp;varying vec2 tex;
` +
          n.vertexShader.replace(
            "#include <begin_vertex>",
            `#include <begin_vertex>
 wp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;tex=uv;`,
          )),
        (n.fragmentShader =
          nf +
          `
varying vec3 wp;varying vec2 tex;
` +
          t +
          n.fragmentShader.replace(
            "#include <opaque_fragment>",
            e +
              `
#include <opaque_fragment>`,
          ));
    }),
      (Ah[i].customProgramCacheKey = () => i);
  }
  Zl(
    "glass",
    `
 vec3 viewRay=normalize(wp-cameraPosition);
 vec3 N=normalize(inverseTransformDirection(normal,viewMatrix));
 vec3 rd=reflect(viewRay,N);
 float f=hsh(floor(wp.xz*.35)+floor(wp.y/3.24));
 vec3 col=diffuseColor.rgb;
 float lit=step(.72,col.r);
 float roomLight=lit*(.09+.69*dusk+darkness*.79);
 vec2 st=tex;
 vec3 reflection=skyColor(vec3(rd.x,max(.015,rd.y+.09),rd.z));
 float street=smoothstep(-.23,.098,rd.y+sin(atan(rd.x,rd.z)*63.)*.032);
 reflection=mix(vec3(.041,.071,.085)*(1.-.91*darkness),reflection,street);
 float curtain=1.-.56*step(st.x,.12+.19*fract(col.g*37.))-.28*step(.84,st.x);
 float edge=smoothstep(.0,.12,st.y)*(1.-smoothstep(.91,1.,st.y));
 vec3 inside=col*(.04+.19*edge)*(.5+.5*curtain)*(1.-darkness*.95);
 inside+=roomLight*col*(.18+edge*.79)*curtain*(.63+.45*st.y+.044*sin(st.x*55.));
 outgoingLight=inside+reflection*vec3(.46,.62,.75)*(.29+.39*pow(1.-abs(dot(viewRay,N)),2.)+.17*col.b)*(1.-.49*roomLight);
`,
  );
  Zl(
    "city",
    `
 vec2 st=vec2(wp.x+wp.z,wp.y)/vec2(2.65,3.22);
 vec2 pos=abs(fract(st)-.5);
 float win=step(pos.x,.28)*step(pos.y,.27);
 outgoingLight*=1.-.63*win;
 outgoingLight*=.90+.10*step(.06,fract(st.y));
 outgoingLight+=win*vec3(.014,.033,.056)*(1.-darkness);
 outgoingLight+=win*step(.73,hsh(floor(st)))*vec3(1.,.61,.25)*(.39*darkness+.052*dusk);
`,
  );
  Zl(
    "water",
    `
 float waves=sin(wp.x*9.+clockTime*2.)*sin(wp.z*5.+clockTime)+sin(wp.z*11.-clockTime*3.);
 outgoingLight+=vec3(.065,.19,.21)*(.9+waves*.31)+vec3(.73,.77,.75)*pow(max(0.,waves*.5),5.);
`,
  );
  // The ground is cut where a ramp goes down (rtBuildRamps): the hole of each block — centre x, z and half sizes.
  var rtHoles = { value: [0, 1, 2].map(() => new ft(0, 0, -1, -1)) };
  Zl("solid", "", "");
  {
    let was = Ah.solid.onBeforeCompile;
    Ah.solid.onBeforeCompile = (n) => {
      was(n), (n.uniforms.rtHoles = rtHoles),
        (n.fragmentShader = n.fragmentShader
          .replace("void main() {", "uniform vec4 rtHoles[3];\nvoid main() {\n if(wp.y<.25)for(int k=0;k<3;k++){vec4 h=rtHoles[k];if(abs(wp.x-h.x)<h.z&&abs(wp.z-h.y)<h.w)discard;}"));
    };
  }
  Zl("rail", "outgoingLight=mix(outgoingLight,vec3(.085,.194,.255)*(1.-darkness*.8),.67);");
  var Wd = 8734,
    Xd = () => (Wd = Math.imul(Wd, 16807) >>> 0) / 4294967296;
  function qd(i, e, t) {
    let n = [],
      s = [],
      r = [],
      c = (d, f) => {
        let p = 0;
        for (let g = 1; g < 48; g *= 2)
          p +=
            (Math.sin(d * g * 3.9 + f * 5.2) * 0.6 +
              Math.cos(d * 7.73 * g + f * g * 4.43) * 0.27 +
              Math.sin(d * 9.3 * g - f * g * 7.1) * 0.32) /
            Math.pow(g, 0.82);
        return p;
      };
    for (let d = 0; d <= 34; d++)
      for (let f = 0; f <= 470; f++) {
        let p = (f * 2 * _r) / 470,
          g = d / 34,
          x = Math.cos(p) * 6,
          m = Math.sin(p) * 6,
          h = e * (1 + 0.135 * c(x * 0.56, m * 0.56) + 0.045 * c(x * 1.8, m * 1.8)) * (1 - g) + e * 0.048 * c(x + g, m - g * 0.8) - g * 29,
          v = i - g * 195 + c(x * 3, m * 2) * 4;
        n.push(v * Math.sin(p), h, -v * Math.cos(p));
        let T = gr(t)
          .lerp(gr(16770778), Ui.smoothstep(h + Xd() * 14, e * 1.09, e * 1.19))
          .multiplyScalar(0.78 + Xd() * 0.28);
        s.push(...T.toArray());
        let y = f + d * 471;
        f * d && r.push(y - 470 - 2, y - 1, y, y - 470 - 2, y, y - 470 - 1);
      }
    let l = new Wt();
    l.setAttribute("position", new Mt(n, 3)), l.setAttribute("color", new Mt(s, 3)), l.setIndex(r), l.computeVertexNormals();
    let u = new _t(l, new Un({ vertexColors: !0, side: sn, flatShading: !0, fog: !0 }));
    return Ct.add(u), u;
  }
  var o_ = [qd(965, 84, 9273233), qd(754, 49, 5922937)];
  function ga(i, e, t) {
    let n = document.createElement("canvas");
    (n.width = i), (n.height = e), t(n.getContext("2d"), i, e);
    let s = new Xr(n);
    return (s.colorSpace = jt), (s.anisotropy = Math.min(8, Tt.capabilities.getMaxAnisotropy())), s;
  }
  var sf = ga(768, 128, (i, e, t) => {
    (i.textAlign = "center"), (i.fillStyle = "#ffdda0"), (i.font = "bold 93px Georgia"), i.fillText("RICH TOWER", e / 2, 96);
  });
  for (let [i, e, t, , ang] of a_) {
    let n = new _t(new nn(9.2, 1.54), new Pt({ map: sf, transparent: !0, depthWrite: !1 }));
    ang == null ? n.position.set(i, e, t + 0.2) : (n.position.set(i, e, t), (n.rotation.y = ang)), Ct.add(n);
  }
  var Jl = ga(128, 128, (i) => {
      let e = i.createRadialGradient(64, 64, 0, 64, 64, 64);
      for (let [t, n] of [
        [0, 1],
        [0.12, 0.67],
        [0.46, 0.17],
        [1, 0],
      ])
        e.addColorStop(t, "rgba(255,255,255," + n + ")");
      (i.fillStyle = e), i.fillRect(0, 0, 128, 128);
    }),
    rf = new nn().rotateX(-_r / 2);
  function af(i, e, t, n) {
    let s = new ci(rf, new Pt({ color: e, map: Jl, transparent: !0, depthWrite: !1, opacity: t, blending: n }), i.length);
    return i.forEach(([r, a, o, c, l], u) => s.setMatrixAt(u, new at().makeScale(c, 1, l).setPosition(r, a, o))), Ct.add(s), s;
  }
  var rtBlobs = af(
    [
      ...s_.map(([i, e, t]) => [i, 0.37, e, t * 2.2, t * 2.2]),
      ...Ft.map(({ x: i, z: e, b }) => (b ? [i, 0.096, e, 2 * b.hx + 16, 2 * b.hz + 14] : [i, 0.096, e, 53, 47])),
      [0, 0.093, 21, 27, 27],
    ],
    2104345,
    0.61,
    oi,
  );
  var l_ = af([...tf.map(([i, , e]) => [i, 0.11, e, 9, 9]), ...Ft.map(({ x: i, z: e, b }) => (b ? [b.door.x + b.door.nx * 3, 0.13, b.door.z + b.door.nz * 3, 15, 10] : [i, 0.13, e + 14, 15, 10]))], 16757829, 0.38, di),
    Ih = new Ys({ map: Jl, transparent: !0, depthWrite: !1, blending: di, color: 16760689 });
  for (let i of tf) {
    let e = new $i(Ih);
    e.scale.set(3.5, 3.5, 1), e.position.set(...i), Ct.add(e);
  }
  var c_ = ga(768, 384, (i, e, t) => {
      (i.fillStyle = "#cd1c32"),
        i.fillRect(0, 0, e, 115),
        (i.fillStyle = "#fff"),
        i.fillRect(0, 115, e, 154),
        (i.fillStyle = "#16833c"),
        i.fillRect(0, 269, e, 115),
        (i.fillStyle = "#edb528"),
        (i.textAlign = "center"),
        (i.font = "100px Georgia"),
        i.fillText("\u265B", 384, 247),
        (i.font = "23px Georgia");
      for (let n = -3; n <= 3; n++) i.fillText("\u2605", 384 + Math.sin(n * 0.48) * 81, 213 - Math.cos(n * 0.48) * 71);
    }),
    Xl = new _t(new nn(18, 9, 36, 8), new Pt({ map: c_, side: sn }));
  Xl.position.set(rtRX + 13, 59.9, -(rtRZ + 13));
  Ct.add(Xl);
  var Gl = new Float32Array(3 * 1600),
    Fh = new Wt();
  Fh.setAttribute("position", new qt(Gl, 3));
  var of = new Wr(Fh, new Ks({ map: Jl, color: 13761279, size: 0.31, transparent: !0, opacity: 0.83, depthWrite: !1, blending: di }));
  of.frustumCulled = !1;
  // the fountain is ChatGPT's: not in the database's yard
  of.visible = !rtS;
  Ct.add(of);
  var { shopSigns: h_, pedestrian: u_ } = Gd(Ct, ef, i_, Ih, rf, ga);
  // Windows at night: lit only in sold units (warm light, each its own brightness); free and booked units and units
  // without data stay dark. The model's glazing is matched to its units by position: block, floor, side, place on the facade.
  var rtWin = Ft.map((F, k) => {
    let g = Rh["Tower " + F.letter],
      M = g && g.children.find((c) => c.name === "glass"),
      out = [];
    if (!M) return { M: null, out };
    let m4 = new at(),
      v = new L();
    for (let j = 0; j < M.count; j++) {
      M.getMatrixAt(j, m4), v.setFromMatrixPosition(m4);
      let f = Math.floor((v.y - It) / ot) + 1,
        U = f >= 1 && f <= F.n ? Jn(k, f) : [];
      if (!U.length) continue;
      if (F.b) {
        let near = null,
          best = 1e9;
        for (let q of rtS.units(k, f)) {
          let d = window.S.richSite.ringDist(q.ring, v.x, v.z);
          d < best && ((best = d), (near = q));
        }
        let T = near && best < 3 && U.find((q) => q.u === near.slot);
        T && out.push([j, T, Xd()]);
        continue;
      }
      let c = U.length / 2,
        dx = v.x - F.x,
        dz = v.z - F.z;
      out.push([j, U[(dz >= 0 ? 0 : c) + Math.max(0, Math.min(c - 1, Math.floor(((dx + 13.8) * c) / 27.6)))], Xd()]);
    }
    return { M, out };
  });
  function rtWindows() {
    let C = new $e(),
      warm = [16760179, 16768670, 15045456, 16768935],
      cold = [2178901, 2504516, 3164250, 6454404, 2571861];
    for (let { M, out } of rtWin)
      if (M) {
        for (let [j, T, r] of out)
          T.status === "sold" ? C.setHex(warm[Math.floor(r * 4)]).multiplyScalar(0.76 + 0.24 * r) : C.setHex(cold[Math.floor(r * 5)]), M.setColorAt(j, C);
        M.instanceColor && (M.instanceColor.needsUpdate = !0);
      }
  }
  rtWindows();
  // Trees and bushes sway in the wind (a vertex shader, the same clock as the water); frozen with «Остановить движение».
  Ah.green &&
    ((Ah.green.onBeforeCompile = (n) => {
      (n.uniforms.clockTime = ma.clockTime),
        (n.vertexShader =
          "uniform float clockTime;\n" +
          n.vertexShader.replace(
            "#include <begin_vertex>",
            `#include <begin_vertex>
 #ifdef USE_INSTANCING
 vec3 ip = instanceMatrix[3].xyz;
 #else
 vec3 ip = vec3(0.);
 #endif
 float sway = (position.y + .5) * (.045 + .025 * sin(ip.x * .7 + ip.z * .3));
 transformed.x += sway * sin(clockTime * 1.6 + ip.x * .37 + ip.z * .23);
 transformed.z += sway * .6 * cos(clockTime * 1.25 + ip.x * .29);`,
          ));
    }),
    (Ah.green.customProgramCacheKey = () => "green-wind"));
  function d_(i) {
    ma.clockTime.value = i;
    let e = Xl.geometry.attributes.position;
    for (let t = 0; t < e.count; t++) {
      let n = e.getX(t) + 9;
      e.setZ(t, n * (Math.sin(i * 3 - n * 0.65 + e.getY(t) * 0.2) * 0.081 + 0.022 * Math.cos(n * 1.7 - i * 4)));
    }
    (e.needsUpdate = !0), Xl.material.color.setScalar(1 - _n * 0.52), v_(i), M_(i), u_(i, _n, Kn);
    for (let t = 0; r_.length && t < 1600; t++) {
      let [n, s, r] = r_[t % 24],
        a = (i * 0.67 + t * 0.61803) % 1,
        o = t >= 1200,
        c = o ? a * 1.63 : 6 - a * 4.77,
        l = a * 0.29;
      (Gl[t * 3] = Math.cos(r) * c + l * Math.sin(t * 13)),
        (Gl[t * 3 + 1] = 0.86 + a * (1 - a) * (o ? 22 : 10) + l * Math.sin(t * 66)),
        (Gl[t * 3 + 2] = 21 + Math.sin(r) * c + l * Math.cos(t * 4));
    }
    Fh.attributes.position.needsUpdate = !0;
  }
  var st = -1,
    ct = 10,
    Xt = 1,
    kn = null,
    Oi = 0,
    pa = !1,
    _n = 0,
    Kn = 1,
    Ni = !1,
    Kl = (i, e) =>
      document.querySelectorAll(i).forEach((t, n) => {
        t.classList.toggle("on", n === e), t.setAttribute("aria-pressed", n === e);
      }),
    Yd = (i, e, t) => i + (e - i) * t,
    da = (i, e, t) => gr(i).lerp(gr(e), Kn).lerp(gr(t), _n);
  // Time of day: the sun of Dushanbe (38.56° N, 68.78° E, UTC+5) for today's date — the same formula as the catalog's 3D
  // (modeli-3d-bino-script.js). The model is not placed on a map: its north is −Z (the street side looks south).
  // Presets: morning, day, evening (the sun 4° above the horizon), night; «Сутки» runs 24 hours in 60 seconds.
  function rtSunAt(h) {
    let R = Math.PI / 180,
      now = new Date(Date.now() + 5 * 36e5),
      D = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) + (h - 5) * 36e5),
      d = (D.getTime() - Date.UTC(2e3, 0, 1, 12)) / 864e5,
      g = (357.529 + 0.98560028 * d) * R,
      q = 280.459 + 0.98564736 * d,
      l = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * R,
      e = (23.439 - 36e-8 * d) * R,
      ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)),
      dec = Math.asin(Math.sin(e) * Math.sin(l)),
      gm = (((18.697374558 + 24.06570982441908 * d) % 24) + 24) % 24,
      H = (gm * 15 + 68.78) * R - ra,
      la = 38.56 * R,
      el = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(H)),
      az = Math.atan2(-Math.sin(H), Math.tan(dec) * Math.cos(la) - Math.sin(la) * Math.cos(H));
    return { el, az };
  }
  var rtEvening = (() => {
      let lo = 15, hi = 21.5;
      for (let k = 0; k < 24; k++) {
        let m = (lo + hi) / 2;
        rtSunAt(m).el > (4 * Math.PI) / 180 ? (lo = m) : (hi = m);
      }
      return lo;
    })(),
    RT_HOURS = { morning: 8.5, day: 13, evening: rtEvening, night: 23 },
    rtHour = rtEvening,
    rtTarget = null,
    rtCycle = !1,
    rtSunV = new L(),
    rtShadowAt = 0,
    rtShadowSun = new L();
  function rtPreset(k, jump) {
    rtSetCycle(!1);
    let h = RT_HOURS[k];
    jump || RT_R ? ((rtHour = h), (rtTarget = null)) : (rtTarget = h);
    document.querySelectorAll("#times button[data-hour]").forEach((b) => {
      b.classList.toggle("on", b.dataset.hour === k), b.setAttribute("aria-pressed", String(b.dataset.hour === k));
    });
  }
  function rtSetCycle(v) {
    (rtCycle = v && !RT_R), (rtTarget = null);
    let b = Ke("cycle");
    b && (b.classList.toggle("on", rtCycle), b.setAttribute("aria-pressed", String(rtCycle)));
    rtCycle && document.querySelectorAll("#times button[data-hour]").forEach((x) => (x.classList.remove("on"), x.setAttribute("aria-pressed", "false")));
  }
  function f_(i) {
    let e = 1 - Math.exp(-i * 3.7);
    if (rtCycle && !Ni) rtHour = (rtHour + i * 0.4) % 24;
    else if (rtTarget != null) {
      let w = (rtTarget - rtHour + 24) % 24;
      w > 12 && (w -= 24), Math.abs(w) < 0.02 ? ((rtHour = rtTarget), (rtTarget = null)) : (rtHour = (rtHour + w * Math.min(1, i * 2.4) + 24) % 24);
    }
    let P = rtSunAt(rtHour),
      el = (P.el * 180) / Math.PI,
      sm = (a, b, x) => ((x = Math.min(1, Math.max(0, (x - a) / (b - a)))), x * x * (3 - 2 * x)),
      dT = sm(-1, -11, el),
      kT = el < 6 ? 1 - sm(-3, -10, el) : 1 - sm(6, 20, el);
    (_n = Yd(_n, dT, e)), (Kn = Yd(Kn, kT, e));
    let c = Math.cos(Math.max(P.el, 0.06));
    rtSunV.set(Math.sin(P.az) * c, Math.sin(Math.max(P.el, 0.06)), -Math.cos(P.az) * c).normalize();
    ma.sunDir.value.copy(rtSunV);
    P.el > -0.05 ? $n.position.copy(rtSunV).multiplyScalar(130) : $n.position.set(40, 95, -60);
    let now = performance.now();
    now - rtShadowAt > 220 && rtShadowSun.distanceToSquared($n.position) > 0.6 && ((rtShadowAt = now), rtShadowSun.copy($n.position), (Tt.shadowMap.needsUpdate = !0));
    let ck = Ke("clock"), hh = Math.floor(rtHour), mm = Math.floor((rtHour - hh) * 60);
    ck && (ck.textContent = String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0"));
    Ni || RT_R || (ma.drift.value = (ma.drift.value + i * 6e-4) % 1);
    (ma.darkness.value = _n),
      (ma.dusk.value = Kn),
      Hl.color.copy(da(14871807, 16774650, 9547775)),
      Hl.groundColor.copy(da(16575704, 16764842, 7760529)),
      (Hl.intensity = 1.72 - Kn * 0.48 - _n * 1.13),
      $n.color.copy(da(16774886, 16762526, 9812735)),
      ($n.intensity = 2.14 + 0.28 * Kn - 1.59 * _n),
      Ct.fog.color.copy(da(14082278, 15774113, 1516615)),
      (Ct.fog.density = 0.00119 + 62e-5 * _n);
    for (let [t, n] of o_.entries()) n.material.color.copy(da(14084348, 13023687, 7112125)).multiplyScalar(t ? 0.94 : 1.24);
    Ah.light.color.setScalar(0.58 + 0.69 * Kn + 1.28 * _n),
      (Ih.opacity = 0.05 + 0.55 * Kn + 0.89 * _n),
      (l_.material.opacity = 0.027 + 0.36 * Kn + 0.7 * _n);
  }
  var p_ = Ft.map(({ letter: i }, e) => {
      let t = document.createElement("button");
      return (
        (t.className = "tag"),
        (t.innerHTML = "<b>" + i + "</b>"),
        (t.title = rtT("block", { c: i })), t.setAttribute("aria-label", rtT("block", { c: i })),
        (t.onpointerdown = (n) => {
          n.stopPropagation(), n.button === 0 && (zi(!1), An(e));
        }),
        (t.onclick = () => {
          st !== e && An(e);
        }),
        document.body.append(t),
        t
      );
    }),
    Vn = new _t(new Yt(27.59, ot, 21.6), new Pt({ color: 16757572, transparent: !0, opacity: 0.07, depthWrite: !1 })),
    m_ = new Js(new $s(Vn.geometry), new ji({ color: 16768145 }));
  Vn.add(m_);
  Ct.add(Vn);
  Vn.visible = !1;
  var mi = new _t(new Yt(9.25, ot + 0.05, 10.87), new Pt({ color: 16765842, transparent: !0, opacity: 0.06, depthWrite: !1 }));
  mi.add(new Js(new $s(mi.geometry), new ji({ color: 16774603 })));
  Ct.add(mi);
  mi.visible = !1;
  var _a = Vn.clone();
  _a.material = Vn.material.clone();
  _a.material.opacity = 0.16;
  Ct.add(_a);
  var Zd = Ft.map(({ x: i, z: e, n: t, b }) => {
      if (b) {
        let parts = b.levels.map((lv) => window.S.richSite.prism(lv.ring, It + (lv.from - 1) * ot, It + lv.to * ot, { bottom: !0 })),
          all = new Float32Array(parts.reduce((a, q) => a + q.length, 0)),
          o = 0;
        for (let q of parts) all.set(q, o), (o += q.length);
        let geo = new Wt();
        geo.setAttribute("position", new qt(all, 3));
        let n = new _t(geo, new Pt({ side: sn }));
        return n.updateMatrixWorld(), n;
      }
      let n = new _t(new Yt(27.5, ot * t, 21.56));
      return n.position.set(i, It + (ot * t) / 2, e), n.updateMatrixWorld(), n;
    }),
    Jd = new ss();
  function lf(i) {
    Jd.setFromCamera(new Pe((i.clientX / innerWidth) * 2 - 1, 1 - (i.clientY / innerHeight) * 2), St);
    let e = Jd.intersectObjects(Zd)[0];
    if (!e) return null;
    let t = Zd.indexOf(e.object);
    if (on && st >= 0 && st === t) return null;
    let n = Ft[t],
      s = e.point.x - n.x,
      r = e.point.z - n.z,
      a = Math.min(n.n, Math.max(1, Math.ceil((e.point.y - It) / ot))),
      o = Jn(t, a),
      c = o.length / 2;
    if (n.b) {
      // the unit under the pointer: inside its polygon, otherwise the nearest one (the pointer on a slab's edge)
      let list = rtS.units(t, a),
        U = rtS.unitAt(t, a, e.point.x, e.point.z) || list.reduce((m, q) => (!m || window.S.richSite.ringDist(q.ring, e.point.x, e.point.z) < window.S.richSite.ringDist(m.ring, e.point.x, e.point.z) ? q : m), null),
        T = U && o.find((q) => q.u === U.slot);
      return T ? { i: t, f: a, u: T.u } : o.length ? { i: t, f: a, u: o[0].u } : null;
    }
    return { i: t, f: a, u: o[(r >= 0 ? 0 : c) + Math.max(0, Math.min(c - 1, Math.floor(((s + 13.8) * c) / 27.6)))].u };
  }
  function cf(i, e, t) {
    if (Ft[e].b) return rtShape(i, window.S.richSite.grow(Ft[e].b.ringAt(t), 1.8), It + (t - 1) * ot, It + t * ot);
    (i.visible = !0), i.position.set(Ft[e].x, It + (t - 0.5) * ot, Ft[e].z);
  }
  // The units of the chosen floor, coloured by their status in the catalog (RT.data): free, booked, sold, on request;
  // no data — grey. The chosen one is outlined (mi), the one under the pointer gets a light outline (rtHover).
  // The same colours as the catalog's 3D (modeli-3d-bino-script.js, STATUS_COLOR) and the legend of the card.
  var RT_COL = { free: 3135139, booked: 16756784, sold: 2436155, onrequest: 7310335, none: 10134445 },
    rtBoxes = Array.from({ length: 8 }, () => {
      let b = new _t(new Yt(1, ot - 0.2, 10.5), new Pt({ color: 16777215, transparent: !0, opacity: 0.55, depthWrite: !1 }));
      return (b.visible = !1), (b.renderOrder = 3), Ct.add(b), b;
    }),
    rtHover = new _t(new Yt(1, ot + 0.02, 10.9), new Pt({ color: 16777215, transparent: !0, opacity: 0.2, depthWrite: !1 }));
  rtHover.add(new Js(new $s(rtHover.geometry), new ji({ color: 16777215 })));
  rtHover.visible = !1;
  Ct.add(rtHover);
  function rtPaint() {
    rtBoxes.forEach((b) => (b.visible = !1));
    if (st < 0 || zn) return;
    let F = Ft[st];
    Jn(st, ct).forEach((T, j) => {
      let p = an(st, ct, T.u),
        b = rtBoxes[j],
        U = rtU(st, ct, T.u);
      if (b && U) {
        rtShape(b, window.S.richSite.grow(rtS.reach(st, ct, U.ring, 1.75), -0.12), It + (ct - 1) * ot + 0.1, It + ct * ot - 0.1), b.material.color.setHex(RT_COL[T.status || "none"]), (b.material.opacity = T.u === Xt ? 0.82 : 0.5);
        return;
      }
      b &&
        ((b.visible = !0),
        (b.scale.x = 27.6 / p.n - 0.22),
        b.position.set(F.x + p.x, It + (ct - 0.5) * ot, F.z + (p.front ? 5.45 : -5.45)),
        b.material.color.setHex(RT_COL[T.status || "none"]),
        (b.material.opacity = T.u === Xt ? 0.82 : 0.5));
    });
  }
  // PROMPT_3D_ZINDA, PR А — answers for buyers from the API. The model's north is −Z (as the site plan's −y and the catalog).
  var RT_DIR = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
  function rtTourOf(i) {
    let d = window.RT && RT.data && RT.data.blocks && RT.data.blocks["ABC"[i]];
    return (d && d.tour) || null;
  }
  function rtTex(text, w, h, bg, fg) {
    let c = document.createElement("canvas");
    (c.width = w), (c.height = h);
    let g = c.getContext("2d");
    bg && ((g.fillStyle = bg), g.fillRect(0, 0, w, h)),
      (g.fillStyle = fg || "#ffffff"),
      (g.font = "700 " + Math.round(h * 0.56) + "px Onest, Arial, sans-serif"),
      (g.textAlign = "center"),
      (g.textBaseline = "middle"),
      g.fillText(text, w / 2, h / 2 + 2, w - 20);
    let t = new Xr(c);
    return (t.colorSpace = "srgb"), (t.anisotropy = 4), t;
  }
  // The sides of the world on the ground around the complex (the compass in the corner turns with the camera).
  var rtSidesG = new Gt();
  rtSidesG.name = "rtSides";
  Ct.add(rtSidesG);
  function rtBuildSides() {
    rtSidesG.children.slice().forEach((m) => (rtSidesG.remove(m), m.material.map && m.material.map.dispose(), m.material.dispose(), m.geometry.dispose()));
    for (let k of ["N", "E", "S", "W"]) {
      let [dx, dz] = RT_DIR[k],
        m = new _t(new nn(36, 9), new Pt({ map: rtTex(rtT("side." + k).toUpperCase(), 1024, 256), transparent: !0, opacity: 0.6, depthWrite: !1 }));
      m.rotation.x = -Math.PI / 2;
      m.rotation.z = k === "E" ? -Math.PI / 2 : k === "W" ? Math.PI / 2 : 0;
      m.position.set(dx * (rtRX + 37), 0.06, -4 + dz * (rtRZ + 41)), (m.renderOrder = 2), (m.userData.rtSide = k), rtSidesG.add(m);
    }
  }
  rtBuildSides();
  // The ramp into the underground parking: on the side the API names, with the number of spaces on its sign.
  var rtRampG = new Gt();
  rtRampG.name = "rtRamps";
  Ct.add(rtRampG);
  function rtBuildRamps() {
    rtRampG.children.slice().forEach((m) => {
      rtRampG.remove(m);
      m.traverse((o) => (o.geometry && o.geometry.dispose(), o.material && (o.material.map && o.material.map.dispose(), o.material.dispose())));
    });
    let holes = [];
    for (let i = 0; i < 3; i++) {
      let tr = rtTourOf(i);
      if (!tr || tr.parkingUnderground !== !0 || !RT_DIR[tr.parkingEntranceSide] || (rtS && !rtS.rampSpot())) continue;
      // the site plan has one ramp: the first block with the underground parking gets it
      if (rtS && holes.length) continue;
      let side = tr.parkingEntranceSide,
        q = rtRampSpot(i, side),
        g = new Gt(),
        W = 6,
        deep = 2.9,
        L = q.len,
        slope = Math.atan2(deep, L),
        // along — metres from the top of the ramp down, across — from its axis
        box = (col, along, y, across, la, h, lc, tilt = 0, basic) => {
          let m = new _t(new Yt(q.dx ? la : lc, h, q.dx ? lc : la), basic ? new Pt({ color: col }) : new es({ color: col, roughness: 0.9 }));
          m.position.set(q.x + q.dx * along + (q.dz ? across : 0), y, q.z + q.dz * along + (q.dx ? across : 0));
          q.dx ? (m.rotation.z = -tilt * q.dx) : (m.rotation.x = tilt * q.dz);
          return (m.receiveShadow = !0), g.add(m), m;
        };
      (g.name = "rtRamp" + "ABC"[i]), (g.userData.rtRamp = { block: "ABC"[i], side, spaces: tr.parkingSpaces == null ? null : tr.parkingSpaces });
      let run = Math.hypot(L, deep);
      box(4014409, L / 2, -deep / 2 - 0.06, 0, run + 0.1, 0.12, W, slope);
      for (let k = 0; k < 5; k++) { let u = (k + 0.6) / 5; box(15786036, L * u, -deep * u + 0.012, 0, 1.1, 0.02, 0.12, slope); }
      for (let c of [-1, 1]) {
        box(11579568, L / 2, -deep / 2 + 0.05, c * (W / 2 + 0.12), L, deep + 0.25, 0.24);
        box(13025976, L / 2, 0.42, c * (W / 2 + 0.15), L, 0.75, 0.24);
        for (let k = 0; k < 4; k++) box(16770227, 2 + k * ((L - 3) / 3), -0.35 - (k * deep) / 5, c * (W / 2 - 0.01), 0.5, 0.07, 0.03, 0, !0);
      }
      box(13025976, L + 0.12, 0.42, 0, 0.24, 0.75, W + 0.5);
      box(8223351, L + 0.1, -0.25, 0, 0.3, 0.75, W);
      box(1184533, L + 0.2, -deep / 2 - 0.4, 0, 0.1, deep, W, 0, !0);
      let sign = new _t(new nn(W - 0.2, 0.62), new Pt({ map: rtTex(tr.parkingSpaces == null ? rtT("ramp.sign") : rtT("ramp.signN", { n: tr.parkingSpaces }), 1024, 110, "#183337", "#ffdeaa") }));
      sign.position.set(q.x + q.dx * (L - 0.02), 0.44, q.z + q.dz * (L - 0.02)), (sign.rotation.y = Math.atan2(-q.dx, -q.dz)), g.add(sign);
      // a blue «P» at the street
      let pole = box(3424331, -0.2, 1.3, W / 2 + 0.75, 0.08, 2.6, 0.08), P = new _t(new nn(0.8, 0.8), new Pt({ map: rtTex("P", 128, 128, "#1f6fb2"), side: sn }));
      P.position.copy(pole.position), (P.position.y = 2.5), (P.position.x -= q.dx * 0.06), (P.position.z -= q.dz * 0.06), (P.rotation.y = Math.atan2(-q.dx, -q.dz)), g.add(P);
      rtRampG.add(g);
      holes.push([q.x + (q.dx * L) / 2, q.z + (q.dz * L) / 2, q.dx ? L / 2 : W / 2, q.dz ? L / 2 : W / 2]);
    }
    rtHoles.value.forEach((v, k) => v.set(...(holes[k] || [0, 0, -1, -1])));
    Tt.shadowMap.needsUpdate = !0;
  }
  // Lawns, trees, lamps and benches of the plaza give place to the yard and the ramps: their instances inside are drawn at size 0.
  function rtClear(rects) {
    let m = new at(), p = new L(), q = new hn(), s = new L(), zero = new at().makeScale(0, 0, 0);
    for (let g of [Rh.Park, l_, rtBlobs]) (g.isInstancedMesh ? [g] : g.children).forEach((k) => {
      if (!k.isInstancedMesh) return;
      for (let j = 0; j < k.count; j++) {
        k.getMatrixAt(j, m), m.decompose(p, q, s);
        (s.x > 60 || s.z > 60) || (rects.some((r) => Math.abs(p.x - r.x) < r.hx + (s.y < 0.3 && s.x > 5 ? Math.min(s.x / 2, 4) : 1.3) && Math.abs(p.z - r.z) < r.hz + (s.y < 0.3 && s.x > 5 ? Math.min(s.z / 2, 3) : 1.3)) && k.setMatrixAt(j, zero));
      }
      k.instanceMatrix.needsUpdate = !0;
    });
    Tt.shadowMap.needsUpdate = !0;
  }
  // From the street on the API's side down under the plaza (the same plan as frontend/tools/tour-city/src/layout.js).
  function rtRampSpot(i, side) {
    if (rtS) return rtS.rampSpot();
    let s = side === "S" || side === "E" ? 1 : -1;
    if (side === "S" || side === "N") return { x: (side === "S" ? [-39.2, 6.6, 39.2] : [-23, 8, 23])[i], z: 44.6 * s, dx: 0, dz: -s, len: side === "S" ? 13 : 11 };
    return { x: 68.6 * s, z: [-12, 0, 12][i], dx: -s, dz: 0, len: 11 };
  }
  // «Вид из окна»: the camera stands at the window of the chosen apartment (its floor in the model) and looks to the side
  // of its windows from the API. A note says it is a visualisation; «Назад» returns the usual view.
  var rtWinSide = null;
  function rtWindowView(i, f, u) {
    let T = Bn(i, f, u),
      sides = T && T.api && T.api.windowSides;
    if (!sides || !sides.length) return !1;
    let sd = sides[0],
      [dx, dz] = RT_DIR[sd],
      F = Ft[i],
      p = an(i, f, u),
      y = It + (f - 1) * ot + 1.55,
      U = rtU(i, f, u),
      // the database's unit: out of its own glass (past the balcony's rail); the look — to the API's side when the windows face
      // it, otherwise along the windows
      _ = U && dx * U.ox + dz * U.oz < 0.2 && ((dx = U.ox), (dz = U.oz)),
      px = U ? U.fx + U.ox * 1.9 : dx ? F.x + dx * 14.6 : F.x + p.x,
      pz = U ? U.fz + U.oz * 1.9 : dz ? F.z + dz * 11.7 : F.z + (p.front ? 5.45 : -5.45),
      d = window.RT && RT.data && RT.data.blocks && RT.data.blocks["ABC"[i]],
      fh = d && d.floorHeight ? +d.floorHeight : 3;
    pr(Nt(px, y, pz), Nt(px + dx * 60, y - 3, pz + dz * 60)), (rtWinSide = sd);
    let n = Ke("winNote");
    return (
      n &&
        ((Ke("winNoteText").textContent = rtT("winNote", { side: rtT("side." + sd).toLowerCase(), f, h: Math.round((f - 1) * fh + 1.5) })), (n.hidden = !1)),
      !0
    );
  }
  function rtWinEnd() {
    rtWinSide = null;
    let n = Ke("winNote");
    n && (n.hidden = !0);
  }
  // The building's facts for the card: only the fields the API has.
  function rtFacts(tr) {
    if (!tr) return [];
    let out = [],
      dec = (v) => String(v).replace(".", ",");
    tr.liftsPerEntrance != null &&
      out.push(rtT("fact.lifts", { n: tr.liftsPerEntrance }) + (tr.freightLiftsPerEntrance ? " + " + rtT("fact.freight", { n: tr.freightLiftsPerEntrance }) : "") + (tr.entrancesCount > 1 ? " · " + rtT("fact.perEntrance") : ""));
    tr.stairType && out.push(rtT("fact.stair." + tr.stairType));
    tr.ceilingHeightM != null && out.push(rtT("fact.ceiling", { m: dec((+tr.ceilingHeightM).toFixed(2).replace(/0$/, "")) }));
    tr.corridorLengthM != null &&
      out.push(rtT("fact.corridor", { m: dec(tr.corridorLengthM) }) + (tr.corridorHasWindow === !0 ? " · " + rtT("fact.corridorWindow") : tr.corridorHasWindow === !1 ? " · " + rtT("fact.corridorNoWindow") : ""));
    tr.parkingUnderground === !0 &&
      out.push((tr.parkingSpaces != null ? rtT("fact.parkingN", { n: tr.parkingSpaces }) : rtT("fact.parking")) + (tr.parkingEntranceSide ? " · " + rtT("fact.ramp." + tr.parkingEntranceSide) : ""));
    tr.groundFloorCommercial === !0 && out.push(rtT("fact.shops"));
    return out;
  }
  var rtCompassAz = 999;
  function rtCompassTick() {
    let c = Ke("compass");
    if (!c) return;
    let az = (Math.atan2(ht.target.x - St.position.x, -(ht.target.z - St.position.z)) * 180) / Math.PI;
    Math.abs(az - rtCompassAz) > 0.5 && ((rtCompassAz = az), (c.style.transform = "rotate(" + -az.toFixed(1) + "deg)"));
  }
  function rtHoverAt(e) {
    let U = rtU(e.i, e.f, e.u);
    if (U) return rtShape(rtHover, rtS.reach(e.i, e.f, U.ring, 1.85), It + (e.f - 1) * ot - 0.01, It + e.f * ot + 0.01);
    let p = an(e.i, e.f, e.u);
    (rtHover.visible = !0), (rtHover.scale.x = 27.6 / p.n), rtHover.position.set(Ft[e.i].x + p.x, It + (e.f - 0.5) * ot, Ft[e.i].z + (p.front ? 5.45 : -5.45));
  }
  var fs = null,
    ql = !1;
  function ps() {
    (_a.visible = rtHover.visible = !1), (Ke("tip").hidden = !0), (Tt.domElement.style.cursor = "grab");
  }
  Tt.domElement.onpointerdown = (i) => {
    gi.open || zn || ((fs = [i.clientX, i.clientY]), (ql = !1), ps(), (kn = null), zi(!1));
  };
  Tt.domElement.onpointermove = (i) => {
    if (gi.open || zn) return;
    if (fs) {
      ql = ql || Math.hypot(i.clientX - fs[0], i.clientY - fs[1]) > 5;
      return;
    }
    if (i.pointerType !== "mouse") return;
    let e = lf(i);
    if (!e) {
      ps();
      return;
    }
    cf(_a, e.i, e.f), rtHoverAt(e);
    let t = Ke("tip");
    t.hidden = !1;
    let n = Bn(e.i, e.f, e.u);
    (t.textContent = n.label + " \xB7 " + rtT("floorN", { f: e.f }) + " \xB7 " + n.state + (n.api ? " \xB7 " + dr(n.area) + " \xB7 " + rn(n.price, n.cur) : "")),
      (t.style.left = Math.min(i.clientX + 14, innerWidth - 315) + "px"),
      (t.style.top = i.clientY - 39 + "px"),
      (Tt.domElement.style.cursor = "pointer");
  };
  Tt.domElement.onpointerleave = ps;
  Tt.domElement.onpointerup = (i) => {
    if (!(gi.open || zn)) {
      if (fs && !ql) {
        let e = lf(i);
        e && An(e.i, e.f, e.u);
      }
      (fs = null), ps();
    }
  };
  Tt.domElement.onpointercancel = () => {
    fs = null;
  };
  Tt.domElement.addEventListener("wheel", () => {
    (kn = null), zi(!1);
  });
  function pr(i, e, t = !1) {
    if ((ht.update(), t || RT_R)) {
      St.position.copy(i), ht.target.copy(e), ht.update(), (kn = null);
      return;
    }
    kn = { start: St.position.clone(), to: i, startT: ht.target.clone(), tar: e, began: performance.now() };
  }
  function xa(i = !1) {
    rtWinSide && rtWinEnd();
    let e = St.aspect,
      t = Math.max(1, 1.31 / Math.max(e, 0.91)),
      n = innerWidth > 730 && !(window.RT && RT.embedded) ? 1 : 0;
    let k = rtS ? rtPX / 69 : 1;
    if (((ht.maxDistance = Math.max(325, 210 * t) * k), (ht.minDistance = st >= 0 ? 26 : [1, 2].includes(Oi) ? 10 : 63), st >= 0 && rtU(st, ct, Xt))) {
      // the database's block: the camera stands out of the unit's windows, a little aside; the block's middle a little off the
      // screen's middle on a wide screen (the card is on the right)
      let F = Ft[st],
        U = rtU(st, ct, Xt),
        c = It + (ct - 0.5) * ot,
        l = Math.max(70, 75 / Math.max(0.91, e)) * Math.max(1, (F.b.hx + F.b.hz) / 25.5),
        sx = U.oz,
        sz = -U.ox,
        tx = U.fx - sx * (n ? 12 : 0),
        tz = U.fz - sz * (n ? 12 : 0);
      if (on) {
        ht.minDistance = 18;
        let d = Math.max(35, 42 / Math.max(0.91, e));
        pr(Nt(F.x + U.ox * d * 0.59 + sx * 11, c + d * 0.91, F.z + U.oz * d * 0.59 + sz * 11), Nt(F.x - sx * (n ? 7 : 0), c - (n ? 0 : 6), F.z - sz * (n ? 7 : 0)), i);
        return;
      }
      ct < 3
        ? pr(Nt(U.fx + U.ox * 55 + sx * 11, 6.7, U.fz + U.oz * 55 + sz * 11), Nt(tx, c - 4.8, tz), i)
        : pr(Nt(U.fx + U.ox * l + sx * 7, Math.max(c + 6, 15), U.fz + U.oz * l + sz * 7), Nt(tx, c - l * 0.088 * Math.max(1, 0.91 / e), tz), i);
      return;
    }
    if (st >= 0) {
      let { x: s, z: r, n: a } = Ft[st],
        o = s - (n ? 14 : 0),
        c = It + (ct - 0.5) * ot,
        l = Math.max(70, 75 / Math.max(0.91, e)),
        u = Nt(s + 7, Math.max(c + 6, 15), r + (an(st, ct, Xt).front ? l : -l));
      if ((an(st, ct, Xt).front || (o = s + (n ? 14 : 0)), on)) {
        ht.minDistance = 18;
        let d = Math.max(35, 42 / Math.max(0.91, e));
        pr(Nt(s + 11, c + d * 0.91, r + d * 0.59), Nt(s - (n ? 7 : 0), c - (n ? 0 : 6), r), i);
        return;
      }
      ct < 3
        ? ((u.x = s + 11),
          (u.y = 6.7),
          (u.z = r + (an(st, ct, Xt).front ? 55 : -55)),
          (o = s + (an(st, ct, Xt).front ? -1 : 1) * (n ? 9 : 0)))
        : st === 1 && (u.x = s + 3),
        pr(u, Nt(o, c - (n ? 0 : (ct < 3 ? 55 : l) * 0.088 * Math.max(1, 0.91 / e)), r), i);
    } else
      rtS
        ? Oi === 0
          ? pr(Nt(45 * t * k, (35 + 12 * t) * k, 184 * t * k), Nt(0, 36.6, -3), i)
          : Oi === 1
            ? pr(Nt(rtS.yard.x + 5, 4.6, rtPZ - 4), Nt(rtS.yard.x, 3.6, rtS.yard.z), i)
            : Oi === 2
              ? pr(Nt(rtPX - 7, 6, rtRZ + 8), Nt(rtPX - 27, 5.2, 8), i)
              : pr(Nt(0, 213 * t * k, 11), Nt(0, 0, 0), i)
        : Oi === 0
        ? pr(Nt(45 * t, 35 + 12 * t, 184 * t), Nt(0, 36.6, -3), i)
        : Oi === 1
          ? pr(Nt(5, 4.6, 43), Nt(0, 3.6, 13), i)
          : Oi === 2
            ? pr(Nt(62, 6, 59), Nt(42, 5.2, 8), i)
            : pr(Nt(0, 213 * t, 11), Nt(0, 0, 0), i);
  }
  function hf() {
    gi.open && gi.resize(),
      (St.aspect = innerWidth / innerHeight),
      (St.fov = (360 / _r) * Math.atan(0.28675 * Math.max(1, 0.91 / St.aspect))),
      St.updateProjectionMatrix(),
      Tt.setPixelRatio(window.RT && RT.shot ? devicePixelRatio : Math.min(devicePixelRatio, RT_Q === "high" ? 2 : window.RT && RT.soft ? 0.5 : RT_Q === "eco" ? 1 : RT_M ? 1.5 : 1.8, Math.sqrt((RT_Q === "high" ? 6e6 : 3e6) / (innerWidth * innerHeight)))),
      Tt.setSize(innerWidth, innerHeight),
      zn || xa(!0);
  }
  function Bi(i) {
    (Oi = i), (st = -1), Lh(), (Ke("info").hidden = !0), (mi.visible = Vn.visible = !1), rtPaint(), ps(), zi(!1), Kl("#views button", i), xa();
  }
  function An(i, e, t = 1) {
    (st = i),
      (ct = Math.max(1, Math.min(e || Math.ceil(Ft[i].n * 0.6), Ft[i].n))),
      (Xt = zl(i, ct, t)),
      (Ke("info").hidden = !1),
      ps(),
      zi(!1),
      Kl("#views button", -1),
      uf(),
      xa(),
      window.RT && RT.onPick && RT.onPick({ block: "ABC"[st], floor: ct, unit: Bn(st, ct, Xt).number, id: Bn(st, ct, Xt).api ? Bn(st, ct, Xt).api.id : null });
  }
  function uf() {
    Lh();
    let i = Ft[st];
    cf(Vn, st, ct),
      (mi.visible = !0),
      rtU(st, ct, Xt)
        ? rtShape(mi, rtS.reach(st, ct, rtU(st, ct, Xt).ring, 1.9), It + (ct - 1) * ot - 0.02, It + ct * ot + 0.03)
        : ((mi.scale.x = 3 / an(st, ct, Xt).n), mi.position.set(i.x + an(st, ct, Xt).x, Vn.position.y, i.z + (an(st, ct, Xt).front ? 5.45 : -5.45))),
      on && (Vn.visible = !1),
      (Ke("block").textContent = rtT("block", { c: i.letter })),
      (Ke("level").textContent = ct + " / " + i.n),
      (Ke("levelInput").max = i.n),
      (Ke("levelInput").value = ct),
      (Ke("minus").disabled = ct === 1),
      (Ke("plus").disabled = ct === i.n),
      g_.display(st, ct, Xt),
      rtPaint();
  }
  Ke("minus").onclick = () => An(st, ct - 1, Xt);
  Ke("plus").onclick = () => An(st, ct + 1, Xt);
  Ke("levelInput").oninput = (i) => An(st, +i.target.value, Xt);
  Ke("exit").onclick = () => Bi(0);
  document.querySelectorAll("#views button").forEach((i, e) => (i.onclick = () => Bi(e)));
  document.querySelectorAll("#times button[data-hour]").forEach((i) => (i.onclick = () => rtPreset(i.dataset.hour)));
  Ke("cycle").onclick = () => rtSetCycle(!rtCycle);
  function zi(i) {
    (pa = i), Ke("spin").classList.toggle("on", pa), Ke("spin").setAttribute("aria-pressed", pa);
  }
  Ke("spin").onclick = () => {
    (st >= 0 || Oi === 1 || Oi === 3) && Bi(0), zi(!pa);
  };
  Ke("freeze").onclick = () => {
    (Ni = !Ni),
      Ke("freeze").classList.toggle("on", Ni),
      (Ke("freeze").title = rtT(Ni ? "resume" : "freeze")),
      Ke("freeze").setAttribute("aria-pressed", String(Ni)),
      Ke("freeze")
        .querySelector("path")
        .setAttribute("d", Ni ? "M7 4l12 8-12 8Z" : "M8 5v14M16 5v14"),
      Ni && zi(!1);
  };
  Ke("full").onclick = async () => {
    // inside a page of the site: the page itself gives the whole screen and takes it back
    if (window.RT && RT.toggleFull) return RT.toggleFull();
    try {
      document.fullscreenElement ? await document.exitFullscreen() : await document.documentElement.requestFullscreen();
    } catch {
      document.body.classList.toggle("clean");
    }
  };
  Ke("zoomIn").onclick = () => {
    (kn = null),
      St.position
        .sub(ht.target)
        .multiplyScalar(1 / 1.18)
        .add(ht.target),
      ht.update();
  };
  Ke("zoomOut").onclick = () => {
    (kn = null), St.position.sub(ht.target).multiplyScalar(1.18).add(ht.target), ht.update();
  };
  Ke("home").onclick = () => Bi(0);
  window.addEventListener("keydown", (i) => {
    gi.open ||
      i.defaultPrevented ||
      (i.code === "Escape" && st >= 0 && document.body.classList.contains("inside")) ||
      (i.key === "Escape" && Bi(0),
      !(i.target.tagName === "INPUT" || i.ctrlKey || i.metaKey || i.altKey) &&
        (/^[abc]$/i.test(i.key) && An("abc".indexOf(i.key.toLowerCase())),
        i.key === "ArrowUp" && st >= 0 && ct < Ft[st].n && An(st, ct + 1, Xt),
        i.key === "ArrowDown" && st >= 0 && ct > 1 && An(st, ct - 1, Xt)));
  });
  var ya = new Gt(),
    on = !1;
  for (let i of Ft) {
    if (i.b) {
      let e = [],
        t = [],
        R = window.S.richSite,
        n = (r, x, y, z, sx, sy, sz) => {
          let q = new yt();
          q.position.set(x, y, z), q.scale.set(sx, sy, sz), q.updateMatrix(), e.push([q.matrix, gr(r)]);
        };
      for (let r = 0; r <= i.n; r++) {
        let a = It + ot * r,
          o = r === 0 ? It : ot,
          ring = i.b.ringAt(Math.max(1, Math.min(i.n, r || 1))),
          bb = R.bbox(ring),
          pole = window.S.geom.pole(ring.map((q) => ({ x: q.x, y: q.z })));
        for (let x = Math.ceil(bb.x0 / 6) * 6; x <= bb.x1; x += 6) for (let z = Math.ceil(bb.z0 / 6) * 6; z <= bb.z1; z += 6) R.inside(ring, x, z) && R.ringDist(ring, x, z) > 0.5 && n(13419959, x, a - o / 2, z, 0.47, o, 0.47);
        r > 0 && n(7109763, pole.x, a - o / 2, pole.y, 4.9, o, 4.7);
        t.push(e.length);
        for (let x = bb.x0 + 1.5; x < bb.x1; x += 3) for (let z = bb.z0 + 1.5; z < bb.z1; z += 3) R.inside(ring, x, z) && n(15394005, x, a, z, 3, 0.23, 3);
      }
      let s = new ci(new Yt(), new Un(), e.length);
      e.forEach(([r, a], o) => {
        s.setMatrixAt(o, r), s.setColorAt(o, a);
      }),
        (s.userData = { limits: t, total: e.length }),
        (s.receiveShadow = s.castShadow = !0),
        ya.add(s);
      continue;
    }
    let n = function (r, a, o, c, l, u, d, f = 0) {
        let p = new yt();
        p.position.set(a + i.x, o, c + i.z), p.scale.set(l, u, d), (p.rotation.z = f), p.updateMatrix(), e.push([p.matrix, gr(r)]);
      },
      e = [],
      t = [];
    for (let r = 0; r <= i.n; r++) {
      let a = It + ot * r,
        o = r === 0 ? It : ot;
      for (let c of [-12, -6, 0, 6, 12]) for (let l of [-9, -3, 3, 9]) n(13419959, c, a - o / 2, l, 0.47, o, 0.47);
      if ((r > 0 && n(7109763, 0, a - o / 2, 0, 4.9, o, 4.7), r > 0))
        for (let c of [-1, 1]) n(13144646, c * 1.18, a - o + 1.27, 2.4, 1.89, 2.54, 0.15);
      if (r > 0) {
        for (let c = 0; c < 18; c++)
          n(11178096, 3.12 + (c < 9 ? c : 17 - c) * 0.36, a - ot + ((c + 0.5) * ot) / 18, c < 9 ? -0.81 : 0.81, 0.39, 0.21, 1.57);
        for (let c of [-4.08, 4.08]) for (let l of [-6.45, 6.45]) n(11838609, c, a - 1.66, l, 0.15, 2.87, 6.94);
        for (let c of [-2.98, 2.98]) for (let l of [-10, 0, 10]) n(11183258, l, a - 1.66, c, 5.8, 2.87, 0.15);
      }
      t.push(e.length),
        n(15394005, 0, a, -5.86, 26, 0.23, 8.28),
        n(15394005, 0, a, 5.86, 26, 0.23, 8.28),
        n(15394005, -5.27, a, 0, 15.46, 0.23, 3.45),
        n(15394005, 9.6, a, 0, 6.8, 0.23, 3.45);
    }
    let s = new ci(new Yt(), new Un(), e.length);
    e.forEach(([r, a], o) => {
      s.setMatrixAt(o, r), s.setColorAt(o, a);
    }),
      (s.userData = { limits: t, total: e.length }),
      (s.receiveShadow = s.castShadow = !0),
      ya.add(s);
  }
  Ct.add(ya);
  ya.visible = !1;
  function Lh() {
    ya.children.forEach((i, e) => {
      i.count = e === st && on ? i.userData.limits[ct] : i.userData.total;
    }),
      on && (Tt.shadowMap.needsUpdate = !0);
  }
  function va(i) {
    (on = i),
      (h_.visible = !on),
      (ya.visible = on),
      Lh(),
      Ke("slice").classList.toggle("on", on),
      Ft.forEach((e) => (Rh["Tower " + e.letter].visible = !on)),
      Ct.children.filter((e) => e.material?.map === sf).forEach((e) => (e.visible = !on)),
      Ke("bones").classList.toggle("on", on),
      Ke("bones").setAttribute("aria-pressed", on),
      (Tt.shadowMap.needsUpdate = !0);
  }
  Ke("bones").onclick = () => va(!on);
  Ke("slice").onclick = () => {
    va(!on), uf(), xa();
  };
  Ke("lobbyAlt").onclick = () => ms("lobby");
  var gi = Hd(Tt, Ct, Qd, St, ht, ga, Jl, (i, e, t) => {
    if (((ct = e), (Xt = t), i === "leave")) {
      Bi(0);
      return;
    }
    i === "unit" && ms(e < 3 ? "shop" : "flat");
  });
  function ms(i, e = 1) {
    rtWinSide && rtWinEnd();
    st < 0 && ((st = 1), (ct = 10), (Xt = 1));
    let t = Ft[st];
    va(!1), zi(!1), ps(), df(null), (kn = null), (Vn.visible = mi.visible = !1), rtBoxes.forEach((b) => (b.visible = !1)), gi.enter(i, t, ct, Xt, Rh["Tower " + t.letter], e);
  }
  var g_ = Od(
    An,
    () => {
      va(!1), Bi(0);
    },
    ms,
  );
  Ke("goLobby").onclick = () => ms("lobby");
  Ke("goPark").onclick = () => ms("garage");
  Ke("winView") && (Ke("winView").onclick = () => rtWindowView(st, ct, Xt));
  Ke("winBack") && (Ke("winBack").onclick = () => xa());
  var zn = !1,
    mr = 0,
    Kd = 1;
  window.addEventListener("resize", hf);
  hf();
  var $d = performance.now(),
    jd = 0,
    __ = 0,
    Eh = Nt(1e5, 1e5, 1e5),
    x_ = new at().makeScale(0, 0, 0);
  function df(i) {
    if (i && Eh.distanceToSquared(i) < 0.24) return;
    i ? Eh.copy(i) : Eh.set(1e5, 1e5, 1e5);
    let e = i ? Math.hypot(i.x, i.z) : 0;
    for (let t of Rh.City.children) {
      let n = t.userData.blocks;
      if (!n) continue;
      let s = !1;
      for (let r of n) {
        let a = r.site,
          o = !!i && e > 90 && a.x * i.x + a.z * i.z > Math.min(119, e - 15) * e && a.h > i.y * 0.48;
        r.hidden !== o && (t.setMatrixAt(r.j, o ? x_ : r.mat), (r.hidden = o), (s = !0));
      }
      s && (t.instanceMatrix.needsUpdate = !0);
    }
  }
  var y_ = [-1, 1].map((i) => {
    let e = rtRX + i * 2.56,
      t = rtRZ + i * 2.56,
      n = e - 7,
      s = t - 7,
      r = new $r(),
      a = (l, u) => Nt(l, 0, u),
      o = [a(-n, t), a(n, t), a(e, s), a(e, -s), a(n, -t), a(-n, -t), a(-e, -s), a(-e, s)],
      c = [a(e, t), a(e, -t), a(-e, -t), a(-e, t)];
    for (let l = 0; l < 8; l += 2) r.add(new js(o[l], o[l + 1])), r.add(new Qs(o[l + 1], c[l / 2], o[(l + 2) % 8]));
    return r;
  });
  function v_(i) {
    ef.forEach(({ obj: e }, t) => {
      let n = t % 2,
        s = y_[n],
        r = ((t >> 1) / 16 + ((n ? 1 : -1) * i * (n ? 8.9 : 7.3)) / s.getLength() + 1e4) % 1,
        a = s.getPoint(r),
        o = s
          .getPoint((r + 0.002) % 1)
          .sub(a)
          .multiplyScalar(n ? 1 : -1);
      e.position.copy(a), (e.rotation.y = Math.atan2(-o.z, o.x));
    });
  }
  var Yl = new ci(new hi(0.5, 1, 3), new Pt({ color: 2568242 }), 44),
    fa = new yt();
  Yl.frustumCulled = !1;
  Ct.add(Yl);
  function M_(i) {
    for (let e = 0; e < 22; e++) {
      let t = i * 0.113 + e * 0.024,
        n = (72 + (e % 6) * 1.8) * (rtRX / 75);
      for (let s of [-1, 1]) {
        let r = 0.66 * Math.sin(8.3 * i + e * 2.73),
          a = s * 0.48 * Math.cos(r);
        fa.position.set(
          Math.sin(t) * n + a * Math.sin(t),
          54 + Math.sin(t * 3) * 6 + (e % 5) + 0.45 * Math.sin(r),
          Math.cos(t) * n - 13 + a * Math.cos(t),
        ),
          fa.rotation.set(0, t - _r / 2, s * (r - _r / 2), "YXZ"),
          fa.scale.set(0.36, 1.16, 0.094),
          fa.updateMatrix(),
          Yl.setMatrixAt(2 * e + (s + 1) / 2, fa.matrix);
      }
    }
    Yl.instanceMatrix.needsUpdate = !0;
  }
  var rtK = rtS ? rtPX / 69 : 1,
    rtY = rtS ? rtS.yard : { x: 0, z: 21 },
    rtFlm = (a) => (rtS ? a.map((v, j) => (j === 1 ? v * Math.max(1, rtK * 0.9) : v * rtK)) : a);
  var S_ = rtS ? [
    [rtT("film.1"), rtFlm([96, 78, 155]), rtFlm([14, 42, 180]), [0, 29, -8], [0, 31, -12], 0],
    [rtT("film.2"), [-rtPX * 0.5, 3.3, rtRZ + 10], [rtPX * 0.1, 4.8, rtRZ + 9], [-rtPX * 0.15, 3, rtPZ + 2], [rtPX * 0.35, 5, rtPZ - 7], 0],
    [rtT("film.3y"), [rtY.x + 8, 2.7, rtPZ - 5], [rtY.x - 6, 5.7, rtPZ - 9], [rtY.x, 3, rtY.z], [rtY.x, 7, rtY.z - 9], 1],
    [rtT("film.4"), ...(() => { let b = rtS.blocks[1].door, p = (k, s, y) => [b.x + b.nx * k + b.nz * s, y, b.z + b.nz * k - b.nx * s]; return [p(12, 4, 1.9), p(7, 6, 2.4), p(8, 10, 1.8), p(8, 18, 2)]; })(), 1],
    [rtT("film.5"), rtFlm([68, 23, 88]), rtFlm([43, 36, 122]), [26 * rtK, 21, 1], [4, 29, -3], 2],
    [rtT("film.6"), rtFlm([-22, 73, 160]), rtFlm([-96, 76, 129]), [0, 30, -5], [0, 31, 0], 2],
  ] : [
    [
      rtT("film.1"),
      [96, 78, 155],
      [14, 42, 180],
      [0, 29, 0],
      [0, 31, -4],
      0,
    ],
    [rtT("film.2"), [-33, 3.3, 61], [6, 4.8, 60], [-10, 3, 47], [25, 5, 38], 0],
    [rtT("film.3"), [8, 2.7, 40], [-6, 5.7, 36], [0, 3, 21], [0, 7, 12], 1],
    [
      rtT("film.4"),
      [14, 1.9, 32],
      [16, 2.4, 27],
      [20, 1.8, 28],
      [28, 2, 28],
      1,
    ],
    [rtT("film.5"), [68, 23, 88], [43, 36, 122], [26, 21, 1], [4, 29, -3], 2],
    [
      rtT("film.6"),
      [-22, 73, 160],
      [-96, 76, 129],
      [0, 30, -5],
      [0, 31, 0],
      2,
    ],
  ];
  function Ma(i) {
    i
      ? ((Kd = { h: rtHour, c: rtCycle, k: document.querySelector("#times button.on")?.dataset.hour }),
        Bi(0),
        va(!1),
        (kn = null),
        (Ni = RT_R),
        RT_R || Ke("freeze").classList.remove("on"),
        Ke("freeze").querySelector("path").setAttribute("d", "M8 5v14M16 5v14"),
        (mr = 0),
        (ht.minDistance = 1))
      : ((Kd && Kd.k ? rtPreset(Kd.k, !0) : ((rtHour = Kd ? Kd.h : rtEvening), rtSetCycle(!!(Kd && Kd.c)))), xa(!0)),
      (zn = i),
      (ht.enabled = !i),
      document.body.classList.toggle("film", i),
      (Ke("movieUI").hidden = !i);
  }
  function b_(i) {
    if (((mr += i), mr >= 36)) {
      Ma(!1);
      return;
    }
    let e = Math.floor(mr / 6),
      t = mr / 6 - e,
      [n, s, r, a, o, c] = S_[e];
    (rtHour = RT_HOURS[["day", "evening", "night"][c]]),
      (rtTarget = null),
      (rtCycle = !1),
      St.position.lerpVectors(Nt(...s), Nt(...r), RT_R ? 0.5 : t),
      ht.target.lerpVectors(Nt(...a), Nt(...o), RT_R ? 0.5 : t),
      St.aspect < 1.15 && [0, 4, 5].includes(e) && St.position.sub(ht.target).multiplyScalar(1.38).add(ht.target),
      St.lookAt(ht.target),
      (Ke("cinemaText").textContent = "0" + (e + 1) + "   /   " + n),
      (Ke("cinemaBar").style.transform = "scaleX(" + mr / 36 + ")"),
      (Ke("shade").style.opacity = Math.max(0, 1 - Math.min(t, 1 - t) * 22));
  }
  Ke("movie").onclick = () => Ma(!0);
  Ke("endFilm").onclick = () => Ma(!1);
  window.addEventListener(
    "keydown",
    (i) => {
      zn && i.key === "Escape" && (Ma(!1), i.stopImmediatePropagation());
    },
    !0,
  );
  function Wl(i) {
    if (window.RT && RT.disposed) return;
    rtCompassTick();
    let rtWalk = window.RT && RT.city && RT.city.walk.on;
    let e = Math.max(0, Math.min((i - $d) * 0.001, 0.38));
    if ((($d = i), document.hidden || (window.RT && RT.paused) || !Ke("catalog").hidden)) {
      (rtRaf = requestAnimationFrame(Wl));
      return;
    }
    if (
      (Ni || (jd += Math.min(e, 0.16)),
      e > 0.08 &&
        document.visibilityState === "visible" &&
        !(window.RT && RT.shot) &&
        RT_Q !== "high" &&
        ++__ === 12 &&
        Tt.getPixelRatio() > 0.88 &&
        Tt.setPixelRatio(Math.max(0.86, Math.min(1.22, Tt.getPixelRatio() * 0.78))),
      zn && b_(e),
      f_(e),
      d_(jd),
      gi.open)
    ) {
      gi.tick(Math.min(e, 0.12), _n), (rtRaf = requestAnimationFrame(Wl));
      return;
    }
    window.RT && RT.city && RT.city.frame(Ni ? 0 : e, !0);
    if (rtWalk) {
    } else if (!zn && kn) {
      let t = kn,
        n = Ui.clamp((performance.now() - t.began) / 1190, 0, 1);
      (n = n * n * (3 - 2 * n)),
        St.position.lerpVectors(t.start, t.to, n),
        ht.target.lerpVectors(t.startT, t.tar, n),
        Math.sign(t.start.z - t.startT.z) !== Math.sign(t.to.z - t.tar.z) && (St.position.y += Math.sin(_r * n) * 110),
        n >= 1 && (kn = null);
    } else
      pa &&
        St.position
          .sub(ht.target)
          .applyAxisAngle(Nt(0, 1, 0), e * 0.085)
          .add(ht.target);
    zn || rtWalk || ht.update(), df(St.position), St.updateMatrixWorld(), Ph.position.copy(St.position);
    for (let t = 0; t < 3; t++) {
      let n = p_[t],
        { x: s, z: r, n: a } = Ft[t],
        o = Nt(s, It + ot * a + 5, r).project(St);
      (n.hidden = zn || rtWalk || st >= 0 || o.z > 1 || o.z < 0 || Oi === 1 || o.y > 0.85 || o.y < -0.91),
        (n.style.transform =
          "translate(-50%,-100%) translate(" +
          Math.round(((o.x + 1) * innerWidth) / 2) +
          "px," +
          Math.round(((1 - o.y) * innerHeight) / 2) +
          "px)");
    }
    Tt.render(Ct, St), window.RT && (RT.started = !0), (rtRaf = requestAnimationFrame(Wl));
  }
  (rtRaf = requestAnimationFrame(Wl));
  var wh = new URLSearchParams(location.search).has("film") ? "film" : null;
  document.addEventListener(
    "keydown",
    (i) => {
      zn && i.key !== "Escape" && i.stopImmediatePropagation();
    },
    !0,
  );
  if (wh === "film") Ma(!0);
  else if (wh) {
    let [i, e, t, n] = wh.split(",");
    An(+i, +e, +t), n !== "facade" && ms(n === "lobby" || n === "garage" ? n : e < 3 ? "shop" : "flat", n === "plan" ? 0 : 1);
  }
  Ke("pent").onclick = () => {
    An(st < 0 ? 1 : st, Ft[st < 0 ? 1 : st].n, 0), ms("flat");
  };
  // The API's data came (or changed): prices, statuses, the windows, the open card and list.
  window.RT &&
    ((RT.onData = (D) => {
      rtApply(D), rtWindows(), rtBuildRamps(), st >= 0 && uf(), rtPaint(), Ke("catalog").hidden || Ke("filters").oninput();
    }),
    // For the living city (rich-city.js, tools/tour-city): what it needs of this scene.
    (RT.env = {
      scene: Ct, camera: St, controls: ht, canvas: Tt.domElement, night: () => _n, trees: s_, tour: rtTourOf,
      amenities: () => Object.values((RT.data && RT.data.blocks) || {}).flatMap((b) => b.amenities || []),
      hideCars: () => ef.forEach((c) => (c.obj.visible = !1)),
      hidePeople: () => i_.forEach((c) => (c.obj.visible = !1)),
      clear: rtClear,
      walking: (on) => { (ht.enabled = !on), on ? (zi(!1), (kn = null)) : hf(); },
      lobby: (i) => gi.lobby(i),
      // from the lobby on foot: the lift's cabin, or up the stairs to the 3rd floor
      enterFrom: (i, how) => { (st = i), (ct = 3), (Xt = 1), ms(how === "stairs" ? "hall" : "lift"); },
    }),
    RT.data && !RT.data.pending && RT.onData(RT.data),
    // For the e2e tests and debugging (like window.__house3d of the catalog): the tour's state, a selection, the windows.
    (RT.state = () => ({
      data: !!(RT.data && RT.data.ok),
      units: ha.filter((T) => T.api).length,
      block: st,
      floor: ct,
      unit: Xt,
      view: Oi,
      film: !!zn,
      quality: { mode: RT_Q, pixelRatio: Tt.getPixelRatio(), shadows: Tt.shadowMap.enabled },
      shot: zn ? Math.floor(mr / 6) : -1,
      filmTime: zn ? mr : 0,
      hour: rtHour,
      windowView: rtWinSide,
      ramps: rtRampG.children.map((g) => g.userData.rtRamp),
      sides: rtSidesG.children.map((m) => m.userData.rtSide),
      number: st >= 0 ? Bn(st, ct, Xt).number : null,
      boxes: rtBoxes.filter((b) => b.visible).map((b, j) => ({ number: Jn(st, ct)[j].number, color: b.material.color.getHex() })),
    })),
    (RT.select = (i, f, u) => An(i, f, u)),
    // «A», 5, 13 of the catalog (a block, a floor, the apartment's number; the last two may be missing) → the model's unit.
    (RT.pick = (b, f, number) => {
      let i = "ABC".indexOf(b);
      if (i < 0) return !1;
      if (f == null || f === "") return An(i), !0;
      f = Math.max(1, Math.min(+f, Ft[i].n));
      let T = number == null || number === "" ? null : Jn(i, f).find((x) => x.number === String(number));
      return An(i, f, T ? T.u : Jn(i, f)[0].u), !!T || number == null || number === "";
    }),
    // The merge of apartments (PROMPT_PLANHO_GUNOGUN, PR Б): one outline around its apartments — the hull of their floor
    // polygons (neighbours in a row make a rectangle), two floors high for a two-level one.
    (RT.highlightMerge = (b, f, slots, levels) => {
      let i = "ABC".indexOf(b);
      if (i < 0 || !rtS) return !1;
      let rings = slots.map((u) => rtU(i, f, u)).filter(Boolean).map((x) => x.ring);
      if (rings.length !== slots.length) return !1;
      let pts = [].concat(...rings).slice().sort((p, q) => p.x - q.x || p.z - q.z), cross = (o, a, c) => (a.x - o.x) * (c.z - o.z) - (a.z - o.z) * (c.x - o.x), lo = [], hi = [];
      for (let p of pts) { for (; lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 1e-6; ) lo.pop(); lo.push(p); }
      for (let k = pts.length - 1; k >= 0; k--) { let p = pts[k]; for (; hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], p) <= 1e-6; ) hi.pop(); hi.push(p); }
      let ring = lo.slice(0, -1).concat(hi.slice(0, -1)), n = Math.max(1, levels | 0);
      rtShape(mi, rtS.reach(i, f, ring, 1.9), It + (f - 1) * ot - 0.02, It + (f - 1 + n) * ot + 0.03), (mi.visible = !0);
      RT.merged = { block: b, floor: f, slots: slots.slice(), levels: n, corners: ring.length };
      return !0;
    }),
    (RT.view = (k) => Bi(k)),
    // the frame in a page ↔ the whole screen: the wheel and the place for the card
    (RT.resized = () => { (ht.enableZoom = !RT.embedded), hf(); }),
    (RT.film = () => Ma(!0)),
    (RT.leave = () => { gi.open && window.dispatchEvent(new KeyboardEvent("keydown", { code: "Escape" })), zn && Ma(!1); }),
    (RT.callLift = (k) => gi.call(k)),
    (RT.park = () => gi.park()),
    (RT.clashes = () => gi.clashes()),
    (RT.things = () => gi.things()),
    (RT.place = () => gi.place()),
    // For the tests (PROMPT_FORMA_CHATGPT): the panes of a tower on floor f — how far each is from the API's outline of that floor
    // (S.geom: the footprint or its setback, placed on the site) and how much of the outline has glass. null — ChatGPT's towers.
    (RT.towerCheck = (i, f) => {
      let F = Ft[i];
      if (!F || !F.b) return null;
      let g = window.S.geom,
        ring = g.place(g.expand(g.footprintOf(F.b.shape, f)), F.b.shape.sitePosition).map((p) => ({ x: p.x - rtS.cx, z: p.y - rtS.cz })),
        M = Rh["Tower " + F.letter].children.find((c) => c.name === "glass"),
        m4 = new at(),
        v = new L(),
        far = 0,
        n = 0,
        hit = ring.map(() => 0),
        y = It + (f - 1) * ot + 1.68;
      for (let j = 0; j < M.count; j++) {
        M.getMatrixAt(j, m4), v.setFromMatrixPosition(m4);
        if (Math.abs(v.y - y) > 0.1) continue;
        let best = 1e9, e = -1;
        ring.forEach((a, k) => {
          let b = ring[(k + 1) % ring.length], ux = b.x - a.x, uz = b.z - a.z, q = Math.max(0, Math.min(1, ((v.x - a.x) * ux + (v.z - a.z) * uz) / (ux * ux + uz * uz || 1))), d = Math.hypot(v.x - a.x - ux * q, v.z - a.z - uz * q);
          d < best && ((best = d), (e = k));
        });
        (far = Math.max(far, best)), n++, e >= 0 && (hit[e] = 1);
      }
      let long = ring.filter((a, k) => Math.hypot(ring[(k + 1) % ring.length].x - a.x, ring[(k + 1) % ring.length].z - a.z) >= 1.5).length,
        covered = ring.filter((a, k) => hit[k] && Math.hypot(ring[(k + 1) % ring.length].x - a.x, ring[(k + 1) % ring.length].z - a.z) >= 1.5).length;
      return { panes: n, far: +far.toFixed(3), edges: long, covered };
    }),
    (RT.furniture = () => gi.furniture()),
    (RT.plansReady = () => gi.plans()),
    (RT.rooms = () => gi.rooms()),
    (RT.onScreen = () => gi.onScreen()),
    (RT.stand = (x, z, yaw, pitch) => gi.stand(x, z, yaw, pitch)),
    (RT.visitor = () => gi.at()),
    (RT.time = (k, jump) => rtPreset(k === "dusk" ? "evening" : k, jump)),
    (RT.zoom = (k) => Ke(k < 1 ? "zoomIn" : "zoomOut").onclick()),
    (RT.windowView = () => rtWindowView(st, ct, Xt)),
    // the film's own clock (seconds, 0–36): the tests move it forward on slow software rendering, never back
    (RT.filmSeek = (t) => {
      zn && t > mr && (mr = Math.min(t, 35.99));
    }),
    (RT.windows = () => {
      let lit = 0,
        bad = 0;
      for (let { M, out } of rtWin)
        if (M)
          for (let [j, T] of out) {
            let C = new $e();
            M.getColorAt(j, C), C.r > 0.72 && (lit++, T.status !== "sold" && bad++);
          }
      return { lit, litNotSold: bad };
    }),
    // Leaving the page: free the GPU memory.
    (RT.dispose = () => {
      if (RT.disposed) return;
      (RT.disposed = !0), cancelAnimationFrame(rtRaf);
      Ct.traverse((o) => {
        o.geometry && o.geometry.dispose();
        let m = o.material;
        (Array.isArray(m) ? m : m ? [m] : []).forEach((x) => {
          for (let k in x) x[k] && x[k].isTexture && x[k].dispose();
          x.dispose();
        });
      });
      Ch.dispose(), Tt.dispose(), Tt.forceContextLoss();
    }));
  // Reduced motion: no wind, clouds, cars or fountain movement (frozen), no automatic flights.
  RT_R && Ke("freeze").onclick();
  Ke("purchase").onclick = (e) => {
    Ke("purchase").getAttribute("aria-disabled") === "true" && e.preventDefault();
  };
})();

