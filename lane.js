// floorY is the physics reference. Running frames have shoes and contact
// shadows just below it. Align the scenery instead of moving hit tests.
export const runningLine=(floorY,unit)=>Math.round(floorY+unit*.04);

// The artwork fills the distance from its top edge to the screen bottom.
// Red track (and snow) spans rows 5–22 of 98, stadium lane two 17–32 of 128.
export function trackTop(height,line,stadium=false) {
  const center=stadium ? 25 : 14;
  const rows=stadium ? 128 : 98;
  return Math.round(line-(height-line)*center/(rows-center));
}
