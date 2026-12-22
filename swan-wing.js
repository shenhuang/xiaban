// Shoulder at (0,0). Use scale(-1,1) to place a left wing.
// Each pair is a trailing edge and the satin patch catching the spotlight.
const quills=[
 ['M3 1 C31 -14 22 -45 42 -56 Q57 -63 59 -75 Q61 -80 63 -74 C67 -54 54 -43 44 -37 Q36 -12 8 7Z',
  'M25 -21 C36 -61 55 -46 61 -75 Q61 -57 45 -49 Q35 -44 25 -21Z'],
 ['M12 -2 Q25 -18 40 -38 C52 -51 63 -47 69 -65 Q73 -72 73 -62 C72 -39 52 -26 37 -20 L13 3Z',
  'M34 -29 C51 -47 62 -39 71 -64 Q69 -46 52 -39 Q43 -36 34 -29Z'],
 ['M11 0 C32 -14 39 -31 50 -34 Q69 -39 75 -51 Q79 -55 78 -47 C75 -27 51 -16 33 -12 L23 4Z',
  'M38 -22 C52 -34 64 -26 76 -49 Q73 -34 59 -31 Q45 -28 38 -22Z'],
 ['M12 3 C35 -4 30 -20 58 -21 Q70 -23 77 -34 Q81 -37 79 -29 C72 -11 48 -6 22 7Z',
  'M35 -11 C50 -22 62 -11 77 -32 C68 -14 55 -20 35 -11Z'],
 ['M7 1 Q18 8 39 -7 C54 -15 63 -7 75 -17 Q80 -20 76 -13 C63 4 44 2 13 10Z',
  'M31 1 C49 -11 62 0 75 -15 Q68 -7 55 -6 Q45 -7 31 1Z'],
 ['M8 1 C25 -6 40 -1 52 1 Q65 2 69 -3 Q75 -6 70 1 C59 13 39 12 14 11Z',
  'M29 5 Q43 0 51 4 Q61 6 68 1 Q61 9 46 6 Q35 4 29 5Z'],
 ['M6 5 Q15 -2 31 6 Q45 14 55 10 Q61 8 58 12 Q45 23 25 16 Q12 13 6 5Z',
  'M24 8 Q38 15 55 13 Q40 20 24 8Z']
].map(pair=>pair.map(d=>new Path2D(d)));
const silk=[
 ['M2 2 C20 -11 17 -35 35 -49 Q39 -55 39 -50 Q35 -20 18 -5 L7 3Z',
  'M10 -3 C24 -17 19 -32 37 -49 Q27 -39 25 -27 Q22 -13 10 -3Z'],
 ['M3 3 C28 -9 24 -31 43 -35 Q49 -37 54 -45 Q56 -49 56 -44 Q54 -28 37 -20 Q31 -6 6 7Z',
  'M21 -7 Q31 -29 40 -30 Q50 -33 54 -43 Q51 -31 42 -28 Q32 -25 21 -7Z'],
 ['M8 3 Q20 -2 32 -17 Q38 -23 47 -24 Q54 -25 60 -32 Q63 -36 62 -30 C57 -12 33 -12 28 0 L11 7Z',
  'M27 -6 Q35 -18 46 -19 Q56 -20 60 -30 Q57 -19 48 -17 Q38 -17 27 -6Z'],
 ['M9 4 C25 4 29 -11 44 -11 Q54 -11 60 -18 Q65 -21 60 -13 C55 -5 42 -4 32 2 Q21 10 9 4Z',
  'M24 2 Q33 -7 47 -7 Q55 -7 59 -15 Q56 -5 45 -5 Q36 -5 24 2Z'],
 ['M12 4 Q25 4 42 -1 Q48 -1 55 -5 Q62 -8 56 -2 Q48 6 36 5 Q25 9 12 4Z',
  'M31 5 Q36 1 43 2 Q50 2 55 -2 Q52 3 43 3 Q36 3 31 5Z'],
 ['M2 3 C19 -2 22 11 45 8 Q51 7 46 11 Q29 20 2 3',
  'M20 8 Q31 11 42 11 Q32 15 20 8']
].map(pair=>pair.map(d=>new Path2D(d)));
const tuft=new Path2D('M-1 0 Q16 0 19 -19 Q22 -26 27 -28 Q28 -18 21 -12 Q34 -23 42 -22 Q38 -13 28 -11 Q37 -13 45 -13 Q40 -5 29 -3 Q35 -4 41 -2 Q36 5 24 4 Q28 6 32 9 Q10 13 -1 0Z');
const seam=new Path2D('M2 1 Q18 -2 23 -17 M13 2 Q33 -11 40 -17 M18 4 Q30 -5 39 -7 M17 5 Q28 4 34 0');
const celestial=['#20113d','#5e35ac','#25113e','#090e3c','#dcadff','#f8dcff','#feb0fa'];
const glacial=['#5795d5','#faffff','#bcedff','#6bb6ff','#ecfffe','#ffffff','#94faff'];
function sat(n){return Math.max(0,Math.min(1,n))}
function smooth(n){n=sat(n);return n*n*(3-2*n)}
function gleam(c,x,y,size,col) {
  c.save();c.translate(x,y);c.scale(size,size);
  c.fillStyle=col;
  c.beginPath();c.moveTo(-.85,0);c.quadraticCurveTo(-.1,-.07,0,-1.27);c.quadraticCurveTo(.1,-.07,.85,0);c.quadraticCurveTo(.1,.07,0,1.27);c.quadraticCurveTo(-.1,.07,-.85,0);c.fill();
  c.fillStyle='#fffdf2';c.fillRect(-.18,-.18,.36,.36);c.restore();
}
export function drawWing(c,dark,open,t,small=false) {
  const [ink,high,base,low,rim,tint,glint]=dark?celestial:glacial;
  const f=smooth(open);
  c.save();c.lineJoin=c.lineCap='round';
  c.rotate(.39*(1-f));
  c.scale(.30+.70*f,.32+.68*smooth(open*1.22));
  const glow=c.createRadialGradient(46,-28,3,46,-28,53);
  glow.addColorStop(0,dark?'#bc57ffb4':'#78ccffb4');glow.addColorStop(1,'#96dafc00');
  c.fillStyle=glow;c.fillRect(-4,-82,108,144);
  const layers=[quills,silk];
  const aurora=c.createLinearGradient(51,-74,15,10);
  aurora.addColorStop(0,dark?'#ffe8fa':'#ffffff');
  aurora.addColorStop(.27,dark?'#a67dff':'#ffffff');
  aurora.addColorStop(.63,dark?'#eb9cff':'#ffffff');
  aurora.addColorStop(1,dark?'#835dfd':'#eef8ff');
  for(const [k,group] of layers.entries()) {
    const satin=c.createLinearGradient(43,-59,28,12);
    satin.addColorStop(0,high);satin.addColorStop(.48,base);satin.addColorStop(.75,k?high:low);satin.addColorStop(1,base);
    for(let j=0;j<group.length;j++) {
      const flex=1-smooth((open-.03*j)/(1-.03*j)),[a,b]=group[j];
      c.save();c.rotate((.17-j*.062)*flex+.025*Math.sin(t*4+j*.36));
      c.strokeStyle=rim;c.lineWidth=3;c.stroke(a);
      c.strokeStyle=ink;c.lineWidth=1.6;c.stroke(a);
      c.fillStyle=satin;c.fill(a);
      c.fillStyle=aurora;c.fill(b);
      c.restore();
    }
  }
  c.strokeStyle=ink;c.lineWidth=1.5;c.stroke(tuft);
  c.fillStyle=dark?'#472579':'#edfcff';c.fill(tuft);
  c.strokeStyle=dark?'#8a56d5':'#9cc5fa';c.lineWidth=1.7;c.stroke(seam);
  c.globalAlpha*=smooth((open-.42)/.58);
  if(dark){
    c.beginPath();c.moveTo(31,-6);c.lineTo(48,-16);c.lineTo(62,-13);c.lineTo(56,-34);c.lineTo(42,-41);
    c.lineWidth=1.2;c.strokeStyle='#ffe19c';c.stroke();
    for(const [x,y,r] of [[31,-6,2],[48,-16,4],[62,-13,2.9],[56,-34,5.5],[42,-41,2.6]]){
      const g=c.createRadialGradient(x,y,0,x,y,9);
      g.addColorStop(0,'#ffac58bc');g.addColorStop(1,'#fe99ef00');
      c.fillStyle=g;c.fillRect(x-9,y-9,18,18);
      gleam(c,x,y,r,'#fff2a9');
    }
  } else {
    c.save();c.translate(56,-29);
    for(let j=0;j<6;j++) {
      c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,10);
      c.moveTo(-2,8);c.lineTo(0,5);c.lineTo(2,8);
      c.lineWidth=3.1;c.strokeStyle='#2391fc';c.stroke();c.lineWidth=1.15;c.strokeStyle='#f4ffff';c.stroke();
    }
    gleam(c,0,0,4,'#ffffff');c.restore();
  }
  if(small) {c.restore();return;}
  for(let j=0;j<10;j++){
    const x=31+(j*7)%37,y=6-((j*13)%47),v=(1+Math.cos(t*6+j*.73))*.5;
    gleam(c,x,y,.9+v*1.45,j%3?glint:tint);
  }
  for(const [x,y,z] of [[61,-73,4],[76,-46,3],[73,-15,4],[54,10,2],[31,-42,3]]){
    const q=(1+Math.sin(x+t*7))*.5;
    const g=c.createRadialGradient(x,y,0,x,y,13);
    g.addColorStop(0,dark?'#f298ffba':'#008fffa0');
    g.addColorStop(1,'#fe99ef00');
    c.fillStyle=g;c.fillRect(x-13,y-13,26,26);
    gleam(c,x,y,z*(.66+q),dark?'#fff1ff':'#faffff');
  }
  c.restore();
}
