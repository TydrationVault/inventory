// SKU, listing, Tickets, display collection, action, recovery in seconds, instructions
export const techItems42=[
 ['laser-pointer','Beacon Laser Pointer',1500,'Play','Aim',.45,'Place a soft light on dry ground for your dog to chase. A leash keeps them close.'],
 ['bubble-jet','Foamline Bubble Shooter',2000,'Play','Blow bubbles',.9,'Send a stream of bubbles drifting over the boardwalk.'],
 ['pocket-phone','Pocket Phone',2500,'Devices','Take selfie',1.4,'Raise your phone for a selfie pose.'],
 ['glow-wand','Afterglow Wand',3500,'Play','Paint light',1,'Trace a pink ribbon as you move. Each spark fades in two seconds.'],
 ['slate-tablet','Seaglass Tablet',4500,'Devices','Read',1.1,'Lift your tablet to browse a glowing sea chart.'],
 ['pulse-saber','Pulse Lightsaber',7500,'Play','Swing',.62,'Swing a glowing blade. Friends can turn off harmless hits in Settings.'],
 ['sea-scooter','Underwater Scooter',12000,'Rides','Hold to tow',2.4,'Walk into the sea. Hold the action button to spin both propellers and tow yourself forward. Release to coast.'],
 ['rc-car','Jetty RC Car',12500,'Play','Boost',1.25,'Steer with the stick or A/D. Drive and brake with triggers, touch stick or W/S. Hold brake to reverse. Drive off ramps to jump. The truck returns to you if it goes off the map or into water.'],
 ['volt-bike','Volt Electric Bike',18000,'Rides','Boost',3.8,'Cruise on dry paths. Press for a short burst of speed.'],
 ['tydal-sovereign','The Tydal Sovereign',45000,'Rides','Ride now',0,'Glide over land and water with Hyper-Boost, ollies and kickflips.']
].map(([key,name,tickets,section,action,cool,description])=>({key,name,tickets,section,action,cool,description}));
export const techItem42=k=>techItems42.find(i=>i.key===k);
export const techIcon42=k=>techItem42(k)?'boardwalk/previews43/'+(k==='rc-car'?'rc-car130':k)+'.webp':'';
