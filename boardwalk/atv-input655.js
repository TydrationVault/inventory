import { BWPad } from './pad.js?v=430d7eecf9';

const storeKey = 'boardwalk.atvControls';
const drive = ['gas','brake','left','right'];
const commands = ['interact','menu','dismount','extend','rearSeat'];
const actions = [...drive,...commands];
const titles = {gas:'Throttle',brake:'Brake / reverse',left:'Steer left',right:'Steer right',
  interact:'Interact / race',menu:'Settings',dismount:'End ride',extend:'Extend rental',rearSeat:'Rear seat'};
const defaults = {
  keyboard:{gas:'KeyW',brake:'KeyS',left:'KeyA',right:'KeyD',interact:'KeyE',menu:'Escape',dismount:'KeyX',extend:'KeyR',rearSeat:'KeyP'},
  mouse:{gas:3,brake:4,left:-1,right:-1,interact:-1,menu:-1,dismount:-1,extend:-1,rearSeat:-1},
  pad:{gas:7,brake:6,left:-1,right:-1,interact:2,menu:9,dismount:1,extend:3,rearSeat:13}
};
const mouseNames = ['Left click','Middle click','Right click','Mouse Back','Mouse Forward'];
const keyAllowed = code => /^(?:Key[A-Z]|Digit\d|Numpad(?:\d|Enter|Add|Subtract|Decimal|Multiply|Divide|Equal)|Arrow(?:Up|Down|Left|Right)|(?:Shift|Control|Alt)(?:Left|Right)|Space|Enter|Escape|Tab|Backspace|Delete|Insert|Home|End|Page(?:Up|Down)|CapsLock|Backquote|Backslash|IntlBackslash|Comma|Period|Minus|Equal|Bracket(?:Left|Right)|Semicolon|Quote|Slash)$/.test(code);
const legalIndex = (n,max) => Number.isInteger(n)&&n>=-1&&n<=max;
const optional = (type, action) => type==='mouse'||type==='pad'&&(action==='left'||action==='right');
let bindings = read();
let revision = 0;
function read() {
  const result = structuredClone(defaults);
  try {
    const saved = JSON.parse(localStorage.getItem(storeKey));
    for (const type of Object.keys(defaults)) {
      const values = actions.map(action => saved?.[type]?.[action]??defaults[type][action]);
      const seen = new Set();
      actions.forEach((action,i)=>{
        const value=values[i];
        const valid=type==='keyboard'?keyAllowed(value):legalIndex(value,type==='pad'?15:4);
        if(!valid||value===-1&&!optional(type,action)||value!==-1&&seen.has(value))return;
        result[type][action]=value;
        if(value!==-1)seen.add(value)
      });
      for(const action of actions){
        const assigned=result[type][action];
        if(assigned===-1||actions.indexOf(action)===actions.findIndex(other=>result[type][other]===assigned))continue;
        if(optional(type,action)){result[type][action]=-1;continue}
        const candidates=type==='keyboard'?Object.values(defaults.keyboard):Array.from({length:16},(_,i)=>i);
        result[type][action]=candidates.find(value=>!Object.values(result[type]).includes(value))??defaults[type][action]
      }
    }
  } catch {}
  return result
}
function save() {
  revision++;
  try {localStorage.setItem(storeKey,JSON.stringify(bindings))} catch {}
  window.dispatchEvent(new Event('bwinputchange'))
}
export function atvBindingsVersion(){return revision}
export function atvAction(type,value){
  if(value===-1)return null;
  const k=actions.find(action=>bindings[type][action]===value);
  return k??(type==='keyboard'&&value==='ShiftRight'?actions.find(action=>bindings.keyboard[action]==='ShiftLeft'):null)
}
export function atvCommand(type,value){
  const action=atvAction(type,value);
  return commands.includes(action)?action:null
}
export const atvKey=code=>!!atvAction('keyboard',code);
export const atvMouse=button=>!!atvAction('mouse',button);
export const atvPad=button=>!!atvAction('pad',button);
export function buttonValue(button) {
  const value=Number.isFinite(button?.value)?button.value:Number(!!button?.pressed);
  return value<.045?0:Math.min(1,value)
}
export function readAtvInput(keys, mouse, pad, stickX, touchX, touchY) {
  const value = action => {
    const key=bindings.keyboard[action],button=bindings.pad[action];
    const keyDown=keys.has(key)||key==='ShiftLeft'&&atvKey('ShiftRight')&&atvAction('keyboard','ShiftRight')===action&&keys.has('ShiftRight');
    return Math.max(Number(keyDown||mouse.has(bindings.mouse[action])),buttonValue(pad?.buttons?.[button]))
  };
  const throttle=value('gas'),brake=value('brake');
  const left=value('left'),right=value('right');
  const gas=brake>0?-brake:throttle>0?throttle:-touchY;
  return {steer:left||right?right-left:touchX||stickX,gas}
}
const keyName=code=>code.replace(/^(?:Key|Digit)/,'').replace('Arrow','').replace(/(Left|Right)$/, (side,offset)=>offset>0?' '+side:side);
export function atvPrompt(action){
  const mode=BWPad.mode();
  if(mode==='touch')return '';
  if(mode==='pad'){
    const button=bindings.pad[action];
    return button>=0?BWPad.prompt(button,BWPad.current()):'';
  }
  return keyName(bindings.keyboard[action])
}
export function atvHint655(){
  if(BWPad.mode()==='touch')return 'Stick up to accelerate · Down to brake';
  return (atvPrompt('gas')||'Unbound')+' throttle · '+(atvPrompt('brake')||'Unbound')+' brake'
}

export function bindAtv655(panel) {
  const root=document.createElement('section');
  root.className='vc5164 atvBinds655';
  const heading=document.createElement('h3');
  heading.textContent='ATV controls';
  const help=document.createElement('p');
  help.textContent='The controller stick steers left and right. By default, pull RT to accelerate and LT to brake or reverse. Used inputs swap within the ATV. Highlight a controller binding and press left or right to change it.';
  const note=document.createElement('p');
  note.setAttribute('role','status');
  root.append(heading,help);
  const controls=[];
  function set(type,action,value){
    if(value!==-1){
      const swap=actions.find(other=>other!==action&&bindings[type][other]===value);
      if(swap){
        const previous=bindings[type][action];
        if(previous===-1&&!optional(type,swap)){
          bindings[type][swap]=Array.from({length:16},(_,i)=>i).find(i=>!Object.values(bindings[type]).includes(i))
        }else bindings[type][swap]=previous
      }
    }
    bindings[type][action]=value;save();paint()
  }
  let listening=null;
  function stopCapture(){listening=null;paint()}
  function paint(){
    const pad=BWPad.current();
    for(const {action,keyboard,mouse,gamepad} of controls){
      keyboard.textContent=keyName(bindings.keyboard[action]);
      keyboard.setAttribute('aria-pressed','false');
      mouse.value=bindings.mouse[action];
      gamepad.replaceChildren();
      if(optional('pad',action))gamepad.add(new Option('Stick only','-1'));
      for(let i=0;i<16;i++)gamepad.add(new Option(BWPad.prompt(i,pad),i));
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
      if(listening===keyboard){stopCapture();note.textContent='';return}
      listening=keyboard;
      keyboard.textContent='Press key…';
      keyboard.setAttribute('aria-pressed','true');
      note.textContent='Press a keyboard key or click again to cancel.'
    };
    keyboard.onblur=()=>{if(listening===keyboard){stopCapture();note.textContent=''}};
    keyboard.onkeydown=e=>{
      if(listening!==keyboard)return;
      if(e.repeat||e.isComposing)return;
      const ownModifier=/^(Control|Alt)/.test(e.code);
      if(e.metaKey||!ownModifier&&(e.altKey||e.ctrlKey)||!keyAllowed(e.code)){
        note.textContent='Choose a key that the browser makes available to the game.';return
      }
      e.preventDefault();e.stopImmediatePropagation();listening=null;
      set('keyboard',action,e.code);note.textContent='ATV keyboard binding saved.'
    };
    mouse.onchange=()=>{set('mouse',action,Number(mouse.value));note.textContent='ATV mouse binding saved.'};
    gamepad.onchange=()=>{set('pad',action,Number(gamepad.value));note.textContent='ATV controller binding saved.'}
  }
  root.append(note);panel.prepend(root);paint();
  return ()=>{listening=null;bindings=structuredClone(defaults);save();paint();note.textContent=''}
}
