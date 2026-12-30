type Turn = { points:number, darts:number, bust:boolean, hits?:number[] }
export type Game = { names:string[], start:number, double:boolean, turns:Turn[], pending?:number[] }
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
// Prefer a short route and familiar doubles. Never suggest a deliberate miss.
const setups = [...fields.slice(0,20).reverse(), ...fields.slice(40,60).reverse(),
  fields[61], ...fields.slice(20,40).reverse(), fields[60]]
const lastDarts = [16,20,8,12,10,18,4,14,6,2,1,9,5,7,3,11,13,15,17,19]
  .map(n=>fields[19+n]).concat(fields[60])
function checkout(rest:number, remaining:number, double:boolean){
  if(rest<1 || rest>remaining*60) return
  const ends = double ? lastDarts : setups
  const direct = ends.find(f=>f.value===rest)
  if(direct) return direct.label
  if(remaining<2) return
  for(const end of ends){
    const first=setups.find(f=>f.value+end.value===rest)
    if(first) return first.label+' · '+end.label
  }
  if(remaining===3){
    for(const first of setups.slice(20,40)){
      for(const end of ends){
        const mid=setups.find(f=>first.value+f.value+end.value===rest)
        if(mid) return first.label+' · '+mid.label+' · '+end.label
      }
    }
  }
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
  `<button data-do="${id}" ${id==='back'?'aria-label="Letzte Eingabe korrigieren"':''} class="${active?'lit':''}" ${/^(mul|each|sum|start|double|straight)/.test(id)?'aria-pressed="'+active+'"':''} ${disabled?'disabled':''}>${label}</button>`
const rules=(g:Game)=>g.start+' · '+(g.double?'Double Out':'Single Out')

export function mount(root:HTMLElement, rows:Round[], save:(r:Round)=>void, more:()=>Promise<Round[]>, pageSize:number){
  const last=rows[0]?.game
  let names=last?.names.slice()??['',''], count=names.length
  let start=last?.start??501, double=last?.double??false
  let current:Round|undefined, history=false, remaining=rows.length===pageSize
  let digits='', hits:Hit[]=[], single=true, factor=1, question='', message=''
  let panel=false, paused:Round|undefined
  function restore(g:Game){
    hits=(g.pending??[]).map(i=>fields[i])
    if(hits.length) single=true
  }
  function clear(){digits=''; hits=[]; factor=1; question=''; message=''}
  function scrollTop(){
    const screen=root.closest?.('.dart-screen')
    if(screen) screen.scrollTop=0
  }
  function open(r?:Round){
    current=r
    if(r) paused=undefined
    history=false
    panel=false
    clear()
    if(r) restore(r.game)
    draw()
    scrollTop()
  }
  function begin(players:string[]){
    const r={id:crypto.randomUUID(),created_at:new Date().toISOString(),game:{names:players,start,double,turns:[]}}
    paused=undefined
    names=players.slice()
    count=players.length
    rows.unshift(r)
    save(r)
    open(r)
  }
  function setup(){
    const resume=paused??rows.find(r=>!summary(r.game).some(p=>p.rest===0))
    return `${resume?btn('row'+rows.indexOf(resume),'<small>Fortsetzen · '+rules(resume.game)+'</small><br>'+resume.game.names.map(esc).join(' · ')+' →'):''}
      <div class="hero"><small>DEIN SPIEL</small><h1>Neue Runde</h1></div>
      <div class="dart-setup"><section><div class="line"><strong>Spieler</strong>${btn('minus','−',false,count===1)}<b>${count}</b>${btn('plus','+',false,count===12)}</div>
      ${Array.from({length:count},(_,i)=>`<label><b>${i+1}</b><input maxlength="24" autocomplete="off" data-i="${i}" value="${esc(names[i]||'')}" placeholder="Spieler ${i+1}"></label>`).join('')}
      </section><section><h3>Startpunkte</h3><div class="line">${[301,501,701].map(n=>btn('start'+n,''+n,n===start)).join('')}</div>
      <h3>Finish</h3><div class="line">${btn('straight','Single Out',!double)}${btn('double','Double Out',double)}</div>
      <p>${double?'Mit einem Doppel oder Bull (50) auf genau 0.':'Mit einem beliebigen Treffer auf genau 0.'} Wer überwirft, behält den alten Rest.</p>
      ${btn('begin','Runde starten →',true)}</section></div>`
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
    const total=single?hits.reduce((s,h)=>s+h.value,0):Number(digits)
    const rest=stats.map((p,i)=>p.rest-(single && i===index ? total : 0))
    if(winner || panel){
      const details=stats.map((p,i)=>`<section><div class="line"><strong>${esc(p.name)}</strong><b>${rest[i]} Rest</b></div>
        <p>${p.darts} Darts · Ø ${p.avg} pro 3 Darts · Bestwert ${p.best}<br>${p.hundreds} × 100+ · ${p.busts} × überworfen</p></section>`).join('')
      const comparison=`<div class="compare"><div><small>Spieler</small><small>Rest</small><small>Gesamt</small><small>Ø 3</small><small>Best</small></div>
        ${stats.map((p,i)=>`<div class="${(winner?p===winner:i===index)?'leading':''}"><strong>${esc(p.name)}</strong><b>${rest[i]}</b><b>${g.start-rest[i]}</b><b>${p.avg}</b><b>${p.best}</b></div>`).join('')}</div>`
      const log='<details><summary>Alle Aufnahmen ('+g.turns.length+')</summary>'+g.turns.map((t,i)=>
        `<p>${Math.floor(i/stats.length)+1} · ${esc(g.names[i%stats.length])} · ${t.bust?'Überworfen':t.points+' Punkte'} · ${t.hits?.map(k=>fields[k].label).join(' + ')??(t.darts+' Dart(s)')}</p>`).reverse().join('')+'</details>'
      if(winner) return `<div class="hero"><small>${rules(g)} · GEWONNEN</small><h1>${esc(winner.name)}</h1>Checkout mit ${winner.last?.points} Punkten</div>
        ${btn('again',stats.length===1?'Noch eine Runde':'Revanche · Startspieler wechselt',true)}${btn('setup','Aufstellung ändern')}${comparison}<details><summary>Details pro Spieler</summary>${details}</details>${log}${btn('undo','Letzte Aufnahme zurücknehmen')}`
      return `<div class="line"><strong>Spielstand</strong>${btn('close','Weiter →',true)}</div>
        ${comparison}<small>Ø 3 = Punkte pro drei Darts · Best = höchste Aufnahme</small>
        <details><summary>Details pro Spieler</summary>${details}</details>${log}
        ${btn('undo','Letzte Aufnahme zurücknehmen',false,!g.turns.length||!!hits.length||!!digits)}
        ${btn('history','Meine Runden')}${btn('setup','Runde pausieren')}`
    }
    const left=rest[index]
    const path=checkout(left,3-hits.length,g.double)
    const prev=stats[(index+stats.length-1)%stats.length]
    // Keep every player in their original seat, including after a bust or correction.
    const compact=stats.length>2
    const columns=stats.length>6 || stats.length===3 ? 3 : 2
    const cards=stats.map((p,i)=>{
      const active=i===index
      const points=g.start-rest[i]
      const name=esc(p.name)
      return `<div data-seat="${i}" class="${active?'active':''}" title="${name} · ${rest[i]} Rest · ${points} erzielt">
        <strong>${active?'▶ ':''}${name}</strong>
        <div class="tally"><b ${active?'data-rest':''}>${rest[i]}</b><small data-points="${points}">${compact?'Σ '+points:points+' erzielt · Ø '+p.avg}</small></div>
      </div>`
    }).join('')
    const last=g.turns.at(-1)
    const note=last?'Zuletzt · '+esc(prev.name)+' '+(last.bust?'überworfen':last.points):'Doppel oder Triple? Erst ×2 oder ×3 antippen.'
    const board=`<div class="dartbar">${btn('setup','Ⅱ Pause')}<small>${rules(g)}<br>Aufnahme ${Math.floor(g.turns.length/stats.length)+1}</small>${btn('stats','Statistik')}<button data-do="screen"><span aria-label="Vollbild">⛶</span><span aria-label="Vollbild beenden">↙</span></button></div>
      <div class="scores ${compact?'roster':''}" style="--cols:${columns};--rows:${Math.ceil(stats.length/columns)}" aria-label="Restpunkte und erzielte Gesamtpunkte" aria-live="polite">
        ${cards}
        ${stats.length===1?'<div><strong>Training</strong><b>'+player.best+'</b><small>Bestwert</small></div>':''}
      </div>
      <div class="tip">${path?'<em>Finish · '+path+'</em>':left<=170?'Kein Finish mit '+(3-hits.length)+' Dart'+(hits.length===2?'':'s'):compact?'Rest · Σ Gesamtpunkte':'Rest · Genau auf 0'}</div>
      <div class="note">${note}</div>`
    const pad=single?`<div class="line">${['×1','×2','×3'].map((l,i)=>btn('mul'+(i+1),l,factor===i+1)).join('')}</div>
      <div class="grid five">${Array.from({length:20},(_,i)=>btn('hit'+i,String(i+1))).join('')}</div>
      <div class="line">${btn('hit61','25')}${btn('hit60','Bull 50')}${btn('hit62','Fehlwurf')}</div>`:
      `<div class="grid five">${[26,41,60,100,180].map(n=>btn('quick'+n,''+n)).join('')}</div>
      <div class="grid">${[1,2,3,4,5,6,7,8,9].map(n=>btn('num'+n,''+n)).join('')}${btn('bust','Überwurf')}${btn('num0','0')}${btn('submit','OK ✓',true,!digits)}</div>`
    const prompt=question==='finish'?'<h3>Mit welchem Dart beendet?</h3><div class="line">'+finishes(total,g.double).map((v,i)=>btn('win'+(i+1),''+(i+1),false,!v)).join('')+'</div>':
      '<h3>Überworfen mit Dart …</h3><div class="line">'+[1,2,3].map(n=>btn('lost'+n,''+n)).join('')+'</div>'
    const slots=Array.from({length:3},(_,i)=>`<span class="${i===hits.length?'next':''}">${hits[i]?.label??('Dart '+(i+1))}</span>`).join('')
    const canFix=!!(digits || hits.length || last || factor!==1)
    const controls=`<div class="modes">${btn('each','Einzeldarts',single,!!digits)}${btn('sum','Summe',!single,!!hits.length)}</div>
      <div class="entry">${single?slots:'<span class="typed">Punkte</span>'}<b>${single?total:digits||'–'}</b>
      ${btn('back','⌫',false,!canFix)}</div>`
    return `<div class="live"><div class="scorebox">${board}${controls}</div>
      <div class="pad ${question?'prompt':single?'throws':'sum-pad'}">${question?prompt+(question==='finish'&&g.double?btn('bust','Kein Doppel · überworfen'):'')+btn('cancel','Zurück'):pad}</div></div>`
  }
  function draw(){
    if(current && !history && !summary(current.game).some(p=>p.rest===0)){
      root.innerHTML='<div role="alert">'+message+'</div>'+play(current.game)
      return
    }
    root.innerHTML=`<div class="line top"><strong>◉ DARTS</strong>${btn('setup','Neu')}${btn('history','Verlauf',history)}</div>
      <div role="alert">${message}</div>${history?archive():current?play(current.game):setup()}`
  }
  root.oninput=e=>{
    const input=e.target as HTMLInputElement
    names[Number(input.dataset.i)]=input.value
  }
  root.onclick=async e=>{
    const button=(e.target as HTMLElement).closest('button')
    if(!button || button.disabled || button.dataset.do==='screen') return
    const a=button.dataset.do!, n=Number(a.replace(/^[a-z]+/,''))
    message=''
    if(a==='setup'){
      if(current && !summary(current.game).some(p=>p.rest===0)) paused=current
      else if(current && !history) paused=undefined
      return open()
    }
    if(a==='history'){if(current && !summary(current.game).some(p=>!p.rest)) paused=current; clear(); history=true; panel=false; draw(); scrollTop(); return}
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
        g.turns.push({points:bust?0:points,darts,bust,...(hits.length?{hits:hits.map(h=>fields.indexOf(h))}:{})})
        delete g.pending
        save(r); clear()
      }
      if(a==='stats'||a==='close'){
        panel=a==='stats'; draw(); scrollTop(); return
      }
      if(a==='again') return begin([...g.names.slice(1),g.names[0]])
      if(a==='undo'){g.turns.pop();save(r);clear();panel=false;scrollTop()}
      if((a==='sum' && single)||(a==='each' && !single)){clear(); single=a==='each'}
      if(a==='back'||a==='cancel'){
        question=''
        if(a==='back'){
          if(factor!==1) factor=1
          else if(digits) digits=digits.slice(0,-1)
          else {
            if(!hits.length){
              const prior=g.turns.pop()
              if(prior?.hits){single=true; hits=prior.hits.map(i=>fields[i])}
              else if(prior){single=false; digits=prior.bust?'':String(prior.points)}
            }
            hits.pop()
            g.pending=hits.map(h=>fields.indexOf(h))
            save(r)
          }
        }
      }
      if(a.startsWith('mul')) factor=factor===n?1:n
      if(a.startsWith('hit')){
        hits.push(fields[n<20?n+(factor-1)*20:n])
        factor=1
        const score=hits.reduce((s,h)=>s+h.value,0)
        const left=rest-score
        const bust=left<0 || (g.double && (left===1 || (left===0 && !hits.at(-1)!.double)))
        if(bust || !left || hits.length===3) record(score,hits.length,bust)
        else {g.pending=hits.map(h=>fields.indexOf(h)); save(r)}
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
