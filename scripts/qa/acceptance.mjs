// Run from the project root after npm run build. A browser and playwright-core must be installed.
// QA_DIST=dist; optional QA_ADMIN_DIST from VITE_API_URL=/__qa vite build --outDir <dir>.
// QA_BASELINE_DIST points to an independent build of the original commit (optional).
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { browser, server, session, login, open, json, out, digest } from './runtime.mjs';
import { routes, inspectPage, profileTabs, settings, echo, backup, search, bestiary } from './routes.mjs';
const b=await browser(), demo=await server(process.env.QA_DIST || 'dist');
const admin=process.env.QA_ADMIN_DIST && await server(process.env.QA_ADMIN_DIST);
const baseline=process.env.QA_BASELINE_DIST && await server(process.env.QA_BASELINE_DIST);
const result={ run:new Date().toISOString(), chromium:b.version(), loginBytes:{}, screens:[] };
const files=['src/pages/LoginPage.tsx','src/components/auth/LoginForm.tsx','src/components/auth/LoginMedia.tsx','public/login-bg.mp4','public/login-bgm.mp3'];
for(const f of files){const h=digest(await readFile(f));result.loginBytes[f]=h===digest(execFileSync('git',['show',(process.env.QA_BASE_REF||'HEAD')+':'+f],{maxBuffer:24*1024*1024}));}
async function shape(s,label) {
  const p=s.page;await open(s,'/login','input[type=email]');
  await p.waitForTimeout(2500);
  await p.evaluate(async()=>{for(const m of document.querySelectorAll('audio,video')){m.pause(); if(m.readyState>=1)m.currentTime=0;}});
  await p.waitForTimeout(140);
  const a=await p.evaluate(()=>Object.fromEntries(['form','input[type=email]','input[type=password]','button[type=submit]','video','audio'].map(selector=>{
    const el=document.querySelector(selector);const rect=el?.getBoundingClientRect();
    return [selector,el ? {x:Math.round(rect.x),y:Math.round(rect.y),w:Math.round(rect.width),h:Math.round(rect.height),src:el.getAttribute('src'),font:getComputedStyle(el).fontFamily}:null];
  })));
  const png=await p.screenshot({path:path.join(out,'login-'+label+'.png'),animations:'disabled'});return {geometry:a,png:digest(png)};
}
async function map(s) {
  const p=s.page;await open(s,'/map','.leaflet-container');
  const show=p.getByRole('button',{name:'Открыть панель фильтров'});
  if(await show.isVisible())await show.click();
  const region=p.getByRole('button',{name:'Ринасцита',exact:true});await region.click();
  if(await show.isVisible())await show.click();await p.getByRole('button',{name:'Хуанлон',exact:true}).click();
  const fold=p.getByRole('button',{name:'Свернуть панель фильтров'});if(await fold.isVisible())await fold.click();
  // Select a visible marker using keyboard to avoid hardcoded map coordinates.
  const pin=p.locator('.leaflet-marker-icon.ww-marker').first();await pin.focus();await pin.press('Enter');
  const collect=p.locator('.leaflet-popup-content button').first();await collect.click();
  const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('ww_map_collected') || '[]'));assert.ok(saved.length>0);
  await p.reload();assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('ww_map_collected') || '[]').length),saved.length);
}
async function radio(s){
  const p=s.page;await open(s,'/home');const volume=p.getByRole('slider',{name:'Громкость радио'});
  await volume.focus();await volume.press('End');
  const mute=p.getByRole('button',{name:'Отключить звук радио'});await mute.click(); await p.getByRole('button',{name:'Включить звук радио'}).click();await mute.waitFor();
  const play=p.getByRole('button',{name:'Включить Solaris-3 Radio'}), pause=p.getByRole('button',{name:'Пауза Solaris-3 Radio'});
  if(await pause.isVisible())await pause.click();await play.click();await pause.click();await play.waitFor();
}
async function canvas(s) {
  const p=s.page;
  await p.addInitScript(()=>{
    const raf=window.requestAnimationFrame.bind(window),clear=CanvasRenderingContext2D.prototype.clearRect;
    let painted=false; window.__qaCanvas={times:[],intervals:[],last:0};
    CanvasRenderingContext2D.prototype.clearRect=function(...args){
      if(this.canvas.matches('.observatory canvas:last-child')) painted=true;
      return clear.apply(this,args);
    };
    window.requestAnimationFrame=cb=>raf(t=>{
      painted=false;const start=performance.now();try {return cb(t)}finally {
        if(painted){const q=window.__qaCanvas;if(q.last)q.intervals.push(t-q.last);q.last=t;q.times.push(performance.now()-start);}
      }
    });
  });
  await open(s,'/home');await p.locator('.observatory[data-moving=true]').waitFor();
  await p.waitForFunction(()=>window.__qaCanvas.intervals.length>=75,null,{timeout:15000});
  return p.evaluate(()=>{
    const {intervals,times}=window.__qaCanvas;
    const pct=(nums,q)=>Math.round([...nums].sort((a,b)=>a-b)[Math.min(nums.length-1,Math.floor(nums.length*q))]*100)/100;
    return {samples:intervals.length,intervalMedianMs:pct(intervals,0.5),intervalP95Ms:pct(intervals,0.95),
      drawCallbackMedianMs:pct(times,0.5),drawCallbackP95Ms:pct(times,0.95),
      note:'Measured headless Chromium JS callback for the dynamic canvas, including draw submission but not GPU completion.'};
  });
}
const viewports=[{width:1440,height:900},{width:375,height:812}];
try{
  for(const viewport of viewports){
    const s=await session(b,demo.origin,viewport,'user');
    const checks=[],screen={viewport,checks,network:s.log};result.screens.push(screen);
    const check=async(name,fn)=>{try {const details=await fn();checks.push({name,pass:true,...(details?{details}:{})});}
      catch(e){checks.push({name,pass:false,error:String(e).split('\n').slice(0,4).join('\n')});}
      console.log(viewport.width, name, checks.at(-1).pass?'OK':checks.at(-1).error);};
    if(baseline)await check('login geometry vs baseline',async()=>{
      const old=await session(b,baseline.origin,viewport,'user');
      try{const before=await shape(old,'before-'+viewport.width),after=await shape(s,'after-'+viewport.width);
        assert.deepEqual(after.geometry,before.geometry);return {rectanglesIdentical:true,pixelsIdentical:after.png===before.png,before,after};}
      finally {await old.context.close();}
    });
    await check('demo login',()=>login(s));
    for(const [route,target] of routes)await check('route '+route,()=>inspectPage(s,route,target));
    await check('admin guard for regular demo user',async()=>{await s.page.goto(s.origin+'/admin');await s.page.waitForURL('**/home');});
    for(const [name,fn] of Object.entries({settings,backup,echo,search,bestiary,profileTabs,map}))await check(name,()=>fn(s));
    if(viewport.width>767)await check('radio: volume, mute, pause',()=>radio(s));
    else await check('mobile drawer',async()=>{await open(s,'/home'); await s.page.getByRole('button',{name:'Ещё разделы'}).click();
      const dlg=s.page.getByRole('dialog',{name:'Ещё разделы'});await dlg.waitFor();await dlg.getByRole('button',{name:'Закрыть'}).click();await dlg.waitFor({state:'hidden'});});
    await check('frame interval sample',()=>canvas(s));
    if(viewport.width===1440)for(const secondary of [{width:1280,height:800},{width:1024,height:768}]){
      await check('home width '+secondary.width,async()=>{await s.page.setViewportSize(secondary);const m=await inspectPage(s,'/home');return m;});
    }
    await s.context.close();
    if(admin)await check('admin editor via loopback fixtures, no real backend',async()=>{
      const x=await session(b,admin.origin,viewport,'admin');screen.adminNetwork=x.log;
      try{await login(x,true);await open(x,'/admin','main h1');assert.match(await x.page.locator('main').innerText(),/ROOT TERMINAL/i);
        return {heading:await x.page.locator('main h1').innerText()};}
      finally{await x.context.close();}
    });
    await json('report.json',result);
  }
}finally{await b.close();await Promise.all([demo.close(),admin?.close(),baseline?.close()]);}
const failed=result.screens.some(s=>s.checks.some(c=>!c.pass)||[s.network,s.adminNetwork].filter(Boolean).some(n=>n.issues.length||n.unexpectedNetwork.length));
if(failed || Object.values(result.loginBytes).includes(false))process.exitCode=1;
