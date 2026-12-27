import {ball,box,teil,stern,klassiker,gold,rot,weiss,dunkel} from './figuren.js';

const rosa='#ff729d', blau='#249cde', gruen='#67bd45', orange='#ff8225',
  lila='#9952cf', braun='#99502b', mint='#25ccba', grau='#91a5bd';
const seiten=[-1,1];
const motive=new Map();
['Teddybär','Lokomotive','Ente'].forEach((name,i)=>motive.set(name,g=>klassiker(g,i)));

function augen(g,y,z,x=.16){
  for(const s of seiten){
    ball(g,dunkel,s*x,y,z,.055,.071,.04);
    ball(g,weiss,s*x-.018,y+.025,z+.033,.018);
  }
}
function rund(g,c,y,r,h){
  teil(g,'rund',c,0,y,0,r,h,r);
}
function spitze(g,c,y,r,h,x=0){
  return teil(g,'kegel',c,x,y,0,r,h,r);
}

// Kuscheltiere mit eigenen Ohren, Schnauzen und Pfoten
for(const [name,c] of Object.entries({Hase:weiss,Katze:orange,Panda:weiss,Schwein:rosa,
  Elefant:grau,Frosch:gruen,Hund:braun,Einhorn:weiss,Pinguin:dunkel})){
  motive.set(name,g=>{
    ball(g,c,0,.4,0,.36,.4,.29);
    ball(g,weiss,0,.35,.17,.27,.3,.15);
    ball(g,c,0,.84,0,.46,.39,.35);
    for(const s of seiten){
      const x=s*.32;
      ball(g,name==='Pinguin'?orange:c,s*.23,.11,.21,.17,.11,.18);
      switch(name){
        case 'Hase':
          ball(g,c,x*.66,1.26,0,.115,.34,.1).rotation.z=-s*.18;
          ball(g,rosa,x*.66,1.3,.07,.064,.22,.05).rotation.z=-s*.18;break;
        case 'Panda':
          ball(g,dunkel,x,1.12,0,.17);
          ball(g,dunkel,x*.5,.86,.31,.135,.16,.06);
          ball(g,weiss,x*.5,.86,.36,.082);break;
        case 'Elefant':
          ball(g,c,s*.43,.87,0,.26,.33,.13);
          ball(g,rosa,s*.47,.87,.09,.16,.22,.07);break;
        case 'Frosch':ball(g,weiss,x*.64,1.12,.16,.16);break;
        case 'Hund':ball(g,'#51282a',s*.4,.79,.05,.14,.33,.15).rotation.z=s*.28;break;
        case 'Pinguin':ball(g,weiss,x*.5,.82,.26,.2,.24,.1);break;
        default:spitze(g,c,1.17,.16,.36,x).rotation.z=-s*.32;
      }
    }
    if(name==='Frosch'){
      augen(g,1.14,.31,.205);
      ball(g,dunkel,0,.76,.34,.16,.045,.02);
      return;
    }
    augen(g,.87,name==='Panda'?.43:name==='Pinguin'?.36:.33);
    if(name==='Schwein'){
      ball(g,'#f64275',0,.73,.34,.2,.13,.09);
      for(const s of seiten)ball(g,braun,s*.07,.73,.42,.032);
    }else if(name==='Elefant'){
      for(let i=0;i<8;i++)ball(g,c,.18*(i/7)**4,.74-.055*i,.35+.014*i,.094);
    }else if(name==='Pinguin')ball(g,orange,0,.73,.37,.14,.065,.09);
    else ball(g,['Hase','Katze','Einhorn'].includes(name)?rosa:dunkel,0,.73,.35,.09,.06,.05);
    if(name==='Einhorn'){
      spitze(g,gold,1.38,.11,.47);
      [rosa,lila,mint].forEach((f,i)=>ball(g,f,(i-1)*.14,1.16,.19,.12));
    }
  });
}

function raeder(g){
  for(const s of seiten){
    ball(g,dunkel,s*.37,.2,.27,.2,.2,.095);
    ball(g,weiss,s*.37,.2,.36,.09);
  }
}
motive.set('Rennauto',g=>{
  box(g,rot,0,.39,0,1.31,.32,.54);
  ball(g,blau,-.1,.54,0,.38,.32,.26);
  box(g,gold,0,.4,.28,1.32,.08,.04);
  box(g,rot,-.57,.67,0,.27,.08,.55);
  raeder(g);
});
motive.set('Feuerwehr',g=>{
  box(g,rot,0,.48,0,1.3,.47,.54);
  box(g,rot,.39,.77,0,.52,.52,.53);
  box(g,blau,.4,.84,.27,.38,.24,.03);
  ball(g,blau,.39,1.05,0,.11);
  for(const y of [.8,.99])box(g,weiss,-.27,y,0,.81,.05,.08);
  for(let i=0;i<5;i++)box(g,grau,-.61+i*.17,.89,0,.05,.22,.07);
  raeder(g);
});
motive.set('Rakete',g=>{
  ball(g,weiss,0,.74,0,.32,.59,.32);
  spitze(g,rot,1.25,.25,.43);
  ball(g,blau,0,.84,.3,.155,.155,.05);
  for(const s of seiten)spitze(g,rot,.36,.17,.55,s*.3);
  ball(g,gold,0,.16,0,.13,.23,.12);
});
motive.set('Segelboot',g=>{
  ball(g,blau,0,.24,0,.65,.22,.28);
  box(g,braun,0,.8,0,.06,1.1,.06);
  for(const s of seiten)teil(g,'kegel',s>0?rot:weiss,s*.24,.85,0,.23,.8,.09);
  box(g,gold,.12,1.35,0,.27,.14,.07);
});
motive.set('Hubschrauber',g=>{
  ball(g,gold,.14,.65,0,.52,.39,.34);
  ball(g,blau,.39,.72,.19,.25,.24,.16);
  box(g,gold,-.43,.67,0,.53,.12,.12);
  box(g,dunkel,-.62,.73,.09,.07,.52,.05).rotation.z=.64;
  box(g,dunkel,.1,1.07,0,.07,.23,.07);
  box(g,dunkel,0,1.18,0,1.36,.06,.11);
  for(const s of seiten)box(g,grau,s*.22,.24,0,.07,.29,.07);
  box(g,dunkel,0,.1,0,1,.08,.12);
});
motive.set('Heißluftballon',g=>{
  box(g,braun,0,.18,0,.41,.29,.36);
  for(const s of seiten)box(g,gold,s*.17,.43,0,.04,.36,.05);
  ball(g,rot,0,.98,0,.52,.55,.48);
  ball(g,gold,0,.98,0,.32,.56,.51);
});

motive.set('Eistüte',g=>{
  spitze(g,'#dc8941',.39,.31,.78).rotation.z=Math.PI;
  ball(g,rosa,-.19,.85,0,.29);
  ball(g,mint,.19,.85,0,.29);
  ball(g,weiss,0,1.19,0,.26);
  ball(g,rot,.05,1.45,0,.085);
});
motive.set('Lolli',g=>{
  rund(g,weiss,.4,.046,.8);
  [rosa,weiss,rosa,gold].forEach((c,i)=>ball(g,c,0,.96,i*.055,.47-i*.11,.47-i*.11,.09));
});
motive.set('Torte',g=>{
  rund(g,rosa,.36,.53,.61);
  rund(g,weiss,.42,.54,.11);
  rund(g,weiss,.7,.56,.14);
  for(const s of seiten)ball(g,rot,s*.33,.82,.16,.105);
  rund(g,blau,.96,.06,.42);
  ball(g,gold,0,1.27,0,.08,.15,.08);
});
motive.set('Bonbon',g=>{
  ball(g,rosa,0,.6,0,.39);
  ball(g,weiss,0,.6,0,.15,.4,.4);
  for(const s of seiten)spitze(g,mint,.6,.27,.39,s*.5).rotation.z=s*Math.PI/2;
});
motive.set('Keks',g=>{
  ball(g,'#d58843',0,.56,0,.54,.54,.15);
  for(let i=0;i<7;i++)ball(g,braun,.32*Math.sin(i),.56+.32*Math.cos(i),.124,.068);
  stern(g,0,.56,.16,.2,weiss);
});
motive.set('Lebkuchenmann',g=>{
  ball(g,braun,0,.58,0,.29,.36,.18);
  ball(g,braun,0,1.09,0,.33);
  for(const s of seiten){
    ball(g,braun,s*.35,.7,0,.26,.12,.12).rotation.z=s*.32;
    ball(g,braun,s*.18,.24,0,.13,.26,.13).rotation.z=s*.4;
  }
  augen(g,1.15,.3,.12);
  for(const y of [.46,.65])ball(g,rot,0,y,.19,.061);
});

motive.set('Sonnenblume',g=>{
  rund(g,gruen,.4,.05,.8);
  for(const s of seiten)ball(g,gruen,.18*s,.32,0,.23,.09,.07).rotation.z=s*.44;
  for(let i=0;i<10;i++)ball(g,gold,.34*Math.sin(i*.628),.97+.34*Math.cos(i*.628),0,.15);
  ball(g,braun,0,.97,.07,.27);
});
motive.set('Fliegenpilz',g=>{
  ball(g,weiss,0,.45,0,.26,.46,.25);
  ball(g,rot,0,.92,0,.61,.35,.47);
  for(let i=-1;i<=1;i++)ball(g,weiss,.32*i,1.04,.41-.09*Math.abs(i),.093);
  augen(g,.44,.24,.1);
});
motive.set('Schmetterling',g=>{
  for(const s of seiten){
    ball(g,lila,s*.36,.93,0,.31,.41,.13).rotation.z=-s*.48;
    ball(g,rosa,s*.29,.41,0,.24,.26,.11);
    ball(g,gold,s*.4,.98,.12,.13);
    ball(g,dunkel,s*.13,1.25,0,.036,.24,.04).rotation.z=-s*.5;
  }
  ball(g,dunkel,0,.68,0,.12,.49,.13);
});
motive.set('Marienkäfer',g=>{
  ball(g,rot,0,.55,0,.5,.56,.32);
  ball(g,dunkel,0,1.06,0,.31);
  box(g,dunkel,0,.54,.31,.04,.86,.04);
  for(const s of seiten){
    for(const y of [.39,.71])ball(g,dunkel,.24*s,y,.27,.093);
    ball(g,weiss,.11*s,1.1,.29,.06);
  }
});
motive.set('Regenbogen',g=>{
  [rot,orange,gold,gruen,blau,lila].forEach((c,i)=>{
    const r=.64-i*.082;
    for(let k=0;k<=24;k++)ball(g,c,r*Math.cos(k*Math.PI/24),.32+r*Math.sin(k*Math.PI/24),0,.057);
  });
  for(const s of seiten)ball(g,weiss,s*.42,.29,.09,.28,.16,.19);
});
motive.set('Sonne',g=>{
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5;
    spitze(g,orange,.69+.54*Math.cos(a),.11,.27,.54*Math.sin(a)).rotation.z=-a;
  }
  ball(g,gold,0,.69,0,.46);
  augen(g,.74,.43);
});

motive.set('Roboter',g=>{
  box(g,blau,0,.46,0,.61,.53,.43);
  box(g,grau,0,.99,0,.86,.54,.51);
  box(g,dunkel,0,1,.26,.7,.32,.04);
  for(const s of seiten){
    ball(g,mint,.18*s,1,.29,.085);
    box(g,grau,.42*s,.49,0,.16,.42,.21);
    box(g,dunkel,.19*s,.13,0,.22,.21,.38);
  }
  ball(g,rot,0,1.33,0,.11);
  stern(g,0,.47,.23,.17,gold);
});
motive.set('Krone',g=>{
  rund(g,gold,.37,.52,.36);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3,x=.45*Math.sin(a),z=.45*Math.cos(a);
    spitze(g,gold,.73,.23,.57,x).position.z=z;
    ball(g,i%2?rot:blau,x,1,z,.1);
  }
});
motive.set('Schloss',g=>{
  box(g,rosa,0,.44,0,1,.76,.53);
  ball(g,lila,0,.28,.27,.16,.26,.05);
  for(let i=-1;i<=1;i++){
    const h=i?.9:1.13;
    teil(g,'rund',weiss,i*.43,h-.34,-.07,.17,.68,.17);
    spitze(g,lila,h+.17,.24,.46,i*.43).position.z=-.07;
  }
});
motive.set('Schneemann',g=>{
  ball(g,weiss,0,.4,0,.45);
  ball(g,weiss,0,.98,0,.33);
  rund(g,rot,.73,.34,.11);
  rund(g,dunkel,1.25,.4,.08);
  rund(g,dunkel,1.38,.26,.26);
  augen(g,1.05,.31,.12);
  const nase=spitze(g,orange,.94,.068,.27,.09);nase.rotation.z=-Math.PI/2;
  nase.position.z=.34;
});
motive.set('Trommel',g=>{
  rund(g,rot,.46,.54,.69);
  for(const y of [.14,.8])rund(g,gold,y,.57,.1);
  rund(g,weiss,.86,.52,.04);
  for(const s of seiten){
    box(g,braun,s*.22,1.08,0,.73,.05,.06).rotation.z=s*.45;
    ball(g,blau,s*.54,1.24,0,.11);
  }
  stern(g,0,.47,.55,.23,gold);
});
motive.set('Zauberstab',g=>{
  box(g,lila,-.13,.53,0,.098,1.2,.1).rotation.z=-.46;
  stern(g,.15,1.11,0,.43,gold);
  stern(g,-.42,.97,0,.14,rosa);
  stern(g,.43,.58,0,.12,mint);
});

// Eine gemischte Serie pro Tab. Beim Übergang bleiben die letzten drei zunächst draußen.
const schluessel='weihnachtsvogel-geschenke-v1';
let rest=[], zuletzt=[];
try {
  const daten=JSON.parse(sessionStorage.getItem(schluessel));
  if(daten && [daten.rest,daten.zuletzt].every(a=>Array.isArray(a)&&a.length%3===0)&&
    daten.zuletzt.length===3){
    const alle=[...daten.rest,...daten.zuletzt];
    if(new Set(alle).size===alle.length&&alle.every(name=>motive.has(name))){
      ({rest,zuletzt}=daten);
    }
  }
}catch{ /* Ohne Browserspeicher gilt die Reihenfolge bis zum Verlassen des Spiels. */ }

function mischen(a){
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
export function verteilen(pakete){
  if(!rest.length){
    const frei=mischen([...motive.keys()].filter(name=>!zuletzt.includes(name)));
    rest=[...frei.splice(0,3),...mischen([...frei,...zuletzt])];
  }
  zuletzt=rest.splice(0,3);
  try{sessionStorage.setItem(schluessel,JSON.stringify({rest,zuletzt}));}catch{}
  pakete.forEach(({toy},i)=>{
    toy.clear();
    motive.get(zuletzt[i])(toy);
  });
  return [...zuletzt];
}
