type Turn = { points:number, darts:number, bust:boolean }
export type Game = { names:string[], start:number, double:boolean, turns:Turn[] }
export type Round = { id:string, created_at:string, game:Game }
type Hit = { value:number, label:string, double:boolean }
const fields:Hit[] = [1,2,3].flatMap(m => Array.from({length:20},(_,i)=>({
  value:(i+1)*m,label:['','','D','T'][m]+(i+1),double:m===2
})))
fields.push({value:50,label:'Bull',double:true},{value:25,label:'25',double:false},{value:0,label:'0',double:false})

// Shortest valid checkout. Zero represents a miss in exact dart counts.
function route(score:number, count:number, double:boolean):string | undefined {
  if(score<1 || score>60*count) return
  if(count===1) return fields.find(f=>f.value===score && (!double || f.double))?.label
  for(const f of fields.slice().reverse()){
    const tail=route(score-f.value,count-1,double)
    if(tail) return f.label+' · '+tail
  }
}
function finishes(score:number,double:boolean){
  return [1,2,3].map(n=>route(score,n,double))
}
function summary(g:Game){
  return g.names.map((name,i)=>{
    const turns=g.turns.filter((_,k)=>k%g.names.length===i)
    const points=turns.reduce((s,t)=>s+t.points,0)
    const darts=turns.reduce((s,t)=>s+t.darts,0)
    return {name,rest:g.start-points,darts,avg:darts?(points*3/darts).toFixed(1):'–',
      best:turns.reduce((s,t)=>Math.max(s,t.points),0),busts:turns.filter(t=>t.bust).length,
      hundreds:turns.filter(t=>t.points>=100).length,last:turns.at(-1)}
  })
}
const esc=(v:string)=>v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const btn=(id:string,label:string,active=false,disabled=false)=>
  `<button data-do="${id}" class="${active?'lit':''}" ${disabled?'disabled':''}>${label}</button>`
const rules=(g:Game)=>g.start+' · '+(g.double?'Double Out':'Single Out')

export function mount(root:HTMLElement, rows:Round[], save:(r:Round)=>void, more:()=>Promise<Round[]>, pageSize:number){
  const last=rows[0]?.game
  let names=last?.names.slice()??['',''], count=names.length
  let start=last?.start??501, double=last?.double??false
  let current:Round|undefined, history=false, remaining=rows.length===pageSize
  let digits='', hits:Hit[]=[], single=false, factor=1, question='', message=''
  function clear(){digits=''; hits=[]; factor=1; question=''; message=''}
  function open(r?:Round){
    current=r
    history=false
    clear()
    draw()
    window.scrollTo(0,0)
  }
  function begin(players:string[]){
    const r={id:crypto.randomUUID(),created_at:new Date().toISOString(),game:{names:players,start,double,turns:[]}}
    names=players.slice()
    count=players.length
    rows.unshift(r)
    save(r)
    open(r)
  }
  function setup(){
    return `<div class="hero"><small>DEIN SPIEL</small><h1>Neue Runde</h1></div>
      <section><div class="line"><strong>Spieler</strong>${btn('minus','−',false,count===1)}<b>${count}</b>${btn('plus','+',false,count===12)}</div>
      ${Array.from({length:count},(_,i)=>`<label><b>${i+1}</b><input maxlength="24" autocomplete="off" data-i="${i}" value="${esc(names[i]||'')}" placeholder="Spieler ${i+1}"></label>`).join('')}
      <h3>Startpunkte</h3><div class="line">${[301,501,701].map(n=>btn('start'+n,''+n,n===start)).join('')}</div>
      <h3>Finish</h3><div class="line">${btn('straight','Single Out',!double)}${btn('double','Double Out',double)}</div>
      <p>${double?'Mit einem Doppel oder Bull (50) auf genau 0.':'Mit einem beliebigen Treffer auf genau 0.'} Wer überwirft, behält den alten Rest.</p>
      ${btn('begin','Runde starten →',true)}</section>`
  }
  function archive(){
    return '<h1>Meine Runden</h1>'+ (rows.length?rows.map((r,i)=>{
      const winner=summary(r.game).find(p=>!p.rest)
      return btn('row'+i,`<small>${new Date(r.created_at).toLocaleString('de-DE')} · ${rules(r.game)}</small><br>${r.game.names.map(esc).join(' · ')}<br><em>${winner?'Sieg für '+esc(winner.name):'Fortsetzen →'}</em>`)
    }).join(''):'<p>Noch keine Runden gespielt.</p>')+(remaining?btn('more','Ältere laden'):'')
  }
  function play(g:Game){
    const stats=summary(g), index=g.turns.length%stats.length, player=stats[index]
    const winner=stats.find(p=>!p.rest)
    const details=stats.map(p=>`<section><div class="line"><strong>${esc(p.name)}</strong><b>${p.rest} Rest</b></div>
      <p>${p.darts} Darts · Ø ${p.avg} pro 3 Darts · Bestwert ${p.best}<br>${p.hundreds} × 100+ · ${p.busts} × überworfen</p></section>`).join('')
    const log='<details><summary>Alle Aufnahmen ('+g.turns.length+')</summary>'+g.turns.map((t,i)=>
      `<p>${Math.floor(i/stats.length)+1} · ${esc(g.names[i%stats.length])} · ${t.bust?'Überworfen':t.points+' Punkte'} · ${t.darts} Dart(s)</p>`).reverse().join('')+'</details>'
    if(winner) return `<div class="hero"><small>${rules(g)} · GEWONNEN</small><h1>${esc(winner.name)}</h1>Checkout mit ${winner.last?.points} Punkten</div>
      ${btn('again','Revanche · Startspieler wechselt',true)}${btn('setup','Aufstellung ändern')}${details}${log}${btn('undo','Letzte Aufnahme zurücknehmen')}`
    const total=single?hits.reduce((s,h)=>s+h.value,0):Number(digits)
    const path=finishes(player.rest,g.double).find(Boolean)
    const prev=stats[(index+stats.length-1)%stats.length]
    const board=`<small>${rules(g)} · Aufnahme ${Math.floor(g.turns.length/stats.length)+1}</small>
      <div class="board"><div><strong>▶ ${esc(player.name)}</strong><br>Ø ${player.avg} · Bestwert ${player.best}</div><b>${player.rest}</b></div>
      ${path?'<em>Finish · '+path+'</em>':''}
      <div class="others">${stats.slice(index+1).concat(stats.slice(0,index)).map(p=>'<span>'+esc(p.name)+' <b>'+p.rest+'</b></span>').join('')}</div>
      <small>${prev.last?'Zuletzt · '+esc(prev.name)+' '+(prev.last.bust?'überworfen':prev.last.points):'Bis zu drei Darts pro Aufnahme'}</small>`
    const pad=single?`<div class="line">${['Einfach','Doppel','Triple'].map((l,i)=>btn('mul'+(i+1),l,factor===i+1)).join('')}</div>
      <div class="grid five">${Array.from({length:20},(_,i)=>btn('hit'+i,fields[(factor-1)*20+i].label)).join('')}</div>
      <div class="line">${btn('hit61','25')}${btn('hit60','Bull 50')}${btn('hit62','Fehlwurf')}</div>`:
      `<div class="grid five">${[26,41,60,100,180].map(n=>btn('quick'+n,''+n)).join('')}</div>
      <div class="grid">${[1,2,3,4,5,6,7,8,9].map(n=>btn('num'+n,''+n)).join('')}${btn('bust','Bust')}${btn('num0','0')}${btn('submit','OK ✓',true,!digits)}</div>`
    const prompt=question==='finish'?'<h3>Mit welchem Dart beendet?</h3><div class="line">'+finishes(total,g.double).map((v,i)=>btn('win'+(i+1),''+(i+1),false,!v)).join('')+'</div>':
      '<h3>Überworfen mit Dart …</h3><div class="line">'+[1,2,3].map(n=>btn('lost'+n,''+n)).join('')+'</div>'
    return board+`<div class="line">${btn('sum','Summe',!single)}${btn('each','Einzeldarts',single)}</div>
      <div class="line"><strong>${single?hits.map(h=>h.label).join(' + ')||'Dart 1':'Punkte'}</strong><b class="total">${single?total:digits||'–'}</b>${btn('back','⌫')}</div>
      ${question?prompt+(question==='finish'&&g.double?btn('bust','Kein Doppel · überworfen'):'')+btn('cancel','Zurück'):pad}
      ${btn('undo','↶ Letzte Aufnahme zurück',false,!g.turns.length)}
      <details><summary>Live-Statistik</summary>${details}</details>${log}`
  }
  function draw(){
    root.innerHTML=`<div class="line top"><strong>◉ DARTS</strong>${btn('setup','Neu')}${btn('history','Verlauf',history)}</div>
      <div role="alert">${message}</div>${history?archive():current?play(current.game):setup()}`
  }
  root.oninput=e=>{
    const input=e.target as HTMLInputElement
    names[Number(input.dataset.i)]=input.value
  }
  root.onclick=async e=>{
    const button=(e.target as HTMLElement).closest('button')
    if(!button || button.disabled) return
    const a=button.dataset.do!, n=Number(a.replace(/^[a-z]+/,''))
    message=''
    if(a==='setup') return open()
    if(a==='history'){clear(); history=true; draw(); return}
    if(a==='more'){
      button.disabled=true
      try{const next=await more(); rows.push(...next); remaining=next.length===pageSize}
      catch{message='Laden fehlgeschlagen. Bitte erneut versuchen.'}
    }else if(a.startsWith('row')){
      const r=rows[n]
      names=r.game.names.slice(); count=names.length; start=r.game.start; double=r.game.double
      return open(r)
    }else if(!current){
      if(a==='plus') count++
      if(a==='minus') count--
      if(a.startsWith('start')) start=n
      if(a==='straight'||a==='double') double=a==='double'
      if(a==='begin'){
        const players=Array.from({length:count},(_,i)=>names[i]?.trim()||'Spieler '+(i+1))
        if(new Set(players.map(p=>p.toLowerCase())).size===count) return begin(players)
        message='Bitte unterschiedliche Namen wählen.'
      }
    }else{
      const r=current, g=r.game
      const rest=summary(g)[g.turns.length%g.names.length].rest
      function record(points:number,darts:number,bust=false){
        g.turns.push({points:bust?0:points,darts,bust})
        save(r); clear()
      }
      if(a==='again') return begin([...g.names.slice(1),g.names[0]])
      if(a==='undo'){g.turns.pop();save(r);clear()}
      if(a==='sum'||a==='each'){clear(); single=a==='each'}
      if(a==='back'||a==='cancel'){
        question=''
        if(a==='back'){digits=digits.slice(0,-1);hits.pop();factor=1}
      }
      if(a.startsWith('mul')) factor=n
      if(a.startsWith('hit')){
        hits.push(fields[n<20?n+(factor-1)*20:n])
        factor=1
        const score=hits.reduce((s,h)=>s+h.value,0)
        const left=rest-score
        const bust=left<0 || (g.double && (left===1 || (left===0 && !hits.at(-1)!.double)))
        if(bust || !left || hits.length===3) record(score,hits.length,bust)
      }
      if(a.startsWith('num') && digits.length<3) digits=String(Number(digits+n))
      if(a.startsWith('quick')) digits=String(n)
      if(a==='bust') question='bust'
      if(a.startsWith('lost')) record(0,n,true)
      if(a.startsWith('win')) record(Number(digits),n)
      if(a==='submit'||a.startsWith('quick')){
        const score=Number(digits)
        if(score && !route(score,3,false)) message='Diese Summe ist mit drei Darts unmöglich.'
        else if(score>rest || (g.double && rest-score===1)) question='bust'
        else if(score===rest){
          if(finishes(score,g.double).some(Boolean)) question='finish'
          else question='bust'
        }else record(score,3)
      }
    }
    draw()
  }
  draw()
}
