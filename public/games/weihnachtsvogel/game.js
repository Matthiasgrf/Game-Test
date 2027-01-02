import {steuerung} from './steuerung.js';
import {verteilen} from "./geschenke.js";
import {startKit,createLoop} from '../shared/kit/kit.js';
import {vogel,schmuck,paket,namen} from './figuren.js';
import {zimmer} from './zimmer.js';

const T=window.THREE, $=id=>document.getElementById(id);
const kit=startKit({key:'weihnachtsvogel',orientation:'any',
  pause:()=>{steuer.loslassen();loop.pause();},resume:()=>{steuer.loslassen();loop.resume();}});
const steuer=steuerung(kit.input);
const scene=new T.Scene(), camera=new T.PerspectiveCamera(36,1,.1,100);
const raum=zimmer(scene);
const schatten=new T.Mesh(new T.CircleGeometry(.65,32),
  new T.MeshBasicMaterial({color:0x341324,transparent:true,opacity:.32,depthWrite:false}));
schatten.rotation.x=-Math.PI/2;
scene.add(schatten);
const startort=new T.Vector3(0,2.85,7.2);
const ort=startort.clone(), richtung=new T.Vector3(), tempo=new T.Vector3();
const renderer=new T.WebGLRenderer({canvas:$('szene'),antialias:true});
renderer.setPixelRatio(Math.min(1.6,window.devicePixelRatio || 1));
scene.background=new T.Color('#255c60');
const lampe=new T.DirectionalLight(0xffefd7,.78);
lampe.position.set(-5,9,5);
scene.add(lampe,new T.HemisphereLight(0xfff6ee,0xffcfb3,.69));
const pip=vogel(scene), teile=namen.map((_,i)=>schmuck(scene,i));
const pakete=[0,1,2].map(i=>paket(scene,i));
let toys=[];
let zeit=0, phase='menu', flug=null, getragen=null, ende=0, auswahl=-1;
const dekoriert=new Set(), offen=new Map(), fund=[0,1,2,3,4,5];
let aktiv=false, winkel=0;
const ziele=[];
const bild=p=>{const v=p.clone().project(camera); return [(1+v.x)/2,(1-v.y)/2];};
const zielort=i=>raum.fundorte[fund[i]];
const baumOrt=()=>raum.root.clone().add(new T.Vector3(0,raum.h*.49,0));
// Anflugpunkte liegen knapp über dem Schmuck bzw. vor der Tanne.
function anflug(art,p){
  if(art==='schmuecken')return baumOrt().add(new T.Vector3(-1,0,raum.r*.82));
  return p.clone().add(new T.Vector3(0,art==='holen'?1.06:3.55,.47));
}
function positionen(){
  teile.forEach((g,i)=>{
    const fertig=dekoriert.has(i);
    g.position.copy(fertig?raum.plaetze[i]:zielort(i));
    g.scale.setScalar(raum.u*(fertig?.84:1));
  });
  pakete.forEach(({g},i)=>{
    g.position.copy(raum.geschenke[i]);
    g.scale.setScalar(raum.u*1.36);
  });
}
function anzeigen(){
  $('steuerung').hidden=phase!=='play';
  camera.clearViewOffset();
  ziele.length=0;
  $('ziele').replaceChildren();auswahl=-1;
  const geschenk=dekoriert.size===6;
  pakete.forEach(({g})=>{g.visible=geschenk;});
  $('zahl').textContent=geschenk?'🎁 '+offen.size+' / 3':'🎄 '+dekoriert.size+' / 6';
  $('hilfe').hidden=!!flug||phase!=='play';
  if(phase!=='play'||flug)return;
  function knopf(name,p,aktion,w=0,h=0){
    const b=document.createElement('button'),[x,y]=bild(p);
    ziele.push({b,x,y});
    b.className='ziel'; b.setAttribute('aria-label',name);
    b.style.left=x*100+'%'; b.style.top=y*100+'%';
    const breite=w||1.32*raum.u, hoehe=h||1.32*raum.u;
    b.style.width=Math.abs(bild(p.clone().add(new T.Vector3(breite,0,0)))[0]-x)*100+'%';
    b.style.height=Math.abs(bild(p.clone().add(new T.Vector3(0,hoehe,0)))[1]-y)*100+'%';
    b.onclick=()=>{if(!kit.paused&&!flug)aktion();};
    $('ziele').appendChild(b);return b;
  }
  if(geschenk){
    $('auftrag').textContent='🎁 Öffne deine Geschenke!';
    pakete.forEach(({g},i)=>{
      if(offen.has(i))return;
      const p=g.position.clone();p.y+=.62*raum.u;
      knopf('Geschenk '+(i+1),p,()=>fliegen('oeffnen',i,g.position),1.9*raum.u,1.8*raum.u);
    });
  }else if(getragen!==null){
    $('auftrag').textContent='🎄 Jetzt zum Baum!';
    knopf('Weihnachtsbaum',baumOrt(),()=>fliegen('schmuecken',getragen),raum.r*2.15,raum.h*1.08).classList.add('baum');
  }else{
    $('auftrag').textContent='✨ Finde den Schmuck!';
    teile.forEach((g,i)=>{
      if(!dekoriert.has(i))knopf(namen[i],zielort(i),()=>fliegen('holen',i,zielort(i)));
    });
  }
}
function fliegen(art,i,p){
  tempo.setScalar(0);
  aktiv=false;
  const nach=anflug(art,p);
  flug={art,i,von:ort.clone(),nach,t:0,dauer:.45+ort.distanceTo(nach)/10};
  $('auftrag').textContent=art==='holen'?'🐦 '+namen[i]:art==='oeffnen'?'🎁 Was ist drin?':'🎄 Pip schmückt den Baum!';
  anzeigen();
}
function ankommen(){
  const {art,i}=flug; flug=null;
  if(art==='holen')getragen=i;
  if(art==='schmuecken'){
    dekoriert.add(i);getragen=null;
    if(dekoriert.size===6)toys=verteilen(pakete);

  }
  if(art==='oeffnen'){
    offen.set(i,zeit);
    if(offen.size===3){phase='jubel';ende=zeit+3;}
  }
  positionen();anzeigen();kit.sound.richtig();
  if(art==='oeffnen')$('auftrag').textContent='🎁 '+toys[i]+'!';
}
function starten(){
  phase='play'; getragen=null; flug=null; dekoriert.clear(); offen.clear();
  toys=[];
  ort.copy(startort); tempo.setScalar(0); winkel=0; aktiv=false; steuer.loslassen();
  for(let i=5;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [fund[i],fund[j]]=[fund[j],fund[i]];
  }
  kit.setState('play');kit.show(null);loop.setMaxFps(30);
  $('hud').hidden=$('auftrag').hidden=false;
  positionen();anzeigen();
}
function markieren(step=1){
  const z=Array.from($('ziele').children);
  if(!z.length||kit.paused)return;
  auswahl=auswahl<0?0:(auswahl+step+z.length)%z.length;
  z.forEach((b,i)=>b.classList.toggle('tipp',i===auswahl));
  z[auswahl].focus({preventScroll:true});
}
$('hilfe').onclick=()=>markieren();

kit.input.on('aktion',()=>{
  if(phase==='menu'||phase==='ende')starten();
  else if(auswahl<0)markieren();
  else $('ziele').children[auswahl]?.click();
});
document.querySelectorAll('[data-action]').forEach(b=>b.onclick=starten);
function inReichweite(){
  if(getragen!==null){
    const dx=ort.x-raum.root.x, dz=ort.z-raum.root.z;
    if(Math.hypot(dx,dz*1.32)<raum.r+1.12)fliegen('schmuecken',getragen);
    return;
  }
  const geschenk=dekoriert.size===6;
  const art=geschenk?'oeffnen':'holen';
  let abstand=1.48, ziel=-1;
  (geschenk?pakete:teile).forEach((_,i)=>{
    if(geschenk?offen.has(i):dekoriert.has(i))return;
    const punkt=geschenk?raum.geschenke[i].clone().add(new T.Vector3(0,1.65,.4)):anflug(art,zielort(i));
    const dist=ort.distanceTo(punkt);
    if(dist<abstand){abstand=dist;ziel=i;}
  });
  if(ziel>=0)fliegen(art,ziel,geschenk?raum.geschenke[ziel]:zielort(ziel));
}

function begrenzen(){
  ort.x=T.MathUtils.clamp(ort.x,-7.65,7.65);
  ort.z=T.MathUtils.clamp(ort.z,1.04,11.3);
  // Die Tanne wird nach oben schmaler. Seitlich an den Zweigen entlanggleiten.
  const dx=ort.x-raum.root.x, dz=(ort.z-raum.root.z)*1.4;
  const abstand=Math.hypot(dx,dz);
  const rand=Math.max(0,raum.r*(1.16-ort.y/raum.h)+.42);
  if(abstand<rand){
    const a=Math.atan2(dz,dx);
    ort.x=raum.root.x+rand*Math.cos(a);
    ort.z=raum.root.z+rand*Math.sin(a)/1.4;
  }
  const unten=raum.bodenhoehe(ort)+(getragen===null?.76:1.49);
  ort.y=T.MathUtils.clamp(ort.y,unten,7.56);
}

function steuern(dt){
  steuer.richtung(richtung);
  const eingabe=richtung.lengthSq()>0;
  // Ein bewusst angetipptes Ziel übernimmt den Flug bis zur nächsten Eingabe.
  if(!eingabe)aktiv=false;
  if(eingabe&&!aktiv&&flug&&!flug.nah){
    flug=null;
    anzeigen();
  }
  aktiv=eingabe;
  if(flug){
    flug.t=Math.min(1,flug.t+dt/flug.dauer);
    const t=flug.t;
    ort.lerpVectors(flug.von,flug.nach,t*t*(3-2*t));
    ort.y+=Math.min(.78,flug.dauer*.55)*Math.sin(Math.PI*t);
    begrenzen();
    if(t===1)ankommen();
  }else{
    tempo.lerp(richtung.multiplyScalar(5.4),1-Math.exp(-14*dt));
    if(tempo.lengthSq()<.001)tempo.setScalar(0);
    ort.addScaledVector(tempo,dt);
    begrenzen();
    if(eingabe||tempo.lengthSq()){
      inReichweite();
      if(flug)flug.nah=true;
    }
  }
  const v=flug?richtung.subVectors(flug.nach,flug.von):tempo;
  const soll=Math.hypot(v.x,v.z)>.1?Math.atan2(v.x,v.z):0;
  winkel+=Math.atan2(Math.sin(soll-winkel),Math.cos(soll-winkel))*(1-Math.exp(-10*dt));
}

function update(dt){
  zeit+=dt;
  if(phase==='play')steuern(dt);
  if(phase==='jubel'&&zeit>=ende){
    phase='ende';kit.setState('end');kit.show('ende');kit.sound.gewonnen();
    $('hud').hidden=$('auftrag').hidden=true;loop.setMaxFps(12);
  }
}
function render(){
  raum.animiere(zeit);
  // Am Rand mit Pip mitschwenken. Die Zielknöpfe folgen derselben Projektion.
  camera.clearViewOffset();
  const [x,y]=bild(ort);
  const dx=x-T.MathUtils.clamp(x,.13,.87);
  const dy=y-T.MathUtils.clamp(y,.27,.76);
  if(dx||dy)camera.setViewOffset(camera.aspect,1,dx*camera.aspect,dy,camera.aspect,1);
  for(const ziel of ziele){
    ziel.b.style.left=(ziel.x-dx)*100+'%';
    ziel.b.style.top=(ziel.y-dy)*100+'%';
  }
  raum.baumsicht(ort.z<raum.root.z && Math.abs(ort.x-raum.root.x)<raum.r+1 && ort.y<raum.h);
  const boden=raum.bodenhoehe(ort);
  schatten.position.set(ort.x,boden+.03,ort.z);
  schatten.material.opacity=.42-.032*(ort.y-boden);
  pip.g.position.copy(ort);
  pip.g.position.y+=Math.sin(zeit*3)*.07;
  pip.g.scale.setScalar(.79);
  pip.g.rotation.set(tempo.y*-.045,winkel+.08*Math.sin(zeit*1.5),-tempo.x*.045,'YXZ');
  pip.fluegel.forEach((f,i)=>{f.rotation.z=(i?1:-1)*(.18+.52*Math.sin(zeit*(flug||aktiv?21:8)));});
  if(getragen!==null){
    const g=teile[getragen];g.position.copy(pip.g.position);
    g.position.y-=.91*raum.u;g.position.z+=.19;
  }
  pakete.forEach(({deckel,toy},i)=>{
    const a=offen.has(i)?Math.min(1,(zeit-offen.get(i))*1.6):0;
    deckel.position.y=.78+1.6*a;deckel.rotation.z=a*1.7;
    deckel.scale.setScalar(1-a);deckel.visible=a<1;
    toy.visible=a>0;toy.scale.setScalar(a);
    toy.position.y=.74*a+.07*Math.sin(zeit*4+i);
  });
  renderer.render(scene,camera);
}
const loop=createLoop({update,render});
kit.viewport.onResize(({width,height})=>{
  if(!width||!height)return;
  renderer.setSize(width,height,false);
  camera.aspect=width/height;
  const dist=23, neigung=camera.aspect<1?.63:.46;
  camera.fov=T.MathUtils.radToDeg(2*Math.atan(Math.max(7.7,8.7/camera.aspect)/dist));
  camera.position.set(0,2.9+dist*Math.sin(neigung),5.45+dist*Math.cos(neigung));
  camera.lookAt(0,2.9,5.45);
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  positionen();anzeigen();render();
});
kit.show('start');kit.setState('menu');loop.setMaxFps(12);loop.start();
window.SPIEL={state:()=>({phase,geschenke:toys,anzahl:dekoriert.size,getragen,offen:offen.size,ort:ort.toArray(),fliegt:!!flug||tempo.lengthSq()>0}),zeitraffer:n=>{loop.timeScale=n;}};
