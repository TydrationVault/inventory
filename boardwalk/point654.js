// One click cue per screen. Directions in the world use a separate mesh.
const instances = new WeakMap();
const overlays = '.bw6-tip,.bw6-toast,.bw-win,.bw-pan,.bw-card,.bws-chat,.tracker18,.rideHUD12,.vcHelp12,.bw-low,.bw-note,.bw5142-receipt,.bws-flashes,.hcard,.g28card,.t14-lesson,dialog[open]';
const controls = 'button,a[href],input,select,summary,[role="button"],[role="tab"]';
const overlap = (a, b) => a.left < b.right && b.left < a.right &&
  a.top < b.bottom && b.top < a.bottom;

export function tutorialPointer(root) {
  if (instances.has(root)) return instances.get(root);
  const arrow = document.createElement('div');
  arrow.className = 'tutorialArrow654';
  arrow.setAttribute('aria-hidden', 'true');
  arrow.hidden = true;
  arrow.innerHTML = '<svg viewBox="0 0 76 44"><path d="M4 14h36V4l32 18-32 18V30H4Z" fill="#ffdb29" stroke="#422901" stroke-width="4" stroke-linejoin="round"/></svg>';
  const cues = new Map();
  const clicked = new Map();
  let active, frame = 0, nextDraw=0;

  function clearArrow() {
    active?.target.classList.remove('tutorialTarget654');
    active = null;
    root.classList.remove("cueRail654");
    arrow.hidden = true;
    arrow.remove();
  }

  function place(cue, outlineOnly = false) {
    const target = cue.target;
    if (!target?.isConnected || target.disabled || target.closest('[inert],[hidden]')) return false;
    const rect = target.getBoundingClientRect();
    if (rect.width < 3 || rect.height < 3) return false;
    const cx = (rect.left + rect.right) / 2;
    const cy = (rect.top + rect.bottom) / 2;
    if (!target.contains(document.elementFromPoint(cx, cy))) return false;
    if (outlineOnly) return true;

    const modal = target.closest('dialog[open]') || target.closest('#vaultmodal.open');
    const host = modal || (root.isConnected ? root : document.body);
    if (arrow.parentNode !== host) host.append(arrow);

    const obstacles = [];
    for (const element of document.querySelectorAll(overlays + ',' + controls)) {
      if (element.contains(target) || target.contains(element) || !element.offsetWidth ||
          element.closest('[hidden]') || getComputedStyle(element).visibility !== 'visible') continue;
      const box = element.getBoundingClientRect();
      if (box.width && box.height) obstacles.push(box);
    }
    const sides = [
      {x:rect.left,y:cy,dx:-1,dy:0,angle:0},
      {x:rect.right,y:cy,dx:1,dy:0,angle:180},
      {x:cx,y:rect.top,dx:0,dy:-1,angle:90},
      {x:cx,y:rect.bottom,dx:0,dy:1,angle:-90}
    ];
    const preferred = cx < innerWidth / 2 ? [1,0,3,2] : [0,1,3,2];
    // Aim at the middle of an exposed edge. Reserve the full animated
    // footprint, including the glow, before showing the arrow.
    for (const width of innerWidth < 520 ? [64,56] : [78,68,58]) {
      const height = .575 * width;
      for (const index of preferred) {
        const {x,y,dx,dy,angle} = sides[index];
        const distance = width / 2 + 6;
        const left = x + dx * distance;
        const top = y + dy * distance;
        const ox = (dy ? height : width) / 2 + 3 + Math.abs(dx) * 5;
        const oy = (dx ? height : width) / 2 + 3 + Math.abs(dy) * 5;
        const box = {left:left-ox,right:left+ox,top:top-oy,bottom:top+oy};
        if (box.left < 3 || box.top < 3 || box.right > innerWidth-3 ||
            box.bottom > innerHeight-3 || obstacles.some(other => overlap(box, other))) continue;
        arrow.style.cssText = `left:${left}px;top:${top}px;width:${width}px;height:${height}px;--aim:${angle}deg`;
        arrow.hidden = false;
        return true;
      }
    }
    return false;
  }

  function draw() {
    frame = 0;nextDraw=performance.now()+72;
    const list = [...cues.values()].sort((a,b) => b.priority - a.priority);
    let next;
    root.classList.remove("cueRail654");
    for (const cue of list) {
      if (place(cue)) {next=cue;break}
      // A short phone can place the collapsed route tracker against the
      // target rail. Make room in the center until the button is used.
      if (innerWidth<620&&cue.target.closest(".quick63,.shell18,.tools65")) {
        root.classList.add("cueRail654");
        if (place(cue)) {next=cue;break}
        root.classList.remove("cueRail654");
      }
    }
    if (!next) {
      // Keep the existing button outline when a phone has no room for
      // the arrow. Never highlight a hidden or covered control.
      if (innerWidth < 620) next = list.find(cue => place(cue, true));
      if (!next) return clearArrow();
      arrow.hidden = true;
      arrow.remove();
    }
    if (active?.target !== next.target) active?.target.classList.remove('tutorialTarget654');
    active = next;
    next.target.classList.add('tutorialTarget654');
  }
  function refresh() {
    if (!frame&&(!active||performance.now()>=nextDraw)) frame = requestAnimationFrame(draw);
  }
  const abort = new AbortController();
  const opts = {capture:true,signal:abort.signal};
  document.addEventListener('scroll', refresh, opts);
  window.addEventListener('resize', refresh, opts);
  document.addEventListener('click', event => {
    const hit = [...cues.entries()].filter(([,cue]) => cue.target.contains(event.target));
    for (const [channel,cue] of hit) {
      clicked.set(channel,cue.key);
      cues.delete(channel);
      cue.activate?.();
    }
    if (hit.length) {
      clearArrow();
      refresh();
    }
  }, opts);
  const api = {
    show(channel,target,key,priority=0,activate) {
      if (!target || clicked.get(channel) === key) {
        if(cues.get(channel)===active&&active)clearArrow();
        cues.delete(channel)
      }
      else cues.set(channel,{target,key,priority,activate});
      refresh();
    },
    reset(channel) { clicked.delete(channel); },
    dispose() {
      abort.abort();
      cancelAnimationFrame(frame);
      clearArrow();
      instances.delete(root);
    }
  };
  instances.set(root,api);
  return api;
}
