import {shapeHair,hairChoices} from './hair.js?v=48cf753a';
import {refineFace} from './face.js?v=48cf753a';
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
  // Shape comes from the torso and joint spacing. Outerwear has its own ease
  // in the mesh, so keep its sleeve radius independent of shoulder width.
  const BUILD = {
    slim: { Hips:[.87,.88], Spine:[.84,.83], Spine1:[.85,.86], Spine2:[.88,.88], Neck:[.91,.91], Shoulder:[.90,.90], Arm:[.83,.85], ForeArm:[.88,.88], Hand:[.94,.94], UpLeg:[.83,.85], Leg:[.85,.86], sh:.91, hp:.93 },
    average: {},
    athletic: { Hips:[.94,.96], Spine:[.86,.91], Spine1:[.96,.98], Spine2:[1.12,1.06], Neck:[1.06,1.05], Shoulder:[1.07,1.05], Arm:[1.09,1.07], ForeArm:[1.04,1.03], UpLeg:[1.06,1.07], Leg:[1.05,1.06], sh:1.15, hp:.98 },
    broad: { Hips:[1.18,1.19], Spine:[1.20,1.24], Spine1:[1.22,1.23], Spine2:[1.18,1.18], Neck:[1.13,1.12], Shoulder:[1.12,1.11], Arm:[1.15,1.14], ForeArm:[1.10,1.10], Hand:[1.04,1.04], UpLeg:[1.17,1.20], Leg:[1.13,1.14], sh:1.19, hp:1.11 },
    curvy: { Hips:[1.21,1.21], Spine:[.95,1], Spine1:[1,1.04], Spine2:[1.07,1.10], Neck:[1,1], Shoulder:[1.02,1.03], Arm:[1.04,1.05], ForeArm:[1.01,1.01], UpLeg:[1.23,1.20], Leg:[1.12,1.12], sh:1.04, hp:1.13 }
  };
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
    const b = C.b, gap = [(C.own ? 1 : b.sh || 1) * (C.sex.sh || 1), (C.own ? 1 : b.hp || 1) * (C.sex.hp || 1)], wide = (n, k) => { const i = r.i[n]; if (i >= 0 && k && k !== 1) { T[i * 3] *= k; } }; wide("LeftShoulder", gap[0]); wide("RightShoulder", gap[0]); wide("LeftUpLeg", gap[1]); wide("RightUpLeg", gap[1]); if (gap[0]) for (const n of ["LeftArm", "RightArm"]) { const i = r.i[n]; if (i >= 0) T[i * 3 + 1] *= gap[0]; }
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
        const scale=name.includes("ForeArm")?sleeve-.08:sleeve;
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
  function plan(av) {
    const c = avFix(av || AV_DEFAULT), out = {}, wear = (av && av.wear) || {}; const shape = "body/" + c.body + "-" + c.build, L = Object.keys(LIST).filter(k => k.startsWith("body/")), bodies = [...new Set([shape, "body/" + c.body, ...AV_OPTIONS.body.map(x => "body/" + x[0]), ...L])].filter(has), body = bodies[0];    // a body made for this shape (body/fem-curvy) comes first; without one the usual body is shaped by its bones
    for (const [page, opt] of PAGES) { const id = c[opt]; if (!id || EMPTY[id]) continue; const k = near(page, opt, id); if (k) out[page === "face" ? "face/" + opt : page] = k; }
    if(hairChoices.some(([id])=>id===c.hair))delete out.hair;
    if(['smile','neutral','grin','laugh','teeth','smirk','frown','open','pout'].includes(c.mouth)&&has('face/mouth-smile'))out['face/mouth']='face/mouth-smile';
    for (const slot in wear) { if (!wear[slot]) continue; const k = "premium/" + slug(wear[slot]), e = has(k); if (e) out[e.slot || slot] = k; else if (!out[slot] && AV_OPTIONS[slot]) { const n = near(slot, slot, (AV_OPTIONS[slot][1] || [])[0]); if (n) out[slot] = n; } }    // an accessory without a file yet: the nearest free one of that place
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
      v.cfg.eb = LIST[p.body]; v.cfg.own = p.body === p.shape && !!LIST[p.body].shaped; v.cfg.skin = hex(c.skin); if (v.body !== B) { v.body = B; v.W = new Float32Array(B.n * 16); v.T = new Float32Array(B.T); v.R = new Float32Array(B.R); v.S = new Float32Array(B.S); v.K = new Float32Array(B.n * 3).fill(1); v.KB = new Float32Array(B.n * 3).fill(1); v.m = new Float32Array(16); } const on = v.cfg.parts; v.cfg.hide = [...new Set(on.flatMap(x => x.e.hides || []))].sort(); v.cfg.cover = [...new Set(on.filter(x => !v.cfg.hide.includes(x.slot)).flatMap(x => x.e.covers || []))].sort(); v.cfg.left = c.wrist !== "right";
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
    const M = new Float32Array(16), W = v.W, K = v.K; for (let c = 0; c < 4; c++) for (let q = 0; q < 4; q++) M[c * 4 + q] = W[i * 16 + c * 4 + q] * (c < 3 ? K[i * 3 + c] : 1); return mm(M, L);
  }
function visibleIndices(A,e,hide){
 if(!hide.length) return A.idx
 const a = areaOf(A, e), H = new Set(hide), out = [], keep = A.skin && e.areas ? margin(A, a, H) : null; const top = H.has("hair-top") && !(e.areaRanges && e.areaRanges["hair-top"]) && A.skin ? hatLine(A) : null;    for (let i = 0; i < a.length; i++) { if (H.has(a[i]) && !(keep && keep[i])) continue; const x = A.idx[i * 3], y = A.idx[i * 3 + 1], z = A.idx[i * 3 + 2]; if (top != null && (A.pos[x * 3 + 1] + A.pos[y * 3 + 1] + A.pos[z * 3 + 1]) / 3 > top) continue; out.push(x, y, z); }
 return new Uint16Array(out)
}
export {aim,dress, joints, pose, rig, turn, seat, at, visibleIndices, LAYER}

export {parse as parseSkinGLB,mul,trs,sample};
