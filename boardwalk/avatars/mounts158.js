// Authored Vault and starter mounts, selected by exact slot and name.
const instruments=new Map([
 ["Arcade Entry Band",["N011","bracelet"]],
 ["Low Tide Bangle",["N012","bracelet"]],
 ["Dock Ring Hoops",["N014","earrings"]],
 ["Lemon Studs",["N015","earrings"]],
 ["Tiny Tool Belt",["N056","bracelet"]],
 ["Bait Shop Pair",["N057","earrings"]],
 ["Twin Kites",["N058","earrings"]],
 ["Last Ferry Watch",["N146","watch"]],
 ["Circuit Breaker Cuff",["P016","bracelet"]],
 ["Neon Needle Studs",["P021","earrings"]],
 ["Depth Charge Watch",["P061","watch"]],
 ["Lap Leader Stopwatch",["P062","watch"]],
 ["Sapphire Hoops",["P065","earrings"]],
 ["High Striker",["P077","bracelet"]],
 ["Ticket Eater",["P078","bracelet"]],
 ["Match Point",["P079","earrings"]],
 ["Five More Minutes",["P093","watch"]],
 ["Rip Current Roulette",["P094","watch"]],
 ["Golden Trident Earrings",["P099","earrings"]],
 ["The Great Pearl Escape",["P124","bracelet"]],
 ["The Sun and Its Stand-In",["P125","earrings"]],
 ["Borrowed Timepiece",["P132","watch"]]
]);
const frames=new Map([
 ["square",["glasses/square","glasses"]],
 ["rect",["glasses/rect","glasses"]],
 ["rimless",["glasses/rimless","glasses"]],
 ["catseye",["glasses/catseye","glasses"]],
 ["sport",["glasses/sport","glasses"]],
 ["ski",["glasses/ski","glasses"]],
 ["threed",["glasses/threed","glasses"]],
 ["monocle",["glasses/monocle","glasses"]],
 ["heart",["glasses/heart","glasses"]],
 ["Lemonade Shades",["N017","glasses"]],
 ["Celery Stick Frames",["N059","glasses"]],
 ["Crab Cam Specs",["N060","glasses"]],
 ["Gold Doubloon Monocle",["N091","glasses"]],
 ["Port and Starboard Specs",["N140","glasses"]],
 ["Pool Hall Aviators",["P025","glasses"]],
 ["Sunset Matinee",["P081","glasses"]],
 ["Wiper Blades",["P082","glasses"]],
 ["Deep Disco Visor",["P100","glasses"]],
 ["Gold-Rim Aviators",["P101","glasses"]],
 ["Sugar Heart Shades",["P102","glasses"]],
 ["Twin Tunnels of Love",["P126","glasses"]],
 ["Black Hole Shades",["P137","glasses"]]
]);
export function instrument158(slot,name){
 const r=instruments.get(name);
 return r?.[1]===slot?r[0]:null
}
export function lens158(name,worn){
 const sku=frames.get(name)?.[0];
 return sku&&!!worn!==sku.startsWith('glasses/')?sku:null
}
