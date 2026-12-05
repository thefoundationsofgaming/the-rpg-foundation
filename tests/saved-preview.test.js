/**
 * Saved preview browser-adapter contracts. Native seams execute real handlers;
 * they prove neither GPU layout nor local-server end-to-end acceptance.
 * @module tests/saved-preview
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {nativeDocument,descendants} from './creator-dom-helper.js';
import * as model from '../docs/admin/model.js';
import {createPauseState,mountPauseMenu,openSavedPreview} from '../docs/admin/play-preview.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
/** Multiple independent listeners, including native fullscreen and keyboard. */
function events(target={}){const listeners=new Map();target.addEventListener=(k,f)=>{if(!listeners.has(k))listeners.set(k,new Set());listeners.get(k).add(f);};target.removeEventListener=(k,f)=>listeners.get(k)?.delete(f);target.emit=(k,e={})=>{for(const f of [...(listeners.get(k)??[])])f(e);};return target;}
function environment({denied=false}={}){
 const doc=events(nativeDocument()),win=events({location:{origin:'https://maker.example'},parent:{}}),create=doc.createElement;
 doc.baseURI='https://maker.example/admin/';doc.body.style.overflow='auto';doc.head=create('head');doc.documentElement=create('html');
 let requests=0;const messages=[];
 doc.createElement=tag=>{const n=create(tag);n.tagName=tag.toUpperCase();if(tag==='iframe')n.contentWindow={focus(){},postMessage(...args){messages.push(args);}};if(tag==='div')n.requestFullscreen=()=>{requests++;if(denied)return Promise.reject(Error('denied'));doc.fullscreenElement=n;return Promise.resolve();};return n;};
 doc.exitFullscreen=()=>{doc.fullscreenElement=null;doc.emit('fullscreenchange');return Promise.resolve();};
 return {doc,win,messages,get requests(){return requests;}};
}
const escape=win=>win.emit('keydown',{key:'Escape',preventDefault(){}});
test('saved preview: pause opens once, Continue resumes, Exit clears pause',()=>{
 const calls=[],s=createPauseState({pause:()=>calls.push('pause'),resume:()=>calls.push('resume'),exit:()=>calls.push('exit')});
 s.continue();assert.equal(s.paused,false);s.open();s.open();assert.equal(s.paused,true);s.continue();s.continue();assert.equal(s.paused,false);s.open();s.exit();assert.equal(s.paused,false);assert.deepEqual(calls,['pause','resume','pause','exit']);
});
test('saved preview: Escape and the two real menu buttons operate pause and focus',()=>{
 const {doc,win}=environment();let pauses=0,resumes=0,exits=0;const focus=doc.createElement('canvas');focus.focus();
 const p=mountPauseMenu({document:doc,window:win,isPlaying:()=>true,onPause:()=>pauses++,onResume:()=>resumes++,onExit:()=>exits++});
 const dialog=doc.body.children[0],buttons=descendants(dialog).filter(n=>n.tag==='button');assert.deepEqual(buttons.map(n=>n.textContent),['Continue','Exit']);
 escape(win);assert.equal(p.paused,true);assert.equal(dialog.open,true);assert.equal(doc.activeElement,buttons[0]);escape(win);assert.equal(pauses,1);
 buttons[0].onclick();assert.equal(p.paused,false);assert.equal(dialog.open,false);assert.equal(resumes,1);assert.equal(doc.activeElement,focus);
 escape(win);buttons[1].onclick();assert.equal(exits,1);assert.equal(dialog.open,false);p.dispose();assert.equal(doc.body.children.length,0);
});
test('saved preview: native fullscreen Escape pauses and untrusted messages do not',()=>{
 const {doc,win}=environment();let playing=true;const p=mountPauseMenu({document:doc,window:win,admin:true,isPlaying:()=>playing,onPause(){},onResume(){},onExit(){}});
 win.emit('message',{origin:'https://other.example',source:win.parent,data:'foundation-preview-pause'});assert.equal(p.paused,false);
 doc.emit('fullscreenchange');assert.equal(p.paused,true);doc.body.children[0].children[1].onclick();
 win.emit('message',{origin:win.location.origin,source:win.parent,data:'foundation-preview-pause'});assert.equal(p.paused,true);
 p.dispose();playing=false;escape(win);assert.equal(doc.body.children.length,0);
});
test('saved preview: takeover requests fullscreen and retains the original session owner on Exit',()=>{
 const e=environment(),{doc,win}=e;const panel=doc.createElement('section'),sessionOwner={signedIn:true},draft={unsaved:true};panel.sessionOwner=sessionOwner;panel.draft=draft;panel.inert=false;doc.body.append(panel);const trigger=doc.createElement('button');
 const p=openSavedPreview({document:doc,window:win,origin:'http://127.0.0.1:8787',trigger});
 assert.equal(e.requests,1);assert.equal(panel.inert,true);const cover=doc.body.children[1],frame=cover.children[0];assert.match(cover.style.cssText,/position:fixed;inset:0/);assert.match(frame.src,/first-steps/);assert.equal(new URL(frame.src).searchParams.get('canonOrigin'),'http://127.0.0.1:8787');assert.deepEqual([...new URL(frame.src).searchParams.keys()],['preview','canonOrigin']);
 win.emit('message',{origin:'https://other.example',source:frame.contentWindow,data:'foundation-preview-exit'});assert.equal(doc.body.children.length,2);
 win.emit('message',{origin:win.location.origin,source:{},data:'foundation-preview-exit'});assert.equal(doc.body.children.length,2);
 win.emit('message',{origin:win.location.origin,source:frame.contentWindow,data:'foundation-preview-exit'});
 assert.deepEqual(doc.body.children,[panel]);assert.equal(panel.sessionOwner,sessionOwner);assert.equal(sessionOwner.signedIn,true);assert.equal(panel.draft,draft);assert.equal(panel.inert,false);assert.equal(doc.body.style.overflow,'auto');assert.equal(doc.activeElement,trigger);p.close();
});
test('saved preview: denied fullscreen keeps viewport fallback and can still Exit',async()=>{
 const e=environment({denied:true}),{doc,win}=e;const p=openSavedPreview({document:doc,window:win});await Promise.resolve();assert.equal(doc.body.children.length,1);assert.equal(doc.fullscreenElement,undefined);const frame=doc.body.children[0].children[0];frame.listeners.load();assert.equal(frame.style.visibility,'visible');doc.emit('fullscreenchange');assert.deepEqual(e.messages,[['foundation-preview-pause',win.location.origin]]);p.close();assert.equal(doc.body.children.length,0);
});
test('saved preview: the real swatch door is hidden on every other tab and does not call reload',async()=>{
 const {doc}=environment(),ids=new Map(['panel','notice','origin'].map(id=>[id,doc.createElement('div')]));ids.get('origin').value='http://127.0.0.1:8787';ids.get('panel').append(doc.createElement('section'),doc.createElement('section'));doc.getElementById=id=>ids.get(id);doc.querySelector=()=>doc.createElement('div');
 let opens=0,closes=0,reads=0;const context={document:doc,addEventListener(){},...model,CORE_TABS:model.TABS,mountCanonEditor:()=>({dispose(){}}),openSavedPreview:options=>{opens++;assert.equal(options.origin,ids.get('origin').value);return {close(){closes++;}};}};
 runInNewContext(read('docs/admin/ui.js').replace(/^import .*;$/gm,''),context);
 context.canonWorkshop.open(async()=>{reads++;return {rows:[],systems:[],files:[],kinds:[]};});await new Promise(resolve=>setImmediate(resolve));
 const nodes=descendants(ids.get('panel')),door=nodes.find(n=>n.attributes['aria-label']==='Play saved world');assert.ok(door);assert.equal(door.textContent,'▶');assert.equal(door.hidden,true);
 const swatches=nodes.find(n=>n.id==='tab-swatches');swatches.click();assert.equal(door.hidden,false);const before=reads;door.click();assert.equal(opens,1);assert.equal(reads,before);
 for(const tab of nodes.filter(n=>n.attributes.role==='tab'&&n.id!=='tab-swatches')){tab.click();assert.equal(door.hidden,true,tab.id);}
 context.canonWorkshop.clear();assert.equal(closes,1);assert.equal(door.hidden,true);
});
/** Execute the actual coordinator with captured public canon and a minimal view. */
async function coordinator(admin){
 const e=environment(),{doc,win}=e,ids=new Map();for(const id of ['creator','editor','pools','readback','room','travelers','enter','restart','message','left','right','near','far']){const n=doc.createElement(id==='travelers'?'select':'div');n.href='https://maker.example/play/';ids.set(id,n);}doc.getElementById=id=>ids.get(id);doc.querySelectorAll=()=>[];
 let frame,steps=0,disposed=0;const messages=[],scene={name:'Saved scene',tick:50},world={player:'saved',snapshot:()=>({entities:[{identity:'saved',pools:{}}]}),step(){steps++;return this.snapshot();}};
 const parent=admin?{postMessage(...args){messages.push(args);}}:win;const context={document:doc,window:win,parent,location:{origin:win.location.origin,search:admin?'?preview=admin&canonOrigin=http%3A%2F%2F127.0.0.1%3A8787':'?traveler=saved'},URL,URLSearchParams,localStorage:{getItem(){return null;}},addEventListener:win.addEventListener,removeEventListener:win.removeEventListener,requestAnimationFrame:f=>{frame=f;return 1;},cancelAnimationFrame(){},loadDefaultCanon:async()=>({saved:true}),loadFirstLevel:async()=>({id:'saved',revision:7,source:'saved',scene}),loadTravelers:()=>[{id:'saved',name:'Saved traveler'}],createSceneWorld:s=>{assert.equal(s,scene);return world;},createRoomView:()=>({render(){},dispose(){disposed++;}}),mountPauseMenu:options=>mountPauseMenu({...options,document:doc,window:{...win,parent}})};
 await runInNewContext('(async()=>{'+read('docs/play/first-steps/app.js').replace(/^import .*;$/gm,'')+'})()',context);
 return {...e,ids,messages,get steps(){return steps;},get disposed(){return disposed;},advance(t){frame(t);}};
}
test('saved preview: admin auto-enters saved scene, pauses real stepping, Continue resumes',async()=>{
 const e=await coordinator(true);assert.ok(e.ids.get('message').textContent.includes('Saved scene'));e.advance(0);e.advance(50);assert.equal(e.steps,1);escape(e.win);e.advance(100);e.advance(150);assert.equal(e.steps,1);const dialog=e.doc.body.children[0];dialog.children[1].onclick();e.advance(200);e.advance(250);assert.equal(e.steps,2);
});
test('saved preview: admin Exit sends only the scoped return message',async()=>{
 const e=await coordinator(true);escape(e.win);e.doc.body.children[0].children[2].onclick();assert.deepEqual(e.messages,[['foundation-preview-exit','https://maker.example']]);assert.equal(e.disposed,0);
});
test('saved preview: direct Exit clears the local world and returns to its traveler picker',async()=>{
 const e=await coordinator(false);escape(e.win);e.doc.body.children[0].children[2].onclick();assert.deepEqual(e.messages,[]);assert.equal(e.disposed,1);assert.equal(e.doc.activeElement,e.ids.get('travelers'));e.advance(0);e.advance(100);assert.equal(e.steps,0);assert.equal(e.ids.get('restart').disabled,true);
});
test('saved preview: no persisted credentials, draft transfer, writes, scene edits or audio additions',()=>{
 const adapter=read('docs/admin/play-preview.js'),app=read('docs/play/first-steps/app.js'),ui=read('docs/admin/ui.js'),html=read('docs/admin/index.html');
 assert.doesNotMatch(adapter,/setItem|Authorization|Bearer|localStorage[.[]|sessionStorage[.[]/);assert.doesNotMatch(app,/setItem|fetch\(|method:\s*['"](?:POST|PUT|DELETE)/);assert.match(html,/frame-src 'self'/);assert.match(ui,/Reload living canon/);assert.match(ui,/id!=='swatches'/);assert.match(app,/!pause.paused/);
});
