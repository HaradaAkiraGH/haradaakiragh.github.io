// Additional isolated UI scenarios, including one intentional failure of a map CDN fixture.
import assert from 'node:assert/strict';
import { browser, server, session, login, open, json } from './runtime.mjs';
const b=await browser(), app=await server(process.env.QA_DIST || 'dist'), results=[];
async function attempt(name,width,fn){
  const s=await session(b,app.origin,{width,height:width===375?812:900},'user');
  try{await login(s);const value=await fn(s);
    const intentional= name==='map CDN outage/retry';
    const unexpected=s.log.issues.filter(i=>!intentional || !(i.kind==='HTTP' && i.text.startsWith('503 https://game-cdn.appsample.com/') || i.kind==='console' && i.text.includes('503')));
    assert.equal(unexpected.length,0,JSON.stringify(unexpected.slice(0,3)));
    assert.equal(s.log.unexpectedNetwork.length,0,JSON.stringify(s.log.unexpectedNetwork.slice(0,3)));
    results.push({name,width,passed:true,value,expectedHttpFailures:s.log.issues.filter(i=>i.kind==='HTTP').length});
  }catch(e){results.push({name,width,passed:false,error:String(e).split('\n').slice(0,5).join('\n')});}
  finally{await s.context.close();console.log(JSON.stringify(results.at(-1)));}
}
async function outage(s){
  const p=s.page;let fail=true,count=0;
  await s.context.route('https://game-cdn.appsample.com/**',r=> {if(!fail)return r.fallback();count++;return r.fulfill({status:503,body:'test outage'});});
  await open(s,'/map','.leaflet-container');const msg=p.getByRole('alert').filter({hasText:'Не удалось загрузить'});
  await msg.waitFor();assert.ok(await p.locator('.ww-marker').count());
  await p.exposeFunction('__qaRestoreTiles',()=>{fail=false;});
  const retry=msg.getByRole('button',{name:'Повторить'});await retry.evaluate(el=>el.addEventListener('click',()=>window.__qaRestoreTiles(),{once:true,capture:true}));
  await retry.click();await msg.waitFor({state:'hidden'});
  await p.waitForFunction(()=>[...document.querySelectorAll('img.leaflet-tile')].some(im=>im.complete && im.naturalWidth===256));
  return {simulated503:count,retryRendered:true};
}
async function crop(s){
  const p=s.page;await open(s,'/profile');await p.getByTitle('Изменить аватар или рамку').click();
  const ui=p.getByRole('dialog',{name:'Внешний вид профиля'});await ui.getByRole('button',{name:'Аватарка',exact:true}).click();
  await ui.locator('[aria-label="Предпросмотр профиля"]').waitFor();const before=await p.evaluate(()=>localStorage.getItem('ww_profile_custom_v2'));
  const png=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=650;c.height=450;const g=c.getContext('2d'); g.fillStyle='navy';g.fillRect(0,0,650,450); g.fillStyle='orange';g.fillRect(310,0,340,450);return c.toDataURL('image/png').split(',')[1]});
  const upload=async()=>{const pending=p.waitForEvent('filechooser');await ui.getByRole('button',{name:/Загрузить файл/}).click(); const ch=await pending;await ch.setFiles({name:'qa-test.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});};
  const cropUI=p.getByRole('dialog',{name:'Кадрирование изображения'});
  await upload();await cropUI.getByRole('button',{name:'Отмена'}).click();assert.equal(await p.evaluate(()=>localStorage.getItem('ww_profile_custom_v2')),before);
  await upload();const zoom=cropUI.getByRole('slider',{name:/Масштаб/});await zoom.focus();await zoom.press('ArrowRight');await cropUI.getByRole('button',{name:'Сохранить кадр'}).click();
  await cropUI.waitFor({state:'hidden'});const avatar=await p.evaluate(()=>JSON.parse(localStorage.getItem('ww_profile_custom_v2')).avatarUrl);assert.match(avatar,/^data:image\//);
  await p.reload();assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('ww_profile_custom_v2')).avatarUrl),avatar);
  return {cancelLeftStorageIntact:true,persistedDataUriChars:avatar.length};
}
async function damage(s) {
  const p=s.page; await open(s,'/calculator');await p.getByRole('button',{name:'Расчёт урона',exact:true}).click();
  const t=p.getByRole('textbox',{name:/Точное значение: Итоговая атака/});await t.fill('1800');await t.press('Tab');assert.equal(await t.inputValue(),'1800');
  const range=p.locator('#damage-baseAtk');assert.equal(await range.inputValue(),'1800');
  await range.focus();await range.press('ArrowRight');assert.equal(await t.inputValue(),'1801');
  return {bothDirections:true};
}
try{for(const width of [1440,375])for(const [name,fn] of [['map CDN outage/retry',outage],['profile crop cancel/save',crop],['damage text/slider sync',damage]])await attempt(name,width,fn);}
finally{await b.close();await app.close();await json('edge-cases.json',results);}
if(results.some(r=>!r.passed))process.exitCode=1;
