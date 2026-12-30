import assert from 'node:assert/strict';
import { buildTestApp, launchBrowser, mockSupabase, startServer } from './lib.js';

buildTestApp();
const {server,url}=await startServer();
const browser=await launchBrowser();
try {
  for (const width of [375,1024]) {
    const context=await browser.newContext({viewport:{width,height:800}});
    await mockSupabase(context);
    const page=await context.newPage();
    page.setDefaultTimeout(5000);
    const rows=Array.from({length:26},(_,i)=>({
      id:String(i),created_at:new Date().toISOString(),
      game:{names:['Test '+i],start:501,double:false,turns:[]}
    }));
    let fail=true, calls=0;
    await page.route('**/rest/v1/dart_rounds*',async route=>{
      const req=route.request(), query=new URL(req.url()).searchParams;
      assert.equal(query.get('owner_id'),'eq.00000000-0000-4000-8000-000000000001');
      if(req.method()==='GET'){
        const offset=Number(query.get('offset'));
        return route.fulfill({json:rows.slice(offset,offset+25)});
      }
      assert.equal(req.method(),'DELETE');
      assert.equal(query.get('id'),'eq.1');
      calls++;
      if(fail)return route.fulfill({status:500,json:{message:'Fehler'}});
      return route.fulfill({json:rows.splice(1,1)[0]});
    });
    const click=id=>page.click('[data-do="'+id+'"]');
    await page.goto(url+'#/spiele/darts');
    assert.equal(await page.locator('.dartbar [data-do^=row]').evaluate(b=>getComputedStyle(b).textAlign),'center');
    await click('history');
    page.once('dialog',d=>d.dismiss());
    await click('remove1');
    assert.equal(calls,0);
    page.on('dialog',d=>d.accept());
    await click('remove1');
    await page.getByText(/Löschen fehlgeschlagen/).waitFor();
    assert.equal(await page.locator('.dart-round').count(),25);
    fail=false;
    await click('remove1');
    await page.getByText('Runde gelöscht').waitFor();
    await click('more');
    await page.locator('[data-do=more]').waitFor({state:'detached'});
    assert.equal(await page.locator('.dart-round').count(),25);
    assert.match(await page.locator('[data-do=row24]').innerText(),/Test 25/);
    await page.reload();
    await click('history');
    assert.match(await page.locator('[data-do=row1]').innerText(),/Test 2/);
    await context.close();
    console.log(width,'OK');
  }
} finally { await browser.close(); server.close(); }
