import {buildState,garmentBase,releaseGarment} from './builds.js';
const bits=['/4CPBwCEwB4AfyD4H/D//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////xn/f/Cwv/w8/A//55+/P87/n5/dn0ccj/8Mn48Z/j2PQz4c/3v8Z/R+/tyD+RTA+X5OCD/wh4b+l/+DiAOMAfgHn78wEvjY4pl53ufhRHguDh0gtucfSE8BAHA4B4bAED4AAh84eACa9xAQBnMwz4N/2McPGIQBwGPIEAQAA1pwGAAAzvhpwAZA0AAANE8/hgDHZwfDGXAAYCbEA/sDABAGwIAG/nAAwBoB8COAGQ4g8BE4IuIAAPz5AxhyEjgjyICBAMEYwLNATCJwkAcQEANgAAAICAAABATCDowDgBPAAPAgEAEMEcAPcILAPASAAwIAIAAAIPIBHMCRocBAMACGB3yeIRAGjB0nAAADBABABDAAHUAACR7BIAeMIjhMfkhPyPEQEBAERgBQAAngAGBSCwgAAAQABwAABwFiBPAAMAAAAxAAAGAA0ICBAAAARs8AQgDJ8AcAAAEAGnJgADpZAAA4QAAQ4AAGACHHsAFi2IBjCBgxEJgOQEATAAQIJMAYQABuQBRAYAAAAAAAACAAAAdoRkjMEHkH0IaYCSA6IhxgABDDwKAgCAcAGACCLKAcACDAgQAADyiAGQOM6cADJigTGM7BAACfNcCADcAy4AjmOAh3MIwDG204fOHgDwAAwA3AwAGwQRQ5HHA3kGHAAfAwPiAAAIIpAAZmGDyAAYAhBAAAA3gACDwAgGAmMCwAwaQBdgCeYwggHIQFwAgIAGAwQAZDQMBHCAAAwwCADQ8DBgCA4HCQAAA4MAJEvn6jACBQCAFwAEAIIODgCTg6AAjBCYTNQALxgNMcCCAAAMASAAIA4QMAYAAAAABOIABgASYLFgwU4OAUAAIcBHCAYYAEdAAATADIXwC7MDikIPh+AGByQCCQEQ8WAAKcfIEBAACABIAABhgBgANjJwAcGBDggEAAABnAAAB4gAeAAAAIAAQABACAgAEUBAwEDhzBBwADEAIAAAAAn3kBAgAITAg8wgCEAAAAuIEcAGAIEAAEBh4A4CYBQIAPQICFAcBpIgCCGOQAQAAMDIXgA3AObAR4COAB4IeEAADAMQzhD4w98FlA/AA+cZjJAxYQNIMCA1yq5yObEIjgAQIAAEgAj4ziMRzABgiIXzBArAMXcDyAxU/gAOBPAQ4QoD4CCZghRAQABsBMCIkIAxQHBXIYIzQADGAwDgB4MBAAAAAQwPQWjokGDQhkFFBAMAIgH1kAAGLkrAHzEbBHACCBnIUeABcYAAgAAAYIAAIAAIgEAwDGQAgSAgAbYAgAQwAAAEIASAAEADjMIQgDPMAghgAEGAcsAAA4AIQMAAJBDABAAqCwCgAACCDAEnxwAAGAAICACGCOngEAAGAQAAAABEj4EWgeDgCIBwB0AUQAAEQB4AEEAAAwiyBNAESBFQBaF8CEAxQEAgAkHBiMAuCIgHwAaBhY+MTABNBy+AAUyIEAAFMAAANrASIAAEACAGjgMVgQAIQBcCRJBoAGAQYQD9kAAABA4xAfmbBJB3D6MQQMRQATFAEBCEERAgAgAAF8HxwjKsdwjuD7Rx8aDXgQC+VAQAB0aCEKMCBybhkMgOMQAJAIYIDABgxhGIACAYABWAACQAFAphEFACwAGgAQAGABAGCAYAwMgCgAMYAACGAoADgESQQAAAAAIAAYAAAEgDqAJGAABQgAQgAAQAARAAQAEOEBYBDIgQEAIAUQhAAEgAQAAEaAA2AEAACSkC1AAEKFAQQAQQCCEAAAyCAwAFwEUAQBQAIEjAEAIA+YHwAwDAAAAGiESQCAAE8AcANAIAAAAGQwYISIBBCBAYhBeAEOKGAB2LgOkGDBAxEQAAAAZACoSSQEqAkQgRIQBAA4CAEYKGACzoMACQAwQQEAQAABkYACADhAAAhCXPAJAAUwBgAEAAwKSGMDgIV4EBB5AYfTgSuHBQhzBDsA4GEeAAEAHxAOUCaHAwcC8OfjYCABN4ABAeAZQ5gCADCA5IP53w4SADsgBACCwwJgAOCj80H4OQEAYwAAgBFwDgDoAgMAkCCnECACAAA4oRcGBRwAABgDADwBAAAFAw7CAQQPAAgEAODBgAMADACAHwPBAAN8AjgAMAABAwDgIQwABIIBACA8AUDgQYAPHMAZACgAAMBgFgA4AAgAAOAAADgAQAAMAAMBADTAA0AwEAIBOAA5AABiAACB0xAAAvSAAASABwAgGBgAMgvgBABARRACQCIeCAIOyQEGCAaAA8LBANAwIAIAAmSAGBwIAAiAcwAMTMDmwABOAA//ATADYwAoCDgaAIABAcFwCAAZXAAgABFggAMwAEECGABvwCMGAgeSoQFgMwx4ADIAQAD2NMbhAAxgeEAA0AAWAAYFVoMAAADkAXGGBQAzcQDAAADY8HhwcAAAwm9GMABn8Ag8AeDgAAAQBgxAeGkmEgZggMADFQaAAROcEAIE3mHAD46OpzxwBJCEHggAcIgBAEAg4AR8gAMcAQgyxEQUPpBYAAMOAICCBIAI4iEMxxCgA2AIhAAPHsAQAAIDIGAA8AweoADNPDAA2ARTExjAMBA8IAFAALTAFBQIQAIBgABk4DEDAIGBQHAgIw9hAgIMCgAAGAAOYKIAA+GAGEbAAEAwQCD3aIwHEAAAAAAIAAcAOx4DEQAAwBAAnxpoBAMCPGCACIYDHAQPADwQTOEMkH8RXg6kMACQC2iAQ3gBJoAZIQI2Rgw/4PsBGJ4RAAcMAWKAw4AeAAhg4GEPDgACACMIgAGYAh+PEAeAMHhIwniAwBj4fQYWNvITIwDHAW6c+MDgOQBlGCDAg4/hBxlPO8Y3onv8kDH/584TNp49/vy/NH/z8fue9Xz/O+//Pz/78eT/359/zv+P9P9///7/f8/+3/9/fv79/z/4////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////P/w/APiRv+f////////////////////////////////////////////////////////////////////////////////////////////////+/////59//x8AwOX////////z////////P//f///x/cD/////AYD/////////////D/z///8f/P//////////z////4D//wf+//////z///f//x/g/4///QEAAPj///////////////////////////////////////////////////////+L//////f/////////////////////x/9/AAAAAAD4A/4DAMAP/+8GgPv/+/8fAAAAAPD/HwA+/v/7AwAAAP+z/wHA////////7/////////j/x/////8PAOD///x//Qfg9/+/p///////v///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////8fv//////////////////////////////+//////////WBv+///9/3/wg0vwB//v/////3/4/3/A/4M/8P9ngEcA/wWA////////////////f/////8PBgQAAAcAIG4AeA7gAACPA/DzAfj/+yF+8J+xA2T/GP/8////////h/////////////////////////////////////////////////////////////////////3//////////////////////////////////////////////////////////////////////////////////////////////////wP/7z/M////f/7///////////////////////////////////////////////////////////////////////////////////////////+v//85AB+8A8cfnweCxxD+3///AcAgYQAACDlw+Qc/CT7Y/////////////////////f////7//3Hu////////////////z//+////////////////////wQf0OmJYPPA/gAAQJnke/////////////////3/+/+z////////////h////////fw==', 'fwD4////////////////////////////////////////////////////////////////////////////////P3nAPwHw/x8+HPzAjwEAA/zAE3gAsBkCBDAAAADweIDBEAgCAARMGAAAAAAAAEDA4AEAAQKAAQAGAgMAAAAAkAEAA8BgGAAABAAAMgAwBiDQYQAgAAAEwAxAAAYQAAEAABAPABDMAAAFRgAAiEEAAMAzABAAAEAgAAwAeACAAQAAAEAAAIAGDwAAgAfAAQTAcAAIYAAAAAAAAQAAAAAYQAAEAA4DgBEAAAMAAAAAAAAAAAwGDGAAAAAADAAAAIAAAAAABgAAAAAAABwOADgAAPAAsIEDAHDDAA5ICCAAABgOAABgwAAAXAAAEAEEFwIAAACAARgAAACAHgAAAAAxARABiEBIAAAMAADAEACAAQDYBwHAAQAAgAEAwADAAQAEAzAABAAAAAABAAAAABgACAAAAAAQAAwCAByAAAAMCAAAAAAPAECCgAAKACAAABIPgAOAHyAwAQAoAAAAYACAAQAAAAA8OGBoAAAABgCIgAEIYAAAAAAAAMAAAIBBAMAAAAwAAAACACAABAAw4ABgAAAAAAAB2BMAAgAGAAAAAIDgAeDAAPAAgAACgAEAMAAAOAYAAwjH4IAAACAwAAAE+AAAAQACAAAAnAEeAIAAAAhCAEMgAAAADwDgAACIQQAAI0QIADA8PWAOgDsAAQCAAAd4AgQAA+gBMAz82Tl+/uH35//Px/////////////////////////////////////////////////////////////////////////////////////////8f6///////////vx/4/5nvA/4/Dz/H/xdMAAD8///////3/78AyAAcwAMKwOG//wH4//3/////////////////////////////8P///////wf/Zhj+fwjH/w8AcEAAAPA3BYT/5//////////////////////////n/////////////wPgB3f/hQAAAP7/fX/g//////8XyAEAgPz/3/8/'];
import {anatomy5165} from '../anatomy5165.js';
// Both fixed portrait topologies use their original, unsculpted bind
// positions for this edge blend. Share only the immutable CPU bytes.
const portraitEdges128=new Map();
// Rear skull and neck from Boardwalk's hm08 surface (CC0).
export async function scalp(T,man,far,spec,signal,hat,jacket){
 // The sealed EVA visor encloses the entire head. Restore the selected
 // portrait and ears with the next ordinary outfit, without a profile edit.
 if(man.children.some(m=>m.userData.item34?.bundle36==='eva'))return null;
 const a=await anatomy5165.body({body:'fem'});
 signal?.throwIfAborted?.();
 const bare=man.children.some(m=>m.userData.open129);
 const src=man.geometry,g=garmentBase(src,[]);
 g.morphTargetsRelative=src.morphTargetsRelative;g.morphAttributes=src.morphAttributes;
 const p=g.attributes.position,I=g.index.array,ids=[];
 const data=Uint8Array.from(atob(bits[far?1:0]),c=>c.charCodeAt(0)),mask=i=>{
  if(i>=(far?6454:30727))return true;
  return ((data[i>>3]>>(i%8))&1)
 };
 for(let j=0;j<I.length;j+=3)if(mask(I[j])&&mask(I[j+1])&&mask(I[j+2]))ids.push(I[j],I[j+1],I[j+2]);
 g.setIndex(ids);man.geometry=g;

 const skull=Uint8Array.from(atob('AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADA8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPzz/////wMAAAAAADwA////////////P/M7/8//////P///DwA4AAD///8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAAAnAAAAAAAAAAAAAMADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAwAAAAAAAAAAAAAAAAAAAAANHwAAAABAAPAAMAA8PwAAAAAAAM7///8AAAAAAAAA/P///z8AAAAAAAgAAMD/AwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADA////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////AwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8/////wAAAAAAAA/A////////////z/zN//P/////z///A0ADAPD///8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAAALABAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMMAAAAAAAAAAAAAAAAAAAAADi8AAAAAAACwAPAAPD8AAAAAABA8///PwAAAAAAAMD/////AwAAAAAQAAAA/w8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8P///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////wAAAAAAAAAAAAAA'),c=>c.charCodeAt(0));
 // The source cut goes through a fused lock on one brow. Reconstruct the
 // missing half using the intact scan across the nose meridian, carrying
 // the original UVs, weights and tangents to every crossing of the plane.
 const [pairs,panel,face,join]=(far?['dg12Dc4UzhRUDVQNAw0DDZoNmg0gDSANMg0yDfEM8QwxDTEN1gzWDI4Njg2eDZ4N8gzyDJgNmA1oDWgNdQ11DYIMggzqDOoMaQ1pDesM6ww0DTQN3AzcDD0MPQxeFV4VZg1mDaoNqg04DTgNVQ1VDUELQQuGC4YLZgtmCzYMNgyVDJUM0wvTC3QLdAsCDQINSwxLDB8NHw2NDY0NswyzDEkMSQxWFVYV5AvkC1ALUAsWCxYL5ArkChYLpQrkCqUKyArICnkYeRhvDG8MGQwZDK0MrQzoDOgMngueC1MMUwwBDAEMXgteC1gLWAvZDNkMyAqlCj4LPgsHFwcXFgt0ChsLGwsNDQ0NFguHChsLhwptC20LDwwPDAAMAAwKCwoLZwtnCxkLGQvNC80LXQxdDPQL9AtfFV8V9Qv1CwsLCwsaCxoLpwqnCrQKtAqEC4QLYBVgFfsK+wr8CvwK1grWCrQKkAqnCpAKpwqfCrQKzQqwCloKsAqwCrAKRQq7CrsKgwuDC7wKvArWCp8KuwpFCr0KvQrtCu0K/ApMCtYKTAq7Cj8KvgpACr4KvgruCu4K7gpACu4KTAqhC6ELPAw8DA4MDgzzC/MLowyjDH0MfQw3DTcNSgxKDO4L7gsyCzIL9gr2CsgKeArICm8KiwqLCosKQgqLCs0KDwvNCg8LDwuKCooKDgsOCx4LHgslCyULcQtxC/8L/wuiDKIMYQthC2ILYgt1C3ULQgtCCwELAQu6C7oLuQu5C9IL0gszCzML9wr3CrkKuQrJCskKygrKCsoKeQrKCpsKAQuZCooKmQowCzALYAtgC18LXwsuCy4Lugq6CroKmwqLCpoK9Ar0CgkLCQu/Cr8KAgsCCwILbgoCC5oKwArACsAKmwrACnMK9Qr1CvUKbgr1CnMKHg0eDQ==', 'AAABAAIAAAACAAMABAAFAAYABwAIAAkABgAKAAQAAgALAAoADAACAAoACgAGAAwAAgABAAsABQAEAA0ADgAPABAADgAQABEAEgATABQAFQAWABcAFAAYABkAEgAZAAAAFAATABoAGgAVABsAFAAZABIAGgAYABQAGgAbABgAHAAdAB4AHwAgAB0AIQAdACIAIwAfACQAJAAQAA8AJAAPACMADAADAAIAJQAmACcAKAApACoAKwAsAC0ALQAsAC4ALQAuAC8ALQAwADEAMgAzADQAJQA0ADUAJQA1AAgAHQA2AB4ANwAgADUACAA1AAkANQA0ADcANwA0ADMANwAzADYAOAAoACoAOAAqACsAOQArAC0ALQAxADkAMQAeADoAOgAeADYAOAA6ADMAMgA0ACcAJwA0ACUAJwA7ACgAKAAyACcAMgAoADgAOQA4ACsAOQAxADoAMwAyADgAOgA4ADkAHwAhACQAIAAJADUAIQAfAB0ACQAjAAcAHwAJACAAIwAJAB8APAAwAC0APAAtAC8ALAArAD0APQArACoAPgAqACkAKQAoADsALgAsAD8AQAAsAD0APQAqAD4AOwBBACkALABCAD8AQABDAEIAQABCACwARABFAEYARwBIAEkAFwBKAEsASgBMAE0ARQBEAE4ASABHAEQATwBQAFEAUQBQAFIAUwBKAE0AVABOAEQAVQBEAEcAVgBPAFcAVwBPAFEAUgBYAFkAUgBZAFEAUQBZAFoAWABSAFsAXABdAF4AXwBdAGAAYQBTAE0AVQBUAEQAYgBXAFEAYgBRAFoAXwBjAF4AXwBeAF0AZABUAGUAZgBWAFcAZgBXAGcAZwBXAGIAXwBoAGMAaQBqAGsAaQBrAGwAbABrAG0AbQBrAFYAbQBWAGYASABEAG4AbgBEAEYAbwBwAHEAGgAWABUAcgAWABoAcwB0ABEAdQAQACQAdQAkACEAdgB1ACEAdwAcAB4AdwAeAHgAMAB4ADEAeQAwAHoAewB8AH0AfgB/AHsAfgB7AH0AgACBAIIAgQCDAIIAgwCBAEkAgwBJAEgAgwBIAIQAhABIAG4AhQBvAIYAhgB0AHMAcwARABAAcwAQAHUAhwB2ACIAIgB2ACEAiACJAIoAiwCAAIIAjACEAG4AhQBwAG8AjQCFAIYAjQCGAHMAcwB1AI4AjgB1AHYAiACKAI8AjwCQAJEAkACSAJEAkwCUAJUAiwCWAJcAiwCXAIAAggCDAJgAmACDAIQAmQCEAIwAbgBGAIwAjQBzAI4AjgB2AJoAmgB2AIcAmQCIAJsAiACPAJsAmwCPAJEAnACTAJUAnACVAJ0AfAB7AJ4AnwCLAIIAnwCCAKAAoACCAJgAmACEAJkAoQCbAJEAogCjAKQAmwCgAJgAmACZAJsApQCmAKcAowCiAKgAowCoAKkAnwCgAKEAoACbAKEApQCcAJ0ApQCdAKYAqAClAKcAqACnAKoAjgCaAI0AHAAiAB0AGQABAAAAFgBMABcAFwBMAEoAFQAXAEsAqwBBADsAUAB/AFIAZQBUAFUAfwB+AFsAfwBbAFIAMAA8AHoAFQBLABsAJgCrACcAMQB4AB4AqACqAKkANgAdACAANwA2ACAAJwCrADsAMwA6ADYA', 'AQALAAoABAANACUAJgCrAEEAKQA+AD0AQADvAOwA6QDqANUA7QBXAdIA0QC5ALAAtgC3AK0AxQDEAMcA9wD2AP8ACQEIAV0AUwBKAEsAGwAYABkA', 'ACkqKWsqKWprKShqKGlqKGhpKCdoJ2doJ2ZnJyZmJmVmJmRlJmNkJiVjJWJjJWFiJSRhJGBhJF9gJCNfI15fIyJeIl1eIlxdIiFcIVtcISBbIFpbIFlaIB9ZH1hZH1dYHx5XHlZXHlVWHlRVHh1UHVNUHVJTHRxSHFFSHFBRHBtQG09QG05PGxpOGk1OGhlNGUxNGUtMGRhLGBdLF0pLFxZKFklKFkhJFkdIFhVHFRRHFEZHFEVGFERFFBNEExJEEkNEEkJDEkFCEkBBEj9AEhE/ERA/ED4/EA8+Dw4+Dj0+Djw9Dg08DQw8DDs8DDo7DAs6Cwo6Cjk6Cgk5CQg5CDg5CDc4CDY3CDU2CDQ1CAc0BwY0BjM0BjIzBjEyBgUxBQQxBDAxBC8wBC4vBAMuAy0uAwItAgEtASwtASssAQArACor']:['yDfINwc3BzeTN5M3kTqROiReJF4mOiY6wznDOZQ4lDhDO0M7CzsLO885zznIOcg5tDi0OFA6UDpcO1w7pTmlOaM5ozmmOaY58zrzOh47HjtqO2o7DzsPOxA7EDu+Or46aztrO4I6gjrvOe85ojmiOfQ69DoxOTE5MjgyOIU4hTgXOxc7bDtsO+U55TnmOeY5xDnEOXI4cjgcOBw4GzgbOHs5ezlBOEE46zfrN9E20TbMN8w3pTalNlRrVGsANwA3IHQgdKA6oDorOys7HzsfO4U7hTuAOoA6UTlROf82/zacOJw4qDmoOZY4lji9OL04+Tn5OTM6Mzp8Onw6CjoKOvox+jGYMpgySTJJMmMzYzM/Mz8zwDHAMQY1BjW2drZ2uDO4M5U4lTgCNwI3wDfAN+Q25Db5N/k3xzfHN5I3kjcROBE4YzljObU4tThkOWQ5pzmnObh2uHbmOOY4uXa5dn03fTfkOOQ41zfXN3E2cTYVNhU22DXYNYRhhGEVNBU0PzI/MpY0ljQZMRkxzy/PL5kwmTDpLuku1y/XL9wv3C/VMNUwDjEOMdYw1jAiMCIwRXRFdCkxKTHEMcQxVTJVMvg0+DRRNFE05DTkNEw2TDZBNkE2GjcaN0w4TDjnM+cz3zLfMgszCzPmM+YzKzUrNXI1cjX3Nfc1EjgSODU3NTf4Nfg1UDRQNPoy+jK7M7szsjGyMRoxGjGAMYAxjDGMMdUx1TG6M7ozOTc5Nzg3ODcZNxk35TjlOOox6jGxMbExDzEPMYExgTHpMekx6DHoMaw2rDaHNYc14zXjNX01fTX6N/o33C/0Ltcv9C7ZLtkukTCRMJIwkjBkMWQxGGwYbJA0kDSFYYVhwDnAOekuFS7pLlku6S70LtkuWS4VbBVsqDCoMKkwqTCCMYIxvze/N8Mvwy9DMEMwQzDuLsMv7i7DL4Euwy/qLtku6i4VbOouGzEbMUQwRDDEL8QvDjYONqxhrGGxNLE05TXlNZsymzLIM8gzhDOEMxgyGDIHMgcyPzE/MTQyNDJnMGcwtDG0MU8wTzCnMKcwLC8sLyQvJC+lM6UzJzQnNHh3eHdfM18zvGG8YWg0aDTNNM00ZzRnNMw0zDRSM1IzHDEcMfww/DAbMBswLC+gLiQvoC4sL+Quei96L3ov5C7bL9sv5jDmMGJ0YnRhMWExtmG2YYkyiTKIMogyt2G3YbphumGHMocyu2G7YfAx8DETMBMwGjAaMCcvJy8kL/sueS/lLnkveS95L2UuHy/uLR8vHy8fL8ouHy8PL9svDy+KL4ov6zDrMFEwUTB9MX0xfDF8Md0w3TDcMNwwuWG5YV4xXjErMSsxJy/fLicv+y4bMPsuOy87Lzsvly47L8ouii/KLlAwUDB7MXsxWTBZMCxsLGyfL58vny/fLu8v7y8sbL0uny+9LqAvvi6gL6AvoC+bLqAv4C46LzovOi80Ljovli6jL6MvHDAcMF8vMi5fL18vXy9dLzkvMi45Lzkvoy9dL6MvsS4cMLEuHDC9LnkvmS4gMCAwfjB+MBQzFDORNJE0sDSwNCA1IDXkNeQ10DbQNqA1oDXlNuU25jbmNps2mzb9Nv02/jb+Nh03HTe8NLw0bTZtNuE14TWjNKM0zjPOMwUzBTO8M7wzIzIjMjkyOTJxMXExozCjMCEwITDcL1Uu3C81Lnkvji6BL4EvgS/3Lnov9y6dL50vnS/3LgQwBDDjL+MvcjByMEAxQDHNMM0wKDIoMq80rzTiNeI1nTadNp42njZmNmY2nDacNog1iDU9ND00lzKXMiMxIzEGMAYweS/2Lvkv+S86MDow2DDYMAEyATJqM2ozZTVlNbcztzPtMe0xAzEDMSwxLDHCL8IvdS91LwUwBTA1LzUvdS9VLnUvei6dL8MugC+AL4Avwy40LzQvKjAqMK8wrzAKMQoxdjF2MXUydTLvNO80SzRLNOsx6zH7MPswuDC4MMEvwS81L3ouNS/ILn8vwi5/L38vfy+RLjMvMy8zL5EuxS7FLv4v/i9mMGYwgy+DL5gwmDBFL0Uvgi+CL8QuxC7ELqcuxC6RLlcwVzC7MLswRS/ILkUvZXRoL2gvaC+nLo0vjS+OL44vaC9ldK04rTizN7M3TnFOcbhhuGHZNtk24zjjOLd2t3biOOI4fDd8N9A50Dk=', 'AAABAAIAAwAEAAUAAwAFAAYABgAFAAcACAAJAAoACwAMAA0ACwANAA4ADQAMAA8AEAARAAAADwASABMAEwASABQAEwAUABUAEwAVABYAEwAWAA0AFwAYABYAFwAWABUAGQAXABUAFwAZABoAGwAZABQAFAAZABUAGwAUABIAHAARABAAHQAbAB4AGwAdABkAGgAZAB0ABQAdAB8ABQAEACAAIAAEACEACwAOAAgAFgAOAA0AIQAXACAAGgAgABcAGgAdAAUAGgAFACAAFwAhABgADwATAA0ACgALAAgAIgADAAYAIwAkACUAIwAlACYAIgAnACgAKAAnACkAKgArACwALAArAC0ALAAtAC4ALgAvADAAMQAyADMAMwA0ADUANQA0AAMANQADACIANQAiACgAKAApADYANgApADcANgA3ADgAOQA4ACoAOQAqADoAOgAqACwAOgAsAC4AOgAuADsAOgA7ADwAPAA7AD0APgAyADEAMQAzADUAMQA1ACgAPwAoADYAMQAoAD8ANgA4ADkAOQA6ADwAPAA9AD4AOQA+AD8AOQA8AD4APwA+ADEAOQA/ADYAQABBAEIAQwBBAEQARQBBAEAARgBHAEMASABDAEQASQBKAEsATAAlAEsASwAlACQASwAkAEkABwAFAB8ABwAfAE0ATQAfAB4AHgAfAB0AHgAbAE4ATwAeAE4AUAABAAAAUQAAABEAUgBTAFQADAALAFUAVgBSAFcACwAKAFUAWABZAFoAWABaAFsAXABbAF0AXQBeAF8AXwBgAGEAYgBjAGQAZABjAGUAZgBnAGgAZgBoAGkAagBrAGwAbQBAAG4AbgBAAG8AbwBAAEIAcABxAHIAcAByAHMAcwByAHQAdAByAHUAVgB1AHYAUgB2AFMAdwByAHEAeAB5AHoAeQB4AG8AQQB5AEIAQgB5AG8AeQBBAEMAewB8AH0AfQB8AAEAfQABAFAAUQBQAAAAdgB+AFMAdgB1AH8AfwB1AHIAfgB/AIAAgAB/AHIAgAByAHcAfQB6AHsAegCBAHgAfwB+AHYAdgBSAFYAYQBcAF0AYQBdAF8AYQCCAIMAgwCCAIQAhACCAIUAhgBiAGQAZABmAGkAZABpAIYAbABuAIcAhwBuAHgAhwB4AIgAiQCIAIEAcwB0AHUAcwB1AIoAiwCMAI0AigBYAFsAXABzAIoAcABcAGEAcABhAIMAjgCDAIQAjwBiAIYAhwCQAGwAbACQAGoAkQCQAIcAkQCHAIgAkQCIAJIAhgCTAI8AXACKAFsAcwBcAHAAcQBwAIMAiACJAJIAAQB8AJQAfAB7AEcAlAB8AEYAlQBIAJYATACWAJcASgCWAEwASgBMAEsAlAACAAEASABGAEMARgBIAJUAlQCWAEoATwBNAB4AmAACAJQAlQCUAEYAmACVAEoAmACUAJUASQCYAEoAbwB4AG4AmQBnAGYAmQBmAJoAZQBjAJsAnABjAGIAnQCFAJ4AngCFAIIAngCCAGAAYABfAJ8AnwBfAKAAoABfAF4AoQBeAF0AoQBdAFsAoQBbAFoAogBaAFkAowBlAKQAZQCjAKUApABlAJsApACbAKYApwCcAKgAqQCdAJ4AqgCeAGAAqQCeAKoAqgBgAJ8AWgCrAKEArACtAK4ArACuAK8ArACvALAArACwALEAmwCyAKYAsgCbAKcAsgCnALMAswCnAKwAswCsALEAqQCqALQAtAC1AKkAqQC1ALYAqACsAKcAtwAvALgAuQC4ALoAuwC8AL0AuwC9AL4AvwDAAMEAvgC/AMEAvwDCAMAAwgC/AMMAwgDDAMQAxADDAMUAxgDHAMUAxQDHAMQAyADJAMoAywDIALkAuADKALcAywC5AMwAuQC6AM0AzQC6AM4AzwDQANEAvAC7ANEAuwC+AMEAwQDAANIA0gDAANMA0wDAAMIA0wDCANQAwgDEANQA1ADEAMcAxgDVANYAxgDWAMcA1wDGANgA1wDYANkA2gDbANwA3QDeAN8A4ADhAMgA4ADIAMsA4ADLAOIAzQDMALkA4wDkANEA4wDRAOUA5QDRALsAuwDBANIA5gDSANMA5gDTAOcA5wDTANQA5wDUAOgAxwDWAOkA1QDGANcA6gDrAOwA7QDuAO8A7gDwAPEA7gDxANoA7gDaANwA7gDcAPIA8gDcAPMA8gDzAPQA9QDzAN0A3QDfAPUA9gDgAOIA9gDiAPcA+AD5APoA+gD5AOMA+gDjAPsA+wDjAOUA5QC7ANIA/ADoAP0A/QDoANQA/QDUAP4A/gDUAMcA/gDHAOkA/wAAAQEB8gACAe8A8gDvAO4A9ADzAPUAAwEEAfgA+AD6AAUB0gD7AOUA+wDSAOYABgHnAAcBBwHnAOgABwHoAPwABwH8AAgB8gD/AAEB8gABAQIB/wDyAPQACQEDAfgACQH4AAUBCgEGAQcBCgEHAQsBDAENAQ4BDgENAQ8BEAERARIBCQEFARMBEwEFARQBFAH7AOYAFAHmAAYBFQEWARcBFgEVARgBFgEYARkBGQEDARYBFgEDAQkBFgEJARMBFwEWARMBFwETARoBGgETARsBGwETARQBGwEUARwBHAEUAR0BvADRANAA7ADrAB4BHwHYACABvwC+ACEBIQG+AL0AIgG8ACMBIwG8ANAAIwHQACQBJAHQACUBJAElASYBJAEmAScBJwEmASgBKQErACoAKQEqADgAKQE4ADcAKgE3ACkAKgEpACsBKwEpACcALAEmAC0BLQEmACUALgEtAS8BLwEtASUALwElAEwALwFMAJcAMAEvAZcAMAGXADEBMgEwATEBMQGXAJYAMQGWAEgARAAzAUgANAFIADMBMwFEADUBMwE1ATQBNAE1ATYBNwE2AUUAOAFFAG0AOAFtAGsAZwA5AWgAOgFnADsBHgHrADwB2AAfAT0B2AA9AT4B2AA+AT8BPgE9AUABPgFAAUEBQAE9AUIBQAFCAUMBQgE9AR8BQgEfAUQBHwFFAUQBRQEfAUYBRgEgAcUARgHFAMMARgHDAEcBRwHDACEBIQHDAL8ASAEhAb0ASAG9ACIBSQEiASMBIwEkAScBSQEnAUoBSgEnASgBSwEpATcASwE3ACoBTAFNASwBTgEsAS0BTgEtAS4BMAEuAS8BTwEuATABUAEyATQBNAEyATEBNAExAUgAUQE2ATcBOAE3AUUAUgE4AWsAPAHrAFMBVAFAAUMBQwFCAUQBVQFDAUQBVgFEAUUBVwFFAUcBRwFFAUYBVwFHAVgBWAFHASEBSAEiAUkBSQEjAScBWQFJAUoBWQFKAU0BWQFNAUwBTAEsAU4BTgEuAVoBWgEuAU8BWwFPATIBWwEyAVABUAE0ATYBUAE2AVEBUAFRAVwBUQE3AV0BXQE3ATgBXQE4AVIBXQFSAV4BXwFgATkBYAFfAWEBXwFiAWMBQQFAAWQBZAFAAWUBZAFlAWYBZwFlAVQBZwFUAWgBVAFlAUABaQFoAVUBVQFUAUMBVAFVAWgBVgFpAVUBVgFVAUQBVgFFAWoBawFFAVcBbAFXAVgBWAEhAUgBWAFIAW0BSAFJAW0BWQFMAW4BTAFOAW4BbgFOAVoBbgFaAWwBWgFPAW8BbwFPAVsBbwFbAXABWwFQAVwBUQFdAXEBcQFdAV4BYQFyAWABYQFfAWMBYQFjAXMBYQFzAXQBdQF2AXcBeAF5AXcBeAF3AXYBegFnAWgBewF6AWgBewFoAWkBewFpAXwBfAFpAWoBagFpAVYBawFqAUUBawFXAWwBWQFtAUkBbQFZAW4BbAFaAW8BXAFwAVsBXAFRAXEBfQF+AV4BYQF/AYABgQGCAYMBhAF7AXwBhAF8AYUBhQF8AWoBawFsAW8BawFvAXABcAFcAXEBcAFxAX4BfgFxAV4BYQGAAXIBfwGGAYcBgQGDAXkBgQF5AXgBggGBAYgBggGIAYkBiAGBAYoBiwF6AXsBiwF7AYQBiwGEAX0BhQFqAWsBhQFrAXABhQFwAX4BhQF+AYQBhAF+AX0BfwFhAXQBfwF0AYYBfwGIAYABgAGIAYoBiAF/AYcBiAGHAYwBbgFsAVgBbgFYAW0BNQFFADYBRQA1AUEAQQA1AUQANAAEAAMAZABlAGYAmgBmAGUAmgBlAKUAjQGOAasAuAAvAC0AuAAtALoAKwC6AC0AvAAiAb0AuAC5AMoA8ADuAO0A2gCPAdsA3gDbAI8B3QDcANsA8wDcAN0A3gCQAd8A4QDJAMgAzADiAMsA+QDkAOMA5ADPANEAMgFPATABLgAtAC8AQABtAEUApwBjAJwAkQFeAKEApwCbAGMAogCNAasAogCrAFoAxQAgAcYABQH6APsAFAEFAfsABgHmAOcAFAEGAQoBFAEKAR0BIAHYAMYAZwCZADsB2wDeAN0ALgAwADsACgCSAVUAbABrAG0AbABtAG4AXwE5AWcAXwFnADoBXwE6AWIBiAGMAYkBeQBDAHsAegB5AHsARwB7AEMAkwGUAZUBYACCAGEAjQCTAYsAgQCIAHgAkwGVAYsAfABHAEYAogBZAJYBHwEgAUYBoQCrAJEByADKALkA', 'IQAYABYADgAIAAkAlgGiAI0BjgGrAJEBXgCgAJ8AqgC0ALUARQJMAksCQQI2AjcC9QEoA0ICJQMkAzkCLQOgAZ8BpQGtAa8BuAGbAcsBygHJAdUB1AHSAccBxgFOAmECYAJ4AnUCJgNxAogC2gCPAd4A4QDJAMoAtwAvADAAOwA9AD4AMgAzADQABAA=', 'AEdIAEVHRUZHRURGRIdGREOHQ4aHQ0KGQoWGQkGFQUCFQISFQD+EP4OEP4KDPz6CPoGCPoCBPj2APTyAPDuAOzqAOn+AOn5/Ojl+OX1+OTh9OHx9ODd8N3t8NzZ7Nnp7Nnl6NjV5NTR5NHh5NHd4NDN3M3Z3MzJ2MnV2MjF1MXR1MTB0MHN0MHJzMC9yLy5yLi1yLSxyLHFyLHBxLCtwK29wK25vKypuKm1uKiltKShtKGxtKCdsJ2tsJyZrJmprJiVqJWlqJSRpJGhpJCNoI2doIyJnIiFnIWZnISBmIGVmIGRlIGNkIB9jHx5jHh1jHWJjHWFiHWBhHRxgHBtgG19gG15fG11eG1xdGxpcGhlcGVtcGRhbGBdbFxZbFlpbFhVaFRRaFFlaFFhZFBNYExJYEhFYERBYEFdYEFZXEA9WDw5WDlVWDg1VDQxVDAtVC1RVCwpUCglUCVNUCVJTCVFSCVBRCQhQCAdQB09QB05PB01OBwZNBgVNBQRNBExNBEtMBEpLBANKA0lKAwJJAgFJAUhJAQBI']).map((s,i)=>{
  const bytes=Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  return i===3?bytes:new Uint16Array(bytes.buffer)
 });
 const count=pairs.length/2;
 const mirror=new T.BufferGeometry();
 const samples=[];
 const state=buildState(man),q=new T.Vector3();
 const srcPos=state?.src.attributes.position||p;
 const bind=new T.BufferAttribute(new Float32Array(count*6),3);
 for(let j=0;j<count;j++){
  const l=pairs[j*2],r=pairs[j*2+1],x=srcPos.getX(l);
  const t=l===r?0:x/(x-srcPos.getX(r));
  samples.push([l,r,t]);
  const y=srcPos.getY(l)*(1-t)+srcPos.getY(r)*t;
  const z=srcPos.getZ(l)*(1-t)+srcPos.getZ(r)*t;
  bind.setXYZ(j,l===r?x:0,y,z);bind.setXYZ(j+count,l===r?-x:0,y,z)
 }
 // Shoulder and upper-arm influence in the scan reached both eyes.
 // Bind this face and its seam to the head, retaining the authored neck
 // contribution along the jaw. Centerline weights match on both sides.
 const neck=id=>{
  const a=g.attributes.skinIndex,b=g.attributes.skinWeight;
  for(let k=0;k<4;k++)if(a.getComponent(id,k)===31)return b.getComponent(id,k);
  return 0
 };
 for(const [name,a] of Object.entries(g.attributes)){
  const {itemSize:n,normalized}=a;
  const out=new T.BufferAttribute(new a.array.constructor(count*2*n),n,normalized);
  mirror.setAttribute(name,out);
  for(let j=0;j<count;j++){
   const [l,r,t]=samples[j];
   if(name==='skinIndex'||name==='skinWeight'){
    const w=neck(l)*(1-t)+neck(r)*t;
    const x=name==='skinIndex'?32:1-w,y=name==='skinIndex'?31:w;
    out.setXYZW(j,x,y,0,0);out.setXYZW(j+count,x,y,0,0);
    continue
   }
   for(let d=0;d<n;d++){
    const direction=name==='tangent'&&(d===0||d===3)||name==='position'&&d===0||name==='normal'&&d===0;
    const v=a.getComponent(l,d)*(1-t)+a.getComponent(r,d)*t;
    out.setComponent(j,d,v);out.setComponent(j+count,d,direction?-v:v)
   }
  }
 }
 const ids2=[];
 for(let j=0;j<panel.length;j+=3)ids2.push(panel[j],panel[j+1],panel[j+2],count+panel[j+2],count+panel[j+1],count+panel[j]);
 mirror.setIndex(ids2);
 const portrait=new T.SkinnedMesh(mirror,man.material);
 portrait.name='Repaired portrait';portrait.frustumCulled=false;
 portrait.bind(man.skeleton,man.bindMatrix);
 // Share the per-wearer material through dye and detail changes.
 let override;
 Object.defineProperty(portrait,'material',{configurable:true,get:()=>override??man.material,set:m=>{override=m===man.material?null:m}});
 man.parent.add(portrait);
 function refresh(){
  const {position:pos,normal,tangent}=mirror.attributes;
  const lowerOnly=state?.drag&&!state.face;
  for(let j=0;j<count;j++){
   const [l,r,t]=samples[j];
   if(lowerOnly&&bind.getY(j)>1.55)continue;
   const x=l===r?p.getX(l):0,y=p.getY(l)*(1-t)+p.getY(r)*t,z=p.getZ(l)*(1-t)+p.getZ(r)*t;
   pos.setXYZ(j,x,y,z);pos.setXYZ(j+count,-x,y,z);
   if(state?.drag)continue;
   for(const name of ['normal','tangent']){
    const a=g.attributes[name],b=mirror.attributes[name];if(!a)continue;
    for(let k=0;k<a.itemSize;k++){
     let v=a.getComponent(l,k)*(1-t)+a.getComponent(r,k)*t;
     if(name==='normal'&&k===0&&l!==r)v=0;
     if(name==='tangent'&&k===3)v=a.getComponent(l,k);
     b.setComponent(j,k,v);b.setComponent(j+count,k,k===0||k===3?-v:v)
    }
   }
  }
  pos.needsUpdate=normal.needsUpdate=true;
  if(tangent)tangent.needsUpdate=true
 }

 const rim=[3468, 3471, 3276, 3277, 2743, 3481, 2335, 2336, 3514, 2342, 2320, 2869, 2872, 2876, 2317, 3512, 3524, 3523, 251, 1530, 1531, 1518, 246, 868, 864, 861, 249, 272, 1520, 266, 265, 1485, 719, 1273, 1272, 1474, 1471, 1469, 1466, 1491, 1492, 736, 735, 737, 812, 1229, 743, 817, 810, 878, 877, 879, 2884, 2885, 2824, 2831, 2764, 3233, 2826, 2758, 2756, 2757, 3488, 3487, 3463, 3466];
 const collar=far?[2221, 1994, 1428, 1059, 1314, 1350, 5534, 5533, 5918, 2712, 2972, 5859, 6093, 4578, 4354, 5268, 3862, 5336, 3229]:[9857, 9807, 9831, 9348, 8997, 8412, 7968, 7303, 7106, 6831, 6707, 7053, 7187, 6754, 25373, 6180, 25589, 25595, 25591, 25593, 27812, 6543, 7477, 30090, 8543, 25326, 25097, 25095, 29013, 25098, 11553, 12032, 12438, 12720, 28823, 24408, 27514, 24405, 24140, 27398, 23951, 23952, 28693, 17400, 17705, 18470, 27244, 18427, 19124, 18918, 18555, 18672, 18196, 23769, 23768, 16805, 16918, 16877, 16697, 16458, 16233, 15489, 14584, 14197];

 const geo=new T.BufferGeometry(),coords=[],colors=[],bones=[],weights=[],index=[];
 const sm=T.MathUtils.smoothstep;
 const donor=new Map(),stitchIDs=[],seam=new Map();
 for(const head of [true,false]){
  const o=head?a.cranium:a,maps=head?donor:new Map();
  function copy(i){
   if(maps.has(i))return maps.get(i);
   let x=o.pos[i*3],y=o.pos[3*i+1],z=o.pos[3*i+2];
   if(!head){y-=1.5547;z-=.0085}
   const key=[x,y,z].map(a=>Math.round(a*16000)).join('/');
   if(!head&&seam.has(key)){maps.set(i,seam.get(key));return seam.get(key)}
   const id=coords.length/3;maps.set(i,id);
   if(head&&y<.061)seam.set(key,id);
   const side=x<0?35:12;

   const X=x,Y=y,Z=z;
   const front=sm(z,.005,.048),low=1-sm(y,.130,.180);
   x*=.83+.22*sm(y,-.020,.061)+.115*front*low;
   z=z*(.79+.31*sm(y,-.035,.060))-.019*sm(y,.015,.067)*(1-front);
   const shirt=1-sm(y,-.079,-.009);
   const clavicle=1-sm(y,-.111,-.056);
   x*=1-.175*shirt-.14*clavicle;
   z*=1-.29*clavicle;
   const ax=Math.abs(x);
   if(ax>.055&&clavicle>0)x-=Math.sign(x)*(ax-.055)*clavicle*.65;
   z-=.031*shirt;
   if(head){
    const temple=sm(Math.abs(x),.057,.082)*sm(z,.005,.040)*(1-sm(y,.098,.156));
    x*=1-.026*temple;
    const ear=sm(Math.abs(X),.068,.078)*sm(Y,.028,.049)*(1-sm(Y,.114,.145))*(1-sm(Z,.011,.035))*sm(Z,-.052,-.029);
    x+=(X*1.036-x)*ear;
    y+=.004*ear;
    z+=(Z*.93+.022-z)*ear;
   }
   y=1.448+y*(y<=0?1.060:.928);
   if(hat&&!hat.userData.earcups){
    const knit=hat.userData.knit703,crown=knit?1.576:1.609;
    const tuck=sm(y,crown-.018,crown+.044);
    x*=1-.13*tuck;z-=tuck*(z+.018)*.125;y-=tuck*(knit?.042:.022);
   }
   if(hat?.userData.crown108){
    // The secondary rear scan is wider than the original skull at
    // its upper seam. Keep that hidden seam inside the swept hair.
    const blend=sm(-z,.044,.089)*sm(y,1.515,1.564);
    const r=Math.hypot(x/.095,(z+.01)/.115);
    const t=blend*Math.max(0,1-.864/Math.max(r,.001));
    x*=1-t;z-=(z+.01)*t;
   }
   coords.push(x,y,z);
   const h=sm(y,1.413,1.482),neck=sm(y,1.324,1.416)*(1-h),amount=sm(Math.abs(x),.017,.080);
   const rest=1-h-neck;
   bones.push(32,31,11,side);
   weights.push(h,neck,rest*(1-.64*amount),rest*.64*amount);
   const shade=sm(y,1.407,1.456)*(1-sm(y,1.466,1.499))*(.18+.25*sm(z,-.017,.041));
   const neckline=(1-sm(y,1.401,1.439))*sm(z,-.022,.004);
   const tone=.715+.26*sm((o.shade[i]??233)/255,.25,.92)-shade+.152*neckline;
   // Open necklines use the clavicle underlay rather than the sweater.
   // Blend the rear scan into the same pigment as the front neckline.
   const blend=bare?1-sm(y,1.398,1.445):0,base=blend*(.78+.22*sm(y,1.255,1.405));
   colors.push((1-blend)*tone+base*.827,(1-blend)*tone**1.13+base*.96,(1-blend)*tone**1.26+base*.92);
   return id
  }
  for(let j=0;j<o.idx.length;j+=3){
   const a=o.idx[j],b=o.idx[j+1],c=o.idx[j+2];
   if(head&&!(skull[(j/3)>>3]>>((j/3)%8)&1))continue;
   if(!head&&(o.pos[a*3+1]<1.447||Math.abs(o.pos[a*3])>.113))continue;
   index.push(copy(a),copy(b),copy(c))
  }
 }

 const cnt=coords.length/3;
 const skin=mirror.attributes.skinIndex,weight=mirror.attributes.skinWeight;
 const original=state?.src.attributes.position||p;
 const links=new Map();
 function link(a,b){
  if(!links.has(a))links.set(a,new Set());
  links.get(a).add(b)
 }
 for(const id of face){
  const cid=coords.length/3;
  stitchIDs.push(cid);
  q.fromBufferAttribute(bind,id);coords.push(q.x,q.y,q.z);
  const cheek=sm(Math.abs(q.x),.038,.068)*(1-sm(Math.abs(q.y-1.52),.007,.045));
  const brow=sm(q.y,1.568,1.598);
  const tone=.965+.071*brow;

  colors.push(tone,tone-.255*cheek+.104*brow,tone-.255*cheek+.127*brow);
  for(let i=0;i<4;i++){
   bones.push(skin.getComponent(id,i));weights.push(weight.getComponent(id,i));
  }
 }
 for(const id of rim)stitchIDs.push(donor.get(id));
 for(let i=0;i<join.length;i++)index.push(stitchIDs[join[i]]);

 for(let i=0;i<index.length;i+=3)for(let k=0;k<3;k++){
  const a=index[i+k],b=index[i+(k+1)%3];
  link(a,b);link(b,a)
 }
 const border=coords.length/3;
 // These hairstyles expose the donor cranium instead of the scanned
 // ears. Traverse only its raised cartilage component, stopping at the
 // groove behind the lobe. Keep all stitched face and neck indices fixed.
 const ears117=new Uint8Array(cnt),frontier=[];
 for(const i of donor.values()){
  const x=Math.abs(coords[3*i]),y=coords[3*i+1],z=coords[3*i+2];
  if(x>.09&&y>1.502&&y<1.554&&z>-.013&&z<.021)frontier.push(i)
 }
 for(const i of frontier){
  if(i>=cnt||ears117[i])continue;
  const x=Math.abs(coords[3*i]),y=coords[3*i+1],z=coords[3*i+2];
  const root=.073+.009*sm(y,1.499,1.551);
  if(x<=root||y<1.489||y>1.561||z<-.017||z>.031)continue;
  ears117[i]=48+Math.max(1,Math.round(15*sm(x,root,root+.007)*sm(y,1.489,1.5)*(1-sm(y,1.554,1.561))));
  for(const j of links.get(i)||[])if(j<cnt&&!ears117[j])frontier.push(j)
 }
 const skinEnd=index.length;
 if(!jacket){
  let last;
  for(const id of collar){
   const base=coords.length/3;
   q.fromBufferAttribute(original,id);
   const x=q.x,y=q.y,z=q.z,s=Math.sign(x)||1;
   const a=Math.abs(x);
   const flap=sm(z,-.019,.003)*(1-sm(a,.062,.075));
   const insideX=x/(.0001+Math.hypot(x,z+.035))*.051+flap*s*.019;
   const insideZ=-.025+(z+.035)/(.0001+Math.hypot(x,z+.035))*.057-flap*.027;
   for(const k of [0,.24,.54,.82,.94,1,1.12]){
    const line=k===1?1:(k>1?.63:(k>.8?.91:1));
    const h=y+(1.395-y)*k+(k<1?.002*Math.sin(k*3.14):k>1?-.018+.018*flap:0);
    const soft=k>0?1:0;
    const neck=sm(z,-.008,.009)*(1-sm(a,.057,.074));
    coords.push(x+(insideX-x)*k+soft*neck*.009*s,h+soft*neck*.001,z+(insideZ-z)*k-.008*soft*neck);
    for(let i=0;i<4;i++){
     bones.push(g.attributes.skinIndex.getComponent(id,i));weights.push(g.attributes.skinWeight.getComponent(id,i));
    }
    colors.push(.391*line,.071*line,.030*line);
   }
   if(last!=null)for(let j=0;j<6;j++)index.push(base+j,last+j,last+j+1,last+j+1,base+j+1,base+j);
   last=base;
  }
 }
 // The rear head scan includes the sweater facing in its last material
 // group. Record both cuts before packing the crowd draw.
 geo.userData.portrait128={first:cnt,end:border};
 geo.setIndex(index);
 geo.addGroup(0,skinEnd,0);if(index.length>skinEnd)geo.addGroup(skinEnd,index.length-skinEnd,1);

 const attr=(name,arr,d=3,type=Float32Array)=>geo.setAttribute(name,new T.BufferAttribute(new type(arr),d));
 attr('position',coords);attr('color',colors);attr('skinIndex',bones,4,Uint16Array);attr('skinWeight',weights,4);
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86});
 const wool=mat.clone();
 const head=new T.SkinnedMesh(geo,[mat,wool]);
 head.name='Occipital';head.frustumCulled=false;
 head.bind(man.skeleton,man.bindMatrix);man.parent.add(head);
 // Feather the painted complexion into the entire sewn portrait edge.
 // In bind space the narrow transition stays registered through sculpting.
 const edge=portraitEdges128.get(count);
 const soft=new T.BufferAttribute(edge||new Uint8Array(2*count),1,true);
 if(!edge){
  const limit=far?.019:.014;
  for(let i=0;i<count;i++){
   const x=Math.abs(bind.getX(i)),y=bind.getY(i),z=bind.getZ(i);
   if(y<1.400||y>1.700)continue;
   let best=limit*limit;
   for(const j of face){
    const dx=x-Math.abs(bind.getX(j)),dy=y-bind.getY(j),dz=z-bind.getZ(j);
    best=Math.min(best,dx*dx+dy*dy+dz*dz)
   }
   // Protect the brows, eyes and mouth as the edge turns up the temple
   // and down beneath the jaw. Corresponding vertices agree exactly.
   const guard=best<1e-10?1:Math.max(sm(x,.032,.057),sm(y,1.570,1.598),1-sm(y,1.445,1.470));
   const value=guard*(1-sm(Math.sqrt(best),0,limit));
   soft.setX(i,value);soft.setX(i+count,value)
  }
  portraitEdges128.set(count,soft.array)
 }
 mirror.setAttribute('joinAlpha',soft);
 g.setAttribute('joinAlpha',new T.BufferAttribute(new Uint8Array(p.count),1,true));
 const originalMaterial=man.material,skinMat=man.material=originalMaterial.clone();
 const basePatch=originalMaterial.onBeforeCompile;
 const skinTone=new T.Color(),browTone=new T.Color();
 skinMat.customProgramCacheKey=()=>originalMaterial.customProgramCacheKey()+(bare?'/scoop129':'/contour128');
 skinMat.onBeforeCompile=function(s,r){
  basePatch.call(this,s,r);
  s.uniforms.browSkin={value:skinTone};s.uniforms.browFibre={value:browTone};
  s.vertexShader='attribute float joinAlpha; varying float blendRim; varying vec3 temple;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n blendRim=joinAlpha; temple=position;');
  s.fragmentShader='varying float blendRim; varying vec3 temple;uniform vec3 browSkin,browFibre;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float cheek=smoothstep(.038,.068,abs(temple.x))*(1.-smoothstep(.007,.045,abs(temple.y-1.52)));
  float brow128=smoothstep(1.568,1.598,temple.y);
  vec3 rim128=vec3(.965)-vec3(0.,.255,.255)*cheek+vec3(.071,.175,.198)*brow128;
  // The UV border includes the old face colour in the fine brow hairs.
  // Recompose that fringe on the wearer's complexion, preserving its grain.
  float tx=abs(temple.x);
  if(temple.y>1.565&&temple.y<1.607&&temple.z>.055&&tx>.006&&tx<.071) {
   vec3 sampleColor=texture2D(map,vMapUv).rgb;
   float grey=dot(sampleColor,vec3(.28,.62,.10));
   float coverage=1.-smoothstep(.04,.28,grey);
   float windowBrow=smoothstep(1.565,1.576,temple.y)*(1.-smoothstep(1.594,1.607,temple.y))
     *smoothstep(.006,.014,tx)*(1.-smoothstep(.061,.071,tx));
   float dark=1.-smoothstep(.15,.53,dot(browSkin,vec3(.28,.62,.10)));
   vec3 blended=mix(browSkin*clamp(grey/.43,.75,1.08),browFibre*clamp(sqrt(grey/.041),.37,1.47),coverage);
   diffuseColor.rgb=mix(diffuseColor.rgb,blended,windowBrow*dark);
  }
  diffuseColor.rgb=mix(diffuseColor.rgb,browSkin*rim128,blendRim);
  if(${bare?'false':'true'}){
  float neckPatch=smoothstep(1.365,1.389,temple.y)*(1.-smoothstep(.030,.049,abs(temple.x)))*(1.-smoothstep(1.414,1.442,temple.y));
  diffuseColor.rgb=mix(diffuseColor.rgb,browSkin*vec3(1.035,1.027,1.022),neckPatch*.87);
  if(temple.y>1.390&&temple.y<1.411&&abs(temple.x)<.045&&temple.z>-.004)diffuseColor.rgb=browSkin*vec3(1.02,1.04,1.02);
  }
  `);
 };
 function set(spec){
  mat.color.set(/^#[a-f0-9]{6}$/i.test(spec.skinColor)?spec.skinColor:'#F6B691');
  skinTone.copy(mat.color);
  browTone.set(/^#[a-f0-9]{6}$/i.test(spec.browColor)?spec.browColor:'#522b1e');
  const stamp=state?.version||0;
  if(stamp===head.userData.version)return;
  head.userData.version=stamp;
  refresh();
  const attr=geo.attributes.position;
  for(let i=0;i<coords.length;i+=3){
   if(state?.drag&&!state.face&&coords[i+1]>1.55)continue;
   q.fromArray(coords,i);state?.map(q,null,ears117[i/3]);
   // Fade positive forehead projection back into the swept crown.
   // Keep the neutral profile and the lower brow fully editable.
   if(q.z>coords[i+2]&&q.y>1.590&&q.z>.060){
    const tuck=sm(q.y,1.590,1.612)*(1-sm(Math.abs(q.x),.013,.042));
    q.z-=(q.z-coords[i+2])*tuck
   }
   attr.setXYZ(i/3,q.x,q.y,q.z)
  }
  for(let i=0;i<face.length;i++){
   const pt=mirror.attributes.position,j=face[i];
   attr.setXYZ(stitchIDs[i],pt.getX(j),pt.getY(j),pt.getZ(j))
  }
  attr.needsUpdate=true;if(state?.drag)return;geo.computeVertexNormals();
  const n=geo.attributes.normal;
  for(let i=border;i<coords.length/3;i++){
   const id=collar[Math.floor((i-border)/7)];
   const t=(i-border)%7;
   const qn=q.fromBufferAttribute(g.attributes.normal,id);
   const f=t>0?Math.min(1,t*.42):0;
   qn.x*=1-f*.77;qn.y+=f;qn.z*=1-f*.56;qn.normalize();
   n.setXYZ(i,qn.x,qn.y,qn.z)
  }
  for(let i=0;i<face.length;i++){
   const id=face[i];q.fromBufferAttribute(mirror.attributes.normal,id);
   n.setXYZ(stitchIDs[i],q.x,q.y,q.z);
  }
  const R=new T.Vector3();
  for(let iter=0;iter<6;iter++){
   const buf=n.clone();
   for(const [id,set]of links){
    const x=coords[3*id],y=coords[3*id+1],z=coords[3*id+2];
    if(y<1.395||y>1.653||z<.030||id>=cnt)continue;
    R.fromBufferAttribute(buf,id);
    q.set(0,0,0);
    for(const other of set){
     q.x+=buf.getX(other);q.y+=buf.getY(other);q.z+=buf.getZ(other)
    }
    q.normalize().lerp(R,.22).normalize();n.setXYZ(id,q.x,q.y,q.z)
   }
  }
  for(let i=0;i<cnt;i++){
   const x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i);
   if(y>1.427||z<-.033)continue;
   const amount=(1-sm(y,1.414,1.446))*sm(z,-.029,-.009);
   q.fromBufferAttribute(n,i);
   if(bare)R.set(x,.1*Math.hypot(x,z+.016),z+.016).normalize();
   else R.set(x*10,.22,1).normalize();
   q.lerp(R,.94*amount).normalize();n.setXYZ(i,q.x,q.y,q.z)
  }
  n.needsUpdate=true
 }
 set(spec);
 return {set,head,dispose(){portrait.removeFromParent();mirror.dispose();head.removeFromParent();geo.dispose();mat.dispose();wool.dispose();if(man.material===skinMat)man.material=originalMaterial;skinMat.dispose();if(man.geometry===g)man.geometry=src;releaseGarment(src,g)}}
}
