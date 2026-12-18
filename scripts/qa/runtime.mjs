// Local-only Playwright acceptance. Only loopback assets reach a server.
import path from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { preview } from 'vite';
import { createHash } from 'node:crypto';

export const out = path.resolve(process.env.QA_OUTPUT || 'qa-results');
export const digest = bytes => createHash('sha256').update(bytes).digest('hex');
export const json = (file, value) => writeFile(path.join(out, file), JSON.stringify(value, null, 2));
export async function server(dir) {
  const instance = await preview({ build: {outDir: path.resolve(dir)}, preview: { host: '127.0.0.1', port: 0, strictPort: true, open: false }, logLevel: 'error' });
  return { origin: 'http://127.0.0.1:' + instance.httpServer.address().port, close: () => instance.close() };
}
export async function browser() {
  await mkdir(out, {recursive:true});
  const spec = process.env.PLAYWRIGHT_MODULE;
  const { chromium } = await import(spec ? pathToFileURL(spec).href : 'playwright-core');
  return chromium.launch({ executablePath: process.env.CHROMIUM || undefined, headless: true, args:['--disable-dev-shm-usage'] });
}
export async function session(browser, origin, viewport, role) {
  const context = await browser.newContext({viewport, serviceWorkers:'block', deviceScaleFactor:1});
  const log = {issues: [], fixtureRequests: {}, imageFixtures: {}, unexpectedNetwork:[]};
  const page = await context.newPage(); page.setDefaultTimeout(4500); page.setDefaultNavigationTimeout(12000);
  const fixture = {id: 42, nickname:'QA', email:'local-qa@example.invalid', role};
  const count = (map, key) => { map[key] = (map[key] || 0) + 1; };
  await context.route('**/*', async route => {
    const req = route.request(), u = new URL(req.url());
    if (!['http:', 'https:'].includes(u.protocol)) return route.continue();
    if (u.origin === origin) {
      if (!/^(?:\/__qa)?\/api(?:\/|$)/.test(u.pathname)) return route.continue();
      const p = u.pathname.replace(/^\/(?:__qa\/)?api/,''); count(log.fixtureRequests, req.method() + ' ' + p);
      let body;
      if(p==='/auth/login' && role==='admin' && req.method()==='POST') body={user:fixture, token:'local-only-test-session'};
      else if(p==='/auth/me' && role==='admin') body={user:fixture};
      else if(p==='/characters/overrides') body={overrides:[]};
      else if(p==='/bestiary') body={entries:[],categories:[]};
      else if(p==='/profile') body={uid:null,importedAt:null,roster:[]};
      else if(p==='/pulls') body={pulls:[],banners:[],stats:{}};
      else { log.unexpectedNetwork.push(req.method()+' '+p); return route.abort(); }
      return route.fulfill({ json: body });
    }
    // Exercise map/UI with deterministic tile images; not evidence of live CDN availability.
    if (req.resourceType()==='image' && u.hostname === 'game-cdn.appsample.com') {
      count(log.imageFixtures,u.hostname);
      return route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#192528"/></svg>'});
    }
    log.unexpectedNetwork.push(req.method()+' '+u.origin+u.pathname); return route.abort();
  });
  page.on('console', m=> {if(m.type()==='error') log.issues.push({kind:'console', at:page.url(), text:m.text()});});
  page.on('pageerror', e=> log.issues.push({kind:'pageerror',at:page.url(),text:String(e)}));
  page.on('response', r=> {if(r.status()>=400) log.issues.push({kind:'HTTP',at:page.url(),text:r.status()+' '+r.url()});});
  page.on('requestfailed', req=> {const err=req.failure()?.errorText; if(err!=='net::ERR_ABORTED') log.issues.push({kind:'requestfailed',at:page.url(),text:err+' '+req.url()});});
  return {context,page,log,origin};
}
export async function open(s, route, target) {
  await s.page.goto(s.origin+route,{waitUntil:'domcontentloaded'});
  const el = target ? s.page.locator(target).first() : s.page.locator('main .route-content > :first-child').first();
  await el.waitFor({state:'visible'}); await s.page.evaluate(()=>document.fonts.ready);
}
export async function login(s, admin=false){
  const p=s.page; await open(s,'/login','input[type=email]');
  if(!admin) await p.getByText('Демо-режим',{exact:true}).waitFor();
  await p.locator('input[type=email]').fill('local-qa@example.invalid');
  await p.locator('input[type=password]').fill('Local-QA-only-123');
  await p.locator('button[type=submit]').click();
  await p.waitForURL('**/home'); await p.locator('main').waitFor();
}
