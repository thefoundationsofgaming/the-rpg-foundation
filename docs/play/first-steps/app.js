/**
 * First experience coordinator. Canon is captured once per page load; restart
 * reconstructs only the local world. The birth-record capability is read-only.
 * @module play/first-steps/app
 */
import { loadDefaultCanon } from '../../runtime/src/storage/default-canon.js';
import { loadTravelers } from '../night-grove/logic.js';
import { createSceneWorld } from '../../admin/scene-world.js';
import { createRoomView } from './view.js';
import { loadFirstLevel } from '../../admin/first-level-client.js';
import { mountPauseMenu } from '../../admin/play-preview.js';
const $=id=>document.getElementById(id),keys=new Set();
const storage=Object.freeze({getItem:key=>globalThis.localStorage.getItem(key)});
const query=new URLSearchParams(location.search),origin=query.get('canonOrigin')??undefined;
const NO_TRAVELER='No saved traveler yet. Create one in the creator, then return. Nothing here writes character data.';
let canon,record,world,view,previous=null,elapsed=0,frame;
// A query flag is not authority: only an embedded document has an admin return.
const admin=query.get('preview')==='admin'&&parent!==window;
const clearInput=()=>{keys.clear();previous=null;elapsed=0;};
const pause=mountPauseMenu({admin,isPlaying:()=>admin||!!world,onPause:clearInput,onResume:clearInput,onExit(){
 clearInput();
 if(admin){parent.postMessage('foundation-preview-exit',location.origin);return;}
 // Direct visits return to this document's own traveler picker, never admin.
 world=null;view?.dispose();view=null;$('restart').disabled=true;$('travelers').focus();$('message').textContent='Choose a saved traveler. Nothing was saved.';
}});
if(admin){
 document.body.classList.add('saved-preview');
 const style=document.createElement('style');
 style.textContent='body.saved-preview{padding:0;overflow:hidden}body.saved-preview main{max-width:none}body.saved-preview main>*{display:none}body.saved-preview #room{display:block;position:fixed;inset:0;width:100%;height:100dvh;min-height:0;border:0}body.saved-preview #message{display:block;position:fixed;top:0;left:1rem;right:1rem;z-index:1;pointer-events:none;color:#f4e6cf;text-shadow:0 1px 3px #000}body.saved-preview nav[aria-label="Movement"]{display:flex;position:fixed;bottom:0;left:0;right:0;justify-content:space-between;z-index:1}';
 document.head.append(style);
}
// Link navigation keeps the same public API without copying tokens or other query data.
for(const id of ['creator','editor'])if(origin!==undefined){const url=new URL($(id).href);url.searchParams.set('canonOrigin',origin);$(id).href=url.href;}
Object.defineProperty(globalThis,'firstStepsEvidence',{configurable:true,get:()=>world?{id:record.id,revision:record.revision,source:record.source,player:world.player,snapshot:world.snapshot()}:null});
function paint(snapshot){
 const p=snapshot.entities.find(e=>e.identity===world.player);$('pools').replaceChildren();
 for(const [key,pool] of Object.entries(p.pools)){const label=document.createElement('label'),bar=document.createElement('progress');bar.max=pool.max;bar.value=pool.current;label.textContent=key+': '+pool.current+' / '+pool.max+' ';label.append(bar);$('pools').append(label);}
 $('readback').textContent=JSON.stringify({id:record.id,revision:record.revision,source:record.source,player:p},null,2);
 view.render(snapshot,world.player);
}
function enter(){try{
 const traveler=loadTravelers(canon,storage).find(t=>t.id===$('travelers').value);
 if(!traveler)throw Error(NO_TRAVELER);
 const next=createSceneWorld(record.scene,traveler,canon);
 if(!view)view=createRoomView($('room'));
 world=next;keys.clear();previous=null;elapsed=0;paint(world.snapshot());$('restart').disabled=false;
 $('message').textContent=traveler.name+' · '+record.scene.name+' · '+record.source+' · WASD to walk. Nothing is saved.';
}catch(e){world=null;keys.clear();$('message').textContent=e.message;}}
$('enter').onclick=enter;$('restart').onclick=enter;
$('travelers').onchange=()=>{world=null;keys.clear();previous=null;$('restart').disabled=true;$('message').textContent='Enter room with this saved traveler.';};
const editing=e=>['INPUT','SELECT','TEXTAREA','BUTTON','A'].includes(e.target.tagName);
addEventListener('keydown',e=>{if(pause.paused||editing(e))return;const k=e.key.toLowerCase();if(k==='enter'&&!world&&!$('enter').disabled){e.preventDefault();enter();}else if(['w','a','s','d'].includes(k)){e.preventDefault();keys.add(k);}});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
const clear=()=>{keys.clear();previous=null;elapsed=0;};addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);
for(const b of document.querySelectorAll('[data-walk]')){
 b.onpointerdown=e=>{e.preventDefault();if(pause.paused)return;keys.add(b.dataset.walk);b.setPointerCapture(e.pointerId);};
 for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>keys.delete(b.dataset.walk));
 b.onclick=e=>{if(e.detail===0&&world&&!pause.paused)paint(world.step(new Set([b.dataset.walk])));};
}
$('left').onclick=()=>view?.orbit(.2);$('right').onclick=()=>view?.orbit(-.2);$('near').onclick=()=>view?.zoom(.85);$('far').onclick=()=>view?.zoom(1.15);
try{
 // Both authorities are captured for this load, not hot-swapped during play.
 [canon,record]=await Promise.all([loadDefaultCanon({origin}),loadFirstLevel({origin})]);
 const travelers=loadTravelers(canon,storage);
 for(const t of travelers){const option=document.createElement('option');option.value=t.id;option.textContent=t.name+' · '+(t.race??'legacy');$('travelers').append(option);}
 $('travelers').disabled=travelers.length<2;$('enter').disabled=!travelers.length;
 // Admin preview uses an existing saved traveler, never a synthesized record.
 const selected=travelers.find(t=>t.id===query.get('traveler'))??(admin?travelers[0]:null);
 if(selected){$('travelers').value=selected.id;enter();}
 else $('message').textContent=travelers.length?'A saved traveler is ready. Enter room or press Enter; nothing is saved here.':NO_TRAVELER;
}catch(e){$('message').textContent=e.message;}
function animate(now){if(world&&!pause.paused&&!document.hidden){if(previous!==null)elapsed+=Math.min(250,Math.max(0,now-previous));while(elapsed>=record.scene.tick){paint(world.step(keys));elapsed-=record.scene.tick;}}previous=now;frame=requestAnimationFrame(animate);}
frame=requestAnimationFrame(animate);
addEventListener('pagehide',()=>{cancelAnimationFrame(frame);pause.dispose();view?.dispose();},{once:true});
