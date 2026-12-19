import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';

const server = spawn('python3', ['-m', 'http.server', '4173', '--bind', '127.0.0.1'], {stdio:'ignore'});
const browser = await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-webgl']});
try {
  const page = await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
  const errors=[];
  page.on('pageerror', e=>errors.push(e.message));
  page.on('console', msg=>{if(msg.type()==='error')errors.push(msg.text());});
  await page.goto('http://127.0.0.1:4173/', {waitUntil:'domcontentloaded'});
  await page.waitForSelector('canvas', {timeout:20000});
  await page.waitForTimeout(5000);
  const state=await page.evaluate(()=>({
    canvas:!!document.querySelector('canvas'),
    canvasWidth:document.querySelector('canvas')?.width||0,
    hud:!!document.querySelector('#mig-mission-hud'),
    buttons:[...document.querySelectorAll('button')].map(b=>b.textContent),
    loading:getComputedStyle(document.querySelector('#loading')).display
  }));
  assert.ok(state.canvasWidth>0,'Three.js canvas should render');
  assert.ok(state.hud,'MiG mission HUD should be created');
  assert.ok(state.buttons.includes('PHOTO MODE'),'Photo mode action should exist');
  assert.equal(state.loading,'none','Loading overlay should be dismissed');
  assert.deepEqual(errors,[],'Browser should have no JavaScript or console errors');
  console.log(JSON.stringify({passed:true,state,errors}));
} finally {
  await browser.close();
  server.kill();
}
