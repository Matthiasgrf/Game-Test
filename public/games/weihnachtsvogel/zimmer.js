import {gruppe,teil,box,ball,stern,rot,gold,weiss,dunkel} from './figuren.js';
const T=window.THREE;
const holz='#803e2c', rand='#c27944', tuerkis='#08736e';
const sin=.38, cos=Math.sqrt(1-sin*sin);
// Alle Maße bleiben beim Drehen des Geräts in denselben Weltkoordinaten.
export function zimmer(scene) {
  const H=12, W=16, u=1.2;
  const x=p=>(p-.5)*W, z=p=>(p-.565)*H/sin;
  const boden=(a,b)=>new T.Vector3(x(a),0,z(b));
  const raum=gruppe(scene);
  for(const side of [-1,1]){
    const wall=gruppe(raum,side*8.75,0,0);
    wall.rotation.y=-side*Math.PI/2;
    box(wall,'#205556',side*13,14,-.12,26,28,.22);
    box(wall,holz,side*13,.82,.02,26,1.64,.09);
    box(wall,rand,side*13,1.65,.12,26,.16,.22);
    for(let i=0;i<18;i++)box(wall,'#286565',side*(i+.35),12,.015,.1,22,.04);
    for(let i=0;i<12;i++){
      const y=6.6-.6*Math.abs(Math.sin(i*.72));
      ball(wall,i%2?'!#ffdf67':'!#ff927b',side*(i+.5),y,.13,.09,.13,.09);
    }
  }

  // Paneele, Dielen und ein gewebter Teppich
  box(raum,'#256364',0,14,-.17,W+2,28,.3);
  for(let i=-16;i<=16;i++) box(raum,'#2c6e6c',W*i/32,12,0,W/98,22,.025);
  box(raum,holz,0,.81,.04,W+1,1.62,.12);
  for(let i=-13;i<=13;i++) box(raum,'#9b5039',i*W/26,.8,.14,.075,1.6,.1);
  box(raum,rand,0,1.65,.18,W+1,.16,.26);
  for(let j=0;j<22;j++){
    const step=H*.091;
    box(raum,['#bb7048','#ca8053','#ae603f'][j%3],0,-.116,(j+.5)*step,W+2,.22,step-.02);
    for(const a of [-.36,.06,.36]) box(raum,holz,x(a+.5+j%2*.16),0,(j+.5)*step,.02,.012,step);
  }
  for(const [i,c] of [rot,'#ffb458','#98253b','#ba3342'].entries()){
    teil(raum,'rund',c,.06*W,.012+i*.017,z(.8),W*(.426-i*.019),.025,H*(.375-i*.02));
  }
  for(let i=0;i<24;i++) {
    const a=i*Math.PI/12;
    box(raum,'#ffcc7c',.06*W+Math.cos(a)*W*.36,.08,z(.8)+Math.sin(a)*H*.3,.19,.018,.19).rotation.y=.8;
  }
  // Goldene Sterne an der Wand oberhalb der Lichterkette
  for(let i=-4;i<=4;i++){
    const y=8.5+Math.cos(i*2)*.73;
    box(raum,rand,i*1.82,y+3,.17,.028,6,.03);
    stern(raum,i*1.82,y,.2,i%2?.28:.49,'!#ffdd83');
  }
  // Verschneites Fenster mit zwei Vorhängen
  const fenster=gruppe(raum,x(.207),.289*H/cos,.21), fw=.278*W, fh=.269*H;
  box(fenster,'#552b28',0,0,0,fw+.34,fh+.34,.23);
  box(fenster,'!#24396c',0,0,.14,fw,fh,.08);
  ball(fenster,'!#ffebb0',fw*.235,fh*.236,.22,.33*u);
  for(let i=-2;i<=2;i++){
    const h=fh*(.25+.08*Math.cos(i*4));
    teil(fenster,'kegel','#7ababc',i*fw*.176,-fh*.44+h*.45,.26,fw*.135,h,.07);
    teil(fenster,'kegel',weiss,i*fw*.176,-fh*.44+h*.68,.31,fw*.078,h*.55,.06);
  }
  const flakes=Array.from({length:38},(_,i)=>ball(fenster,'!#f1ffff',fw*((i*.641)%1-.5),0,.365,.022+(i%3)*.008));
  for(const s of [-1,1]){
    for(let i=0;i<3;i++) ball(fenster,i%2?rot:'#961532',s*(fw/2+i*.14),0,.38,.175,fh*.61,.15);
    box(fenster,gold,s*(fw/2+.14),-fh*.16,.53,.58,.12,.08);
  }
  box(fenster,weiss,0,0,.42,.085,fh,.1);
  box(fenster,weiss,0,0,.42,fw,.09,.1);
  box(fenster,rand,0,-fh*.5,.37,fw+.8,.16,.85);
  // Regal mit Büchern und kleiner Tanne
  const shelf=gruppe(raum,x(.478),H*.237/cos,.38);
  box(shelf,rand,0,0,.1,W*.205,.16,.89);
  for(let i=0;i<4;i++){
    const h=(.61+.36*Math.sin(i+1)**2)*u;
    box(shelf,[rot,'#309ca4',gold,'#685194'][i],W*.021*i-W*.078,h/2+.08,.06,.019*W,h,.46);
    box(shelf,weiss,W*.021*i-W*.078,.27,.3,.018*W,.05,.024);
  }
  // Kamin
  const fire=gruppe(raum,x(.18),0,.93), breit=.282*W, hoch=.139*H;
  box(fire,'#a04d38',0,hoch*.5,0,breit,hoch,1.22);
  box(fire,dunkel,0,.432*hoch,.626,breit*.64,hoch*.84,.1);
  for(let i=0;i<4;i++) for(const s of [-1,1])
    box(fire,i%2?'#ce7853':'#bc6048',s*breit*.412,(i+.5)*hoch/4,.67,breit*.16,hoch*.226,.19);
  box(fire,rand,0,hoch,.12,breit+.34,.21,1.68);
  box(fire,holz,0,.1,.76,breit+.27,.2,.62);
  const flammen=[];
  for(let i=-3;i<=3;i++){
    const f=gruppe(fire,i*breit*.065,.2,.85);
    teil(f,'kegel','!#ff6119',0,.49,0,.25,1,.19);
    ball(f,'!#ffcb39',0,.25,.12,.18,.27,.14); flammen.push(f);
  }
  // Sessel, Kissen und kleiner Schemel
  const sitz=gruppe(raum,x(.414),0,z(.635)); sitz.scale.setScalar(u);
  box(sitz,tuerkis,0,.73,0,2.13,1.1,1.55);
  ball(sitz,tuerkis,0,1.56,-.63,1.13,1.27,.39);
  for(const s of [-1,1]) ball(sitz,'#209a88',s*.99,1,0,.24,.63,.94);
  box(sitz,'#ef9464',.43,1.71,-.14,.86,.86,.31).rotation.z=-.2;
  const schemel=gruppe(raum,x(.19),0,z(.806));
  for(const s of [-1,1]) teil(schemel,'rund',holz,s*.58*u,.4,0,.12,.9,.13);
  teil(schemel,'rund',rand,0,.87,0,1.08*u,.21,1.08*u);
  // Lichterkette
  const lichter=[];
  for(let i=0;i<=30;i++){
    const a=i/30, sy=H*(.51-.052*Math.abs(Math.sin(a*Math.PI*4)));
    ball(raum,'!#ffe7a0',x(a),sy,.2,.055);
    if(i%2===0) lichter.push(ball(raum,i%4?'!#ffdf67':'!#ff927b',x(a),sy-.135,.2,.102,.136,.102));
  }
  // Baum mit gestaffelten Zweigen, goldenen Girlanden und warmen Lämpchen
  const root=boden(.748,.704), baum=gruppe(raum);
  baum.position.copy(root);
  const h=Math.min(.56*H,.896*W), r=Math.min(W*.201,h*.435);
  teil(baum,'rund',holz,0,h*.12,0,.245,h*.24,.245);
  teil(baum,'rund','#b6492d',0,.33,0,.69,.66,.55);
  for(let i=0;i<4;i++){
    const radius=r*(1-i*.179), y=h*(.166+i*.168);
    const farbe=['#085340','#096244','#0d7750','#179055'][i];
    teil(baum,'kegel',farbe,0,y+.165*h,0,radius,.333*h,radius*.64);
    for(let k=0;k<14;k++){
      const a=k*Math.PI/7;
      ball(baum,farbe,Math.cos(a)*radius*.8,y+.024*h,Math.sin(a)*radius*.51,radius*.222,.32*u,radius*.166);
    }
    const punkte=[];
    for(let k=0;k<=24;k++){
      const a=k*Math.PI/24, d=radius*(.635+.23*Math.sin(a*2+i)**2);
      const p=new T.Vector3(-d*Math.cos(a),y+h*(.12-.075*Math.sin(a*2+i)**2),d*.68*Math.sin(a)+.11);
      punkte.push(p);
      if(k%3===1) lichter.push(ball(baum,'!#ffec8a',p.x,p.y,p.z+.05,.084*u));
    }
    baum.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(punkte),30,.022*u,5,false),
      new T.MeshBasicMaterial({color:0xffbc53})));
  }
  const plaetze=[[-.54,.35],[.36,.48],[-.27,.64],[.25,.78],[.51,.27],[0,1.035]].map(([a,b])=>
    root.clone().add(new T.Vector3(a*r,b*h,b>1?.1:r*(1.04-b)*.83+.24)));
  const fundorte=[
    new T.Vector3(x(.246),fenster.position.y-fh/2+.5*u,.96),
    new T.Vector3(x(.53),shelf.position.y+.54*u,.81),
    new T.Vector3(x(.103),hoch+.53*u,1.38),
    sitz.position.clone().add(new T.Vector3(-.25*u,1.74*u,.44)),
    schemel.position.clone().add(new T.Vector3(0,1+.38*u,0)),
    boden(.44,.846).add(new T.Vector3(0,.54*u,0)),
  ];
  const geschenke=[.49,.68,.87].map(a=>boden(a,.814));
  // Hinter der Tanne bleibt Pip durch die Zweige sichtbar.
  const materialien=new Map();
  baum.traverse(m=>{
    if(!m.isMesh)return;
    if(!materialien.has(m.material))materialien.set(m.material,m.material.clone());
    m.material=materialien.get(m.material);
  });
  let durchsichtig=false;
  function baumsicht(hinter){
    if(hinter===durchsichtig)return;
    durchsichtig=hinter;
    for(const m of materialien.values()){
      m.transparent=hinter;
      m.opacity=hinter?.14:1;
      m.depthWrite=!hinter;
      m.needsUpdate=true;
    }
  }
  function bodenhoehe(p){
    if(Math.abs(p.x-fire.position.x)<breit/2+.5 && p.z<2.1)return hoch+.15;
    if(Math.abs(p.x-sitz.position.x)<1.64 && Math.abs(p.z-sitz.position.z)<1.32)
      return p.z<sitz.position.z-.2?3.3:1.75;
    if(Math.hypot(p.x-schemel.position.x,p.z-schemel.position.z)<1.5)return 1;
    return .08;
  }
  return {fundorte,plaetze,geschenke,u,root,h,r,baumsicht,bodenhoehe,
    animiere(t){
      flakes.forEach((f,i)=>{f.position.y=fh*(.5-((i*.327+t*(.09+i%3*.03))%1));});
      flammen.forEach((f,i)=>{ f.scale.y=hoch*(.51+.105*Math.sin(t*7+i*2)); });
      lichter.forEach((m,i)=>{m.userData.basis??=m.scale.clone();m.scale.copy(m.userData.basis).multiplyScalar(1+.25*Math.sin(t*3+i));});
    }};
}
