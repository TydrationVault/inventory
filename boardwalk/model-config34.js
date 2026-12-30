// Visual overrides only. Each key is a shop SKU. Price, ownership, gender
// and dye belong to the existing catalog. Paths resolve from game.html.
// Example: hatfrontier: {modelUrl:'./boardwalk/models/frontier.glb'},
// A set may also map {display,hat,top,bottom,shoes} to different files.
// Leave out modelUrl to use the fitted procedural model.
export const modelConfig34={
};
export function configure34(catalog){
 for(const p of Object.values(catalog)){
  const config=modelConfig34[p.sku];
  if(config?.modelUrl)p.modelUrl=config.modelUrl;
  if(config?.fabric34)p.fabric34=config.fabric34
 }
 return catalog
}
