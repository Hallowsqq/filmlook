import {collection, drawGear} from './gear.js';
import {icon, words, languages, languageIndex} from './ui.js';

const $ = id => document.getElementById(id);
const F = window.Filmlook;
const keys = Object.keys(collection);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const params = new URLSearchParams(location.search);
function number(key,min,max,fallback) {
  const n = Number(params.get(key));
  return params.has(key) && Number.isInteger(n) && n >= min && n <= max ? n : fallback;
}
const state = {
  look:keys.includes(params.get('look')) ? params.get('look') : keys[0],
  strength:number('strength',0,100,100), seed:number('seed',1,9999,7), stamp:params.get('stamp') !== '0'
};
let savedLanguage;
let favorites = new Set();
try {
  savedLanguage = localStorage.filmLang;
  favorites = new Set(JSON.parse(localStorage.filmFav || '[]').filter(n => keys.includes(n)));
} catch {}
let lang = languageIndex(params.get('lang'), savedLanguage, ...(navigator.languages || []), navigator.language);
for(const {code,label} of languages) {
  const option = new Option(label,code);
  option.lang = code;
  $('language').add(option);
}
let category = 'all';
const t = id => words[id][lang];
const label = key => key==='early-phone' ? t('firstPhone') : F.presets[key].label;
const hasStamp = key => F.presets[key].steps.some(s => s.effect === 'dateStamp');
const frames = $('frames');
const stage = $('stage');
const tiles = new Map();
const options = () => ({ intensity:state.strength/100, seed:state.seed, dateStamp:state.stamp });

document.querySelectorAll('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
function describeLook() {
  const [cat,year] = collection[state.look];
  $('type').textContent = t(cat+'Type')+'  /  '+year;
  $('details').classList.toggle('long',label(state.look).length>=22);
  $('name').textContent=$('edited').textContent=label(state.look);
  $('desc').textContent=collection[state.look][4+lang];
}
function language() {
  const locale = languages[lang];
  document.documentElement.lang = locale.code;
  document.title = 'filmlook — ' + t('title');
  document.querySelector('meta[name="description"]').content=t('description');
  $('language').value = locale.code;
  $('currentLanguage').textContent = locale.label;
  for(const [key,button] of tiles) button.querySelector('span').textContent=label(key);
  describeLook();
  document.querySelectorAll('[data-t]').forEach(el => el.textContent=t(el.dataset.t));
  document.querySelectorAll('[data-tip]').forEach(el => {
    el.title=t(el.dataset.tip);
    el.setAttribute('aria-label',el.title);
  });
  if(location.protocol==='file:') {
    $('link').innerHTML=icon('code');
    $('link').title=t('code');
    $('link').setAttribute('aria-label',t('code'));
  }
  $('open').setAttribute('aria-label',t('open'));
  $('save').setAttribute('aria-label',t('save'));
  if ($('tour')) {
    const player = $('tour').querySelector('video');
    for(const track of player.textTracks) {
      track.mode = track.language === locale.code && locale.code !== 'en' ? 'showing' : 'disabled';
    }
  }
}
$('language').onchange = event => {
  lang = languageIndex(event.target.value);
  language();
  try { localStorage.filmLang = languages[lang].code; } catch {}
  if (params.has('lang') && location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.set('lang',languages[lang].code);
    history.replaceState(null,'',url);
  }
};
let timer;
function toast(message) {
  $('toast').textContent=t(message);
  $('toast').classList.add('show');
  clearTimeout(timer);
  timer=setTimeout(()=>$('toast').classList.remove('show'),2700);
}

// A dedicated worker keeps rendering out of the UI thread. Only queue the newest
// pending preview so a fast slider drag cannot build up a backlog of renders.
const library = $('lib').src
  ? 'importScripts(' + JSON.stringify($('lib').src) + ');'
  : $('lib').textContent;
const workerCode = library + `
self.onmessage = ({data}) => {
  try {
    const out = Filmlook.applyLook(data.pixels, data.look, data.options);
    postMessage(out, [out.data.buffer]);
  } catch { postMessage(null); }
};`;
const workerURL=URL.createObjectURL(new Blob([workerCode],{type:'text/javascript'}));
function processor() {
  let worker;
  try { worker=new Worker(workerURL); } catch {}
  return async (pixels,look,opts) => {
    if(worker) {
      const output=await new Promise(resolve => {
        worker.onmessage=e=>resolve(e.data);
        worker.onerror=()=>{worker.terminate();worker=null;resolve(null);};
        worker.postMessage({pixels,look,options:opts});
      });
      if(output) return output;
      if(worker) throw new Error('Render failed');
    }
    return F.applyLook(pixels,look,opts);
  };
}
const preview=processor(), thumb=processor(), full=processor();
let photo, source, version=0, running=false, thumbId=0, photoId=0;
function scale(image,max) {
  const ratio=Math.min(1,max/Math.max(image.width,image.height));
  const c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(image.width*ratio));
  c.height=Math.max(1,Math.round(image.height*ratio));
  const ctx=c.getContext('2d');
  ctx.drawImage(image,0,0,c.width,c.height);
  return ctx.getImageData(0,0,c.width,c.height);
}
function paint(canvas,img) {
  canvas.width=img.width;
  canvas.height=img.height;
  canvas.getContext('2d').putImageData(new ImageData(img.data,img.width,img.height),0,0);
}
let shown;
async function render() {
  version++;
  if(running || !source) return;
  running=true;
  stage.classList.add('working');
  try {
    while(true) {
      const id=version;
      const result=await preview(source,state.look,options());
      if(id!==version) continue;
      const last=$('previous'), next=$('after');
      if(shown && shown!==state.look && !motion.matches) {
        last.width=next.width; last.height=next.height;
        last.getContext('2d').drawImage(next,0,0);
        last.getAnimations().forEach(a=>a.cancel());
        last.animate([{opacity:1},{opacity:0}],{duration:480,easing:'ease-in-out'});
      }
      paint(next,result);
      shown=state.look;
      break;
    }
  } catch { toast('failed'); }
  finally { running=false; stage.classList.remove('working'); }
}
async function populate() {
  const id=++thumbId;
  const small=scale($('before'),230);
  for(const n of keys) {
    const result=await thumb(small,n,{seed:state.seed,dateStamp:state.stamp});
    if(id!==thumbId) return;
    paint(tiles.get(n).firstChild,result);
  }
}
async function load(file) {
  const id=++photoId;
  try {
    const img=file ? await createImageBitmap(file,{imageOrientation:'from-image'}) : $('scene');
    if(!file) await img.decode();
    if(id!==photoId) { img.close?.(); return; }
    source=scale(img,1200);
    photo?.close?.();
    photo=img;
    shown=null;
    $('previous').getAnimations().forEach(a=>a.cancel());
    paint($('before'),source);
    paint($('after'),source);
    render();
    await populate();
  } catch { toast('failed'); }
}
$('open').onclick=()=>$('file').click();
$('file').onchange=e=>{if(e.target.files.length) load(e.target.files[0]); e.target.value='';};
$('sample').onclick=()=>load();
document.ondragover=e=>{e.preventDefault();stage.classList.add('drop');};
document.ondragleave=()=>stage.classList.remove('drop');
document.ondrop=e=>{e.preventDefault();stage.classList.remove('drop');if(e.dataTransfer.files.length)load(e.dataTransfer.files[0]);};

function scrollButtons() {
  $('back').disabled=frames.scrollLeft<2;
  $('forward').disabled=frames.scrollLeft+frames.clientWidth>=frames.scrollWidth-2;
}
frames.onscroll=scrollButtons;
window.addEventListener('resize',scrollButtons);
const behavior=()=>motion.matches?'instant':'smooth';
for(const [key,dir] of [['back',-1],['forward',1]]) {
  $(key).onclick=()=>frames.scrollBy({left:dir*frames.clientWidth*.8,behavior:behavior()});
}
for(const n of keys) {
  const b=document.createElement('button');
  b.className='frame';
  b.innerHTML='<canvas></canvas><span></span>'+icon('check');
  b.querySelector('span').textContent=label(n);
  b.onclick=()=>select(n);
  frames.appendChild(b);
  tiles.set(n,b);
}
const visible=()=>keys.filter(n=>category==='all'||(category==='favorites'?favorites.has(n):collection[n][0]===category));
function filter(cat) {
  category=cat;
  const list=visible();
  document.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cat===cat));
  for(const [key,b] of tiles) b.hidden=!list.includes(key);
  $('empty').hidden=!!list.length;
  frames.scrollLeft=0;
  scrollButtons();
}
document.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>filter(b.dataset.cat));
function mark() {
  $('heart').setAttribute('aria-pressed',favorites.has(state.look));
}
$('heart').onclick=()=>{
  if(favorites.has(state.look)) favorites.delete(state.look);
  else favorites.add(state.look);
  try {localStorage.filmFav=JSON.stringify([...favorites]);} catch {}
  mark();
  if(category==='favorites') filter(category);
};
function controls() {
  $('reroll').hidden=!F.presets[state.look].steps.some(s=>s.effect==='grain');
  $('amount').textContent=state.strength+'%';
  $('intensity').value=state.strength;
  $('intensity').style.setProperty('--fill',state.strength+'%');
  $('stampRow').hidden=!hasStamp(state.look);
  $('stamp').checked=state.stamp;
}
function select(key,direction=1) {
  const change=state.look!==key;
  state.look=key;
  const [,,kind,colors]=collection[key];
  const palette=colors.split(' ').map(c=>'#'+c);
  document.documentElement.style.setProperty('--accent',palette[0]);
  document.body.style.backgroundColor='color-mix(in srgb,'+palette[0]+' 4%,#fffefa)';
  describeLook();
  const gear=drawGear(kind,palette);
  const old=$('gear').lastElementChild;
  if(change&&!motion.matches && old) {
    $('gear').replaceChildren(old,gear);
    old.getAnimations().forEach(a=>a.cancel());
    const leave=old.animate([{opacity:1},{opacity:0,transform:'translateX('+(-direction*20)+'px)'}],{duration:175,fill:'forwards'});
    leave.onfinish=()=>old.remove();
    gear.animate([{opacity:0,transform:'translateX('+direction*19+'px) rotate('+direction*4+'deg)'},{opacity:1,transform:'none'}],{duration:460,easing:'cubic-bezier(.2,.8,.2,1)'});
    $('details').animate([{opacity:.2,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:350});
  } else $('gear').replaceChildren(gear);
  palette.forEach((color,i)=>{
    const swatch=$('colors').children[i]||$('colors').appendChild(document.createElement('i'));
    swatch.style.backgroundColor=color;
  });
  mark();
  controls();
  for(const [n,b] of tiles) b.setAttribute('aria-pressed',n===key);
  const rect=tiles.get(key).getBoundingClientRect(), box=frames.getBoundingClientRect();
  if(rect.left<box.left||rect.right>box.right) frames.scrollBy({left:rect.left-box.left-(box.width-rect.width)/2,behavior:behavior()});
  if(change) render();
}
function cycle(dir) {
  const list=visible();
  if(!list.length) filter('all');
  const items=visible(), index=items.indexOf(state.look);
  select(items[index<0?(dir>0?0:items.length-1):(index+dir+items.length)%items.length],dir);
}
$('prev').onclick=()=>cycle(-1);
$('next').onclick=()=>cycle(1);
$('random').onclick=()=>{
  let items=visible().filter(n=>n!==state.look);
  if(!items.length) {filter('all'); items=keys.filter(n=>n!==state.look);}
  select(items[Math.floor(Math.random()*items.length)]);
};
$('reset').onclick=()=>{
  Object.assign(state,{strength:100,seed:7,stamp:true});
  controls();render();populate();toast('resetDone');
};
$('intensity').oninput=e=>{state.strength=+e.target.value;controls();render();};
$('stamp').onchange=e=>{state.stamp=e.target.checked;render();populate();};
$('reroll').onclick=()=>{state.seed=1+Math.floor(Math.random()*9999);render();populate();};

let pos=50;
function split(x) {
  pos=Math.max(0,Math.min(100,x));
  stage.style.setProperty('--split',pos+'%');
}
$('compare').onclick=()=>{
  const on=stage.classList.toggle('comparing');
  $('compare').setAttribute('aria-pressed',on);
  split(50);
};
$('expand').onclick=()=>{
  const zoom=stage.classList.toggle('zoom');
  $('expand').setAttribute('aria-pressed',zoom);
  $('expand').innerHTML=icon(zoom?'close':'expand');
  document.querySelectorAll('header,.panel,.catalog,footer').forEach(el=>el.inert=zoom);
};
function move(e) {
  const r=stage.getBoundingClientRect();
  split(100*(e.clientX-r.left)/r.width);
}
stage.onpointerdown=e=>{
  if(!stage.classList.contains('comparing')||e.target.closest('button')) return;
  stage.setPointerCapture(e.pointerId);move(e);
};
stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId))move(e);};
document.onkeydown=e=>{
  if(document.querySelector('dialog[open]')||['INPUT','SELECT'].includes(e.target.tagName)||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='Escape'&&stage.classList.contains('zoom')) $('expand').click();
  if(e.key==='ArrowLeft'||e.key==='ArrowRight') {
    e.preventDefault();
    const dir=e.key==='ArrowLeft'?-1:1;
    if(stage.classList.contains('comparing')) split(pos+dir*5);
    else cycle(dir);
  }
};

$('save').onclick=async()=>{
  if(!photo)return;
  $('save').disabled=true;
  const name=state.look;
  try {
    toast('processing');
    const result=await full(scale(photo,4096),name,options());
    const canvas=document.createElement('canvas');
    paint(canvas,result);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.93));
    const a=document.createElement('a');
    a.download='filmlook-'+name+'.jpg';
    a.href=URL.createObjectURL(blob);
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    toast('saved');
  } catch { toast('failed'); }
  finally { $('save').disabled=false; }
};
$('link').onclick=async()=>{
  if(location.protocol==='file:') { $('code').click(); return; }
  const url=new URL(location.pathname,location.origin);
  url.search=new URLSearchParams({...state,stamp:Number(state.stamp),lang:languages[lang].code});
  try {await navigator.clipboard.writeText(url.href);toast('copied');}
  catch {prompt(t('share'),url.href);}
};
$('code').onclick=()=>{
  // New looks are not in npm 0.1.2 yet. Pass their steps as a portable recipe.
  const previewKeys = ['sony-mavica-fd7','nokia-7650','sony-dsc-t1','canon-g7-x-ii','fujifilm-x100v','leica-m11-monochrom'];
  const recipe = previewKeys.includes(state.look)
    ? JSON.stringify(F.presets[state.look].steps,null,2)
    : JSON.stringify(state.look);
  $('snippet').textContent="import { applyLook } from 'filmlook';\n\nconst look = "+recipe+";\nconst result = applyLook(imageData, look, "+JSON.stringify(options(),null,2)+");";
  $('dialog').showModal();
};
$('close').onclick=()=>$('dialog').close();
$('copy').onclick=async()=>{
  try {await navigator.clipboard.writeText($('snippet').textContent);$('dialog').close();toast('copiedCode');}
  catch {prompt(t('copy'),$('snippet').textContent);}
};
if ($('tour')) {
  const tour=$('tour'), player=tour.querySelector('video');
  $('watch').onclick=$('tourBtn').onclick=()=>{
    tour.showModal();
    if(!player.src) {
      player.poster='./poster.jpg';
      player.src='./studio.mp4';
    }
    player.play().catch(()=>{}); // Native controls remain available if autoplay is disabled.
  };
  $('endTour').onclick=()=>tour.close();
  tour.onclose=()=>player.pause();
  $('install').onclick=async()=>{
    const command=$('install').textContent.trim();
    try { await navigator.clipboard.writeText(command);toast('installedCopy'); }
    catch {prompt(t('copy'),command);}
  };
}
language();
filter('all');
select(state.look);
load();
