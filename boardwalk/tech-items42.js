// SKU, listing, Tickets, display collection, action, recovery in seconds, instructions
export const techItems42=[
 ['laser-pointer','Beacon Laser Pointer',1500,'Play','Aim',.45,'Place a soft light on dry ground for your dog to chase. Hold to keep it shining, or press Swirl to trace a pattern they can run around.'],
 ['bubble-jet','Foamline Bubble Shooter',2000,'Play','Blow bubbles',.9,'Hold for a steady stream of bubbles, or blow one giant bubble that bursts into dozens more.'],
 ['pocket-phone','Pocket Phone',2500,'Devices','Take selfie',1.4,'Take a real selfie or a photo of the view, then save it or share it.'],
 ['glow-wand','Afterglow Wand',3500,'Play','Paint light',1,'Hold to paint a ribbon of light as you move. Switch between four colors and a full rainbow.'],
 ['slate-tablet','Seaglass Tablet',4500,'Devices','Open map',1.1,'Lift your tablet to open the Boardwalk map, or see who is here.'],
 ['pulse-saber','Pulse Lightsaber',7500,'Play','Swing',.62,'Hold to keep swinging and pick from five blade colors. Friends can turn off harmless hits in Settings.'],
 ['sea-scooter','Underwater Scooter',12000,'Rides','Hold to tow',2.4,'Walk into the sea. Hold the action button to spin both propellers and tow yourself forward. Release to coast. Turbo gives you a two second burst.'],
 ['rc-car','Jetty RC Car',12500,'Play','Boost',1.25,'Steer with the stick or A/D. Drive and brake with triggers, touch stick or W/S. Hold brake to reverse. Drive off ramps to jump, then flip or barrel roll for combos. The truck returns to you if it goes off the map or into water.'],
 ['volt-bike','Volt Electric Bike',18000,'Rides','Boost',3.8,'Cruise on dry paths. Press for a burst of speed, hold a wheelie for distance and ring the bell.'],
 ['tydal-sovereign','The Tydal Sovereign',45000,'Rides','Ride now',0,'Glide over land and water with Hyper-Boost, ollies and kickflips.']
].map(([key,name,tickets,section,action,cool,description])=>({key,name,tickets,section,action,cool,description}));
export const techItem42=k=>techItems42.find(i=>i.key===k);
export const techIcon42=k=>techItem42(k)?'boardwalk/previews43/'+(k==='rc-car'?'rc-car130':k)+'.webp':'';
