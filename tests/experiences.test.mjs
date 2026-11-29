import test from 'node:test';
import assert from 'node:assert/strict';
import { estimate, recommend, initializeExperiences } from '../public/experiences.js';
import { workflows, currencies } from '../public/experience-data.js';
import { renderTool } from '../src/experiences.mjs';

const values = {employees:5,hours:2,days:22,cost:12,automation:60,investment:4000,maintenance:100};
const brief = {industry:['hvac'],size:['small'],problems:['bookings','schedule','renewals','billing'],tools:['sheets'],outcomes:['time']};

test('ROI applies recovery, running costs and investment exactly once',()=>{
  const r=estimate(values);
  assert.equal(r.repetitive,220);
  assert.equal(r.recovered,132);
  assert.equal(r.annualHours,1584);
  assert.equal(r.gross,1584);
  assert.equal(r.net,1484);
  assert.equal(r.year,17808);
  assert.equal(r.payback,4000/1484);
  assert.equal(r.roi,345.2);
});
test('ROI handles zero returns, zero investment and invalid assumptions',()=>{
  assert.equal(estimate({...values,automation:0}).payback,null);
  assert.equal(estimate({...values,investment:0}).roi,null);
  assert.equal(estimate({...values,hours:0}).year,-1200);
  for(const bad of [{employees:0},{employees:0.3},{days:32},{days:2.1},{hours:25},{cost:NaN},{maintenance:-1},{employees:undefined},{automation:101}]) {
    assert.equal(estimate({...values,...bad}),null);
  }
});
test('all requested currency denominations can be preselected without conversion',()=>{
  for(const currency of currencies) {
    const html=renderTool('roi-calculator','en',{currency});
    assert.ok(html.includes('<option selected>'+currency+'</option>'));
    assert.ok(html.includes(new Intl.NumberFormat('en',{style:'currency',currency}).format(17808)));
  }
});
test('finder matches each problem to scoped modules and integrations',()=>{
  const r=Object.fromEntries(recommend(brief));
  assert.deepEqual(r['Suggested modules'],['Booking portal','Assignment board','Contract register','Invoice management']);
  assert.deepEqual(r['Recommended software'],['Service dispatch workspace']);
  const second=Object.fromEntries(recommend({...brief,industry:['retail'],problems:['inventory'],tools:['crm']}));
  assert.deepEqual(second['Engagement model'],['Existing system integration']);
  assert.deepEqual(second['Expected benefits'],['A shared view of available stock']);
  assert.equal(recommend({...brief,industry:['bad']}),null);
  assert.equal(recommend({...brief,outcomes:[]}),null);
  assert.equal(recommend({...brief,size:['solo','large']}),null);
  assert.ok(JSON.stringify(recommend(brief,'ar')).includes('بوابة الحجوزات'));
});
test('all bilingual tool shells render with right direction',()=>{
  for(const lang of ['en','ar']) {
    for(const key of ['demo-lab','solution-finder','before-after','roi-calculator']){
      assert.match(renderTool(key,lang),new RegExp('dir="'+(lang==='ar'?'rtl':'ltr')+'"'));
    }
  }
  assert.ok(renderTool('demo-lab','ar',{workflow:'invoice'}).includes('قائمة')===false);
  assert.ok(renderTool('demo-lab','ar',{workflow:'invoice'}).includes('مساحة الفوترة'));
  assert.ok(!renderTool('solution-finder','en',{whatsapp:'"><script>bad()'}).includes('<script>'));
});
function control() {
  const handlers={};
  return {innerHTML:'',dataset:{},value:'hvac',addEventListener(name,fn){handlers[name]=fn;},fire(name){handlers[name]();}};
}
test('each demo executes its mock steps and reset cancels a running workflow',t=>{
  t.mock.timers.enable({apis:['setInterval']});
  const controls=Object.fromEntries(['[data-xp-demo]','[data-start]','[data-reset]','[data-console]','[data-benefit]'].map(key=>[key,control()]));
  const root={dataset:{experience:'demo-lab',language:'en'},querySelector:s=>controls[s]};
  const prior=globalThis.window;
  globalThis.window=control();
  try {
    initializeExperiences({querySelectorAll:()=>[root]});
    for(const w of workflows){
      controls['[data-xp-demo]'].value=w.id;
      controls['[data-xp-demo]'].fire('change');
      controls['[data-start]'].fire('click');
      assert.equal(controls['[data-start]'].disabled,true);
      for(let i=1;i<w.steps.length;i++)t.mock.timers.tick(1000);
      assert.ok(controls['[data-console]'].innerHTML.includes('<strong>Complete</strong>'));
      assert.ok(controls['[data-console]'].innerHTML.includes(w.steps.at(-1).detail.en));
      assert.equal(controls['[data-start]'].disabled,false);
      controls['[data-start]'].fire('click');
      controls['[data-reset]'].fire('click');
      t.mock.timers.tick(6000);
      assert.ok(controls['[data-console]'].innerHTML.includes('<strong>Ready</strong>'));
      assert.ok(controls['[data-reset]'].disabled);
    }
  } finally {if(prior===undefined)delete globalThis.window;else globalThis.window=prior;}
});
