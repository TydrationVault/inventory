import { BWPad } from './pad.js?v=430d7eecf9';

const storeKey = 'boardwalk.atvControls';
const actions = ['gas', 'brake', 'left', 'right', 'boost'];
const titles = {gas:'Throttle',brake:'Brake / reverse',left:'Steer left',right:'Steer right',boost:'Boost'};
const defaults = {
  keyboard:{gas:'KeyW',brake:'KeyS',left:'KeyA',right:'KeyD',boost:'ShiftLeft'},
  mouse:{gas:3,brake:4,left:-1,right:-1,boost:-1},
  pad:{gas:7,brake:6,left:-1,right:-1,boost:10}
};
const mouseNames = ['Left click','Middle click','Right click','Mouse Back','Mouse Forward'];
const keyAllowed = code => /^(?:Key[A-DF-Z]|Digit[0-9]|Numpad[0-9]|Arrow(?:Up|Down|Left|Right)|Shift(?:Left|Right)|Space|Comma|Period|Minus|Equal|Bracket(?:Left|Right))$/.test(code);
const legalIndex = (n,max) => Number.isInteger(n)&&n>=-1&&n<=max;
const reserved = n => ['menu','interact','back'].some(action => BWPad.button(action)===n);
let bindings = read();
let revision = 0;
function read() {
  const result = structuredClone(defaults);
  try {
    const saved = JSON.parse(localStorage.getItem(storeKey));
    for (const type of Object.keys(defaults)) {
      const values = actions.map(action => saved?.[type]?.[action]);
      const valid = values.every(value => type==='keyboard'?keyAllowed(value):legalIndex(value,type==='pad'?15:4));
      const assigned = values.filter(value=>value!==-1);
      if(valid&&new Set(assigned).size===assigned.length)result[type]=Object.fromEntries(actions.map((action,i)=>[action,values[i]]));
    }
  } catch {}
  return result
}
function save() {
  revision++;
  try {localStorage.setItem(storeKey,JSON.stringify(bindings))} catch {}
  window.dispatchEvent(new Event('bwinputchange'))
}
export function atvBindingsVersion() {return revision}
export function atvKey(code) {
  return Object.values(bindings.keyboard).includes(code)||
    code==='ShiftRight'&&Object.values(bindings.keyboard).includes('ShiftLeft')
}
export function atvMouse(button) {
  return button>=0&&Object.values(bindings.mouse).includes(button)
}
export function atvPad(button) {
  return button>=0&&!reserved(button)&&Object.values(bindings.pad).includes(button)
}
function buttonValue(button) {
  const value=Number.isFinite(button?.value)?button.value:Number(!!button?.pressed);
  return value<.045?0:Math.min(1,value)
}
export function readAtvInput(keys, mouse, pad, stickX, stickY, touchX, touchY) {
  const value = action => {
    const key=bindings.keyboard[action],button=bindings.pad[action];
    const keyDown=keys.has(key)||key==='ShiftLeft'&&keys.has('ShiftRight');
    const padDown=atvPad(button)?buttonValue(pad?.buttons?.[button]):0;
    return Math.max(Number(keyDown||mouse.has(bindings.mouse[action])),padDown)
  };
  const throttle=value('gas'),brake=value('brake');
  const left=value('left'),right=value('right');
  // A real brake input overrides the throttle and old stick axis.
  const gas=brake>0?-brake:throttle>0?throttle:-(touchY||stickY);
  return {steer:left||right?right-left:touchX||stickX,gas,boost:value('boost')>.15}
}
const keyName = code => code.replace(/^Key|^Digit/,'').replace('Arrow','').replace('ShiftLeft','Shift').replace('ShiftRight','Right Shift');
export function atvHint655() {
  const device=BWPad.mode(),pad=device==='pad'?BWPad.current():null;
  if(device==='touch')return 'Stick up to accelerate · Down to brake';
  const key=action=>{
    const id=bindings.pad[action];
    if(pad)return atvPad(id)?BWPad.prompt(id,pad):action==='gas'?'Stick up':'Stick down';
    return keyName(bindings.keyboard[action])
  };
  return key('gas')+' throttle · '+key('brake')+' brake'
}

export function bindAtv655(panel) {
  const root=document.createElement('section');
  root.className='vc5164 atvBinds655';
  const heading=document.createElement('h3');
  heading.textContent='ATV controls';
  const help=document.createElement('p');
  help.textContent='The left stick also steers, accelerates and brakes. These bindings only apply while driving an ATV.';
  const note=document.createElement('p');
  note.setAttribute('role','status');
  root.append(heading,help);
  const controls=[];
  function set(type,action,value){
    if(value!==-1){
      const swap=actions.find(other=>other!==action&&bindings[type][other]===value);
      if(swap)bindings[type][swap]=bindings[type][action]
    }
    bindings[type][action]=value;save();paint()
  }
  function paint(){
    const pad=BWPad.current();
    for(const {action,keyboard,mouse,gamepad} of controls){
      keyboard.textContent=keyName(bindings.keyboard[action]);
      keyboard.setAttribute('aria-pressed','false');
      mouse.value=bindings.mouse[action];
      gamepad.replaceChildren(new Option(action==='left'||action==='right'?'Left stick':'Unassigned','-1'));
      for(let i=0;i<16;i++)if(!reserved(i)||i===bindings.pad[action]){
        const option=new Option(BWPad.prompt(i,pad)+(reserved(i)?' (reserved)':''),i);
        option.disabled=reserved(i);gamepad.add(option)
      }
      gamepad.value=bindings.pad[action];
    }
  }
  for(const action of actions){
    const row=document.createElement('div');row.className='atvBindRow655';
    const name=document.createElement('strong');name.textContent=titles[action];
    const keyboard=document.createElement('button');keyboard.type='button';keyboard.className='bw-b';
    keyboard.setAttribute('aria-label',titles[action]+' keyboard');
    const mouse=document.createElement('select');mouse.className='bw-b';
    mouse.setAttribute('aria-label',titles[action]+' mouse');
    mouse.add(new Option('No mouse button','-1'));
    mouseNames.forEach((name,index)=>mouse.add(new Option(name,index)));
    const gamepad=document.createElement('select');gamepad.className='bw-b';
    gamepad.setAttribute('aria-label',titles[action]+' controller');
    row.append(name,keyboard,mouse,gamepad);root.append(row);
    controls.push({action,keyboard,mouse,gamepad});
    keyboard.onclick=()=>{
      keyboard.textContent='Press key…';
      keyboard.setAttribute('aria-pressed','true');
      note.textContent='Press a key. Escape cancels.'
    };
    keyboard.onblur=()=>{keyboard.textContent=keyName(bindings.keyboard[action]);keyboard.setAttribute('aria-pressed','false')};
    keyboard.onkeydown=e=>{
      if(keyboard.getAttribute('aria-pressed')!=='true'||e.key==='Tab')return;
      e.preventDefault();e.stopImmediatePropagation();
      if(e.key==='Escape'){keyboard.onblur();note.textContent='';return}
      if(e.repeat||e.isComposing)return;
      const code=e.code==='ShiftRight'?'ShiftLeft':e.code;
      if(e.metaKey||e.altKey||e.ctrlKey||!keyAllowed(code)){note.textContent='Choose a letter other than E, a number, an arrow, Shift or Space.';return}
      set('keyboard',action,code);note.textContent='ATV keyboard binding saved.'
    };
    mouse.onchange=()=>{set('mouse',action,Number(mouse.value));note.textContent='ATV mouse binding saved.'};
    gamepad.onchange=()=>{const value=Number(gamepad.value);if(!reserved(value))set('pad',action,value);note.textContent='ATV controller binding saved.'}
  }
  const reset=document.createElement('button');reset.type='button';reset.className='bw-b';reset.textContent='Reset ATV bindings';
  const restore=()=>{bindings=structuredClone(defaults);save();paint();note.textContent='ATV bindings reset.'};
  reset.onclick=restore;root.append(note,reset);panel.prepend(root);paint();
  return restore
}
