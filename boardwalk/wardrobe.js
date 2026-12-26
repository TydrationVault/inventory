import {shapeHair,hairChoices} from './hair.js?v=18a1fb25';
import {refineFace} from './face.js?v=18a1fb25';
// TYdration Vault 5.8.3 avatar reader and dressing logic, isolated from the battle renderer.
// Reuses parts.json, rig, shape, covers, wardrobe seats, masks and tints.
const AV_SKINS = ["#ffe3cf", "#f8d2b0", "#efc095", "#e2aa7d", "#cf9366", "#b97a4e", "#9c623b", "#7d4a2b", "#5e3520", "#46271a"];
const AV_HAIRC = ["#141010", "#2b1d16", "#4a2e1d", "#6e4426", "#9a6532", "#c79a5b", "#e5c98e", "#f3e6c3", "#a8341f", "#d8d8de", "#8f8f99",
  "#ff6fb5", "#3e8bff", "#2fbf8a", "#9b5cff", "#ff8a1e"];
const AV_COLORS = ["#ffffff", "#e9edf5", "#9aa4b8", "#565d6d", "#2b2f39", "#121318", "#d63031", "#8e1b2b", "#ff7a1a", "#f6c453", "#f3e3b5", "#2ecc71",
  "#138a5b", "#556b2f", "#2f6fdb", "#62b6ff", "#0e2a5c", "#8e44ff", "#ff6fb5", "#f7b6c8", "#7a4b2a", "#c2a27a", "#b8860b", "#40e0d0"];
const AV_LIPS = { natural: null, nude: "#c98a74", pink: "#e8738f", red: "#c8102e", berry: "#8a1f4a", coral: "#f2715a", plum: "#5e2340", black: "#26161c" };
const AV_OPTIONS = {
  body: [["masc", "Masculine"], ["fem", "Feminine"], ["neutral", "In between"]],
  build: [["slim", "Slim"], ["average", "Average"], ["athletic", "Athletic"], ["broad", "Broad"], ["curvy", "Curvy"]],
  face: [["oval", "Oval"], ["round", "Round"], ["square", "Square jaw"], ["heart", "Heart"], ["long", "Long"]],
  eyes: [["normal", "Normal"], ["almond", "Almond"], ["round", "Round"], ["lashes", "Lashes"], ["happy", "Happy"], ["wink", "Wink"], ["sleepy", "Sleepy"],
    ["cool", "Chill"], ["wide", "Wide"], ["angry", "Fierce"], ["sparkle", "Sparkle"], ["hooded", "Hooded"]],
  brows: [["normal", "Normal"], ["thick", "Thick"], ["thin", "Thin"], ["arched", "Arched"], ["angry", "Angry"], ["raised", "Raised"], ["straight", "Straight"]],
  mouth: [["smile", "Smile"], ["grin", "Grin"], ["teeth", "Big grin"], ["laugh", "Laugh"], ["neutral", "Neutral"], ["smirk", "Smirk"], ["frown", "Frown"],
    ["open", "Wow"], ["tongue", "Tongue"], ["pout", "Kiss"], ["whistle", "Whistle"], ["braces", "Braces"], ["fangs", "Fangs"], ["bite", "Lip bite"]],
  lips: [["natural", "Natural"], ["nude", "Nude"], ["pink", "Pink"], ["red", "Red"], ["berry", "Berry"], ["coral", "Coral"], ["plum", "Plum"], ["black", "Black"]],
  facial: [["none", "None"], ["stubble", "Stubble"], ["mustache", "Mustache"], ["handlebar", "Handlebar"], ["goatee", "Goatee"], ["soulpatch", "Soul patch"],
    ["circle", "Circle beard"], ["chinstrap", "Chin strap"], ["sideburns", "Sideburns"], ["beard", "Beard"], ["longbeard", "Long beard"], ["viking", "Viking braid"]],
  hair: [["none", "Bald"], ["buzz", "Buzz"], ["buzzline", "Buzz + line"], ["short", "Short"], ["crop", "Textured crop"], ["fade", "Fade"], ["sidepart", "Side part"],
    ["swoop", "Swoop"], ["quiff", "Quiff"], ["spiky", "Spiky"], ["emo", "Emo fringe"], ["curly", "Curly"], ["curlyfade", "Curly top fade"], ["afro", "Afro"],
    ["twists", "Twists"], ["locs", "Locs"], ["cornrows", "Cornrows"], ["mohawk", "Mohawk"], ["mullet", "Mullet"], ["manbun", "Man bun"], ["topknot", "Top knot"],
    ["pixie", "Pixie"], ["bob", "Bob"], ["long", "Long straight"], ["wavy", "Long wavy"], ["ponytail", "Ponytail"], ["pigtails", "Pigtails"], ["bun", "Bun"],
    ["spacebuns", "Space buns"], ["braids", "Braids"]],
  hat: [["none", "None"], ["cap", "Cap"], ["backcap", "Backwards cap"], ["snapback", "Flat-brim snapback"], ["trucker", "Trucker"], ["beanie", "Beanie"],
    ["bucket", "Bucket hat"], ["fedora", "Fedora"], ["cowboy", "Cowboy"], ["tophat", "Top hat"], ["beret", "Beret"], ["durag", "Durag"], ["bandana", "Bandana"],
    ["headband", "Headband"], ["headset", "Gamer headset"], ["catears", "Cat ears"], ["hardhat", "Hard hat"], ["chef", "Chef hat"], ["party", "Party hat"],
    ["santa", "Santa hat"], ["propeller", "Propeller cap"], ["viking", "Viking helmet"], ["crown", "Crown"], ["halo", "Halo"]],
  glasses: [["none", "None"], ["round", "Round"], ["square", "Square"], ["rect", "Thin rectangle"], ["nerd", "Thick frames"], ["rimless", "Rimless"],
    ["catseye", "Cat-eye"], ["aviator", "Aviators"], ["shades", "Shades"], ["sport", "Sport wrap"], ["visor", "Visor"], ["ski", "Ski goggles"],
    ["threed", "3D glasses"], ["monocle", "Monocle"], ["star", "Stars"], ["heart", "Hearts"]],
  top: [["tee", "T-shirt"], ["vneck", "V-neck"], ["polo", "Polo"], ["hoodie", "Hoodie"], ["zipup", "Zip hoodie"], ["sweater", "Sweater"], ["jersey", "Jersey"],
    ["jacket", "Bomber jacket"], ["denim", "Denim jacket"], ["leather", "Leather jacket"], ["puffer", "Puffer"], ["flannel", "Flannel"], ["suit", "Suit"],
    ["tank", "Tank top"], ["croptop", "Crop top"], ["blouse", "Blouse"], ["dress", "Dress"]],
  bottom: [["jeans", "Jeans"], ["skinny", "Skinny jeans"], ["ripped", "Ripped jeans"], ["baggy", "Baggy jeans"], ["joggers", "Joggers"], ["sweats", "Sweatpants"],
    ["track", "Track pants"], ["cargo", "Cargo"], ["camo", "Camo cargo"], ["chinos", "Chinos"], ["plaid", "Plaid pants"], ["leggings", "Leggings"],
    ["overalls", "Overalls"], ["shorts", "Shorts"], ["bball", "Basketball shorts"], ["skirt", "Skirt"], ["miniskirt", "Mini skirt"], ["longskirt", "Long skirt"]],
  shoes: [["sneakers", "Sneakers"], ["runners", "Running shoes"], ["hightops", "High-tops"], ["skate", "Skate slip-ons"], ["platform", "Platform sneakers"],
    ["lightup", "Light-up sneakers"], ["boots", "Work boots"], ["combat", "Combat boots"], ["cowboy", "Cowboy boots"], ["chelsea", "Chelsea boots"],
    ["dress", "Dress shoes"], ["loafers", "Loafers"], ["heels", "Heels"], ["flats", "Flats"], ["clogs", "Clogs"], ["slides", "Slides"], ["sandals", "Sandals"]],
  earrings: [["none", "None"], ["studs", "Studs"], ["diamond", "Diamond studs"], ["hoops", "Small hoops"], ["bighoops", "Big hoops"], ["drops", "Drops"],
    ["pearls", "Pearls"], ["cross", "Crosses"]],
  neck: [["none", "None"], ["goldchain", "Gold chain"], ["silverchain", "Silver chain"], ["cuban", "Thick cuban"], ["pendant", "Pendant"], ["pearls", "Pearls"],
    ["choker", "Choker"], ["medal", "Medal"], ["tie", "Tie"], ["bowtie", "Bow tie"], ["bandana", "Bandana"], ["headphones", "Headphones"]],
  watch: [["none", "None"], ["silver", "Silver"], ["gold", "Gold"], ["black", "Black"], ["smart", "Smartwatch"], ["sport", "Sport"], ["diamond", "Iced out"]],
  wrist: [["left", "Left wrist"], ["right", "Right wrist"]],
  bracelet: [["none", "None"], ["gold", "Gold"], ["silver", "Silver"], ["beads", "Beads"], ["bangles", "Bangles"], ["band", "Wristband"]]
};
/* 5.8.0: the maker offers Male and Female with four body types each. Every other id above stays valid, so an avatar saved with it keeps its looks until its owner picks something else */
const AV_BODIES = [["masc", "Male"], ["fem", "Female"]];
const avBuilds = body => [["slim", "Slim"], ["average", "Average"], ["athletic", "Athletic"], body === "fem" ? ["curvy", "Curvy"] : ["broad", "Broad"]];
const AV_DEFAULT = { body: "masc", build: "average", height: 1, skin: "#e2aa7d", face: "oval", hair: "short", hairColor: "#4a2e1d", eyes: "normal",
  eyeColor: "#4a3020", brows: "normal", mouth: "smile", lips: "natural", facial: "none", hat: "none", hatColor: "#d63031", glasses: "none",
  glassesColor: "#121318", top: "hoodie", topColor: "#2f6fdb", accent: "#ffffff", bottom: "jeans", bottomColor: "#0e2a5c", shoes: "sneakers",
  shoeColor: "#ffffff", earrings: "none", neck: "none", watch: "none", wrist: "left", bracelet: "none", jewelColor: "#f2c230" };
const AV_OLD = {                                          // ids from the first avatar maker -> the closest new one
  shoes: { slides: "slides" }, top: {}, bottom: {}, glasses: {}, hair: {}, hat: {}, neck: {}, watch: {}, eyes: {}, mouth: {}, facial: {} };

/* 5.8.3: whatever is saved as an avatar, this gives back a complete, drawable one: only the choices the maker knows, never anything else that was in there */
const avObj = v => v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).length ? v : null;      // a saved avatar, or null
function avFix(c) {
  c = avObj(c) || {}; const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const o = {}, txt = k => has(c, k) && typeof c[k] === "string" && c[k].length <= 40 ? c[k] : "";
  for (const k of Object.keys(AV_DEFAULT)) o[k] = AV_DEFAULT[k];
  for (const k of Object.keys(AV_OPTIONS)) { const v = txt(k), old = AV_OLD[k]; if (AV_OPTIONS[k].some(x => x[0] === v)) o[k] = v; else if (old && has(old, v)) o[k] = old[v]; }
  if (!c.body && c.build === "curvy") o.body = "fem";
  const h = has(c, "height") && /^(number|string)$/.test(typeof c.height) ? +c.height : 1;
  o.height = Math.max(0.85, Math.min(1.15, h || 1));
  for (const k of ["skin", "hairColor", "eyeColor", "hatColor", "glassesColor", "topColor", "accent", "bottomColor", "shoeColor", "jewelColor"])
    if (/^#[0-9a-f]{6}$/i.test(txt(k))) o[k] = txt(k);
  return o;
}
  const CT = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
  const NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

  /* ---- matrices (column-major, like WebGL) ---- */
  function mul(o, oo, a, ao, b, bo) {
    for (let c = 0; c < 4; c++) { const b0 = b[bo + c * 4], b1 = b[bo + c * 4 + 1], b2 = b[bo + c * 4 + 2], b3 = b[bo + c * 4 + 3];
      for (let r = 0; r < 4; r++) o[oo + c * 4 + r] = a[ao + r] * b0 + a[ao + 4 + r] * b1 + a[ao + 8 + r] * b2 + a[ao + 12 + r] * b3; }
  }
  function trs(o, oo, T, to, R, ro, S, so) {
    const x = R[ro], y = R[ro + 1], z = R[ro + 2], w = R[ro + 3], sx = S[so], sy = S[so + 1], sz = S[so + 2];
    o[oo] = (1 - 2 * (y * y + z * z)) * sx; o[oo + 1] = 2 * (x * y + z * w) * sx; o[oo + 2] = 2 * (x * z - y * w) * sx; o[oo + 3] = 0;
    o[oo + 4] = 2 * (x * y - z * w) * sy; o[oo + 5] = (1 - 2 * (x * x + z * z)) * sy; o[oo + 6] = 2 * (y * z + x * w) * sy; o[oo + 7] = 0;
    o[oo + 8] = 2 * (x * z + y * w) * sz; o[oo + 9] = 2 * (y * z - x * w) * sz; o[oo + 10] = (1 - 2 * (x * x + y * y)) * sz; o[oo + 11] = 0;
    o[oo + 12] = T[to]; o[oo + 13] = T[to + 1]; o[oo + 14] = T[to + 2]; o[oo + 15] = 1;
  }
  async function parse(buf) {
    const dv = new DataView(buf); if (dv.getUint32(0, true) !== 0x46546C67) throw new Error("not a glb");
    const jl = dv.getUint32(12, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jl)));
    const bo = 20 + jl, bl = dv.getUint32(bo, true), bin = buf.slice(bo + 8, bo + 8 + bl), bdv = new DataView(bin);
    const acc = i => {
      const a = J.accessors[i], bv = J.bufferViews[a.bufferView], T = CT[a.componentType], n = NC[a.type], sz = T.BYTES_PER_ELEMENT;
      const off = (bv.byteOffset || 0) + (a.byteOffset || 0), stride = bv.byteStride || sz * n;
      let out = new T(a.count * n);
      if (stride === sz * n && off % sz === 0) out.set(new T(bin, off, a.count * n));
      else { const get = { 5120: "getInt8", 5121: "getUint8", 5122: "getInt16", 5123: "getUint16", 5125: "getUint32", 5126: "getFloat32" }[a.componentType];
        for (let e = 0; e < a.count; e++) for (let k = 0; k < n; k++) out[e * n + k] = bdv[get](off + e * stride + k * sz, true); }
      if (a.normalized && a.componentType !== 5126) { const mx = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 }[a.componentType], f = new Float32Array(out.length); for (let k = 0; k < out.length; k++) f[k] = out[k] / mx; out = f; }
      return out;
    };
    const N = J.nodes.length, A = { names: J.nodes.map(nd => nd.name || ""), n: N, parent: new Int32Array(N).fill(-1), T: new Float32Array(N * 3), R: new Float32Array(N * 4), S: new Float32Array(N * 3), order: [], clips: {} };
    J.nodes.forEach((nd, i) => {
      (nd.children || []).forEach(c => A.parent[c] = i);
      if (nd.matrix) throw new Error("matrix nodes not supported");
      A.T.set(nd.translation || [0, 0, 0], i * 3); A.R.set(nd.rotation || [0, 0, 0, 1], i * 4); A.S.set(nd.scale || [1, 1, 1], i * 3);
    });
    const seen = new Uint8Array(N), visit = i => { if (seen[i]) return; if (A.parent[i] >= 0) visit(A.parent[i]); seen[i] = 1; A.order.push(i); };
    for (let i = 0; i < N; i++) visit(i);
    const mn = J.nodes.find(nd => nd.mesh !== undefined && nd.skin !== undefined); if (!mn) throw new Error("no skinned mesh");
    const skin = J.skins[mn.skin], p = J.meshes[mn.mesh].primitives[0];
    A.joints = skin.joints; A.ibm = acc(skin.inverseBindMatrices);
    A.hips = J.nodes.findIndex(nd => /hips$/i.test(nd.name || "")); if (A.hips < 0) A.hips = skin.joints[0];
    A.pos = acc(p.attributes.POSITION); A.nrm = p.attributes.NORMAL !== undefined ? acc(p.attributes.NORMAL) : new Float32Array(A.pos.length);
    A.uv = p.attributes.TEXCOORD_0 !== undefined ? acc(p.attributes.TEXCOORD_0) : new Float32Array(A.pos.length / 3 * 2);
    A.jidx = acc(p.attributes.JOINTS_0); A.wts = acc(p.attributes.WEIGHTS_0); A.idx = acc(p.indices);
    if (!(A.idx instanceof Uint16Array)) { if (A.pos.length / 3 > 65535) throw new Error("mesh too big"); A.idx = new Uint16Array(A.idx); }
    for (const an of J.animations || []) {
      const ch = []; let dur = 0;
      for (const c of an.channels) { const s = an.samplers[c.sampler], path = { translation: 0, rotation: 1, scale: 2 }[c.target.path]; if (path === undefined || c.target.node === undefined) continue;
        const times = acc(s.input), vals = acc(s.output); if (!times.length) continue; dur = Math.max(dur, times[times.length - 1]);
        ch.push({ node: c.target.node, path, times, vals, step: s.interpolation === "STEP", cubic: s.interpolation === "CUBICSPLINE" }); }
      A.clips[an.name] = { dur: dur || 0.001, ch };
    }
    // the colour picture
    const mat = J.materials && J.materials[p.material || 0], ti = mat && mat.pbrMetallicRoughness && mat.pbrMetallicRoughness.baseColorTexture;
    if (ti) { const im = J.images[J.textures[ti.index].source], bv = J.bufferViews[im.bufferView];
      const url = URL.createObjectURL(new Blob([new Uint8Array(bin, bv.byteOffset || 0, bv.byteLength)], { type: im.mimeType || "image/jpeg" }));
      A.img = await new Promise((res, rej) => { const e = new Image(); e.onload = () => { URL.revokeObjectURL(url); res(e); }; e.onerror = () => rej(new Error("texture")); e.src = url; }); }
    return A;
  }
  /* ---- weapons: a plain (not skinned) model that rides on a hand bone ---- */
  async function parseStatic(buf) {
    const dv = new DataView(buf); if (dv.getUint32(0, true) !== 0x46546C67) throw new Error("not a glb");
    const jl = dv.getUint32(12, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jl)));
    const bo = 20 + jl, bl = dv.getUint32(bo, true), bin = buf.slice(bo + 8, bo + 8 + bl), bdv = new DataView(bin);
    const acc = i => { const a = J.accessors[i], bv = J.bufferViews[a.bufferView], T = CT[a.componentType], n = NC[a.type], sz = T.BYTES_PER_ELEMENT, off = (bv.byteOffset || 0) + (a.byteOffset || 0), stride = bv.byteStride || sz * n;
      const out = new T(a.count * n); if (stride === sz * n && off % sz === 0) out.set(new T(bin, off, a.count * n));
      else { const get = { 5121: "getUint8", 5123: "getUint16", 5125: "getUint32", 5126: "getFloat32" }[a.componentType]; for (let e = 0; e < a.count; e++) for (let k = 0; k < n; k++) out[e * n + k] = bdv[get](off + e * stride + k * sz, true); }
      return out; };
    const mn = J.nodes.find(nd => nd.mesh !== undefined), p = J.meshes[mn.mesh].primitives[0], W = {};
    W.pos = acc(p.attributes.POSITION); W.nrm = p.attributes.NORMAL !== undefined ? acc(p.attributes.NORMAL) : new Float32Array(W.pos.length);
    W.uv = p.attributes.TEXCOORD_0 !== undefined ? acc(p.attributes.TEXCOORD_0) : new Float32Array(W.pos.length / 3 * 2);
    W.idx = acc(p.indices); if (!(W.idx instanceof Uint16Array)) { if (W.pos.length / 3 > 65535) throw new Error("weapon too big"); W.idx = new Uint16Array(W.idx); }
    let lo = Infinity, hi = -Infinity; for (let i = 1; i < W.pos.length; i += 3) { lo = Math.min(lo, W.pos[i]); hi = Math.max(hi, W.pos[i]); } W.lo = lo; W.hi = hi;
    const mat = J.materials && J.materials[p.material || 0], ti = mat && mat.pbrMetallicRoughness && mat.pbrMetallicRoughness.baseColorTexture;
    if (ti) { const im = J.images[J.textures[ti.index].source], bv = J.bufferViews[im.bufferView];
      const url = URL.createObjectURL(new Blob([new Uint8Array(bin, bv.byteOffset || 0, bv.byteLength)], { type: im.mimeType || "image/jpeg" }));
      W.img = await new Promise((res, rej) => { const e = new Image(); e.onload = () => { URL.revokeObjectURL(url); res(e); }; e.onerror = () => rej(new Error("texture")); e.src = url; }); }
    W.static = true; return W;
  }
  function sample(c, t, out, oo) {
    const n = c.path === 1 ? 4 : 3, ts = c.times, v = c.vals, st = c.cubic ? n * 3 : n, base = c.cubic ? n : 0;
    let k = 0;
    if (t <= ts[0]) k = 0; else if (t >= ts[ts.length - 1]) k = ts.length - 1;
    else { let lo = 0, hi = ts.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ts[m] <= t) lo = m; else hi = m; } k = lo; }
    const k1 = Math.min(k + 1, ts.length - 1), f = c.step || k1 === k ? 0 : (t - ts[k]) / Math.max(1e-6, ts[k1] - ts[k]), a = k * st + base, b = k1 * st + base;
    if (n === 4) { let d = v[a] * v[b] + v[a + 1] * v[b + 1] + v[a + 2] * v[b + 2] + v[a + 3] * v[b + 3], s = d < 0 ? -1 : 1, x = v[a] + (v[b] * s - v[a]) * f, y = v[a + 1] + (v[b + 1] * s - v[a + 1]) * f,
      z = v[a + 2] + (v[b + 2] * s - v[a + 2]) * f, w = v[a + 3] + (v[b + 3] * s - v[a + 3]) * f, l = Math.hypot(x, y, z, w) || 1; out[oo] = x / l; out[oo + 1] = y / l; out[oo + 2] = z / l; out[oo + 3] = w / l; }
    else { out[oo] = v[a] + (v[b] - v[a]) * f; out[oo + 1] = v[a + 1] + (v[b + 1] - v[a + 1]) * f; out[oo + 2] = v[a + 2] + (v[b + 2] - v[a + 2]) * f; }
  }
const S = {parse,parseStatic,mul,trs,sample}, BASE = new URL('../avatar3d/',import.meta.url).href, VER = "";
  const slug = n => String(n || "").toLowerCase().replace(/['\u2019]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  /* ---------- which colour goes where: [base tint, accent tint] by page. Premium parts keep their own colours ---------- */
  const TINT = { hair: ["hairColor"], hat: ["hatColor"], glasses: ["glassesColor"], top: ["topColor", "accent"], bottom: ["bottomColor"], shoes: ["shoeColor"], earrings: ["jewelColor"], neck: ["jewelColor"], watch: ["jewelColor"], bracelet: ["jewelColor"],
    "face/eyes": ["skin", "eyeColor"], "face/brows": ["hairColor"], "face/facial": ["hairColor"], "face/mouth": ["lips", "skin"] };
  const SHINE = { watch: 1, neck: .9, earrings: 1, bracelet: .9, glasses: .6, hair: .22, shoes: .2 };
  const PAGES = [["face", "eyes"], ["face", "brows"], ["face", "mouth"], ["face", "facial"], ["hair", "hair"], ["top", "top"], ["bottom", "bottom"], ["shoes", "shoes"], ["hat", "hat"], ["glasses", "glasses"], ["earrings", "earrings"], ["neck", "neck"], ["watch", "watch"], ["bracelet", "bracelet"]];
  const CORE = /^(face|hair|top|bottom|shoes)\//, EMPTY = { none: 1, bald: 1 };
  /* what lies over what: an outer layer is taken a few millimetres nearer when two are almost at the same place, so trousers never show through a hem and skin never through a sleeve (in heights of a person: .0056 = 1 cm). The .2 in the two shaders is twice the near plane of the camera (.1) */
  const LAYER = { shoes: .0015, bottom: .0045, top: .0095, neck: .0125, hat: .006, glasses: .003, watch: .003, bracelet: .003, earrings: .002, back: 0 };
  /* body shape: how thick each group of bones is (across, front to back), and how wide shoulders and hips are set */
  // Thickness is a skinning transform. The rig, hip spacing and sleeve
  // length remain fixed across every build of the same body type.
  function fullness515(t) {
   const p=(r=1)=>[1+(t-1)*r,1+(t-1)*r];
   return {torso:p(),hips:p(),arms:p(.85),legs:p(.85),Neck:p(.45)};
  }
  const BUILD={slim:fullness515(.87),average:fullness515(1),athletic:fullness515(1.085),broad:fullness515(1.175),curvy:fullness515(1.175)};
  const FACE = { oval:[1,1,1], round:[1.105,.94,1.025], square:[1.105,1.025,1.025], heart:[.968,.94,1], long:[.94,1.075,.99] };
  /* the body type: the same for the body and everything on it (the parts are made on the masculine one). Across and front to back for each bone, shoulders and hips set in or out, height. Multiplied with the shape above */
  const FEM = { Hips: [1.10, 1.04], Spine: [.77, .86], Spine1: [.79, .88], Spine2: [.84, .92], Neck: [.76, .80], Shoulder: [.80, .84], Arm: [.73, .77], ForeArm: [.77, .78], Hand: [.84, .84], HandMiddle4: [.84, .84], UpLeg: [1.04, 1.0], Leg: [.91, .91], Foot: [.90, 1], ToeBase: [.90, 1], sh: .80, hp: 1.07, h: .95 }, half = x => Array.isArray(x) ? x.map(half) : (1 + x) / 2;
  const SEX = { masc: {}, fem: FEM, neutral: Object.fromEntries(Object.entries(FEM).map(([k, x]) => [k, half(x)])) }, BONE = n => (/(?:Left|Right)?(Hips|Spine\d?|Neck|Shoulder|ForeArm|Arm|HandMiddle4|Hand|UpLeg|Leg|Foot|ToeBase)$/.exec(n || "") || [])[1];
  const GRP = n => /Spine|Neck/.test(n) ? (/Neck/.test(n) ? "" : "torso") : /Hips/.test(n) ? "hips" : /Shoulder|Arm$/.test(n) ? "arms" : /Leg$/.test(n) ? "legs" : "";

  /* ---------- files: each one once, at most four at a time, what is on the screen first ---------- */
  const FILES = new Map(), WAIT = []; let busy = 0, LIST = null, listP = null; const STAT = { files: 0, bytes: 0, ms: 0, draws: 0, drawMs: 0, photos: 0 };
  function pump() { while (busy < 4 && WAIT.length) { WAIT.sort((a, b) => b.pri - a.pri); const j = WAIT.shift(); busy++; j.run().finally(() => { busy--; pump(); }); } }
  function file(url, skin, pri,signal) {
    signal?.throwIfAborted();
    let f = FILES.get(url); if (f) { if (f.job && f.job.pri < pri) f.job.pri = pri; f.used = performance.now(); return f.p; }
    f = { used: performance.now() }; f.p = new Promise((ok, bad) => { f.job = { pri, run: async () => { f.job = null; try {
      const t = performance.now(), r = await fetch(BASE + url + VER,{signal}); if (!r.ok) throw new Error("avatar part " + url + " " + r.status); const b = await r.arrayBuffer(); STAT.files++; STAT.bytes += b.byteLength;
      const A = f.A = await (skin ? S.parse(b) : S.parseStatic(b)); A.skin = skin; A.url = url; if (skin) headFix(A); A.mask = maskOf(A); STAT.ms += performance.now() - t; ok(A); } catch (e) { if(FILES.get(url)===f)FILES.delete(url); bad(e); } } }; WAIT.push(f.job); }); f.p.catch(() => {});
    FILES.set(url, f); pump(); return f.p;
  }
  export function clearWardrobe(){FILES.clear();listP=null;LIST=null}
  function list(signal) { return listP || (listP = fetch(BASE + "parts.json" + new URL(import.meta.url).search,{signal}).then(r => { if (!r.ok) throw new Error("no avatar list"); return r.json(); }).then(j => { signal?.throwIfAborted();return LIST=j }).catch(e => { if(!signal?.aborted)listP=null;throw e; })); }
  /* the alpha of a texture says what may be tinted: 1.0 base, 0.5 accent (iris), 0.25 keeps its own colour. Turned into two weights here, so that filtering never makes a wrong colour at an edge */
  function maskOf(A) {
    const im = A.img; if (!im) return null; const c = document.createElement("canvas"), w = c.width = im.naturalWidth || im.width, h = c.height = im.naturalHeight || im.height, g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0); let d; try { d = g.getImageData(0, 0, w, h); } catch (e) { return null; }
    const p = d.data; let any = false; const o = new Uint8Array(w * h * 3); for (let i = 0, k = 0; i < p.length; i += 4, k += 3) { const a = p[i + 3] / 255; if (a >= .75) o[k] = 255; else { any = true; if (a >= .375) o[k + 1] = 255; else o[k + 2] = 255; } }
    return any ? { w, h, d: o } : null;
  }
  function headFix(A) {
    const hd = Array.from(A.joints, j => /(^|:)(Head|HeadTop_End|headfront)$/.test(A.names[j] || "")), H = Array.from(A.joints).findIndex(j => /(^|:)Head$/.test(A.names[j] || "")); if (H < 0) return; const W = A.wts = new Float32Array(A.wts), J = A.jidx = new Uint8Array(A.jidx);
    for (let v = 0; v < W.length; v += 4) { let s = 0, k = -1; for (let q = 0; q < 4; q++) if (W[v + q] && hd[J[v + q]]) { s += W[v + q]; if (k < 0) k = q; } if (k < 0 || s >= 1 && J[v + k] === H && W[v + k] > .999) continue; const n = sm((s - .3) / .3), f = s < 1 ? (1 - n) / (1 - s) : 0; for (let q = 0; q < 4; q++) W[v + q] = q === k ? n : hd[J[v + q]] ? 0 : W[v + q] * f; J[v + k] = H; }
  }
  const AREA = n => /Hand/.test(n) ? "hands" : /ForeArm|LeftArm|RightArm/.test(n) ? "arms" : /Foot|Toe/.test(n) ? "feet" : /UpLeg|LeftLeg|RightLeg/.test(n) ? "legs" : /Hips/.test(n) ? "hips" : /Head|headfront|Neck/.test(n) ? "head" : "torso";
  function areaOf(A, e) {
    if (A.area) return A.area; const n = A.idx.length / 3, o = new Array(n).fill(""); const R = e && e.areaRanges;
    if (R) for (const k in R) for (const r of Array.isArray(R[k][0]) ? R[k] : [R[k]]) for (let i = r[0]; i < Math.min(n, r[0] + r[1]); i++) o[i] = k;
    else if (A.skin) for (let i = 0; i < n; i++) { const c = {}; for (let k = 0; k < 3; k++) { const v = A.idx[i * 3 + k]; for (let q = 0; q < 4; q++) { const w = A.wts[v * 4 + q]; if (w) { const a = AREA(A.names[A.joints[A.jidx[v * 4 + q]]]); c[a] = (c[a] || 0) + w; } } } o[i] = Object.keys(c).reduce((a, b) => c[b] > c[a] ? b : a); }
    return A.area = o;
  }
  // the triangles that are left when these areas are hidden. "hair-top" without its own range: everything above the hat line
  function margin(A, a, H) {
    const n = a.length, id = new Int32Array(A.pos.length / 3), M = new Map(), keep = new Uint8Array(n); for (let i = 0; i < id.length; i++) { const k = Math.round(A.pos[i * 3] * 5e3) + "," + Math.round(A.pos[i * 3 + 1] * 5e3) + "," + Math.round(A.pos[i * 3 + 2] * 5e3); let v = M.get(k); if (v == null) M.set(k, v = M.size); id[i] = v; }
    let hot = new Uint8Array(M.size); for (let i = 0; i < n; i++) if (!H.has(a[i])) for (let k = 0; k < 3; k++) hot[id[A.idx[i * 3 + k]]] = 1;
    for (let q = 0; q < 2; q++) { const nx = hot.slice(); for (let i = 0; i < n; i++) if (H.has(a[i])) { const x = id[A.idx[i * 3]], y = id[A.idx[i * 3 + 1]], z = id[A.idx[i * 3 + 2]]; if (hot[x] || hot[y] || hot[z]) { keep[i] = 1; nx[x] = nx[y] = nx[z] = 1; } } hot = nx; } return keep;
  }
  function hatLine(A) { const h = A.names.findIndex(n => /Head$/.test(n)), t = A.names.findIndex(n => /HeadTop_End$/.test(n)), y = i => bindOf(A, i)[13]; return y(h) + (y(t) - y(h)) * .70; }

  /* ---------- bones ---------- */
  const inv = m => { const o = new Float32Array(16), a = m, d = a[0] * (a[5] * a[10] - a[9] * a[6]) - a[4] * (a[1] * a[10] - a[9] * a[2]) + a[8] * (a[1] * a[6] - a[5] * a[2]), i = 1 / d; o[0] = (a[5] * a[10] - a[9] * a[6]) * i; o[4] = (a[8] * a[6] - a[4] * a[10]) * i; o[8] = (a[4] * a[9] - a[8] * a[5]) * i; o[1] = (a[9] * a[2] - a[1] * a[10]) * i; o[5] = (a[0] * a[10] - a[8] * a[2]) * i; o[9] = (a[8] * a[1] - a[0] * a[9]) * i; o[2] = (a[1] * a[6] - a[5] * a[2]) * i; o[6] = (a[4] * a[2] - a[0] * a[6]) * i; o[10] = (a[0] * a[5] - a[4] * a[1]) * i;
    for (let k = 0; k < 3; k++) o[12 + k] = -(o[k] * a[12] + o[4 + k] * a[13] + o[8 + k] * a[14]); o[15] = 1; return o; };
  const mm = (a, b) => { const o = new Float32Array(16); S.mul(o, 0, a, 0, b, 0); return o; };
  // where a bone is in the resting person, in the space of the mesh (from the skin itself, so an Armature turn in the file doesn't matter)
  function bindOf(A, node) { A.bnd = A.bnd || {}; if (A.bnd[node]) return A.bnd[node]; const j = Array.prototype.indexOf.call(A.joints, node); if (j < 0) return A.bnd[node] = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); return A.bnd[node] = inv(A.ibm.subarray(j * 16, j * 16 + 16)); }
  function rig(A) {                                                                                 // one look at the body: names, directions, the feet
    if (A.rig) return A.rig; const f = n => A.names.findIndex(x => new RegExp("(^|:)" + n + "$").test(x || "")), r = A.rig = { f, i: {} }; for (const n of ["Hips", "Spine", "Spine1", "Spine2", "Neck", "Head", "HeadTop_End", ...["Left", "Right"].flatMap(s => ["Shoulder", "Arm", "ForeArm", "Hand", "HandMiddle4", "UpLeg", "Leg", "Foot", "ToeBase", "Toe_End"].map(k => s + k))]) r.i[n] = f(n);
    r.kids = A.names.map((_, i) => { const o = [], go = k => { o.push(k); for (let c = 0; c < A.n; c++) if (A.parent[c] === k) go(c); }; go(i); return o; });
    r.pre = new Float32Array(16); { const j = A.joints[0], w = new Float32Array(A.n * 16), t = new Float32Array(16); for (const i of A.order) { const p = A.parent[i]; if (p < 0) S.trs(w, i * 16, A.T, i * 3, A.R, i * 4, A.S, i * 3); else { S.trs(t, 0, A.T, i * 3, A.R, i * 4, A.S, i * 3); S.mul(w, i * 16, w, p * 16, t, 0); } } const m = mm(w.subarray(j * 16, j * 16 + 16), A.ibm.subarray(0, 16)); r.pre = inv(m); }   // rest world -> mesh space
    let lo = 1e9, hi = -1e9; for (let i = 1; i < A.pos.length; i += 3) { lo = Math.min(lo, A.pos[i]); hi = Math.max(hi, A.pos[i]); } r.lo = lo; r.hi = hi; return r;
  }
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  function turn(W, L, pv, ax, ang) { if (Math.abs(ang) < 1e-5) return; const [x, y, z] = ax, c = Math.cos(ang), s = Math.sin(ang), t = 1 - c, R = [t * x * x + c, t * x * y + s * z, t * x * z - s * y, t * x * y - s * z, t * y * y + c, t * y * z + s * x, t * x * z + s * y, t * y * z - s * x, t * z * z + c];
    for (const i of L) { const o = i * 16; for (let k = 0; k < 4; k++) { const q = o + k * 4, a = W[q] - (k === 3 ? pv[0] : 0), b = W[q + 1] - (k === 3 ? pv[1] : 0), d = W[q + 2] - (k === 3 ? pv[2] : 0); W[q] = R[0] * a + R[3] * b + R[6] * d + (k === 3 ? pv[0] : 0); W[q + 1] = R[1] * a + R[4] * b + R[7] * d + (k === 3 ? pv[1] : 0); W[q + 2] = R[2] * a + R[5] * b + R[8] * d + (k === 3 ? pv[2] : 0); } } }
  const at = (W, i) => [W[i * 16 + 12], W[i * 16 + 13], W[i * 16 + 14]];
  function aim(W, r, from, to, dir) { const a = r.i[from], b = r.i[to]; if (a < 0 || b < 0) return; const p = at(W, a), q = at(W, b), u = nrm([q[0] - p[0], q[1] - p[1], q[2] - p[2]]), v = nrm(dir), c = cross(u, v), l = Math.hypot(...c); if (l < 1e-5) return; turn(W, r.kids[a], p, [c[0] / l, c[1] / l, c[2] / l], Math.atan2(l, dot(u, v))); }

  /* ---------- the movements. A body file may bring its own clips (idle, wave, happy, sad, cheer); these are used when it doesn't ---------- */
  const DUR = { wave: 2.6, happy: 2.4, sad: 3.2, cheer: 2.8 };
  const mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const REST = { u: [.20, -1, .02], f: [.08, -1, .26], h: [0, -1, .16] };                               // left arm hanging: upper arm, forearm, hand (the right one is its mirror picture)
  function moves(name, t) {                                                                         // -> how much, both arms, spine, head, how high
    const k = DUR[name] ? sm(t / .35) * sm((DUR[name] - t) / .45) : 0, o = { k, L: REST, R: REST, sp: [0, 0, 0], hd: [0, 0, 0], y: 0 }; if (!k) return o; const s = Math.sin;
    if (name === "wave") { const q = s(t * 9.5) * .34; o.R = { u: [.60, -.50, .42], f: [.14 + q, 1, .22], h: [.10 + q * 1.5, 1, .15] }; o.hd = [0, 0, -.07]; o.sp = [0, 0, .035]; }
    else if (name === "happy") { const b = Math.abs(s(t * 5.2)); o.L = o.R = { u: [.72, -.42, .42], f: [-.18, .85, .62], h: [-.1, 1, .3] }; o.y = b * .045; o.hd = [-.10, s(t * 5.2) * .10, 0]; o.sp = [-.03, 0, s(t * 5.2) * .04]; }
    else if (name === "sad") { o.L = o.R = { u: [.10, -1, .10], f: [-.02, -1, .22], h: [0, -1, .05] }; o.hd = [.42 + s(t * 1.7) * .03, s(t * 1.7) * .10, 0]; o.sp = [.13, 0, 0]; }
    else if (name === "cheer") { const b = Math.max(0, s(t * 6.4)); o.L = { u: [.42, 1, .10], f: [.10, 1, .05 + b * .2], h: [0, 1, 0] }; o.R = { u: [.42, .9, .16], f: [.0, 1, .15 + s(t * 12.8) * .18], h: [0, 1, .05] }; o.y = b * .085; o.hd = [-.16, 0, 0]; o.sp = [-.05, 0, 0]; }
    return o;
  }
  function pose(v, now) {
    const A = v.body, r = rig(A), W = v.W, C = v.cfg, name = v.name, t = v.t, clip = A.clips[name] || (DUR[name] ? null : A.clips.idle), own = !!A.clips[name], T = v.T, R = v.R; T.set(A.T); R.set(A.R); v.S.set(A.S);
    if (clip) { const c = clip, tt = own && DUR[name] ? Math.min(t, c.dur) : v.life % c.dur; for (const q of c.ch) S.sample(q, tt, q.path === 0 ? T : q.path === 1 ? R : v.S, q.node * (q.path === 1 ? 4 : 3)); }
    const b = C.b, gap = [C.sex.sh || 1, C.sex.hp || 1], wide = (n, k) => { const i = r.i[n]; if (i >= 0 && k && k !== 1) { T[i * 3] *= k; } }; wide("LeftShoulder", gap[0]); wide("RightShoulder", gap[0]); wide("LeftUpLeg", gap[1]); wide("RightUpLeg", gap[1]); if (gap[0]) for (const n of ["LeftArm", "RightArm"]) { const i = r.i[n]; if (i >= 0) T[i * 3 + 1] *= gap[0]; }
    for (const i of A.order) { const p = A.parent[i]; if (p < 0) S.trs(W, i * 16, T, i * 3, R, i * 4, v.S, i * 3); else { S.trs(v.m, 0, T, i * 3, R, i * 4, v.S, i * 3); S.mul(W, i * 16, W, p * 16, v.m, 0); } }
    for (let i = 0; i < A.n; i++) { S.mul(v.m, 0, r.pre, 0, W, i * 16); W.set(v.m, i * 16); }                       // into the space of the mesh: Y up, looking along +Z
    if (!clip) { const m = moves(name, t), br = Math.sin(v.life * 1.75), sw = v.film ? Math.sin(v.life * 1.75 + 1) * .5 : Math.sin(v.life * .62), sp = r.i, bend = (n, a) => { const i = sp[n]; if (i < 0) return; const q = at(W, i); turn(W, r.kids[i], q, [1, 0, 0], a[0]); turn(W, r.kids[i], q, [0, 1, 0], a[1]); turn(W, r.kids[i], q, [0, 0, 1], a[2]); }, k = m.k;
      bend("Spine", [m.sp[0] * k * .5, sw * .012, m.sp[2] * k * .5 + sw * .010]); bend("Spine2", [m.sp[0] * k * .5 - br * .010, sw * .014, m.sp[2] * k * .5]); bend("Neck", [m.hd[0] * k * .4, m.hd[1] * k * .4, 0]); bend("Head", [m.hd[0] * k * .6 + br * .006, m.hd[1] * k * .6 - sw * .05 + (v.film ? 0 : Math.sin(v.life * .27) * .04), m.hd[2] * k + sw * .012]);
      for (const [s, g, a] of [["Left", 1, m.L], ["Right", -1, m.R]]) { const d = n => { const x = mix(REST[n], a[n], k); return [x[0] * g, x[1], x[2]]; }, u = d("u"); u[0] += g * br * .006 + sw * .008; aim(W, r, s + "Arm", s + "ForeArm", u); aim(W, r, s + "ForeArm", s + "Hand", d("f")); aim(W, r, s + "Hand", s + "HandMiddle4", d("h")); }
      if (k && m.y) for (let i = 0; i < A.n; i++) W[i * 16 + 13] += m.y * k * (r.hi - r.lo) / 1.75; }
    // breathing (the chest gets a little deeper) and the body shape: only the skin around a bone, never the bones after it
    const br2 = clip ? 0 : (Math.sin(v.life * 1.75) + 1) * .5; for (let i = 0; i < A.n; i++) { const g = r.g || (r.g = A.names.map(GRP)), bn = (r.bn || (r.bn = A.names.map(BONE)))[i], q = b[bn] || b[g[i]] || ONE, s = C.sex[bn] || ONE; let x = q[0] * s[0], z = q[1] * s[1], y = 1; const n = A.names[i] || ""; if (/Spine[12]$/.test(n)) z *= 1 + .022 * br2; if (/Head$/.test(n) && !/Top/.test(n)) { const e = Math.pow(C.h / .96, -.55); x = C.f[0] * e; y = C.f[1] * e; z = C.f[2] * e; } v.K[i * 3] = x; v.K[i * 3 + 1] = y; v.K[i * 3 + 2] = z; v.KB[i * 3] = C.own ? x / q[0] : x; v.KB[i * 3 + 1] = y; v.KB[i * 3 + 2] = C.own ? z / q[1] : z; }
    if(C.cover?.includes("arms")){
      const sleeve = C.c.body==="fem" ? .81 : .76;
      for(const name of ["LeftArm","RightArm","LeftForeArm","RightForeArm"]){
        const i=r.i[name]; if(i<0)continue;
        const scale=name.includes("ForeArm")?(C.c.body==="masc"?.89:sleeve-.08):sleeve;
        v.K[i*3]*=scale; v.K[i*3+2]*=scale;
      }
    }
  }
  const ONE = [1, 1];

  /* ---------- which files an avatar needs ---------- */
  const has = k => LIST && LIST[k];
  function near(page, opt, id) {                                                                    // the options are listed in an order where neighbours look alike: the closest one that has a file
    const key = o => page === "face" ? "face/" + opt + "-" + o : page + "/" + o; if (has(key(id))) return key(id); const L = (AV_OPTIONS[opt] || []).map(x => x[0]).filter(o => !EMPTY[o]), i = L.indexOf(id); let best = null, bd = 1e9; L.forEach((o, k) => { if (has(key(o))) { const d = Math.abs(k - (i < 0 ? 0 : i)); if (d < bd) { bd = d; best = key(o); } } }); return best;
  }
// The pier collection. Print the design on the rest mesh before skinning,
// so the seams move with the elbows, knees and feet. Both renderers share this.
const piers515=new Map([["Pinchy Crab Cap","hat","cap","dc4727 ffc445 fff8da 482438","crab",0],["Crab Shack Baseball Jersey","top","jersey","dc4727 ffc445 fff8da 482438","crab",1],["Dockhand Drawstrings","bottom","shorts","dc4727 ffc445 fff8da 482438","crab",2],["Hot Butter Skaters","shoes","skate","dc4727 ffc445 fff8da 482438","crab",3],["Butter Me Up Bucket","hat","bucket","dc4727 ffc445 fff8da 482438","crab",4],["Jellyfish Bucket Hat","hat","bucket","7424b2 54eaff ff88fa 2c175b","jelly",5],["Jelly Jam Windbreaker","top","zipup","7424b2 54eaff ff88fa 2c175b","jelly",6],["Ultraviolet Track Pants","bottom","track","7424b2 54eaff ff88fa 2c175b","jelly",7],["Moon Jelly Runners","shoes","runners","7424b2 54eaff ff88fa 2c175b","jelly",8],["Deep Disco Visor","glasses","visor","7424b2 54eaff ff88fa 2c175b","jelly",9],["Extra Cheese Chef Hat","hat","chef","e94b39 ffb831 fff2cd 65292a","pizza",10],["Slice Club Hoodie","top","hoodie","e94b39 ffb831 fff2cd 65292a","pizza",11],["Pizza Party Shorts","bottom","bball","e94b39 ffb831 fff2cd 65292a","pizza",12],["Pepperoni High Tops","shoes","hightops","e94b39 ffb831 fff2cd 65292a","pizza",13],["Order Up Overcoat","top","flannel","e94b39 ffb831 fff2cd 65292a","pizza",14],["Rubber Duck Crown","hat","cap","ffc531 ff7423 fffbd4 205f91","duck",15],["Duck Patrol Raincoat","top","puffer","ffc531 ff7423 fffbd4 205f91","duck",16],["Puddle Jumpers","bottom","cargo","ffc531 ff7423 fffbd4 205f91","duck",17],["Quack Pack Boots","shoes","boots","ffc531 ff7423 fffbd4 205f91","duck",18],["Floatie Fleece","top","sweater","ffc531 ff7423 fffbd4 205f91","duck",19],["Midnight Bat Beanie","hat","beanie","342f66 ff60a1 ad99ff 170f2a","bat",20],["After Hours Biker","top","leather","342f66 ff60a1 ad99ff 170f2a","bat",21],["Night Shift Jeans","bottom","ripped","342f66 ff60a1 ad99ff 170f2a","bat",22],["Batwing Platforms","shoes","platform","342f66 ff60a1 ad99ff 170f2a","bat",23],["Moonlight Cat Eyes","glasses","catseye","342f66 ff60a1 ad99ff 170f2a","bat",24],["Shark Bite Snapback","hat","snapback","1679aa 53f5da f8f6d5 11304e","shark",25],["Great White Lifeguard Tee","top","tee","1679aa 53f5da f8f6d5 11304e","shark",26],["Riptide Board Shorts","bottom","shorts","1679aa 53f5da f8f6d5 11304e","shark",27],["Shark Tooth Clogs","shoes","clogs","1679aa 53f5da f8f6d5 11304e","shark",28],["Sea Patrol Fleece","top","hoodie","1679aa 53f5da f8f6d5 11304e","shark",29],["Coconut Cabana","hat","fedora","137b75 ffd767 ff93b1 123c50","palm",30],["Palm Royale Resort Shirt","top","polo","137b75 ffd767 ff93b1 123c50","palm",31],["Cabana Stripe Chinos","bottom","chinos","137b75 ffd767 ff93b1 123c50","palm",32],["Lagoon Loafers","shoes","loafers","137b75 ffd767 ff93b1 123c50","palm",33],["Pina Colada Fedora","hat","fedora","137b75 ffd767 ff93b1 123c50","palm",34],["Storm Chaser Headset","hat","headset","25375f f7dd20 68e4ff 13152b","bolt",35],["Thunder Run Racing Jacket","top","jacket","25375f f7dd20 68e4ff 13152b","bolt",36],["Voltage Joggers","bottom","joggers","25375f f7dd20 68e4ff 13152b","bolt",37],["Flashpoint Trainers","shoes","lightup","25375f f7dd20 68e4ff 13152b","bolt",38],["Speed Trap Shades","glasses","sport","25375f f7dd20 68e4ff 13152b","bolt",39],["Orbiting Saturn Halo","hat","halo","5624a0 49e8de fdba65 14124a","planet",40],["Cosmic Flight Bomber","top","puffer","5624a0 49e8de fdba65 14124a","planet",41],["Starfield Cargos","bottom","cargo","5624a0 49e8de fdba65 14124a","planet",42],["Zero Gravity Boots","shoes","combat","5624a0 49e8de fdba65 14124a","planet",43],["Astronaut Bucket","hat","bucket","5624a0 49e8de fdba65 14124a","planet",44],["Maraschino Beret","hat","beret","fa5085 80f5dd fff6ef 842f69","cherry",45],["Cherry Bomb Varsity","top","jacket","fa5085 80f5dd fff6ef 842f69","cherry",46],["Soda Pop Skirt","bottom","skirt","fa5085 80f5dd fff6ef 842f69","cherry",47],["Bubblegum Platforms","shoes","platform","fa5085 80f5dd fff6ef 842f69","cherry",48],["Sugar Heart Shades","glasses","heart","fa5085 80f5dd fff6ef 842f69","cherry",49],["Sunset Sheriff Stetson","hat","cowboy","ad4433 fbb741 fff0b8 532741","sun",50],["Desert Sun Denim","top","denim","ad4433 fbb741 fff0b8 532741","sun",51],["Painted Canyon Jeans","bottom","jeans","ad4433 fbb741 fff0b8 532741","sun",52],["High Noon Spurs","shoes","cowboy","ad4433 fbb741 fff0b8 532741","sun",53],["Gilded Outlaw Vest","top","vneck","ad4433 fbb741 fff0b8 532741","sun",54],["Fly Agaric Bonnet","hat","beanie","168760 ff704d fdf1a0 123935","mushroom",55],["Forest Sprite Sweater","top","sweater","168760 ff704d fdf1a0 123935","mushroom",56],["Wild Fern Baggy Jeans","bottom","baggy","168760 ff704d fdf1a0 123935","mushroom",57],["Toadstool Stompers","shoes","combat","168760 ff704d fdf1a0 123935","mushroom",58],["Tiny Frog Friend","hat","backcap","168760 ff704d fdf1a0 123935","mushroom",59],["Ghost Captain Tricorn","hat","fedora","21385a f5b638 edebe3 0e1026","skull",60],["Blackwater Officer Coat","top","suit","21385a f5b638 edebe3 0e1026","skull",61],["Ghost Ship Pinstripes","bottom","chinos","21385a f5b638 edebe3 0e1026","skull",62],["Davy Jones Dress Boots","shoes","chelsea","21385a f5b638 edebe3 0e1026","skull",63],["Gold Doubloon Monocle","glasses","monocle","21385a f5b638 edebe3 0e1026","skull",64],["Glacier Horns","hat","viking","1874ae 49f6fc e1faff 203967","ice",65],["Iceberg Expedition Coat","top","puffer","1874ae 49f6fc e1faff 203967","ice",66],["Snowdrift Pants","bottom","sweats","1874ae 49f6fc e1faff 203967","ice",67],["Permafrost High Tops","shoes","hightops","1874ae 49f6fc e1faff 203967","ice",68],["Frost Festival Crown","hat","crown","1874ae 49f6fc e1faff 203967","ice",69],["Sunwing Diadem","hat","crown","be2637 ff8a23 fff188 3c173f","bird",70],["Emberwing Jacket","top","leather","be2637 ff8a23 fff188 3c173f","bird",71],["Cinder Trail Pants","bottom","track","be2637 ff8a23 fff188 3c173f","bird",72],["Solar Flare Sneakers","shoes","sneakers","be2637 ff8a23 fff188 3c173f","bird",73],["Firebird Flight Suit","top","zipup","be2637 ff8a23 fff188 3c173f","bird",74]].map(([name,slot,key,palette,theme,id])=>[name,{name,slot,key,palette,theme,id}]));
const pierMeshes515=new WeakMap();
function thread515(a,d){
 let cache=pierMeshes515.get(a);
 if(!cache)pierMeshes515.set(a,cache=new Map());
 if(cache.has(d.id))return cache.get(d.id);
 const hat=d.slot==='hat',legs=d.slot==='bottom',shoe=d.slot==='shoes',top=d.slot==='top',glass=d.slot==='glasses';
 const img=document.createElement('canvas');img.width=img.height=top||legs?256:128;
 const g=img.getContext('2d'),C=d.palette.split(' ').map(x=>'#'+x); C.push('#fff5d4','#160f23','#ffffff');
 g.scale(img.width/256,img.height/256);g.lineCap='round';g.lineJoin='round';
 const tone=k=>typeof k==='number'?C[k]:k;
 function plate(x,y,w,h,k){g.fillStyle=tone(k);g.fillRect(x,y,w,h)}
 function dot(x,y,r,k,ry=r){g.beginPath();g.ellipse(x,y,r,ry,0,0,Math.PI*2);g.fillStyle=tone(k);g.fill()}
 function line(k,w,...v){
  g.beginPath();for(let i=0;i<v.length;i+=2)g[i?'lineTo':'moveTo'](v[i],v[i+1]);
  if(!w){g.closePath();g.fillStyle=tone(k);g.fill()}else{g.strokeStyle=tone(k);g.lineWidth=w;g.stroke()}
 }
 function rays(x,y,r,k,n=4,a=0,b=.42){const v=[];for(let j=0;j<2*n;j++){const t=a+j*Math.PI/n,s=j%2?r*b:r;v.push(x+s*Math.sin(t),y-s*Math.cos(t))}line(k,0,...v)}
 function gradient(from,to,h=225){const f=g.createLinearGradient(0,0,0,h);f.addColorStop(0,tone(from));f.addColorStop(1,tone(to));return f}
 const draw=(x,y,s,member=d.theme)=>{
  g.save();g.translate(x,y);g.scale(s,s);
  const eyes=(k=3,y=-1)=>{for(const i of [-1,1])dot(6*i,y,2.35,k,3)};
  switch(member){
   case 'crab':
    for(const i of [-1,1]){
     line(1,4,9*i,4,19*i,0,22*i,-7);line(2,0,18*i,1,15*i,-12,22*i,-7,25*i,-16,30*i,-6,27*i,0);
     for(let j=0;j<3;j++)line(2,2.5,9*i,4+j*2,(18-j*2)*i,5+j*3,(21-j*2)*i,9+j*3)
    }
    dot(0,4,15,1,9);for(const i of [-1,1])dot(i*6,-2,4,6);eyes(3,-2);break;
   case 'jelly':
    for(let i=-2;i<=2;i++)line(i%2?2:1,4,i*7,0,i*7-2,7,i*7+1,13,i*7-1,17+3*(i%2));
    dot(0,-5,19,1,16);dot(-6,-11,7,6,3);eyes(0);break;
   case 'pizza':
    line(1,0,-20,-14,20,-14,1,23);line(2,8,-20,-15,20,-15);
    for(const [x,y] of [[-8,-6],[6,-6],[1,5]])dot(x,y,4,0);break;
   case 'duck':
    dot(0,7,19,1,11);dot(8,-8,11,1);dot(19,-6,8,0,4);dot(12,-11,2.6,5);dot(-4,6,11,2,6);break;
   case 'bat':
    line(2,0,-27,1,-25,-14,-13,-8,-8,-4,-6,-16,0,-9,6,-16,8,-4,14,-9,25,-14,27,1,18,0,18,8,8,6,0,19,-8,6,-18,8,-18,0);eyes(3);break;
   case 'shark':
    line(1,0,-22,5,-10,-1,-17,-21,-6,-17,6,-6,14,-1,25,5,13,10,-8,9);
    for(let i=-2;i<3;i++)line(2,3,-23,13+i*0,-17,10,-7,14,2,10,11,14,21,10);
    dot(11,1,1.7,5);break;
   case 'palm':
    dot(0,0,21,2);plate(-21,2,42,3,3);plate(-19,11,38,3,3);
    line(3,4,-6,18,-2,6,-3,-6);
    for(const i of [-1,1]){line(3,0,-3,-6,6*i,-12,16*i,-10,18*i,-5,9*i,-8);line(3,0,-3,-6,7*i,-5,13*i,4,4*i,-1)}break;
   case 'bolt':line(1,0,0,-24,17,-24,4,-4,13,-4,-12,25,-6,4,-16,4);break;
   case 'planet':
    dot(0,0,16,1);dot(-6,-6,4,4);g.rotate(-.45);g.beginPath();g.ellipse(0,0,26,6,0,0,Math.PI*2);g.lineWidth=3;g.strokeStyle=C[2];g.stroke();break;
   case 'cherry':
    line(1,3,-9,7,2,-16,10,6);line(1,0,1,-12,7,-20,22,-19,14,-11);for(const i of [-1,1]){dot(10*i,8,9,'#fe3448');dot(10*i-2,5,3,6)}break;
   case 'sun':
    rays(0,0,23,1,9,0,.64);dot(0,0,12,3);dot(0,0,9,2);break;
   case 'mushroom':
    dot(0,6,9,2,14);dot(0,-6,20,1,12);
    for(const [x,y] of [[-12,-4],[0,-11],[12,-4]])dot(x,y,4,2);break;
   case 'skull':
    line(1,4,-17,17,17,-11);line(1,4,17,17,-17,-11);
    dot(0,-4,15,2,14);plate(-8,3,16,11,2);for(const i of [-1,1]){dot(i*6,-3,4,3,5);plate(i*3,10,1.6,5,3)}break;
   case 'ice':
    for(let i=0;i<6;i++){g.rotate(Math.PI/3);line(2,3,0,0,0,-22);line(1,3,-6,-17,0,-11,6,-17)}dot(0,0,5,6);break;
   case 'bird':
    for(const i of [-1,1])line(1,0,0,4,5*i,-5,25*i,-18,17*i,-3,21*i,-3,11*i,6,4*i,10,8*i,20,0,15);
    line(2,0,0,13,-6,-10,1,-14,8,-10,4,-9);break;
  }
  g.restore()
 };
 const flavor=d.id%5,vary=Math.floor(d.id/5)%5;
 plate(0,0,256,256,gradient(0,3));
 if(top){
  // Sleeve braid, waist ribbing and embroidered chest/back crests.
  for(const x of [0,192]){plate(x,39,64,162,d.id%2?3:0);for(let i=0;i<3;i++)plate(x,60+i*10,64,4,i===1?2:1)}
  if(vary===0){for(let j=0;j<13;j++)plate(68+j*10,12,1.4,198,2)}
  if(vary===1){for(const k of [1,2])line(k,7,58,76+11*k,128,127+11*k,199,76+11*k)}
  if(vary===2){for(let y=42;y<211;y+=23)for(let x=77;x<185;x+=22)rays(x+(y%2?8:0),y,3.5,2)}
  if(vary===3){line(1,15,66,167,190,48);line(2,5,66,181,190,62)}
  if(vary===4){for(let x=65;x<191;x+=12)for(let y=61;y<185;y+=12)if(((x-65)/12+(y-61)/12)%2===0)plate(x,y,12,12,3)}
  for(const x of [74,180])plate(x,30,2,168,1);
  for(const y of [197,205,211])plate(0,y,256,y===205?5:2,y===205?1:2);
  plate(0,10,256,14,1);
  const zipper=['suit','puffer','jacket','zipup','leather','denim','flannel'].includes(d.key);
  if(zipper){plate(124,17,8,185,3);plate(127,17,2,185,1);for(let i=0;i<7;i++)dot(122,37+24*i,2.2,2)}
  const x=zipper?153:128,r=zipper?21:36;
  dot(x,90,r+2,3);dot(x,90,r,1);dot(x,90,r-2,3);draw(x,90,r/29);
  if(zipper){plate(88,84,19,7,2);plate(88,94,19,3,1)}
  for(const x of [38,218])draw(x,108,.7);
 }else if(legs){
  plate(0,148,256,107,gradient(0,3,218));
  for(const i of [-1,1]){
   const x=128+i*54;
   for(let j=0;j<3;j++)plate(128+i*(82+j*8)-2,0,j===0?6:3,236,j===1?2:1);
   if(vary===0){for(let j=0;j<4;j++)plate(x-27+j*16,0,2,222,1)}
   if(vary===1){for(let j=0;j<5;j++)line(j%2?2:1,3,x-31,70+29*j,x,89+29*j,x+31,70+29*j)}
   if(vary===2)for(let j=0;j<6;j++)rays(x+9*(j%3),97+j*21,7,1,4);
   if(vary===3){for(let j=0;j<5;j++)plate(x-40+19*j,98+8*j,13,11,2)}
   if(vary===4)for(let j=1;j<12;j++)plate(x-32,20+j*17,64,2,3);
   dot(x,64,24,1);dot(x,64,21,3);draw(x,64,.72)
  }
  plate(0,0,256,25,3);plate(0,25,256,4,1);plate(0,204,256,8,1);plate(0,216,256,3,2)
 }else if(shoe){
  plate(0,0,256,255,gradient(0,3));
  for(let j=0;j<4;j++)line(j%2===0?2:1,8,16,98+j*20,99,130+j*18,216,106+j*14);
  line(1,12,86,68,97,113,165,149,226,129);line(2,10,45,176,69,146,100,168,144,134);
  plate(0,184,256,9,1);plate(0,193,256,21,2);plate(0,214,256,36,3);
  for(let j=0;j<8;j++)plate(j*35,195,22,9,j%2?1:0);
  dot(74,138,37,3);dot(74,138,34,1);dot(74,138,30,3);draw(74,138,1.02)
 }else if(glass){
  plate(0,0,256,256,gradient(2,3,160));plate(0,76,256,15,1);
  for(const x of [0,132]){line(6,6,x+8,133,x+52,87);line(1,3,x+23,133,x+67,87);rays(x+85,109,15,2);rays(x+96,97,7,6)}
 }else{
  for(let i=0;i<3;i++)plate(0,139+i*6,256,4,[1,2,1][i]);dot(128,116,23,1);dot(128,116,21,3);draw(128,116,.73);
 }
 // Reserve a strip for solid hardware, beaks, pearls and jewels.
 for(let j=0;j<C.length;j++)plate(32*j,242,32,14,j);
 const pos=Array.from(a.pos),nrm=Array.from(a.nrm),idx=Array.from(a.idx),uv=[];
 for(let j=0;j<pos.length;j+=3){
  const [x,y,z]=[pos[j],pos[j+1],pos[j+2]];
  const u=shoe?(z+.10)*816:128+x*(top?326:glass?1000:hat?580:490);
  const v=shoe?228-y*820:top?(1.57-y)*351:legs?(1.065-y)*217:glass?196-y*879:226-y*520;
  uv.push(Math.max(1,Math.min(254,u))/256,Math.max(1,Math.min(235,v))/256)
 }
 if(hat)crown515(d,pos,nrm,idx,uv);
 const out={...a,url:''+(a.url||'pier')+'#'+d.id,pos:new Float32Array(pos),nrm:new Float32Array(nrm),idx:new Uint16Array(idx),uv:new Float32Array(uv),img,mask:null,area:null,g:null};
 cache.set(d.id,out);
 return out
}

// Small hard-surface attachments, in the same head-bone space as the base hat.
// Use closed rings and smooth normals, never flat cards pointing at the camera.
function crown515(d,P,N,I,U){
 const {sin,cos,PI,hypot}=Math;
 function vertex(x,y,z,a,b,c,t){
  const i=P.length/3,s=hypot(a,b,c)||1;
  P.push(x*.001,y*.001,z*.001);N.push(a/s,b/s,c/s);
  U.push((t*32+16)/256,.975);return i
 }
 function link(a,b,c,e){I.push(a,b,c,b,e,c)}
 function ball(k,x,y,z,w,h=w,v=w,n=10){
  const first=P.length/3;
  for(let j=0;j<=6;j++)for(let i=0;i<n;i++){
   const a=i*2*PI/n,b=(j/6-.5)*PI,l=cos(b)*sin(a),m=sin(b),r=cos(a)*cos(b);
   const q=vertex(x+l*w,y+m*h,z+r*v,l/w,m/h,r/v,k);
   if(j){const next=i==n-1?q+1-n:q+1;link(q-n,next-n,q,next)}
  }
 }
 function spike(k,x,y,z,r,X,Y,Z,R=.6,n=8){
  const a=X-x,b=Y-y,c=Z-z,s=hypot(a,b,c)||1;
  const l=hypot(a,b),e=l===0?1:b/l,f=l===0?0:-a/l;
  const h=-c*f/s,g=c*e/s,j=(a*f-b*e)/s;
  const start=P.length/3;
  for(let i=0;i<n;i++){
   const u=i*2*PI/n,A=e*cos(u)+h*sin(u),B=f*cos(u)+g*sin(u),C=j*sin(u);
   for(const [x0,y0,z0,r0] of [[x,y,z,r],[X,Y,Z,R]])vertex(x0+r0*A,y0+r0*B,z0+r0*C,A,B,C,k);
   const q=start+i*2,m=start+((i+1)%n)*2;link(q,m,q+1,m+1)
  }
 }
 const both=fn=>{fn(1);fn(-1)};
 const eye=(x,y,z,r=12)=>{ball(6,x,y,z,r);ball(5,x,y,z+r*.6,r*.69);ball(6,x-2,y+3,z+r*1.19,r*.24)};
 const point=(x,y,z,r,k=1)=>{spike(k,x,y,z,r,x,y+r*1.7,z);spike(k,x,y,z,r,x,y-r*1.2,z)};
 const palm=(x,z)=>{
  spike(3,x,230,z,9,x+12,330,z+12,6);
  for(let i=0;i<6;i++){const a=i*PI/3;spike(0,x+12,329,z+12,16,x+12+cos(a)*72,302+23*(i%2),z+sin(a)*60)}
  for(let i=-1;i<2;i++)ball(1,x+12+i*12,316,z+24,9)
 };
 const bat=(i,k=0)=>{
  spike(k,i*87,215,10,20,i*192,312,-22);
  spike(k,i*114,236,0,32,i*193,250,-23);spike(k,i*118,217,2,18,i*171,199,-18);
  spike(1,i*112,233,16,7,i*179,294,-5)
 };
 switch(d.id){
  case 0:
   both(i=>{spike(0,38*i,229,76,12,45*i,273,76,8);eye(45*i,275,82,18);
    spike(0,83*i,186,-15,20,148*i,215,-19,13);ball(0,157*i,231,-18,28,24,16);
    spike(0,i*144,232,-18,18,i*129,275,-16);spike(0,i*170,231,-18,17,i*174,283,-15);
    for(let j=0;j<3;j++)spike(0,i*96,180,-52+j*35,11,i*154,165,-84+j*50)
   });break;
  case 4:ball(1,0,268,0,81,29,66);for(let i=-2;i<3;i++)ball(1,39*i,245,70,17,22+12*(i%2),26);break;
  case 5:ball(1,0,246,0,115,70,119,16);both(i=>{eye(i*43,256,106);for(let j=-2;j<3;j++){let h=94+25*(j%2);spike(j%2?2:1,i*141,156,j*31,8,i*147,h,j*32,8);ball(1,i*147,h,j*32,10)}});break;
  case 10:for(let j=0;j<6;j++)ball(0,84*sin(j*PI/3),327,86*cos(j*PI/3),27,18,26);ball(1,0,375,0,41,13,43);break;
  case 15:ball(0,0,258,-18,87,62,83);ball(0,0,310,46,61,54,56);ball(1,0,298,99,40,12,28);
   both(i=>{eye(23*i,321,94,10);ball(0,84*i,244,0,30,24,52)});break;
  case 20:both(i=>{bat(i);spike(3,53*i,235,38,38,77*i,329,30);eye(i*40,210,106)});break;
  case 25:spike(0,0,241,0,45,0,346,-65);both(i=>{ball(5,i*60,217,93,9);spike(0,i*98,194,-10,29,i*187,158,-58);for(let j=0;j<4;j++)spike(6,i*(12+j*25),164,148-j*13,12,i*(12+j*25),140,150-j*13)});break;
  case 30:palm(12,-20);ball(2,-60,271,28,32);break;
  case 34:ball(1,0,302,-15,51,63,54);for(let i=-2;i<=2;i++)spike(0,0,342,-21,19,22*i,413-10*Math.abs(i),i*3);
   spike(2,34,260,25,6,84,371,34,6);break;
  case 35:both(i=>{spike(1,126*i,128,12,20,172*i,231,1);spike(1,146*i,174,9,14,205*i,194,-5)});break;
  case 40:ball(0,0,314,0,79,81,80,14);for(let j=0;j<6;j++)ball(j%2?1:2,sin(j*PI/3)*153,311+j*4,145*cos(j*PI/3),j%2?12:20);break;
  case 44:spike(1,79,235,10,6,98,335,12,5);ball(2,99,338,12,17);both(i=>ball(1,i*130,157,0,29,32,30));break;
  case 45:both(i=>{ball(0,i*36,306,0,34);spike(1,i*36,316,0,4,0,370,0,3)});spike(1,1,366,0,16,67,379,11);break;
  case 50:both(i=>{spike(2,i*134,182,4,17,i*166,264,-29);point(i*93,185,123,14)});point(0,188,128,24);break;
  case 55:ball(1,0,251,0,162,96,164,18);for(let i=0;i<9;i++)ball(2,125*cos(i*.698),294,126*sin(i*.698),24,13,24);ball(2,0,341,15,36,10,36);break;
  case 59:ball(0,0,265,3,81,46,75);both(i=>{ball(0,38*i,301,20,34);eye(i*38,308,43,17);ball(0,i*76,244,11,24,16,43)});break;
  case 60:both(i=>{spike(3,i*129,178,30,42,i*183,264,-77);spike(1,i*124,197,96,8,i*166,242,-23,4)});
   for(let j=0;j<3;j++)spike(j%2?2:1,81,218,-54,21,160+j*15,372-j*32,-112);
   break;
  case 65:case 69:for(let j=-3;j<=3;j++){const a=j*.43,h=(d.id===69?326:286)+24*(j%2===0);
     spike(j%2?2:1,126*sin(a),201,132*cos(a),27,151*sin(a),h,146*cos(a));point(131*sin(a),213,137*cos(a),11,0)}break;
  case 70:both(i=>{for(let j=0;j<5;j++)spike(j%2?2:1,i*92,193,25-j*22,21,i*(175+j*6),354-j*21,-19-j*32);point(53*i,211,121,17)});point(0,224,143,33,2);break
 }
}


  function plan(av) {
    const c = avFix(av || AV_DEFAULT), out = {}, wear = (av && av.wear) || {}; const shape = "body/" + c.body + "-" + c.build, L = Object.keys(LIST).filter(k => k.startsWith("body/")), bodies = [...new Set(["body/" + c.body, ...AV_OPTIONS.body.map(x => "body/" + x[0]), ...L])].filter(has), body = bodies[0];    // a body made for this shape (body/fem-curvy) comes first; without one the usual body is shaped by its bones
    for (const [page, opt] of PAGES) { const id = c[opt]; if (!id || EMPTY[id]) continue; const k = near(page, opt, id); if (k) out[page === "face" ? "face/" + opt : page] = k; }
    if(hairChoices.some(([id])=>id===c.hair))delete out.hair;
    if(['smile','neutral','grin','laugh','teeth','smirk','frown','open','pout'].includes(c.mouth)&&has('face/mouth-smile'))out['face/mouth']='face/mouth-smile';
    for (const slot in wear) { if (!wear[slot]) continue;
     const item=piers515.get(wear[slot]);
     if(item?.slot===slot&&has(slot+'/'+item.key)){out[slot]=slot+'/'+item.key;continue} const k = "premium/" + slug(wear[slot]), e = has(k); if (e) out[e.slot || slot] = k; else if (!out[slot] && AV_OPTIONS[slot]) { const n = near(slot, slot, (AV_OPTIONS[slot][1] || [])[0]); if (n) out[slot] = n; } }    // an accessory without a file yet: the nearest free one of that place
    if (out["face/eyes"] && has("face/eyes-closed")) out["face/closed"] = "face/eyes-closed"; for (const k in out) if (has(out[k] + "-" + c.body)) out[k] += "-" + c.body;                         // a file made for this body type (top/hoodie-fem) comes first
    return { c, body, bodies, shape, parts: out };
  }
  const hex = h => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ""); const n = m ? parseInt(m[1], 16) : 0xffffff; return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }, W1 = [1, 1, 1];
  function tints(slot, k, e, c) {
    const one0 = q => q === "lips" ? (AV_LIPS[c.lips] ? hex(AV_LIPS[c.lips]) : mix(hex(c.skin), [.71, .31, .35], .42)) : hex(q in AV_DEFAULT ? c[q] : q);
    const own = q => q in AV_DEFAULT && /^#/.test(c[q]) ? hex(c[q]) : hex(q); if (e.color) return [own(e.color), own(e.color2 || e.color)]; if (k.startsWith("premium/")) { const a = e.tint ? one0(e.tint) : W1; return [a, e.accent ? one0(e.accent) : e.color2 ? own(e.color2) : e.tint ? a : W1]; } const T = TINT[slot] || TINT[slot.split("/")[0]] || [], one = one0;
    if (slot === "face/closed") return [hex(c.skin), hex(c.skin)]; const a = e.tint ? one(e.tint) : T[0] ? one(T[0]) : W1; return [a, e.accent ? one(e.accent) : e.color2 ? own(e.color2) : T[1] ? one(T[1]) : a];
  }
  const BELOW = ["bottom", "shoes", "watch", "bracelet"];
  async function dress(v, av, pri, signal) {
    await list(signal); signal?.throwIfAborted(); const my = v.run = (v.run || 0) + 1, p = plan(av); if (v.pic) BELOW.forEach(k => delete p.parts[k]); if (!p.body) throw new Error("no body"); const need = Object.entries(p.parts);
    const get = (k, x) => { signal?.throwIfAborted(); const e = LIST[k]; return file(e.file || k + ".glb", !!e.skin || k.startsWith("body/"), pri + x, signal); };
    let B = null, bad = null; for (const k of p.bodies) try { B = await get(k, 5); p.body = k; break; } catch (e) { bad = e; } if (!B) throw bad;
    const load1 = async ([slot, k]) => { const s0 = slot.split("/"), page = s0[0], opt = s0[1] || page; try { return [slot, k, await get(k, CORE.test(k) ? 3 : 1)]; } catch (e) {                      // broken or missing file: once more with the nearest other one
        const bt = new RegExp("-" + p.c.body + "$"), L = (bt.test(k) ? [k.replace(bt, "")] : []).concat((AV_OPTIONS[opt] || []).map(x => page === "face" ? "face/" + opt + "-" + x[0] : page + "/" + x[0])).filter(q => q !== k && has(q)); for (const q of L) try { return [slot, q, await get(q, 1)]; } catch (z) {} return null; } };
    const core = need.filter(([s]) => CORE.test(s + "/")), rest = need.filter(([s]) => !CORE.test(s + "/")); const put = L => { signal?.throwIfAborted(); if (v.run !== my || v.dead) return false; const c = p.c; v.cfg = { c, b: BUILD[c.build] || {}, f: FACE[c.face] || FACE.oval, sex: SEX[c.body] || {}, h: .96 * c.height * ((SEX[c.body] || {}).h || 1), parts: L.filter(Boolean).map(([slot, k, A]) => { const e = Object.assign({}, LIST[k], (LIST[k].on || {})[c.body], (LIST[k].on || {})[p.body.slice(5)]); return { slot, k, A, e, t: tints(slot, k, e, c), shine: e.shine != null ? e.shine : k.startsWith("premium/") ? (SHINE[slot] || .3) : SHINE[slot] || 0 }; }) };
      v.cfg.eb = LIST[p.body]; v.cfg.own = false; v.cfg.skin = hex(c.skin); if (v.body !== B) { v.body = B; v.W = new Float32Array(B.n * 16); v.T = new Float32Array(B.T); v.R = new Float32Array(B.R); v.S = new Float32Array(B.S); v.K = new Float32Array(B.n * 3).fill(1); v.KB = new Float32Array(B.n * 3).fill(1); v.m = new Float32Array(16); } const on = v.cfg.parts;
      for(const x of on){
       const d=piers515.get(av?.wear?.[x.slot]);
       if(!d||x.slot!==d.slot)continue;
       x.A=thread515(x.A,d);x.t=[W1,W1];x.shine=x.slot==='glasses'?.44:.08;
       x.e={...x.e,twoSided:x.slot==='hat'||x.e.twoSided};x.pierId=d.id;
      }
      for(const piece of on){
       if(piece.slot!=='shoes'||!piece.A.skin||!/sneaker|runner|hightop|high-top|lightup|flame-walker|skate/.test(piece.k))continue;
       const A=piece.A,p=A.pos.slice();
       let high=0,lo=Infinity;
       for(let i=1;i<p.length;i+=3){high=Math.max(high,p[i]);lo=Math.min(lo,p[i])}
       for(let i=0;i<p.length;i+=3){
        const h=p[i+1]-lo;
        const ankle=Math.sign(p[i])*.106;
        const cuff=Math.max(0,Math.min(1,(h-.116)/.072));
        p[i]=ankle+(p[i]-ankle)*(1-.205*cuff);
        p[i+2]*=1-.16*cuff;
        p[i]=ankle+(p[i]-ankle)*.85;
        p[i+1]=lo+h*.92-Math.max(0,h-.083)*Math.max(0,(high-lo-.147)/(high-lo-.083||1))*.94;
        p[i+2]*=.944
       }
       piece.A={...A,pos:p};
      }
      v.cfg.hide = [...new Set(on.flatMap(x => x.e.hides || []))].sort(); v.cfg.cover = [...new Set(on.filter(x => !v.cfg.hide.includes(x.slot)).flatMap(x => x.e.covers || []))].sort(); v.cfg.left = c.wrist !== "right";
      shapeHair(v.cfg);refineFace(v.cfg);
      v.dirty = true; return true; };
    const a = await Promise.all(core.map(load1)); if (!put(a)) return false; if (v.shown) v.shown(); if (rest.length) { const b = await Promise.all(rest.map(load1)); if (!put(a.concat(b))) return false; } return true;
  }

  /* ---------- drawing one avatar ---------- */
  const B84 = new Float32Array(84 * 4), MT = new Float32Array(16);
  function joints(v, A) {                                                                           // the bones of the body under the skin of this part: same names, the part's own rest pose
    const B = v.body, W = v.W, K = A === B ? v.KB : v.K, nj = A.joints.length, M = A.map && A.map.B === B ? A.map.m : (A.map = { B, m: Array.from(A.joints, j => { const n = (A.names[j] || "").replace(/^.*:/, ""); const i = rig(B).f(n); return i < 0 ? rig(B).i.Hips : i; }) }).m;
    for (let j = 0; j < Math.min(28, nj); j++) { const i = M[j]; for (let c = 0; c < 4; c++) { const k = c < 3 ? K[i * 3 + c] : 1; for (let r = 0; r < 4; r++) MT[c * 4 + r] = W[i * 16 + c * 4 + r] * k; } S.mul(v.m, 0, MT, 0, A.ibm, j * 16); const m = v.m, o = j * 12; for (let r = 0; r < 3; r++) { B84[o + r * 4] = m[r]; B84[o + r * 4 + 1] = m[4 + r]; B84[o + r * 4 + 2] = m[8 + r]; B84[o + r * 4 + 3] = m[12 + r]; } }
    return B84.subarray(0, Math.min(28, nj) * 12);
  }
  function local(e) { const d = Math.PI / 180, [x, y, z] = (e.rot || [0, 0, 0]).map(q => q * d), cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z), s = Array.isArray(e.size) ? e.size : [e.size || 1, e.size || 1, e.size || 1], p = e.pos || [0, 0, 0];       // R = Rz * Ry * Rx: x is applied first
    return new Float32Array([cz * cy * s[0], sz * cy * s[0], -sy * s[0], 0, (cz * sy * sx - sz * cx) * s[1], (sz * sy * sx + cz * cx) * s[1], cy * sx * s[1], 0, (cz * sy * cx + sz * sx) * s[2], (sz * sy * cx - cz * sx) * s[2], cy * cx * s[2], 0, p[0], p[1], p[2], 1]); }
  function seat(v, x) {                                                                             // a hard part on its bone; on the other wrist it is the mirror picture of the place, not of the part
    const B = v.body, r = rig(B), n = x.e.bone || "Head", other = x.e.mirror && !v.cfg.left && (x.slot === "watch"), wr = x.e.mirror && x.slot === "bracelet" && v.cfg.left && v.cfg.parts.some(q => q.slot === "watch"), mir = other || wr, i = r.f(mir ? x.e.mirror : n); if (i < 0) return null; const key = B.url + mir; let L = x.L && x.Lk === key ? x.L : null;
    if (!L) { L = local(x.e); if (mir) { const a = mm(bindOf(B, r.f(n)), L), F = new Float32Array(a); for (let c = 0; c < 4; c++) { F[c * 4] = -a[c * 4]; } for (let q = 0; q < 3; q++) F[q] = -F[q]; L = mm(inv(bindOf(B, i)), F); } x.L = L; x.Lk = key; }
    const M = new Float32Array(16), W = v.W, K = v.K; for (let c = 0; c < 4; c++) for (let q = 0; q < 4; q++) M[c * 4 + q] = W[i * 16 + c * 4 + q] * (c < 3 ? K[i * 3 + c] : 1); const out=mm(M,L);
    if(x.slot==='watch'||x.slot==='bracelet'){
      const hand=r.f((B.names[i].includes('Left')?'Left':'Right')+'Hand');
      if(hand>=0)for(let q=0;q<3;q++)out[12+q]=W[16*i+12+q]*.14+W[16*hand+12+q]*.86
    }
    if(x.slot==='neck'||x.slot==='back'){
     const thick=/hoodie|jacket|coat|puffer/.test(v.cfg.c.top);
     const offset=x.slot==='neck'?(thick?.025:.007):-(thick?.026:.008);
     for(let q=0;q<3;q++)out[12+q]+=W[16*i+8+q]*offset
    }
    return out;
  }
function visibleIndices(A,e,hide){
 if(!hide.length) return A.idx
 const a = areaOf(A, e), H = new Set(hide), out = [], keep = A.skin && e.areas ? margin(A, a, H) : null; const top = H.has("hair-top") && !(e.areaRanges && e.areaRanges["hair-top"]) && A.skin ? hatLine(A) : null;    for (let i = 0; i < a.length; i++) { if (H.has(a[i]) && !(keep && keep[i])) continue; const x = A.idx[i * 3], y = A.idx[i * 3 + 1], z = A.idx[i * 3 + 2]; if (top != null && (A.pos[x * 3 + 1] + A.pos[y * 3 + 1] + A.pos[z * 3 + 1]) / 3 > top) continue; out.push(x, y, z); }
 return new Uint16Array(out)
}
export {aim,dress, joints, pose, rig, turn, seat, at, visibleIndices, LAYER}

export {parse as parseSkinGLB,mul,trs,sample};
