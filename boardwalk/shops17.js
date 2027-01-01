import {trainer149} from './layout.js';
import {aisles33} from './aisles33.js';
import {displayPoints691} from './retail-floor19.js';
import {featuredSets33} from './city-stock26.js';
import {productCategory122,openCatalog33,catalogStyles33,warmDepartment39} from './catalog33.js';
import * as T from './three.js?v=18a1fb25';
import {stores,entry,mirrors,extras} from './store-layout6817.js';
import {storesArt} from './store-art17.js';
import {inspect19,palette19,cards19,colorName,releasePreviews691} from './inspect19.js';
import {receipts19} from './receipt19.js';
import {BWPad} from './pad.js?v=430d7eecf9';
const money=n=>Number(n).toLocaleString('en-US')+' tickets';
import {lasts115} from './collection115.js';
const style=`
#bw .boutique17 .s17.inspect19 .turntable canvas{position:absolute;inset:0;display:block;object-fit:contain}
#bw .boutique17 .s17.inspect19 .turntable canvas[hidden]{display:none}
#bw .boutique17:has(.inspect19) .bw-card{background:#0f2137;border-color:#526177}
#bw .boutique17 .s17.inspect19 .strip h3{font:750 18px/1.22 system-ui;letter-spacing:normal;text-transform:none;text-wrap:balance}
#bw .boutique17 .s17.inspect19 button:is(.try19,.active,.gold){background:#f5c97b;color:#0f2137;border-color:#fbd699}
#bw .boutique17 .s17.inspect19 .turntable{background:radial-gradient(ellipse at 50% 55%,#426482,#162c46);margin:0}
#bw .s17 .choice19:has(.zones115){display:block}
#bw .s17 .zones115{display:flex;gap:6px;margin-bottom:7px}
#bw .s17 .zones115 button{flex:1;display:flex;gap:5px;justify-content:center;align-items:center;font-size:13px;min-height:37px;padding:3px 4px}
#bw .s17 .zones115 button::before{content:'';width:15px;height:15px;border-radius:50%;border:1px solid #ffffff70;background:var(--dye)}
#bw .s17 .zones115 button[aria-pressed=true]{color:#f5c97b;border-color:#f5c97b;background:#162c46}
#bw .s17 .zones115+.picker115{display:grid;gap:6px}

#bw .boutique17 .bw-card{width:min(96vw,540px);max-width:540px;background:linear-gradient(145deg,#113553,#091932);color:#efffff;border:1px solid #408ca7}
#bw .boutique17 .bw-scroll{padding:14px;overflow-y:auto;overscroll-behavior:contain}
#bw .boutique17 .s17{display:grid;gap:12px;font:500 14px/1.45 system-ui;color:#d4eaf4;text-align:left}
#bw .s17 :is(h3,p,figure){margin:0}
#bw .s17 h3{color:white;font:bold 22px/1.16 system-ui}
#bw .s17 button,#bw .s17 input{font:700 14px system-ui;border-radius:11px;min-height:43px;border:1px solid #5685a2;background:#0d2943;color:#fff;cursor:pointer;box-sizing:border-box;min-width:0;padding:8px;touch-action:manipulation}
#bw .s17 button:focus-visible,#bw .s17 input:focus-visible{outline:3px solid #94ffdf;outline-offset:2px}
#bw .s17 button:hover{border-color:#91ffff}
#bw .s17 button:disabled{opacity:.62;cursor:default}
#bw .s17 button.gold{background:linear-gradient(#ffe297,#ffbd4a);color:#0d2541;border-color:#ffedb2}
#bw .s17 button.active{background:#8aebdc;color:#0b2840}
#bw .s17 .strip{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
#bw .s17 .strip>button{flex:auto}
#bw .s17 .price{font-size:17px;color:#ffdd8c}
#bw .s17 .swatches{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
#bw .s17 .swatches button{min-height:35px;border:2px solid #ffffff36;box-shadow:inset 0 -5px #08173222}
#bw .s17 .swatches button[aria-pressed=true]{box-shadow:0 0 0 2px white,inset 0 0 0 2px #08243e}
#bw .s17 .tone{display:grid;grid-template-columns:58px 1fr;gap:8px}
#bw .s17 .tone input[type=text]{font:600 16px monospace;letter-spacing:.1em}
#bw .s17 .tone input[type=color]{padding:3px;width:100%}
#bw .s17 .turntable{position:relative;height:clamp(154px,28svh,282px);background:radial-gradient(ellipse at 50% 30%,#547692,#263f62 58%,#132d49);border-radius:16px;overflow:hidden;border:1px solid #89ddff42}
#bw .s17 .turntable canvas{width:100%;height:100%;touch-action:none}
#bw .s17 .turntable button{position:absolute;bottom:9px;right:10px;padding:6px 14px;min-height:38px}
#bw .s17 .card17{display:grid;align-items:center;grid-template-columns:34px 1fr auto;gap:10px;padding:9px;border-radius:13px;background:#173856;border:1px solid #5886ac59}
#bw .card17 i{background:var(--dye);width:30px;height:30px;border:1px solid #fff6;border-radius:50%;box-shadow:inset 0 -6px #02192a22}
#bw .card17 b{color:white;font-size:15px}
#bw .card17 small{display:block;color:#ade9ee}
#bw .s17 .items17{display:grid;gap:7px;max-height:48svh;overflow:auto;overscroll-behavior:contain;scroll-padding:7px;padding:4px}
#bw .boutique17 .wallet128{flex:none;display:flex;align-items:center;justify-content:center;gap:9px;min-height:29px;padding:2px 6px;background:#0c1e32;border-block:1px solid #39516a;color:#cedfea;font:600 13px/1.2 system-ui;font-variant-numeric:tabular-nums}
#bw .wallet128 strong{color:#ffdb93;font-size:15px}
#bw .checkout128 .bw-card{--accent128:#f5c97b;width:min(95vw,660px);max-width:100%;max-height:94dvh;background:#0f2137;border:1px solid var(--accent128);overflow:hidden}
#bw .checkout128.pet128 .bw-card{--accent128:#76e3d0}
#bw .checkout128 .bw-card header{display:grid;grid-template-columns:1fr 2fr 1fr;gap:4px;padding:12px;align-items:center}
#bw .checkout128 .bw-card header h2{margin:0;text-align:center;font:700 clamp(17px,3vw,23px)/1.2 system-ui;white-space:normal;overflow:visible}
#bw .checkout128 .bw-card header small{display:block;color:var(--accent128);font:700 12px/1.6 system-ui;text-transform:uppercase;letter-spacing:.06em}
#bw .checkout128 header button{justify-self:end}
#bw .checkout128 header button:first-child{justify-self:start;white-space:nowrap;padding:8px 10px;width:auto;font:700 14px system-ui;color:#fff;background:#162c46;border:1px solid #69839c;border-radius:12px;min-height:42px}
#bw .checkout128 .bw-scroll{display:flex;overflow:hidden;min-height:0;padding:clamp(9px,2vw,18px)}
#bw .checkout128 .s17.basket128{width:100%;min-height:0;grid-template-rows:minmax(0,1fr) auto auto;gap:9px;grid-template-columns:minmax(0,1fr)}
#bw .checkout128 .lines128{display:flex;flex-direction:column;gap:9px;overflow:auto;overscroll-behavior:contain;scroll-padding:6px;padding:4px}
#bw .checkout128 .lines128 .card17{flex:none;background:#162c46;border:1px solid #36506a;overflow-wrap:anywhere}
#bw .checkout128 .lines128 .card17 small{font-size:13px;color:#c0d6e9}
#bw .checkout128 .card17 .qty128,#bw .checkout128 .step128,#bw .checkout128 .sum128{display:flex;align-items:center;gap:9px;justify-content:space-between}
#bw .checkout128 .step128{gap:1px;background:#0b1c2d;border-radius:12px;padding:2px}
#bw .checkout128 .qty128 b{min-width:30px;text-align:center;font-variant-numeric:tabular-nums}
#bw .checkout128 .qty128 strong{color:var(--accent128)}
#bw .checkout128 .s17 .qty128 button{padding:5px;min-width:38px;min-height:40px;font-size:19px;border-radius:10px}
#bw .checkout128 .s17 .qty128 .remove128{font-size:14px;background:transparent;border:none;color:#ffb7a7}
#bw .checkout128 .sum128{border-top:1px solid #37516c;padding:13px 5px 3px}
#bw .checkout128 .sum128 small{display:block;font-size:13px}
#bw .checkout128 .sum128 strong{color:var(--accent128);font:750 clamp(16px,3vw,20px) system-ui}
#bw .checkout128 .sum128 button.gold{width:44%;min-height:48px;background:var(--accent128);font-size:17px;color:#091930}
#bw .checkout128 button:disabled{opacity:.48}
#bw .checkout128 .s17>[role=status]:empty{margin:0;height:0;display:block}
#bw .product122 .details122 button.recolor128{align-self:start;min-height:42px;font-size:14px}
@media(max-width:600px){
 #bw .checkout128 .bw-card header{padding:8px;grid-template-columns:auto minmax(0,1fr) auto}
 #bw .checkout128 .lines128 .card17:has(.photo26){grid-template-columns:44px minmax(0,1fr);padding:10px}
 #bw .checkout128 .lines128 .qty128{grid-column:1/-1;padding-top:5px;border-top:1px solid #33495f}
 #bw .checkout128 .s17 .qty128 button{min-width:44px;min-height:44px}
 #bw .checkout128 .sum128 button.gold{padding-inline:6px}
}
#bw .shopHint17{position:absolute;bottom:26%;left:50%;transform:translateX(-50%);z-index:38;background:linear-gradient(#ffe492,#ffbf43);color:#102945;border:1px solid #fff0bd;box-shadow:0 3px 20px #06153160;padding:12px 17px;border-radius:15px;font:850 15px/1.2 system-ui;max-width:82%;width:max-content;cursor:pointer;pointer-events:auto;touch-action:manipulation}
#bw .shopHint17[hidden],#bw:has(.bw-win) .shopHint17,#bw:has(.shopHint17:not([hidden])) .bw-use{display:none!important}
#bw .s17 [role=status]{font-weight:600;color:#ffce8c}
#bw .s17 [role=status]:empty{display:none}
@media(max-height:690px){#bw .s17 .turntable{height:132px}#bw .boutique17 .s17{gap:7px}#bw .s17 .swatches button{min-height:30px}}
#bw .s17 .turntable{isolation:isolate;background:radial-gradient(ellipse at 46% 30%,#6b9caa,#244967 64%,#173451);height:clamp(201px,35svh,320px)}
#bw .s17 .stageMsg19{position:absolute;top:42%;left:6%;width:88%;text-align:center;pointer-events:none;color:#ffffff}
#bw .s17 .zoom19{position:absolute;display:grid;gap:6px;right:9px;bottom:10px}
#bw .s17 .zoom19 button{position:static;width:49px;padding:4px;min-height:39px;font-size:18px;border-color:#94c4dc75;background:#081c35cb}
#bw .s17 .zoom19 button:nth-child(2){font-size:13px}
#bw .s17 .choice19{display:grid;gap:10px}
#bw .s17 .wheel19{flex:none;position:relative;width:107px;aspect-ratio:1;border-radius:50%;cursor:crosshair;box-shadow:0 0 0 3px #fff3;touch-action:none;background:radial-gradient(closest-side,white,transparent),conic-gradient(from 90deg,red,yellow,lime,cyan,blue,magenta,red)}
#bw .s17 .wheel19:before{content:'';position:absolute;inset:0;border-radius:50%;background:#000;opacity:var(--shade)}
#bw .s17 .wheel19 i{position:absolute;display:block;width:12px;height:12px;border:2px solid #fff;transform:translate(-50%,-50%);border-radius:50%;box-shadow:0 0 0 1.5px #102334;pointer-events:none}
#bw .s17 .hsv19{display:flex;align-items:center;gap:20px;padding:6px;background:#031c2f61;border-radius:15px}
#bw .s17 .rgb19{flex:1;min-width:0}
#bw .s17 .rgb19 label{display:grid;gap:7px;grid-template-columns:12px 1fr 30px;align-items:center;height:36px;font-weight:800;font-size:13px}
#bw .s17 .rgb19 input{min-height:30px;min-width:0;width:100%;height:30px;padding:0;cursor:ew-resize;margin:0;touch-action:none}
#bw .s17 .rgb19 output{text-align:right;font-variant-numeric:tabular-nums}
#bw .s17 .dyeName19{display:flex;align-items:center;gap:6px;color:white}
#bw .s17 .dyeName19:before{content:'';width:15px;height:15px;background:var(--selected);border-radius:50%;border:1px solid #bbedf4}
#bw .s17 .inspectBar19{font-size:12px;color:#a7d4e6}
#bw .s17 .add19{display:grid;grid-template-columns:auto 1fr;gap:8px}
#bw .s17 .add19 button{min-height:48px}
#bw .s17 .add19 .gold{font-size:16px}
#bw .s17 .section19{font:800 12px system-ui;text-transform:uppercase;letter-spacing:.08em;color:#86eddf;padding:9px 0 3px}
#bw .s17 .card17{grid-template-columns:31px minmax(0,1fr) auto}
#bw .s17 .card17 button{max-width:125px}
#bw .s17 .card17 .new19{margin-left:6px}
#bw .s17 progress{width:100%;height:10px;accent-color:#6ae7db;display:block;margin-top:5px}
#bw .s17 .timer19{font-variant-numeric:tabular-nums;color:#ffd16e;font-weight:800}
#bw .receipt19 .dyeFallback19{height:45px;width:45px;border-radius:50%;box-shadow:inset 0 -8px 8px #00142644}
#bw .s17 .try19{position:absolute;left:8px;right:auto;bottom:9px;max-width:58%;z-index:2;font-size:14px;color:#082a3b;background:#95f0dc}
#bw .s17 .try19[aria-pressed=true]{background:#ffd87b}
#bw .s17.inspect19.city .turntable .try19{right:auto;width:max-content;max-width:calc(40% - 8px);padding-inline:8px}
#bw .s17 .cartNote19{font-size:13px;color:#aceedc;display:flex;align-items:center;gap:5px}
#bw .s17 .cartNote19 button{margin-left:auto;min-height:34px;padding:5px 12px}
#bw .s17 .card17 .strip{max-width:154px;gap:5px}
#bw .s17 .section19:first-child{padding-top:0}
@media(min-width:740px){
 #bw .boutique17:has(.inspect19) .bw-card{width:min(92vw,808px);max-width:808px}
 #bw .s17.inspect19{display:grid;grid-template-columns:minmax(0,1.04fr) minmax(0,1fr);grid-template-rows:auto auto 1fr auto auto auto;gap:12px 20px;padding:4px}
 #bw .s17.inspect19 .turntable{grid-column:1;grid-row:1/7;height:auto;min-height:min(49svh,390px)}
 #bw .s17.inspect19>:not(.turntable){grid-column:2}
 #bw .s17 .swatches button{min-height:40px}
}
@media(max-width:539px){
 #bw .boutique17 .bw-scroll{padding:10px}
 #bw .s17 .card17{gap:6px;padding:8px;grid-template-columns:24px 1fr auto}
 #bw .s17 .card17 i{width:21px;height:21px}
 #bw .s17 .card17 button{font-size:13px;padding:7px;max-width:97px}
 #bw .s17 .card17 .strip{max-width:83px}
 #bw .s17 .card17 b{font-size:14px}
 #bw .s17 .turntable{height:clamp(165px,27svh,226px)}
 #bw .s17 .wheel19{width:clamp(78px,26vw,101px)}
 #bw .s17 .hsv19{gap:13px}
 #bw .s17 .rgb19 label{height:32px}
 #bw .s17 .price{font-size:15px}
 #bw .s17 .choice19,#bw .s17.inspect19{gap:8px}
 #bw .s17 h3{font-size:19px}
 #bw .s17 .add19{position:sticky;bottom:-10px;background:#0d2840;padding:5px 0}
}

#bw .s17 .photo26 canvas{width:100%;display:block}
#bw .s17 .card17:has(.photo26){grid-template-columns:55px minmax(0,1fr) auto}
#bw .s17 .photo26{aspect-ratio:304/276;background:#244764;border-radius:7px;display:grid;place-items:center}
#bw .s17 .cartNote19 button.browse26{margin-left:0}
#bw .s17 .cartNote19:has(.browse26){flex-wrap:wrap;justify-content:space-between}
#bw .s17 .cartNote19:has(.browse26) button{padding:4px 7px}
@media(max-width:700px){#bw .s17 .card17:has(.photo26){grid-template-columns:39px minmax(0,1fr) auto}}
/* The product page uses the shop's real preview, cart and dye controls. */
#bw .boutique17.product122{--trim122:#f5d59a;--cta122:#f5c97b;--ink122:#12243a;--paper122:#0d1d2e;--lit122:#3d6280;--panel122:#1a3047;--stroke122:#697784}
#bw .product122.paws122{--trim122:#ffc1a0;--cta122:#ffb08a;--ink122:#083134;--paper122:#0b242e;--lit122:#367776;--panel122:#163b44;--stroke122:#699395}
#bw .boutique17.product122 .bw-card{background:var(--paper122);width:min(100%,1080px);max-width:1080px;max-height:95dvh;border:2px solid var(--trim122);border-radius:23px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 18px 50px #010c1d66;color:white}
#bw .boutique17.product122 header{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;padding:clamp(12px,2.6dvh,30px) clamp(16px,3vw,34px);background:linear-gradient(110deg,var(--panel122),var(--paper122));border:0;border-bottom:1px solid var(--trim122);flex:none}
#bw .product122 .brand122{text-align:center;text-transform:uppercase;color:var(--trim122);display:grid;justify-items:center;gap:6px}
#bw .product122 header .brand122 h2{color:inherit;letter-spacing:.02em;margin:0;font:bold clamp(28px,min(4.2vw,5.5dvh),48px)/1 Georgia,serif;white-space:nowrap;overflow:visible}
#bw .product122 .brand122 h2::before,#bw .product122 .brand122 h2::after{content:'';display:inline-block;vertical-align:middle;width:.68em;height:.94em;background:repeating-conic-gradient(from 0deg,currentColor 0 2deg,transparent 2deg 20deg);mask-image:radial-gradient(ellipse at right,transparent 0 15%,black 25%,transparent 72%);opacity:.65;margin-right:.3em}
#bw .product122 .brand122 h2::after{transform:scaleX(-1);margin:0 0 0 .3em}
#bw .product122 .brand122 span{font:700 clamp(12px,1.8dvh,18px)/1.18 system-ui;letter-spacing:.08em}
#bw .product122 header button,#bw .product122 .s17 :is(.controls122,.purchase122) button,#bw .product122 .choice19 button:not([data-hex]):not([data-zone]){cursor:pointer;border:1.5px solid var(--trim122);background:transparent;color:#fff;font:650 clamp(14px,1.95dvh,18px)/1.2 system-ui;border-radius:11px;min-width:0;min-height:44px;padding:8px 15px;position:static;max-width:none}
#bw .product122 header button.back122{justify-self:start;white-space:nowrap}
#bw .product122 header .back122::before{content:'←';margin-right:.48em}
#bw .product122 header button[data-x]{display:grid;place-items:center;justify-self:end;height:46px;width:46px;padding:0;border-radius:50%;font-size:23px}
#bw .product122 .bw-scroll{padding:clamp(16px,3dvh,32px) clamp(18px,3vw,34px);min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--stroke122) transparent}
#bw .boutique17.product122 .s17.inspect19{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:auto;gap:clamp(16px,3vw,32px);font:500 15px/1.35 system-ui;align-items:stretch}
#bw .product122 .s17.inspect19>:is(.details122,.image122){grid-column:auto;min-width:0;display:flex;flex-direction:column}
#bw .product122 .image122{gap:clamp(9px,1.7dvh,18px)}
#bw .product122 .s17.inspect19 .image122 .turntable{border:2px solid var(--trim122);border-radius:16px;min-height:290px;flex:1;height:auto;position:relative;overflow:hidden;background:radial-gradient(ellipse at 50% 48%,var(--lit122),var(--panel122) 91%);box-shadow:inset 0 0 32px #051e3038}
#bw .product122 .controls122,#bw .product122 .controls122 .zoom19{display:flex;position:static;align-items:center;justify-content:flex-end;gap:clamp(6px,1vw,13px);margin:0}
#bw .product122 .s17 .controls122 .zoom19 button{width:auto;min-width:45px;padding:5px 9px;font-size:22px}
#bw .product122 .s17 .controls122 .zoom19 button:nth-child(2){font-size:16px;padding-inline:15px}
#bw .product122 .zoom19 button:nth-child(2)::before{content:'⟳';margin-right:.42em}
#bw .product122 .s17.inspect19 .controls122 .try19{margin-right:auto;background:var(--cta122);color:var(--ink122);font-weight:750}
#bw .product122 .s17 .drag122{text-align:center;font-size:13px;line-height:1.3;color:#bdcddc}
#bw .product122 .details122{gap:clamp(10px,1.8dvh,20px)}
#bw .product122 .title122{color:white;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:0 0 clamp(12px,1.9dvh,22px);border-bottom:1px solid var(--trim122)}
#bw .product122 .name122{display:flex;align-items:center;flex:1 1 204px;gap:7px;min-width:0}
#bw .product122 .s17 .title122 h3,#bw .product122 .title122 .price,#bw .product122 .dyeName19{font:700 clamp(17px,2.25dvh,22px)/1.18 system-ui;letter-spacing:-.024em;overflow-wrap:anywhere}
#bw .product122 .title122 .price{color:var(--trim122);white-space:nowrap}
#bw .product122 .fit122{color:#ccddea;border:1px solid var(--stroke122);border-radius:2em;padding:4px 9px;white-space:nowrap;font-size:13px}
#bw .product122 .s17 .choice19:not(:has(.zones115)),#bw .product122 .s17 .picker115{gap:clamp(9px,1.7dvh,19px);display:grid}
#bw .product122 .choice19 .zones115{margin-bottom:10px}
#bw .product122 .choice19 .zones115 [aria-pressed=true]{border-color:var(--trim122);color:var(--trim122)}
#bw .product122 .choice19 .dyeName19{gap:10px}
#bw .product122 .choice19 .dyeName19:before{height:19px;width:19px;border:1px solid white}
#bw .product122 .s17 .swatches{gap:clamp(5px,1vw,11px);grid-template-columns:repeat(6,minmax(0,1fr))}
#bw .product122 .s17 .swatches button{height:clamp(40px,min(6.2vw,7.85dvh),72px);padding:0;min-height:40px;box-shadow:inset 0 2px 4px #ffffff22,inset 0 -3px 4px #09192620;border:2px solid #ffffff26}
#bw .product122 .s17 .swatches button[aria-pressed=true]{border:2px solid var(--trim122);box-shadow:inset 0 0 0 3px var(--paper122)}
#bw .product122 .s17 .swatches button[aria-pressed=true]::after{content:'✓';color:#ffe2a3;text-shadow:0 1px 3px #0a1d32,0 0 3px #0a1d32;font-size:24px}
#bw .product122 .s17 .hsv19{gap:5%;padding:clamp(11px,1.7dvh,19px);background:var(--panel122)}
#bw .product122 .s17 .wheel19{width:clamp(84px,min(12vw,14.3dvh),144px);box-shadow:0 0 0 2px #ffffff24}
#bw .product122 .s17 .rgb19 label{height:clamp(34px,4.5dvh,45px);color:white;font-size:15px;gap:9px}
#bw .product122 .s17 .rgb19 input{background:transparent;border:0;padding:0}
#bw .product122 .s17 .details122 .inspectBar19{font-size:14px;color:#bacbdd}
#bw .product122 .s17 .purchase122{margin-top:auto;display:grid;grid-template-columns:auto 1fr;gap:13px;padding-top:clamp(5px,2dvh,25px)}
#bw .product122 .s17 .purchase122 button{min-height:clamp(48px,6.55dvh,64px);padding-inline:clamp(12px,2.3vw,30px);font-size:clamp(15px,2.1dvh,20px)}
#bw .product122 .s17 .purchase122 button.gold{background:var(--cta122);font-weight:800;color:var(--ink122)}
#bw .product122 :is(header,.s17) button:focus-visible{outline:3px solid white;outline-offset:2px}
@media(hover:hover){#bw .product122 :is(header,.s17) button:hover{filter:brightness(1.12);box-shadow:0 0 0 1px var(--trim122)}}
@media(max-width:769px){
 #bw .boutique17.product122 .bw-card{border-radius:17px;width:min(100%,548px);max-height:calc(98dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom))}
 #bw .boutique17.product122 header{padding:10px;gap:5px}
 #bw .product122 header .brand122 h2{font-size:clamp(17px,5.1vw,27px)}
 #bw .product122 .brand122 h2::before,#bw .product122 .brand122 h2::after{display:none}
 #bw .product122 .brand122 span{font-size:clamp(10px,2.8vw,13px);letter-spacing:.045em}
 #bw .product122 header button.back122{padding:5px 8px;font-size:14px}
 #bw .product122 header button[data-x]{width:44px;height:44px}
 #bw .product122 .bw-scroll{padding:12px}
 #bw .boutique17.product122 .s17.inspect19{grid-template-columns:minmax(0,1fr);gap:18px}
 #bw .product122 .s17.inspect19 .image122 .turntable{height:clamp(196px,33dvh,340px);min-height:0;flex:none}
 #bw .product122 .s17 .controls122 button,#bw .product122 .s17 .controls122 .zoom19 button:nth-child(2){font-size:14px;padding:4px 10px}
 #bw .product122 .s17 .drag122{font-size:12px}
 #bw .product122 .s17 .hsv19{gap:14px}
 #bw .product122 .s17 .swatches button{height:clamp(40px,11.4vw,65px)}
 #bw .product122 .s17 .rgb19 label{font-size:13px;gap:5px}
 #bw .product122 .name122{flex-basis:146px}
 #bw .product122 .fit122{font-size:12px;padding:3px 5px}
 #bw .product122 .s17 .purchase122{gap:7px}
}
@media(max-width:365px){
 #bw .product122 .back122::before,#bw .product122 .zoom19 button:nth-child(2)::before{display:none}
 #bw .product122 .s17 .controls122 .zoom19 button{min-width:41px}
 #bw .product122 .s17 .purchase122 button{padding-inline:7px}
}
#bw .product122 .s17 .title122 h3{text-transform:capitalize}

`;
const stock=[...aisles33,...extras,...mirrors];
const use37={
 apparel:'The leash clips to this coat. Equipping it removes your harness.',
 harness:'Fits over a collar. Equipping it removes any coat or life jacket.',
 boots:'Includes all four fitted boots. Wear them with any coat or harness.',
 charm:'Clips to your right backpack strap. Walking straps are included if you have no pack.',
 bed:'Equip under Salty Paws Gear, then choose Use to settle your dog.',
 toy:'Equip in Toys & Fetch. Throw it to practice Fetch with Rosie.',
 treat:'Clips to your left backpack strap. Walking straps are included if you have no pack. Give treats in Animal.'
};
const desc={apparel:'Tailored to your dog. Wear it with a collar or harness.',bowl:'Equip in Salty Paws Gear. Your dog uses this bowl at mealtime.',leash:'Deploy the lead from Salty Paws gear to walk your dog. It reels in for Fetch and rides.',toy:'Equip in Salty Paws gear, then throw it for your dog to retrieve.',groom:'A 30-minute service for your active dog. The color applies to the grooming finish.',back:'Replaces your cape while worn. Remove the pack to restore it.',set:'A matching outfit with coordinated headwear, top, bottom and footwear.',bed:'A place for your dog to settle.',treat:'Use this reusable reward in Hunger & Feeding.'};
// Edge distance works for both the long service counter and the narrow clothing bays.
function gap33(p,m){
 const [,w,d]=p.hit19;
 return Math.hypot(Math.max(0,Math.abs(m.x-p.x)-w),Math.max(0,Math.abs(m.z-p.z)-d))
}
function make(tag,text,cls=''){
 const el=document.createElement(tag);el.className=cls;if(text!=null)el.textContent=text;return el
}
function button(text,cb,cls=''){const b=make('button',text,cls);b.type='button';b.onclick=cb;return b}
function strip(...nodes){const line=make('div',null,'strip');line.append(...nodes);return line}
// The same controls serve inspection and free recolors.
function dyePicker115(node,item,start,change){
 if(!item.last115)return palette19(node,item,start.color,change);
 const stock=lasts115.get(item.sku),bar=make('div',null,'zones115'),picker=make('div',null,'picker115');
 const values={color:start.color,trim115:start.trim115||stock.trim115,sole115:start.sole115||stock.sole115};
 node.append(bar,picker);
 const tabs=[];
 function focus(key){
  picker.replaceChildren();
  for(const b of tabs)b.setAttribute('aria-pressed',String(b.dataset.zone===key));
  palette19(picker,{...item,color:stock[key]},values[key],next=>{
   values[key]=next;
   for(const b of tabs)b.style.setProperty('--dye',values[b.dataset.zone]);
   change(values.color,{trim115:values.trim115,sole115:values.sole115})
  })
 }
 for(const [key,name] of [['color',item.open115?'Straps':'Upper'],['trim115','Trim'],['sole115','Sole']]){
  const b=button(name,()=>focus(key));b.dataset.zone=key;tabs.push(b);bar.append(b)
 }
 focus('color')
}
const sameDye115=(row,color,z)=>row.color===color&&(!row.last115||row.trim115===z.trim115&&row.sole115===z.sole115);
const valid44=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/.test(c);
const expired=row=>row.until&&row.until<=Date.now();
// The same row and dye rules apply before the shop scene exists and after it opens.
function gearRows124(id,list){
 return list.filter(v=>v.uid===id&&Object.hasOwn(entry,v.sku)&&/^#[a-f0-9]{6}$/i.test(v.color)).map(v=>({...entry[v.sku],...v,original44:v.color.toLowerCase(),color:valid44(v.dye44)?v.dye44:v.color.toLowerCase()}));
}
export function worn124(id,list){
 return gearRows124(id,list).filter(r=>r.worn&&!expired(r))
}
// Start this read while the renderer is starting. A missing reply is never an
// empty wardrobe. The existing join retry screen handles prolonged outages.
export async function readGear124(id,rpc,signal){
 if(id?.length!==36)return [];
 for(let attempt=0;attempt<3&&!signal.aborted;attempt++){
  let timer,wake;
  try{
   const timeout=new Promise(resolve=>{
    wake=resolve;timer=setTimeout(resolve,6500);
    signal.addEventListener('abort',wake,{once:true})
   });
   const reply=await Promise.race([rpc('bw_shop17_list',{p_people:[id]}),timeout]);
   if(!reply?.error&&Array.isArray(reply?.data))return reply.data
  }catch{}finally{
   clearTimeout(timer);
   if(wake)signal.removeEventListener('abort',wake)
  }
  if(!signal.aborted&&attempt<2)await new Promise(resolve=>setTimeout(resolve,400*2**attempt))
 }
 return null
}
export function shops17(o){
 const {scene,cam,canvas,root,signal,player,m,meId,others,attach,openWin,notice,send,ready,rpc}=o;
 const kit=scene[Symbol.for('boardwalk.shoreKit')],doors=storesArt({...o,afterCity691:releasePreviews691,beforeCity691:()=>{releasePreviews691();o.beforeCity691?.()}}),data=new Map(),pending=new Set(),revision=new Map(),loading=new Set();
 const css=make('style',style+catalogStyles33),hint=button('',()=>ask(),'shopHint17');hint.hidden=true;root.append(css,hint);
 const hintKey=make('kbd'),hintName=make('span');
 hint.append(hintKey,hintName);
 const carts={paws:[],city:[]},orders={},tokens={},empty=[],savedView41={};
 let open=null,clock=0,refresh=0,lastHint='',press=null;
 const feedback=receipts19({...o,equip,colorName,view:shop=>{if(shop==='bag'){globalThis.BWBag?.view19?.();return}inventory(shop)},renderCards:pics=>cards19(kit,pics)});
 const memory='bw.shop19.pending.'+meId+'.';
 const saveOrder=(shop,id)=>{try{if(id)localStorage.setItem(memory+shop,id);else localStorage.removeItem(memory+shop)}catch{}};
 // The payment and the receipt have separate lifetimes. Never resubmit a cart
 // to restore a celebration. Only the authenticated server can return a sale.
 const shown=new Set(),acknowledging=new Set();
 let spaPending=null,nextInbox=0,checking=false;
 async function presented(id){
  if(signal.aborted||acknowledging.has(id))return;
  acknowledging.add(id);
  try{
   const {error}=await rpc('bw_presented20',{p_request:id});
   if(error)throw error;
   if(!signal.aborted)shown.delete(id)
  }catch{
   if(!signal.aborted)setTimeout(()=>{if(!signal.aborted)nextInbox=0},8000)
  }finally{acknowledging.delete(id)}
 }
 const delivered=new Set();
 function success(shop,id,items,total,replay=false){
  if(signal.aborted||delivered.has(id))return;
  const paid=items.map(i=>({...i}));
  const current=tokens[shop]===id;
  if(current){
   carts[shop]=[];delete tokens[shop];
   try{if(open?.el?.isConnected)open.close()}catch{}
  }
  const spa=!replay&&paid.find(x=>x.slot==='groom');
  delivered.add(id);
  feedback.record({shop,id,total,rows:paid,presented:()=>{shown.add(id);presented(id)},after:inspect=>{
   if(!spa||signal.aborted)return;
   if(inspect&&globalThis.BWBag?.after43?.(()=>{if(!signal.aborted)o.town?.dogs?.groom19?.(spa)}))return;
   if(inspect&&open?.el?.isConnected)spaPending=spa;
   else o.town?.dogs?.groom19?.(spa)
  }});
  try{if(localStorage.getItem(memory+shop)===id)saveOrder(shop,null)}catch{}
  invalid(meId);pending.add(meId);
  load([meId]).then(()=>{if(!signal.aborted&&pending.has(meId))refresh=0});
 }
 const receiptRows128=lines=>lines.map(i=>({...entry[i.sku],...i,original44:i.color,color:valid44(i.dye44)?i.dye44:i.color}));
 function restore(r){
  if(signal.aborted||!r?.ok||!r.id||!Object.hasOwn(stores,r.shop)||!r.cart?.length||!Number.isInteger(r.paid)||r.paid<=0)return false;
  const {id,shop}=r;
  if(delivered.has(id)){
   if(shown.has(id))presented(id);
   return true
  }
  const paid=receiptRows128(r.cart);
  if(paid.some(i=>i.shop!==shop||!/^#[a-f0-9]{6}$/i.test(i.color)))return false;
  // Use the historical paid total even if a catalog price has changed.
  if(orders[shop]?.id===id)orders[shop].done(r);
  else success(shop,id,paid,r.paid,tokens[shop]!==id);
  return true
 }
 async function recover(shop,id){
  if(!id||signal.aborted)return false;
  try{
   const {data:r}=await rpc('bw_shop19_status',{p_request:id});
   return r?.shop===shop&&r.id===id&&restore(r)
  }catch{return false}
 }
 async function reconcile(){
  if(checking||signal.aborted)return;
  checking=true;nextInbox=Infinity;feedback.resume();
  try{
   const {data:receipts,error}=await rpc('bw_receipts20',{});
   if(signal.aborted)return;
   if(error||!Array.isArray(receipts))throw Error('No receipt list');
   if(!ready()||document.hidden){nextInbox=clock+1;return}
   for(const r of receipts)restore(r);
   if(receipts.length>=16)nextInbox=clock+10
  }catch{nextInbox=clock+45}
  finally{checking=false}
 }
 // The room accepts one appearance hint per 550 ms. Always deliver the
 // last saved change in a burst. Only the list RPC supplies inventory.
 let after723=0,timer723=0,offline723=false;
 function announce723(){
  if(signal.aborted||timer723)return;
  const wait=after723-performance.now();
  if(wait>0){timer723=setTimeout(()=>{timer723=0;announce723()},wait);return}
  after723=performance.now()+850;
  offline723=send({t:'shop17',op:'look'})===false
 }
 signal.addEventListener('abort',()=>clearTimeout(timer723),{once:true});
 const recheck=()=>{
  if(signal.aborted)return;
  nextInbox=0;
  // A reconnect may keep the same peer objects while missing room events.
  for(const id of [meId,...others.keys()]){invalid(id);pending.add(id)}
  refresh=0;
  if(offline723)announce723()
 };
 window.addEventListener('online',recheck,{signal});
 window.addEventListener('pageshow',recheck,{signal});
 const redraw41=new Set(),shown723=new Map();
 // Peer rows arrive in a single batch. Admit new rigs one by one instead of
 // piling every first-time fit and shader compile onto the next animation frame.
 const firstFits124=new Set();
 let busy124=false;
 function nextFit124(){
  if(signal.aborted||busy124||!firstFits124.size)return;
  busy124=true;
  const run=()=>{
   if(signal.aborted)return;
   const id=firstFits124.values().next().value;
   firstFits124.delete(id);
   const actor=others.get(id);
   const advance=()=>{busy124=false;nextFit124()};
   if(!actor||actor.model||actor.lookJob702||shown723.get(id)?.owner!==actor)return advance();
   // Yield the queue if the first person's files are slow to arrive.
   let timer;
   const gate=new Promise(done=>{timer=setTimeout(done,600)});
   Promise.race([Promise.resolve().then(()=>attach(actor,{})),gate]).catch(()=>{}).then(()=>{
    clearTimeout(timer);advance()
   })
  };
  if(globalThis.requestIdleCallback)requestIdleCallback(run,{timeout:220});
  else requestAnimationFrame(()=>setTimeout(run,0))
 }
 const rows=id=>(data.get(id)||empty).filter(r=>!expired(r));
 const owner723=id=>id===meId?player:others.get(id);
 const gear=id=>shown723.get(id)?.owner===owner723(id)?data.get(id)?.filter(r=>r.worn&&!expired(r))||empty:empty;
 function apply(id,list,changed=false){
  const next=gearRows124(id,list);
  if(id===meId)for(const row of next)if(read39.has(stamp39(row)))row.unread=false;
  data.set(id,next);
  syncLook723(id,next,changed);
  if(id===meId)feedback.update(next);
  if(id===meId)document.dispatchEvent(new CustomEvent('bw:store24'))
 }
 function syncLook723(id,next,changed=false){
  // Compare what was actually displayed. An expired rental is already
  // absent from gear(id) when the removal frame is due.
  const prior=shown723.get(id),owner=owner723(id);
  const worn=next.filter(r=>r.worn&&!expired(r));
  const look=shop=>worn.filter(r=>r.shop===shop).map(r=>rowKey(r)+':'+r.color+(r.trim115||'')+(r.sole115||'')).sort().join('|');
  const city=look('city'),paws=look('paws');
  const until=worn.reduce((t,r)=>Math.min(t,r.until||Infinity),Infinity);
  shown723.set(id,{owner,city,paws,until});
  const before=prior?.owner===owner?prior.city:'',dogs=prior?.owner===owner?prior.paws:'';
  if(id===meId&&(changed||prior)&&(before!==city||dogs!==paws))announce723();
  // A pitched tent is owned but never worn. Also verify it after a resale.
  const camp=id===meId&&o.town?.dogs?.tent41;
  if(dogs!==paws||camp&&!next.some(r=>same44(r,camp)&&r.color===camp.color))o.town?.dogs?.gear20?.(id);
  // Paint the confirmed receipt before building a potentially expensive rig.
  // Merge simultaneous wardrobe changes and ignore unrelated badge updates.
  if((before!==city||id!==meId&&prior?.owner!==owner)&&!redraw41.has(id)){
   redraw41.add(id);
   requestAnimationFrame(()=>setTimeout(()=>{
    redraw41.delete(id);
    if(signal.aborted)return;
    const actor=id===meId?player:others.get(id);
    if(actor&&id!==meId&&!actor.model&&!actor.lookJob702){
     firstFits124.add(id);nextFit124()
    }else if(actor)attach(actor,{}).catch(()=>{})
   },0))
  }
 }
 const invalid=id=>revision.set(id,(revision.get(id)||0)+1);
 async function load(ids){
  ids=ids.filter(id=>id&&id.length===36&&(!loading.has(id)));
  if(!ids.length)return;
  const versions=ids.map(id=>revision.get(id)||0),owners=ids.map(owner723);
  ids.forEach(id=>loading.add(id));
  try{
   const {data:result,error}=await rpc('bw_shop17_list',{p_people:ids});
   if(signal.aborted||error||!Array.isArray(result))return;
   ids.forEach((id,i)=>{
    if((revision.get(id)||0)!==versions[i]||!owners[i]||owner723(id)!==owners[i])return;
    pending.delete(id);apply(id,result);

   })
  }catch{}finally{ids.forEach(id=>loading.delete(id))}
 }
 function sheet(shop,title,body,close){
  const w=openWin({title,cls:'boutique17',node:body,onClose:()=>{if(open===w)open=null;close?.();if(spaPending)queueMicrotask(()=>{if(!open&&spaPending&&!signal.aborted){o.town?.dogs?.groom19?.(spaPending);spaPending=null}})}});
  if(!w)return w;
  w.el.classList.toggle('pet128',shop==='paws');
  const wallet=make('div',null,'wallet128'),balance=make('strong','…');
  wallet.append(make('span','Your balance'),balance);
  w.el.querySelector('header').after(wallet);
  let shown;
  w.refreshWallet128=()=>{
   const n=window.bwShopTickets128?.();
   if(shown!==n&&Number.isSafeInteger(n)){shown=n;balance.textContent=money(n)}
  };
  w.refreshWallet128();open=w;return w
 }
 function rowCard(row,subtitle,b,pics){
  const node=make('div',null,'card17'),i=make('i'),n=make('div');
  i.style.setProperty('--dye',row.color);n.append(make('b',row.name),make('small',subtitle));
  if(pics){
   const thumb=make('figure',null,'photo26');pics.push([row,thumb]);node.append(thumb)
  }else node.append(i);
  if(window.bw70?.blocked(row))n.append(make('small',window.bw70.notice,'bw70note'));
  node.append(n,b);return node
 }
 function inside(shop){return Math.abs(m.x-stores[shop].x)<5.06&&m.z< -28.46&&m.z> -44.54&&Math.abs(m.y)<.4}
 async function equip(row,on){
  if(on&&window.bw70?.blocked(row))throw Error(window.bw70.notice+('. You can wear it when it’s ready.'));
  if(on&&row.trail37==='tent')throw Error('Place your tent from Animal.');
  if(on&&row.slot==='keychain'&&!pending.has(meId)&&!gear(meId).some(r=>r.shop==='city'&&r.slot==='back'))
   throw Error('Equip a City N Surf bag before attaching a keychain.');
  const {data:d,error}=await rpc('bw_shop17_wear',{p_sku:row.sku,p_color:origin44(row),p_on:on});
  if(error||!d?.ok||!Array.isArray(d.items))throw Error(d?.message||d?.reason||'Could not save that change.');
  if(signal.aborted)return [];
  if(row.shop==='city'&&window.bwOutfit105?.(meId,d,true))return gear(meId);
  invalid(meId);pending.delete(meId);apply(meId,d.items,true);return gear(meId)
 }
 
 // A purchase key never changes. Only the displayed shade flows into mesh
 // builders. Recolor, wear, badges and resale all select the original copy.
 const origin44=r=>r.original44||r.color;
 const eligible44=r=>!!r&&['paws','city'].includes(r.shop)&&r.slot!=='groom'&&r.until==null;
 const same44=(a,b)=>!!a&&!!b&&a.sku===b.sku&&origin44(a)===origin44(b);
 const changing44=new Set();
 async function recolor44(row,color,zones={}){
  const err='Reopen this item to refresh your gear.';
  if(signal.aborted||!eligible44(row)||!valid44(color)||!Number.isFinite(row.gained))throw Error(err);
  const key=stamp39(row);
  if(changing44.has(key))throw Error('Already saving this color.');
  const current=rows(meId).find(v=>stamp39(v)===key);
  if(!current||current.color!==row.color&&current.color!==color)throw Error(err);
  changing44.add(key);
  const serial=revision.get(meId)||0;
  try{
   const {data:out,error}=await rpc(row.last115?'bw_recolor115':'bw_recolor44',{p_sku:row.sku,p_color:origin44(row),
     ...(row.last115?{p_trim:zones.trim115,p_sole:zones.sole115,p_oldtrim:row.trim115,p_oldsole:row.sole115}:{}),
     p_stamp:Math.floor(row.gained),p_expected:row.color,p_dye:color});
   if(signal.aborted)throw Error(err);
   if(error||!out?.ok||!Array.isArray(out.items))throw Error(out?.reason||out?.message||'Could not verify this color. Try again.');
   if((revision.get(meId)||0)!==serial)throw Error(err);
   invalid(meId);pending.delete(meId);apply(meId,out.items,true);
   const next=rows(meId).find(r=>stamp39(r)===key);
   if(!next||!sameDye115(next,color,zones))throw Error(err);
   return next
  }catch(e){
   // A lost response may have committed. Reload, never buy again.
   if(!signal.aborted){invalid(meId);pending.add(meId);refresh=0}
   throw e
  }finally{changing44.delete(key)}
 }
 function edit44(host,row,{preview,lock,live,done}){
  const pane=make('div',null,'s17 color44'),choice=make('div',null,'choice19');
  const status=make('p');status.role='status';
  const title=make('b',row.name,'itemName44'),fee=make('small','Owned · Free color changes','fee44');
  let busy=false,draft=row.color,zones={};
  const open=()=>pane.isConnected&&live()&&!signal.aborted;
  const save=button('Save color',async()=>{
   if(!open()||busy||sameDye115(row,draft,zones))return;
   busy=true;lock(true);pane.inert=true;status.textContent='Saving color…';
   let result;
   try{result=await recolor44(row,draft,zones)}
   catch(e){if(open())status.textContent=e?.message||'Couldn’t save. Try again.'}
   finally{lock(false);busy=false;pane.inert=false}
   if(open()&&result)done(result);
   else if(open())save.focus({preventScroll:true})
  },'save44');
  const cancel=button('Cancel',()=>{if(!busy&&open())done(null)},'nav148-cancel');
  const storeShade=entry[row.sku]?.color||row.color;
  function palette(color){
   choice.replaceChildren();
   dyePicker115(choice,{...row,color:storeShade},{...row,color},(next,z={})=>{
    zones=z;draft=next;status.textContent='';save.disabled=sameDye115(row,next,zones);
    preview(next,zones)
   })
  }
  const original=button('Store color',()=>{if(!busy&&open())palette(storeShade)},'restore44');
  original.style.setProperty('--origin',storeShade);
  const actions=make('div',null,'actions44');actions.append(cancel,save);
  pane.append(title,fee,choice,original,status,actions);host.replaceChildren(pane);
  palette(row.color);
  const first=choice.querySelector('[aria-pressed=true]')||choice.querySelector('button');
  first?.focus({preventScroll:true});
  return pane
 }
 const rowKey=i=>i.sku+':'+origin44(i);
 // A delayed list/wear response can contain the previous unread state.
 // Match the acquisition too, so replacing an item never inherits its badge state.
 const read39=new Set(),queue39=new Map();
 const stamp39=r=>rowKey(r)+':'+Math.floor(r.gained);
 let sending39=false,flush39=0,backoff39=500;
 function seen24(row){
  if(signal.aborted||!Number.isFinite(row.gained))return;
  const id=stamp39(row),current=rows(meId).find(r=>stamp39(r)===id);
  if(!current)return;
  row.unread=current.unread=false;feedback.update(rows(meId));
  if(read39.has(id))return;
  read39.add(id);
  queue39.set(id,{sku:row.sku,color:origin44(row),stamp:Math.floor(row.gained)});
  if(!sending39&&!flush39)flush39=setTimeout(send39,0)
 }
 async function send39(){
  clearTimeout(flush39);flush39=0;
  if(signal.aborted||sending39||!queue39.size)return;
  const batch=[...queue39].slice(0,64);
  sending39=true;
  let failed=false;
  try{
   const {data,error}=await rpc('bw_shop19_seen',{p_items:batch.map(([,mark])=>mark)});
   if(error||data!==true)throw Error('Unconfirmed badge update');
   for(const [id] of batch)queue39.delete(id);
   backoff39=500
  }catch{failed=true}
  finally{
   sending39=false;
   if(queue39.size&&!signal.aborted)flush39=setTimeout(send39,failed?(backoff39=Math.min(60000,backoff39*2)):0)
  }
 }
 window.addEventListener('online',send39,{signal});
 window.addEventListener('pagehide',send39,{signal});
 signal.addEventListener('abort',()=>clearTimeout(flush39),{once:true});
 // Backpack and both fitting rooms use the same per-account street stock.
 function inventory(shop='city'){
  if(signal.aborted)return;
  open?.close();
  globalThis.BWBag?.view19?.('Gear',null,null,shop);
 }
 const pack43={
  edit44,eligible44,same44,
  ready:()=>!signal.aborted&&data.has(meId)&&!pending.has(meId),
  retry:()=>{if(!signal.aborted){pending.add(meId);load([meId])}},
  cart:shop=>inside(shop)&&carts[shop].length?()=>cart(shop):null,
  preview(stage,row){
   const view=inspect19(stage,kit,row,o,()=>gear(meId));
   let trying=false,color=row.color,zones={};
   if(!window.bw70?.blocked(row)&&row.trail37!=='tent'&&row.slot!=='groom'){
    const toggle=button('Try it on',()=>{
     trying=!trying;toggle.setAttribute('aria-pressed',String(trying));
     toggle.textContent=trying?'View item':'Try it on';view.dye(color,trying,[],zones)
    },'try19');
    toggle.setAttribute('aria-pressed','false');stage.append(toggle)
   }
   view.dye(row.color);
   return {stop:()=>view.end(),dye44:(next,z={})=>{color=next;zones=z;view.dye(color,trying,[],zones)}}
  }
 };
 function browseButton(p){
  const shop=p?.shop||'city';
  return button('Browse '+stores[shop].name,()=>catalog(savedView41[shop]||{shop}),'browse26 active')
 }
 function catalog(state){
  const shop=state.shop;
  openCatalog33({shop,kit,button,make,sheet,items:carts[shop],inspect:(p,back)=>item(p,back),
   cart,money,remember:state=>savedView41[shop]=state,owned:sku=>rows(meId).some(r=>r.sku===sku)},state)
 }
 function fittingRoom(){
  const node=make('div',null,'s17'),stage=make('figure',null,'turntable'),items=carts.city.filter(i=>!window.bw70?.blocked(i));
  const help=make('p',items.length?'Preview the pieces in your cart together. The latest choice for each slot takes priority.':'See your current look here. Add a piece to your cart to try it on with your outfit.');
  if(items.length!==carts.city.length){
   help.textContent=window.bw70.notice+'. '+(items.length?'Only compatible pieces appear here.':'You can try these items on when they’re ready.');
   help.classList.add('bw70note')
  }
  let model,trying=!!items.length;
  const toggle=button('My outfit',()=>{trying=!trying;render()},'active');
  node.append(stage,help,strip(button('Close',()=>w.close()),browseButton(),button('My Character',()=>{w.close();window.BW6?.avatar()}),...(items.length?[toggle]:[])));
  const w=sheet('city','Fitting room',node,()=>model?.end());if(!w)return;
  model=inspect19(stage,kit,{shop:'city',mirror:true},o,()=>gear(meId));
  function render(){toggle.textContent=trying?'Show saved outfit':'Try on cart';model.dye('',true,trying?items:[])}
  render()
 }
 function item(p,back){
  const shop=p.shop,items=carts[shop],node=make('div',null,'s17 inspect19'+(shop==='city'?' city':'')),info=make('p'),stage=make('figure',null,'turntable');
  const choice=make('div',null,'choice19');
  const copies=rows(meId).filter(r=>r.sku===p.sku&&eligible44(r));
  let owned=copies.find(r=>r.worn)||copies[0];
  let model,trying=false,current=owned?.color||p.color,zones={};
  info.role='status';
  const recolor=button('Save color · Free',async()=>{
   if(!owned||!valid44(current)||orders[shop])return;
   if(sameDye115(owned,current,zones)){info.textContent='You already own this color.';return}
   buy.disabled=recolor.disabled=choice.inert=true;info.textContent='Saving color…';
   try{owned=await recolor44(owned,current,zones);info.textContent='Color saved.'}
   catch(e){info.textContent=e.message||'Could not save this color.'}
   finally{choice.inert=buy.disabled=recolor.disabled=false}
  },'recolor128');
  const buy=button('Add to Cart',()=>{
   const color=current;
   if(orders[shop]){info.textContent='Checkout in progress.';return}
   if(!valid44(color))return;
   if(p.slot==='groom'&&rows(meId).some(t=>t.slot==='groom')){info.textContent='A treatment is active. Check its timer under Backpack.';return}
   if(items.length>=16){info.textContent='The cart holds 16 items.';return}
   const row={...p,color,...zones};
   if(p.slot==='groom'&&items.some(i=>i.slot==='groom'))items[items.findIndex(i=>i.slot==='groom')]=row;
   else items.push(row);
   delete tokens[shop];
   if(back)return catalog({...back,notice:p.name+' added to cart'});
   w.close();notice(p.name+' added · '+items.length+' in cart · '+money(items.reduce((a,b)=>a+b.price,0)))
  },'gold');
  const goBack=()=>catalog(back||savedView41[shop]||{shop});
  const back122=button('Back',goBack,'back122');back122.dataset.return148='';
  const actions=make('div',null,'purchase122');
  actions.append(button('Cart ('+items.length+')',()=>cart(shop)),buy);
  const offer=featuredSets33[p.sku];
  const hint=make('p',(p.trail37==='tent'?'Place this tent outdoors. Choose Use in Animal or Backpack to set it up.':p.trail37==='bumper'&&p.kind33==='rope'?'Equip in Toys & Fetch for Tug-of-War or Fetch.':p.trail37&&use37[p.slot]?use37[p.slot]:offer?'Sold as one set · '+offer.pieces.join(' + ')+'.':p.slot==='keychain'?'Clips onto your equipped bag. The preview uses a sample bag if needed. Bag sold separately.':p.area26==='wetsuit'?'Full-body surf suit · uses the outfit slot in Sets & Wetsuits.':p.slot==='apparel'&&[1,4,9,10,11,12].includes(p.style33)?'Built-in leash ring. Wear this jacket over your harness. Remove it to use the harness again.':p.cloth36&&p.slot==='set'?'Wear as a single outfit.':p.area26==='dresses'?'A coordinated top and skirt worn together.':(p.kind33||p.sku)==='rope'?'Equip in hand to play Tug-of-War.':desc[p.slot]||'Choose a shade and check out in your cart.'),'inspectBar19');
  const fit=shop==='city'?(window.bw70?.unisex731?.('city',p.sku)?'Unisex':
    window.bwFits22?.label('city',p.sku)||({male:'Men',female:'Women'})[p.fit26]||'Unisex'):'';
  if(owned)hint.textContent='Save a free color change or buy another copy.'+(copies.length>1?' Edit individual copies in Backpack.':'');
  if(window.bw70?.blocked(p)){hint.textContent=window.bw70.notice+('. You can wear it when it’s ready.');hint.classList.add('bw70note')}
  const image=make('div',null,'image122'),controls=make('div',null,'controls122');
  image.append(stage,controls,make('p','Drag to spin · Pinch, scroll or use the right stick to zoom.','drag122'));
  const details=make('div',null,'details122'),title=make('div',null,'title122');
  const name=make('div',null,'name122');name.append(make('h3',p.name));
  if(fit)name.append(make('span',fit,'fit122'));
  if(owned)name.append(make('span','Owned','fit122'));
  title.append(name,make('b',money(p.price),'price'));
  details.append(title,choice,hint,...(owned?[recolor]:[]),info,actions);
  node.append(image,details);
  const w=sheet(shop,stores[shop].name,node,()=>model?.end());if(!w)return;
  w.el.classList.add('product122',shop==='city'?'surf122':'paws122');
  const header=w.el.querySelector('header'),heading=header.querySelector('h2');
  const brand=make('div',null,'brand122');
  heading.before(brand);brand.append(heading,make('span',productCategory122(p)));
  header.prepend(back122);
  model=inspect19(stage,kit,p,o,()=>gear(meId));
  if(!window.bw70?.blocked(p)&&p.trail37!=='tent'&&p.slot!=='groom'){
   const toggle=button('Try It On',()=>{
    trying=!trying;toggle.setAttribute('aria-pressed',String(trying));toggle.textContent=trying?'View item':'Try It On';model.dye(current,trying,[],zones)
   },'try19');toggle.setAttribute('aria-pressed','false');controls.prepend(toggle)
  }
  dyePicker115(choice,p,owned||p,(color,z={})=>{zones=z;current=color;info.textContent='';model.dye(color,trying,[],zones)})
 }
 function cart(shop,review=false){
  if(orders[shop])return notice('Checkout is still in progress.');
  const items=carts[shop],node=make('div',null,'s17 basket128'),list=make('div',null,'lines128'),status=make('p');
  list.dataset.padScroll='';status.role='status';
  const w=sheet(shop,review?'Review order':'Cart',node);if(!w)return;
  w.el.classList.add('checkout128');
  const head=w.el.querySelector('header'),keep=button('← Back',()=>review?cart(shop):catalog(savedView41[shop]||{shop}));
  keep.dataset.return148='';head.prepend(keep);head.querySelector('h2').prepend(make('small',stores[shop].name));
  const footer=make('div',null,'sum128'),amount=make('div'),label=make('small'),cost=make('strong');
  amount.append(label,cost);
  let total=0;
  function refreshTotal(){
   total=items.reduce((sum,row)=>sum+row.price,0);
   label.textContent='Total · '+items.length+(items.length===1?' item':' items');cost.textContent=money(total);
   pay.disabled=!items.length||!!orders[shop];
   list.querySelectorAll('[data-add]').forEach(b=>b.disabled=items.length>=16);
   if(!review)status.textContent=items.length===16?'Your cart holds up to 16 items.':''
  }
  // Group identical finishes for display only. Every unit has its own
  // receipt line, inventory identity and color zones.
  const groups=new Map(),pics=[];
  for(const row of items){
   const key=JSON.stringify([row.sku,row.color,row.trim115,row.sole115]);
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(row)
  }
  const empty=()=>list.append(make('p','Your cart is empty. Go back to choose a style.'));
  for(const group of groups.values()){
   const row=group[0],actions=make('div',null,'qty128'),line=rowCard(row,'',actions,pics);
   const sub=line.querySelector('small'),count=make('b'),step=make('div',null,'step128');
   count.ariaLive='polite';
   const single=row.slot==='groom';
   function update(){
    sub.textContent=colorName(row.color)+' · '+money(row.price)+(group.length>1?' each':'');
    count.textContent=(review||single?'Qty ':'')+group.length;
    minus.disabled=group.length<=1;
    if(review)actions.lastChild.textContent=money(row.price*group.length)
   }
   function change(delta){
    if(review||orders[shop]||delta>0&&(single||items.length>=16)||delta===-1&&group.length<=1)return;
    if(delta>0){const copy={...row};items.push(copy);group.push(copy)}
    else{
     const n=delta<0?1:group.length;
     for(let j=0;j<n;j++)items.splice(items.indexOf(group.pop()),1)
    }
    delete tokens[shop];refreshTotal();
    if(group.length){
     update();
     if(delta>0&&plus.disabled)minus.focus({preventScroll:true});
     if(delta<0&&minus.disabled)plus.focus({preventScroll:true})
    }else{
     const next=line.nextElementSibling||line.previousElementSibling;
     line.remove();if(!items.length)empty();
     (next?.querySelector('button')||keep).focus({preventScroll:true})
    }
   }
   const minus=button('−',()=>change(-1)),plus=button('+',()=>change(1)),remove=button('Remove',()=>change(0),'remove128');
   plus.dataset.add='';plus.ariaLabel='Add one '+row.name;minus.ariaLabel='Subtract one '+row.name;
   remove.ariaLabel='Remove '+row.name;
   if(review)actions.append(count,make('strong'));
   else{
    if(single)step.append(count);else step.append(minus,count,plus);
    actions.append(remove,step)
   }
   update();list.append(line)
  }
  if(pics.length)cards19(kit,pics);
  if(!items.length)empty();
  if(review&&items.some(row=>window.bw70?.blocked(row)))status.textContent=window.bw70.notice+'. Some items can’t be worn yet.';
  const pay=button(review?'Buy':'Checkout',async()=>{
   if(pay.disabled||orders[shop]||!items.length)return;
   if(!inside(shop)){status.textContent='Step inside '+stores[shop].name+' to check out.';return}
   if(globalThis.BWActivities?.deny(shop,notice))return;
   if(!review)return cart(shop,true);
   const id=tokens[shop]??=crypto.randomUUID();
   const done=(msg)=>{
    if(orders[shop]?.id!==id)return;
    clearTimeout(orders[shop].check);clearTimeout(orders[shop].deadline);delete orders[shop];
    if(msg.ok){
     success(shop,id,Array.isArray(msg.cart)&&msg.cart.length===items.length?receiptRows128(msg.cart):items,total)
    }else{
     if(!msg.message||/confirm payment/i.test(msg.message))setTimeout(()=>{if(!signal.aborted)recover(shop,id)},1200);
     const text=msg.message||'Check your gear before retrying this cart.';
     if(open===w){status.textContent=text;pay.disabled=keep.disabled=false;list.querySelectorAll('button').forEach(b=>b.disabled=false)}else notice(text)
    }
   };
   const dyes=items.filter(p=>p.last115).map(({sku,color,trim115,sole115})=>({sku,color,trim115,sole115}));
   // Stage only cosmetic data. The original room proof, ticket total and
   // replay key are still verified by the existing checkout transaction.
   if(dyes.length){
    if(pay.disabled)return;
    pay.disabled=keep.disabled=true;list.inert=true;status.textContent='Saving your colors…';
    let ok=false;
    try{const {data,error}=await rpc('bw_palette115',{p_request:id,p_dyes:dyes});ok=!error&&data===true}catch{}
    list.inert=false;pay.disabled=keep.disabled=false;
    if(signal.aborted||open!==w||orders[shop]||tokens[shop]!==id)return;
    if(!ok||!inside(shop)){status.textContent='Couldn’t confirm your colors. Try again at checkout.';return}
   }
   saveOrder(shop,id);
   orders[shop]={id,done,check:setTimeout(()=>recover(shop,id),2300),deadline:setTimeout(async()=>{
    if(!await Promise.race([recover(shop,id),new Promise(r=>setTimeout(()=>r(false),5000))]))done({})
   },15000)};
   status.textContent='Checking out…';pay.disabled=keep.disabled=true;
   list.querySelectorAll('button').forEach(b=>b.disabled=true);
   if(!send({t:'shop17',op:'pay',shop,id,total,cart:items.map(({sku,color})=>({sku,color}))}))done({message:'Reconnect to check out.'})
  },'gold');
  pay.dataset.primary654='';footer.append(amount,pay);node.append(list,status,footer);refreshTotal()
 }
 function show(p){
  if(!p||!inside(p.shop)||!ready())return false;
  if(globalThis.BWActivities?.deny(p.shop,notice))return true;
  if(orders[p.shop]){notice('Checkout is in progress.');return true}
  document.exitPointerLock?.();
  if(p.mirror)fittingRoom();
  else if(p.shop==='city'&&p.department==='featured'){
   // Both a ray hit and a proximity action identify exactly one mannequin.
   const target=p.view691||entry[p.sku];
   item(target,{shop:p.shop,department:'all',section:p.department,sku:target.sku})
  }
  else if(p.shop==='city'){
   // Every shelf opens the whole head-to-toe catalog at its own department.
   catalog({shop:p.shop,department:'all',section:p.department})
  }
  else if(p.view691)item(p.view691,{shop:p.shop,department:p.department,sku:p.view691.sku});
  else catalog(p);
  return true
 }
 function ask(){return show(find())}
 // A department is still browsable between products. For visible stock,
 // use the same on-screen target for the label, the key and a shelf tap.
 const point691=new T.Vector3();
 function displayAt(p,u=0,v=0,tap=false){
  const points=displayPoints691.get(p);
  if(!points?.length)return p;
  const P=cam.projectionMatrix.elements,W=cam.matrixWorld.elements;
  const peg=p.shop==='paws'&&Math.abs(p.x-stores.paws.x)<3;
  let sku,best=Infinity;
  for(const q of points){
   if(peg&&(q.x-p.x)*(m.x-p.x)<0)continue;
   if(!tap&&(q.x-m.x)*W[8]+(q.z-m.z)*W[10]>=0)continue;
   point691.set(q.x,q.y,q.z).applyMatrix4(cam.matrixWorldInverse);
   if(point691.z>=-.03)continue;
   const x=point691.x*P[0]/-point691.z,y=point691.y*P[5]/-point691.z;
   if(Math.abs(x)>1||Math.abs(y)>1)continue;
   const d=((x-u)*cam.aspect)**2+(y-v)**2-.00005*point691.z;
   if(d<best){best=d;sku=q.sku}
  }
  return sku?{shop:p.shop,department:p.department,view691:entry[sku],score691:best}:p
 }
 function find(){
  if(m.z> -28.46||!ready()||trainer149.near(m,2.16,2.93))return null;
  let best=null,focused=null,d=Infinity;
  for(const p of stock){
   if(!inside(p.shop))continue;
   const range=gap33(p,m);
   if(range>1.35)continue;
   const seen=displayAt(p);
   if(seen.view691&&(!focused||seen.score691<focused.score691))focused=seen;
   const score=range+.02*Math.hypot(m.x-p.x,m.z-p.z);
   if(score<d){d=score;best=p}
  }
  return best?.mirror?best:focused||best
 }
 // Analytic hit test against padded display volumes in view space. Keep swipes for orbiting.
 function click(e){
  if(!press||press.id!==e.pointerId)return;
  const t=press;press=null;
  if(t.drag||performance.now()-t.at>600||Math.hypot(e.clientX-t.x,e.clientY-t.y)>8||!ready())return;
  const rect=canvas.getBoundingClientRect(),locked=document.pointerLockElement===canvas;
  const u=locked?0:(e.clientX-rect.left)/rect.width*2-1,v=locked?0:1-(e.clientY-rect.top)/rect.height*2;
  const a=Math.tan(cam.fov*Math.PI/360),dir=new T.Vector3(u*a*cam.aspect,v*a,-1).normalize().applyQuaternion(cam.quaternion);
  const eye=cam.position;
  let dist=Infinity,choice=null;
  for(const p of stock){
   if(!inside(p.shop))continue;
   const h=p.slot==='back'?.64:p.shop==='paws'?.81:p.slot==='set'?1.95:1.93;
   const d=p.slot==='set'?.46:p.shop==='paws'?.56:.41;
   const [height,dx,dz]=p.hit19||[h,d,d];
   const axes=[[p.x,dx],[p.y+height*.5,height*.5],[p.z,dz]];
   let lo=0,hi=dist;
   for(const [i,[mid,r]] of axes.entries()){
    const k='xyz'[i],n=dir[k]||1e-8,r0=(mid-r-eye[k])/n,r1=(mid+r-eye[k])/n;
    lo=Math.max(lo,Math.min(r0,r1));hi=Math.min(hi,Math.max(r0,r1))
   }
   if(lo<=hi&&lo<dist){dist=lo;choice=p}
  }
  if(choice){
   e.stopPropagation();
   if(e.pointerType==='touch'){
    // Some browsers send a second compatibility click to the new dialog.
    const stop=ev=>{if(Math.hypot(ev.clientX-e.clientX,ev.clientY-e.clientY)<12){ev.preventDefault();ev.stopImmediatePropagation()}};
    window.addEventListener('click',stop,{capture:true,once:true,signal});
    setTimeout(()=>window.removeEventListener('click',stop,true),385)
   }
   show(displayAt(choice,u,v,true))
  }
 }
 canvas.addEventListener('pointerdown',e=>{if(press){press=null;return}
  if(m.z< -28.46&&e.button===0&&e.isPrimary!==false&&ready())press={x:e.clientX,y:e.clientY,id:e.pointerId,at:performance.now(),distance:0}
 },{signal});
 canvas.addEventListener('pointermove',e=>{
  if(press?.id!==e.pointerId)return;
  press.distance+=Math.abs(e.movementX||0)+Math.abs(e.movementY||0);
  if(press.distance>14||Math.hypot(e.clientX-press.x,e.clientY-press.y)>8)press.drag=true
 },{signal,passive:true});
 canvas.addEventListener('pointercancel',()=>{press=null},{signal});
 canvas.addEventListener('pointerup',click,{signal});
 function receive(msg){
  if(msg.op==='look'&&others.has(msg.id)){
   invalid(msg.id);pending.add(msg.id);refresh=Math.min(refresh,clock+.12)
  }
  if(msg.op==='result'){
   for(const order of Object.values(orders))if(msg.id===order.id)return order.done(msg);
   if(msg.ok&&!delivered.has(msg.id))nextInbox=0
  }
 }
 // Proximity only shows the action and warms a department image. Opening
 // a window requires an explicit button, keyboard, controller or rack tap.
 let rack39=null,warmAt39=0;
 function tick(dt){
  doors(dt);
  clock+=dt;
  open?.refreshWallet128?.();
  if(clock>=nextInbox&&!checking&&!document.hidden&&ready())reconcile();
  if(clock>=refresh){
   if(data.get(meId)?.some(r=>r.unread&&expired(r))){feedback.update(rows(meId));for(const r of data.get(meId))if(expired(r))r.unread=false}
   const ids=[meId,...others.keys()];
   for(const [id,last] of shown723){
    if(!owner723(id)||owner723(id)!==last.owner){
     shown723.delete(id);data.delete(id);revision.delete(id)
    }else if(last.until<=Date.now())syncLook723(id,data.get(id))
   }
   for(const id of ids)if(!data.has(id))pending.add(id);
   for(const id of pending)if(!ids.includes(id))pending.delete(id);
   if(pending.size)load([...pending].slice(0,24));
   refresh=clock+1.3
  }
  const p=find(),key=BWPad.hint('interact','E')||'Tap';
  const rack=!open&&p?.department&&!p.view691?p:null;
  if(rack!==rack39){rack39=rack;warmAt39=clock+.16}
  if(rack&&clock>=warmAt39){warmAt39=Infinity;warmDepartment39(rack.shop,rack.department)}
  const label=!p||open?'':p.mirror?'Fitting room':p.shop==='city'&&p.department==='featured'?'View '+(p.view691||p).name:p.shop==='city'?'View clothes':p.view691?'View '+p.view691.name:'Browse '+p.name;
  if(label!==lastHint){hint.hidden=!label;hintName.textContent=label;lastHint=label}
  if(label&&hintKey.textContent!==key)hintKey.textContent=key
 }
 async function stowToy22(){
  o.town?.dogs?.cancelAim22?.();o.town?.dogs?.cancelTug?.();
  try{
   if(!data.has(meId)){
    const version=revision.get(meId)||0;
    const {data:list,error}=await rpc('bw_shop17_list',{p_people:[meId]});
    if(signal.aborted||version!==(revision.get(meId)||0))return;
    if(error||!Array.isArray(list))throw Error();
    apply(meId,list)
   }
   const held=gear(meId).find(item=>item.slot==='toy');
   if(held)await equip(held,false)
  }catch{
   if(!signal.aborted)notice('Sweeping now. Toy storage could not sync. Check your pet gear when you reconnect.')
  }
 }
 const api={
  // Distinguish a confirmed empty wardrobe from an actor still awaiting rows.
  hasGear124:id=>!!owner723(id)&&shown723.get(id)?.owner===owner723(id),
  require124(id){if(!pending.has(id)){pending.add(id);refresh=0}},
  pack43,
  sold40(list){
   if(signal.aborted||!Array.isArray(list))return;
   invalid(meId);pending.delete(meId);apply(meId,list,true)
  },
  entry26:sku=>entry[sku],
  closet24:()=>rows(meId).filter(r=>r.shop==='city'),
  paws24:()=>rows(meId).filter(r=>r.shop==='paws'),
  equip24:equip,gallery24:pics=>cards19(kit,pics),colorName24:colorName,
  seen24,
  rooms134:doors.rooms134,nearCity691:doors.nearCity691,drawingCity691:doors.drawingCity691,
  recoverCity691(){
   const outside=doors.nearCity691();
   doors.reset691();releasePreviews691();
   hint.hidden=true;lastHint='';press=null;
   if(outside){
    if(open)open.close();
    o.relocate({x:stores.city.x,y:0,z:-26.45,yaw:Math.PI});
    notice('City N Surf needs a moment. You’re outside the door. Try again shortly.',5200)
   }
  },
  stowToy22,feedback,open:inventory,recheck,gear,owns:sku=>rows(meId).some(i=>i.sku===sku),ask,receive,tick};
 if(o.entry124)apply(meId,o.entry124);
 globalThis.bwStreet17=api;
 signal.addEventListener('abort',()=>{if(globalThis.bwStreet17===api)delete globalThis.bwStreet17;css.remove();hint.remove();for(const o of Object.values(orders)){clearTimeout(o.check);clearTimeout(o.deadline)}},{once:true});
 return api
}
