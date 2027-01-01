// Keep touch controls in screen coordinates. Nothing here scales a canvas.
export function phoneHud134(root,signal){
 if(!root)return;
 const style=document.createElement('style');
 style.textContent=`
 @media (pointer:coarse) and (orientation:portrait),(max-width:600px) and (pointer:coarse),(max-width:600px) and (orientation:portrait){
 #bw.tidy18{
  --walletY691:var(--base691);
  --talkFoot134:var(--footY65,calc(9px + env(safe-area-inset-bottom)));
  --talkH134:max(44px,calc(46px * var(--ui63,1)));
  --clear691:calc(var(--base691) + max(var(--railsH691,0px),var(--walletH691,0px) + var(--questH691,0px)))
 }
 html body #bw.tidy18 .funds43{
  left:50%!important;right:auto!important;top:calc(var(--walletY691) / var(--ui63))!important;transform:translateX(-50%)!important;
  padding:4px 12px!important;gap:0!important;border-radius:30px!important
 }
 html body #bw.tidy18 .funds43 span:first-child{display:grid!important;grid-template-columns:24px auto;column-gap:6px;text-align:left}
 html body #bw.tidy18 .funds43 span+span{display:none!important}
 html body #bw.tidy18 .funds43 span:first-child svg{display:block!important;width:24px!important;height:24px!important}
 html body #bw.tidy18 .funds43 span:first-child b{font-size:15px}
 html body #bw.tidy18 .funds43 span:first-child small{display:block!important;font-size:11px}
 html body #bw.tidy18:has(.shell18) button.bw-b.chat515,
 html body #bw.tidy18:has(.shell18) button.mic5164{
  top:auto!important;right:auto!important;bottom:var(--talkFoot134)!important;
  height:var(--talkH134)!important;min-height:44px!important;box-sizing:border-box;zoom:1!important;
  transform:none!important;translate:none!important
 }
 html body #bw.tidy18:has(.shell18) button.bw-b.chat515{
  left:var(--left65,8px)!important;width:var(--talkH134)!important;min-width:44px!important;
  padding:1px!important;font-size:calc(12px * var(--ui63))
 }
 html body #bw.tidy18:has(.shell18) button.mic5164{
  left:calc(var(--left65,8px) + var(--talkH134) + 6px)!important;
  font-size:calc(12px * var(--ui63));line-height:1.05;padding:3px 9px;gap:4px;
  max-width:min(35vw,calc(121px * var(--ui63)));white-space:normal
 }
 html body #bw.tidy18:has(.shell18) button.mic5164::before{height:1.22em;width:1.22em}
 @media (max-width:425px){
  html body #bw.tidy18:has(.crew20 .owner20:not([hidden])) .shell18 button[data-feature=menu]{
   width:max(44px,calc(52px / var(--ui63)))!important;min-width:calc(44px / var(--ui63))!important;max-width:calc(55px / var(--ui63))!important;padding-inline:1px!important
  }
  html body #bw.tidy18:has(.crew20 .owner20:not([hidden])) .funds43{padding-inline:6px!important}
  html body #bw.tidy18:has(.crew20 .owner20:not([hidden])) .funds43 span:first-child{grid-template-columns:21px auto;column-gap:3px}
  html body #bw.tidy18:has(.crew20 .owner20:not([hidden])) .funds43 span:first-child b{font-size:13px}
 }
 @media (max-width:359px){
  html body #bw.tidy18:has(.crew20 .owner20:not([hidden])) :is(.crew20 button.owner20,.shell18 button[data-feature=menu]){
   width:calc(44px / var(--ui63))!important;min-width:calc(44px / var(--ui63))!important;max-width:calc(44px / var(--ui63))!important
  }
  html body #bw.tidy18:has(.crew20 .owner20:not([hidden])) .funds43{
   zoom:min(1.08,var(--ui63));top:calc(var(--walletY691) / min(1.08,var(--ui63)))!important
  }
 }
 #bw.tidy18:has(.hand42:not([hidden])){
  --floor691:calc(var(--talkFoot134) + var(--talkH134) + max(var(--gearH691,0px),calc(2 * var(--talkH134) + 15px)) + 12px)
 }
 /* The usual meter position is occupied by the equipment controls. */
 html body #bw.tidy18:has(.hand42:not([hidden]),.ws673 .sail6810:not([hidden])) .fps652{
  left:auto!important;right:var(--right65,8px)!important;transform:none!important;
  bottom:calc(var(--talkFoot134) + (var(--talkH134) - 16px)/2)!important
 }
 /* The parasail status shares a row with both arrows and End tour.
    Let the status wrap instead of applying the water cannon's 244px minimum. */
 #bw.tidy18:has(.ws673 .sail6810:not([hidden])){
  --tourFoot136:calc(var(--talkFoot134) + var(--talkH134) + 12px);
  --tourH136:max(56px,calc(60px * var(--panel691)));
  --tourKey136:clamp(44px,min(14vw,48px * var(--panel691)),60px)
 }
 #bw.tidy18 .ws673 .live.sail6810:not([hidden]){
  bottom:var(--tourFoot136);height:var(--tourH136);gap:6px;
  width:min(444px,100% - var(--left65) - var(--right65))
 }
 #bw.tidy18 .ws673 .live.sail6810 .cluster{
  min-width:0;flex:1 1 0;display:flex;flex-flow:column nowrap;align-items:center;
  gap:2px;padding:4px;text-align:center;line-height:1.12
 }
 #bw.tidy18 .ws673 .live.sail6810 .cluster strong{display:none}
 #bw.tidy18 .ws673 .live.sail6810 .detail{white-space:normal;text-wrap:balance}
 #bw.tidy18 .ws673 .live.sail6810 .steer675{gap:5px}
 #bw.tidy18 .ws673 .live.sail6810 .steer675 button{width:var(--tourKey136);height:var(--tourKey136)}
 #bw.tidy18 .ws673 .live.sail6810 .leave{
  width:min(26vw,calc(98px * var(--panel691)));max-width:none;padding:4px;min-height:var(--tourKey136)
 }
 #bw.tidy18 .ws673 .live.sail6810 .hint{
  max-width:100%;bottom:calc(100% + 6px);padding:5px 8px;font-size:min(3.9vw,var(--caption691))
 }
 #bw.tidy18 .sky683.fly21 small{
  bottom:calc(var(--tourFoot136) + var(--tourH136) + 6px + var(--tourTip136,0px));
  width:max-content;max-width:88vw;text-align:center;font-size:var(--caption691)
 }
 #bw.tidy18:has(.ws673 .sail6810:not([hidden]) .hint:not([hidden])) .sky683.fly21 small{
  --tourTip136:calc(20px + 1.4 * var(--caption691))
 }
 /* Share the bottom row between communication and the three camera
    controls. Reserve both end buttons before sizing either text label. */
 html.ah516 #bw.tidy18{
  --orbitButton136:clamp(44px,min(13vw,48px * var(--ui63)),58px);
  --orbitW136:calc(2 * var(--orbitButton136) + 8px + clamp(56px,100vw - 274px,86px))
 }
 html.ah516 body #bw.tidy18:has(.shell18) button.mic5164{
  max-width:min(35vw,100vw - var(--left65) - var(--right65) - var(--talkH134) - var(--orbitW136) - 12px);
  min-width:0;padding-inline:4px;gap:2px;font-size:min(3.5vw,calc(12px * var(--ui63)))
 }
 html.ah516 body #bw.tidy18 #hall516{
  --seatFloor691:calc(var(--talkFoot134) + var(--talkH134) + 10px);
  --stick691:min(36vw,calc(118px * var(--ui63)));
  --actionW136:min(39vw,calc(162px * var(--ui63)));
  --jump136:min(23vw,calc(74px * var(--ui63)));
  --right136:max(12px,var(--right65))
 }
 html.ah516 body #bw.tidy18 #hall516 .hOrbit:not([hidden]){
  left:auto!important;right:var(--right65)!important;bottom:var(--talkFoot134)!important;top:auto!important;
  width:var(--orbitW136);max-width:none;display:flex;gap:4px;transform:none!important
 }
 html.ah516 body #bw.tidy18 #hall516 .hOrbit button{
  box-sizing:border-box;width:var(--orbitButton136);min-width:0;flex:none;
  min-height:44px;height:var(--talkH134);padding:1px;border-color:#72bdcf;
  font:800 calc(21px * var(--ui63))/1 system-ui;touch-action:manipulation
 }
 html.ah516 body #bw.tidy18 #hall516 .hOrbit button:nth-child(2){
  width:auto;flex:1 1 0;font:700 min(3.7vw,calc(13px * var(--ui63)))/1.07 system-ui;white-space:normal
 }
 html.ah516 body #bw.tidy18 #hall516 .hdock{
  width:var(--actionW136);right:var(--right136);left:auto;align-items:flex-end;
  bottom:var(--seatFloor691);gap:7px
 }
 html.ah516 body #bw.tidy18 #hall516 .hdock button{
  max-width:100%;padding:4px 10px;font:750 calc(14px * var(--ui63))/1.1 system-ui
 }
 html.ah516 body #bw.tidy18 #hall516 .hdock button.hJump{
  border-radius:50%;box-sizing:border-box;padding:0;width:var(--jump136);height:var(--jump136);
  min-height:var(--jump136)!important;min-width:0
 }
 /* Use the Watch position when a seat or other interaction replaces
    that action. Keep it off the avatar at every camera distance. */
 html.ah516 body #bw.tidy18 #hall516 button.hContext{
  left:auto!important;right:var(--right136)!important;top:auto!important;bottom:var(--seatFloor691)!important;
  transform:none!important;max-width:var(--actionW136)!important;min-height:var(--talkH134)!important;
  padding:5px 9px!important;border-radius:15px!important;font:750 calc(14px * var(--ui63))/1.14 system-ui!important
 }
 html.ah516 body #bw.tidy18 #hall516:has(.hJump:not([hidden])) button.hContext{
  bottom:calc(var(--seatFloor691) + var(--jump136) + 7px)!important
 }
 html.ah516 body #bw.tidy18 #hall516 :is(.hmsg,.hscore){
  position:relative;top:auto!important;bottom:auto;left:auto;transform:none;
  max-width:calc(100% - 2 * var(--side691));margin:6px auto 0;padding:5px;
  font-size:calc(13px * var(--ui63))
 }
 html.ah516 body #bw.tidy18 #hall516{padding-top:calc(var(--scoreTop691) + var(--talkH134))}
 #bw.tidy18:has(.bws-chat:not([hidden])) #hall516 :is(.hOrbit,.hscore,.hmsg){visibility:hidden!important}
 #bw.tidy18:has(.hand42:not([hidden])) .quick63{
  max-height:calc((100dvh - var(--floor691) - var(--joyDia691) - var(--base691) - 8px) / var(--ui63));
  overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;touch-action:pan-y
 }
 @media (max-height:635px){
  /* Five shortcut rows take 240px. Reserve them even before ResizeObserver
     reports their new size on the first frame after drawing a gadget. */
  html body #bw.tidy18:has(.hand42:not([hidden])){
   --joyDia691:min(48vw,150px * var(--ui63),max(104px,100dvh - var(--floor691) - var(--base691) - 256px),max(104px,100dvh - var(--clear691) - var(--floor691) - 108px))
  }
  html body #bw.tidy18:has(.hand42:not([hidden])) .quick63 button.shortcut63[data-feature]{
   min-height:calc(44px / var(--ui63))!important;height:calc(44px / var(--ui63))!important;
   padding-block:0!important;gap:0
  }
  #bw.tidy18:has(.hand42:not([hidden])) .quick63 button.shortcut63 svg{height:16px}
 }
 html body #bw.tidy18 .hand42:not([hidden]){
  left:50%!important;right:auto!important;transform:translateX(-50%)!important;
  bottom:calc(var(--talkFoot134) + var(--talkH134) + 7px)!important;
  grid-template-columns:repeat(2,minmax(0,1fr))!important;
  width:min(304px,calc(100vw - 24px))!important;gap:5px!important;pointer-events:none
 }
 html body #bw.tidy18 .hand42:not([hidden])>button{
  min-width:0;width:100%;overflow-wrap:normal;white-space:normal;touch-action:none;pointer-events:auto;
  font-size:calc(15px * var(--ui63));min-height:44px;padding:.23em
 }
 html body #bw.tidy18 .hand42[data-jetty130]:not([hidden]){grid-template-columns:repeat(3,minmax(0,1fr))!important;width:min(380px,calc(100vw - 16px))!important}
 html body #bw.tidy18 .hand42[data-jetty130=touch]:not([hidden]){grid-template-columns:repeat(2,minmax(0,1fr))!important;width:min(268px,calc(100vw - 16px))!important}
 #bw.tidy18 .hand42[data-jetty130] .pedals130{min-width:0;white-space:normal;flex-wrap:wrap}
 html body #bw.tidy18 .bw-left:has(.bws-chat:not([hidden])){
  left:50%!important;top:calc(var(--chat-y,0px) + var(--bws-height,100dvh) / 2)!important;
  bottom:auto!important;right:auto!important;zoom:1!important;translate:none!important;transform:translate(-50%,-50%)!important;
  width:min(438px,calc(100vw - 20px))!important;max-width:none!important;z-index:75
 }
 html body #bw.tidy18 .bw-left .bws-chat:not([hidden]){
  width:100%!important;max-width:100%!important;zoom:1!important;box-sizing:border-box;
  height:min(395px,calc(var(--bws-height,100dvh) - 24px - env(safe-area-inset-top)))!important;
  max-height:none!important;background:#081d34f7
 }
 #bw.tidy18 .bws-chat .bws-head{gap:4px;padding-inline:6px}
 #bw.tidy18 .bws-chat .bws-head button{min-width:44px;min-height:44px;padding-inline:6px;touch-action:manipulation}
 #bw.tidy18 .bws-chat [aria-label="Minimize chat"]{flex-shrink:0}
 #bw.tidy18 .bws-chat input{font-size:max(16px,calc(16px * var(--ui63)))}
 #bw.tidy18:has(.bws-chat:not([hidden])) :is(.shell18,.tools65,.quick63,.tracker18,.crew20,.hand42,.funds43,.browse42,.chat515,.mic5164,.rideHUD12,[data-bw-stick],[data-bw-jump],[data-dive517],.bw-use,.shopHint17,.mob682,#hall516 .hstick){visibility:hidden!important}
 }`;
 document.head.append(style);signal.addEventListener('abort',()=>style.remove(),{once:true});
 // A keyboard dismissal can move the button between touch-down and click.
 // Take the touch on the button, then invoke its existing close action once.
 let pending=null,closedTouch;
 root.addEventListener('pointerdown',e=>{
  closedTouch=null;
  const button=e.target.closest?.('.bws-chat [aria-label="Minimize chat"]');
  if(!button||e.pointerType!=='touch')return;
  e.preventDefault();pending={button,id:e.pointerId};
  try{button.setPointerCapture(e.pointerId)}catch{}
 },{capture:true,signal});
 window.addEventListener('pointercancel',e=>{if(e.pointerId===pending?.id)pending=null},{signal,capture:true});
 window.addEventListener('pointerup',e=>{
  if(e.pointerId!==pending?.id)return;
  const {button}=pending;pending=null;
  if(button.isConnected&&button.closest('.bws-chat:not([hidden])')){
   e.preventDefault();
   closedTouch={x:e.clientX,y:e.clientY,at:performance.now()};
   button.click()
  }
 },{capture:true,signal});
 // Chrome can retarget the trailing native click to a newly revealed
 // control, including Exit. Leave keyboard clicks and new taps alone.
 root.addEventListener('click',e=>{
  if(!closedTouch||!e.isTrusted||!e.detail)return;
  const {x,y,at}=closedTouch;closedTouch=null;
  if(performance.now()-at<600&&Math.hypot(e.clientX-x,e.clientY-y)<24){
   e.preventDefault();e.stopImmediatePropagation()
  }
 },{capture:true,signal});
}
