/* MAYA — musiques originales, composées en direct pour chaque moment */
'use strict';
(()=>{
const note=n=>220*Math.pow(2,n/12);
/* accords (demi-tons depuis La3), tempo, instruments */
const P={
 quotidien:{t:.42,acc:[[3,7,10,14],[-2,2,5,9],[0,3,7,10],[-4,0,3,7]],mel:[15,14,10,null,12,10,7,null,14,12,10,7,null,10,12,null],v:'piano'},
 romance:{t:.62,acc:[[-4,0,3,10],[3,7,10,14],[-2,2,5,12],[0,3,7,14]],mel:[15,null,null,14,null,12,null,null,17,null,null,15,null,14,null,null],v:'cordes'},
 mystere:{t:.5,acc:[[0,3,7],[-1,3,6],[-4,0,3],[-5,-1,2]],mel:[24,null,27,null,23,null,null,18,null,24,null,null,31,null,29.6,null],v:'boite'},
 boucle:{t:.7,acc:[[-7,0,5],[-7,1,5],[-7,0,5],[-8,0,4]],mel:[12,null,null,null,11,null,null,null,12,null,null,null,6,null,null,null],v:'cloche'},
 boss:{t:.22,acc:[[-12,-5,0,3],[-16,-9,-4,0],[-14,-7,-2,2],[-17,-10,-5,-1]],mel:[12,null,15,12,null,17,15,null,19,null,17,15,null,14,15,null],v:'taiko'},
 fin:{t:.55,acc:[[3,7,10,15],[-4,0,3,8],[-2,2,5,10],[3,7,10,15]],mel:[10,12,15,null,14,null,12,null,10,null,14,17,null,15,null,null],v:'piano'}};
let sortie=null,bus=null,actif=null,pas=0,quand=0,bruit=null;
function son(f,t,dur,vol,type,attaque=.01,envers=false){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(.0001,t);if(envers){g.gain.exponentialRampToValueAtTime(vol,t+dur*.9);g.gain.exponentialRampToValueAtTime(.0001,t+dur)}
  else{g.gain.exponentialRampToValueAtTime(vol,t+attaque);g.gain.exponentialRampToValueAtTime(.0001,t+dur)}
  o.connect(g);g.connect(bus);o.start(t);o.stop(t+dur+.05)}
function tambour(t,vol,f){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(40,t+.22);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.4)}
const I={
 /* piano et guitare */
 piano(m,a,i,t,d){if(i%8===0)a.forEach((n,k)=>son(note(n),t+k*.05,d*7,.05,'triangle'));else if(i%2===0)son(note(a[(i/2)%a.length]),t,d*2.5,.035,'triangle');
   if(m!=null){son(note(m),t,d*3,.07,'sine');son(note(m+12),t,d,.012,'sine')}},
 /* cordes légères */
 cordes(m,a,i,t,d){if(i%4===0)a.forEach(n=>{son(note(n),t,d*5,.022,'sawtooth',d*1.6);son(note(n)*1.004,t,d*5,.022,'triangle',d*1.6)});if(m!=null)son(note(m),t,d*3,.06,'triangle',.15)},
 /* boîte à musique légèrement fausse */
 boite(m,a,i,t,d){if(m!=null){son(note(m)*(1+Math.sin(i*2.7)*.008),t,d*3,.05,'sine',.004);son(note(m+19),t,d,.008,'sine')}if(i%8===0)son(note(a[0]-12),t,d*7,.05,'sine',.4)},
 /* la cloche, jouée à l'envers */
 cloche(m,a,i,t,d){if(i%8===0)for(const[r,v]of[[1,.08],[2.01,.04],[2.76,.03],[5.4,.012]])son(note(a[0])*r,t,d*7,v,'sine',.01,true);if(m!=null)son(note(m),t,d*3,.025,'sine',.5)},
 /* taiko et chœur */
 taiko(m,a,i,t,d){if(i%4===0)tambour(t,.5,140);if(i%8===6||i%16===11)tambour(t,.3,190);
   if(i%8===0)a.forEach(n=>{son(note(n),t,d*8,.03,'sawtooth',d*2);son(note(n+12)*1.006,t,d*8,.014,'sawtooth',d*3)});if(m!=null)son(note(m),t,d*1.6,.05,'square',.02)}};
window.partition=nom=>{window.partitionNom=nom;
  if(!nom||look.music||(typeof AC==='undefined'||!AC)){if(actif&&bus){const b=bus;b.gain.linearRampToValueAtTime(0,AC.currentTime+.6);setTimeout(()=>b.disconnect(),900)}actif=null;bus=null;return}
  if(actif===nom)return;
  if(bus){const b=bus;b.gain.linearRampToValueAtTime(0,AC.currentTime+.6);setTimeout(()=>b.disconnect(),900)}
  bus=AC.createGain();bus.gain.value=0;bus.gain.linearRampToValueAtTime(.75,AC.currentTime+1);bus.connect(AC.destination);actif=nom;pas=0;quand=AC.currentTime+.05};
/* coup de cloche isolé */
window.sonCloche=()=>{if((typeof AC==='undefined'||!AC)||look.fx)return;const t=AC.currentTime,avant=bus;bus=AC.createGain();bus.gain.value=.9;bus.connect(AC.destination);
  for(const[r,v]of[[1,.25],[2.01,.12],[2.76,.08],[5.4,.03]])son(146*r,t,5/Math.sqrt(r),v,'sine');bus=avant};
setInterval(()=>{if(!actif||!bus||look.music||document.hidden){if(actif&&look.music)window.partition(null);return}
  const p=P[actif];if(quand<AC.currentTime)quand=AC.currentTime+.05;
  while(quand<AC.currentTime+.3){I[p.v](p.mel[pas%p.mel.length],p.acc[Math.floor(pas/8)%p.acc.length],pas,quand,p.t);quand+=p.t;pas++}},100);
})();
