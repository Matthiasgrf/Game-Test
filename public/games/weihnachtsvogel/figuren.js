const T = window.THREE;
const mats = new Map(), formen = new Map();
export function gruppe(parent,x=0,y=0,z=0) {
  const g=new T.Group();
  parent.add(g); g.position.set(x,y,z); return g;
}
export function teil(g,form,c,x,y,z,w,h,d) {
  if (!mats.has(c)) mats.set(c,c[0]==='!' ? new T.MeshBasicMaterial({color:c.slice(1)}) :
    new T.MeshPhongMaterial({color:c,shininess:25,specular:0x171210}));
  if (!formen.has(form)) formen.set(form,form==='kugel'?new T.SphereGeometry(1,16,12):
    form==='kegel'?new T.ConeGeometry(1,1,16):form==='rund'?new T.CylinderGeometry(1,1,1,24):
    form==='ring'?new T.TorusGeometry(1,.12,7,24):new T.BoxGeometry());
  const m=new T.Mesh(formen.get(form),mats.get(c));
  m.position.set(x,y,z); m.scale.set(w,h,d); g.add(m); return m;
}
export const box=(g,c,x,y,z,w,h,d)=>teil(g,'box',c,x,y,z,w,h,d);
export const ball=(g,c,x,y,z,w,h=w,d=w)=>teil(g,'kugel',c,x,y,z,w,h,d);
export const gold='#ffbd30', rot='#d3233e', weiss='#fff4d8', dunkel='#261b31';
export function stern(g,x,y,z,r,c=gold) {
  const s=new T.Shape();
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5, k=i%2?.48:1;
    s[i?'lineTo':'moveTo'](Math.sin(a)*k,Math.cos(a)*k);
  }
  s.closePath();
  if(!formen.has('stern')) formen.set('stern',new T.ExtrudeGeometry(s,{depth:.15,bevelSegments:2,bevelSize:.06,bevelThickness:.08}));
  return teil(g,'stern',c,x,y,z,r,r,r);
}

export function vogel(parent) {
  const g=gruppe(parent), fluegel=[];
  const blau='#239ed5', tief='#185895';
  ball(g,blau,0,0,0,.52,.56,.47);
  ball(g,weiss,0,-.08,.22,.42,.46,.32);
  ball(g,blau,0,.52,0,.58,.52,.52);
  for(const s of [-1,1]){
    const f=gruppe(g,s*.39,.18,0); fluegel.push(f);
    ball(f,tief,s*.3,0,-.06,.43,.15,.3);
    for(let i=0;i<3;i++) ball(f,'#397fc8',s*(.55+i*.06),0,.12-i*.18,.28,.105,.115);
    ball(g,weiss,s*.205,.53,.425,.17,.205,.112);
    ball(g,dunkel,s*.205,.54,.508,.106,.143,.068);
    ball(g,'!#ffffff',s*.205-.025,.59,.57,.036);
    ball(g,'#ff8380',s*.375,.38,.38,.102,.056,.055);
    ball(g,'#ef8b1c',s*.18,-.52,.1,.132,.068,.19);
  }
  teil(g,'kegel','#ffad25',0,.4,.65,.16,.37,.135).rotation.x=1.69;
  teil(g,'ring',rot,0,.185,0,.515,.515,1.56).rotation.x=Math.PI/2;
  box(g,rot,-.32,-.02,.446,.16,.48,.08).rotation.z=-.3;
  box(g,gold,-.365,-.16,.5,.16,.06,.02).rotation.z=-.3;
  const hut=gruppe(g,0,.9,0); hut.rotation.z=.16;
  teil(hut,'kegel',rot,0,.24,0,.47,.77,.45);
  ball(hut,weiss,0,0,0,.526,.117,.49);
  ball(hut,weiss,-.055,.61,0,.155);
  return {g,fluegel};
}
export const namen=['Rote Kugel','Blaue Kugel','Glocke','Zuckerstange','Lila Kugel','Stern'];
export function schmuck(parent,i) {
  const g=gruppe(parent);
  if(i===5) stern(g,0,0,0,.56);
  else if(i===3) {
    for(let j=0;j<15;j++){
      const a=Math.PI*(j-7)/7;
      ball(g,j%2?weiss:rot,j<7?-.18:-.18*Math.cos(a),j<7?-.46+j*.107:.29+.21*Math.sin(a),0,.109);
    }
    g.rotation.z=-.3;
  } else if(i===2) {
    teil(g,'kegel',gold,0,.05,0,.4,.76,.4);
    ball(g,gold,0,.16,0,.28);
    teil(g,'rund','#ff921a',0,-.23,0,.43,.115,.43);
    ball(g,'#b55214',0,-.32,0,.11);
    for(const s of [-1,1]) ball(g,rot,s*.135,.415,0,.18,.1,.095).rotation.z=s*.35;
  } else {
    ball(g,[rot,'#1479ed',0,0,'#b03add'][i],0,0,0,.394);
    teil(g,'rund',gold,0,.406,0,.12,.135,.12);
    teil(g,'ring',gold,0,.55,0,.11,.11,.19);
    for(let j=-2;j<=2;j++) {
      const a=j*.55;
      ball(g,weiss,.39*Math.sin(a),-.04,.39*Math.cos(a),.045);
    }
    ball(g,'!#fff6ed',-.143,.19,.3,.074,.09,.04);
  }
  return g;
}

export function paket(parent,i) {
  const g=gruppe(parent), deckel=gruppe(g,0,.78,0), toy=gruppe(g);
  const c=[rot,'#009c92','#8050cc'][i], band=[gold,'#ff6384','#ffd054'][i];
  box(g,c,0,.36,0,1.17,.72,1);
  box(g,band,0,.36,0,.18,.73,1.014);
  box(deckel,c,0,0,0,1.27,.2,1.1);
  box(deckel,band,0,0,0,.2,.21,1.11);
  box(deckel,band,0,.01,0,1.28,.21,.17);
  for(const s of [-1,1]) teil(deckel,'ring',band,s*.2,.21,0,.24,.135,.37).rotation.z=.45*s;
  ball(deckel,band,0,.17,0,.11);
  return {g,deckel,toy};
}

export function klassiker(toy,i){
  if(i===0){
    const braun='#bf6732';
    ball(toy,braun,0,.36,0,.34,.39,.27);
    ball(toy,braun,0,.85,0,.42,.39,.33);
    for(const s of [-1,1]){
      ball(toy,braun,s*.32,1.12,0,.16);
      ball(toy,dunkel,s*.15,.9,.31,.05);
      ball(toy,braun,s*.34,.48,0,.12,.22,.12).rotation.z=-s*.85;
      ball(toy,braun,s*.22,.12,.2,.16);
    }
    ball(toy,'#ffda9d',0,.73,.32,.19,.13,.09);
    ball(toy,dunkel,0,.78,.41,.068);
  } else if(i===1){
    box(toy,'#309bdd',0,.4,0,1.1,.37,.54);
    box(toy,rot,-.25,.78,0,.52,.45,.48);
    box(toy,weiss,-.25,.8,.25,.32,.25,.04);
    box(toy,gold,-.25,1.04,0,.65,.12,.64);
    teil(toy,'rund',rot,.29,.7,0,.12,.36,.12);
    for(const x of [-.35,.35]) for(const s of [-1,1]){
      ball(toy,dunkel,x,.2,s*.29,.195,.195,.09);
      ball(toy,gold,x,.2,s*.37,.08);
    }
  } else {
    ball(toy,gold,0,.35,0,.53,.36,.36);
    ball(toy,gold,.19,.82,0,.32);
    ball(toy,'#fe6a26',.49,.77,.08,.23,.09,.17);
    ball(toy,dunkel,.29,.9,.282,.052);
    ball(toy,'#ff9b23',-.11,.4,.3,.32,.17,.1);
  }
}
