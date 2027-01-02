// Pfeile bzw. linker Daumen für den Grundriss, Q/E bzw. rechter Daumen für die Höhe.
export function steuerung(input){
  const stick=document.getElementById('stick'), punkt=stick.firstElementChild;
  const xy={x:0,z:0};
  let finger=null;
  function loslassen(){
    finger=null;
    xy.x=xy.z=0;
    punkt.style.transform='';
    input.clear();
    document.querySelectorAll('#hoehe .gt-on').forEach(b=>b.classList.remove('gt-on'));
  }
  function bewegen(e){
    if(e.pointerId!==finger)return;
    const rect=stick.getBoundingClientRect(), r=rect.width*.31;
    const x=e.clientX-rect.left-rect.width/2, z=e.clientY-rect.top-rect.height/2;
    const norm=Math.max(r,Math.hypot(x,z));
    xy.x=x/norm; xy.z=z/norm;
    punkt.style.transform='translate('+xy.x*r+'px,'+xy.z*r+'px)';
  }
  stick.onpointerdown=e=>{
    if(finger!==null)return;
    e.preventDefault();
    finger=e.pointerId;
    stick.setPointerCapture(finger);
    bewegen(e);
  };
  stick.onpointermove=bewegen;
  stick.onlostpointercapture=stick.onpointerup=stick.onpointercancel=e=>{
    if(finger!==e.pointerId)return;
    finger=null;
    xy.x=xy.z=0;
    punkt.style.transform='';
  };
  input.touchButtons(document.getElementById('hoehe'),[
    {action:'steigen',label:'↑',title:'Höher fliegen'},
    {action:'sinken',label:'↓',title:'Tiefer fliegen'}
  ]);
  const keys={KeyE:'steigen',KeyQ:'sinken'};
  addEventListener('keydown',e=>{
    if(keys[e.code]&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)input.press(keys[e.code],e.code);
  });
  addEventListener('keyup',e=>{if(keys[e.code])input.release(keys[e.code],e.code);});
  addEventListener('blur',loslassen);
  return {loslassen,richtung(v){
    v.set(xy.x+input.down('rechts')-input.down('links'),
      input.down('steigen')-input.down('sinken'),
      xy.z+input.down('runter')-input.down('hoch'));
    if(v.length()<.09)v.setScalar(0);
    return v.clampLength(0,1);
  }};
}
