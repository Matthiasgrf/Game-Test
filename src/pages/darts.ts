type Turn = { points:number, darts:number, bust:boolean, hits?:number[], attempts?:number }
export type Game = { names:string[], start:number, double:boolean, turns:Turn[], pending?:number[], prior?:Match[] }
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
  if(double) return doubleRoute(rest,remaining)
  const ends = setups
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
// Strategy adapted from https://www.uni-muenster.de/IT.GuidoWessendorf/checkout.html
// Target scores, not strings: subtract each hit and recompute for the darts left.
// With two darts left the bull can be the only finish, e.g. 110 -> T20, Bull.
const preferredTwo:Record<number,number> = {
  61:33,62:36,63:39,64:42,65:45,66:48,67:51,68:54,69:57,70:60,90:54
}
const preferredStart:Record<number,number> = {
  41:9,42:10,44:12,45:13,48:16,56:48,
  61:45,62:30,63:39,64:48,65:33,66:30,67:27,68:60,69:57,70:54,
  71:39,72:48,73:57,74:42,75:51,76:60,77:57,78:54,79:57,80:60,
  81:57,82:50,83:51,84:60,85:45,86:54,87:51,88:60,89:57,90:60,
  91:51,92:60,93:57,94:54,95:57,99:57,103:57,104:57,107:57,
  111:57,113:57,114:57,116:57,117:57,123:57,125:54,126:57,128:54,129:57,131:57
}
function doubleRoute(rest:number, remaining:number):string|undefined {
  if(remaining<1 || rest<2 || rest>60*(remaining-1)+50) return
  const direct=lastDarts.find(f=>f.value===rest)
  if(direct && !(rest===50 && remaining>1)) return direct.label
  if(remaining===1) return
  const preferred=(remaining===2 && preferredTwo[rest]) || preferredStart[rest] ||
    (rest>=96 ? 60 : rest>40 ? rest-40 : rest>32 ? rest-32 : 1)
  const choices=[...new Set([preferred,...setups.map(f=>f.value)])]
  for(const score of choices){
    const first=setups.find(f=>f.value===score)
    if(!first || score>=rest) continue
    const tail=doubleRoute(rest-score,remaining-1)
    if(tail) return first.label+' · '+tail
  }
}
function avg(points:number,darts:number){
  return darts ? (3*points/darts).toFixed(1) : '–'
}
function emptyMatch(name:string){
  return {name,points:0,darts:0,earlyPoints:0,earlyDarts:0,earlyUnknown:false,
    wins:0,attempts:0,unknown:false,tons:0,big:0,max:0,finish:0,bestLeg:0}
}
type Match=ReturnType<typeof emptyMatch>

// Maximum number of darts which could have been aimed at a finishing double.
// In total mode explore only sequences consistent with the submitted score.
function opportunities(rest:number,t:Turn){
  function visit(left:number,i:number):number{
    const chance=Number(lastDarts.some(f=>f.value===left))
    if(i===t.darts-1){
      if(t.hits || t.bust) return chance
      const target=rest-t.points
      return fields.some(f=>f.value===left-target && (target!==0 || f.double)) ? chance : -1
    }
    let best=-1
    const candidates=t.hits ? [fields[t.hits[i]]] : fields
    for(const f of candidates){
      const after=left-f.value
      if(after<2 || (!t.bust && after<rest-t.points)) continue
      if(!t.bust && after-(rest-t.points)>60*(t.darts-i-1)) continue
      best=Math.max(best,visit(after,i+1))
      if(best===t.darts-i-1) break
    }
    return best<0 ? -1 : chance+best
  }
  return rest>60*(t.darts-1)+50 ? 0 : Math.max(0,visit(rest,0))
}
function matchStats(g:Game, pending:Hit[]=[]){
  return g.names.map((name,i)=>{
    const m={...(g.prior?.find(p=>p.name===name)??emptyMatch(name))}
    let left=g.start, used=0
    const turns=g.turns.filter((_,k)=>k%g.names.length===i)
    const completed=turns.length
    if(i===g.turns.length%g.names.length && pending.length)
      turns.push({points:pending.reduce((s,h)=>s+h.value,0),darts:pending.length,bust:false,hits:pending.map(h=>fields.indexOf(h)),attempts:0})
    for(const [turnIndex,t] of turns.entries()){
      const early=Math.min(t.darts,Math.max(0,9-used))
      if(early){
        m.earlyDarts+=early
        if(early===t.darts) m.earlyPoints+=t.points
        else if(!t.bust){
          if(t.hits) m.earlyPoints+=t.hits.slice(0,early).reduce((s,k)=>s+fields[k].value,0)
          else m.earlyUnknown=true
        }
      }
      if(g.double){
        if(t.attempts!==undefined) m.attempts+=t.attempts
        else if(opportunities(left,t)) m.unknown=true
      }
      used+=t.darts
      left-=t.points
      m.darts+=t.darts
      m.points+=t.points
      if(turnIndex===completed) continue
      if(t.points>=100) m.tons++
      if(t.points>=140) m.big++
      if(t.points===180) m.max++
      if(!left){
        m.wins++
        m.finish=Math.max(m.finish,t.points)
        m.bestLeg=m.bestLeg?Math.min(m.bestLeg,used):used
      }
    }
    return m
  })
}
function quota(m:Match,double:boolean){
  if(!double) return 'Nur Double Out'
  if(m.unknown) return 'Nicht erfasst'
  return m.attempts ? (100*m.wins/m.attempts).toFixed(1)+' % ('+m.wins+'/'+m.attempts+')' : '–'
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

export function mount(root:HTMLElement, rows:Round[], save:(r:Round)=>void, more:()=>Promise<Round[]>, pageSize:number, remove:(id:string)=>Promise<string|void>){
  const last=rows[0]?.game
  let names=last?.names.slice()??['',''], count=names.length
  let start=last?.start??501, double=last?.double??false
  let current:Round|undefined, history=false, remaining=rows.length===pageSize
  let digits='', hits:Hit[]=[], single=true, factor=1, question='', message=''
  let review:{turn:Turn,minimum:number,maximum:number}|undefined
  let archiveBusy=false
  let panel=false, paused:Round|undefined
  function restore(g:Game){
    hits=(g.pending??[]).map(i=>fields[i])
    if(hits.length) single=true
  }
  function clear(){review=undefined; digits=''; hits=[]; factor=1; question=''; message=''}
  function scrollTop(){
    const screen=root.querySelector?.('.dart-view')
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
  function begin(players:string[],prior?:Match[]){
    const r={id:crypto.randomUUID(),created_at:new Date().toISOString(),game:{names:players,start,double,turns:[],prior}}
    paused=undefined
    names=players.slice()
    count=players.length
    rows.unshift(r)
    save(r)
    open(r)
  }
  function setup(){
    return `
      <div class="hero"><small>DEIN SPIEL</small><h1>Neue Runde</h1></div>
      <div class="dart-setup"><section><div class="line"><strong>Spieler</strong>${btn('minus','−',false,count===1)}<b>${count}</b>${btn('plus','+',false,count===12)}</div>
      ${Array.from({length:count},(_,i)=>`<label><b>${i+1}</b><input maxlength="24" autocomplete="off" data-i="${i}" value="${esc(names[i]||'')}" placeholder="Spieler ${i+1}"></label>`).join('')}
      </section><section><h3>Startpunkte</h3><div class="line">${[301,501,701].map(n=>btn('start'+n,''+n,n===start)).join('')}</div>
      <h3>Finish</h3><div class="line">${btn('straight','Single Out',!double)}${btn('double','Double Out',double)}</div>
      <p>${double?'Mit einem Doppel oder Bull (50) auf genau 0.':'Mit einem beliebigen Treffer auf genau 0.'} Wer überwirft, behält den alten Rest.</p>
      </section></div>`
  }
  function archive(){
    return '<h1>Meine Runden</h1>'+ (rows.length || remaining?rows.map((r,i)=>{
      const winner=summary(r.game).find(p=>!p.rest)
      const entry=btn('row'+i,`<small>${new Date(r.created_at).toLocaleString('de-DE')} · ${rules(r.game)}</small><br>${r.game.names.map(esc).join(' · ')}<br><em>${winner?'Sieg für '+esc(winner.name):'Fortsetzen →'}</em>`)
      return '<div class="dart-round">'+entry+btn('remove'+i,'Löschen')+'</div>'
    }).join(''):'<p>Noch keine Runden gespielt.</p>')+(remaining?btn('more','Ältere laden'):'')
  }
  function play(g:Game){
    if(review){
      const {turn,minimum,maximum}=review
      const who=g.names[g.turns.length%g.names.length]
      return `<section class="review"><small>${esc(who)} · ${turn.bust?'Überworfen':turn.points+' Punkte'}</small>
        <h3>Wie viele Darts gingen auf ein Finish-Doppel?</h3>
        <p>Auch Fehlversuche und Würfe auf Bull zum Auschecken zählen.${minimum?' Den Treffer mitzählen.':''}</p>
        <div class="line">${Array.from({length:maximum-minimum+1},(_,k)=>btn('attempt'+(k+minimum),String(k+minimum))).join('')}</div>
        </section>`
    }
    const stats=summary(g), index=g.turns.length%stats.length, player=stats[index]
    const winner=stats.find(p=>!p.rest)
    const total=single?hits.reduce((s,h)=>s+h.value,0):Number(digits)
    const rest=stats.map((p,i)=>p.rest-(single && i===index ? total : 0))
    const match=matchStats(g,single?hits:[])
    const leg=1+(g.prior?.reduce((n,m)=>n+m.wins,0)??0)
    if(winner || panel){
      const details=`<h3>Match · Leg ${leg}</h3>`+stats.map((p,i)=>{
        const m=match[i]
        const metrics=[
          ['3-Dart-Average',avg(m.points,m.darts)],
          ['First-9-Average',m.earlyUnknown?'Nicht erfasst':avg(m.earlyPoints,m.earlyDarts)],
          ['Checkout-Quote',quota(m,g.double)],
          ['100+ / 140+ / 180',m.tons+' / '+m.big+' / '+m.max],
          ['Höchstes Finish',m.finish||'–'],
          ['Bestes Leg',m.bestLeg?m.bestLeg+' Darts':'–']
        ]
        return `<section class="metrics"><div class="line"><strong>${esc(p.name)}</strong><em>${m.wins} ${m.wins===1?'Sieg':'Siege'}</em></div>
          <dl>${metrics.map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')}</dl>
          <small>Dieses Leg · ${p.darts+(i===index?hits.length:0)} Darts · Bestwert ${p.best} · ${p.busts} × überworfen</small></section>`
      }).join('')+`<details><summary>So wird gezählt</summary>
        <p>Ø zeigt die Punkte pro drei Darts im Match. First 9 berücksichtigt pro Leg die ersten neun geworfenen Darts. Die Checkout-Quote zählt erfolgreiche Abschlüsse je Versuch auf ein Finish-Doppel, einschließlich Bull. Ohne erfasste Versuche steht ein Strich.</p>
        <p>100+ enthält auch 140+ und 180. Ein neues Leg führt das Match fort. Ein Start im Menü beginnt ein neues Match.</p></details>`
      const comparison=`<div class="compare"><div><small>Spieler</small><small>Rest</small><small>Gesamt</small><small>Ø 3</small><small>Best</small></div>
        ${stats.map((p,i)=>`<div class="${(winner?p===winner:i===index)?'leading':''}"><strong>${esc(p.name)}</strong><b>${rest[i]}</b><b>${g.start-rest[i]}</b><b>${avg(match[i].points,match[i].darts)}</b><b>${p.best}</b></div>`).join('')}</div>`
      const log='<details><summary>Alle Aufnahmen ('+g.turns.length+')</summary>'+g.turns.map((t,i)=>
        `<p>${Math.floor(i/stats.length)+1} · ${esc(g.names[i%stats.length])} · ${t.bust?'Überworfen':t.points+' Punkte'} · ${t.hits?.map(k=>fields[k].label).join(' + ')??(t.darts+' Dart(s)')}</p>`).reverse().join('')+'</details>'
      if(winner) return `<div class="hero"><small>${rules(g)} · GEWONNEN</small><h1>${esc(winner.name)}</h1>Checkout mit ${winner.last?.points} Punkten</div>
        ${comparison}${details}${log}`
      return `<h2>Spielstatistik</h2>
        ${comparison}<small>Ø 3 = Punkte pro drei Darts · Best = höchste Aufnahme</small>
        ${details}${log}
        `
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
      const average=avg(match[i].points,match[i].darts)
      return `<div data-seat="${i}" class="${active?'active':''}" title="${name} · ${rest[i]} Rest · ${points} erzielt · Ø ${average}">
        <strong>${active?'▶ ':''}${name}</strong>
        <div class="tally"><b ${active?'data-rest':''}>${rest[i]}</b><div class="figures"><small data-points="${points}">${compact?'Σ '+points:points+' erzielt'}</small><small data-average>Ø ${average}</small></div></div>
      </div>`
    }).join('')
    const last=g.turns.at(-1)
    const note=last?'Zuletzt · '+esc(prev.name)+' '+(last.bust?'überworfen':last.points):'Doppel oder Triple? Erst ×2 oder ×3 antippen.'
    const board=`
      <div class="scores ${compact?'roster':''}" style="--cols:${columns};--rows:${Math.ceil(stats.length/columns)}" aria-label="Restpunkte, Gesamtpunkte und 3-Dart-Average" aria-live="polite">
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
  function navigation(){
    const menu=btn('setup','‹ Menü')
    const archive=btn('history','Verlauf')
    const back=btn('close','Zurück zum Spiel',true)
    if(history) return current ? (panel?back:btn('leaveHistory','‹ Zurück',true))+menu : menu
    if(!current){
      const resume=paused??rows.find(r=>!summary(r.game).some(p=>!p.rest))
      return archive+(resume?btn('row'+rows.indexOf(resume),'Fortsetzen'):'')+btn('begin','Starten',true)
    }
    const g=current.game
    if(review) return menu+btn('revise','Korrigieren',true)
    if(panel) return back+btn('undo','Aufnahme zurück',false,!g.turns.length||!!hits.length||!!digits)+archive+menu
    if(summary(g).some(p=>p.rest===0))
      return menu+archive+btn('undo','Korrigieren')+btn('again','Nächstes Leg',true)
    return menu+btn('stats','Statistik')
  }
  function draw(){
    const g=current?.game
    const live=g && !history && !panel && !review && !summary(g).some(p=>!p.rest)
    const title=live ? rules(g)+' · Aufnahme '+(Math.floor(g.turns.length/g.names.length)+1) : '◉ DARTS'
    const content=history?archive():g?play(g):setup()
    root.innerHTML=`<div class="dart-title">${title}</div>
      <div class="dart-view"><div role="alert">${message}</div>${content}</div>
      <div class="dartbar" role="group" aria-label="Spielnavigation">
        ${navigation()}
        <button data-do="screen"><span aria-label="Vollbild">⛶</span><span aria-label="Vollbild beenden">↙</span></button>
      </div>`
  }
  root.oninput=e=>{
    const input=e.target as HTMLInputElement
    names[Number(input.dataset.i)]=input.value
  }
  root.onclick=async e=>{
    const button=(e.target as HTMLElement).closest('button')
    if(archiveBusy || !button || button.disabled || button.dataset.do==='screen') return
    const a=button.dataset.do!, n=Number(a.replace(/^[a-z]+/,''))
    message=''
    if(a==='setup'){
      if(current && !history){
        names=current.game.names.slice()
        count=names.length
        start=current.game.start
        double=current.game.double
      }
      if(current && !summary(current.game).some(p=>p.rest===0)) paused=current
      else if(current && !history) paused=undefined
      return open()
    }
    if(a==='history'){history=true; draw(); scrollTop(); return}
    if(a==='leaveHistory'||a==='close'){
      history=false; panel=false; draw(); scrollTop(); return
    }
    if(a.startsWith('remove')){
      const r=rows[n]
      const info=new Date(r.created_at).toLocaleString('de-DE')+' · '+rules(r.game)
      if(!window.confirm('Diese Runde endgültig löschen?\n'+info+'\n'+r.game.names.join(' · '))) return
      const top=root.querySelector('.dart-view')?.scrollTop ?? 0
      archiveBusy=true
      button.disabled=true
      button.textContent='Lösche …'
      try{
        const warning=await remove(r.id)
        if(warning) message=warning
        else {
          rows.splice(n,1)
          if(paused===r) paused=undefined
          if(current===r){current=undefined; panel=false; clear()}
        }
      }catch{message='Löschen fehlgeschlagen. Bitte erneut versuchen.'}
      finally{archiveBusy=false}
      draw()
      const view=root.querySelector('.dart-view')
      if(view && !message) view.scrollTop=top
      return
    }
    if(a==='more'){
      archiveBusy=true
      button.disabled=true
      try{const next=await more(); rows.push(...next); remaining=next.length===pageSize}
      catch{message='Laden fehlgeschlagen. Bitte erneut versuchen.'}
      finally{archiveBusy=false}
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
      function commit(turn:Turn){
        g.turns.push(turn)
        delete g.pending
        save(r); clear()
        scrollTop()
      }
      function record(points:number,darts:number,bust=false){
        const turn:Turn={points:bust?0:points,darts,bust,...(hits.length?{hits:hits.map(h=>fields.indexOf(h))}:{})}
        const minimum=Number(g.double && turn.points===rest)
        const maximum=g.double?opportunities(rest,turn):0
        if(maximum>minimum){
          review={turn,minimum,maximum}
          scrollTop()
        }else commit({...turn,attempts:minimum})
      }
      if(a.startsWith('attempt') && review){
        commit({...review.turn,attempts:n})
        draw(); return
      }
      if(a==='revise'){
        if(hits.length) hits.pop()
        review=undefined; question=''
        draw(); return
      }
      if(a==='stats'){
        panel=true; draw(); scrollTop(); return
      }
      if(a==='again') return begin([...g.names.slice(1),g.names[0]],matchStats(g))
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
