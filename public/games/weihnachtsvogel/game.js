import {verteilen} from "./geschenke.js";
import {startKit,createLoop} from '../shared/kit/kit.js';
import {vogel,schmuck,paket,namen} from './figuren.js';
import {zimmer} from './zimmer.js';

const T=window.THREE, $=id=>document.getElementById(id);
const kit=startKit({key:'weihnachtsvogel',orientation:'any',
  pause:()=>loop.pause(),resume:()=>loop.resume()});
const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,140);
const renderer=new T.WebGLRenderer({canvas:$('szene'),antialias:true});
renderer.setPixelRatio(Math.min(1.6,window.devicePixelRatio || 1));
scene.background=new T.Color('#255c60');
const lampe=new T.DirectionalLight(0xffefd7,.78);
lampe.position.set(-5,9,5);
scene.add(lampe,new T.HemisphereLight(0xfff6ee,0xffcfb3,.69));
const pip=vogel(scene), teile=namen.map((_,i)=>schmuck(scene,i));
const pakete=[0,1,2].map(i=>paket(scene,i));
let toys=[];
let raum, zeit=0, phase='menu', flug=null, getragen=null, ende=0, auswahl=-1;
const dekoriert=new Set(), offen=new Map(), fund=[0,1,2,3,4,5];
let rueckflug=null, ruhe=[.51,.59];
const bild=p=>{const v=p.clone().project(camera); return [(1+v.x)/2,(1-v.y)/2];};
const zielort=i=>raum.fundorte[fund[i]];
const baumOrt=()=>raum.root.clone().add(new T.Vector3(0,raum.h*.49,0));
const front=(x,y)=>raum.ort(x,y,raum.H*1.35);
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
  $('ziele').replaceChildren();auswahl=-1;
  const geschenk=dekoriert.size===6;
  pakete.forEach(({g})=>{g.visible=geschenk;});
  $('zahl').textContent=geschenk?'🎁 '+offen.size+' / 3':'🎄 '+dekoriert.size+' / 6';
  $('hilfe').hidden=!!flug||phase!=='play';
  if(phase!=='play'||flug)return;
  function knopf(name,p,aktion,w=0,h=0){
    const b=document.createElement('button'),[x,y]=bild(p);
    b.className='ziel'; b.setAttribute('aria-label',name);
    b.style.left=x*100+'%'; b.style.top=y*100+'%';
    b.style.width=(w||1.41*raum.u)/raum.W*100+'%';
    b.style.height=(h||1.41*raum.u)/raum.H*100+'%';
    b.onclick=()=>{if(!kit.paused&&!flug)aktion();};
    $('ziele').appendChild(b);return b;
  }
  if(geschenk){
    $('auftrag').textContent='🎁 Öffne deine Geschenke!';
    pakete.forEach(({g},i)=>{
      if(offen.has(i))return;
      const p=g.position.clone();p.y+=.62*raum.u;
      knopf('Geschenk '+(i+1),p,()=>fliegen('oeffnen',i,p),1.9*raum.u,1.8*raum.u);
    });
  }else if(getragen!==null){
    $('auftrag').textContent='🎄 Jetzt zum Baum!';
    knopf('Weihnachtsbaum',baumOrt(),()=>fliegen('schmuecken',getragen,raum.plaetze[getragen]),raum.r*2.15,raum.h*1.08).classList.add('baum');
  }else{
    $('auftrag').textContent='✨ Finde den Schmuck!';
    teile.forEach((g,i)=>{
      if(!dekoriert.has(i))knopf(namen[i],zielort(i),()=>fliegen('holen',i,zielort(i)));
    });
  }
}
function fliegen(art,i,p){
  const [x,y]=bild(p);
  if(rueckflug)ruhe=flugort();
  rueckflug=null;
  flug={art,i,von:ruhe,nach:[x,Math.max(.18,y-.98*raum.u/raum.H)],t:0};
  $('auftrag').textContent=art==='holen'?'🐦 '+namen[i]:art==='oeffnen'?'🎁 Was ist drin?':'🎄 Pip schmückt den Baum!';
  anzeigen();
}
function ankommen(){
  const {art,i,nach}=flug; flug=null; ruhe=nach;
  if(art==='holen')getragen=i;
  if(art==='schmuecken'){
    dekoriert.add(i);getragen=null;
    if(dekoriert.size===6)toys=verteilen(pakete);
    rueckflug={nach:[.56,.42],t:0};
  }
  if(art==='oeffnen'){
    offen.set(i,zeit);rueckflug={nach:[.39,.56],t:0};
    if(offen.size===3){phase='jubel';ende=zeit+3;}
  }
  positionen();anzeigen();kit.sound.richtig();
  if(art==='oeffnen')$('auftrag').textContent='🎁 '+toys[i]+'!';
}
function starten(){
  phase='play'; getragen=null; flug=null; dekoriert.clear(); offen.clear();
  toys=[];
  rueckflug=null; ruhe=[.51,.57];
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
kit.input.on('links',()=>markieren(-1)); kit.input.on('rechts',()=>markieren());
kit.input.on('aktion',()=>{
  if(phase==='menu'||phase==='ende')starten();
  else if(auswahl<0)markieren();
  else $('ziele').children[auswahl]?.click();
});
document.querySelectorAll('[data-action]').forEach(b=>b.onclick=starten);
function update(dt){
  zeit+=dt;
  if(rueckflug){
    rueckflug.t+=dt/.65;
    if(rueckflug.t>=1){ruhe=rueckflug.nach;rueckflug=null;}
  }
  if(flug){
    flug.t+=dt/.82;
    if(flug.t>=1)ankommen();
  }
  if(phase==='jubel'&&zeit>=ende){
    phase='ende';kit.setState('end');kit.show('ende');kit.sound.gewonnen();
    $('hud').hidden=$('auftrag').hidden=true;loop.setMaxFps(12);
  }
}
function flugort(){
  const weg=flug||rueckflug;
  if(!weg)return ruhe;
  const t=weg.t, b=t*t*(3-2*t);
  return ruhe.map((v,i)=>v+b*(weg.nach[i]-v)-(i?.088*Math.sin(Math.PI*t):0));
}
function render(){
  if(!raum)return;
  raum.animiere(zeit);
  const [x,y]=flugort();
  pip.g.position.copy(front(x,y));
  pip.g.position.y+=Math.sin(zeit*3)*.07;
  pip.g.scale.setScalar(raum.u*.83);
  pip.g.rotation.y=flug?Math.sign(flug.nach[0]-x)*.6:.16*Math.sin(zeit*1.5);
  pip.fluegel.forEach((f,i)=>{f.rotation.z=(i?1:-1)*(.18+.52*Math.sin(zeit*(flug?21:8)));});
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
  if(raum)scene.remove(raum.raum);
  raum=zimmer(scene,camera,width/height);
  positionen();anzeigen();render();
});
kit.show('start');kit.setState('menu');loop.setMaxFps(12);loop.start();
window.SPIEL={state:()=>({phase,geschenke:toys,anzahl:dekoriert.size,getragen,offen:offen.size,fliegt:!!flug}),zeitraffer:n=>{loop.timeScale=n;}};
