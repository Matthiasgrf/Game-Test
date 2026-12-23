import test from 'node:test';
import assert from 'node:assert/strict';
import {build,correct,readProgress,points} from './operation.js';
import {campaign} from './campaign.js';
import {cases} from './cases.js';
import {effective,records,mailFor,rightsFor} from './lab.js';

test('500 Startwerte pro Stufe: vollständige, reproduzierbare und eindeutige Rätsel',()=>{
  for(let level=0;level<4;level++)for(let seed=0;seed<500;seed++){
    const stages=build(seed,level);
    assert.deepEqual(stages,build(seed,level));
    assert.equal(stages.length,8);
    for(const {steps} of stages)for(const task of steps){
      const {choices,goal,kind,inspect}=task;
      assert.equal(new Set(choices).size,choices.length);
      assert.ok(goal.every(i=>i>=0 && i<choices.length));
      assert.ok(correct(task,goal));
      if(goal.length)assert.ok(!correct(task,goal.slice(1)));
      if(goal.length>1)assert.equal(correct(task,goal.slice().reverse()),!['response','order'].includes(kind));
      if(inspect)assert.ok(choices.every(c=>inspect[c]));
    }
    const last=stages[7].steps;
    const finale=last.at(-1), alt=finale.goal.slice();
    [alt[0],alt[1]]=[alt[1],alt[0]];
    assert.ok(correct(finale,alt));
    assert.ok(stages[1].proof.includes(stages.meta.session));
    if(stages.meta.damage)assert.ok(stages[5].proof.includes(last[1].choices[last[1].goal[0]].split(' · ')[1]));
    const diff=stages[5].steps[0];
    assert.deepEqual(diff.choices.filter(x=>diff.values[x][0]!==diff.values[x][1]).sort(),diff.goal.map(i=>diff.choices[i]).sort());
  }
});

test('60 Trainingsfälle: Link, Logfilter und minimale Rechteänderung möglich',()=>{
  for(let l=0;l<4;l++)for(let i=0;i<5;i++){
    const [type,,label]=mailFor(l,i);
    if(['link','both','text'].includes(type))assert.ok(cases(0,l)[i][5].includes(label));
    const {who,event,rows}=records(l,i,cases(1,l)[i]);
    assert.ok(rows.includes(event)&&event.includes(who));
    const keys=rightsFor(l,i), goal=cases(2,l)[i][0].startsWith('Bau')?3:1;
    assert.ok(effective(keys)===goal||keys.some((_,k)=>[1,2,4].some(bit=>effective(keys.map((v,j)=>k===j?v^bit:v))===goal)));
  }
});

// Kleines DOM-Testdouble für die echte Klicksteuerung. Kein Layouttest.
function mount(state){
  globalThis.window={};
  let l=state.level||0,html='',elements={},saved=structuredClone(state);
  const handlers={};
  const main={
    addEventListener:(event,fn)=>handlers[event]=fn,
    querySelector:key=>elements[key]??={innerHTML:'',focus(){},scrollIntoView(){}}
  };
  const kit={setState(){},storage:{saveProgress(v){saved=structuredClone(v);}},sound:{richtig(){},falsch(){},gewonnen(){}}};
  const home=campaign({main,kit,save:state,level:()=>l,setLevel:v=>l=v,training(){},house:()=>'',show:v=>{html=v;elements={};}});
  home();
  function click(op){
    const view=html+Object.values(elements).map(a=>a.innerHTML).join('');
    assert.ok(view.includes('data-op="'+op+'"'),op+' fehlt');
    handlers.click({target:{closest:()=>({dataset:{op}})}});
  }
  return {click,state:()=>saved,html:()=>html,element:main.querySelector};
}

test('Vier Kampagnen, Unterbrechen, Hinweise, Fehlversuch, Tagesfall und Urkunde',()=>{
  let ui=mount({best:[4,3,5]});
  for(let l=0;l<4;l++){
    ui.click('level'+l);
    ui.click('launch');
    const run=()=>ui.state().operation[l].run;
    const stages=build(run().seed,l);
    function solve(task){
      if(task.inspect)task.choices.forEach((_,i)=>{if(!run().opened.includes(i))ui.click('open'+i);});
      for(const x of task.initial||[])if(!task.goal.includes(task.choices.indexOf(x)))ui.click('choose'+task.choices.indexOf(x));
      for(const i of task.goal)if(!task.initial?.includes(task.choices[i]))ui.click('choose'+i);
      ui.click('check');
    }
    ui.click('open0');ui.click('hint');ui.click('home');
    ui=mount(readProgress(ui.state()));ui.click('launch');
    assert.deepEqual(run().opened,[0]);assert.equal(run().hints,1);
    const first=stages[0].steps[0];
    first.choices.forEach((_,i)=>{if(i!==0)ui.click('open'+i);});
    ui.click('choose'+((first.goal[0]+1)%first.choices.length));ui.click('check');
    assert.equal(run().fail,1);
    for(let i=0;i<8;i++){
      for(const t of stages[i].steps){
        ui.click('book');ui.click('book');
        if(l>=2){ui.click('terminal');ui.click('terminal');}
        solve(t);
        if(run().m!==8)ui.click('next');
      }
      assert.equal(run().m,i+1);
    }
    assert.equal(run().xp,790);
    ui.click('certificate');ui.click('home');
    ui.click('daily');
    const d=ui.state().operation[l].daily;
    for(const step of build(d.seed,l)[d.m].steps){
      solve(step);
      if(!ui.state().operation[l].daily.done)ui.click('next');
    }
    ui.click('home');assert.equal(run().m,8);ui.click('restart');assert.equal(run().m,0);
    assert.equal(ui.state().operation[l].record,790);
    assert.ok(ui.html().includes('Einsatzkarte'));
  }
  assert.deepEqual(ui.state().best.slice(0,3),[4,3,5]);
  assert.ok(JSON.stringify(ui.state()).length<100000);
});

test('Ungültige Stände werden verworfen, frühere Trainingssterne bleiben erhalten',()=>{
  const save=readProgress({level:20,best:[5,4,0,9],operation:{0:{run:{seed:2,m:7,step:15}}},practice:{0:{order:[1,1]}}});
  assert.equal(save.level,0);
  assert.deepEqual(save.best.slice(0,4),[5,4,0,-1]);
  assert.deepEqual(save.operation,{});
  assert.deepEqual(save.practice,{});
});

test('Hilfe, Netzunterbrechung und Bonus überleben das Laden',()=>{
  let ui=mount({});
  ui.click('launch');
  for(const [i,n] of [100,85,50].entries()){
    ui.click('hint');
    assert.equal(points(ui.state().operation[0].run),n);
    ui=mount(readProgress(ui.state()));ui.click('launch');
  }
  ui.click('network');ui.click('cut0');
  ui.click('check');
  assert.deepEqual(ui.state().operation[0].run.cut,[0]);
  ui.click('cut0');
  const data=ui.state();
  data.operation[0].run.m=1;
  ui=mount(readProgress(data));ui.click('launch');ui.click('network');
  const group=build(data.operation[0].run.seed,0);
  ui.click('inspect'+group[1].steps[0].goal[0]);ui.click('collect');ui.click('collect');
  assert.equal(ui.state().operation[0].run.bonus,20);
});

test('Acht Ursachen, zwei Richtungen und unveränderte Zeichnungen',()=>{
  const delta=new Set(),causes=new Set();
  for(let i=0;i<80;i++){
    const c=build(i,0);
    causes.add(c.meta.conclusion);
    for(const [a,b] of Object.values(c[5].steps[0].values))delta.add(Math.sign(b-a));
  }
  assert.equal(causes.size,8);assert.equal(delta.size,3);
});

test('Alle acht Suchaufträge führen vom Öffnen zur Wahl direkt am Brief',()=>{
  const questions=new Set();
  for(let seed=0;seed<8;seed++){
    const ui=mount({level:0,operation:{0:{run:{seed,m:0,step:0,opened:[],selection:null,hints:0,cut:[]}}}});
    const q=build(seed,0)[0].steps[0];
    questions.add(q.search);
    ui.click('launch');
    assert.ok(ui.html().includes(q.search));
    assert.match(ui.element('#action').textContent,/Öffne alle 2 Briefe/);
    ui.click('open1');
    assert.match(ui.element('#action').textContent,/noch 1 Brief\./);
    assert.ok(ui.element('#board').innerHTML.includes(q.inspect[q.choices[1]]));
    assert.doesNotMatch(ui.element('#board').innerHTML,/data-op="choose/);
    ui.click('open0');
    assert.match(ui.element('#action').textContent,/Auswählen/);
    assert.equal(ui.element('[data-op="check"]').disabled,true);
    ui.click('choose'+q.goal[0]);
    assert.equal(ui.element('[data-op="check"]').disabled,false);
    ui.click('check');
    assert.equal(ui.state().operation[0].run.m,1);
  }
  assert.equal(questions.size,8);
});
