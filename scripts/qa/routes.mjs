import assert from 'node:assert/strict';
import { open } from './runtime.mjs';
export const code = Buffer.from(JSON.stringify({c:'camellya',w:0,s:0,cr:0,cd:150,atk:0}),'utf8').toString('base64url');
export const routes = [
  ['/home'], ['/characters'], ['/characters/camellya','main h1'], ['/trainer/camellya-hyper','main h2'],
  ['/pulls'], ['/bestiary'], ['/bestiary/materials'], ['/calculator','input[aria-label^="Значение"]'],
  ['/map','.leaflet-container'], ['/meta','main h1'], ['/profile'], ['/settings'], ['/news'], ['/guides'],
  ['/qa-no-such-route','main'], [`/build/${code}`,'h1'], ['/build/invalid','h1']
];
export async function inspectPage(s, route, target) {
  await open(s,route,target); const p=s.page;
  const missing = route === '/qa-no-such-route';
  await p.waitForFunction(() => !document.querySelector('[aria-label="Загрузка"]') && document.body.innerText.trim().length > 20);
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  assert.equal(new URL(p.url()).pathname,route);
  const metrics = await p.evaluate(()=>({
    viewport: innerWidth, scroll:document.documentElement.scrollWidth, title:document.title,
    heading:document.querySelector('main h1,main h2,h1')?.textContent?.trim() || null,
    brokenLocalImages:[...document.images].filter(im=>im.currentSrc.startsWith(location.origin) && im.complete && !im.naturalWidth).map(im=>new URL(im.currentSrc).pathname)
  }));
  assert.ok(metrics.scroll<=metrics.viewport,`overflow ${metrics.scroll}>${metrics.viewport}`);
  assert.equal(metrics.brokenLocalImages.length,0,'broken local images: '+metrics.brokenLocalImages.join(', '));
  if(route==='/characters/camellya' || route.endsWith(code)) assert.match(metrics.heading || '',/Camellya/i);
  if (missing) {
    assert.match(await p.locator('main').innerText(), /404/);
    assert.match(await p.locator('main').innerText(), /Координаты не найдены/);
    assert.equal(await p.getByRole('link', { name: 'На главную' }).getAttribute('href'), '/home');
    assert.equal(await p.getByRole('link', { name: 'К персонажам' }).getAttribute('href'), '/characters');
    assert.equal(await p.locator('.observatory canvas').count(), 2);
    assert.equal(await p.locator('aside').count(), 0);
  }
  if(route==='/bestiary/materials') assert.match(await p.locator('main').innerText(),/Материалы/i);
  return metrics;
}
export async function profileTabs(s){
  const p=s.page; await open(s,'/profile');
  const g=p.getByRole('group',{name:'Разделы профиля'});
  for(const name of ['Витрина','Любимое','Достижения','Основное']){
    const b=g.getByRole('button',{name}); await b.click(); assert.equal(await b.getAttribute('aria-pressed'),'true');
  }
}
export async function settings(s){
  const p=s.page; await open(s,'/settings');
  const palettes=p.locator('main button[aria-pressed]').filter({has:p.locator('span.rounded-full')});
  assert.equal(await palettes.count(),3);
  const colors=[];
  for(const b of await palettes.all()){await b.click(); assert.equal(await b.getAttribute('aria-pressed'),'true'); colors.push(await p.locator('html').evaluate(e=>e.style.getPropertyValue('--accent')));}
  assert.equal(new Set(colors).size,3);
  const modes=p.locator('input[name=wallpaper]');assert.equal(await modes.count(),3);
  for(const r of await modes.all()){const mode=await r.inputValue(); await r.locator('..').click();await p.waitForFunction(m=>document.querySelector('.observatory')?.dataset.wallpaper===m,mode);assert.equal(await r.isChecked(),true);}
  await p.reload(); await p.waitForFunction(()=>document.querySelector('.observatory')?.dataset.wallpaper===JSON.parse(localStorage.getItem('ww_settings')).wallpaper);
  const toggle=p.getByRole('switch',{name:/Уменьшить анимации/});
  await toggle.click(); await p.waitForFunction(()=>document.querySelector('.observatory')?.dataset.moving==='false');
  await toggle.click(); await p.waitForFunction(()=>document.querySelector('.observatory')?.dataset.moving==='true');
  await p.emulateMedia({reducedMotion:'reduce'}); await p.waitForFunction(()=>document.querySelector('.observatory')?.dataset.moving==='false');
  await p.emulateMedia({reducedMotion:'no-preference'});
}
export async function echo(s){
  const p=s.page; await open(s,'/calculator','input[aria-label^="Значение"]');
  const crit=p.getByRole('textbox',{name:/Значение.*шанс/i}).first();
  await crit.fill('6,31'); await crit.press('Tab'); assert.equal(await crit.inputValue(),'6.3'); assert.equal(await p.getByRole('meter',{name:/Сила ролла:.*шанс/i}).getAttribute('value'),'60');
  await p.getByRole('button',{name:/Сравнить с новым/}).click();
  await crit.fill('10.5'); await crit.press('Tab'); assert.equal(await crit.inputValue(),'10.5');
  await p.getByText('Разница по сабстатам:',{exact:true}).waitFor();
  await p.getByRole('button',{name:'Закрыть сравнение Эхо'}).click();
  await p.getByRole('button',{name:'Cost 3',exact:true}).click();
  const main=p.getByRole('button',{name:'Основной стат Эхо'}); await main.click();
  const variants=p.getByRole('option').filter({hasText:/Бонус .*30%/});assert.equal(await variants.count(),6);
  const label=await variants.first().locator('span').first().innerText();await variants.first().click();
  assert.ok((await main.innerText()).includes(label));
}
export async function backup(s) {
  const p=s.page; await open(s,'/settings');
  const pending=p.waitForEvent('download'); await p.getByRole('button',{name:/Скачать бэкап/}).click();
  const dl=await pending, stream=await dl.createReadStream(), all=[]; for await(const b of stream) all.push(b);
  const original=Buffer.concat(all);const data=JSON.parse(original); assert.ok(Object.hasOwn(data,'profileCustom') && Object.hasOwn(data,'settings'));
  const opts=JSON.parse(data.settings); opts.palette='gold';data.settings=JSON.stringify(opts);
  await p.locator('main input[type=file]').setInputFiles({name:'qa-backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  await p.getByRole('button',{name:'Применить и перезагрузить'}).click();
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem('ww_settings')).palette==='gold');
}
export async function search(s) {
  const p=s.page; await open(s,'/home');await p.keyboard.press('Control+k');
  const input=p.getByRole('combobox',{name:'Поиск по базе'});await input.fill('Camellya');
  await input.press('ArrowDown'); assert.ok(await input.getAttribute('aria-activedescendant')); await input.press('Enter');
  await p.waitForURL('**/characters/camellya'); await p.locator('main h1').filter({hasText:'Camellya'}).waitFor();
}
export async function bestiary(s){
  const p=s.page; await open(s,'/bestiary/materials');
  const q=p.locator('main input[type=search]');await q.fill('Strife');
  const item=p.getByRole('button',{name:/Strife/i}).first();await item.click(); await p.getByRole('dialog').waitFor();
  await p.getByRole('button',{name:'Закрыть описание предмета'}).click();
}
