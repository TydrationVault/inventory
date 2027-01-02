// Exact saved design IDs only. Source names do not authorize another slot.
const basic=new Set(["hat:snapback","hat:bucket","hat:tophat","hat:beret","hat:durag","hat:bandana","hat:headband","hat:catears","hat:hardhat","hat:chef","hat:party","hat:santa","hat:propeller","hat:viking","hat:crown","hat:halo"]);
const prizes=new Set(["kitsune-cat-ears","cove-club-cap","stormline-beanie","angler-hat"]);
const named=new Map([
 ["Last Ferry Knit Cap",["hat",null]],
 ["Morning Paper Cap",["hat",null]],
 ["Paper Boat Admiral",["hat",null]],
 ["Sundae Sombrero",["hat",null]],
 ["Tackle Box Bucket",["hat",null]],
 ["Extra Cheese Chef Hat",["hat",null]],
 ["Storm Chaser Headset",["hat",null]],
 ["Fly Agaric Bonnet",["hat",null]],
 ["Jellyfish Bucket Hat",["hat",null]],
 ["Maraschino Beret",["hat",null]],
 ["Sunset Sheriff Stetson",["hat",null]],
 ["All Aboard Cap",["hat",null]],
 ["Break Point Visor",["hat",null]],
 ["Signal Buoy Beanie",["hat",null]],
 ["Bass Bin Earmuffs",["head",null]],
 ["Perfect Game Hairpins",["head",null]],
 ["Thunder Headphones",["head",null]],
 ["Popcorn Panic",["hat",null]],
 ["The Fry Heist",["hat",null]],
 ["Frost Festival Crown",["hat",null]],
 ["Ghost Captain Tricorn",["hat",null]],
 ["Pina Colada Fedora",["hat",null]],
 ["Tiny Frog Friend",["hat",null]],
 ["The Lighthouse Is Occupied",["hat",null]],
 ["The Moon Has Visitors",["head",null]],
 ["Sunwing Diadem",["hat",null]],
 ["Kitsune Cat Ears",["hat","kitsune-cat-ears"]],
 ["Cove Club Cap",["hat","cove-club-cap"]],
 ["Stormline Beanie",["hat","stormline-beanie"]],
 ["Angler Hat",["hat","angler-hat"]]
]);
export function accessoryFit158(kind,key){
 return kind==='prize'?prizes.has(key):kind==='vault'?named.get(key)?.[1]===null:basic.has(kind+':'+key)
}
export function accessoryRow158(row){
 if(!row||row.shop==='city')return false;
 if(row.basic24)return basic.has(row.slot+':'+row.basic24);
 const item=named.get(row.name);
 return !!item&&row.slot===item[0]&&(!row.key||row.key===item[1])
}
