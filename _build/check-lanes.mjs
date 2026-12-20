import assert from 'node:assert/strict';
import {runningLine,trackTop} from '../lane.js';

// Independently project the painted edges into phone, tablet and picker views.
// Red track, snow and stadium lane two have different source coordinates.
for (const [height,floor,unit] of [[844,646,102],[390,302,57],[568,436,67],[1024,781,131],[154,129,41]]) {
  const feet=runningLine(floor,unit);
  assert.ok(Math.abs(feet-(floor+unit*.04))<=.5);
  for (const [stadium,rows,first,last] of [[false,98,5,23],[true,128,17,33]]) {
    const top=trackTop(height,feet,stadium);
    const edge=row=>top+row*(height-top)/rows;
    assert.ok(Math.abs((edge(first)+edge(last))/2-feet)<=.5,'Lane centre drift at height '+height);
  }
}
