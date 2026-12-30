import {entry as cityEntry34} from './store-layout6817.js';
import {tier34} from './pbr34.js';
import {fit17,plan17} from './city-gear17.js';
import {anatomy5165} from './anatomy5165.js?v=519c85d9ec';
import {portrait5165} from './portrait5165.js?v=519c85d9ec';
import {hairChoices} from './hair.js?v=18a1fb25';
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
const AV_DEFAULT = { muscle:50, weight:50, complexity:50, browThickness:50, nose:"normal", body: "masc", build: "average", height: 1, skin: "#e2aa7d", face: "oval", hair: "short", hairColor: "#4a2e1d", eyes: "normal",
  eyeColor: "#4a3020", brows: "normal", mouth: "smile", lips: "natural", facial: "none", hat: "none", hatColor: "#d63031", glasses: "none",
  glassesColor: "#121318", top: "hoodie", topColor: "#2f6fdb", accent: "#ffffff", shirtColor: "#ffffff", bottom: "jeans", bottomColor: "#0e2a5c", shoes: "sneakers",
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
  // Imports may use the descriptive build name rather than our saved menu key.
  if(c.build==='heavy')o.build='broad';
  if (!c.body && c.build === "curvy") o.body = "fem";
  const h = has(c, "height") && /^(number|string)$/.test(typeof c.height) ? +c.height : 1;
  o.height = Math.max(0.85, Math.min(1.15, h || 1));
  for(const k of ["muscle","weight","complexity","browThickness"]){
   if(typeof c[k]==="number"&&Number.isFinite(c[k]))o[k]=Math.max(0,Math.min(100,c[k]))
  }
  if(["normal","button","straight","broad","upturned"].includes(c.nose))o.nose=c.nose;
  for (const k of ["skin", "hairColor", "eyeColor", "hatColor", "glassesColor", "topColor", "accent", "shirtColor", "bottomColor", "shoeColor", "jewelColor"])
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
  const BUILD = {};
  const FACE = { oval:[1,1,1], round:[1.105,.94,1.025], square:[1.105,1.025,1.025], heart:[.968,.94,1], long:[.94,1.075,.99] };
  /* the body type: the same for the body and everything on it (the parts are made on the masculine one). Across and front to back for each bone, shoulders and hips set in or out, height. Multiplied with the shape above */
  const FEM = { Hips: [1.038, 1.02], Spine: [.84, .87], Spine1: [.835, .878], Spine2: [.865, .92], Neck: [.76, .80], Shoulder: [.80, .84], Arm: [.73, .77], ForeArm: [.77, .78], Hand: [.84, .84], HandMiddle4: [.84, .84], UpLeg: [1.04, 1.0], Leg: [.91, .91], Foot: [.90, 1], ToeBase: [.90, 1], sh: .80, hp: 1.07, h: .95 }, half = x => Array.isArray(x) ? x.map(half) : (1 + x) / 2;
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
      const A = f.A = await (skin ? S.parse(b) : S.parseStatic(b)); A.skin = skin; A.url = url; if (skin) {headFix(A);tailor516(A,url)}
      else if(url==='bracelet/beads.glb')polishBeads19(A);
      else if(url==='neck/silverchain.glb'){
       // Fit the upper loop to the clavicles once, before caching the mesh.
       const p=A.pos,n=A.nrm;
       for(let j=0;j<p.length;j+=3){
        const y=Math.max(0,p[j+1]),width=.884-1.5*y;
        n[j]/=width;
        if(y>0)n[j+1]=(n[j+1]+1.5*p[j]*n[j])/.82;
        p[j]*=width;
        p[j+1]-=.18*y;
       }
      }
      A.mask = maskOf(A); STAT.ms += performance.now() - t; ok(A); } catch (e) { if(FILES.get(url)===f)FILES.delete(url); bad(e); } } }; WAIT.push(f.job); }); f.p.catch(() => {});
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
    if (A.area) return A.area; const n = A.idx.length / 3, o = new Array(n).fill(""); const R = A.fittedAreas || (e && e.areaRanges);
    if (R) for (const k in R) for (const r of Array.isArray(R[k][0]) ? R[k] : [R[k]]) for (let i = r[0]; i < Math.min(n, r[0] + r[1]); i++) o[i] = k;
    else if (A.skin) for (let i = 0; i < n; i++) { const c = {}; for (let k = 0; k < 3; k++) { const v = A.idx[i * 3 + k]; for (let q = 0; q < 4; q++) { const w = A.wts[v * 4 + q]; if (w) { const a = AREA(A.names[A.joints[A.jidx[v * 4 + q]]]); c[a] = (c[a] || 0) + w; } } } o[i] = Object.keys(c).reduce((a, b) => c[b] > c[a] ? b : a); }
    return A.area = o;
  }
  // the triangles that are left when these areas are hidden. "hair-top" without its own range: everything above the hat line
  const cropPanels=new WeakMap(),cropBodies=new WeakMap();
  function fitMidriff(v,B){
   const top=v.cfg.parts.find(p=>p.slot==='top'&&/^top\/croptop(?:-fem)?$/.test(p.k));
   if(!top||v.cfg.hide.includes('top')||!B.area)return;
   // The old crop mesh included a second abdomen and a separate navel
   // under the fabric shader. Keep only the fabric, expose the actual
   // torso and give it an overlap under both hems. Leave shared GLBs alone.
   const A=top.A;
   if(!cropPanels.has(A)){
    const idx=[];
    for(let j=0;j<A.idx.length;j+=3){
     const a=A.idx[j],b=A.idx[j+1],c=A.idx[j+2];
     if(Math.min(A.pos[3*a+1],A.pos[3*b+1],A.pos[3*c+1])>1.18)idx.push(a,b,c)
    }
    cropPanels.set(A,{...A,idx:new Uint16Array(idx),area:null,map:null,g:null})
   }
   if(!cropBodies.has(B)){
    const area=B.area.map((name,j)=>{
     if(name!=='torso'&&name!=='hips')return name;
     const h=B.pos[B.idx[3*j]*3+1];
     return h>1.003&&h<1.201?'midriff':name
    });
    const pos=B.pos.slice();
    for(let j=0;j<pos.length;j+=3){
     const y=pos[j+1];
     if(y<.925||y>1.105||Math.abs(pos[j])>.21)continue;
     const w=Math.min(1,(1.105-y)/.075);
     pos[j]*=1-.037*w;pos[j+2]*=1-.081*w
    }
    cropBodies.set(B,{...B,pos,nrm:anatomy5165.normals(pos,B.idx),area,map:null,g:null})
   }
   top.A=cropPanels.get(A);v.body=cropBodies.get(B)
  }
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
    let lo = 1e9, hi = -1e9; for (let i = 1; i < A.pos.length; i += 3) { lo = Math.min(lo, A.pos[i]); hi = Math.max(hi, A.pos[i]); } r.lo = A.limits?.[0] ?? lo; r.hi = A.limits?.[1] ?? hi; return r;
  }
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  function turn(W, L, pv, ax, ang) { if (Math.abs(ang) < 1e-5) return; const [x, y, z] = ax, c = Math.cos(ang), s = Math.sin(ang), t = 1 - c, R = [t * x * x + c, t * x * y + s * z, t * x * z - s * y, t * x * y - s * z, t * y * y + c, t * y * z + s * x, t * x * z + s * y, t * y * z - s * x, t * z * z + c];
    for (const i of L) { const o = i * 16; for (let k = 0; k < 4; k++) { const q = o + k * 4, a = W[q] - (k === 3 ? pv[0] : 0), b = W[q + 1] - (k === 3 ? pv[1] : 0), d = W[q + 2] - (k === 3 ? pv[2] : 0); W[q] = R[0] * a + R[3] * b + R[6] * d + (k === 3 ? pv[0] : 0); W[q + 1] = R[1] * a + R[4] * b + R[7] * d + (k === 3 ? pv[1] : 0); W[q + 2] = R[2] * a + R[5] * b + R[8] * d + (k === 3 ? pv[2] : 0); } } }
  const at = (W, i) => [W[i * 16 + 12], W[i * 16 + 13], W[i * 16 + 14]];
  function aim(W, r, from, to, dir) { const a = r.i[from], b = r.i[to]; if (a < 0 || b < 0) return; const p = at(W, a), q = at(W, b), u = nrm([q[0] - p[0], q[1] - p[1], q[2] - p[2]]), v = nrm(dir), c = cross(u, v), l = Math.hypot(...c); if (l < 1e-5) return; turn(W, r.kids[a], p, [c[0] / l, c[1] / l, c[2] / l], Math.atan2(l, dot(u, v))); }

  /* ---------- the movements. A body file may bring its own clips (idle, wave, happy, sad, cheer); these are used when it doesn't ---------- */
  const DUR = { wave: 2.6, happy: 2.4, sad: 3.2, cheer: 2.8 };
  const mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  // Keep the foot in its own frame when the pelvis rolls or the knee
  // bends. Both preview and world rigs use the original joint lengths.
  function plant67(v,r,s,g,x,y,z,pitch,yaw){
    const W=v.W,H=s+'UpLeg',K=s+'Leg',F=s+'Foot';
    const h=at(W,r.i[H]),j=at(W,r.i[K]),f=at(W,r.i[F]);
    const l1=Math.hypot(h[0]-j[0],h[1]-j[1],h[2]-j[2]);
    const l2=Math.hypot(j[0]-f[0],j[1]-f[1],j[2]-f[2]);
    const dx=x-h[0],dy=y-h[1],dz=z-h[2],length=Math.hypot(dx,dy,dz)||1;
    const a=dx/length,b=dy/length,c=dz/length;
    // Project a slightly outward knee pole onto the normal plane.
    const pole=.109*g,proj=pole*a+c;
    const u=pole-proj*a,w=-proj*b,q=1-proj*c;
    const limit=l1+l2-.008;
    const reach=length>limit?limit+.008*(1-Math.exp((limit-length)/.008)):length;
    const along=(l1*l1-l2*l2+reach*reach)/(2*reach);
    const bend=Math.sqrt(Math.max(0,l1*l1-along*along))/(Math.hypot(u,w,q)||1);
    const px=u*bend,py=w*bend,pz=q*bend,rem=reach-along;
    aim(W,r,H,K,[a*along+px,b*along+py,c*along+pz]);
    aim(W,r,K,F,[a*rem-px,b*rem-py,c*rem-pz]);
    const sx=Math.sin(pitch),cx=Math.cos(pitch),sy=Math.sin(yaw),cy=Math.cos(yaw);
    for(const i of r.kids[r.i[F]]){
      const o=16*i;
      W[o]=cy;W[o+1]=0;W[o+2]=-sy;
      W[o+4]=sy*sx;W[o+5]=cx;W[o+6]=cy*sx;
      W[o+8]=sy*cx;W[o+9]=-sx;W[o+10]=cy*cx;
      if(i!==r.i[F]){
        const p=v.body.parent[i]*16,t=v.body.T,l=3*i;
        for(let n=0;n<3;n++)W[o+12+n]=W[p+12+n]+t[l]*W[p+n]+t[l+1]*W[p+4+n]+t[l+2]*W[p+8+n]
      }
    }
  }
  const REST = { u: [.227,-1,-.138], f: [-.014,-1,.393], h: [-.156,-1,.177] };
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
    T[r.i.Head*3+1] -= .024; T[r.i.Head*3+2] += .005;
    for (const i of A.order) { const p = A.parent[i]; if (p < 0) S.trs(W, i * 16, T, i * 3, R, i * 4, v.S, i * 3); else { S.trs(v.m, 0, T, i * 3, R, i * 4, v.S, i * 3); S.mul(W, i * 16, W, p * 16, v.m, 0); } }
    for (let i = 0; i < A.n; i++) { S.mul(v.m, 0, r.pre, 0, W, i * 16); W.set(v.m, i * 16); }                       // into the space of the mesh: Y up, looking along +Z
    // Weight shifts between planted feet, independent of upper-body
    // gestures. Offset breathing across visitors sharing one arrival time.
    const cycle=v.restPhase67||0,clock=v.life;
    const breath=Math.sin(clock*1.69+cycle+.15*Math.sin(clock*.49));
    const still=1-sm(v.locomotion||0);
    const idle=still*(1-(v.task67||0))*(1-(DUR[name]?1:0));
    const bearing=idle*Math.tanh(1.55*Math.cos(clock*.51+cycle+.16*Math.sin(.92*clock)));
    const shift=.032*bearing;
    const bias=v.leading67||1,hipYaw=.036*idle*bias-.027*bearing;
    const width=C.c.build==="broad"?.10:C.c.build==="curvy"?.096:C.c.build==="athletic"?.048:C.c.build==="slim"?-.022:0;
    if(!clip){
      const m=moves(name,t),k=m.k;
      const bend=(name,x,y,z)=>{
        const i=r.i[name];if(i<0)return;
        const a=at(W,i),kids=r.kids[i];
        if(x)turn(W,kids,a,[1,0,0],x);
        if(y)turn(W,kids,a,[0,1,0],y);
        if(z)turn(W,kids,a,[0,0,1],z)
      };
      const glance=idle*(.052*Math.sin(clock*.81+cycle)+.029*Math.sin(clock*1.34+cycle*.7));
      const sway=.010*Math.sin(.62*clock+cycle)*idle;
      const air=breath*still;
      bend("Hips",0,hipYaw,.031*bearing);
      bend("Spine",m.sp[0]*k*.5-.034*idle-.004*air,-1.46*hipYaw+sway,m.sp[2]*k*.5+.015*bearing+.44*sway);
      bend("Spine1",.018*idle-.004*air,0,-.04*bearing);
      bend("Spine2",m.sp[0]*k*.5+.046*idle-.011*air,-.18*hipYaw+sway,m.sp[2]*k*.5-.033*bearing);
      bend("Neck",m.hd[0]*k*.4+.048*idle,.34*glance+.41*hipYaw,.024*bearing);
      bend("Head",m.hd[0]*k*.6-.064*idle+.012*air+.008*Math.sin(1.18*clock)*idle,m.hd[1]*k+.66*glance+.22*hipYaw-1.6*sway,m.hd[2]*k-.009*bearing+.5*sway);
      const lower=idle*(.008+.002*Math.abs(bearing))-.0011*air*idle;
      for(let i=0;i<A.n;i++){
        W[i*16+12]+=shift; W[i*16+13]+=m.y*k*(r.hi-r.lo)/1.75-lower;
      }
      for(const [s,g,arm] of [["Left",1,m.L],["Right",-1,m.R]]){
        const d=n=>{const x=mix(REST[n],arm[n],k);return [x[0]*g,x[1],x[2]]};
        const u=d("u"),f=d("f"),h=d("h");
        const swing=(.012*air+.018*idle*Math.sin(clock*1.11+g+cycle)+.022*bearing*g)*idle;
        // Slack at the collarbone, a soft elbow and palms resting
        // toward the thighs. Let the supporting arm clear the hip.
        bend(s+"Shoulder",0,g*(.072*idle+.026*air),g*(-.062*idle+.024*air)+.016*bearing);
        u[0]+=g*(width+.006*air+(C.armClearance18||0))+.030*bearing;u[2]+=swing-.028*g*idle;
        f[0]+=.018*bearing;f[2]+=swing*.57+.024*g*idle;
        h[0]+=.019*bearing;h[2]+=.56*swing+.025*idle*Math.sin(.76*clock+g);
        // Let the elbow hang just behind the seam, the forearm slope
        // forward, and the palm fall along the thigh rather than into it.
        if(idle>0){
          u[0]+=g*.074*idle; u[2]-=.038*idle;
          f[0]+=g*.074*idle; f[2]+=.067*idle;
          h[0]+=g*.203*idle; h[2]+=.044*idle;
        }
        aim(W,r,s+"Arm",s+"ForeArm",u);
        aim(W,r,s+"ForeArm",s+"Hand",f);
        aim(W,r,s+"Hand",s+"HandMiddle4",h);
        bend(s+"Hand",.041*idle,g*(-.164-.027*g)*idle,-.006*g*idle);
        if(idle>0){
          // Cache the actual hip panel, including flared hems and pockets,
          // once per fitted outfit. Hand and leg spans scale independently.
          if(C.hip24==null){
            const piece=C.parts.find(p=>p.slot==='bottom'),pos=piece?.A?.pos;
            let half=.181;
            if(pos)for(let j=1;j<pos.length;j+=3)
              if(pos[j]>.757&&pos[j]<.975)half=Math.max(half,Math.abs(pos[j-1]));
            const hips=b.Hips?.[0]||1,thigh=b.UpLeg?.[0]||1;
            const reach=C.c.body==='fem'?.069:.081;
            C.hip24=Math.min(.329,half*(.37*hips+.31*thigh+.32)+reach+(/skirt/.test(piece?.k)?.010:.004))
          }
          const p=at(W,r.i[s+"Arm"]),w=at(W,r.i[s+"Hand"]);
          const gap=C.hip24-g*(w[0]-shift);
          if(gap>0)turn(W,r.kids[r.i[s+"Arm"]],p,[0,0,1],g*idle*Math.asin(Math.min(.27,gap/Math.max(.3,p[1]-w[1]))))
        }
        if(idle>0){
          const foot=at(W,r.i[s+"Foot"]);
          const x=g*(.112+.012*width+.006*g*bias);
          const z=-g*bias*.035+.011;
          plant67(v,r,s,g,x*idle+(foot[0]-shift)*(1-idle),.1109+m.y*k*(r.hi-r.lo)/1.75,z*idle,0,g*(.076+.051*idle)+.018*bias*idle)
        }else if(still>0)bend(s+"Foot",0,.089*g,0)
      }
    }
    // breathing (the chest gets a little deeper) and the body shape: only the skin around a bone, never the bones after it
    const br2 = clip ? 0 : (breath + 1) * .5; for (let i = 0; i < A.n; i++) { const g = r.g || (r.g = A.names.map(GRP)), bn = (r.bn || (r.bn = A.names.map(BONE)))[i], q = b[bn] || b[g[i]] || ONE, s = C.sex[bn] || ONE; let x = q[0] * s[0], z = q[1] * s[1], y = 1; const n = A.names[i] || ""; if (/Spine[12]$/.test(n)) z *= 1 + .022 * br2; if (/Head$/.test(n) && !/Top/.test(n)) { const e = Math.pow(C.h / .96, -.48); x = C.f[0] * e * .882; y = C.f[1] * e * .919; z = C.f[2] * e * .925; } v.K[i * 3] = x; v.K[i * 3 + 1] = y; v.K[i * 3 + 2] = z; v.KB[i * 3] = C.own ? x / q[0] : x; v.KB[i * 3 + 1] = y; v.KB[i * 3 + 2] = C.own ? z / q[1] : z; }
  }
  const ONE = [1, 1];

  /* ---------- which files an avatar needs ---------- */
  const has = k => LIST && LIST[k];
  function near(page, opt, id) {                                                                    // the options are listed in an order where neighbours look alike: the closest one that has a file
    const key = o => page === "face" ? "face/" + opt + "-" + o : page + "/" + o; if (has(key(id))) return key(id); const L = (AV_OPTIONS[opt] || []).map(x => x[0]).filter(o => !EMPTY[o]), i = L.indexOf(id); let best = null, bd = 1e9; L.forEach((o, k) => { if (has(key(o))) { const d = Math.abs(k - (i < 0 ? 0 : i)); if (d < bd) { bd = d; best = key(o); } } }); return best;
  }
// The pier collection. Print the design on the rest mesh before skinning,
// so the seams move with the elbows, knees and feet. Both renderers share this.
const piers515=new Map([["Cove Club Cap","hat","cap","0e777a 6af2d4 fff1ca 103854","palm",75],["Cove Club Jersey","top","jersey","0e777a 6af2d4 fff1ca 103854","palm",76],["Cove Club Shorts","bottom","shorts","0e777a 6af2d4 fff1ca 103854","palm",77],["Cove Club Skaters","shoes","skate","0e777a 6af2d4 fff1ca 103854","palm",78],["Stormline Beanie","hat","beanie","482883 f774bf 73e6ff 141e40","bolt",79],["Stormline Hoodie","top","hoodie","482883 f774bf 73e6ff 141e40","bolt",80],["Stormline Track Pants","bottom","track","482883 f774bf 73e6ff 141e40","bolt",81],["Stormline High Tops","shoes","hightops","482883 f774bf 73e6ff 141e40","bolt",82],["Pinchy Crab Cap","hat","cap","dc4727 ffc445 fff8da 482438","crab",0],["Crab Shack Baseball Jersey","top","jersey","dc4727 ffc445 fff8da 482438","crab",1],["Dockhand Drawstrings","bottom","shorts","dc4727 ffc445 fff8da 482438","crab",2],["Hot Butter Skaters","shoes","skate","dc4727 ffc445 fff8da 482438","crab",3],["Butter Me Up Bucket","hat","bucket","dc4727 ffc445 fff8da 482438","crab",4],["Jellyfish Bucket Hat","hat","bucket","7424b2 54eaff ff88fa 2c175b","jelly",5],["Jelly Jam Windbreaker","top","zipup","7424b2 54eaff ff88fa 2c175b","jelly",6],["Ultraviolet Track Pants","bottom","track","7424b2 54eaff ff88fa 2c175b","jelly",7],["Moon Jelly Runners","shoes","runners","7424b2 54eaff ff88fa 2c175b","jelly",8],["Deep Disco Visor","glasses","visor","7424b2 54eaff ff88fa 2c175b","jelly",9],["Extra Cheese Chef Hat","hat","chef","e94b39 ffb831 fff2cd 65292a","pizza",10],["Slice Club Hoodie","top","hoodie","e94b39 ffb831 fff2cd 65292a","pizza",11],["Pizza Party Shorts","bottom","bball","e94b39 ffb831 fff2cd 65292a","pizza",12],["Pepperoni High Tops","shoes","hightops","e94b39 ffb831 fff2cd 65292a","pizza",13],["Order Up Overcoat","top","flannel","e94b39 ffb831 fff2cd 65292a","pizza",14],["Rubber Duck Crown","hat","cap","ffc531 ff7423 fffbd4 205f91","duck",15],["Duck Patrol Raincoat","top","puffer","ffc531 ff7423 fffbd4 205f91","duck",16],["Puddle Jumpers","bottom","cargo","ffc531 ff7423 fffbd4 205f91","duck",17],["Quack Pack Boots","shoes","boots","ffc531 ff7423 fffbd4 205f91","duck",18],["Floatie Fleece","top","sweater","ffc531 ff7423 fffbd4 205f91","duck",19],["Midnight Bat Beanie","hat","beanie","342f66 ff60a1 ad99ff 170f2a","bat",20],["After Hours Biker","top","leather","342f66 ff60a1 ad99ff 170f2a","bat",21],["Night Shift Jeans","bottom","ripped","342f66 ff60a1 ad99ff 170f2a","bat",22],["Batwing Platforms","shoes","platform","342f66 ff60a1 ad99ff 170f2a","bat",23],["Moonlight Cat Eyes","glasses","catseye","342f66 ff60a1 ad99ff 170f2a","bat",24],["Shark Bite Snapback","hat","snapback","1679aa 53f5da f8f6d5 11304e","shark",25],["Great White Lifeguard Tee","top","tee","1679aa 53f5da f8f6d5 11304e","shark",26],["Riptide Board Shorts","bottom","shorts","1679aa 53f5da f8f6d5 11304e","shark",27],["Shark Tooth Clogs","shoes","clogs","1679aa 53f5da f8f6d5 11304e","shark",28],["Sea Patrol Fleece","top","hoodie","1679aa 53f5da f8f6d5 11304e","shark",29],["Coconut Cabana","hat","fedora","137b75 ffd767 ff93b1 123c50","palm",30],["Palm Royale Resort Shirt","top","polo","137b75 ffd767 ff93b1 123c50","palm",31],["Cabana Stripe Chinos","bottom","chinos","137b75 ffd767 ff93b1 123c50","palm",32],["Lagoon Loafers","shoes","loafers","137b75 ffd767 ff93b1 123c50","palm",33],["Pina Colada Fedora","hat","fedora","137b75 ffd767 ff93b1 123c50","palm",34],["Storm Chaser Headset","hat","headset","25375f f7dd20 68e4ff 13152b","bolt",35],["Thunder Run Racing Jacket","top","jacket","25375f f7dd20 68e4ff 13152b","bolt",36],["Voltage Joggers","bottom","joggers","25375f f7dd20 68e4ff 13152b","bolt",37],["Flashpoint Trainers","shoes","lightup","25375f f7dd20 68e4ff 13152b","bolt",38],["Speed Trap Shades","glasses","sport","25375f f7dd20 68e4ff 13152b","bolt",39],["Orbiting Saturn Halo","hat","halo","5624a0 49e8de fdba65 14124a","planet",40],["Cosmic Flight Bomber","top","puffer","5624a0 49e8de fdba65 14124a","planet",41],["Starfield Cargos","bottom","cargo","5624a0 49e8de fdba65 14124a","planet",42],["Zero Gravity Boots","shoes","combat","5624a0 49e8de fdba65 14124a","planet",43],["Astronaut Bucket","hat","bucket","5624a0 49e8de fdba65 14124a","planet",44],["Maraschino Beret","hat","beret","fa5085 80f5dd fff6ef 842f69","cherry",45],["Cherry Bomb Varsity","top","jacket","fa5085 80f5dd fff6ef 842f69","cherry",46],["Soda Pop Skirt","bottom","skirt","fa5085 80f5dd fff6ef 842f69","cherry",47],["Bubblegum Platforms","shoes","platform","fa5085 80f5dd fff6ef 842f69","cherry",48],["Sugar Heart Shades","glasses","heart","fa5085 80f5dd fff6ef 842f69","cherry",49],["Sunset Sheriff Stetson","hat","cowboy","ad4433 fbb741 fff0b8 532741","sun",50],["Desert Sun Denim","top","denim","ad4433 fbb741 fff0b8 532741","sun",51],["Painted Canyon Jeans","bottom","jeans","ad4433 fbb741 fff0b8 532741","sun",52],["High Noon Spurs","shoes","cowboy","ad4433 fbb741 fff0b8 532741","sun",53],["Gilded Outlaw Vest","top","vneck","ad4433 fbb741 fff0b8 532741","sun",54],["Fly Agaric Bonnet","hat","beanie","168760 ff704d fdf1a0 123935","mushroom",55],["Forest Sprite Sweater","top","sweater","168760 ff704d fdf1a0 123935","mushroom",56],["Wild Fern Baggy Jeans","bottom","baggy","168760 ff704d fdf1a0 123935","mushroom",57],["Toadstool Stompers","shoes","combat","168760 ff704d fdf1a0 123935","mushroom",58],["Tiny Frog Friend","hat","backcap","168760 ff704d fdf1a0 123935","mushroom",59],["Ghost Captain Tricorn","hat","fedora","21385a f5b638 edebe3 0e1026","skull",60],["Blackwater Officer Coat","top","suit","21385a f5b638 edebe3 0e1026","skull",61],["Ghost Ship Pinstripes","bottom","chinos","21385a f5b638 edebe3 0e1026","skull",62],["Davy Jones Dress Boots","shoes","chelsea","21385a f5b638 edebe3 0e1026","skull",63],["Gold Doubloon Monocle","glasses","monocle","21385a f5b638 edebe3 0e1026","skull",64],["Glacier Horns","hat","viking","1874ae 49f6fc e1faff 203967","ice",65],["Iceberg Expedition Coat","top","puffer","1874ae 49f6fc e1faff 203967","ice",66],["Snowdrift Pants","bottom","sweats","1874ae 49f6fc e1faff 203967","ice",67],["Permafrost High Tops","shoes","hightops","1874ae 49f6fc e1faff 203967","ice",68],["Frost Festival Crown","hat","crown","1874ae 49f6fc e1faff 203967","ice",69],["Sunwing Diadem","hat","crown","be2637 ff8a23 fff188 3c173f","bird",70],["Emberwing Jacket","top","leather","be2637 ff8a23 fff188 3c173f","bird",71],["Cinder Trail Pants","bottom","track","be2637 ff8a23 fff188 3c173f","bird",72],["Solar Flare Sneakers","shoes","sneakers","be2637 ff8a23 fff188 3c173f","bird",73],["Firebird Flight Suit","top","zipup","be2637 ff8a23 fff188 3c173f","bird",74]].map(([name,slot,key,palette,theme,id])=>[name,{name,slot,key,palette,theme,id}]));
// Separate from the wheel and Vault item pools. Only timed Extreme clears award these pieces.
piers515.set('Tidal Sovereign Crown',{name:'Tidal Sovereign Crown',slot:'hat',key:'crown',palette:'1157ed f21843 8dfaff 0b174e',theme:'tidal',id:121});
// Only the Prize Wheel awards these Boardwalk outfits.
for(const [name,slot,key,palette,theme,id] of [["Neon Loop Cap","hat","snapback","192754 2ff7e3 ff3e97 090d2d","loop",101],["Laserline Jacket","top","zipup","17255e 2ff7e3 ff3e97 070e2d","laser",102],["Laserline Joggers","bottom","joggers","182357 2ff7e3 ff3e97 080d28","laser",103],["Glowstep High Tops","shoes","hightops","273371 2ff7e3 ff3e97 121331","laser",104],["Prism Visor","glasses","visor","e51e76 7afaff f8c059 381d79","prism",105],["Moon Jelly Hoodie","top","hoodie","5849ab 9bfaff ffc4fb 201550","lunar",106],["Starfall Skirt","bottom","skirt","443998 86f8ff ffde83 211652","stars",107],["Comet Headset","hat","headset","1a1749 56fff0 ffc76e 6029ae","comet",108],["Solar Jackpot Crown","hat","crown","ff9620 ffdd52 65fdfb 59205a","solar",109],["Kitsune Cat Ears","hat","catears","6415a8 ff80e4 00fff7 170932","kitsune",110],["Aurora Halo","hat","halo","2ef1d5 fcffc8 8be9ff 0a3764","aurora",111],["Sunkiss Heart Shades","glasses","heart","ee1853 ffe184 ff6ec8 5a123a","kiss",112],["Iceberg Puffer","top","puffer","fcfeff 61eaff 3973ff 081e57","ice",113],["Iceberg Cargo Pants","bottom","cargo","081e57 61eaff fcfeff 060928","cargo",114],["Iceberg Light Ups","shoes","lightup","5df7ff 0e48ec fdfcff 102057","icewalk",115],["Pier All Stars Jersey","top","jersey","dc1238 ffd43c ffeac0 531249","team",116],["Pier All Stars Shorts","bottom","bball","531249 ffd43c ffeac0 9a1340","shorts",117],["Sunflare Runners","shoes","runners","fc4c1b fff186 ffda1f 611247","runners",118],["Lotus Bucket Hat","hat","bucket","0a5178 9ffff1 ff84cc 092242","lotus",119],["Koi Pond Hoodie","top","hoodie","094268 73f1e5 ff7430 061335","koi",120]]){
 piers515.set(name,{name,slot,key,palette,theme,id})
}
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
   case 'tidal':
    line(1,0,-22,-13,-10,-3,0,-21,10,-3,22,-13,16,10,-16,10);
    line(2,4,-17,14,17,14);rays(0,0,8,6);break;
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
 if(d.id>=101&&d.id<=120){
  // Wheel prints follow the rest mesh. Hardware samples the same enamel strip.
  const orbit=(x,y,r,k,w)=>{
   g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.lineWidth=w;g.strokeStyle=C[k];g.stroke()
  };
  const comet=(x,y,s)=>{
   g.save();g.translate(x,y);g.scale(s,s);line(2,7,-31,18,13,-14);line(1,3,-17,18,16,-7);
   line(6,2,-29,9,9,-19);rays(8,-10,18,2,5,.32);rays(8,-10,9,6,5,.32);g.restore()
  };
  switch(d.theme){

   case 'kitsune':
    for(let i=0;i<5;i++)line(i%2?1:2,6,0,54+i*18,128,108+i*18,256,54+i*18);
    rays(128,124,20,6,5);break;
   case 'aurora':
    plate(0,0,256,242,gradient(1,0,92));
    for(let i=0;i<24;i++)rays(6+i*11,40+27*Math.sin(i*.72),8,6);
    break;
   case 'kiss':
    plate(0,0,256,242,gradient(3,0,125));
    for(const x of [60,190]){
     line(1,4,x-29,135,x+16,91);line(2,9,x-15,135,x+30,91);
     rays(x+17,100,13,6);rays(x-10,109,7,1)
    }
    plate(0,137,256,3,1);break;
   case 'ice':
   case 'cargo':
   case 'icewalk':
    for(let i=0;i<6;i++){
     const y=20+i*34;
     plate(0,y,256,5,3);plate(0,y+4,256,2,1);
     for(let j=0;j<7;j++){
      const x=40*j-24+i%2*17;line(i%2?2:1,0,x,y+30,x+22,y+12,x+40,y+33)
     }
    }
    if(top){
     for(const x of [0,198])for(let i=0;i<4;i++)plate(x,122+i*14,58,8,i%2?3:1);
     plate(124,0,8,220,3);plate(127,0,2,220,1);
     dot(159,87,20,3);rays(159,87,17,1,6);rays(159,87,7,6,6)
    }else if(legs){
     for(const x of [30,170]){
      plate(x,46,54,65,3);plate(x,47,54,6,1);plate(x,69,54,4,2);
      line(1,4,x,73,x+27,103,x+52,73);rays(x+27,77,13,2,6)
     }
    }else{
     plate(0,172,256,13,3);plate(0,185,256,9,1);plate(0,194,256,9,6);
     for(let j=0;j<10;j++)plate(j*26,204,16,18,1)
    }
    break;
   case 'team':
   case 'shorts':
    for(let x=6;x<256;x+=15)plate(x,0,2,210,3);
    for(const side of [-1,1])for(let j=0;j<3;j++)plate(126+side*(78+7*j),0,5,213,j===1?1:2);
    if(top){
     for(const x of [0,188])for(let i=0;i<4;i++)plate(x,128+i*8,68,5,i%2?1:2);
     dot(128,101,53,3);orbit(128,101,54,1,4);
     rays(128,102,47,1,5);rays(128,102,32,0,5);rays(128,102,21,6,5);
     for(const i of [-1,0,1])rays(128+i*22,174,10,2,5)
    }else{
     plate(0,0,256,12,1);plate(0,12,256,8,3);
     for(const x of [69,187]){dot(x,82,21,3);rays(x,82,19,1,5)}
     for(const y of [94,106,118,133])plate(0,y,256,6,y===106?1:2)
    }
    break;
   case 'runners':
    for(let i=0;i<8;i++){
     const x=i*34;
     line(i%2?1:2,0,x,188,x+20,134,x+15,146,x+53,75,x+40,150,x+47,138,x+30,188)
    }
    plate(0,188,256,19,3);plate(0,188,256,6,2);plate(0,208,256,12,6);break;
   case 'lotus':
    for(let k=0;k<4;k++)for(let j=0;j<6;j++){
     const x=j*50+k%2*24,y=44+34*k;
     rays(x,y,17,2,7,.1,.46);rays(x,y,10,6,7,.1,.41);dot(x,y,4,1)
    }
    plate(0,132,256,5,1);plate(0,140,256,2,2);break;
   case 'koi':
    for(let k=0;k<8;k++)for(let j=0;j<9;j++){
     const x=34*j+17*(k%2),y=25+20*k;dot(x,y,22,1,16);dot(x,y+2,21,0,16)
    }
    dot(128,105,61,3);orbit(128,105,59,1,3);
    for(let i=0;i<2;i++){
     g.save();g.translate(128,105);g.rotate(i*Math.PI);
     line(i?1:2,0,24,-19,53,-5,45,15,26,25,3,36,-18,33,-42,10,-19,19,15,10);
     dot(33,-9,20,i?1:2,28);dot(29,-21,8,6);dot(28,-23,4,3);
     dot(24,1,9,6);line(6,0,5,25,-12,29,-21,48);rays(-16,1,8,6);
     g.restore()
    }
    break;
   case 'loop':
    plate(0,0,256,256,gradient(0,3,140));plate(0,130,256,8,2);plate(0,135,256,3,1);
    for(const sign of [-1,1]){
     line(1,2,128+sign*47,132,128+sign*26,86);line(2,3,128+sign*55,132,128+sign*31,86)
    }
    orbit(128,116,15,1,3);orbit(128,116,10,2,2);
    rays(128,116,8,6);rays(139,105,5,6);break;
   case 'laser':
    if(top){
     for(const x of [0,188]){
      plate(x,0,68,241,3);
      for(let j=0;j<3;j++)line([2,1,6][j],[8,4,2][j],x,115+j*11,x+68,77+j*11);
      for(let j=0;j<6;j++)plate(x+4+j*11,154,6,3,1)
     }
     for(const [y,w,k] of [[66,9,3],[72,4,1],[84,8,2],[91,2,6]]){
      line(k,w,63,y,128,y+37,193,y)
     }
     for(const side of [-1,1]){
      line(1,3,128+side*58,127,128+side*29,157,128+side*29,207);
      line(2,5,128+side*52,149,128+side*42,159);
      for(let i=0;i<3;i++)plate(128+side*51,96+i*5,3,2,6)
     }
     plate(0,196,256,18,3);plate(0,198,256,4,1);plate(0,208,256,3,2);
     plate(124,8,8,205,3);plate(127,6,2,206,1);plate(125,54,6,11,6)
    }else if(legs){
     plate(0,0,256,24,3);plate(0,16,256,4,2);plate(0,22,256,3,1);
     for(const side of [-1,1]){
      const x=128+side*77;
      line(1,8,x,27,x,79,x-side*21,110,x-side*21,229);
      line(2,5,x-13*side,27,x-13*side,68,x-34*side,100,x-34*side,229);
      for(let i=0;i<3;i++)line(6,3,x-54*side,54+i*7,x-34*side,40+i*7);
      line(3,15,x+12*side,126,x-18*side,143)
     }
     for(const y of [171,183,195])plate(0,y,256,5,y===183?2:1)
    }else{
     for(let j=0;j<3;j++)line(j===1?6:1,5,0,60+j*13,120,87+j*13,208,56+j*13);
     line(2,16,7,102,94,158,207,123,251,146);line(1,4,7,113,94,169,207,134,251,157);
     plate(0,184,256,9,2);plate(0,193,256,15,1);plate(0,208,256,8,6);
     for(let i=0;i<14;i++)plate(i*20,212,7,30,3);
     dot(87,129,30,3);orbit(87,129,24,1,4);rays(87,129,18,2)
    }break;
   case 'prism':{
    const tint=g.createLinearGradient(0,0,240,45);
    for(const [t,k] of [[0,3],[.25,0],[.43,2],[.52,6],[.75,1],[1,3]])tint.addColorStop(t,C[k]);
    plate(0,0,256,240,tint);plate(0,82,256,9,3);plate(0,91,256,2,1);
    plate(0,122,256,6,3);plate(0,122,256,2,2);
    for(const x of [42,55,174])line(6,x===42?5:2,x,118,x+32,96);
    rays(161,104,10,6);break
   }
   case 'lunar':
    for(const x of [0,192]){
     plate(x,0,64,240,gradient(3,0,160));
     for(let j=0;j<5;j++)line(j%2?1:2,4,x,138+13*j,x+32,147+13*j,x+64,138+13*j)
    }
    for(let i=0;i<28;i++)rays(68+i*41%121,32+(i*61%146),i%3+1,6);
    dot(128,105,53,3);orbit(128,105,50,1,2);dot(133,95,34,2);dot(144,89,34,3);
    for(let i=-2;i<=2;i++)line(i%2?2:1,3,124+9*i,106,118+9*i,118,124+9*i,125,120+9*i,137-Math.abs(i)*3);
    dot(124,101,26,1,18);dot(119,93,12,6,3);dot(114,104,3,3,4);dot(133,104,3,3,4);
    for(const y of [28,188,196])plate(0,y,256,4,y===188?1:2);
    rays(157,82,9,2);break;
   case 'stars':
    plate(0,0,256,232,gradient(0,3,125));
    for(let j=0;j<3;j++){
     const v=[];
     for(let i=0;i<=32;i++)v.push(i*8,68+5*Math.cos(i*Math.PI/6)+j*7);
     line(j%2?1:2,j%2?2:3,...v)
    }
    for(let i=0;i<28;i++)rays((i*47)%256,24+((i*29)%73),1.5+i%4,6);
    for(let i=0;i<6;i++)comet(20+i*44,61-(i%2)*11,.53);
    plate(0,0,256,18,3);plate(0,14,256,4,1);
    plate(0,99,256,5,1);plate(0,106,256,4,2);break;
   case 'comet':
    plate(0,0,256,240,gradient(0,3,177));
    for(const y of [91,98,159,167,206])plate(0,y,256,5,y%2?1:2);
    for(const x of [54,202])comet(x,128,.84);
    break;
   case 'solar':
    plate(0,0,256,240,gradient(1,0,132));
    plate(0,117,256,20,3);plate(0,119,256,4,1);plate(0,131,256,4,2);
    for(let i=-4;i<=4;i++)rays(128+i*20,127,6,1,4);break
  }
 }else if(top){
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
  uv.push(Math.max(1,Math.min(254,u))/256+(a.shirtPanel&&a.uv[2*j/3]>1.5?2:0),Math.max(1,Math.min(235,v))/256)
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

  case 121:{
   // Twelve alternating ruby and cobalt fins on two continuous enamel
   // bands, with a high central crest and a pearl at every joint.
   for(let i=0;i<12;i++){
    const a=i*PI/6,b=a+PI/6,x=sin(a),z=cos(a),h=i%2?264:i%6?302:337,k=i%2?0:1;
    for(const [y,r,c] of [[181,8,1],[202,5,2]]){
     spike(c,135*x,y,140*z,r,135*sin(b),y,140*cos(b),r)
    }
    spike(k,132*x,194,137*z,23,158*x,h,162*z,3);
    spike(2,151*x,201,156*z,5,158*x,h,162*z,1);
    point(152*x,208,155*z,i%3?9:15,i%2?1:0);
    ball(6,158*x,h,162*z,i%2?6:9)
   }
   break
  }
  case 110:
   both(i=>{point(104*i,285,25,22,1);point(87*i,267,52,12,2);ball(2,128*i,237,8,8)});
   break;
  case 111:
   for(let i=0;i<12;i++){
    const a=i*PI/6;point(151*sin(a),316,151*cos(a),i%2?7:13,i%3?2:1)
   }
   break;
  case 119:
   for(let j=0;j<8;j++)ball(2,14*Math.cos(j*PI/4),198+14*Math.sin(j*PI/4),118,8,9,5);
   ball(1,0,198,122,9);break;
  case 101:
   // Raised enamel badge above the cap brim.
   ball(3,0,207,119,24,24,8);ball(1,0,207,124,22,22,8);
   ball(3,0,207,129,17,17,6);point(0,207,135,9,2);break;
  case 108:
   both(i=>{
    ball(3,i*153,109,-2,14,34,33);ball(2,i*163,109,-2,10,28,27);
    ball(0,i*170,109,-2,8,23,22);point(i*177,109,-2,11,1);
    for(let j=0;j<3;j++)spike(j===1?2:1,i*142,120-j*12,-22,8,i*(165+j*3),166-j*18,-84+j*7,1)
   });break;
  case 109:{
   // Sunburst with a faceted core and halo.
   for(let i=0;i<16;i++){
    const a=i*PI/8,x=sin(a),z=cos(a),r=i%2?123:133,h=i%2?258:298;
    ball(1,137*x,181,142*z,10,9,10);
    if(i%2)point(r*x,223,r*z,12,2);
    else{
     spike(0,123*x,204,126*z,20,145*x,h,149*z,3);
     ball(1,145*x,h,149*z,8);point(145*x,h+6,149*z,6,2)
    }
   }
   for(let i=0;i<24;i++){
    const a=i*PI/12,b=(i+1)*PI/12;
    spike(1,58*sin(a),235+58*cos(a),153,4,58*sin(b),235+58*cos(b),153,4);
    if(i%2===0)spike(i%4?1:0,30*sin(a),235+30*cos(a),159,10,75*sin(a),235+75*cos(a),159,1);
   }
   ball(0,0,235,160,38,38,13,16);ball(3,0,235,167,32,32,14,16);
   point(0,230,178,22,2);ball(6,-6,242,194,6,9,4);
   both(i=>{for(let j=0;j<4;j++){
    spike(j%2?1:0,i*(86+j*6),204+j*8,88-j*22,13,i*(177+j*10),312-j*19,55-j*23,2)
   }});
   break
  }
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


/* FIT516 */
// 5.16 • non-destructive bind-pose tailoring shared by previews and the Boardwalk.
// Retain the armature, attachment points and body size choices used in saved looks.
function tailor516(A,url){
 if(!A.skin)return;

 const pants=url.startsWith('bottom/'),shirt=url.startsWith('top/')||/bomber|kimono|coat|jacket/.test(url);
 if(!shirt&&!pants)return;
 const p=A.pos,n=A.nrm,gauss=(y,r)=>Math.exp(-(y*y)/(r*r));
 const names=Array.from(A.joints,i=>A.names[i].split(':').pop());
 const tee=/\/(?:tee|jersey|polo|vneck)(?:-fem)?\.glb$/.test(url);
 const knit=tee||/hoodie|sweater|flannel|zipup/.test(url);
 const arms=[names.indexOf('LeftArm'),names.indexOf('RightArm')];
 const elbows=[names.indexOf('LeftForeArm'),names.indexOf('RightForeArm')];
 for(let i=0,j=0;i<p.length;i+=3,j+=4){
  const x=p[i],s=x<0?-1:1,X=Math.abs(x),y=p[i+1],z=p[i+2];
  if(pants){
   if(y<.89&&X>.001&&!/skirt/.test(url)){
    const taper=((/baggy|cargo|sweats/.test(url)?.072:.147)*gauss(y-.275,.196)+.065*gauss(y-.552,.058));
    p[i]=x-s*taper*(X-(.12-.021*Math.max(0,y-.23)));
    p[i+2]=z*(1-taper);
    if(/shorts|bball/.test(url)){
     const hem=sm((.87-y)/.177);
     p[i]=s*(.101+(Math.abs(p[i])-.101)*(1-.104*hem));
     p[i+2]*=1-.095*hem;
    }
   }
   continue
  }
  let sleeve=0;
  for(let k=0;k<4;k++)if(/Arm|Hand/.test(names[A.jidx[j+k]]))sleeve+=A.wts[j+k];
  // Relax the shoulder line across the shirt and cap. Both pieces
  // share the same slope so that the torso meets the upper arm.
  const shoulder=sm((y-1.304)/.132)*sm((X-.038)/.216);
  const waist=gauss(y-1.118,.15),neck=sm((1.49-y)/.123);
  const ax=.2504+(1.1755-y)*(y<1.1755?.19:.261),az=.008+(1.1755-y)*(y<1.1755?.192:.033);
  const w=sm((sleeve-.03)/.76);
  const thickness=/puffer/.test(url)?.088:/hoodie|sweater|coat/.test(url)?.042:0;
  const chest=1-.054*neck+.058*waist+.035*gauss(y-.98,.071);
  // Reduce the shoulder cap and taper down to a fitted cuff.
  // Keep the jacket's different trims, pocket panels and UV seams.
  const elbow=gauss(y-1.173,.057),cuff=sm((1.108-y)/.085);
  const fit=.806-.105*sm((1.34-y)/.13)-.018*elbow-.055*cuff+thickness;
  p[i]=s*(X*chest*(1-w)+(ax+(X-ax)*fit)*w);
  p[i+1]=y-.029*shoulder;
  // Curve the yoke down towards the shoulder, overlapping the sleeve
  // even on narrow fits. Ease the waist and retain the jacket hem.
  if(w<.6){
   const seam=sm((y-1.375)/.071)*sm((X-.062)/.087);
   p[i+1]+=.013*seam-.011*sm((X-.081)/.145)*sm((y-1.348)/.123);
   p[i]*=1-.016*seam;
   if(knit)p[i+1]+=.012*seam*(1-sm((X-.142)/.052))
  }
  p[i+2]=z*(1-.025*waist)*(1-w)+(az+(z-az)*(fit+.046))*w;
  if(w>.99){
   // Both panels follow the same elbow bend. Tuck each hidden
   // extension into the neighbouring sleeve to avoid a second bulge.
   const index=s>0?0:1,upper=arms[index],fore=elbows[index],side=A.jidx[j]===fore;
   if(upper<0||fore<0)continue;
   const u=sm((1.242-y)/.132);
   const taper=1-.195*(side?sm((y-1.141)/.059):sm((1.186-y)/.062));
   p[i]=s*ax+(p[i]-s*ax)*taper;
   p[i+2]=az+(p[i+2]-az)*taper;
   A.jidx[j]=upper;A.jidx[j+1]=fore;
   A.wts[j]=1-u;A.wts[j+1]=u;A.wts[j+2]=A.wts[j+3]=0;
   // Gradual change of circumference from biceps to the wrist band.
   // Project wide rings around the arm axis, retaining the cuff seam.
   const length=Math.hypot(p[i]-s*ax,p[i+2]-az);
   const radius=.044+.016*sm((y-1.173)/.112)-.009*sm((1.131-y)/.093)+thickness*.055;
   const t=sm((1.345-y)/.104)*sm((length/radius-.70)/.33);
   const m=1+.82*t*(radius/Math.max(length,.001)-1);
   p[i]=s*ax+(p[i]-s*ax)*m;p[i+2]=az+(p[i+2]-az)*m;
   // Fit knits in an arm-aligned frame, independent of sleeve
   // length. The cuff follows the biceps, then falls toward the outside.
   if(knit&&y>1.18){
    const along=(X-.187)*.25-(y-1.42)*.968;
    const lateral=(X-.187)*.968+(y-1.42)*.25;
    const sweep=sm((along+.067)/.123)*(1-sm((along-.164)/.065));
    const armLine=.187+.25*along,zLine=along*.0318;
    const r0=Math.hypot(lateral,z-zLine);
    const r1=(tee?.068:.07)-.008*sm((along-.039)/.148);
    const drape=1+sweep*(r1/Math.max(r0,.022)-1);
    const x=armLine+.968*lateral*drape,z1=zLine+(z-zLine)*drape;
    const edge=sm((lateral+.079)/.156);
    const weight=sm((along+.079)/.102)*(1-sm((along-.153)/.071));
    const low=sm((along+.01)/.123)*(tee?.031:.021);
    const y1=1.42-.968*along+.25*lateral*drape-.025*(1-sm((along+.023)/.18))-(.14+.81*edge)*low;
    p[i]+=weight*(s*x-p[i]);p[i+1]+=weight*(y1-p[i+1]);p[i+2]+=weight*(z1-p[i+2]);
   }
   // Smooth the highlight over the two underlying sleeve meshes.
   const f=.93*gauss(y-1.167,.105),dx=p[i]-s*ax,dz=p[i+2]-az;
   const dy=.203*s*dx+.12*dz,r=Math.hypot(dx,dy,dz)||1;
   n[i]=n[i]*(1-f)+dx*f/r;n[i+1]=n[i+1]*(1-f)+dy*f/r;n[i+2]=n[i+2]*(1-f)+dz*f/r
  }
  // Mark the original GLB's inner fabric panel, preserving its shaded UV.
  // A positive U offset identifies the panel to both shaders.
  const k=i/3,m=url.match(/^top\/(jacket|suit|leather|denim)(?:-fem)?\.glb$/);
  if(m){
   const [start,count]=({jacket:[720,45],denim:[680,45],leather:[680,20],suit:[664,30]})[m[1]];
   if(k>=start&&k<start+count){p[i+2]+=.0022;A.uv[2*k]+=2;A.shirtPanel=true}
  }
 }
}
// Keep the outsole planted and preserve the original distance
// between the laces, padded collar and pull tab on high-tops. Fit
// shoes once in bind space, ahead of the animated attachments.
const fittedShoes=new WeakMap();
function lowShoe516(piece){
 if(piece.slot!=='shoes'||!piece.A.skin||!/sneaker|runner|hightop|high-top|lightup|flame-walker|skate/.test(piece.k))return;
 const A=piece.A;
 if(fittedShoes.has(A)){piece.A=fittedShoes.get(A);return}
 const p=A.pos.slice(),tall=/hightop|high-top|flame-walker/.test(piece.k);
 let lo=Infinity;
 for(let i=1;i<p.length;i+=3)lo=Math.min(lo,p[i]);
 for(let i=0;i<p.length;i+=3){
  const h=p[i+1]-lo,ankle=Math.sign(p[i])*.120,cuff=sm((h-.108)/.093);
  p[i]=ankle+(p[i]-ankle)*(.809-.166*cuff);
  p[i+2]*=1.005-.215*cuff;
  // Thin the chunky outsole without flattening the laces or folding
  // down the padded tongue. Keep low skate shoes snug at the ankle.
  const arch=sm((h-.027)/.095);
  p[i+1]=lo+h*(tall?.690:.805)+.006*arch+(piece.k.includes("skate")?.011*arch:0);
 }
 piece.A={...A,pos:p};
 fittedShoes.set(A,piece.A)
}

// 5.16 • tailored garments. Custom hardware is appended in bind space and
// shares the garment's draw call. Static jewelry has its own socket and no
// hidden GLB dependency. Numeric IDs here are appearance keys, never item IDs.
const atelier516=new Map([["N001","Day Trip Sack","back","-","b86947","6aede3","f8d791"],["N002","Rattan Lunch Basket","back","-","e89e4b","9b402a","eaffef"],["N003","Towel Sling","back","-","f5e3b2","2897bd","f76642"],["N004","Beach Cleanup Cargos","bottom","cargo","798452","cfa760","f0dd96"],["N005","Cliff Walk Capris","bottom","skinny","4d90bb","ffd992","ede9d7"],["N006","Diner Pleats","bottom","skirt","bd2f43","ffe5d7","161e31"],["N007","Seaside Wrap Skirt","bottom","miniskirt","158a93","ffd5a5","c6ffee"],["N008","Shelling Overalls","bottom","jeans","294979","e78741","fdd15c"],["N009","Sunset Swim Trunks","bottom","shorts","f2695b","fbc346","47368c"],["N010","Taffy Cutoffs","bottom","shorts","50a0bb","f95893","f8f4df"],["N011","Arcade Entry Band","bracelet","-","e66359","fbd14a","1b406b"],["N012","Low Tide Bangle","bracelet","-","aa5438","d78b46","fddf9f"],["N013","Summer Camp Braid","bracelet","-","1b7b77","f86f63","ffd351"],["N014","Dock Ring Hoops","earrings","-","9f572e","eeb048","fff5ac"],["N015","Lemon Studs","earrings","-","398352","f9c528","fffdd7"],["N016","Pearl Drops","earrings","-","8397a2","e0e3f6","ffffe8"],["N017","Lemonade Shades","glasses","catseye","7f572e","fbc727","fcfee3"],["N018","Sand Dollar Specs","glasses","round","b0764b","ffd485","c1f7ef"],["N019","Ticket Booth Readers","glasses","rect","274162","d95a38","f9cd86"],["N020","Garden Plot Sunhat","hat","bucket","d1a35c","fbae45","fdfde8"],["N021","Last Ferry Knit Cap","hat","beanie","744877","f57b92","fcd4d1"],["N022","Morning Paper Cap","hat","beret","75503b","d2a36c","f7e3ce"],["N023","Pier Porter Cap","hat","cap","003356","f0a547","fddc79"],["N024","Sun Tea Visor","hat","cap","e5a147","afd998","fbe9bc"],["N025","Dune Daisy Clips","head","-","3b9675","ffa51d","fff7eb"],["N026","Knot Club Bandana","head","bandana","d7453e","f79b22","faf1d3"],["N027","Swim Team Headband","head","headband","106cab","f1e36b","fffaf7"],["N028","Beach Pebble Pendant","neck","-","417273","b7c8ca","dededf"],["N029","Ferry Pass Lanyard","neck","-","155d85","f05b50","ffe3ae"],["N030","Tide Knot Choker","neck","-","1c6390","27aaa7","ffd998"],["N031","Beach Grass Espadrilles","shoes","flats","9c8a50","d8bc76","fed686"],["N032","Boardwalk High Tops","shoes","hightops","124586","3cb5c2","fff6d3"],["N033","Deck Canvas Lows","shoes","skate","e14936","997050","fff2da"],["N034","Driftwood Sandals","shoes","sandals","864133","d37a42","e4ce9b"],["N035","Foam Float Slides","shoes","slides","46b9ce","ffffff","14458c"],["N036","Harbor Rain Boots","shoes","boots","e89523","fce246","4b3a2c"],["N037","Reef Walkers","shoes","clogs","173658","62ce93","45f0df"],["N038","Beachcomber Tank","top","tank","3498af","cc924f","f9e7c4"],["N039","First Mate Vest","top","polo","9b6634","4a341f","f8be55"],["N040","Harbor Henley","top","vneck","e9d7a1","b4743f","774733"],["N041","Night Ferry Sweater","top","sweater","142f58","fff6e0","e75141"],["N042","Pier Picnic Blouse","top","blouse","db5343","ffefce","9c2430"],["N043","Poolside Camp Shirt","top","polo","f3aa70","24504b","449f71"],["N044","Sandbar Rash Guard","top","sweater","04486e","36bcae","fcef95"],["N045","Sunblock Tee","top","tee","c25339","ffba49","fffff1"],["N046","Lap Timer","watch","-","182a34","f79525","c6f4ff"],["N047","Pier Clock Watch","watch","-","573b2b","fbd996","fff9e7"],["N048","Sunny Side Watch","watch","-","d2602d","ffbc24","fff9e0"],["N049","Boogie Buddy","back","-","059fab","fcee79","f44734"],["N050","Missing Picnic Pack","back","-","7c4732","ad8e79","ffe8be"],["N051","Beacon Bell Bottoms","bottom","baggy","223772","e7413e","ffe0c1"],["N052","Pocket Pelican Shorts","bottom","bball","4c98c4","fc8629","f7eae0"],["N053","Sidewalk Chalk Skort","bottom","miniskirt","22314a","f46a9c","5ce8ef"],["N054","Umbrella Culottes","bottom","skirt","f98d45","0caa99","ffe3ab"],["N055","Beach Glass Mosaic","bracelet","-","989faa","2fc29f","55d8f9"],["N056","Tiny Tool Belt","bracelet","-","804324","be8052","ffb842"],["N057","Bait Shop Pair","earrings","-","e63729","f78094","fff9e8"],["N058","Twin Kites","earrings","-","0967aa","ff577f","ffdd4c"],["N059","Celery Stick Frames","glasses","square","377849","66ca69","edf899"],["N060","Crab Cam Specs","glasses","round","c1203a","ff5d42","fffff2"],["N061","Postcard Panorama","glasses","visor","316aa0","ff8654","fff5de"],["N062","Cooler Lid Cap","hat","snapback","1f8cad","f05043","fff8ed"],["N063","Paper Boat Admiral","hat","cap","6a8192","f9f2e7","e44b40"],["N064","Sundae Sombrero","hat","cowboy","c48034","f49686","f5db9c"],["N065","Tackle Box Bucket","hat","bucket","32564a","fac158","e3a15e"],["N066","Beach Radio Headset","head","headset","47302c","e38a26","fee3b8"],["N067","Sandpiper Fascinator","head","-","3a5f8f","7ae6d6","f3b950"],["N068","Sunken Treasure Scarf","head","durag","aa6033","f3d468","8e2517"],["N069","Buoy Parade Necklace","neck","-","017c93","fa4e37","feeac2"],["N070","Room Key Pendant","neck","-","e14855","f9aed5","f7cd61"],["N071","Wind Sock Scarf","neck","-","d33345","fff4d1","57acb1"],["N072","Flip Flop Flippers","shoes","sandals","3376bf","f3db31","23d4cc"],["N073","Gull Feet Slippers","shoes","clogs","f07c24","fbea84","e54123"],["N074","Lobster Pot Moccasins","shoes","loafers","97403c","f58a25","ffe7a2"],["N075","Skate Night Quads","shoes","hightops","512a91","f15caa","7bfbff"],["N076","Captain's Day Off","top","blouse","17476c","3ccc9e","ff936a"],["N077","Lobster Bisque Bib","top","tee","f6eaca","ec4728","8e3026"],["N078","Rockabilly Bowling Shirt","top","polo","172849","fd76a6","f2decf"],["N079","Salt Marsh Anorak","top","zipup","296153","e7c47b","fcc253"],["N080","Sandcastle Engineer Smock","top","hoodie","287691","f7b227","f35f37"],["N081","Low Tide Hourglass","watch","-","a06135","fdcf74","eafff8"],["N082","Lunch Break Dial","watch","-","423151","c0cae1","fcf8e9"],["N083","Dockhand Drawstrings","bottom"],["N084","Night Shift Jeans","bottom"],["N085","Pizza Party Shorts","bottom"],["N086","Puddle Jumpers","bottom"],["N087","Riptide Board Shorts","bottom"],["N088","Ultraviolet Track Pants","bottom"],["N089","Wild Fern Baggy Jeans","bottom"],["N090","Sea Glass Bracelet","bracelet"],["N091","Gold Doubloon Monocle","glasses"],["N092","Midnight Shades","glasses"],["N093","Butter Me Up Bucket","hat"],["N094","Coconut Cabana","hat"],["N095","Extra Cheese Chef Hat","hat"],["N096","Frostbite Beanie","hat"],["N097","Pinchy Crab Cap","hat"],["N098","Reef Snapback","hat"],["N099","Rubber Duck Crown","hat"],["N100","Shark Bite Snapback","hat"],["N101","Storm Chaser Headset","hat"],["N102","Silver Rope Chain","neck"],["N103","Bubblegum Platforms","shoes"],["N104","Cloud Runners","shoes"],["N105","Moon Jelly Runners","shoes"],["N106","Pepperoni High Tops","shoes"],["N107","After Hours Biker","top"],["N108","Cherry Bomb Varsity","top"],["N109","Crab Shack Baseball Jersey","top"],["N110","Desert Sun Denim","top"],["N111","Duck Patrol Raincoat","top"],["N112","Jelly Jam Windbreaker","top"],["N113","Palm Royale Resort Shirt","top"],["N114","Varsity Wave Jacket","top"],["N115","Steel Tide Watch","watch"],["N116","Cabana Stripe Chinos","bottom"],["N117","Soda Pop Skirt","bottom"],["N118","Voltage Joggers","bottom"],["N119","Moonlight Cat Eyes","glasses"],["N120","Speed Trap Shades","glasses"],["N121","Astronaut Bucket","hat"],["N122","Fly Agaric Bonnet","hat"],["N123","Jellyfish Bucket Hat","hat"],["N124","Maraschino Beret","hat"],["N125","Midnight Bat Beanie","hat"],["N126","Orbiting Saturn Halo","hat"],["N127","Sunset Sheriff Stetson","hat"],["N128","Hot Butter Skaters","shoes"],["N129","Lagoon Loafers","shoes"],["N130","Permafrost High Tops","shoes"],["N131","Quack Pack Boots","shoes"],["N132","Forest Sprite Sweater","top"],["N133","Great White Lifeguard Tee","top"],["N134","Order Up Overcoat","top"],["N135","Sea Patrol Fleece","top"],["N136","Slice Club Hoodie","top"],["N137","Thunder Run Racing Jacket","top"],["N138","Prize Counter Pack","back","-","204071","38e2d7","f36d90"],["N139","Buried Treasure Shorts","bottom","shorts","6c352d","e58b23","fff0a8"],["N140","Port and Starboard Specs","glasses","round","5a3027","f49536","2feaff"],["N141","All Aboard Cap","hat","cap","132a65","ecc248","f45450"],["N142","Wishing Well Locket","neck","-","2b5478","66dafa","e9b54c"],["N143","Two Left Feet","shoes","loafers","6c342e","ffa853","fff0cd"],["N144","Pier Theater Blazer","top","suit","8b1439","ff673c","ffe17b"],["N145","Seawall Souvenir Jacket","top","denim","113976","3ae8f6","fbd855"],["N146","Last Ferry Watch","watch","-","133780","4de3d7","ff6d48"],["N147","Captain’s Paper Fleet","back","-","538bb6","fc5e46","ffeaaf"],["N148","King of the Sandbar","hat","bucket","954923","fbbe5b","75e7e0"],["N149","High Tide Tap Shoes","shoes","dress","075372","31e7ff","ffcd60"],["N150","Deepwater Peacoat","top","jacket","122749","46dfab","fbbd46"],["P001","Jumbo Juice Box","back","-","a8197d","ff6745","ffed53"],["P002","Karaoke Night Case","back","-","442372","31ffdb","ff5dba"],["P003","Manta Messenger Bag","back","-","16325b","11bcb5","7afdfa"],["P004","Midnight Courier Pack","back","-","112947","d093fa","3bfff8"],["P005","Pinball Pack","back","-","53085f","f952ac","52fcf4"],["P006","Afterglow Wrap Pants","bottom","chinos","3c1a43","e45a2e","ffac5e"],["P007","Arcade Token Jeans","bottom","ripped","211b59","eb358b","fff65d"],["P008","Cabaret Fringe Skirt","bottom","miniskirt","551041","f7862d","ffdf76"],["P009","Deep Groove Flares","bottom","baggy","0e1a3f","6d44e6","57fff5"],["P010","Finish Line Tearaways","bottom","track","4d1738","f42750","4afaff"],["P011","Flying Fish Boardshorts","bottom","bball","0e477c","0df4dc","fcb333"],["P012","Light Rail Shorts","bottom","shorts","1b1356","fd29a5","4ce5ff"],["P013","Pickleball Pleats","bottom","skirt","11253b","bfee2e","ecffb0"],["P014","Scuba Cargo Pants","bottom","cargo","203753","00c0ff","55ffcc"],["P015","Snack Attack Trunks","bottom","shorts","7e062a","ff5241","ffdb42"],["P016","Circuit Breaker Cuff","bracelet","-","20283b","486dfa","35fbff"],["P017","Glowstick Corsage","bracelet","-","56146d","fd56cd","ffe458"],["P018","Mini Golf Bangle","bracelet","-","146c43","c4ff4c","ff4048"],["P019","Disco Shrimp Drops","earrings","-","6d224b","ff7769","fff4be"],["P020","Moonlit Maracas","earrings","-","393084","59f5ec","fe7bdc"],["P021","Neon Needle Studs","earrings","-","23365d","66defc","ffbd46"],["P022","Equalizer Goggles","glasses","ski","0c1139","ff8038","ffe14d"],["P023","Paddleboat Specs","glasses","round","071b57","54fcff","ffab53"],["P024","Pier Heartbreakers","glasses","heart","850331","ff508c","fff5ff"],["P025","Pool Hall Aviators","glasses","aviator","015447","49fa89","ffdb4f"],["P026","Shutter Speed Shades","glasses","round","081641","b842fa","33ffeb"],["P027","Boardwalk Rodeo Hat","hat","cowboy","51203f","e64d39","fbd850"],["P028","Break Point Visor","hat","cap","0f4652","d8fe30","4dfff4"],["P029","Funnel Cake Fascinator","hat","beret","6f2c23","fb952c","fff5de"],["P030","House Lights Top Hat","hat","tophat","241640","ff4688","ffec7d"],["P031","Rooftop Trilby","hat","fedora","111a34","6083ff","65f6ff"],["P032","Signal Buoy Beanie","hat","beanie","8c0c43","f44542","77fff9"],["P033","Ticket Tornado Cap","hat","trucker","2a1151","f72388","fdea38"],["P034","Axolotl Headband","head","headband","b53578","ff809d","ffecbd"],["P035","Bass Bin Earmuffs","head","headset","1a1238","c041fb","5cf2ff"],["P036","Perfect Game Hairpins","head","-","171742","ff3780","fdfeff"],["P037","Photo Booth Bow","head","-","810957","ff318c","42ffea"],["P038","Backstage Pass Chain","neck","-","26113e","f441ee","a6f743"],["P039","Hot Sauce Pendant","neck","-","870f22","ff2e1c","ffea21"],["P040","Riptide Choker","neck","-","032d5f","00aefa","7df7ff"],["P041","Crab Walk Sandals","shoes","sandals","5a143a","fa3f31","fff345"],["P042","Kickflip Slip-Ons","shoes","skate","1b1e51","45faba","e356fa"],["P043","Laser Tag High Tops","shoes","hightops","1a183a","fe235c","35f8ff"],["P044","Marquee Platforms","shoes","platform","160e2d","df7d1f","ffff85"],["P045","Night Ferry Loafers","shoes","loafers","132144","45feab","ff3d5a"],["P046","Pit Lane Sneakers","shoes","sneakers","29142c","ff2731","fdc849"],["P047","Razor Reef Cleats","shoes","runners","083157","5b85e6","5ff2ff"],["P048","Rhythm Step Runners","shoes","runners","40105d","ff27ae","fefad9"],["P049","Rocket Pop Trainers","shoes","skate","20247e","fe4053","45f2ff"],["P050","Tide Gauge Boots","shoes","boots","142665","069ae4","6effff"],["P051","Halfpipe Pullover","top","sweater","192969","2847fb","44feff"],["P052","Lionfish Track Jacket","top","zipup","3b1046","ff4322","ffaf35"],["P053","Lost Tourist Vest","top","polo","205451","f6dc28","f95345"],["P054","Marina Motocross Jersey","top","jersey","0b2241","fa3526","9bfef8"],["P055","Midnight Diner Shirt","top","polo","0b2442","ff408e","64ffff"],["P056","Mirrorball Halter","top","tank","392655","a87ce7","e3fffd"],["P057","Quarter Drop Hoodie","top","hoodie","332460","ffd454","45fcf9"],["P058","Reef Diver Bolero","top","croptop","681759","ff4953","ffab69"],["P059","Velvet Rope Blazer","top","suit","180b28","fc1483","fba6e5"],["P060","Wake Line Anorak","top","zipup","04234b","0584f8","73ffed"],["P061","Depth Charge Watch","watch","-","102c37","14c478","9aff63"],["P062","Lap Leader Stopwatch","watch","-","190c51","ff275b","7bf9fb"],["P063","Last Call Chronograph","watch","-","023646","93e65b","f3ff71"],["P064","Lucky Seven Watch","watch","-","7b0d28","ff8b33","fff35b"],["P065","Sapphire Hoops","earrings"],["P066","Neon Visor","glasses"],["P067","Thunder Headphones","head"],["P068","Amethyst Cuban Chain","neck"],["P069","Holo High-Tops","shoes"],["P070","Koi Dragon Kimono","top"],["P071","Violet Storm Bomber","top"],["P072","Rose Gold Watch","watch"],["P073","Emergency Beach Day","back","-","181250","ff3da4","6ff6ff"],["P074","Last Ride of the Night","back","-","241262","68fbff","ffe448"],["P075","Arcade Carpet Cargos","bottom","cargo","15104b","f345d6","5dff98"],["P076","Dancing Koi Culottes","bottom","skirt","072642","1bd8fe","ff8342"],["P077","High Striker","bracelet","-","681130","fb4e29","ffd35f"],["P078","Ticket Eater","bracelet","-","0b3254","45ebff","ff76dd"],["P079","Match Point","earrings","-","312466","ffe944","fb66ac"],["P080","Twin Tide Pools","earrings","-","055674","74fcf3","fc9d47"],["P081","Sunset Matinee","glasses","aviator","382265","ff6549","fcd34e"],["P082","Wiper Blades","glasses","sport","003966","12e9ea","ffed85"],["P083","Popcorn Panic","hat","tophat","b50033","f8ca48","fff3b5"],["P084","The Fry Heist","hat","bucket","14296b","ff822a","ffdd55"],["P085","The Ferris Hairband","head","headband","391267","58eafa","ff56d4"],["P086","Boardwalk Breaker Box","neck","-","392e56","80eeff","ff498e"],["P087","Lost and Flounder","neck","-","094d7d","23fdfc","fbb119"],["P088","Left On Read","shoes","sneakers","232244","4c77ff","61ffaa"],["P089","Pier Pressure Pogo Boots","shoes","boots","2b136e","dc42fd","6affde"],["P090","Boardwalk After Dark","top","jacket","150b46","f94daf","41fffe"],["P091","Closing Time Bowling Shirt","top","polo","153361","ff522d","feeece"],["P092","Open Tab Tuxedo","top","suit","190d22","fd545a","f9d16d"],["P093","Five More Minutes","watch","-","092863","b756ea","fffd71"],["P094","Rip Current Roulette","watch","-","102250","0abdfb","8bffef"],["P095","Cinder Trail Pants","bottom"],["P096","Ghost Ship Pinstripes","bottom"],["P097","Painted Canyon Jeans","bottom"],["P098","Golden Lion Cuff","bracelet"],["P099","Golden Trident Earrings","earrings"],["P100","Deep Disco Visor","glasses"],["P101","Gold-Rim Aviators","glasses"],["P102","Sugar Heart Shades","glasses"],["P103","Admiral's Golden Hat","hat"],["P104","Frost Festival Crown","hat"],["P105","Ghost Captain Tricorn","hat"],["P106","Pina Colada Fedora","hat"],["P107","Tiny Frog Friend","hat"],["P108","Golden Anchor Chain","neck"],["P109","24K Sneakers","shoes"],["P110","Batwing Platforms","shoes"],["P111","Flashpoint Trainers","shoes"],["P112","High Noon Spurs","shoes"],["P113","Shark Tooth Clogs","shoes"],["P114","Zero Gravity Boots","shoes"],["P115","Cosmic Flight Bomber","top"],["P116","Emberwing Jacket","top"],["P117","Floatie Fleece","top"],["P118","Iceberg Expedition Coat","top"],["P119","Royal Velvet Coat","top"],["P120","Golden Captain's Watch","watch"],["P121","Cathedral of the Deep","back","-","260c56","31e1fa","ffc468"],["P122","Interdimensional Snack Machine","back","-","3c115f","fe2ad4","40effe"],["P123","Impossible Aquarium","bottom","cargo","022c65","05b1e1","58ffc2"],["P124","The Great Pearl Escape","bracelet","-","0b3174","30fcff","fcfcd1"],["P125","The Sun and Its Stand-In","earrings","-","440d66","fc6736","ffe738"],["P126","Twin Tunnels of Love","glasses","heart","630f56","ff5594","54ffeb"],["P127","The Lighthouse Is Occupied","hat","bucket","39136c","0df5fd","ffd565"],["P128","The Moon Has Visitors","head","-","100e46","eeb1ff","77ffff"],["P129","Bottle of Bad Weather","neck","-","102471","6342fa","5dfaff"],["P130","Walk the Plankton","shoes","runners","062963","18f7cf","51adff"],["P131","Undertow Opera Coat","top","jacket","0e1250","097ded","52fff1"],["P132","Borrowed Timepiece","watch","-","2e125e","fdac37","59feef"],["P133","Cape of Stars","back"],["P134","Phoenix Wings","back"],["P135","Snowdrift Pants","bottom"],["P136","Starfield Cargos","bottom"],["P137","Black Hole Shades","glasses"],["P138","Crown of the Deep","hat"],["P139","Glacier Horns","hat"],["P140","Sunwing Diadem","hat"],["P141","Halo of First Light","head"],["P142","Chain of the Seven Seas","neck"],["P143","Davy Jones Dress Boots","shoes"],["P144","Flame Walkers","shoes"],["P145","Solar Flare Sneakers","shoes"],["P146","Toadstool Stompers","shoes"],["P147","Blackwater Officer Coat","top"],["P148","Firebird Flight Suit","top"],["P149","Gilded Outlaw Vest","top"],["P150","Eternal Diamond Watch","watch"]].map(([id,name,slot,b,a,c,e])=>{
 const key=!b||b==='-'?'':(slot==='head'?'hat':slot)+'/'+b;
 return [name,{id,name,slot,key,solid:b==='-',newDesign:!!b,premium:id[0]==='P',num:Number(id.slice(1)),colors:[a,c,e]}]
}));
export function wearableSlot516(title){return atelier516.get(title)?.slot}
const atelierCache516=new WeakMap(),socketCache516=new Map();
function style516(v,av){
 const on=v.cfg.parts;
 for(const [slot,name] of Object.entries(av?.wear||{})){
  const d=atelier516.get(name);
  if(!d||d.slot!==slot||v.pic&&BELOW.includes(slot))continue;
  let x=on.find(p=>p.slot===slot);
  if(d.solid){
   const arm=slot==='watch'||slot==='bracelet';
   const e=arm?{...LIST['watch/gold']}:{bone:['neck','back'].includes(slot)?'Spine2':'Head'};
   x={slot,k:'custom/'+d.id,e,t:[W1,W1],shine:arm?.42:.26};
   on.push(x)
  }
  if(!x)continue;
  x.design516=d.id;
  // Dyes belong to the equipped design, never the slot or a shared GLB.
  const dye=d.premium&&av.vaultDyes21?.[d.id];
  if(typeof dye==='string'&&/^#[a-f0-9]{6}$/i.test(dye))x.e={...x.e,vaultDye21:hex(dye)};
  if(d.newDesign){
   const mesh=x.A;
   let cache=socketCache516;
   if(mesh){
    cache=atelierCache516.get(mesh);
    if(!cache)atelierCache516.set(mesh,cache=new Map())
   }
   if(!cache.has(d.id))cache.set(d.id,sew516(mesh,d));
   x.A=cache.get(d.id);x.t=[W1,W1];
   if(d.id==='N005')x.e={...x.e,covers:['hips']};
   x.e={...x.e,twoSided:true};x.shine=['watch','earrings','glasses','neck','bracelet'].includes(slot)?.36:.11;
  }
  if(d.premium||d.num>=138){
   x.fx516=d.premium?(d.num>=121?3:d.num>=73?2:1):d.num>=147?1.2:.65;
   x.code516=d.num+(d.premium?0:150);
   x.e={...x.e,fx516:x.fx516};
  }
 }
}
function sew516(a,d){
 const {id,slot,premium}=d,{PI,cos,sin,hypot}=Math,TAU=2*PI;
 const hat=slot==='hat'||slot==='head',legs=slot==='bottom',shoe=slot==='shoes',top=slot==='top',glass=slot==='glasses',skin=!!a?.skin;
 const pos=Array.from(a?.pos||[]),nrm=Array.from(a?.nrm||[]),idx=Array.from(a?.idx||[]),uv=[];
 const jidx=Array.from(a?.jidx||[]),wts=Array.from(a?.wts||[]);
 const velvet=id==='P059';
 const img=document.createElement('canvas');img.width=img.height=velvet?512:top||legs||shoe?256:a?128:64;
 const ctx=img.getContext('2d'),C=d.colors.map(x=>'#'+x).concat(['#131430','#fff7e7','#e93e47','#48ceb7','#f5be56','#4c80cc','#a37650','#d386fb','#ff99a6','#c5d7e6','#487253','#683445','#000018']);
 ctx.scale(img.width/256,img.height/256);ctx.lineCap='round';ctx.lineJoin='round';
 const color=k=>typeof k==='number'?C[k]:k;
 const rect=(k,x,y,w,h)=>{ctx.fillStyle=color(k);ctx.fillRect(x,y,w,h)};
 const dot=(k,x,y,r,h=r)=>{ctx.fillStyle=color(k);ctx.beginPath();ctx.ellipse(x,y,r,h,0,0,TAU);ctx.fill()};
 function line(k,w,...v){
  ctx.beginPath();for(let i=0;i<v.length;i+=2)ctx[i?'lineTo':'moveTo'](v[i],v[i+1]);
  if(!w){ctx.closePath();ctx.fillStyle=color(k);ctx.fill()}else{ctx.strokeStyle=color(k);ctx.lineWidth=w;ctx.stroke()}
 }
 const gradient=(i,j,y=225)=>{const g=ctx.createLinearGradient(0,0,0,y);g.addColorStop(0,C[i]);g.addColorStop(1,C[j]);return g};
 function wave(k,y,h,t,w=4){const v=[];for(let j=0;j<65;j++)v.push(j*4,y+h*sin(j*t));line(k,w,...v)}
 function checks(x,y,w,h,s,b){
  for(let j=0;j<h;j+=s)for(let i=0;i<w;i+=s)if((i/s+j/s)%2===0)rect(b,x+i,y+j,s,s)
 }
 function star(k,x,y,r,t=4){const v=[];for(let i=0;i<2*t;i++){let a=i*PI/t,l=i%2?r*.41:r;v.push(x+sin(a)*l,y+cos(a)*l)}line(k,0,...v)}
 function stripes(x0,y0,x1,y1,w,n,dx,dy,b){for(let i=0;i<n;i++)line(typeof b==='object'?b[i%b.length]:b,w,x0+dx*i,y0+dy*i,x1+dx*i,y1+dy*i)}
 function palm(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);line(2,3,0,14,2,0,-2,-12);for(const i of [-1,1]){line(1,0,-2,-12,8*i,-19,18*i,-9,8*i,-13);line(2,0,-2,-13,8*i,-10,16*i,-3,7*i,-5)}ctx.restore()}
 function fish(k,x,y,s=1){ctx.save();ctx.translate(x,y);ctx.scale(s,s);dot(k,0,0,15,7);line(k,0,-10,0,-23,-9,-22,9);dot(3,8,-1,1.7);line(4,2,2,-4,0,0,2,4);ctx.restore()}
 const signs=[-1,1],both=f=>signs.forEach(f),seq=(n,f)=>{for(let i=0;i<n;i++)f(i,i/n*TAU)};
 if(velvet)C.splice(0,3,'#4a1737','#92506e','#dfab86');
 rect(0,0,0,256,256);
 if(a){
  // Coordinate projection follows the glTF's bind pose. Printed panels bend
  // with the underlying skin rather than sliding over the animated outfit.
  for(let j=0;j<pos.length;j+=3){
   let x=pos[j]*1000,y=pos[j+1]*1000,z=pos[j+2]*1000;
   const X=Math.abs(x),side=Math.sign(x);
   if(['N051','P009'].includes(id)&&y<440)pos[j]=(x+side*(X-117)*.47*((440-y)/310))*.001;
   if(id==='N005'&&y<520)pos[j+1]=(.32+.2*(y-129)/391);
   if(id==='N024'||id==='P028')pos[j+1]=(y>185?185+(y-185)*.68:y)*.001;
   if(id==='N061'||id==='P022')pos[j+1]=(100+(y-100)*1.13)*.001;
   if(id==='N020'||id==='N064'){pos[j]*=1+.21*Math.min(1,Math.max(0,(220-y)/52));pos[j+1]+=.009*Math.sin(x*.04)}
   if(id==='N072'&&z>85)pos[j+2]+=.00048*(z-85);
   if(id==='P044'&&y>30)pos[j+1]+=.023*Math.min(1,(y-30)/25);
   const u=shoe?(z+100)*.80:128+x*(top?.34:glass?1:hat?.58:.485);
   const v=shoe?228-y*.82:top?(1570-y)*.347:legs?(1065-y)*.213:glass?199-y*.879:223-y*.51;
   uv.push(Math.max(1,Math.min(254,u))/256,Math.max(1,Math.min(229,v))/256)
  }
  if(top){
   for(const x of [0,192]){rect(gradient(0,3),x,0,64,222);rect(1,x,162,64,7);rect(2,x,174,64,3)}
   rect(1,0,24,256,5);rect(2,0,204,256,4);
   rect(3,0,212,256,4);
   if(/jacket|denim|zipup|suit/.test(d.key)){
    line(3,8,128,32,128,215);line(1,3,128,32,128,215);
    for(const i of signs){line(2,2,128+i*12,26,128+i*23,56,128+i*2,109);line(1,4,128+i*46,164,128+i*24,173)}
   }
  }else if(legs){
   rect(3,0,0,255,19);rect(2,0,18,255,4);
   for(const x of [26,218]){rect(1,x,0,12,218);rect(2,x+4,0,4,219)}
   rect(1,0,191,256,7);rect(2,0,199,256,3)
  }else if(shoe){
   rect(gradient(0,3),0,0,256,229);rect(1,0,188,256,38);rect(2,0,194,256,8);
   line(2,9,18,148,57,134,116,176,222,155);
   stripes(98,114,132,121,5,5,11,5,4)
  }else if(hat){
   rect(gradient(0,3),0,0,256,230);rect(1,0,118,256,15);rect(2,0,135,256,4)
  }else if(glass){
   rect(gradient(0,3,164),0,0,256,234);rect(1,0,76,256,12);rect(2,0,140,256,14);
   rect('rgba(255,255,255,.21)',0,83,256,9);rect('rgba(167,222,255,.1)',0,92,256,26);
   for(const x of [29,134]){line(1,7,x+6,124,x+55,84);line(2,3,x+26,124,x+71,87)}
  }
 }
 // The bottom of the atlas is a bank of tiny color swatches for hardware.
 C.forEach((k,i)=>rect(k,i*16,232,16,24));
 let bone=3;
 const motion=new Array(pos.length/3*4).fill(0);let move=[0,0,0,0];
 function anim(code,x,y,z,build){const prev=move;move=[code,x*.001,y*.001,z*.001];build();move=prev}
 function vertex(k,x,y,z,l,m,n){
  const scale=1/(hypot(l,m,n)||1),i=pos.length/3;
  pos.push(x*.001,y*.001,z*.001);nrm.push(l*scale,m*scale,n*scale);uv.push((k+.5)/16,.952);motion.push(...move);
  if(skin){jidx.push(bone,0,0,0);wts.push(1,0,0,0)}
  return i
 }
 function link(a,b,c,d){idx.push(a,b,c,c,b,d)}
 function ball(k,x,y,z,w,h=w,d=w,n=8){
  const lat=n>10?8:5;
  for(let j=0;j<=lat;j++)for(let i=0;i<n;i++){
   const a=i*TAU/n,b=(j/lat-.5)*PI,l=cos(b)*sin(a),m=sin(b),r=cos(a)*cos(b);
   const q=vertex(k,x+l*w,y+m*h,z+r*d,l/w,m/h,r/d);
   if(j){const next=i==n-1?q+1-n:q+1;link(q-n,next-n,q,next)}
  }
 }
 function rod(k,x,y,z,r,X,Y,Z,R=r,n=7){
  const a=X-x,b=Y-y,c=Z-z,s=hypot(a,b,c)||1;
  const l=hypot(a,b),e=l===0?1:b/l,f=l===0?0:-a/l,h=-c*f/s,g=c*e/s,j=(a*f-b*e)/s;
  const start=pos.length/3;
  for(let i=0;i<n;i++){
   const u=i*TAU/n,A=e*cos(u)+h*sin(u),B=f*cos(u)+g*sin(u),C=j*sin(u);
   vertex(k,x+r*A,y+r*B,z+r*C,A,B,C);vertex(k,X+R*A,Y+R*B,Z+R*C,A,B,C);
   const q=start+i*2,m=start+((i+1)%n)*2;link(q,m,q+1,m+1)
  }
  const p=vertex(k,x,y,z,-a,-b,-c),q=vertex(k,X,Y,Z,a,b,c);
  for(let i=0;i<n;i++){const v=start+i*2,V=start+((i+1)%n)*2;idx.push(p,V,v,q,v+1,V+1)}
 }
 function slab(k,x,y,z,w,h,d,rot=0){
  const rotXY=(a,b)=>[a*cos(rot)-b*sin(rot),a*sin(rot)+b*cos(rot)];
  for(let a=0;a<3;a++)for(const s of signs){
   let q=pos.length/3;
   const N=[0,0,0];N[a]=s;const n=rotXY(...N);
   for(const j of signs)for(const i of signs){
    const p=[0,0,0];p[a]=s;p[(a+1)%3]=s*i;p[(a+2)%3]=j;
    const v=rotXY(p[0]*w/2,p[1]*h/2);
    vertex(k,x+v[0],y+v[1],z+p[2]*d/2,n[0],n[1],N[2])
   }
   link(q,q+1,q+2,q+3)
  }
 }
 function hoop(k,x,y,z,r,w,R=r,axis='z',count=16,bend=0){
  const start=pos.length/3;
  for(let j=0;j<count;j++)for(let i=0;i<5;i++){
   const a=j*TAU/count,b=i*TAU/5,l=cos(a)*cos(b),m=sin(a)*cos(b),n=sin(b);
   const A=cos(a)*r+l*w,B=sin(a)*R+m*w,D=w*n+bend*cos(a)**2;
   if(axis==='z')vertex(k,x+A,y+B,z+D,l,m,n);
   else if(axis==='x')vertex(k,x+D,y+B,z+A,n,m,l);
   else vertex(k,x+A,y+D,z+B,l,n,m);
   const v=start+j*5+i,t=start+j*5+(i+1)%5,V=start+(j+1)%count*5+i,T=start+(j+1)%count*5+(i+1)%5;
   link(v,V,t,T)
  }
 }
 const bead=(k,x,y,z,r)=>ball(k,x,y,z,r,r,r,6);
 function path(k,r,...points){for(let i=1;i<points.length;i++)rod(k,...points[i-1],r,...points[i],r,5)}
 function eyes(x,y,z,r,s=1){both(i=>{bead(3,x+i*r*1.65,y,z,r*s);bead(4,x+i*r*1.65-r*.22,y+r*.3,z+r*.8,r*.35*s)})}
 function flower(x,y,z,r){seq(7,(i,a)=>ball(2,x+sin(a)*r*.62,y+cos(a)*r*.62,z,r*.37,r*.37,r*.24,6));ball(1,x,y,z+4,r*.43,r*.43,r*.31)}
 function fin(k,x,y,z,r,s=1){rod(k,x,y,z,r,x+s*r*2.3,y+r*.6,z,r*.04,5)}
 function minnow(x,y,z,r,k=2){
  ball(k,x,y,z,r,r*.51,r*.4);rod(k,x-r,y,z,r*.22,x-r*1.61,y,z,r*.51,3);bead(3,x+r*.51,y+r*.16,z+r*.34,r*.136)
 }

 // Head pieces, in millimetres from the avatar's Head joint.
 if(hat){
  const flag=(x,y,z,r=1)=>{rod(7,x,y,z,2*r,x,y+55*r,z);slab(2,x+14*r,y+43*r,z,28*r,19*r,3*r,-.18)};
  const dial=(s,y,z,k)=>{rod(3,120*s,y,z,40,159*s,y,z,44,18);rod(k,155*s,y,z,39,164*s,y,z,39,18);hoop(4,165*s,y,z,27,3,27,'x')};
  const stick=(i=1)=>{ball(0,i*83,184,84,27,17,14);slab(2,i*83,184,95,35,8,6,.25*i)};
  switch(id){
   case 'N020':stripes(0,10,256,26,1.6,33,0,6,9);flower(102,160,91,31);ball(13,75,193,96,9,21,5);break;
   case 'N021':stripes(0,0,0,160,2,23,12,0,1);ball(1,0,328,0,34);hoop(2,0,328,0,34,7,34,'y');break;
   case 'N022':checks(0,0,256,180,9,9);ball(0,0,162,116,104,14,65);bead(2,-17,288,1,9);break;
   case 'N023':slab(0,0,252,0,230,46,196);slab(1,0,246,0,234,9,200);ball(1,0,198,130,29,21,9);star(2,128,126,13,5);slab(2,0,198,140,16,14,4,.75);break;
   case 'N024':ball(0,0,165,110,156,12,94);both(i=>{ball(1,i*32,180,-133,31,19,15);slab(2,i*22,143,-145,19,63,5,.36*i)});bead(2,0,180,-147,13);break;
   case 'N025':for(const s of signs){slab(12,s*105,163,66,15,72,10,-s*.54);flower(s*102,176,83,s===1?31:22)}break;
   case 'N026':both(i=>{rod(0,124,96,-27,14,141+i*20,48,-50,5);bead(2,139+i*20,56,-46,7)});bead(1,127,99,-22,19);for(let x=12;x<252;x+=19)star(2,x,103,6);break;
   case 'N027':slab(2,0,160,131,44,29,4);slab(0,0,160,135,6,21,3,-.32);slab(0,0,170,135,15,5,3);break;
   case 'N062':slab(0,0,224,0,237,103,216);slab(2,0,273,0,244,35,228);path(1,9,[-92,278,0],[-71,330,0],[71,330,0],[92,278,0]);slab(1,0,245,119,43,27,8);break;
   case 'N063':for(const i of signs){slab(2,i*54,239,0,137,56,183,-i*.64);slab(1,0,188,i*128,255,69,11);slab(0,0,182,135,142,5,5,.06)}flag(0,278,0,1.45);break;
   case 'N064':stripes(-230,0,-10,234,2,18,25,0,9);stripes(-40,0,-260,234,2,23,25,0,2);ball(1,0,252,0,96,65,96);ball(4,0,295,0,58,41,59);bead(5,0,337,14,25);rod(13,0,353,13,4,15,385,12,2);break;
   case 'N065':both(i=>{slab(0,86*i,192,102,54,46,22);slab(1,86*i,202,116,47,4,4);rod(2,86*i,202,117,2,114*i,140,144);bead(5,114*i,141,144,10);bead(4,114*i,129,144,8)});break;
   case 'N066':both(s=>{dial(s,78,-2,1);slab(3,s*167,87,2,4,17,4);for(let i=0;i<5;i++)bead(4,s*167,77+21*sin(i),21*cos(i),3)});rod(12,-135,105,-25,3,-196,252,-82,1);bead(1,-196,252,-82,6);break;
   case 'N067':for(let j=0;j<4;j++){const x=113+j*9;rod(j%3,104,122,28,13,x,252-j*29,-82-j*28,3);rod(2,105,122,33,2,x,264-j*29,-82-j*28,1)}flower(109,132,48,20);break;
   case 'N068':for(let i=0;i<7;i++)line(2,2,59+i*13,140+sin(i)*12,66+i*13,144+sin(i)*12);line(1,6,143,141,169,115);line(1,6,143,115,169,141);ball(1,0,123,-154,25,34,19);break;
   case 'N141':slab(0,0,252,0,209,55,192);slab(1,0,237,0,228,11,202);bead(1,0,181,133,21);ball(9,0,311,8,28);eyes(0,315,33,5);slab(0,0,337,7,75,19,61);anim(4,19,283,17,()=>flag(36,275,15,1.3));break;
   case 'N148':for(let i=-2;i<=2;i++)anim(7,47*i,195,0,()=>{
    const y=298-Math.abs(i)*28;rod(2,i*47,198,23,26,i*47,y,23,21,11);
    slab(0,i*47,y-24,45,12,21,6);seq(6,(j,a)=>slab(2,i*47+20*cos(a),y,22+20*sin(a),11,21,11));if(i===0)flag(0,y,23)
   });break;
   case 'P027':both(i=>{hoop(2,i*60,177,127,23,5,14);slab(1,i*42,163,134,6,36,6,.31*i);rod(2,133*i,176,0,6,189*i,238,-11,3)});break;
   case 'P028':ball(0,0,157,117,147,10,91);anim(3,95,0,0,()=>bead(1,0,188,152,20));break;
   case 'P029':seq(7,(i,a)=>{hoop(i%2?2:1,83+40*cos(a),242+37*sin(a),65,26,8,21);bead(4,83+61*cos(a),242+56*sin(a),72,4)});bead(2,83,242,76,21);break;
   case 'P030':stripes(0,50,0,141,3,24,11,0,1);seq(18,(i,a)=>{bead(i%2?2:1,130*sin(a),184,130*cos(a),9);rod(7,130*sin(a),167,130*cos(a),7,130*sin(a),181,130*cos(a))});break;
   case 'P031':seq(14,(i,a)=>{const y=29+(i*23)%38;slab(0,122*sin(a),205+y/2,122*cos(a),31,y,27);for(let j=0;j<y/14;j++)bead(j%2?2:1,138*sin(a),208+j*12,138*cos(a),4)});break;
   case 'P032':rod(1,0,310,0,22,0,357,0,12);rod(4,0,327,0,19,0,338,0,17);anim(8,0,361,0,()=>bead(2,0,362,0,14));break;
   case 'P033':checks(0,0,256,135,6,3);for(let j=0;j<10;j++){slab(j%3===0?2:1,60*sin(j*.43),206+j*12,-140-j*7,52,23,8,.18*sin(j*.42));bead(3,60*sin(j*.43),206+j*12,-145-j*7,4)}break;
   case 'P034':both(i=>{for(let j=0;j<3;j++)anim(2,108*i,176,32,()=>{rod(1,98*i,162,32,14,i*(166+j*10),252-j*43,0,9);bead(2,i*(166+j*10),252-j*43,0,16)})});break;
   case 'P035':both(s=>{slab(12,s*144,78,-2,51,98,96);dial(s,78,-2,0);anim(8,168*s,78,-2,()=>{hoop(1,169*s,78,-2,34,4,34,'x');ball(2,174*s,78,-2,7,13,13)})});break;
   case 'P036':for(let i=-1;i<=1;i++){rod(4,-102+i*15,139,86,9,-106+i*17,189,86,3);bead(4,-106+i*17,189,86,7);slab(1,-106+i*17,177,94,9,5,4)}bead(1,-115,136,95,20);bead(4,-120,141,111,4);break;
   case 'P037':both(i=>{ball(1,i*45,241,64,46,33,24);slab(1,i*73,187,86,32,90,8,i*.4);
    for(let j=0;j<2;j++)anim(2,i*72,224,95,()=>{slab(4,i*(63+j*17),200-j*36,98,32,32,5,.27*i);slab(j===0?2:0,i*(63+j*17),202-j*36,102,22,17,5,.27*i)})});bead(2,0,244,67,22);break;
   case 'P083':stripes(0,0,0,171,9,15,19,0,4);rod(1,0,330,0,116,0,344,0,116);seq(13,(i,a)=>anim(5,0,310,0,()=>{const x=90*sin(a);ball(i%2?2:1,x,346+i%3*11,91*cos(a),24,24,21);bead(4,x+10,364+i%3*11,91*cos(a),11)}));bead(2,0,345,0,55);break;
   case 'P084':slab(5,-62,221,121,82,73,34);for(let j=0;j<5;j++)slab(2,-89+j*14,266,120,10,54+21*(j%2),11,j*.1);anim(4,36,249,31,()=>{ball(4,23,278,31,57,32,28);bead(4,8,311,44,28);bead(3,0,320,67,5);rod(1,-7,307,60,12,-36,303,102,2);slab(2,-34,308,103,10,62,10,.49);fin(12,35,279,42,28)});break;
   case 'P085':both(i=>rod(2,78*i,162,10,7,0,319,6));anim(1,0,323,12,()=>{hoop(1,0,323,12,87,7);seq(8,(i,a)=>{rod(2,0,323,12,3,87*cos(a),323+87*sin(a),12);bead(i%2?1:2,87*cos(a),323+87*sin(a),16,13)})});bead(4,0,323,22,17);break;
   case 'P127':ball(0,0,261,-21,92,52,66);ball(1,32,269,38,44,54,46);eyes(31,276,81,8);for(let j=-2;j<3;j++)path(1,10,[29,255,59],[31+j*46,208+j*5,86],[21+j*45,186,145]);
    rod(4,-45,246,0,42,-45,384,0,27);for(let i=0;i<3;i++)rod(5,-45,263+i*43,0,41-i*4,-45,282+i*43,0,39-i*4);rod(0,-45,385,0,46,-45,395,0);bead(2,-45,416,0,26);rod(5,-45,439,0,41,-45,472,0,1);
    anim(6,-45,417,0,()=>rod(2,-45,417,0,5,93,417,0,9));break;
   case 'P128':hoop(2,0,272,-5,115,4,116,'y');ball(1,0,338,-16,72,72,72,16);for(let j=0;j<5;j++)ball(0,40*cos(j*2),338+39*sin(j*2),42,12,12,5);
    both(i=>anim(7,i*56,367,-4,()=>{slab(4,i*56,395,11,29,38,23);bead(4,i*56,423,11,21);bead(0,i*56,424,23,15);flag(i*83,389,16,.9)}));break;
   default:throw Error('Missing head design '+id)
  }
 }else if(glass){
  both(s=>{
   const x=54*s;
   switch(id){
    case 'N017':rod(1,85*s,118,74,17,115*s,155,68,1,4);bead(2,x+35*s,120,75,6);break;
    case 'N018':hoop(1,x,99,108,38,3,31);seq(13,(i,a)=>bead(i%2?2:1,x+38*cos(a),99+31*sin(a),108,3));break;
    case 'N019':path(1,2.5,[103*s,92,53],[122*s,38,11],[95*s,17,-78],[0,9,-122]);for(let j=0;j<5;j++)bead(2,117*s,45+7*j,17+4*j,4);break;
    case 'N059':for(let j=0;j<3;j++){rod(1,103*s,98+6*j,-21,3,96*s,104+6*j,79);fin(2,105*s,105+8*j,58,6,s)}break;
    case 'N060':rod(0,x,106,106,7,x+12*s,164,119);ball(2,x+12*s,167,118,21);bead(3,x+12*s,167,135,12);bead(4,x+12*s,172,145,5);break;
    case 'N061':for(let j=0;j<10;j++)bead(2,(7+10*j)*s,135,122-j*j*.49,5);break;
    case 'N140':hoop(1,x,99,112,39,6,33);anim(3,16,0,0,()=>bead(2,x,109,125,10));break;
    case 'P022':for(let j=0;j<7;j++)anim(8,x,90,124,()=>slab(j%2?1:2,s*(24+j*10),98,124-j*j*.52,5,14+19*Math.abs(cos(j*1.6)),5));break;
    case 'P023':anim(1,96*s,106,83,()=>{hoop(1,96*s,106,83,21,4);seq(7,(i,a)=>rod(2,96*s,106,83,2,96*s+25*cos(a),106+25*sin(a),83))});break;
    case 'P024':path(2,2.5,[x+s*13,132,126],[x-s*4,108,126],[x+s*8,106,126],[x-s*11,81,126]);break;
    case 'P025':bead(2,92*s,111,93,11);bead(4,93*s,111,102,6);bead(3,93*s,111,109,2);break;
    case 'P026':anim(8,x,100,115,()=>{hoop(2,x,100,115,19,3);hoop(1,x,100,117,28,2)});break;
    case 'P081':anim(3,16,0,0,()=>{slab(1,x,93,123,32,5,4);rod(2,x,96,123,10,x,117,123,1,3)});break;
    case 'P082':anim(2,x,82,120,()=>{rod(1,x,82,120,2,x+17*s,118,120);slab(2,x+15*s,113,122,7,26,3)});break;
    case 'P126':anim(3,21,0,0,()=>{ball(2,x,97,119,17,8,7);rod(2,x+10,99,121,3,x+10,114,121);bead(4,x+12,115,119,5);fin(7,x+14,115,119,2)});break;
    default:throw Error('Missing glasses '+id)
   }
  })
 }

 // Jewelry is fitted in the local frame of the same joints as the GLBs.
 if(slot==='watch'||slot==='bracelet'){
  const clock=slot==='watch';
  const band=(k,r,w)=>hoop(k,0,0,0,r,w,r*.96,'y',24);
  const hand=(k,a,l,r=1.5)=>rod(k,0,0,61,r,l*sin(a),l*cos(a),61);
  if(clock){
   const square=['N046','N081','P064'].includes(id),egg=id==='N048';
   band(0,41,7);for(let i of [-1,1])band(1,41,4);
   for(let i of [-9,9])hoop(0,0,i,0,41,5,39,'y',24);
   if(square){slab(1,0,0,45,63,48,17);slab(3,0,0,52,56,40,8)}
   else{
    rod(0,0,0,29,29,0,0,56,30,24);rod(3,0,0,54,26,0,0,56,26,24);hoop(1,0,0,56,27,3);
    seq(12,(i,a)=>{slab(i%3?1:2,sin(a)*22,cos(a)*22,57,1.8,i%3?3:7,2,-a);if(egg)bead(2,sin(a)*26,cos(a)*26,54,7)});
    if(!['N048','P064','N082','N081','P094','P132'].includes(id)){hand(2,.8,16);anim(1,0,0,61,()=>hand(4,-.81,19))}
    slab(1,31,0,44,6,9,8)
   }
   switch(id){
    case 'N046':seq(14,(i,a)=>bead(3,47*cos(a),0,46*sin(a),3));for(const i of [-1,1]){slab(2,i*5,0,59,3,5,5);slab(2,i*18,0,59,4,21,6)}slab(1,-12,9,60,11,4,5);break;
    case 'N047':rod(2,0,0,56,18,0,0,58,18,18);hand(3,1.1,14);break;
    case 'N048':ball(2,0,0,56,25,25,4);ball(1,0,0,60,16,16,8);ball(4,4,7,67,4,2,1);break;
    case 'N081':for(const i of signs){rod(2,0,0,64,1,0,16*i,64,11);slab(0,0,16*i,64,29,4,13);slab(1,i*15,0,64,3,36,6)}break;
    case 'N082':hand(1,-.58,16);hand(2,1.04,15);for(let i=0;i<3;i++)slab(1,-7-i*2,15+i,62,1,6,2,.58);slab(2,12,8,64,9,4,2,.65);break;
    case 'N146':ball(1,0,-8,57,21,8,2);anim(3,9,0,0,()=>{slab(2,0,-4,65,21,5,3);slab(4,1,0,63,10,5,4);slab(2,1,6,63,4,6,3)});break;
    case 'P061':for(let i=1;i<=3;i++)hoop(1,0,0,58,i*6,1);anim(1,0,0,63,()=>{hand(2,0,24);bead(2,3,15,63,2)});break;
    case 'P062':hoop(2,0,0,60,16,2,10);hoop(1,0,0,60,21,1,15);anim(1,0,0,63,()=>bead(4,15,0,63,3));break;
    case 'P063':anim(1,0,0,63,()=>{rod(1,0,0,63,1,15,15,63,8,4);bead(2,14,15,65,4)});break;
    case 'P064':for(const x of [-16,0,16]){slab(4,x,0,58,14,27,3);slab(0,x,8,60,10,3,2);slab(0,x,-1,60,3,17,2,-.38)}for(const y of [-19,19])seq(8,j=>bead(2,-25+j*7,y,56,2));break;
    case 'P093':anim(2,0,0,66,()=>{ball(12,0,-4,65,16,9,5);bead(4,8,1,67,7);bead(3,10,3,73,2);fin(1,-12,0,63,5,-1)});break;
    case 'P094':anim(1,0,0,62,()=>{seq(28,(i,a)=>bead(i%3?2:1,(3+.65*i)*sin(2.4*a),(3+.65*i)*cos(2.4*a),63,1.8))});break;
    case 'P132':for(let i=0;i<3;i++)hoop(i?2:1,0,0,60,11+i*5,1);anim(6,0,0,0,()=>seq(8,(i,a)=>{slab(2,59*sin(a),i*3-11,57*cos(a),5,10,5);bead(4,59*sin(a),i*3-2,57*cos(a),3)}));break;
    default:throw Error('Missing watch '+id)
   }
  }else{
   band(0,41,7);
   switch(id){
    case 'N011':for(const s of signs)hoop(0,0,s*7,0,42,4,41,'y');slab(1,17,0,45,49,21,4);for(let j=-2;j<3;j++)slab(3,4,4*j,48,2,2,3);break;
    case 'N012':both(i=>{bead(2,i*12,0,44,10);for(let j=-1;j<=1;j++)slab(1,12*i+4*j,0,53,1,10,1,-.25*j)});break;
    case 'N013':seq(24,(i,a)=>{slab(i%3,sin(a)*44,0,cos(a)*44,10,20,8,(i%2?.52:-.52))});break;
    case 'N055':seq(15,(i,a)=>{ball(i%2?2:1,sin(a)*45,0,cos(a)*45,9,10+(i%3)*3,9,5)});break;
    case 'N056':seq(8,(i,a)=>{slab(1,sin(a)*45,0,cos(a)*45,20,27,21);bead(2,sin(a)*58,3,cos(a)*58,3)});break;
    case 'P016':both(i=>hoop(12,0,13*i,0,40,5,40,'y'));seq(14,(i,a)=>slab(1,40*sin(a),0,40*cos(a),8,25,8));anim(6,0,0,0,()=>bead(2,0,0,51,6));break;
    case 'P017':for(const i of signs)hoop(12,0,i*6,0,42,4,42,'y');flower(0,0,51,29);bead(1,0,0,63,12);break;
    case 'P018':rod(4,15,0,51,1.5,15,32,51);slab(5,5,27,52,19,10,3);anim(6,0,0,0,()=>bead(2,0,0,53,7));break;
    case 'P077':slab(1,0,0,45,20,57,9);slab(3,0,0,51,8,52,3);ball(2,0,28,52,13,9,11);anim(9,0,30,0,()=>bead(2,0,-19,57,6));break;
    case 'P078':ball(1,0,0,49,26,16,10);fin(1,-20,0,48,10,-1);bead(3,13,7,58,4);anim(2,18,0,58,()=>slab(2,24,-10,58,17,26,3,.25));break;
    case 'P124':anim(6,0,0,0,()=>seq(14,(i,a)=>bead(i%3?2:1,50*sin(a),5*sin(3*a),50*cos(a),9)));break;
    default:throw Error('Missing bracelet '+id)
   }
  }
 }
 if(slot==='earrings'){
  both(i=>{
   const x=i*109,z=0;
   bead(1,x,67,z,7);
   if(id!=='N015'&&id!=='P021')rod(1,x,67,0,2,x+i*7,43,3);
   anim(2,x,67,0,()=>{
    const X=x+i*7;
    switch(id){
     case 'N014':hoop(1,X,27,z,18,4);seq(16,(j,a)=>bead(2,X+18*sin(a),27+18*cos(a),z,2));break;
     case 'N015':ball(1,X,59,4,10,15,10);fin(0,X,72,7,5,i);bead(2,X,61,12,4);break;
     case 'N016':hoop(12,X,49,z,7,2);bead(2,X,30,3,12);bead(4,X+3,35,12,3);break;
     case 'N057':if(i>0){bead(0,X,30,0,14);bead(2,X,24,0,12);rod(0,X,47,0,2,X,9,0)}else{seq(7,j=>bead(1,X+sin(j)*6,44-j*5,0,5));bead(3,X+2,43,5,2)}break;
     case 'N058':slab(i>0?1:2,X,33,3,21,21,6,.78);rod(4,X,19,3,1,X+i*6,-8,2);for(let j=0;j<3;j++)slab(0,X+i*j*2,15-j*8,3,8,3,2);break;
     case 'P019':seq(10,(j,a)=>bead(j%2?1:2,X+i*12*cos(.72*a),31+12*sin(.72*a),3,7-j*.48));fin(1,X+i*12,32,3,6,i);bead(3,X+i*13,34,8,2);break;
     case 'P020':ball(2,X,25,1,13,16,12);hoop(1,X,25,1,13,3,13,'y');rod(0,X,44,0,4,X,38,0);bead(1,X,34,10,5);break;
     case 'P021':seq(6,(j,a)=>rod(2,X,57,3,7,X+17*sin(a),57+17*cos(a),4,.5,4));rod(1,X,57,9,4,X+7,73,9,1);break;
     case 'P079':ball(i>0?1:2,X,30,0,14,15,5);rod(0,X,20,0,4,X,2,0);anim(8,X,15,7,()=>bead(4,X+9*i,15,9,6));break;
     case 'P080':hoop(2,X,25,4,17,3);bead(1,X,24,4,11);bead(5,X,16,10,7);eyes(X,18,16,2);break;
     case 'P125':anim(8,X,26,0,()=>{bead(i>0?1:2,X,26,0,14);seq(9,(j,a)=>rod(2,X+12*sin(a),26+12*cos(a),0,3,X+21*sin(a),26+21*cos(a),0,1));if(i>0)eyes(X,29,14,2.6)});break;
     default:throw Error('Missing earrings '+id)
    }
   })
  })
 }
 if(slot==='neck'){
  const short=['N030','P040'].includes(id),y=short?92:-48,z=short?125:152;
  const cord=(k,w,a,b,h,r)=>rod(k,...a,w,...b,r||w,h||7);
  both(s=>{
   const q=short?[[0,143,-62],[77*s,140,-29],[91*s,116,50],[67*s,101,93],[0,y,z]]:
    [[0,157,-67],[88*s,155,-42],[109*s,128,35],[92*s,86,93],[55*s,19,136],[0,y,z]];
   for(let j=1;j<q.length;j++){
    const k=id==='N029'||id==='N071'?0:1;
    cord(k,id==='N071'?18:short?7:id==='N029'?9:4,q[j-1],q[j]);
    if(['N069','P040','P086','P129'].includes(id)){
     const [x,Y,Z]=q[j];
     bead(j%2?2:1,x,Y,Z,10);if(id==='N069')bead(5,x,Y+7,Z,8)
    }
   }
  });
  anim(2,0,y,z,()=>{
   switch(id){
    case 'N028':ball(0,0,y-26,z,22,30,15);hoop(1,0,y-24,z,23,2,31);for(const i of signs)rod(1,i*20,y-4,z+8,2,-i*19,y-40,z+12);break;
    case 'N029':case 'P038':slab(2,0,y-42,z,73,98,9);slab(0,0,y-44,z+6,62,74,4);slab(3,0,y-5,z+5,28,9,4);for(let j=0;j<3;j++)slab(1,6,y-41-j*11,z+10,39,5,3);if(premium)bead(2,0,y-27,z+9,11);break;
    case 'N030':for(const i of signs)hoop(2,i*9,y,z,13,4,9);break;
    case 'N069':rod(2,0,y,z,6,0,y-41,z);bead(5,0,y-32,z,16);bead(4,0,y-15,z,14);break;
    case 'N070':slab(0,0,y-44,z,59,59,7,.785);slab(1,0,y-44,z+5,39,39,6,.785);hoop(2,0,y-31,z+15,9,4);rod(2,0,y-40,z+15,4,0,y-67,z+16);slab(2,6,y-64,z+16,13,8,8);break;
    case 'N071':for(const s of signs){slab(0,s*18,y-34,z,34,143,18,s*.25);for(let j=0;j<4;j++)slab(1,s*(13+j*7),y-j*24,z+13,35,11,4,s*.25)}break;
    case 'N142':hoop(1,0,y-40,z,36,7,38);anim(6,0,y-40,z,()=>rod(2,0,y-40,z-3,24,0,y-40,z+3,24,16));break;
    case 'P039':rod(1,0,y-60,z,19,0,y-8,z,15);rod(0,0,y-16,z,10,0,y,z);slab(2,0,y-35,z+14,24,16,8);rod(1,0,y+6,z,12,9,y+40,z,1);break;
    case 'P040':for(let j=-2;j<=2;j++)rod(2,j*14,y-11,z,9,j*14+6,y+13,z,1,4);break;
    case 'P086':slab(0,0,y-34,z,52,61,25);slab(1,0,y-34,z+14,32,43,8);anim(9,0,15,0,()=>slab(2,0,y-41,z+19,22,19,7));break;
    case 'P087':anim(6,0,y-28,z,()=>minnow(4,y-28,z,31));break;
    case 'P129':rod(0,0,y-68,z,25,0,y-19,z,25,10);rod(2,0,y-18,z,13,0,y,z);path(2,3,[2,y-8,z+25],[-15,y-38,z+25],[6,y-33,z+26],[-2,y-62,z+26]);bead(1,9,y-23,z+15,12);break;
    default:throw Error('Missing necklace '+id)
   }
  })
 }

 if(slot==='back'){
  function pack(k=0,w=244,h=298,z=-191){
   // Straps follow the spine to both shoulders. The cap and shoulder stays
   // tuck into the back at a shallow angle, leaving the arms free to swing.
   for(const i of signs)path(0,16,[i*78,121,-64],[i*108,67,-125],[i*86,-152,-156]);
   slab(k,0,-52,z,w,h,105);both(s=>{rod(0,s*w*.5,-46-h*.46,z,27,s*w*.5,-52+h*.46,z,27);slab(2,s*w*.446,-52,z-56,7,h*.92,8)});
   hoop(0,0,-52+h*.5,z,44,11,32)
  }
  function vessel(x,y,z,s){
   slab(0,x,y,z,118*s,21*s,36*s);rod(1,x,y,z,3*s,x,y+139*s,z);
   for(let j=0;j<5;j++)slab(j%3===0?2:4,x-9*s-j*6*s,y+105*s-j*18*s,z-5*s,(13+j*12)*s,21*s,5*s);
   slab(1,x-19*s,y+134*s,z,38*s,14*s,7*s)
  }
  function manta(x,y,z,s){
   ball(0,x,y,z,71*s,42*s,23*s);path(1,s*5,[x,y,z],[x+13*s,y-82*s,z],[x-12*s,y-159*s,z]);
   both(i=>{rod(0,x+32*i*s,y,z,42*s,x+i*s*162,y+51*s,z,1,4);rod(2,x+i*32*s,y-26*s,z-29*s,5*s,x+i*158*s,y+48*s,z-1*s,2*s);bead(1,x+i*22*s,y+11*s,z-22*s,6*s)})
  }
  const edge=(r,w,y,z)=>hoop(2,0,y,z,r,w,r,'z',22);
  switch(id){
   case 'N001':pack(0,221,251);ball(0,0,-99,-209,140,135,78,12);hoop(1,0,88,-192,106,12,48,'y');for(let i=-1;i<=1;i++){slab(2,i*39,108,-203,41,84,27,.18);slab(6,i*39,118,-219,24,11,5,.18)}break;
   case 'N002':pack(0,296,218);for(let i=0;i<8;i++){slab(i%2?1:2,0,-143+i*25,-246,293,11,9)}for(let i=-3;i<=3;i++)slab(0,i*42,-53,-253,15,203,9);slab(1,0,61,-194,314,33,122);slab(2,0,87,-195,278,21,101);slab(1,0,43,-264,37,41,17);break;
   case 'N003':rod(0,-108,125,-223,86,108,-225,-223,86,16);seq(9,j=>rod(j%2?1:2,-108+26*j,125-42*j,-223,88,-103+26*j,117-42*j,-223,88,16));path(1,18,[-122,94,-91],[-38,22,-302],[94,-114,-281],[127,-167,-63]);break;
   case 'N049':ball(0,0,-124,-199,186,329,53,18);both(i=>{rod(1,78*i,-358,-223,12,78*i,120,-223);path(3,12,[98*i,100,-75],[122*i,27,-171],[102*i,-169,-165])});for(let i=0;i<6;i++)hoop(2,42+i*13,-204+i*12,-258,32,4,32);break;
   case 'N050':pack(0,213,227);ball(1,0,95,-206,112,75,68,14);both(i=>{bead(3,i*66,149,-216,34);ball(3,i*44,94,-268,49,29,11);bead(4,i*42,97,-282,14);bead(3,i*42,96,-292,9);ball(3,i*57,36,-253,21,36,21)});ball(2,0,67,-271,32,21,16);bead(3,0,76,-284,14);break;
   case 'N138':pack();anim(10,0,0,0,()=>{ball(2,0,-9,-282,89,86,63);both(i=>bead(3,27*i,4,-338,13));seq(8,(j,a)=>path(2,12,[15*j-61,-39,-287],[34*j-120,-89,-314],[36*j-126,-140-28*sin(a),-312]))});
    for(let i=-3;i<=3;i++)path(1,4,[i*32-24,-181,-346],[i*32+9,-116,-351],[i*32-16,-67,-343]);slab(1,0,-68,-350,255,13,8);break;
   case 'N147':pack(0,188,159);for(let i=-1;i<=1;i++)anim(7,i*111,-112,0,()=>vessel(i*106,i===0?17:-111,-275,i===0?1.15:.8));break;
   case 'P001':pack(0,240,310);slab(2,0,-67,-255,161,169,7);ball(1,0,-74,-269,57,57,11);fin(6,12,-15,-279,13);path(1,13,[81,93,-194],[81,194,-194],[185,234,-181]);hoop(4,0,-74,-272,58,4);break;
   case 'P002':pack(0,154,340);rod(1,51,20,-266,28,-46,-164,-266,13);bead(2,56,30,-268,49);both(i=>{rod(1,91*i,2,-224,7,91*i,-55,-224);rod(2,111*i,25,-224,6,111*i,-78,-224)});break;
   case 'P003':pack(0,204,177);manta(0,-38,-267,1.28);break;
   case 'P004':pack(0,174,205);edge(69,9,-59,-268);both(i=>{for(let j=0;j<4;j++)rod(1,83*i,-58,-214,21,i*(213-17*j),107-42*j,-231,3)});anim(1,0,-59,-267,()=>seq(8,(i,a)=>rod(2,0,-59,-267,3,69*sin(a),-59+69*cos(a),-267)));break;
   case 'P005':pack(0,208,292);slab(3,0,-55,-251,187,244,8);for(const [x,y] of [[-50,19],[45,-21],[0,-95]]){ball(1,x,y,-262,28,28,13);hoop(2,x,y,-276,21,4)}both(i=>slab(1,36*i,-146,-264,62,13,8,i*.38));anim(11,0,0,0,()=>bead(4,0,-49,-280,13));break;
   case 'P073':pack(0,166,245);rod(1,0,-94,-266,7,0,177,-266);
    anim(12,0,134,-267,()=>{seq(10,(i,a)=>{rod(i%2?2:1,0,177,-266,16,119*sin(a),116,-266+80*cos(a),39,4);bead(4,125*sin(a),96,-266+81*cos(a),9)})});break;
   case 'P074':pack(0,200,239);edge(131,7,-40,-263);edge(111,5,-40,-263);seq(22,(i,a)=>rod(1,110*sin(a),-40+110*cos(a),-263,3,131*sin(a),-40+131*cos(a),-263));anim(1,0,-40,-267,()=>{for(let j=0;j<3;j++)slab(j===0?1:2,121*sin(j*.3),-40+121*cos(j*.3),-278,31,23,22,-j*.3)});break;
   case 'P121':pack(0,171,281);both(i=>anim(12,0,0,0,()=>{for(let j=0;j<3;j++){
     const x=i*(81+j*82),h=256-j*77;rod(j%2?1:10,x,-111,-261,42,x,h-56,-261,33,5);rod(1,x,h-56,-261,34,x,h,-261,1,5);
     for(const s of signs)rod(2,x+s*38,-111,-284,5,x+s*28,h-56,-284,4);hoop(2,x,h-74,-299,21,5);slab(2,x,-39,-299,76,9,9)
    }anim(3,42,0,0,()=>manta(134*i,-88,-323,.57))}));manta(0,44,-321,.71);break;
   case 'P122':pack(0,224,329);slab(3,0,0,-249,187,192,12);
    for(let j=0;j<3;j++){slab(1,0,44-j*66,-260,185,5,12);for(let i=-2;i<=2;i++)slab([1,2,7,6,4][(i+2+j)%5],i*35,71-j*66,-259,22,33,14,i*.12)}
    slab(2,0,-144,-249,136,53,12);slab(3,0,-144,-258,117,37,14);anim(13,0,0,0,()=>slab(7,-13,-140,-287,32,39,25,.28));hoop(1,0,-215,-284,74,9,47,'y');hoop(2,0,-219,-283,93,4,63,'y');break;
   default:throw Error('Missing bag '+id)
  }
 }

 // Fabrics use the original skinned garment geometry with new patterns,
 // stitching and joint-weighted accessories that bend with each limb.
 if(top){
  const buttons=(k,x=128,r=3)=>seq(6,j=>dot(k,x,52+j*25,r));
  const pockets=()=>both(i=>{const x=128+i*30;rect(3,x-16,125,32,36);rect(1,x-17,125,34,9);dot(2,x,130,2.5)});
  const lapels=()=>both(i=>{line(3,0,128,102,128+i*43,50,128+i*23,42,128+i*31,27,128+i*19,24);line(2,2,128,102,128+i*43,50,128+i*23,42)});
  const belt=(y,k)=>{rect(k,57,y,142,13);rect(2,116,y-4,24,21);rect(3,120,y,16,13)};
  const sleeves=fn=>both(i=>{bone=i>0?9:14;fn(i);bone=3});
  switch(id){
   case 'N038':rect(1,140,66,29,37);for(let i=0;i<5;i++)line(2,3,154,96,143+i*6,76-Math.sin(i*.75)*6);break;
   case 'N039':rect(3,118,25,19,180);buttons(2,114);pockets();for(let i of signs)line(2,3,128+i*55,31,128+i*45,110);break;
   case 'N040':rect(1,122,36,13,56);for(let i=0;i<3;i++)dot(2,128,49+i*16,4);wave(1,35,5,.12,8);break;
   case 'N041':stripes(0,62,256,62,15,4,0,30,1);stripes(0,164,256,164,2,6,0,4,2);line(2,8,76,39,128,91,180,39);break;
   case 'N042':checks(0,15,256,203,14,1);stripes(0,0,0,223,3,15,28,0,2);bone=1;both(i=>ball(1,i*22,995,133,30,16,18));bead(2,0,990,141,16);break;
   case 'N043':for(let y=48;y<188;y+=38)for(let x=47;x<228;x+=45)palm(x+y%3*6,y,.85);lapels();buttons(4);break;
   case 'N044':for(let i of signs)line(1,0,128+i*28,28,128+i*96,62,128+i*36,166,128+i*64,101);wave(2,166,16,.10);break;
   case 'N045':dot(2,75,57,14,17);for(let j=0;j<5;j++)line(2,5,63+6*j,55,56+10*j,39-11*sin(j*.77));star(1,163,92,14,9);break;
   case 'N076':for(let x=24;x<256;x+=57)for(let y=61;y<205;y+=64){palm(x,y,1);fish(2,x+19,y+18,.72)}belt(170,9);lapels();break;
   case 'N077':dot(4,128,88,48,56);seq(14,(i,a)=>dot(4,128+46*cos(a),88+55*sin(a),8));for(let j=0;j<5;j++)dot(1,128,84+j*11,16-j*2,8);both(i=>{line(2,5,128,96,128+i*27,88,128+i*31,62);dot(1,128+29*i,63,12,18);line(4,0,128+29*i,64,128+i*22,39,128+i*37,39);dot(3,128+i*8,81,3)});break;
   case 'N078':for(let i of signs){const x=128+i*31;rect(2,x-15,25,30,180);line(1,5,x,103,x-i*11,78,x,62,x+i*7,69);dot(1,x,104,15,9);dot(3,x+i*7,69,4);line(1,2,x,109,x,139);line(1,2,x,109,x+i*17,119,x,125)}buttons(2);break;
   case 'N079':line(1,11,110,202,110,91,158,31);line(2,3,110,202,110,91,158,31);for(let i=0;i<12;i++){dot(2,66+i*10,35+14*sin(i),3,8);line(1,1,66+i*10,35+14*sin(i),66+i*10,58)}break;
   case 'N080':rect(3,91,133,74,48);rect(1,91,134,74,9);bone=2;slab(2,19,1214,131,10,78,7,-.38);hoop(1,34,1251,131,15,5);slab(1,4,1177,137,34,25,8,-.38);break;
   case 'N144':both(i=>{for(let j=0;j<4;j++)line(j%2?0:14,9,128+i*(18+j*9),40,128+i*(36+j*7),118,128+i*(15+j*9),191);line(2,3,128+i*11,109,128+i*20,119,128+i*28,115);dot(2,128+i*18,102,5)});wave(1,137,4,.47);lapels();break;
   case 'N145':for(let y=0;y<4;y++)wave(y%2?1:4,54+y*7,18,.128);stripes(55,119,190,119,3,2,0,6,2);stripes(70,119,70,153,4,8,14,0,2);wave(1,148,5,.41);break;
   case 'N150':buttons(2,109,4);buttons(2,147,4);wave(1,119,35,.19,10);seq(13,j=>dot(2,j*14+35,113+35*sin((35+j*14)*.19/4),2.3));dot(1,151,144,14,9);dot(4,157,141,3);lapels();break;
   case 'P051':for(let x of [35,221]){dot(2,x,130,25,29);dot(1,x,130,21,23);star(2,x,130,16)}line(1,13,81,74,128,99,179,74);line(2,4,81,90,128,115,179,90);break;
   case 'P052':stripes(-50,20,40,196,7,15,22,0,[1,2]);sleeves(i=>anim(12,i*236,1240,0,()=>seq(4,j=>rod(j%2?2:1,i*273,1329-j*31,0,17,i*(334-j*6),1281-j*35,-23,1,4))));break;
   case 'P053':pockets();bone=2;anim(10,0,0,0,()=>{rod(2,0,1229,141,2,0,1261,141,15);hoop(2,0,1272,141,15,6)});break;
   case 'P054':for(let x of [0,190])checks(x,35,64,135,12,2);line(1,31,62,167,197,61);line(2,8,74,170,199,76);rect(2,130,58,21,5);rect(2,133,57,6,25);break;
   case 'P055':line(1,0,102,79,155,79,144,143,113,143);line(2,6,132,90,143,53,165,41);for(let j=0;j<5;j++)dot(4,106+j*11,72,9,9+7*sin(j*.78));dot(5,121,57,8);line(2,6,89,153,166,153);star(2,84,67,9);break;
   case 'P056':for(let x=54;x<189;x+=10)for(let y=31;y<194;y+=10)rect((x*37+y*21)%13<4?4:(x+y)%6?1:2,x,y,8,8);break;
   case 'P057':rect(3,84,140,88,44);rect(2,85,140,86,6);bone=2;anim(13,0,0,0,()=>{rod(1,0,1270,139,26,0,1270,154,26,16);hoop(4,0,1270,155,21,3);slab(2,0,1270,158,6,24,5)});break;
   case 'P058':wave(2,52,9,.7,6);sleeves(i=>{for(let j=0;j<4;j++)rod(j%2?1:2,171*i,1420,-55+j*33,10,i*(223+j*8),1450-j*9,-41+j*31,4)});break;
   case 'P059':{
    // Plush dyed pile, with satin facing and real rolled piping.
    const pile=ctx.createLinearGradient(0,14,39,224);
    pile.addColorStop(0,C[0]);
    pile.addColorStop(1,'#2e1028');
    rect(pile,0,0,256,230);
    for(let i=0;i<1880;i++){
     const x=(i*107.737)%256,y=(i*49.283)%230;
     line(i%3?'#df94be25':'#1d091e31',.34,x,y,x-.29,y+.59)
    }
    both(i=>{
     line('#36152e',0,128+i*14,29,128+i*24,34,128+i*39,54,128+i*2,99,128+i*20,57,128+i*10,42);
     line('#5b2a49',1.3,128+i*15,29,128+i*26,46,128+i*5,88);
     line('#38112c',2.4,128+i*28,146,128+i*44,141)
    });
    function point(x,y){
     let at=0,best=Infinity,z=0;
     for(let q=0;q<a.pos.length;q+=3){
      if(pos[q+2]<.051)continue;
      const d=(1000*pos[q]-x)**2+(1000*pos[q+1]-y)**2;
      if(d<best){best=d;at=q/3;z=pos[q+2]*1000}
     }
     return {point:[x,y,z+4.3],bind:at}
    }
    function cord(k,r,points){
     for(let i=1;i<points.length;i++){
      const a0=points[i-1],a1=points[i],at=pos.length/3;
      rod(k,...a0.point,r,...a1.point,r,8);
      for(let j=at;j<pos.length/3;j++){
       const nearest=j-at<16&&(j-at)%2===1||j===at+17?a1.bind:a0.bind;
       for(let q=0;q<4;q++){jidx[j*4+q]=a.jidx[nearest*4+q];wts[j*4+q]=a.wts[nearest*4+q]}
      }
     }
    }
    both(i=>{
     const edge=[[46,1464],[63,1439],[86,1418],[111,1393],[87,1370],[65,1344],[43,1319],[24,1295],[11,1278]];
     cord(1,1.9,edge.map(([x,y])=>point(x*i,y)));
     cord(1,2.4,[[78,1131],[105,1136],[130,1140]].map(([x,y])=>point(x*i,y)))
    });
    for(const y of [1261,1216,1170]){
     const {point:[x,Y,z],bind}=point(9,y),at=pos.length/3;
     rod(1,x,Y,z-3,7,x,Y,z+2,7,18);
     hoop(2,x,Y,z+1.5,5.8,.81,5.8,'z',18);
     for(let j=at;j<pos.length/3;j++)for(let k=0;k<4;k++){
      jidx[j*4+k]=a.jidx[bind*4+k];wts[j*4+k]=a.wts[bind*4+k]
     }
    }
    break;
   }
   case 'P060':for(let j of signs)for(let k=0;k<5;k++)line(k%2?2:4,3,128+j*6,62,128+j*(23+k*7),88,128+j*(36+k*6),142);break;
   case 'P090':for(let j=0;j<7;j++){const x=63+j*19,y=154+16*sin(j*2);rect(3,x,y,18,47);rect(j%2?1:2,x,y,18,7);for(let k=0;k<3;k++)rect(k%2?2:1,x+3,y+10+k*7,4,4)}star(2,161,73,17);break;
   case 'P091':bone=3;for(let j=-2;j<=2;j++)anim(14,j*44,1220,-122,()=>{ball(2,j*43,1268,-124,16,45,12);bead(4,j*43,1321,-124,12);slab(1,j*43,1303,-136,15,8,6)});dot(1,128,83,27);for(let j=0;j<3;j++)dot(3,128+9*cos(2*j),83+9*sin(2*j),4);break;
   case 'P092':lapels();for(let i of signs){const x=128+i*31;line(2,0,x-13,69,x+13,69,x,85);line(1,3,x,81,x,98);line(1,4,x-7,98,x+7,98)}bead(1,0,1447,108,14);break;
   case 'P131':lapels();for(let j=0;j<7;j++)wave(j%2?2:1,123+j*10,10,.34);bone=0;both(i=>{for(let j=0;j<5;j++)anim(2,120*i,980,-115,()=>{rod(j%2?1:0,(128-j*22)*i,992,-90,26,(158-j*22)*i,801+j*15,-172,12);bead(2,(158-j*22)*i,801+j*15,-172,15)})});break;
   default:throw Error('Missing top '+id)
  }
 }
 if(legs){
  const flare=(k,y)=>{for(let j=0;j<15;j++)line(j%2?2:k,6,61+j*9,29,14+j*16,y)};
  const legParts=(fn,low=false)=>both(i=>{bone=i===1?18:23;if(low)bone++;fn(i,105*i)});
  const pouch=(i,x)=>{slab(0,x,800,98,127,137,44);slab(1,x,857,126,120,28,18);bead(2,x,853,138,8)};
  switch(id){
   case 'N004':legParts((i,x)=>{pouch(i,x);for(let j=0;j<4;j++)rod(j%2?1:2,x-26+j*15,858,121,8,x-33+j*16,906-(j-2)**2*6,108,6)});break;
   case 'N005':line(2,5,36,110,47,149,23,149);both(i=>slab(1,i*163,387,4,8,47,41));break;
   case 'N006':flare(1,119);checks(0,88,256,25,8,2);break;
   case 'N007':line(1,0,56,15,193,14,153,46,74,97);line(2,4,193,14,153,46,74,97);bone=0;both(i=>ball(1,151+i*18,966,88,22,17,18));break;
   case 'N008':rect(8,89,24,78,36);line(1,4,89,24,89,61,168,61,168,24);both(i=>line(2,5,128+74*i,19,128+21*i,51));break;
   case 'N009':rect(gradient(0,2,95),0,0,256,119);dot(1,128,71,47);for(let j=0;j<5;j++)wave(2,68+j*6,4,.15);break;
   case 'N010':stripes(30,3,39,36,7,14,16,0,[1,2]);stripes(0,78,9,91,3,39,7,0,2);break;
   case 'N051':stripes(-82,107,-31,201,12,13,27,0,[1,2]);both(i=>rect(1,119+i*54,49,13,29));break;
   case 'N052':legParts((i,x)=>{pouch(i,x);bead(4,x,874,128,32);ball(1,x+23*i,852,152,46,18,14);bead(3,x,880,154,7)});break;
   case 'N053':for(let j=0;j<4;j++){for(let x of (j%2?[119,137]:[128])){rect(2,x-8,19+j*18,16,16);rect(0,x-6,21+j*18,12,12);star(1,x,27+j*18,5,5)}}line(1,3,35,83,209,29);break;
   case 'N054':flare(1,118);for(let j=0;j<8;j++)dot(j%3,24+j*28,99,16,9);break;
   case 'N139':legParts((i,x)=>{pouch(i,x);anim(14,x,850,132,()=>{slab(2,x,805,137,99,92,5);slab(5,x,807,143,39,6,4,.71);slab(5,x,807,143,39,6,4,-.71)})});break;
   case 'P006':line(1,26,34,11,229,54);line(2,4,34,25,229,68);line(1,5,48,45,97,208);break;
   case 'P007':legParts((i,x)=>{if(i>0)return;for(let j=0;j<7;j++){const y=918-69*sin(j*.52);hoop(j%2?1:2,x-55+j*19,y,126,14,3,12)}});break;
   case 'P008':flare(1,111);legParts((i,x)=>seq(7,j=>anim(2,x,794,131,()=>{const X=x-57+j*19;rod(1,X,788,138,5,X,658,167,3);bead(2,X,652,168,8)})));break;
   case 'P009':for(let j=0;j<11;j++)wave(j%3?1:2,144+j*6,7,.14,2);break;
   case 'P010':both(i=>{for(let j=0;j<13;j++)dot(j%2?1:2,128+i*89,26+j*14,4)});break;
   case 'P011':legParts((i,x)=>{anim(12,x,676,0,()=>{for(let j=0;j<4;j++)rod(j%2?1:2,x+i*53,699,-39+j*26,17,x+i*(124+j*12),662,-63+j*31,2,4)})});break;
   case 'P012':for(let j of signs){line(1,8,128+85*j,23,128+85*j,69,128+72*j,76,128+j*47,76);line(2,4,128+73*j,26,128+71*j,64,128+49*j,66)}break;
   case 'P013':flare(1,132);for(let i=0;i<12;i++)line(0,5,128,0,22+i*19,113);rect(2,0,85,256,5);break;
   case 'P014':legParts((i,x)=>{pouch(i,x);hoop(2,x,789,131,38,7);slab(2,x,789,132,44,5,4,-.81);bead(1,x,789,136,9)});break;
   case 'P015':legParts((i,x)=>{pouch(i,x);for(let j=-2;j<=2;j++)slab(2,x+j*19,877,122,12,97-(j*j)*9,12,-j*.17)});break;
   case 'P075':for(let j=0;j<12;j++){wave(j%2?1:2,27+j*15,12,.27+.2*(j%3),3);star(j%2?2:1,57+j*13,36+j*13,7,3)}break;
   case 'P076':flare(1,121);fish(2,91,63,1.42);fish(4,164,42,1.37);break;
   case 'P123':legParts((i,x)=>{pouch(i,x);slab(3,x,790,127,106,83,6);both(q=>hoop(2,x+q*49,790,133,10,3,35));anim(3,22,0,0,()=>{minnow(x,786,144,27,1);rod(2,x,790,141,10,x-12,817,146,1,3)})});break;
   default:throw Error('Missing pants '+id)
  }
 }

 if(shoe){
  both(i=>{
   const x=i*112;bone=i>0?20:25;
   switch(id){
    case 'N031':stripes(-13,175,34,226,2,49,7,0,1);stripes(0,139,233,139,1,7,0,6,2);break;
    case 'N032':for(let j=0;j<4;j++)wave(j%2?1:2,156+j*5,12,.21);rod(0,x,118,0,63,x,163,0,55,14);hoop(2,x,163,0,56,5,56,'y');break;
    case 'N033':rect(2,196,0,60,221);stripes(83,101,147,121,4,4,15,17,4);slab(2,x,106,88,71,8,11);break;
    case 'N034':both(s=>rod(1,x+50*s,62,41,12,x-51*s,79,128,12));rect(2,0,187,256,41);break;
    case 'N035':for(let j=0;j<16;j++)dot(1,53+(j*17)%117,128+18*sin(j),5);for(let j=-2;j<=2;j++)bead(1,x+25*j,114-8*j*j,90,12);break;
    case 'N036':hoop(1,x+61*i,221,-31,24,6,31,'x');rod(0,x,147,-12,67,x,223,-7,71,16);hoop(1,x,223,-7,71,6,71,'y');break;
    case 'N037':for(let j=0;j<32;j++)dot(3,33+(j*15)%186,97+17*(j%4),5);for(let j=0;j<3;j++)slab(1,x-40+j*40,43,164,31,39,35);break;
    case 'N072':for(let j=-2;j<=2;j++)rod(j%2?0:1,x+16*j,44,145,17,x+36*j,21,289,21,4);break;
    case 'N073':for(let j=-1;j<=1;j++)rod(j%2?0:1,x+j*21,50,122,24,x+57*j,28,251,32,5);break;
    case 'N074':checks(26,89,196,77,13,2);bead(1,x,121,98,20);bead(4,x,137,82,14);break;
    case 'N075':for(let j of signs)for(let k of [-34,126]){rod(2,x+j*43,26,k,33,x+j*70,26,k,33,12);rod(0,x+j*70,26,k,16,x+j*73,26,k,16,8)}hoop(1,x,144,0,57,7,57,'y');break;
    case 'N143':ball(1,x,1,58,29,5,57);for(let j=0;j<4;j++)ball(1,x-25+16*j,1,131-j*9,12-j,4,12-j);slab(1,x+32,94,103,25,9,28);break;
    case 'N149':slab(9,x,17,44,130,31,233);for(let j=0;j<3;j++){anim(3,23,0,0,()=>minnow(x+68*i,33,21+j*49,11));fish(1,51+j*61,205,1.2)}break;
    case 'P041':for(let j of signs)anim(2,x+32*j,95,121,()=>{bead(1,x+34*j,92,128,21);rod(1,x+38*j,90,135,11,x+50*j,99,173,1);rod(2,x+29*j,90,135,10,x+24*j,99,162,1)});break;
    case 'P042':anim(3,20,0,0,()=>{slab(1,x,114,93,72,11,25);for(let j of signs)bead(2,x+27*j,111,104,8)});break;
    case 'P043':for(let j of signs)rod(1,x-49*j,126,56,12,x+47*j,80,121);bead(2,x+58*i,121,5,17);break;
    case 'P044':slab(0,x,28,21,132,49,202);seq(17,(j,a)=>bead(j%3?2:1,x+70*sin(a),38,54+126*cos(a),8));break;
    case 'P045':slab(3,x,94,113,83,18,24);slab(i>0?1:2,x,103,115,60,14,33);break;
    case 'P046':anim(8,x,78,-72,()=>{slab(1,x,81,-75,106,24,25);slab(2,x,63,-78,96,6,24)});checks(19,132,92,41,12,2);break;
    case 'P047':for(let j=0;j<8;j++)rod(j%2?2:1,x+64*i,47,-62+j*29,14,x+66*i,8,-63+j*29,1,4);break;
    case 'P048':for(let j=0;j<4;j++)line(j%2?2:1,8,37+j*43,174,64+j*43,149,37+j*43,126);break;
    case 'P049':for(let j=0;j<3;j++){const color=[1,4,2][j];slab(color,x,47+j*27,-65,80,28,41);rect(color,32,171-j*32,153,18)}break;
    case 'P050':for(let j=0;j<3;j++)hoop(j===2?2:1,x,110+36*j,-8,76,5,79,'y');for(let j=0;j<4;j++)wave(j%2?1:2,90+j*15,14,.166);break;
    case 'P088':slab(1,x,46,-63,91,38,23);seq(3,j=>anim(8,x+j*21-21,43,-76,()=>bead(2,x+j*21-21,43,-76,7)));wave(2,193,11,.24);break;
    case 'P089':seq(5,j=>hoop(j%2?2:1,x,j*13,-51,41,5,40,'y'));anim(8,x,0,22,()=>hoop(1,x,12,22,86,4,158,'y'));break;
    case 'P130':for(let j=0;j<6;j++)fish(j%3?1:2,36+j*25,149+13*sin(j),.76);for(let j=0;j<11;j++)anim(5,x,47,-87,()=>bead(j%2?1:2,x+32*cos(j),48+j*5,-91-35*sin(j),8));break;
    default:throw Error('Missing shoes '+id)
   }
  })
 }
 // Keep ink mapped to the inner T-shirt isolated from the jacket and cuffs.
 if(a?.shirtPanel)for(let j=0;j<a.uv.length;j+=2)if(a.uv[j]>1.5)uv[j]+=2;
 const out={...a,skin,pos:new Float32Array(pos),nrm:new Float32Array(nrm),idx:new Uint16Array(idx),uv:new Float32Array(uv),img,mask:null,area:null,g:null,url:'wardrobe/'+id};
 if(skin){out.jidx=new Uint8Array(jidx);out.wts=new Float32Array(wts)}
 if(motion.some(x=>x!==0))out.motion516=new Float32Array(motion);
 return out
}

  function plan(av) {
    const c = avFix(av || AV_DEFAULT), out = {}, wear = (av && av.wear) || {};
    for (const [page, opt] of PAGES) { const id = c[opt]; if (!id || EMPTY[id]) continue; const k = near(page, opt, id); if (k) out[page === "face" ? "face/" + opt : page] = k; }
    if(hairChoices.some(([id])=>id===c.hair))delete out.hair;
    if(['smile','neutral','grin','laugh','teeth','smirk','frown','open','pout'].includes(c.mouth)&&has('face/mouth-smile'))out['face/mouth']='face/mouth-smile';
    for (const slot in wear) { if (!wear[slot]) continue;
     const design=atelier516.get(wear[slot]);
     if(design?.slot===slot&&design.newDesign){
      if(design.solid)delete out[slot];
      else if(has(design.key))out[slot]=design.key;
      continue
     }
     const item=piers515.get(wear[slot]);
     if(item?.slot===slot&&has(slot+'/'+item.key)){out[slot]=slot+'/'+item.key;continue} const k = "premium/" + slug(wear[slot]), e = has(k); if (e) out[e.slot || slot] = k; else if (!out[slot] && AV_OPTIONS[slot]) { const n = near(slot, slot, (AV_OPTIONS[slot][1] || [])[0]); if (n) out[slot] = n; } }    // an accessory without a file yet: the nearest free one of that place
    if (out["face/eyes"] && has("face/eyes-closed")) out["face/closed"] = "face/eyes-closed"; for (const k in out) if (has(out[k] + "-" + c.body)) out[k] += "-" + c.body;                         // a file made for this body type (top/hoodie-fem) comes first
    return { c, parts: out };
  }
  const hex = h => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ""); const n = m ? parseInt(m[1], 16) : 0xffffff; return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }, W1 = [1, 1, 1];
  function tints(slot, k, e, c) {
    const one0 = q => q === "lips" ? (AV_LIPS[c.lips] ? hex(AV_LIPS[c.lips]) : mix(hex(c.skin), [.71, .31, .35], .42)) : hex(q in AV_DEFAULT ? c[q] : q);
    const own = q => q in AV_DEFAULT && /^#/.test(c[q]) ? hex(c[q]) : hex(q); if (e.color) return [own(e.color), own(e.color2 || e.color)]; if (k.startsWith("premium/")) { const a = e.tint ? one0(e.tint) : W1; return [a, e.accent ? one0(e.accent) : e.color2 ? own(e.color2) : e.tint ? a : W1]; } const T = TINT[slot] || TINT[slot.split("/")[0]] || [], one = one0;
    if (slot === "face/closed") return [hex(c.skin), hex(c.skin)]; const a = e.tint ? one(e.tint) : T[0] ? one(T[0]) : W1; return [a, e.accent ? one(e.accent) : e.color2 ? own(e.color2) : T[1] ? one(T[1]) : a];
  }
  const BELOW = ["bottom", "shoes", "watch", "bracelet"];
// A single stitched shell ties the body, sleeve and underarm together.
// In bind space +Z is the front. Dimensions here are in millimetres.
// Fit the outfit once in bind space. The Spine2 matrix applies each body's
// shoulder width, chest depth, height and animated breathing to both pieces.
const outfitSurface10=(()=>{
 const cache=new WeakMap(),chains=new WeakMap();
 const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
 const mix=(a,b,t)=>a+(b-a)*clamp(t);
 function surface(A){
  if(cache.has(A))return cache.get(A);
  const p=A.pos,j=A.idx,sp=A.names?.findIndex(n=>/Spine2$/.test(n))??-1;
  const h=sp>=0?bindOf(A,sp)[13]:1.353;
  const width=27,rows=48,front=new Float32Array(width*rows),back=new Float32Array(width*rows);
  for(let i=0;i<j.length;i+=3){
   const a=3*j[i],b=3*j[i+1],c=3*j[i+2];
   const ax=p[a]*100,ay=(p[a+1]-h)*100+27,az=p[a+2];
   const bx=p[b]*100,by=(p[b+1]-h)*100+27,cx=p[c]*100,cy=(p[c+1]-h)*100+27;
   const den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
   if(Math.abs(den)<1e-6)continue;
   const minX=Math.max(-26,Math.ceil(Math.min(ax,bx,cx))),maxX=Math.min(26,Math.max(ax,bx,cx));
   const minY=Math.max(0,Math.ceil(Math.min(ay,by,cy))),maxY=Math.min(47,Math.max(ay,by,cy));
   for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
    const u=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/den,v=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/den;
    if(u<-.0001||v<-.0001||u+v>1.0001)continue;
    const d=az*u+p[b+2]*v+p[c+2]*(1-u-v),k=y*width+Math.abs(x);
    front[k]=Math.max(front[k],d);back[k]=Math.max(back[k],-d)
   }
  }
  // Support a link across seams, lapels and buttons instead of folding it
  // into every ridge. Coordinates in metres relative to the upper spine.
  function sample(grid,x,y,floor){
   let d=floor;
   for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){
    const X=Math.abs(Math.round(Math.abs(x)*100)+u),Y=27+Math.round(y*100)+v;
    if(X<width&&Y>=0&&Y<rows)d=Math.max(d,grid[Y*width+X]-.002*(u*u+v*v))
   }
   return d
  }
  const rear=(x,y,d)=>sample(back,x,y,d);
  const shoulders=[0,.09,.166].map((x,i)=>rear(x,.102-.025*i*i/4,[.092,.076,.052][i]));
  const middle=[0,.09,.166].map((x,i)=>Math.max(rear(x,.035,.098-.014*i),rear(x,-.03,.111-.012*i)));
  const lower=Math.max(rear(0,-.12,.118),rear(0,-.205,.111));
  const profile={shoulders,middle,lower,front:(x,y,d)=>sample(front,x,y,d),rear};
  cache.set(A,profile);return profile
 }
 function drape(A,fit,special){
  let map=chains.get(A);if(!map)chains.set(A,map=new WeakMap());
  if(map.has(fit))return map.get(fit);
  const pos=A.pos.slice(),X=special?.82:.94;
  // Move the pendant as a unit so stones and the compass keep their shape.
  const shift=special?.162:.152;
  const chest=Math.max(...[-.045,-.08,-.118,-.14].map(y=>fit.front(.02,y,.119)),fit.front(.044,-.064,.122));
  const throat=fit.front(.087,.083,.074);
  const clasp=Math.min(.094,fit.rear(0,.113,.078));
  for(let i=0;i<pos.length;i+=3){
   const x=pos[i],y=pos[i+1],z=pos[i+2],u=Math.abs(x);
   const pendant=clamp((.005-y)/.054)*clamp((.091-u)/.035);
   const w=mix(X,.91,pendant);
   pos[i]=x*w;
   const crown=clamp((y-.03)/.104);
   const dy=special?mix(.023,.046,clamp((z+.085)/.168)):.018;
   const Y=pos[i+1]=y-dy*crown+Math.max(0,-y)*.08;
   const out=chest+(special?.016:.017)-shift;
   const base=special?.109:.092;
   const wrap=throat+.013-base;
   const above=mix(wrap,out,clamp((.11-Y)/.134));
   const tail=-clasp+.002+(special?.088:.066);
   const delta=mix(tail,above,(z+.058)/.147);
   const posed=z+mix(delta,out,pendant);
   pos[i+2]=z>.038&&Y<.125?Math.max(posed,fit.front(pos[i],Y,posed-.012)+.007):posed
  }
  const fitted={...A,pos};map.set(fit,fitted);return fitted
 }
 return v=>{
  const cfg=v.cfg,neck=cfg.parts.find(x=>x.slot==='neck'&&!x.A.skin);
  const top=cfg.parts.find(x=>x.slot==='top'&&x.A.skin)?.A||v.body;
  cfg.fit10=surface(top);
  if(neck&&neck.e.bone==='Spine2'){
   neck.A=drape(neck.A,cfg.fit10,neck.k.includes('chain-of-the-seven-seas'));
   neck.draped10=true
  }
 }
})();

// Sole and inset foot share one rigid foot socket. The entire original
// foot is culled. Only the fitted inset is visible inside open footwear.
// The sole, toe box, raised heel and instep share an anatomical last.
// Heights are millimetres in the source foot's bind space, never world
// offsets. Both halves ride the same animated ankles as the exposed skin.
function footwear34(cut){
 const high=cut==='hightops',runner=cut==='runners',slip=cut==='skate';
 const sole=cut==='platform'?45:runner?31:26,collar=high?167:slip?102:122;
 const points=[],faces=[],coords=[],roles=[];
 const img=document.createElement('canvas');img.width=128;img.height=16;
 const c=img.getContext('2d');
 [[255,255,255],[254,245,225],[255,205,106],[27,34,52]].forEach((rgb,row)=>{
  for(let i=0;i<128;i++){
   c.fillStyle='rgba('+rgb.map(v=>Math.round(v*i/127)).join(',')+','+(row?.25:1)+')';c.fillRect(i,4*row,1,4)
  }
 });
 for(const side of [-1,1]){
  function skin(rows,N,band,vertex){
   const base=roles.length;
   for(let j=0;j<rows;j++)for(let i=0;i<N;i++){
    const [x,y,z,k]=vertex(j,i*2*Math.PI/N);
    points.push(side*(120+x+.036*z)*.001,y*.001,z*.001);
    coords.push(Math.min(k,.99),.125+band*.25);roles.push(band===0?0:band===2?1:2);
    if(!j)continue;
    const a=base+N*(j-1)+i,b=base+N*(j-1)+(i+1)%N;
    if(side>0)faces.push(a,b,a+N,b,b+N,a+N);
    else faces.push(a,a+N,b,b,a+N,b+N)
   }
  }
  const soleShape=[[0,.003,.7],[0,.92,.8],[2,.992,.85],[5,1,.9],[7,.987,.97],[7,.91,.78]];
  const wall=[[6,.94,.78],[6,.99,.84],[8,1,.97],[11,1,.95],[13,.987,.8],[14,1,.96],[sole-2,.992,1],[sole,.965,.95],[sole,.86,.82]];
  function outsole(shape,band){
   skin(shape.length,32,band,(j,a)=>{
    const [h,k,l]=shape[j],z=55+132*k*Math.cos(a);
    return [(61+5*Math.sin(z*.014)-4*Math.exp(-((z-16)**2)/920))*k*Math.sin(a),h+Math.max(0,z-135)**2*.003,z,l]
   })
  }
  outsole(soleShape,3);outsole(wall,1);
  // The vamp blends into a higher back stay and rolls inward to form
  // the padded opening. Keep enough room at the front for ankle flexion.
  const panels=[[sole-2,56,120,55,.74],[sole+8,59,126,55,.95],[sole+22,58,121,54,1],
   [sole+32,56,115,51,.97],[sole+39,53,104,44,.95],[sole+56,52,81,26,.96],
   [collar-17,51,64,5,.95],[collar-6,50,58,0,.95],[collar,48,56,0,.94]];
  const section=([h,w,l,m,k],a)=>{
    const z=m+l*Math.cos(a);
    return [(w+4*Math.sin(z*.014))*Math.sin(a),h,z,k]
  };
  skin(panels.length,32,0,(j,a)=>section(panels[j],a));
  const welt=[[collar-7,51,59,0,.96],[collar,50,58,0,1],[collar+4,45,53,0,.97],[collar+1,39,46,0,.82],[collar-30,35,41,0,.54]];
  skin(welt.length,32,1,(j,a)=>section(welt[j],a));
  if(slip)continue;
  // A flexible gusset with tubular crossed laces. Each row follows
  // its own panel's local ellipse, including the steeper high-tops.
  const bridge=(j,t)=>{
   const lo=panels[j],hi=panels[j+1];
   return lo.map((v,i)=>v+(hi[i]-v)*t)
  };
  const vamp=(q,a)=>{
   const j=Math.floor(q);
   return section(bridge(j,q-j),a)
  };
  // The stitched rubber toe guard follows the same lateral taper.
  for(const sign of [-1,1])skin(15,5,1,(j,a)=>{
   const theta=j*1.34/14;
   const [x,y,z]=vamp(2.15+.52*Math.cos(theta*2.51),theta*sign);
   return [x+2.1*Math.sin(theta)*sign,y+1.6*Math.sin(a),z+2*Math.cos(a)+1,.86+.11*Math.cos(a)]
  });
  const num=high?7:5;
  for(let n=0;n<num;n++)for(const sign of [-1,1]){
   const start=4+n*3.55/num,reach=3.55/num;
   skin(9,5,1,(j,a)=>{
    const t=j/8,[x,y,z]=vamp(start+t*reach,sign*(.45-.9*t));
    const d=2.7*Math.cos(a)+(sign>0?2.7:1.1);
    return [x,y+d+2*Math.sin(a),z+d-2*Math.sin(a),.92+.08*Math.cos(a)]
   });
   const [x,y,z]=vamp(start,.46*sign);
   skin(4,8,2,(j,a)=>{
    const r=[5.8,5,2.9,2.6][j],d=[-2,3,3,-2][j];
    return [x+r*Math.cos(a)+d*.4*sign,y+r*.74*Math.sin(a)+d*.7,z-r*.74*Math.sin(a)+d*.7,.92]
   });
  }
 }
 return {p:Float32Array.from(points),idx:Uint16Array.from(faces),uv:Float32Array.from(coords),img,dye34:Uint8Array.from(roles)}
}
const soles18=new WeakMap();
function refitShoe18(piece){
 if(piece.slot!=='shoes'||!piece.A.skin)return;
 const A=piece.A;
 if(soles18.has(A)){piece.A=soles18.get(A);if(piece.A.last34)piece.e.twoSided=true;return}
 const names=Array.from(A.joints,i=>A.names[i].split(':').pop());
 const L=names.indexOf('LeftFoot'),R=names.indexOf('RightFoot');
 if(Math.min(L,R)<0)return;
 const open=/^shoes\/(sandals|slides)$/.test(piece.k)&&!piece.pierId&&!piece.design516;
 let p=A.pos.slice(),idx=A.idx,uv=A.uv,img=A.img;
 const last=!piece.pierId&&!piece.design516&&piece.k.match(/^shoes\/(sneakers|runners|skate|platform|hightops)(?:-(?:masc|fem))?$/);
 let upper;
 if(last){
  upper=footwear34(last[1]);({p,idx,uv,img}=upper);piece.e.twoSided=true
 }
 if(open){
  const thong=piece.k==='shoes/sandals';
  const xyz=[],tex=[],ix=[];
  img=document.createElement('canvas');img.width=128;img.height=16;
  const c=img.getContext('2d');
  for(let i=0;i<128;i++){
   const k=i*2+1;
   c.fillStyle='rgb('+k+', '+k+', '+k+')';c.fillRect(i,0,1,8);
   c.fillStyle='rgba('+k+', '+k+', '+k+', .5)';c.fillRect(i,8,1,8)
  }
  function vertex(x,y,z,shade,skin){
   const n=xyz.length/3;xyz.push(x*.001,y*.001,z*.001);tex.push(shade*.99,skin?.75:.25);return n
  }
  function strip(rows,N,point,sign){
   let prev;
   for(let r=0;r<rows;r++){
    const loop=Array.from({length:N},(_,i)=>point(r,i,i*Math.PI*2/N));
    if(prev)for(let i=0;i<N;i++){
     const j=(i+1)%N;
     if(sign>0)ix.push(prev[i],loop[i],prev[j],prev[j],loop[i],loop[j]);
     else ix.push(prev[i],prev[j],loop[i],prev[j],loop[j],loop[i])
    }
    prev=loop
   }
  }
  for(const side of [-1,1]){
   const v=(x,y,z,k,skin)=>vertex((120+x+.036*z)*side,y,z,k,skin);
   const sole=[[0,0,.51],[0,.91,.51],[2,.98,.69],[5,1,.64],[12,1,.73],[14,.993,.94],[16,1,1],[20,1,.95],[23,.974,.76],[24,.915,.92],[24,0,.91]];
   strip(sole.length,40,(r,i,a)=>{
    const [y,s,k]=sole[r],z=55+131*Math.cos(a)*s;
    const width=60+7*Math.sin(z*.015)-5*Math.exp(-((z-14)**2)/953);
    return v(Math.sin(a)*width*s,y+Math.max(0,z-123)**2*.0015,z,k)
   },-side);
   // Elliptical cross sections in ankle coordinates, flowing down the
   // instep to the metatarsals. End the exposed skin before the sole rim.
   const leg=[[132,0,0,0],[132,27,32,0],[119,32,39,-1],[104,34,46,1],[92,35,54,5],[78,39,68,15],[63,43,85,32],[52,45,92,40],[38,44,93,41],[25,41,88,38],[24,0,0,36]];
   strip(leg.length,32,(r,i,a)=>{
    const [y,w,d,z0]=leg[r],z=z0+d*Math.cos(a);
    return v(Math.sin(a)*w*(1+.095*Math.sin(.018*z)),y-Math.max(0,z-62)*.152,z,.947-.094*Math.abs(Math.sin(a))+.018*Math.cos(r),true)
   },side);
   for(let j=-2;j<3;j++){
    const w=j===-2?11.8:9.6,x=j*17.4;
    strip(9,12,(r,i,a)=>{
     const t=r*Math.PI/8;
     return v(x+w*Math.sin(t)*Math.sin(a),38+(j===-2?12.7:10.9)*Math.cos(t),132-j*2.7+(25-j*1.3)*Math.sin(t)*Math.cos(a),.96-.084*Math.abs(Math.sin(a)),true)
    },side)
   }
   // Fitted strap sections have an inner and outer face. Every span sits
   // above the instep and terminates inside the sole.
   if(thong){
    for(const sign of [-1,1])strip(21,10,(r,i,a)=>{
     const t=r/20;
     const x=-19*(1-t)+sign*54*t+4*Math.cos(a);
     const height=63+28*Math.sin(2.96*t)-46*t**5;
     return v(x,height+5*Math.sin(a),129-101*t+10*Math.cos(a),.94+.056*Math.sin(a))
    },side*sign);
    strip(3,10,(r,i,a)=>v(-19+5*Math.sin(a),66-r*21,129+5*Math.cos(a),.88),side)
   }else strip(21,12,(r,i,a)=>{
    const t=r*Math.PI/20;
    return v(-55*Math.cos(t),26+(68+5*Math.sin(a)-10*Math.cos(a))*Math.sin(t),78+32*Math.cos(a),.9+.08*Math.sin(a))
   },-side);
  }
  p=Float32Array.from(xyz);idx=Uint16Array.from(ix);uv=Float32Array.from(tex);
  piece.e.twoSided=true
 }
 const jidx=new Uint8Array(p.length/3*4),wts=new Float32Array(jidx.length);
 let floor=Infinity;
 for(let i=0,k=0;i<p.length;i+=3,k+=4){
  jidx[k]=p[i]>=0?L:R;wts[k]=1;
  if(!A.motion516?.[k])floor=Math.min(floor,p[i+1])
 }
 if(Math.abs(floor)<.09)for(let i=1;i<p.length;i+=3)p[i]-=floor;
 const B={...A,pos:p,idx,uv,img,jidx,wts,nrm:anatomy5165.normals(p,idx),map:null,g:null,area:null};
 if(open){B.mask=maskOf(B);B.motion516=null;B.open18=true}
 if(upper){B.mask=maskOf(B);B.motion516=null;B.last34=true;B.dye34=upper.dye34}
 soles18.set(A,B);piece.A=B
}

const ankleCuts659=new WeakMap();
function ankleCut659(A,tall){
 if(A.open18)return .108;
 if(ankleCuts659.has(A))return ankleCuts659.get(A);
 const rims=[0,0];
 for(let i=0;i<A.pos.length;i+=3){
  const [x,y,z]=A.pos.subarray(i,i+3);
  if(z>-.093&&z<.044&&Math.abs(Math.abs(x)-.12)<.084&&!A.motion516?.[i/3*4]){
   const part=z<-.023?0:1;
   rims[part]=Math.max(rims[part],y)
  }
 }
 const cut=Math.max(.083,Math.min(tall?.35:.143,rims[0]||rims[1],rims[1]||rims[0])-.022);
 ankleCuts659.set(A,cut);return cut
}
export function visibleBody659(A,e,cover,parts){
 const shoe=parts.find(x=>x.slot==='shoes'),pants=parts.find(x=>x.slot==='bottom');
 if(!A.area||!shoe?.A?.skin||!cover.includes('feet'))return visibleIndices(A,e,cover);
 const cut=ankleCut659(shoe.A,/boot|hightop|high-top|high-tops/.test(shoe.k));
 const indices=[],hidden=new Set(cover);
 let hem=Infinity;
 if(pants?.A?.skin&&hidden.has('legs')){
  for(let i=1;i<pants.A.pos.length;i+=3)hem=Math.min(hem,pants.A.pos[i])
 }
 for(let i=0;i<A.area.length;i++){
  const a=A.idx[3*i],b=A.idx[3*i+1],c=A.idx[3*i+2],region=A.area[i];
  const y=(A.pos[3*a+1]+A.pos[3*b+1]+A.pos[3*c+1])/3;
  // No foot triangles remain behind footwear. Only expose the lower
  // shin between a turned-up hem and a shoe collar.
  if(region==='feet')continue;
  if(region==='legs'){
   if(y<cut||hidden.has('legs')&&y>Math.min(.42,hem+.031))continue;
  }else if(hidden.has(region))continue;
  indices.push(a,b,c)
 }
 return new Uint16Array(indices)
}


function polishBeads19(A){
 // Smooth ceramic beads and little gilded spacers, with the original UV
 // swatches preserved. Built once per asset, still a single draw.
 if(A.uv.length!==624)return;
 const pos=[],nrm=[],uv=[],idx=[];
 const tau=Math.PI*2;
 for(let i=0;i<24;i++){
  const t=tau*i/24,spacer=i%2,k=spacer?0:26*i;
  const r=spacer?.0039:.0109,n=spacer?8:14,m=spacer?5:10;
  for(let j=0;j<=m;j++)for(let a=0;a<n;a++){
   const phi=(j/m-.5)*Math.PI,theta=tau*a/n;
   const x=Math.sin(theta)*Math.cos(phi),y=Math.sin(phi),z=Math.cos(theta)*Math.cos(phi);
   const l=pos.length/3,u=l+(a===n-1?1-n:1);
   pos.push(.0467*Math.sin(t)+r*x,r*y,.0467*Math.cos(t)+r*z);
   nrm.push(x,y,z);uv.push(A.uv[k],A.uv[k+1]);
   if(j<m)idx.push(l,u,l+n,u,u+n,l+n)
  }
 }
 A.pos=Float32Array.from(pos);A.nrm=Float32Array.from(nrm);
 A.uv=Float32Array.from(uv);A.idx=Uint16Array.from(idx)
}
// Measure the actual skin cross-section independently of shirt cuffs
// and trouser vertices, which can be close to a resting hand.
const wristSections19=new WeakMap(),bandBores19=new WeakMap();
function wristSection19(body,i,hand){
 let sections=wristSections19.get(body);
 if(!sections)wristSections19.set(body,sections=new Map());
 if(sections.has(i))return sections.get(i);
 const a=bindOf(body,i),b=bindOf(body,hand),P=body.pos;
 const axis=nrm([a[12]-b[12],a[13]-b[13],a[14]-b[14]]),half=body.names[i].includes('Left')?1:-1;
 const samples=[];
 for(let u=0;u<P.length;u+=3){
  if(half*P[u]<.211)continue;
  const d=[P[u]-b[12],P[u+1]-b[13],P[u+2]-b[14]],y=dot(axis,d);
  if(y<.005||y>.031)continue;
  const r=Math.sqrt(Math.max(0,dot(d,d)-y*y));
  if(r<.042)samples.push(r)
 }
 samples.sort((a,b)=>a-b);
 const radius=Math.min(.026,Math.max(.019,samples[Math.floor(.80*samples.length)]||.022));
 const center=axis.map((d,k)=>b[12+k]+d*.016);
 const section={radius,arm:center.map((x,k)=>x-a[12+k]),palm:center.map((x,k)=>x-b[12+k])};
 sections.set(i,section);return section
}
function wristSeat659(v,x,i,hand,out){
 const W=v.W,section=wristSection19(v.body,i,hand);
 let bore=bandBores19.get(x.A);
 if(!bore){
  const p=x.A.pos,arcs=new Float32Array(12).fill(.055);
  // The watch face and moving charms are not part of the band.
  for(let j=0;j<p.length;j+=3){
   const u=p[j],w=p[j+2],r=Math.hypot(u,w);
   if(Math.abs(p[j+1])>.022||r<.028||r>.055)continue;
   const n=Math.round(Math.atan2(u,w)*6/Math.PI+6)%12;
   arcs[n]=Math.min(arcs[n],r);
  }
  bore=Math.min(.045,Math.max(.031,arcs.sort()[5]));
  bandBores19.set(x.A,bore)
 }
 const b=16*hand+12,a=16*i+12,Y=nrm([W[a]-W[b],W[a+1]-W[b+1],W[a+2]-W[b+2]]);
 const Z=nrm(cross(out,Y)),X=cross(Y,Z);
 // Scale transforms for each bone pivot at the elbow and hand,
 // respectively. Blend both anchors so broad and slim builds share
 // the same clearance, including when the hand bends.
 const K=v.KB||v.K,arm=section.arm,palm=section.palm;
 const width=.76*K[i*3]+.24*K[hand*3];
 const size=(section.radius*width+.0006)/bore;
 const dx=(v.body.names[i].includes('Left')?1:-1)*(v.cfg.c.body==='fem'?.0019:.0005);
 for(let q=0;q<3;q++){
  out[q]=X[q]*size;out[4+q]=Y[q]*size;out[8+q]=Z[q]*size;
  let center=0;
  for(let k=0;k<3;k++){
   center+=.76*W[a-12+k*4+q]*arm[k]*K[i*3+k]+.24*W[b-12+k*4+q]*palm[k]*K[hand*3+k]
  }
  out[12+q]=.76*W[a+q]+.24*W[b+q]+center+Z[q]*(v.cfg.c.body==='fem'?.00225:.003)+X[q]*dx
 }
}
const tailoring7=(()=>{
 const {sin,cos,abs,min,max,PI,sqrt,exp,hypot}=Math,TAU=PI*2;
 const blend=(x,y,t)=>x+t*(y-x),sat=x=>max(0,min(1,x)),soft=x=>(x=sat(x),x*x*(3-2*x)),gauss=(x,w)=>exp(-x*x/(w*w));
 // Store one topology per cut, physique base and construction tier.
 // A material/color change never rebuilds a fitted shell.
 const tiers=[new WeakMap(),new WeakMap(),new WeakMap(),new WeakMap()];
 let fabric;
 function palette(){
  if(fabric)return fabric;
  const img=document.createElement('canvas');img.width=128;img.height=128;
  const g=img.getContext('2d'),im=g.createImageData(128,128),data=im.data;
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
   const k=4*(128*y+x),u=(x+.5)/128,i=y>>5;
   data[k]=255*u;
   data[k+1]=i===2?197*u:255*(u*(1+.06*(1-u)));
   data[k+2]=i===2?118*u:255*(u*(1+.17*(1-u)));
   data[k+3]=i===0?255:i===1?128:64
  }
  g.putImageData(im,0,0);
  return fabric={img,mask:maskOf({img})}
 }
 const dress=(piece,city)=>{
  const A=piece.A,kind=piece.k.split('/')[1]?.replace(/-(fem|masc)$/,'');
  if(!A?.skin||!kind)return;
  const shirt=piece.slot==='top',pants=piece.slot==='bottom';
  if(!shirt&&!pants)return;
  // Only the shop's tailored button-down uses the new placket. The
  // original flannel keeps its own artwork and sleeve cache.
  const buttonDown=city&&kind==='flannel';
  const tier=city?tier34(cityEntry34[city.sku]):0,cache=tiers[city?tier+1:0];
  const metal=tier?2:3;
  const top=shirt&&(buttonDown||/^(denim|jacket|suit|leather|blouse|tank|tee|polo|jersey|hoodie|zipup|sweater|vneck)$/.test(kind));
  const legs=pants&&/^(shorts|bball|jeans|chinos|skinny|baggy|joggers|sweats|track|leggings)$/.test(kind);
  const print=piece.design516!=null||piece.pierId!=null;
  const waistOnly=pants&&/^(miniskirt|longskirt|skirt|cargo|camo|plaid|ripped)$/.test(kind);
  if(!top&&!legs&&!waistOnly||print||!piece.k.startsWith(piece.slot+'/')){
   if(shirt)anatomy5165.sleeves(piece);
   return
  }
  if(cache.has(A)){piece.A=cache.get(A);return}
  const names=Array.from(A.joints,j=>A.names[j].split(':').pop());
  const joint=n=>names.indexOf(n),pel=joint('Hips'),spine=joint('Spine'),rib=joint('Spine1'),chest=joint('Spine2');
  if(min(pel,spine,rib,chest)<0)return;
  const fem=piece.k.endsWith('-fem');
  const p=[],idx=[],uv=[],ids=[],wts=[],roles=[],bodySkin=y=>y<1087?[pel,spine,soft((y-1000)/88)]:y<1210?[spine,rib,soft((y-1087)/123)]:[rib,chest,soft((y-1210)/135)];
  if(waistOnly){
   // Shape the waistband of the original patterned skirts and cargo
   // trousers to the same pelvis/spine weights as the hem of the top.
   const pos=A.pos.slice(),jidx=A.jidx.slice(),weights=A.wts.slice();
   for(let i=0,j=0;i<pos.length;i+=3,j+=4){
    const y=pos[i+1]*1000,t=soft((y-925)/110);
    if(!t)continue;
    pos[i]*=1-.086*t;pos[i+2]*=1-.10*t;
    if(y>=975){
     const [a,b,f]=bodySkin(y);
     jidx.set([a,b,0,0],j);weights.set([1-f,f,0,0],j)
    }
   }
   const fitted={...A,pos,jidx,wts:weights,nrm:anatomy5165.normals(pos,A.idx),map:null,g:null};
   cache.set(A,fitted);piece.A=fitted;return
  }
  function vertex(x,y,z,skin,ao=1,mat=0){
   const i=p.length/3;
   p.push(.001*x,.001*y,.001*z);
   roles.push(mat===0?0:mat===2||mat===3?1:2);
   const [a,b,t,c=0,q=0]=skin;
   ids.push(a,b,c,0);wts.push(1-t-q,t,q,0);
   uv.push(.02+.965*sat(ao)+(mat===4?2:0),.125+.25*(mat===4?0:mat));
   return i
  }
  function bridge(a,b,sign=1,loop=true){
   for(let i=0;i<(loop?a.length:a.length-1);i++){
    const j=(i+1)%a.length;
    if(sign>0)idx.push(a[i],b[i],a[j],a[j],b[i],b[j]);
    else idx.push(a[i],a[j],b[i],a[j],b[j],b[i])
   }
  }
  function grid(ry,rx,sign,fn,loop=false){
   let prev;
   for(let j=0;j<ry;j++){
    const r=Array.from({length:rx},(_,i)=>fn(j,i));
    if(prev)bridge(prev,r,sign,loop);
    prev=r
   }
  }
  // Grid panel follows the shell's exact rows. Each grid row runs from
  // the centre out to the edge of that half of the garment.
  function patch(fn,s,shape,n,shade,material=0){
   const edge=[],last=shape.length-1;
   grid(shape.length,n+1,s,(j,i)=>{
    const [y,start,end,offset,ao,dy=0]=shape[j],u=i/n;
    const x=s*blend(start,end,u),v=y+dy*u,d=offset+(i&&i<n?.6:0);
    const c=(ao??1)*(typeof shade==='function'?shade(j,u):shade);
    if(i===0||j===last||i===n||j===0){
     const k=i===0?j:j===last?last+i:i===n?last+n+last-j:2*(last+n)-i;
     edge[k]=[x,v,d,c]
    }
    return fn(x,v,d,c,material)
   });
   // Give raised pockets, facing and lapels a physical edge in profile.
   const fold=edge.map(([x,y,d,c])=>fn(x,y,d,c*.85,material));
   const stitch=edge.map(([x,y,d,c])=>fn(x,y,-1.2,c*.67,material));
   bridge(fold,stitch,s)
  }
  function stud(fn,x,y,r,z,material=metal){
   const rows=[[.91,-2.5,.38],[1.22,0,.39],[1,1.1,.7],[.84,2,.99],[.65,2.7,.91],[.45,2.2,.53],[.32,2.4,.85],[0,2.7,1]];
   grid(rows.length,10,-1,(j,i)=>{
    const a=i*.2*PI,[w,h,c]=rows[j];
    return fn(x+cos(a)*r*w,y+sin(a)*r*w,z+h,c*(1-.26*max(0,-sin(a))),material)
   },true)
  }
  if(top){
   const blouse=kind==='blouse',tank=kind==='tank',short=/^(tee|jersey|polo|vneck)$/.test(kind),polo=kind==='polo'||buttonDown,suit=kind==='suit',denim=kind==='denim';
   const jacket=kind==='jacket',hood=/hoodie|zipup/.test(kind),knit=hood||kind==='sweater';
   const outer=suit||jacket||denim||kind==='leather',tail=suit?22:0;
   const extra=hood?7:knit?4:denim?3:jacket?5:blouse?2:0;
   // y, half-width, front depth, rear depth. Taper sleeves into the
   // shoulder, narrow at the rib cage and let the hem clear the hips.
   const rows=[
    [1490,69,70,76],[1488,76,76,82],[1482,87,82,87],[1474,106,88,92],
    [1465,131,93,99],[1454,152,99,104],[1438,171,105,109],[1418,181,110,114],
    [1397,186,115,117],[1374,188,120,119],[1352,188,125,120],[1330,186,126,120],
    [1308,183,124,119],[1289,179,120,117],[1262,173,115,115],[1231,168,111,112],
    [1203,168,113,111],[1175,166,113,110],[1150,165,113,111],[1123,165,114,112],
    [1100,166,115,113],[1080,168,117,115],[1061,171,119,117],[1043,175,121,119],
    [1029,178,123,122],[1017,181,125,124],[1011,183,126,126],[1008,182,125,125],
    [1005,184,127,128],[982,188,130,131],[975,189,131,133],[973,189,131,133],
    [970,188,130,132],[969,183,126,127],[975,171,115,116]
   ];
   const gap=y=>suit?16+62*soft((y-1120)/331):34+10*soft((y-1265)/164)+17*soft((y-1404)/88)+15*soft((1100-y)/138);
   function form(row,t){
    const [y,wx,f,b]=row,fr=max(0,cos(t)),bk=max(0,-cos(t)),s=sin(t),u=abs(s),z=cos(t);
    const front=fr**3,back=bk**3;
    const bust=gauss(y-1322,62)*gauss(u-.415,.32)*front;
    const edge=gauss(u-.67,.13)*gauss(y-1358,55);
    const upper=gauss(y-1312,118);
    const collar=soft((1489-y)/47);
    const drop=(1-collar)*(kind==='vneck'?49*front:27*front-5*back);
    const x=s*(wx+extra*collar+(fem?-3:0)*upper-(tank?14*soft((y-1255)/144):0));
    const belt=soft((1115-y)/135);
    const crease=(2.1*sin(y*.103+3*s-2.8*z)+1.3*cos(y*.14+4*s))*gauss(y-1064,64)*(.46+.54*u);
    const fall=(1.7*cos(t*13+.003*y)+.91*sin(t*16+y*.019))*gauss(y-1205,191);
    const tucks=2.85*sin(25*u+1.3+s*2)*gauss(y-1320,86)*edge;
    // Oblique tension folds radiate from the axilla. A narrow, raised
    // twin-needle seam follows the outer rib line down into the hem.
    const fold=crease+fall+tucks
      +1.91*gauss(y-1226-121*u,46)*sin(.147*y-19*u)*gauss(u-.72,.19)
      +1.4*gauss(abs(z)-.13,.069)*gauss(y-1161,160);
    const head=gauss(y-1458,57)*front;
    const depth=z*((z>0?f:b)+extra*collar+fold+4.1*edge)+(fem?24:5.5)*bust;
    const underarm=tank?gauss(u-.78,.19)*(11*gauss(y-1289,44)-13*gauss(y-1454,42)):gauss(u-.866,.11)*(17*gauss(y-1289,27)-16*gauss(y-1454,31));
    const cut=tank?soft((y-1300)/188)*(8+51*front+6*u-7*gauss(y-1466,26)):blouse?43*front*front*soft((y-1260)/229):0;
    const yf=y-cut-drop+underarm+gauss(y-1000,105)*(-tail-7.4*front-6*back+2.4*sin(t*3+.3))+(1-collar)*2.5*u;
    const occlusion=.966-.195*head-.096*gauss(y-1292,77)*u**8-.045*belt+.009*fold;
    const ribbing=tank||blouse?soft((y-1329)/155):0;
    const scoop=tank?gauss(u-.777,.223)*gauss(y-1368,88):0;
    return {x:x+s*(fold-24*scoop),y:yf,z:depth+ribbing*(16*front+5*z)+18*z*scoop,q:occlusion}
   }
   // Resolve the surface under pockets and button bands at arbitrary x/y.
   // Bilinear sampling of the same strips prevents floating trim in profile.
   const chestSkin=(x,y)=>{
    const s=x>0?'Left':'Right',c=soft((abs(x)-80)/79)*soft((y-1287)/123);
    return c>0?[chest,joint(s+'Shoulder'),c*.62]:bodySkin(y)
   };
   const lo=(i,m)=>(i%m+m)%m,N=48;
   const ring=rows.map(row=>Array.from({length:N},(_,k)=>form(row,TAU*k/N)));
   function surface(x,y,d,c,m=0,back=false){
    const s=x<0?-1:1,first=back?24:0,dir=back?-s:s,ax=abs(x);
    function section(l){
     const r=ring[l];let i=0;
     while(i<11&&abs(r[lo(first+dir*(i+1),N)].x)<ax)i++;
     const a=r[lo(first+dir*i,N)],b=r[lo(first+dir*(i+1),N)];
     const f=sat((ax-abs(a.x))/max(.3,abs(b.x)-abs(a.x)));
     return [blend(a.y,b.y,f),blend(a.z,b.z,f)]
    }
    let i=0,a=section(0),b;
    while(i<rows.length-3){b=section(++i);if(b[0]<=y)break;a=b}
    const z=blend(a[1],b[1],sat((a[0]-y)/max(.25,a[0]-b[0])));
    return vertex(x,y,z+d*(back?-1:1),chestSkin(x,y),c,m)
   }
   const rear=(...a)=>surface(...a,true);
   const gridRows=[],left=tank?4:5,right=13,edge=tank?7:8,wing=24-edge,seam=[];
   for(let l=0;l<rows.length;l++){
    const r=[];
    for(let i=0;i<N;i++){
     const {x,y,z,q}=ring[l][i];
     const skin=chestSkin(x,y);
     const tone=l<=1?.91:l===2?.69:l>31?.64:l===27?.73:l===28?.97:l>=29&&knit?.84:l===30?.84:l===31?.96:1;
     r.push(vertex(x,y,z,skin,q*tone))
    }
    if(l){
     const prev=gridRows[l-1];
     for(let i=0;i<N;i++){
      const j=(i+1)%N,s=i%24;
      if(l>left&&l<=right&&s>=edge&&s<wing)continue;
      idx.push(prev[i],r[i],prev[j],prev[j],r[i],r[j])
     }
    }
    gridRows.push(r)
   }
   // Turn the neck binding inward so the knit always meets the skin
   // even at narrow neck sizes and as the player looks left or right.
   const turned=[[36,36,-11,.45],[47,45,-5,.56],[57,55,1,.77],[63,60,2,.97]];
   let neckRing;
   for(const [w,h,dy,c] of turned){
    const R=Array.from({length:N},(_,k)=>{
     const t=k*TAU/N,y=ring[0][k].y+dy;
     return vertex(w*sin(t),y,h*cos(t)-7,bodySkin(y),c)
    });
    if(neckRing)bridge(neckRing,R);
    neckRing=R
   }
   bridge(neckRing,gridRows[0]);
   if(outer||polo){
    // Folded stand collar joins the lapels above the neckline.
    const lift=denim||kind==='leather'?0:polo?-9:-6;
    const roll=[[1471,52,52,.47],[1501,62,58,.61],[1509,68,66,.88],
     [1511,73,71,.96],[1507,79,77,.91],[1485,94,88,.88],[1480,97,91,.98],
     [1478,96,90,.76],[1477,92,84,.59],[1472,80,70,.54]];
    grid(roll.length,N-5,1,(j,i)=>{
     const [y,w,h,c]=roll[j],t=.56+i*(TAU-1.12)/(N-6),end=min(i,N-6-i),out=1-soft(end/3);
     const height=y+lift*soft((y-1472)/27)-max(0,cos(t))**2*20-5*out;
     const z=h*cos(t)-7+out*max(0,cos(t))*13;
     return vertex(w*sin(t),height,z,bodySkin(height),c*(1-.075*out))
    })
   }
   // The sleeve cap grows from the actual armhole indices. The lower
   // rings follow the elbow and end with a turned-in cuff and hem.
   for(const side of [-1,1]){
    const prefix=side>0?'Left':'Right',ac=joint(prefix+'Arm'),el=joint(prefix+'ForeArm'),sh=joint(prefix+'Shoulder');
    const rim=[],at=(y,i)=>gridRows[y][lo(i*side,N)];
    for(let i=edge;i<wing;i++)rim.push(at(left,i));
    for(let i=left;i<right;i++)rim.push(at(i,wing));
    for(let i=wing;i>edge;i--)rim.push(at(right,i));
    for(let i=right;i>left;i--)rim.push(at(i,edge));
    seam.push(...rim);let last=rim;
    if(tank){
     // The armhole binding follows the shoulder socket and folds under
     // the arm. The first strip shares the torso vertices.
     for(const [t,w,tone] of [[.037,2,.75],[.075,3,.96],[.143,2,.85],[.19,1,.71],[.25,0,.76],[.71,-4,.63],[1,-6,.45]]){
      const cap=rim.map((id,j)=>{
       const a=PI/4+TAU*j/rim.length,k=id*3,ix=id*4;
       const x=abs(p[k]*1000),y=p[k+1]*1000,z=p[k+2]*1000;
       const X=blend(x,164,t),Y=blend(y,1363+sin(a)*46,t),Z=blend(z,cos(a)*35-2,t);
       const skin=[ids[ix],ac,t*.79,ids[ix+1],wts[ix+1]*(1-t*.79)];
       return vertex(X*side,Y+w*sin(a),Z+w*cos(a),skin,tone*(.92+.08*sin(a)))
      });
      if(t<.7)seam.push(...cap);
      bridge(last,cap,side);last=cap
     }
     continue
    }
    const layers=[[.14,0],[.27,0],[.42,0],[.58,0],[.76,0],[.9,0],[1,0]];
    const sleeve=short?[[1309,213,3,56,62],[1293,217,4,56,62],[1282,220,4,57,63],[1279,221,4,56,62,.72],[1276,222,4,58,64,.91],[1264,225,5,59,65,.85],[1261,226,5,58,64,.93],[1260,226,5,53,59,.6],[1265,225,5,45,52,.53],[1273,223,5,24,26,.34]]:
    [[1303,215,3,53,58],[1276,222,4,51,56],[1253,229,5,49,54],[1234,235,5,47,52],[1210,241,5,47,50],
     [1198,245,6,49,53],[1190,247,6,46,49],[1179,250,7,47,52],[1163,253,9,46,51],[1146,256,13,48,53],
     [1123,260,18,47,52],[1100,265,22,46,49],[1086,267,26,45,47],[1071,270,28,43,45],[1057,273,31,42,44],
     [1048,275,34,43,45],[1044,276,34,42,44,.82],[1041,276,34,38,40,.67],[1038,277,35,39,41,.93],
     [1034,277,35,39,41,.817],[1002,284,41,36,38,.83],[999,284,41,36,38,.95],[997,284,41,34,37,.68],[1000,284,41,26,31,.57],[1011,282,40,10,12,.36]];
    for(const layer of layers.concat(sleeve)){
     const r=[],cap=layer.length===2;
     for(let j=0;j<32;j++){
      const a=PI/4+TAU*j/32,s=sin(a),c=cos(a),outside=max(0,s),inside=max(0,-s);
      let X,Y,Z,q=1,skin;
      if(cap){
       const t=layer[0],b=rim[j]*3,ob=sin(t*PI),ext=extra*ob;
       const x=211+(55+extra)*s,y=1323+6*s-36*inside*inside,z=3+(61+extra)*c;
       const uplift=ob*(3+35*outside**1.35-4*inside);
       X=blend(abs(p[b])*1000,x,t)+(8+10*outside-7*inside)*ob+outside*ext;
       Y=blend(p[b+1]*1000,y,t)+uplift;
       Z=blend(p[b+2]*1000,z,t)+c*ob*(4+extra*.7);
       const ix=rim[j]*4,w=soft(t);
       skin=[ids[ix],ac,w,ids[ix+1],wts[ix+1]*(1-w)];
       q=.96-.16*inside-.07*gauss(t-.14,.08)
      }else{
       const [y,x,z,w,h,tone=1]=layer;
       const cuff=y<(short?1280:1045),pad=cuff?extra*.18:extra;
       const elbow=gauss(y-1174,69);
       const roll=sin(3*a+.126*y+1.6*c)*elbow*(2.9-1.4*c);
       const gathering=sin(8*a+.03*y)*gauss(y-1074,42)*2.6;
       const fall=sin(4*a+.038*y)*gauss(y-1106,175)*1.3;
       const fold=cuff?0:roll+gathering+fall;
       X=x+s*(w+pad+fold);Z=z+c*(h+pad+fold);
       Y=y-25*inside*inside*soft((1249-y)/-51)+s*(short?7:5)+elbow*(6*c+3*sin(a*3))+3.8*c;
       q=tone*(.95-.092*inside+fold*.016);
       skin=[ac,el,soft((1250-y)/150)]
      }
      r.push(vertex(side*X,Y,Z,skin,q,kind==='jersey'&&(cap||layer[0]>=1282)?1:0))
     }
     bridge(last,r,side);if(cap&&layer[0]<.45)seam.push(...r);last=r
    }
   }
   // Round the stitched armhole corners and smooth out the tangents of
   // the shoulder cap without pulling in the cuffs, hem or pocket panels.
   const links=new Map(seam.map(i=>[i,[]]));
   for(let j=0;j<idx.length;j+=3){
    const a=idx[j],b=idx[j+1],c=idx[j+2];
    links.get(a)?.push(b,c);links.get(b)?.push(c,a);links.get(c)?.push(a,b)
   }
   const points=p.slice();
   for(let step=0;step<(tank?7:4);step++){
    for(const [i,near] of links)for(let k=0;k<3;k++){
     let sum=0;
     for(const a of near)sum+=p[3*a+k];
     points[3*i+k]=blend(p[3*i+k],sum/near.length,.44)
    }
    for(const i of seam)for(let k=0;k<3;k++)p[3*i+k]=points[3*i+k]
   }
   // Retain individual metal teeth in the same indexed garment. All
   // rows, loops and insignia interpolate the underlying panel weights.
   if(kind==='zipup'||jacket||kind==='leather'){
    const tracks=kind==='zipup'?[0]:[-1,1];
    for(const side of tracks){
     const rail=y=>side*(gap(y)+1.6);
     for(let j=0;j<40;j++){
      const y=997+10.4*j;
      const x=rail(y)+(side||(-1)**j)*1.5;
      grid(4,4,1,(r,k)=>surface(x+2.1*(k-1.5),y+1.85*(1.5-r),
       (side?8.3:5.5)+(k===1||k===2?1.9:0)+(r===1||r===2?1.1:0),
       [.69,.98,.93,.48][r],metal))
     }
     if(side<0)continue;
     const x=rail(1393);
     patch(surface,1,[[1408,x-6,x+6,11],[1403,x-10,x+10,14],[1390,x-8,x+8,14],[1386,x-7,x+7,12]],5,.98,metal);
     // Bent slider with an open rectangular drop loop and enamel tip.
     for(const d of [-1,1])grid(9,5,1,(r,k)=>{
      const t=r/8,a=k*TAU/5;
      return surface(x+d*7*sin(t*PI)+2.45*cos(a),1395-29*t,15+3*t+2.45*sin(a),.96,metal)
     },true);
     patch(surface,1,[[1371,x-6,x+6,19],[1367,x-7,x+7,21],[1358,x-6,x+6,19]],4,.88,3)
    }
   }
   if(tier&&(!denim&&!suit&&!buttonDown&&!tank)){
    // Raised compass patch. Its white and bronze threads stay unprinted.
    const px=-96,py=1325;
    grid(7,24,-1,(j,k)=>{
     const a=k*TAU/24,r=[29,28,26,25,22,20,0][j];
     return surface(px+cos(a)*r,py+sin(a)*r,6+min(4,j),.85+.1*(j%2),j<4?metal:3)
    },true);
    grid(2,16,-1,(j,k)=>{
     const a=k*TAU/16,r=j===1?0:k%4===0?20:k%2===0?13:7;
     return surface(px+cos(a)*r,py+sin(a)*r,11+j*2,.96,metal)
    },true);
    stud(surface,px,py,3.9,13,3);
   }
   if(tier===2&&(jacket||blouse)){
    // Double rope piping across the outer back yoke.
    for(const sign of [-1,1])grid(63,5,1,(r,k)=>{
     const t=r/62,a=k*TAU/5;
     return surface(-138+276*t,1389-47*sin(PI*t)+sign*2.3*sin(t*TAU*12)+2.34*sin(a),
       6+2.34*cos(a)+sign*2.3*cos(t*TAU*12),.96,2,true)
    },true)
   }
   if(outer){
    // Inset shirt with subtle turn-out at the bottom, a rolled facing on
    // either side, a folded collar, lapels and inset brass hardware.
    const Y=[1459,1456,1452,1435,1416,1390,1369,1350,1330,1308,1289,1262,1231,1203,1175,1150,1123,1100,1080,1061,1043,1029,1017,1008,1005,982,974,970-tail*.9,968-tail*.9];
    grid(Y.length,11,1,(j,i)=>{
     const y=Y[j],t=i/5-1;
     return surface((gap(y)+2)*t,y-3*(1-t*t),2.4,.95-.28*abs(t)**4,4)
    });
    for(const side of [-1,1]){
     const P=[[-3,-2,.35],[-3,1,.38],[0,8,.72],[2,9,.95],[4,8,.8],[6,8,.93],[17,7,.91],[18,7,.7],[19,7,.97],[21,6,.79],[23,-1,.68]];
     grid(Y.length,P.length,side,(j,i)=>{
      const [dx,z,c]=P[i],y=Y[j],f=gap(y);
      const turn=j===Y.length-1;
      return surface(side*(f+dx),y-(turn?1.1:1.6),turn?-.8:z,c*(turn?.64:1))
     });
     if(denim||suit||kind==='leather'){
      const lapel=suit?
       [[1468,53,85,7],[1458,51,105,11],[1430,58,122,12],[1427,58,98,10],[1417,60,133,12],[1377,58,119,12],[1320,51,98,12],[1240,39,69,12],[1168,23,37,9],[1149,20,22,8]]:
       [[1490,41,73,7],[1485,38,80,9],[1473,38,93,9],[1458,37,109,12],[1441,43,118,13],[1422,53,109,14],[1402,67,101,14],[1384,84,92,10],[1381,88,89,8]];
      patch(surface,side,lapel,9,(j,u)=>.72+.25*sin(u*PI)-.075*(j===lapel.length-1))
     }
     if(denim){
      const shape=[[1322,69,138,2,.65,-5],[1320,68,139,6,.9,-5],[1307,68,139,6,.98,-5],[1250,68,139,5,.94,-3],[1241,76,131,5,.88,-2],[1233,99,108,3,.78]];
      patch(surface,side,shape,10,(j,u)=>.975-.23*abs(u*2-1)**9);
      patch(surface,side,[[1325,66,139,7,.98,-6],[1321,66,139,9,.83,-6],[1304,66,139,10,.8,-4],[1296,92,113,10,.73,-2],[1293,99,106,8,.66]],10,(j,u)=>1-.14*abs(u*2-1)**7);
      stud(surface,side*103,1305,4.25,11);
      patch(surface,side,[[1411,63,148,4,.95,-36],[1408,63,148,4,.81,-36],[1406,63,148,3,.64,-36],[1404,63,148,2,.93,-36]],12,1);
      patch(rear,side,[[1378,150,0,.5,.98,-22],[1375,150,0,1.8,.66,-22],[1371,150,0,2.35,.92,-22],[1369,150,0,.5,.66,-22]],14,1);
     }
     if(suit&&side>0){
      patch(surface,1,[[1335,85,145,1,.73,6],[1333,85,145,3,.98,6],[1321,85,145,3,.85,6],[1319,85,145,1,.72,6]],10,1)
     }
     if(!suit){
      const hip=[[1137,127,141,1],[1132,124,140,5],[1113,116,132,4],[1091,106,122,4],[1076,98,114,4],[1054,86,102,4],[1051,86,100,1]];
      patch(surface,side,hip,6,(_,u)=>.92-.22*gauss(u-.65,.16));
      if(denim)stud(surface,side*94,1058,3.5,5)
     }
     if(side<0)for(const y of suit?[1083,1166]:[1001,1088,1175,1262,1348,1424])stud(surface,side*(gap(y)+10),y,suit?7.5:5.8,8.6,metal)
    }
   }else if(hood){
    // A folded hood with an inset drawcord channel and two hanging cords.
    const rows=[[1270,20,-109,19],[1292,78,-116,27],[1345,118,-126,39],[1407,134,-122,46],[1467,132,-100,57],[1501,114,-83,56],[1518,97,-62,37],[1517,72,-67,26]];
    grid(rows.length,32,-1,(j,i)=>{
     const [y,w,z,h]=rows[j],a=i*TAU/32;
     return vertex(w*sin(a),y+sin(a)*6,cos(a)*h+z,bodySkin(y),.9+.09*sin(a*5)*gauss(y-1421,107))
    },true);
    grid(rows.length,5,1,(j,i)=>{
     const [y,w,z,h]=rows[j];
     return vertex((i-2)*1.7,y,z-h-1.6+abs(i-2)*.5,bodySkin(y),[.93,.83,.66,.87,.93][i])
    });
    const ring=[[1490,43,44,.45],[1505,58,58,.58],[1512,69,71,.71],[1518,81,86,.86],[1523,89,97,.98],[1514,101,107,.87],[1508,109,112,.74],[1501,108,111,.98],[1487,117,116,.9],[1471,116,114,.82],[1459,99,103,.67]];
    grid(ring.length,48,1,(j,i)=>{
     const [y,w,h,c]=ring[j],a=i*TAU/48;
     return vertex(w*sin(a),y-58*max(0,cos(a))**3+5*sin(a*4),h*cos(a),bodySkin(y),c,j===5?1:0)
    },true);
    for(const s of [-1,1]){
     grid(21,8,1,(j,i)=>{
      const t=j/20,y=1461-t*(s<0?219:204),x=s*(47+20*t+3*sin(3*PI*t)),a=i*TAU/8;
      const d=6.5+13*gauss(y-1450,18),r=j===20?.96:j>17?3.6:3.1;
      return surface(x+sin(a)*r,y,d+cos(a)*r,.94,j>17?2:1)
     },true)
    }
    if(kind==='hoodie')patch(surface,1,[[1154,-63,63,2,.78],[1150,-65,65,4,.91],[1132,-71,71,7],[1080,-128,128,7],[1039,-131,131,7],[1021,-129,129,5],[1015,-122,122,3,.75]],28,(j,u)=>.969-.25*abs(2*u-1)**8);
    else patch(surface,1,[[1450,-6,6,3],[1432,-6,6,5],[1345,-6,6,5],[1260,-6,6,5],[1165,-6,6,5],[1090,-6,6,5],[1025,-6,6,5],[972,-6,6,5]],4,(j,u)=>.5+.44*(abs(2*u-1)<.3),1)
   }else if(blouse){
    // The neckline is an opening onto the actual skin of the chest.
    // Brass studs sit in a narrow continuous front placket.
    const centre=[1412,1401,1384,1360,1330,1308,1289,1262,1231,1203,1175,1150,1123,1100,1080,1061,1043,1029,1017,1008,1005,982,970];
    patch(surface,1,centre.map(y=>[y,-9,9,3.3]),6,(_,u)=>.96-.17*abs(2*u-1)**7);
    for(const y of [1379,1314,1249,1184,1119,1054,989])stud(surface,0,y,5.8,4.4);
    for(const s of [-1,1]){
     patch(surface,s,[[1475,52,80,3],[1461,49,82,5],[1447,41,84,5],[1433,34,78,5],[1418,26,67,6],[1404,20,57,6],[1383,12,42,6],[1362,10,22,5],[1350,8,11,3]],8,(_,u)=>.85+.13*sin(PI*u))
    }
   }else if(kind==='jersey'){
    // Match the number, accent-colour sleeves and V trim on the original jersey.
    for(const back of [false,true]){
     const fn=back?rear:surface,dir=back?-1:1,h=back?34:0;
     const number=(shape)=>patch(fn,dir,shape.map(([y,x,X])=>[y+h,x,X,3]),7,.96,1);
     number([[1308,-12,17],[1273,-12,17],[1232,-12,17],[1194,-12,17],[1150,-12,17]]);
     number([[1308,-12,-10],[1278,-48,-14],[1250,-48,-28]]);
     number([[1152,-40,42],[1126,-40,42]])
    }
    for(const side of [-1,1])patch(surface,side,[[1474,46,62,4],[1464,41,57,6],[1455,36,53,6],[1451,35,51,6],[1447,33,49,6],[1442,31,47,6],[1438,29,45,5],[1419,22,38,4],[1380,0,18,4],[1364,0,2,3]],4,.98,1)
   }else if(polo||kind==='tee'){
    if(polo){
     const fold=[[1472,29,73,8],[1459,33,90,11],[1446,40,106,11],[1396,70,77,8]];
     for(const side of [-1,1]){
      patch(surface,side,fold,7,.88);
      if(buttonDown)patch(surface,side,fold.map(([y,a,b,z])=>[y,a,a+3,z+1.8]),3,.96,1)
     }
     if(buttonDown){
      const placket=[1450,1432,1410,1387,1362,1344,1324,1304,1284,1261,1236,1216,1184,1150,1121,1097,1071,1046,1026,1012,998,979,970];
      patch(surface,1,placket.map(y=>[y,-12,12,4.1]),6,(_,u)=>.97-.18*abs(2*u-1)**8);
      for(let j=0;j<6;j++)stud(surface,0,1026.5+j*71,5.5,5.9,metal);
      patch(surface,1,[[1337,58,133,4],[1334,58,133,6],[1327,58,133,5],[1316,58,133,4],[1296,58,133,4],[1273,58,133,4],[1255,60,132,4],[1237,93,99,3]],8,(j,t)=>.97-.13*abs(2*t-1)**6);
      stud(surface,95,1326,4.5,7,metal)
     }else{
      patch(surface,1,[[1440,-10,10,3],[1415,-10,10,5],[1376,-10,10,5],[1350,-10,10,4]],3,.8);
      for(const y of [1419,1391,1362])stud(surface,0,y,4,6,metal)
     }
    }else patch(surface,1,[[1321,61,129,3,.95,-3],[1316,61,129,5,.78,-3],[1313,61,129,4,.96,-3],[1253,62,128,4,.98,-3],[1232,93,100,2,.83,-2]],9,(j,u)=>.984-.13*abs(2*u-1)**8)
   }
  }else{
   // Split the pelvis into a pair of trouser panels at the saddle. Both
   // panels share the centreline, then skin independently down either leg.
   const shorts=kind==='shorts'||kind==='bball',sport=kind==='bball';
   const jersey=/^(joggers|track|sweats)$/.test(kind),tight=kind==='skinny'||kind==='leggings',wide=kind==='baggy';
   const plus=wide?11:tight?-7:sport?8:kind==='sweats'?6:0;
   // height, leg centre, half-width, depth, forward shift, contact shade.
   const upper=[
    [1042,84,79,104,0],[1025,86,84,108,0],[1004,89,87,111,0],[984,91,90,115,0],
    [963,91,90,117,-1],[944,92,91,119,-2],[925,93,92,121,-3],[906,94,93,122,-4],
    [888,95,93,120,-4],[871,96,93,118,-2],[853,97,92,115,1],[833,98,91,111,4],
    [806,98,90,107,6],[780,99,89,104,8],[755,100,88,99,9],[730,101,87,95,10],
    [711,104,86,93,11],[696,104,86,92,11]
   ];
   const turn=sport?[[657,105,86,93,12],[629,105,86,94,13,.94],[624,105,86,94,13,.69],
    [619,105,87,94,13,.87],[602,105,88,95,13,.79],[597,105,88,95,13,.91],[595,105,87,94,13,.63],[600,105,75,81,13,.52],[611,105,33,36,13,.33]]:
    [[680,104,86,92,11],[677,104,86,92,11,.77],[675,104,87,93,11,.95],[672,104,87,93,11,.88],
     [660,104,88,94,11,.89],[658,104,88,94,11,.96],[656,104,87,93,11,.65],[660,104,75,80,11,.51],[669,104,45,46,11,.32],[676,104,22,26,11,.24]];
   const long=[
    [677,105,84,90,12],[651,106,80,85,12],[628,107,77,82,13],[608,108,74,78,14],
    [584,109,70,74,15],[567,110,69,73,15],[552,110,68,71,15],[533,110,68,70,14],
    [511,111,68,70,10],[489,112,68,71,6],[465,112,68,72,1],[433,113,68,72,-3],
    [398,114,67,71,-6],[352,115,63,68,-6],[317,115,61,66,-5],[288,116,59,64,-4],
    [264,117,58,63,-3],[238,117,57,62,-2],[224,118,57,62,-2],[211,118,58,63,-2],
    [197,118,56,61,-1],[187,118,57,62,-1],[181,118,56,61,-1,.81],[178,118,57,62,-1,.97],
    [159,118,58,63,-1,.87],[155,118,57,62,-1,.94],[152,118,53,58,-1,.57],[157,118,42,46,-1,.52]
   ];
   const rows=upper.concat(shorts?turn:long);
   for(const side of [-1,1]){
    const prefix=side>0?'Left':'Right',hip=joint(prefix+'UpLeg'),knee=joint(prefix+'Leg');
    const skin=(x,y)=>y>994?bodySkin(y):y>660?[pel,hip,soft((978-y)/165)*soft(x/69+soft((839-y)/32))]:[hip,knee,soft((638-y)/172)];
    function panel(row,i){
     const [y,x0,rx,rz,z0,q=1]=row;
     const thigh=soft((862-y)/127)*soft((y-555)/125);
     const cx=x0-3.3*thigh,cz=z0+8*thigh;
     const a=PI*(i/16-.5),t=PI*sat((i-6)/20),s=sin(a),z=cos(a);
     const transition=soft((906-y)/129),add=plus*soft((965-y)/175)-(jersey?11:0)*soft((198-y)/21);
     const taper=soft((640-y)/240)*soft((y-140)/88);
     const knee=gauss(y-542,55);
     const w=rx+add-3.8*taper-3.1*knee,h=rz+add+2*thigh-3*taper-2.1*knee;
     const rise=1-soft((906-y)/109),inner=1-sat(min(i,32-i)/6);
     const seat=gauss(y-901,86)*max(0,-z),fold=gauss(y-819,85);
     const crease=4.2*sin(.114*y+side*.47+4*s)*fold*max(0,z);
     const press=gauss(s,.27)*(1-gauss(y-549,90))*2.5;
     const bend=sin(.112*y+3*s)*gauss(y-539,67)*2.35;
     const gather=3.6*sin(.16*y+4*s)*gauss(y-211,43);
     const lap=gauss(y-802,73)*gauss(s+.23,.38)*sin(.104*y+8*s);
     const welts=2.1*gauss(abs(z)-.19,.072)*soft((922-y)/64);
     const plies=(crease+press+bend+gather+welts+3*lap)*(tight?.52:1);
     const X=blend((cx+w)*sin(t),cx+(w+plies*.39)*s,transition);
     const Y=y-72*rise*inner*inner*(3-2*inner)+transition*(3.6*s-2*z)+bend*1.4;
     const Z=cz+blend(h*cos(t)*(1-inner),z*(h+plies),transition)-seat*5;
     const light=q*(.974-.3*gauss(y-965,26)-.127*inner-.074*soft(-s)-.11*gauss(y-868,71)*inner+plies*.012);
     return {x:X,y:Y,z:Z,c:light}
    }
    let last;
    for(let r=0;r<rows.length;r++){
     const row=rows[r],ring=Array.from({length:32},(_,i)=>{
      const {x,y,z,c}=panel(row,i);
      const strip=kind==='track'&&(i===15||i===17)||sport&&y<623&&y>598;
      return vertex(side*x,y,z,skin(x,y),c*(i===16?.89:1),strip?1:0)
     });
     if(last){
      if(row[0]>=906)bridge(last.slice(6,27),ring.slice(6,27),side,false);
      else bridge(last,ring,side)
     }
     last=ring
    }
    // Cut slash pockets and belt seams along the curved outer hip.
    const follow=(x,y,d,q,m=0,back=false)=>{
     const ax=abs(x);
     function at(r){
      let i=0,L,H;
      while(i<10){
       L=panel(rows[r],back?26-i:6+i);H=panel(rows[r],back?25-i:7+i);
       if(H.x>=ax)break;
       i++
      }
      return blend(L.z,H.z,sat((ax-L.x)/max(.1,H.x-L.x)))
     }
     let j=1;
     while(j<rows.length-2&&rows[j][0]>y)j++;
     const z=blend(at(j-1),at(j),sat((rows[j-1][0]-y)/max(.1,rows[j-1][0]-rows[j][0])));
     return vertex(x,y,z+d*(back?-1:1),skin(ax,y),q,m)
    };
    if(!jersey&&!sport){
     // Twin lockstitch and turned belt loops at the slant pocket.
     for(const d of [0,5])grid(16,3,side,(r,k)=>{
      const t=r/15,x=side*(95+68*t+d+1.3*k);
      return follow(x,964-86*t,6.8+1.1*(k%2),k===1?.92:.61,1)
     });
     if(tier){
      stud(follow,side*104,954,4.75,8);
      patch(follow,side,[[974,55,73,3],[966,53,73,8],[944,54,71,8],[934,54,71,2]],5,(j,u)=>.92-.14*abs(2*u-1)**4);
      stud(follow,side*63,943,3.8,9,metal)
     }
     if(side>0){
      const fly=[[968,16,20,2],[947,16,20,3],[926,16,20,3],[907,16,20,3],[890,14,18,3],[882,9,14,3],[877,2,8,2]];
      patch(follow,1,fly,3,(_,u)=>.94-.21*gauss(u-.34,.26))
     }
     const points=[[968,96],[946,117],[924,136],[906,149],[886,161],[873,168]];
     grid(points.length,6,side,(j,i)=>{
      const [y,x]=points[j],z=[2,4,4,3,4,2][i];
      return follow(side*(x+i*2),y,z,[.92,.98,.88,.53,.76,.96][i])
     });
     const rear=(...a)=>follow(...a,true);
     patch(rear,side,[[942,136,44,1,.78,-6],[939,136,44,4,.95,-6],[936,136,44,4,.78,-6],[930,136,44,4,.93,-6],[911,136,44,4,.96,-6],[901,136,44,4,.96,-6],[891,134,46,4,.96,-6],[881,133,48,4,.94,-5],[867,99,75,4,.89,-1],[864,91,83,2,.77]],14,(_,u)=>.98-.16*abs(2*u-1)**8);
     if(kind==='jeans'||kind==='shorts')stud(follow,side*167,883,3.7,5)
    }
   }

  }
  if(!p.length)return;
  const pos=new Float32Array(p),mesh={...A,...palette(),pos,dye34:new Uint8Array(roles),nrm:anatomy5165.normals(pos,idx),idx:new Uint16Array(idx),uv:new Float32Array(uv),jidx:new Uint8Array(ids),wts:new Float32Array(wts),map:null,area:null,g:null,motion516:null};
  cache.set(A,mesh);piece.A=mesh
 };
 return dress
})();

  async function dress(v, av, pri, signal) {
    av=plan17(av);
    await list(signal); signal?.throwIfAborted(); const my = v.run = (v.run || 0) + 1, p = plan(av); if (v.pic) BELOW.forEach(k => delete p.parts[k]); for(const [slot,k] of Object.entries(p.parts))if(/^(?:face\/|hair$|facial$)/.test(slot)&&!k.startsWith("premium/"))delete p.parts[slot];
    const need = Object.entries(p.parts);
    const get = (k, x) => { signal?.throwIfAborted(); const e = LIST[k]; return file(e.file || k + ".glb", !!e.skin, pri + x, signal); };
    const B=await anatomy5165.body(p.c);
    const load1 = async ([slot, k]) => { const s0 = slot.split("/"), page = s0[0], opt = s0[1] || page; try { return [slot, k, await get(k, CORE.test(k) ? 3 : 1)]; } catch (e) {                      // broken or missing file: once more with the nearest other one
        const bt = new RegExp("-" + p.c.body + "$"), L = (bt.test(k) ? [k.replace(bt, "")] : []).concat((AV_OPTIONS[opt] || []).map(x => page === "face" ? "face/" + opt + "-" + x[0] : page + "/" + x[0])).filter(q => q !== k && has(q)); for (const q of L) try { return [slot, q, await get(q, 1)]; } catch (z) {} return null; } };
    const core = need.filter(([s]) => CORE.test(s + "/")), rest = need.filter(([s]) => !CORE.test(s + "/")); const put = L => { signal?.throwIfAborted(); if (v.run !== my || v.dead) return false; const c = p.c; v.cfg = { c, b: BUILD[c.build] || {}, f: FACE[c.face] || FACE.oval, sex: SEX[c.body] || {}, h: .96 * c.height * ((SEX[c.body] || {}).h || 1), parts: L.filter(Boolean).map(([slot, k, A]) => { const e = Object.assign({}, LIST[k], (LIST[k].on || {})[c.body]); return { slot, k, A, e, t: tints(slot, k, e, c), shine: e.shine != null ? e.shine : k.startsWith("premium/") ? (SHINE[slot] || .3) : SHINE[slot] || 0 }; }) };
      v.cfg.own = false; v.cfg.skin = hex(c.skin); if (v.body !== B) { v.body = B; v.W = new Float32Array(B.n * 16); v.T = new Float32Array(B.T); v.R = new Float32Array(B.R); v.S = new Float32Array(B.S); v.K = new Float32Array(B.n * 3).fill(1); v.KB = new Float32Array(B.n * 3).fill(1); v.m = new Float32Array(16); } const on = v.cfg.parts;
      for(const x of on){
       const d=piers515.get(av?.wear?.[x.slot]);
       if(!d||x.slot!==d.slot)continue;
       x.A=thread515(x.A,d);x.t=[W1,W1];x.shine=x.slot==='glasses'?.44:.08;
       x.e={...x.e,twoSided:x.slot==='hat'||x.e.twoSided};x.pierId=d.id;
       if(d.id>=101&&d.id<=121){
        x.code516=d.id;x.fx516=d.id===109?2.7:d.id===105||d.id===108?1.25:.65;
        x.e={...x.e,fx516:x.fx516}
       }
      }
      for(const piece of on)lowShoe516(piece);
      style516(v,av);
      v.cfg.shortSleeve=on.some(p=>p.slot==='top'&&/^top\/(?:tee|jersey|polo|vneck)(?:-fem)?$/.test(p.k));
      v.cfg.hide = [...new Set(on.flatMap(x => x.e.hides || []))].sort(); v.cfg.cover = [...new Set(on.filter(x => !v.cfg.hide.includes(x.slot)).flatMap(x => x.e.covers || []))].sort(); v.cfg.left = c.wrist !== "right";
      fitMidriff(v,B);anatomy5165.fit(v.cfg);for(const item of v.cfg.parts){tailoring7(item,av?.cityPieces17?.[item.slot]);refitShoe18(item);if(item.A?.open18)item.e.twoSided=true}outfitSurface10(v);portrait5165(v);if(Array.isArray(av?.city17)&&av.city17.length)fit17(v.cfg,av);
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
      if(hand>=0)wristSeat659(v,x,i,hand,out)
    }
    if((x.slot==='neck'&&!x.draped10)||(x.slot==='back'&&!x.mantle10)){
     const thick=/hoodie|jacket|coat|puffer|zipup|denim/.test(v.cfg.parts.find(p=>p.slot==='top')?.k||v.cfg.c.top);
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
