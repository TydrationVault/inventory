// Pure matching for the authenticated account's avatar column only.
// Keeps ownership, equipped rows, account IDs and server writes outside the editor.
const cap=14;
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const optionalZeros=new Set(['build','muscle','height','shoulders','chest','arms','waist','hips','legs','faceShape','jaw','cheeks','nose','eyes','eyebrows','lips','ears']);
const round=n=>Math.max(-100,Math.min(100,Math.round(n)));
const value=(m,k)=>Object.hasOwn(m,k)?m[k]:undefined;
const hairIDs={
 male:{none:10,buzz:10,buzzline:10,short:3,crop:5,fade:3,sidepart:6,swoop:9,quiff:7,spiky:7,emo:5,curly:4,curlyfade:4,afro:14,twists:12,locs:13,cornrows:11,mohawk:7,mullet:2,manbun:8,topknot:8,pixie:5,bob:6,long:1,wavy:1,ponytail:8,pigtails:1,bun:8,spacebuns:1,braids:11},
 female:{none:14,buzz:14,buzzline:14,short:14,crop:14,fade:14,sidepart:10,swoop:10,quiff:14,spiky:14,emo:7,curly:0,curlyfade:13,afro:13,twists:11,locs:12,cornrows:11,mohawk:14,mullet:7,manbun:9,topknot:9,pixie:14,bob:6,long:1,wavy:0,ponytail:2,pigtails:3,bun:9,spacebuns:3,braids:11}
};
const faces={oval:{},round:{faceShape:-50,cheeks:44},square:{faceShape:-20,jaw:72,jawAngle:54},heart:{faceShape:-25,cheekbones:35,jaw:-52},long:{faceShape:52,cheeks:-12}};
const noses={normal:{},button:{noseLength:-42,noseTip:29},straight:{noseBridge:28,noseTip:-7},broad:{noseWidth:58},upturned:{noseTip:42,noseLength:-12}};
const eyes={normal:{},almond:{eyeShape:-45},round:{eyeShape:43},lashes:{eyeSize:12,eyeAngle:20},happy:{eyelids:-25,eyeAngle:20},wink:{},sleepy:{eyelids:-55},cool:{eyelids:-20},wide:{eyeSize:45,eyeShape:30},angry:{eyeAngle:37},sparkle:{eyeSize:28},hooded:{eyelids:-48}};
const brows={normal:{},thick:{},thin:{},arched:{browShape:45},angry:{browShape:32,eyebrows:-25},raised:{eyebrows:45},straight:{browShape:-42}};
const mouths={smile:{},grin:{lips:24},teeth:{lips:38},laugh:{lips:32},neutral:{lipShape:-10},smirk:{lipShape:17},frown:{lipShape:-46},open:{lipSize:18},tongue:{},pout:{lipSize:27,lips:-16},whistle:{lips:-31},braces:{},fangs:{},bite:{}};
const facial={handlebar:'mustache',longbeard:'beard',viking:'beard'};
// Approximate the Classic proportions as adjustments to a named preset.
// Stature uses the measured Classic body multiplier, in whole inches.
function physical(c,body,env,diagnostics){
 const preset=value(env.presets,c.build);
 if(!preset)throw new TypeError('Missing body preset');
 const mass=(c.weight-50)/50,tone=(c.muscle-50)/50,detail=(c.complexity-50)/50;
 const o={...preset,body};
 const shift=(k,n)=>{o[k]=round(preset[k]+n)};
 shift('build',32*mass);shift('muscle',67*tone);
 shift('waist',27*mass-13.5*detail);shift('hips',16*mass+5*tone);
 shift('chest',10*mass+19*detail+25*tone);shift('arms',4*mass+26*detail+31*tone);
 shift('legs',1.5*mass+7*detail);shift('shoulders',4*mass+12*tone);
 const metres=1.83*.96*c.height*(c.body==='fem'?.95:c.body==='neutral'?.975:1);
 o.stature=Math.max(48,Math.min(77,Math.round(metres/.0254)));
 if(Math.abs(o.stature-metres/.0254)>.501)diagnostics.push('height-limit');
 delete o.height;
 return o
}
function convert(c,body,env,diagnostics){
 const hair=value(hairIDs[body],c.hair);
 const look={...physical(c,body,env,diagnostics),...value(faces,c.face),...value(eyes,c.eyes),
   ...value(noses,c.nose),...value(brows,c.brows),...value(mouths,c.mouth),
   skinColor:c.skin,hairColor:c.hairColor,browColor:c.hairColor,eyeColor:c.eyeColor};
 if(!Number.isInteger(hair)||hair<0||hair>cap)throw new TypeError('Unsupported Classic style');
 look.hair=hair;
 if(c.hair==='none')diagnostics.push('no-bald-cut');
 const browScale=c.brows==='thick'?1.37:c.brows==='thin'?.58:1;
 look.browThickness=round((browScale*(.44+1.12*c.browThickness/100)-1)*100/.56);
 if(body==='male'){
  look.facial=value(facial,c.facial)??c.facial;
  look.beardColor=c.hairColor;
  if(look.facial!==c.facial)diagnostics.push('facial-style:'+c.facial)
 }else if(c.facial!=='none')diagnostics.push('no-female-facial-hair');
 if(c.lips!=='natural')diagnostics.push('no-lip-tint');
 if(!['smile','neutral'].includes(c.mouth))diagnostics.push('mouth-expression:'+c.mouth);
 if(['wink','sparkle','lashes'].includes(c.eyes))diagnostics.push('eye-detail:'+c.eyes);
 return env.normalize(look)
}
// Indexed by SOURCE style. The number in each array is the closest
// available style on the other body. This never touches the selected style.
// Keep texture families (braids, twists, locs, coils) together.
const otherHair={
 male:  [0,1,7,14,0,14,6,14,9,10,14,11,11,12,13],
 female:[0,1,8,1,11,1,6,2,1,8,9,11,13,14,5]
};
function alternate(spec,env,notes){
 const body=spec.body==='male'?'female':'male';
 const out={...spec,body,hair:otherHair[spec.body][spec.hair]};
 if(spec.hair>1)notes.push('alternate-hair-match');
 if(body==='female'){delete out.facial;delete out.beardColor}
 else out.facial='none';
 if(!out.stature){
  const metres=(spec.body==='male'?1.80:1.70)*(1+(spec.height||0)*.0015);
  out.stature=Math.max(48,Math.min(77,Math.round(metres/.0254)));delete out.height
 }
 return env.normalize(out)
}
// Callers must hold the flow for any invalid entries, even when a
// provisional preview is present. Diagnostic strings contain no account data.
export function preview(raw,env){
 if(!record(raw))return {avatar:null,matched:null,other:null,issues:[],alternateNotes:[],invalid:['missing-avatar']};
 const {keys,presets}=env;
 if(!keys||typeof keys[Symbol.iterator]!=='function'||!record(presets)&&!Array.isArray(presets))
  throw new TypeError('Missing matching configuration');
 if(Array.isArray(presets)){
  const table=Object.fromEntries(presets.map(({name,...p})=>[name.toLowerCase(),p]));
  env={...env,presets:table}
 }
 const c=env.preview(structuredClone(raw)),issues=[],alternateNotes=[],invalid=[];
 for(const k of keys){
  if(raw[k]!==undefined&&raw[k]!==null&&raw[k]!==''&&raw[k]!==c[k]){
   if(k==='height'&&Number(raw[k])===c[k])continue;
   invalid.push('unsupported:'+k)
  }
 }
 if(raw.vaultDyes21!=null){
  if(!record(raw.vaultDyes21)||Object.entries(raw.vaultDyes21).some(([k,v])=>
   typeof v!=='string'||v.toLowerCase()!==c.vaultDyes21?.[k]))invalid.push('invalid-dyes')
 }
 if(raw.island70!=null&&(!record(raw.island70)||!c.island70))invalid.push('invalid-new-look');
 if(c.island70){
  const chosen=c.island70;
  const hair=raw.island70.hair;
  if(hair!==undefined&&(!Number.isInteger(hair)||hair<0||hair>cap||hair!==chosen.hair))
    invalid.push('unsupported-new-cut');
  for(const [k,v] of Object.entries(raw.island70)){
   if(k==='hair')continue;
   if(v===0&&optionalZeros.has(k)&&(chosen[k]??0)===0)continue;
   if(typeof v==='string'&&v.toLowerCase()===chosen[k])continue;
   if(v!==chosen[k])invalid.push('unsupported-new-setting:'+k)
  }
  return {avatar:c,matched:chosen,other:alternate(chosen,env,alternateNotes),issues,alternateNotes,invalid}
 }
 if(c.body==='neutral')issues.push('no-neutral-body');
 const body=c.body==='fem'?'female':'male';
 const matched=convert(c,body,env,issues);
 const other=convert(c,body==='female'?'male':'female',env,alternateNotes);
 return {avatar:c,matched,other,issues,alternateNotes,invalid}
}
