import {pierY} from './promenade-layout.js';
// Four timber kiosks around the outside of the pier. The open middle belongs to players.
import * as T from './three.js?v=18a1fb25';
import {kiosks,laserStand,dunkStand} from './layout.js?v=0728212e06';
import {laserStand517} from './laser517.js?v=laser517';
import {batch,signInk} from './tackle.js?v=2612271115';
import {dunkTank} from './dunk.js';
import {carnivalStand} from './coast-fair.js';
import {bulbs,dressCounter} from './fair-stage.js?v=0728212e06';
import {popStand} from './layout.js';
import {balloonStand} from './pop-stand.js';
export const loadGame=()=>import('./games.js?v=c4d75a3f08');

function build(scene,k){
 const group=new T.Group(),display=new T.Group();
 group.name=k.name;group.position.set(k.x,pierY,k.z);group.rotation.y=k.yaw;
 display.name='Display';group.userData.display=display;group.add(display);scene.add(group);
 if(k.id!=='prizes')dressCounter(display,k.id);
 // Live play reuses this group. The targets use exactly the same transform
 // as the idle display and Ring Toss moves its painted plate separately.
 carnivalStand(scene,k,group,bulbs);
 return group
}
export function fairground(scene,prefs={}){
 const stands=new Map();
 for(const k of kiosks)stands.set(k.id,build(scene,k));
 const laser=laserStand517(scene,laserStand,batch,signInk);stands.set('laser',laser);
 const dunk=dunkTank(scene,dunkStand,prefs);stands.set('dunk',dunk.group);
 const pop=balloonStand(scene,popStand,bulbs);stands.set('balloons',pop);
 // The welcome tour can be at the games while the player is still at spawn.
 // Let the camera frustum determine visibility.
 return {stand:id=>stands.get(id),update(dt,t,m,cam,root,w,h,labels,audio,hidden){dunk.update(dt,t,m,cam,root,w,h,labels,audio,hidden);laser.userData.laser.idle(t);pop.userData.pop.idle(dt,t,m);for(const g of stands.values())g.userData.updateLamps?.(t,prefs.light)},dispose(){dunk.dispose()/* The rest is released by the scene. */}}
}
