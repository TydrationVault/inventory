// Match the visible crank arm and the rider's two foot targets. The
// standard 144 mm arms stay exact on earlier saves and at 4'8" or above.
export function crankRadius716(inches){
 return Number.isInteger(inches)&&inches>=48&&inches<56?.080+.008*(inches-48):.144
}
