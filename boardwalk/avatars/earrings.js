import {ownedSetting} from './wristwear.js';
// Quantized left settings from the original seven Boardwalk avatar3d/earrings/*.glb files.
// Preserve open hoops, posts, the drop bail and the stone facets. Mirror at the opposite lobe.
const catalogue={"studs":[88,3.5,"9F3cAvJi3QLsYuAC6V3hAuxY4ALyWN0CC10MAQhiDQECYhABAF0RAQJYEAEIWA0BGF31ARNt9wEHdv0B93YEAeptCgHlXQwB6k0KAvdDBAIHQ/0CE033Ah1d/gEYbQABC3YGAft2DgHvbRQB6l0WAe9NFAL7Qw4CC0MGAhhNAAIdXf4BGG0AAQt2BgH7dg4B720UAepdFgHvTRQC+0MOAgtDBgIYTQACF10JARNnCgELbQ4BAW0TAflnFgH2XRgB+VMWAQFMEwELTA4CE1MKARNN9wIHQ/0C90MEAupNCgLlXQwB6m0KAfd2BAEHdv0BE233ARhd9QEXXQkBE2cKAQttDgEBbRMB+WcWAfZdGAH5UxYBAUwTAQtMDgITUwoBA2QXBgRiFgYKZBQGBGYWBgNkFwYEZhYGA2wXBgFmFwYDZBcGAWYXBvxkGgYBYhcGA2QXBgFiFwYDWxcGBGIWBgABBgYBBwECBwcCCAIDCAgDCQMECQkECgQFCgoFCwUACwsABgACAQYHCAADAgYICQAEAwYJCgAFBAYKCwwNFhYNFw0OFxcOGA4PGBgPGQ8QGRkQGhARGhoRGxESGxsSHBITHBwTHRMUHR0UHhQVHh4VHxUMHx8MFiAhKiohKyEiKysiLCIjLCwjLSMkLS0kLiQlLi4lLyUmLy8mMCYnMDAnMScoMTEoMigpMjIpMykgMzMgKjQ1NjQ2NzQ3ODQ4OTQ5OjQ6OzQ7PDQ8PT4/QD5AQT5BQj5CQz5DRD5ERT5FRj5GR0hJSkhKS0xNTkxOT1BRUlBSU1RVVlRWVw=="],
"diamond":[124,3,"9lDhAPRU4gDvVOQA7FDlAO9L5AD0S+IACVAKAAdUCwACVA4AAFAPAAJLDgAHSwsAGFDxARBj9QH9a/0B62MGAeNQCgHrPAYB/TT9ARA89QEaUPcBE2P7AQBrAwHuYwwB5lAPAe48DAEANAMBEzz7ARpQ9wATY/sAAGsDAO5jDADmUA8A7jwMAAA0AwATPPsAG1D7ABNi/wACagcA8WIPAOlQEgDxPQ8AAjYHABM9/wAQPPUB/TT9Aes8BgHjUAoB62MGAf1r/QEQY/UBGFDxARtQ+wITYv8CAmoHAvFiDwLpUBIC8T0PAgI2BwITPf8CFD3/AwI2BwPxPQ8D6VATA/FiDwMCagcDFGL/AxtQ/AMWUA0EEloPBAhfEwT9WhgE+VAaBP1FGAQIQBMEEkUPBBQ9/wUbUPwFFlANBRJFDwUbUPwGFGL/BhJaDwYWUA0GFGL/AwJqBwMIXxMDEloPAwJqBwfxYg8H/VoYBwhfEwfxYg8I6VATCPlQGgj9WhgI6VATBfE9DwX9RRgF+VAaBfE9DwcCNgcHCEATB/1FGAcCNgcDFD3/AxJFDwMIQBMDAVsXCQNYFgkMWxIJA10WCQFbFwkDXRYJAWYXCf5dGAkBWxcJ/l0YCfVbHQn+WBgJAVsXCf5YGAkBTxcJA1gWCQABBgYBBwECBwcCCAIDCAgDCQMECQkECgQFCgoFCwUACwsABgACAQYHCAADAgYICQAEAwYJCgAFBAYKCwwNFBQNFQ0OFRUOFg4PFhYPFw8QFxcQGBARGBgRGRESGRkSGhITGhoTGxMMGxsMFBwdJCQdJR0eJSUeJh4fJiYfJx8gJycgKCAhKCghKSEiKSkiKiIjKiojKyMcKyscJCwtLiwuLywvMCwwMSwxMiwyMzQ1NjQ2NzQ3ODQ4OTQ5OjQ6Ozw9Pjw+Pzw/QDxAQTxBQjxCQ0RFRkRGR0RHSERISURJSkRKS0xNTkxOT1BRUlBSU1RVVlRWV1hZWlhaW1xdXlxeX2BhYmBiY2RlZmRmZ2hpamhqa2xtbmxub3BxcnByc3R1dnR2d3h5enh6ew=="],
"pearls":[86,3.5,"9F3cAfJi3QHsYuAB6V3hAexY4AHyWN0BC10MAQhiDQECYhABAF0RAQJYEAEIWA0BAzUKBQQ1CgUENQkFBDUIBQQ1BwUDNQcFAjUHBQE1CAUBNQkFAjUKBQM8GwQOPBgEFTwOBBU8AwUOPPoFAzz2Bfc8+gXwPAMF8DwOBfc8GAQDSyYEFEsgBB9LEgQfSwAEFEvxBQNL7AXxS/EF5ksABeZLEgTxSyAEA14mBBReIAQfXhIEH14ABBRe8QQDXuwE8V7xBOZeAATmXhIE8V4gBANtGwQObRgEFW0OBBVtAwQObfoEA232BPdt+gTwbQME8G0OBPdtGAQDdAoEBHQKBAR0CQQEdAgEBHQHBAN0BwQCdAcEAXQIBAF0CQQCdAoEDlwhCAxhIggHYiQIA18mCANZJggHViQIDFciCA9cIwgNYSQICGImCARfKAgEWSgICFYmCA1XJAgAAQYGAQcBAgcHAggCAwgIAwkDBAkJBAoEBQoKBQsFAAsLAAYAAgEGBwgAAwIGCAkABAMGCQoABQQGCgsMDRYWDRcNDhcXDhgODxgYDxkPEBkZEBoQERoaERsREhsbEhwSExwcEx0TFB0dFB4UFR4eFR8VDB8fDBYWFyAgFyEXGCEhGCIYGSIiGSMZGiMjGiQaGyQkGyUbHCUlHCYcHSYmHScdHicnHigeHygoHykfFikpFiAgISoqISshIisrIiwiIywsIy0jJC0tJC4kJS4uJS8lJi8vJjAmJzAwJzEnKDExKDIoKTIyKTMpIDMzICoqKzQ0KzUrLDU1LDYsLTY2LTctLjc3LjguLzg4LzkvMDk5MDowMTo6MTsxMjs7MjwyMzw8Mz0zKj09KjQ0NT4+NT81Nj8/NkA2N0BAN0E3OEFBOEI4OUJCOUM5OkNDOkQ6O0REO0U7PEVFPEY8PUZGPUc9NEdHND4MDg0+P0AMDw4+QEEMEA8+QUIMERA+QkMMEhE+Q0QMExI+REUMFBM+RUYMFRQ+RkdISU9PSVBJSlBQSlFKS1FRS1JLTFJSTFNMTVNTTVRNTlRUTlVOSFVVSE9ISklPUFFIS0pPUVJITEtPUlNITUxPU1RITk1PVFU="],
"hoops":[98,3.5,"9F3cBPJi3QTsYuAE6V3hBOxY4ATyWN0EC10MAwhiDQMCYhADAF0RAwJYEAMIWA0DMS3fBTEt0wUlLc8FHi3YBSUt4gUtROMELUjYBCJG1AQbQdwEI0DmBCRW7wMiXeYDGFrhAxNR5wQbTu8DF18AAxNo+gMKZfQDCFr2AxBX/gMJXxMDAmgRA/plCQP7WgcDBVcNA/xWJAPzXSUD61ocA/BRFgP6ThsD80QwA+hIMwPhRikD6EEhA/NAJQPwLTQD5C04A94tLgTlLSUE8C0oBPMXMAToEzME4RUpBOgaIQTzGyUE/AUkBfP+JQXrARwF8AoWBfoNGwUJ+xMGAvMRBvr2CQb7AQcGBQQNBRf7AAYT8/oGCvb0BwgB9gYQBP4GJAXvBiL+5gYYAeEGEwrnBhsN7wYtF+MFLRPYBiIV1AYbGtwGIxvmBQxd/AMIZv0D/2oCA/ZmBgPzXQcD9lMGA/9QAgMIU/0DEl0JAw5mCwMGag8D/WYTA/ldFQP9UxMDBlAPAw5TCwMAAQYGAQcBAgcHAggCAwgIAwkDBAkJBAoEBQoKBQsFAAsLAAYAAgEGBwgAAwIGCAkABAMGCQoABQQGCgsMDRERDRINDhISDhMODxMTDxQPEBQUEBUQDBUVDBEREhYWEhcSExcXExgTFBgYFBkUFRkZFRoVERoaERYWFxsbFxwXGBwcGB0YGR0dGR4ZGh4eGh8aFh8fFhsbHCAgHCEcHSEhHSIdHiIiHiMeHyMjHyQfGyQkGyAgISUlISYhIiYmIiciIycnIygjJCgoJCkkICkpICUlJioqJismJysrJywnKCwsKC0oKS0tKS4pJS4uJSoqKy8vKzArLDAwLDEsLTExLTItLjIyLjMuKjMzKi8vMDQ0MDUwMTU1MTYxMjY2MjcyMzc3MzgzLzg4LzQ0NTk5NTo1Njo6Njs2Nzs7Nzw3ODw8OD04ND09NDk5Oj4+Oj86Oz8/O0A7PEBAPEE8PUFBPUI9OUJCOT4+P0NDP0Q/QEREQEVAQUVFQUZBQkZGQkdCPkdHPkNDREhIRElERUlJRUpFRkpKRktGR0tLR0xHQ0xMQ0hISU1NSU5JSk5OSk9KS09PS1BLTFBQTFFMSFFRSE1NTgwMTg1OTw0NTw5PUA4OUA9QUQ8PURBRTRAQTQxSU1paU1tTVFtbVFxUVVxcVV1VVl1dVl5WV15eV19XWF9fWGBYWWBgWWFZUmFhUlpSVFNaW1xSVVRaXF1SVlVaXV5SV1ZaXl9SWFdaX2BSWVhaYGE="],
"bighoops":[118,3.5,"9F3cBPJi3QTsYuAE6V3hBOxY4ATyWN0EC10MAwhiDQMCYhADAF0RAwJYEAMIWA0DWQXQBlwFxgZTBcAHSwXGB08F0AZVJdMFVyfJBU8mwwVHI8kFSyLTBUhA3QRJRdUEQUPOBDo90wQ/O9wEM1TtAzNb5gMsWd8DJ1DiBCxN6wMbXwADGGf6AxFk8wMQWvQDFlf8AwBfFQP7ZxED9mQJA/daBwP+Vw8D6FQoA+FbJgPcWR0D4FAaA+dNIAPUQDgDy0U3A8dDLQPNPSgD1TsvA8clQgS8J0IEuSY4BMAjMgTJIjgEwgVFBbcFRgW0BTwFvAU1BcUFOwXH5kIGvONCBrnkOAbA6DIGyek4BtTKOAfLxTcHx8ctB83OKAfV0C8H6LYoB+GvJgfcsh0H4LoaB+e9IAcAqxUH+6MRB/amCQf3sAcH/rMPBxurAAcYo/oHEabzBxCw9AcWs/wHM7btBzOv5gcsst8HJ7riByy96wdIyt0HScXVB0HHzgc6ztMHP9DcB1Xm0wdX48kHT+TDB0foyQdL6dMHDF38Awhm/QP/agID9mYGA/NdBwP2UwYD/1ACAwhT/QMSXQkDDmYLAwZqDwP9ZhMD+V0VA/1TEwMGUA8DDlMLAwABBgYBBwECBwcCCAIDCAgDCQMECQkECgQFCgoFCwUACwsABgACAQYHCAADAgYICQAEAwYJCgAFBAYKCwwNERENEg0OEhIOEw4PExMPFA8QFBQQFRAMFRUMERESFhYSFxITFxcTGBMUGBgUGRQVGRkVGhURGhoRFhYXGxsXHBcYHBwYHRgZHR0ZHhkaHh4aHxoWHx8WGxscICAcIRwdISEdIh0eIiIeIx4fIyMfJB8bJCQbICAhJSUhJiEiJiYiJyIjJycjKCMkKCgkKSQgKSkgJSUmKiomKyYnKysnLCcoLCwoLSgpLS0pLiklLi4lKiorLy8rMCssMDAsMSwtMTEtMi0uMjIuMy4qMzMqLy8wNDQwNTAxNTUxNjEyNjYyNzIzNzczODMvODgvNDQ1OTk1OjU2Ojo2OzY3Ozs3PDc4PDw4PTg0PT00OTk6Pj46Pzo7Pz87QDs8QEA8QTw9QUE9Qj05QkI5Pj4/Q0M/RD9ARERARUBBRUVBRkFCRkZCR0I+R0c+Q0NESEhESURFSUlFSkVGSkpGS0ZHS0tHTEdDTExDSEhJTU1JTklKTk5KT0pLT09LUEtMUFBMUUxIUVFITU1OUlJOU05PU1NPVE9QVFRQVVBRVVVRVlFNVlZNUlJTV1dTWFNUWFhUWVRVWVlVWlVWWlpWW1ZSW1tSV1dYXFxYXVhZXV1ZXllaXl5aX1pbX19bYFtXYGBXXFxdYWFdYl1eYmJeY15fY2NfZF9gZGRgZWBcZWVcYWFiDAxiDWJjDQ1jDmNkDg5kD2RlDw9lEGVhEBBhDGZnbm5nb2dob29ocGhpcHBpcWlqcXFqcmprcnJrc2tsc3NsdGxtdHRtdW1mdXVmbmZoZ25vcGZpaG5wcWZqaW5xcmZram5yc2Zsa25zdGZtbG50dQ=="],
"drops":[77,3.5,"9F3cAfJi3QHsYuAB6V3hAexY4AHyWN0BC10MAQhiDQECYhABAF0RAQJYEAEIWA0BDF34AQZo+gH7awAB8WMEAfFXBAH7TwABBlL6ARBdAgELaAQB/2sKAfZjDgH2Vw4B/08KAQtSBAEGXQMBAF0JAftdAwEAXf4BBikDAQApCQH7KQMBACn+AgDABgYCwAUGA8ADBgLAAgYAwAEG/sACBv3AAwb+wAUGAMwYBhPMEgYazAMGE8z1BgDM7wbuzPUG5swDBu7MEgYA3yEFGt8YBSXfAwYa3+8GAN/mBubf7wbb3wMG5t8YBgD6HQUX+hUFIPoDBRf68QUA+uoG6frxBuD6AwXp+hUFAC4HBQMuBgUELgMFAy4BBQAuAAX9LgEF/C4DBf0uBgX74CMJ/xgUCOrfHgkAAQYGAQcBAgcHAggCAwgIAwkDBAkJBAoEBQoKBQsFAAsLAAYAAgEGBwgAAwIGCAkABAMGCQoABQQGCgsMDRMTDRQNDhQUDhUODxUVDxYPEBYWEBcQERcXERgREhgYEhkSDBkZDBMMDg0TFBUMDw4TFRYMEA8TFhcMERATFxgMEhETGBkaGx4eGx8bHB8fHCAcHSAgHSEdGiEhGh4aHBseHyAaHRweICEiIyoqIysjJCsrJCwkJSwsJS0lJi0tJi4mJy4uJy8nKC8vKDAoKTAwKTEpIjExIioqKzIyKzMrLDMzLDQsLTQ0LTUtLjU1LjYuLzY2LzcvMDc3MDgwMTg4MTkxKjk5KjIyMzo6MzszNDs7NDw0NTw8NT01Nj09Nj42Nz4+Nz83OD8/OEA4OUBAOUE5MkFBMjo6O0JCO0M7PENDPEQ8PUREPUU9PkVFPkY+P0ZGP0c/QEdHQEhAQUhIQUlBOklJOkIiJCNCQ0QiJSRCREUiJiVCRUYiJyZCRkciKCdCR0giKShCSElKS0w="],
"cross":[66,3.5,"9F3cBPJi3QTsYuAE6V3hBOxY4ATyWN0EC10MAwhiDQMCYhADAF0RAwJYEAMIWA0DDF34AwZo+gP7awAD8WMEA/FXBAP7TwADBlL6AxBdAgMLaAQD/2sKA/ZjDgP2Vw4D/08KAwtSBAMGXQMDAF0JA/tdAwMAXf4DBikDBAApCQT7KQMEACn+BQZB+QQGRvkE9UYBBPRBAgT0wQIH9bsBBwa7+QcGwfkHDEEFAwtGBgP7Rg0D+kEOA/rBDgf7uw0HC7sGBwzBBQcrHecFJB/rBdYfDwXPHRIFzw0SBtYMDwYkDOsGKw3nBjEd9QUqH/gF3B8cBNUdIAXVDSAF3AwcBSoM+AUxDfUFAAEGBgEHAQIHBwIIAgMICAMJAwQJCQQKBAUKCgULBQALCwAGAAIBBgcIAAMCBggJAAQDBgkKAAUEBgoLDA0TEw0UDQ4UFA4VDg8VFQ8WDxAWFhAXEBEXFxEYERIYGBIZEgwZGQwTDA4NExQVDA8OExUWDBAPExYXDBEQExcYDBIRExgZGhseHhsfGxwfHxwgHB0gIB0hHRohIRoeGhwbHh8gGh0cHiAhIiMqKiMrIyQrKyQsJCUsLCUtJSYtLSYuJicuLicvJygvLygwKCkwMCkxKSIxMSIqIiQjKissIiUkKiwtIiYlKi0uIicmKi4vIignKi8wIikoKjAxMjM6OjM7MzQ7OzQ8NDU8PDU9NTY9PTY+Njc+Pjc/Nzg/PzhAODlAQDlBOTJBQTI6MjQzOjs8MjU0Ojw9MjY1Oj0+Mjc2Oj4/Mjg3Oj9AMjk4OkBB"]};
import {buildState,garmentBase,releaseGarment} from './builds.js';

// The original woman's hoops were baked into her hair and head. Tuck
// only the original wire back into the curl under the lobe. The
// immutable bind positions identify the same patch at every ear setting.
function tuckHoops(man,style){
 const origin=man.geometry,src=buildState(man)?.src||origin;
 const g=garmentBase(origin,[]);
 g.morphTargetsRelative=origin.morphTargetsRelative;g.morphAttributes=origin.morphAttributes;
 // The distant trouser seam appends vertices to the body mesh. Head
 // landmarks keep their original indices, but every shader attribute
 // must cover the appended indices as well.
 const base=src.attributes.position,rendered=origin.attributes.position;
 const extra=rendered.count>base.count;
 const rest=extra?rendered.clone():base;
 if(extra)rest.array.set(base.array);
 g.setAttribute('wireRest',rest);man.geometry=g;
 const old=man.material,key=old.customProgramCacheKey(),mat=old.clone();
 mat.customProgramCacheKey=()=>key+'/ear-swap/'+(style==='bighoops'?'long':'short');
 mat.onBeforeCompile=function(s,r){
  old.onBeforeCompile.call(this,s,r);
  s.vertexShader='attribute vec3 wireRest;varying vec3 hoopPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   hoopPoint=wireRest;
   float w=smoothstep(.053,.063,abs(wireRest.x))*(1.-smoothstep(.085,.099,abs(wireRest.x)));
   w*=smoothstep(1.462,1.476,wireRest.y)*(1.-smoothstep(1.499,1.511,wireRest.y));
   w*=smoothstep(-.026,-.010,wireRest.z)*(1.-smoothstep(.032,.043,wireRest.z));
   vec3 smoothLobe=vec3(.070*sign(wireRest.x),1.501,.013);
   transformed=mix(transformed,smoothLobe,w*.89);
   float sweep=smoothstep(.083,.102,abs(wireRest.x))*(1.-smoothstep(.123,.163,abs(wireRest.x)));
   sweep*=smoothstep(1.408,1.447,wireRest.y)*(1.-smoothstep(1.497,1.522,wireRest.y));
   sweep*=smoothstep(-.026,.004,wireRest.z)*(1.-smoothstep(.059,.107,wireRest.z));
   transformed.z-=sweep*${style==='bighoops'?'.044':'.018'};
   `);
  s.fragmentShader='varying vec3 hoopPoint;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   {
    float x=abs(hoopPoint.x),y=hoopPoint.y,z=hoopPoint.z;
    float w=smoothstep(.045,.055,x)*(1.-smoothstep(.093,.109,x));
    w*=smoothstep(1.446,1.463,y)*(1.-smoothstep(1.501,1.510,y));
    w*=smoothstep(-.046,-.029,z)*(1.-smoothstep(.026,.042,z));
    float brass=smoothstep(1.88,2.32,diffuseColor.g/(.0002+diffuseColor.b));
    brass*=smoothstep(1.438,1.462,y)*(1.-smoothstep(1.505,1.512,y))*smoothstep(.042,.054,x)*(1.-smoothstep(.095,.104,x))*smoothstep(-.058,-.029,z)*(1.-smoothstep(.034,.047,z));
    w=max(w,brass);
    float luma=dot(diffuseColor.rgb,vec3(.33));
    vec3 curl=vec3(.268,.101,.051)*(.72+1.35*luma);
    diffuseColor.rgb=mix(diffuseColor.rgb,curl,w);
   }`);
 };
 man.material=mat;
 return ()=>{
  if(man.material===mat)man.material=old;
  mat.dispose();
  if(man.geometry===g)man.geometry=origin;
  g.morphAttributes={};if(!extra)g.deleteAttribute('wireRest');releaseGarment(origin,g)
 }
}
function setting(T,style,gold){
 const [count,q,bytes]=catalogue[style],packed=Uint8Array.from(atob(bytes),x=>x.charCodeAt(0));
 const signed=new Int8Array(packed.buffer,0,count*4);
 const vertices=new Float32Array(count*3),colors=new Float32Array(count*3);
 const goldDye=new T.Color(gold),stone=new T.Color();
 const warm=new T.Color('#fff6e4');
 const levels=['#90aabc','#d7e7f2','#7890a8','#f9fdff','#b5cfde','#d3e5f3','#9cb2c8','#ebf8ff'];
 for(let i=0;i<count;i++){
  const x=signed[i*4]/q,y=signed[i*4+1]/q-26.5,z=signed[i*4+2]/q,p=signed[i*4+3];
  const scale=style==='bighoops'?.72:style==='studs'?.64:style==='pearls'?.68:style==='diamond'?.67:.82;
  const hang=Math.max(0,-y*.001*scale);
  const big=style==='bighoops',loop=big||style==='hoops';
  const arc=loop?Math.min(1,hang/(big?.021:.014)):0;
  const pitch=big?.23:.192;
  vertices.set([x*.001*scale+arc*.004+hang*.068,y*.001*scale,z*.001*scale+hang*pitch],3*i);
  stone.copy(goldDye);
  if(style==='diamond'&&p>=2)stone.set(levels[Math.min(7,p-2)]);
  if(style==='pearls'&&p>=3)stone.set(p>=6?'#fffbef':'#ede7d8');
  if(style==='drops'&&p>=3)stone.lerp(warm,p===9?.71:.12);
  if(style==='studs'&&p>=4)stone.lerp(warm,.58);
  stone.toArray(colors,3*i)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(vertices,3));
 g.setAttribute('color',new T.BufferAttribute(colors,3));
 g.setIndex(new T.BufferAttribute(new Uint16Array(packed.subarray(count*4)),1));
 g.computeVertexNormals();g.computeBoundingSphere();
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:style==='pearls'?.15:style==='diamond'?.21:.56,roughness:style==='pearls'?.33:style==='diamond'?.115:.17});
 return {g,m}
}
// Both original head rigs store the chosen layer in metres. Use the
// same deformation map as the editor, including live slider updates.
export function createEarrings(T,man,anchor,female,profile,wear,items,forge,far){
 const row=ownedSetting('earrings',profile,wear,items),name=row?'bighoops':profile?.earrings;
 if(!row&&(!Object.hasOwn(catalogue,name)||wear?.earrings||items.some(i=>i?.slot==='earrings')))return;
 const gold=/^#[0-9a-f]{6}$/i.test(profile.jewelColor)?profile.jewelColor:'#f2c230';
 const {g,m,other,update:animate}=row?forge.fittedJewel(T,row,female,far):setting(T,name,gold);
 const sku=row?.sku||'earrings/'+name;
 const pair=[];
 // The swept cut replaces the original hoop and lobe. Its donor
 // lobe is head-bound, so it needs no shoulder offset while swimming.
 const swept=female&&[2,3,4,5,6,7,9,10,11,12,13,14].includes(profile?.island70?.hair);
 const restore=female&&!swept?tuckHoops(man,name):null;
 const bind=buildState(man);
 for(const side of [-1,1]){
  const o=new T.Mesh(side<0&&other?other:g,m);o.name=sku+(side<0?'/R':'/L');
  o.userData.sku=sku;
  o.scale.x=side;anchor.add(o);pair.push(o)
 }
 // Each scan weights its lobe to several joints, including a small
 // influence from the shoulder. The head socket alone drifts when
 // swimming. Follow the animated skin at a named fit/LOD landmark and
 // keep the rigid post and setting in the head frame.
 const A=man.geometry.attributes;
 const landmark=swept?null:({29655:[8546,14787],5920:[1572,3197],30727:[8257,15913],6454:[1833,3683]})[bind?.src.attributes.position.count??A.position.count];
 const inverse=new T.Matrix4(),rest=new T.Vector3(),point=new T.Vector3(),offsets=[new T.Vector3(),new T.Vector3()];
 const joints=new Set();
 if(landmark)for(const k of landmark)for(let j=0;j<4;j++){
  if(A.skinWeight.getComponent(k,j)>.0001)joints.add(man.skeleton.bones[A.skinIndex.getComponent(k,j)])
 }
 let version=-1;
 function update(step){
  animate?.(step);
  const v=bind?.version||0;
  if(version!==v){
   version=v;
   for(let j=0;j<2;j++){
    const o=pair[j],s=o.scale.x;
    if(swept)o.position.set(s*.0825,1.504,.015);
    else if(female)o.position.set(s*.0785,1.506,.019);
    else o.position.set(s*.071,1.610,-.009);
    bind?.map(o.position,null,63);
    o.position.x+=s*(female?(name==='bighoops'?.004:.0033):.002);
    o.position.z+=female?.0036:.003;
    o.rotation.y=s*(female?(name==='bighoops'?.33:.125):.57);
    if(landmark)offsets[j].fromBufferAttribute(A.position,landmark[j]).sub(o.position)
   }
  }
  if(!landmark)return;
  for(const b of joints)b.updateWorldMatrix(true,false);
  anchor.updateWorldMatrix(true,false);
  inverse.copy(anchor.matrixWorld).invert();
  for(let j=0;j<2;j++){
   const q=pair[j].position;
   const k=landmark[j];
   rest.fromBufferAttribute(A.position,k).applyMatrix4(man.bindMatrix);
   q.set(0,0,0);
   for(let n=0;n<4;n++){
    const weight=A.skinWeight.getComponent(k,n);
    if(!weight)continue;
    const id=A.skinIndex.getComponent(k,n);
    point.copy(rest).applyMatrix4(man.skeleton.boneInverses[id]).applyMatrix4(man.skeleton.bones[id].matrixWorld);
    q.addScaledVector(point,weight)
   }
   q.applyMatrix4(inverse).sub(offsets[j])
  }
 }
 update();
 function dispose(){
  restore?.();for(const o of pair)o.removeFromParent();g.dispose();other?.dispose();m.dispose()
 }
 return {update,dispose}
}
