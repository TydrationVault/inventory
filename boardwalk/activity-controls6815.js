// The registry also generates the server allowlist. Only closed overrides are stored.
(() => {
 'use strict';
 const groups={"Beach & ocean":[["tidal","TYDAL RUSH","Paid runs can finish."],["parasail","Parasailing"],["tube","InnerTube"],["surfboard","Surfboards"],["kayak","Kayak rentals"],["ski","Jet ski rentals"],["boat","Boat rentals"],["atv","ATV rentals"],["atvrace","ATV races","Separate from rentals."],["bike","E-Bike rentals"],["detect","Metal detecting","Players can still claim and sell finds."],["sand","Sand Sculptures","Pausing freezes the contest clock."],["coconut64","Coconut palms"],["volley","Beach volleyball","Beachside exhibition games."]],"Pier attractions":[["vaultlive","The Vault","Public and private pulls at the pier."],["itemwheel517","Prize Wheel"],["wheel516","Ticket Wheel"],["launch","Catapult"],["cannon","Water cannons"],["scope","Binoculars"],["tour","Boardwalk tour"],["welcome","Welcome sign"]],"Carnival":[["games","All carnival games","Master control for the four booths below."],["cans","Can Knockdown","","games"],["hoops","Hoop Shot","","games"],["rings","Ring Toss","","games"],["laser","Laser Challenger","","games"]],"Shops & food":[["paws","Salty Paws","Store checkout. Training has its own switch.","pets"],["city","City N Surf","Clothing and backpack checkout."],["shop","Boardwalk Shop","New checkout sessions."],["prizes","Prize Shop"],["market","Pier Supply"],["souvenirs","Souvenirs"],["snacks","Tide & Sundae"],["tiki","Tiki Bar"],["afterglow","Afterglow fruit bar"]],"Fishing & missions":[["fishing","Fishing","Casting, selling, gear and fishing quests."],["bait","Bait & Tackle","Fishing supplies and counter service.","fishing"],["stories","Harbor Book","New quests. Existing rewards stay available."],["kai","Kai’s missions","Control all three missions."],["accept","Kai’s compass","","kai"],["accept_sail","Patch the Sail","","kai"],["accept_voyage","Beacon Run","","kai"],["mack","Mack’s missions","Control all four rescues."],["accept_lights","Light the Way","","mack"],["accept_atv","The Missing Kit","","mack"],["accept_ski","Rescue Run","","mack"],["accept_dive","Deep Recovery","","mack"]],"Arena":[["arena","Arena","Entrance and all new fights."],["training","Training","","arena"],["practice","Practice","","arena"],["duel","Player duels","","arena"],["ringside","Ringside seating","Spectator seats and the upper deck.","arena"],["punch","Super Punch"]],"Boardwalk life":[["homes","Homes","Closing sends visitors back to the pier."],["pets","Pets","Dogs stay home while closed."],["trainer","Pet Trainer","Lessons and adoptions.","pets"],["tricks","Dog training","New training sessions.","pets"],["drops","Item drops & gifts","New trades. Pickups and returns stay available."],["bench","Bench seating"],["rack","Bike racks"],["chat","Text chat"],["voice","Voice chat"]]};
 const catalog=new Map(Object.values(groups).flat().map(row=>[row[0],row]));
 const panels=new WeakMap(),pending=new Set();
 let revision=-1,state=Object.create(null);
 function open(id){
   const parent=catalog.get(id)?.[3];
   return state[id]!==false&&(!parent||state[parent]!==false);
 }
 function deny(id,notice){
   if(open(id))return false;
   if(typeof notice==='function')notice((catalog.get(id)?.[1]||'This activity')+' is closed right now.');
   return true;
 }
 function paint(){
   for(const node of document.querySelectorAll('[data-activity-panel]'))panels.get(node)?.();
 }
 function apply(snapshot){
   if(!snapshot||!Number.isSafeInteger(snapshot.rev)||snapshot.rev<=revision||!snapshot.activities)return;
   const voice=open('voice');
   revision=snapshot.rev;
   state=Object.assign(Object.create(null),snapshot.activities);
   for(const key of ['games','fishing','homes','pets','chat'])state[key]=snapshot[key]!==false;
   paint();
   if(voice!==open('voice'))window.dispatchEvent(new CustomEvent('bw-voice-change',{detail:open('voice')}));
 }
 function mount(host,snapshot,save,feedback){
   apply(snapshot);
   if(panels.has(host)&&host.querySelector('[data-s]'))return;
   host.replaceChildren();
   host.dataset.activityPanel='';
   const add=(parent,tag,cls,label)=>{
     const el=document.createElement(tag);el.className=cls;
     if(label)el.textContent=label;
     parent.append(el);return el;
   };
   const summary=add(host,'div','ob-count');
   summary.setAttribute('aria-live','polite');
   const search=add(host,'input','ob-find');
   search.type='search';search.placeholder='Find an activity';search.setAttribute('aria-label',search.placeholder);
   const empty=add(host,'p','ob-note','No activities match your search.');
   const list=[];
   for(const [title,entries] of Object.entries(groups)){
     const group=add(host,'section','ob-category');
     add(group,'h3','',title);
     const items=[];
     for(const [id,label,note,parent] of entries){
       const row=add(group,'div','ob-row');
       const info=add(row,'div','');add(info,'b','',label);
       const description=add(info,'small','',note);
       const sw=add(row,'button','ob-sw');
       sw.type='button';sw.setAttribute('role','switch');sw.setAttribute('aria-label',label);
       sw.dataset.s=id;add(sw,'i','');const value=add(sw,'span','');
       items.push({id,row,note,parent,description,sw,value,tags:[title,label,id].map(t=>t.toLowerCase().replace(/[^a-z0-9]/g,'')).join(' ')});
     }
     list.push({group,items});
   }
   function render(){
     let count=0,closed=0;
     const query=search.value.toLowerCase().replace(/[^a-z0-9]/g,'');
     for(const {group,items} of list){
       let found=0;
       for(const {id,row,note,parent,description,sw,value,tags} of items){
         const on=open(id),locked=parent&&!open(parent);
         if(!on)closed++;
         row.hidden=!tags.includes(query);
         if(!row.hidden)found++;
         sw.setAttribute('aria-checked',String(on));
         sw.disabled=!!locked||pending.has(id)||revision<0;
         value.textContent=pending.has(id)?'Saving…':on?'Open':'Closed';
         description.textContent=locked?'Paused by '+catalog.get(parent)[1]:note||'';
         description.hidden=!description.textContent;
       }
       group.hidden=!found;count+=found;
     }
     empty.hidden=!!count;
     summary.textContent=(catalog.size-closed)+' open · '+closed+' closed';
   }
   search.oninput=render;
   host.onclick=async event=>{
     const sw=event.target.closest('button[data-s]');
     if(!sw||sw.disabled||!host.contains(sw))return;
     const id=sw.dataset.s;
     if(!catalog.has(id)||pending.has(id))return;
     const on=!open(id);
     pending.add(id);paint();
     try{
       const response=await save(id,on);
       if(!response?.ok||!Number.isSafeInteger(response.rev))throw Error(response?.bad||'Change could not be confirmed. Try again.');
       apply(response);
       feedback(catalog.get(id)[1]+(open(id)?' opened':' closed'));
     }catch(error){feedback(error.message,true)}
     finally{pending.delete(id);paint()}
   };
   panels.set(host,render);render();
 }
 window.BWActivities=Object.freeze({open,deny,apply,mount});
})();
