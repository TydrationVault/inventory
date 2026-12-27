// A phone may report desktop mode or a connected mouse. Check both the
// browser and its primary input, and recalculate when the viewport changes.
export function mobile(){
 const nav=globalThis.navigator;
 return !!(nav?.userAgentData?.mobile||
  /iPhone|iPad|iPod|Android|Mobile/i.test(nav?.userAgent||'')||
  (nav?.maxTouchPoints>1&&/Macintosh/i.test(nav.userAgent))||
  globalThis.matchMedia?.('(pointer: coarse), (max-width: 759px)').matches);
}
export function pixelRatio(){
 return Math.min(globalThis.devicePixelRatio||1,mobile()?1.5:2);
}
