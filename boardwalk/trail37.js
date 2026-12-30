// Receipt IDs stay independent of the animated or imported model.
export const sections37=[
 ['collar','Dog Collars'],['harness','Dog Harnesses'],['leash','Dog Leashes'],
 ['life','Dog Life Jackets'],['apparel','Dog Outerwear'],['boots','Dog Boots'],
 ['beds','Dog Beds'],['tents','Dog Tents'],['travel','Pet Travel Gear']
];
const lines=[
 ['collar','collar','rope',[
 ['cliffbraid','Cliffside reflective rope collar',2450,'de602c'],['inletbraid','Inlet braided reflector collar',4350,'348b92'],['polarbraid','Polar light rope collar',9250,'8066d2']]],
 ['collar','collar','nylon',[
 ['saltsnap','Salt wash nylon collar',1200,'838d62'],['dunesnap','Dune water-resistant trail collar',2250,'d99449']]],
 ['collar','collar','neoprene',[
 ['tidalfoam','Lagoon padded surf collar',3550,'38bda0'],['jettyfoam','Jetty neoprene collar',5150,'364775']]],
 ['collar','collar','led',[
 ['glintband','Twilight LED collar',8000,'1eecdc'],['sunband','Sundown LED collar',8500,'ff7547'],['prismband','Prismatic night-walk collar',9000,'b177f2']]],
 ['harness','harness','trail',[
 ['highpass','High pass padded harness',3600,'748a61'],['trailmap','River trail chest harness',4500,'c45d27'],['ridgeglow','Ridge beacon trail harness',9450,'42bfd4']]],
 ['harness','harness','mesh',[
 ['wharfmesh','Wharf breathable mesh harness',1500,'3191aa'],['shellmesh','Shell pink boardwalk harness',3400,'dd827f'],['airlight','Sea glass light mesh harness',8300,'63ebbc']]],
 ['harness','harness','saddle',[
 ['trekpack','Overland utility saddlebags',6450,'907044'],['baypack','Bay crossing expedition harness',11000,'287586'],['peakpack','Summit night trek panniers',13500,'a16aea']]],
 ['leash','leash','flat',[
 ['canallead','Canal waterproof flat lead',1500,'388c89'],['trailtape','Coastal flat webbing leash',3350,'bb6536']]],
 ['leash','leash','braid',[
 ['belayline','Cliff walk climbing rope',2700,'d36035'],['glowline','Moonlit braided rope leash',8200,'58cab8']]],
 ['leash','leash','bungee',[
 ['springline','Switchback shock absorber',3500,'4585a8'],['surgespring','Surge elastic trail lead',8800,'996ce3']]],
 ['leash','leash','waist',[
 ['pacebelt','Running path waist leash',3500,'819553'],['dawnbelt','Dawn patrol hands-free leash',8500,'fe774c']]],
 ['leash','leash','traffic',[
 ['cityloop','Crosswalk short lead',1750,'614452'],['nightloop','Night ferry traffic handle',8000,'5286de']]],
 ['leash','leash','retract',[
 ['reelwalk','Rambling retractable leash',4500,'2a859b'],['luxreel','Blue hour retractable lead',9000,'519fc9']]],
 ['life','apparel','float',[
 ['buoycoat','Signal ripstop life jacket',3900,'f37a24'],['skippercoat','Skipper flotation vest',4000,'eac62d'],['flotecoat','Channel rescue life jacket',5500,'d84341'],['safebeam','Beacon LED life jacket',9800,'37cdda'],['rescuegold','Searchlight rescue vest',12000,'ff802a']]],
 ['apparel','apparel','wind',[
 ['jetwind','Coastal wind shell',2000,'448996'],['peakwind','Peak ripstop windbreaker',8150,'5684bb']]],
 ['apparel','apparel','puffer',[
 ['campquilt','Camp quilted puffer vest',5000,'c75d49'],['nightquilt','North star insulated vest',10250,'815cb3']]],
 ['apparel','apparel','fleece',[
 ['dunefleece','Beach fire fleece sweater',1750,'b89666'],['spitfleece','Sandbar fleece pullover',3650,'768d60']]],
 ['apparel','apparel','slicker',[
 ['stormcoat','Breakwater rain slicker',4150,'eba432'],['mistcoat','Mist glow rain slicker',9000,'3692ad']]],
 ['boots','boots','boot',[
 ['duneboot','Dune mesh booties',1250,'ad805d'],['rockboot','Rock pool grip boots',3000,'4a7487'],['mudboot','Woodland lug booties',3500,'748359'],['nightboot','Night crossing LED boots',8000,'905cca'],['glowboot','Shoreline beacon boots',8500,'32bdcb']]],
 ['beds','bed','roll',[
 ['pinebed','Pine packable sleep mat',1500,'758461'],['dunebed','Sand wash roll-up bed',3000,'bd844d'],['campbed','Base camp travel bed',4000,'3c85a5'],['glowbed','Stargazer camp roll',8200,'584db4']]],
 ['tents','bed','tent',[
 ['shadetent','Drift beach sun tent',3650,'54b999'],['suntent','Sunset pop-up shelter',4000,'d97642'],['hilltent','Backcountry trail tent',6400,'689055'],['moontent','Moonrise light canopy',10000,'546ad2']]],
 ['travel','bowl','bowl',[
 ['foldbowl','Foldaway silicone bowl',300,'d5734e'],['sipbowl','Day hike collapsible bowl',900,'398aa5'],['litebowl','Firelight camp bowl',8000,'9c60cb']]],
 ['travel','treat','treat',[
 ['snackclip','Clip-on trail treat pouch',900,'a47d51'],['crispclip','Daybreak snack dispenser',3000,'609687']]],
 ['travel','charm','waste',[
 ['bagclip','Trail waste-bag dispenser',750,'4f758f'],['glowclip','Night hike bag dispenser',8000,'8a65db']]],
 ['travel','toy','bumper',[
 ['tossfloat','Floating travel fetch bumper',500,'f58022'],['tosslight','Light trail tug & fetch float',8000,'5eced8']]]
];
const fabric={float:'ripstop',wind:'ripstop',tent:'ripstop',saddle:'ripstop',boot:'mesh',mesh:'mesh',rope:'rope',braid:'rope',neoprene:'neoprene',fleece:'knit',puffer:'quilt',roll:'quilt',slicker:'neoprene'};
export const trailStock37=lines.flatMap(([department33,slot,trail37,rows])=>rows.map(([sku,name,price,hex],variant37)=>({
 sku,name,price,color:'#'+hex,shop:'paws',department33,slot,trail37,variant37,
 fabric34:fabric[trail37]||'webbing',style33:variant37+1,...(slot==='toy'?{kind33:variant37?'rope':'chew'}:{})
})));
