/**
 * Browser-only saved-world preview and pause adapter. No credentials, drafts,
 * storage writes or renderer authority cross this boundary.
 * @module play/preview
 */
/** Explicit pause transitions; the caller alone owns world lifetime. */
export function createPauseState({pause=()=>{},resume=()=>{},exit=()=>{}}={}){
 let paused=false;
 return Object.freeze({get paused(){return paused;},open(){if(paused)return;paused=true;pause();},continue(){if(!paused)return;paused=false;resume();},exit(){paused=false;exit();}});
}
/** Two choices only. Native fullscreen Escape can consume keydown, so its
 * fullscreenchange path opens the same pause state instead of abandoning play. */
export function mountPauseMenu({isPlaying,onPause,onResume,onExit,admin=false,document:doc=globalThis.document,window:win=globalThis}){
 const menu=doc.createElement('dialog');menu.setAttribute('aria-label','Paused');
 menu.style.cssText='background:#201b18;color:#f4e6cf;border:1px solid #ba9870;padding:1rem;max-width:18rem';
 const title=doc.createElement('h2');title.textContent='Paused';menu.append(title);
 const make=(text,run)=>{const b=doc.createElement('button');b.textContent=text;b.style.cssText='background:#302820;color:#f4e6cf;border:1px solid #ba9870;padding:.7rem 1rem;margin:.25rem';b.onclick=run;menu.append(b);return b;};
 let focus;
 const state=createPauseState({pause(){focus=doc.activeElement;onPause();menu.showModal();next.focus();},resume(){menu.close();onResume();focus?.focus();},exit(){menu.close();onExit();}});
 const next=make('Continue',()=>state.continue());make('Exit',()=>state.exit());doc.body.append(menu);
 const key=e=>{if(e.key==='Escape'&&isPlaying()){e.preventDefault();state.open();}};
 const cancel=e=>{e.preventDefault();};menu.addEventListener('cancel',cancel);
 const full=()=>{if(!doc.fullscreenElement&&isPlaying())state.open();};
 // Only the actual embedding admin may request a pause; no wildcard messages.
 const message=e=>{if(admin&&e.origin===win.location.origin&&e.source===win.parent&&e.data==='foundation-preview-pause'&&isPlaying())state.open();};
 win.addEventListener('keydown',key);win.addEventListener('message',message);doc.addEventListener('fullscreenchange',full);
 return {get paused(){return state.paused;},dispose(){win.removeEventListener('keydown',key);win.removeEventListener('message',message);doc.removeEventListener('fullscreenchange',full);menu.remove();}};
}
/** Full-viewport takeover of the existing read-only document. Keeping the admin
 * document alive preserves its in-memory session and drafts without persisting
 * bearer credentials anywhere (including sessionStorage). Only origin is public. */
export function openSavedPreview({origin,trigger,document:doc=globalThis.document,window:win=globalThis}={}){
 const cover=doc.createElement('div'),frame=doc.createElement('iframe');
 cover.setAttribute('aria-label','Saved world preview');cover.style.cssText='position:fixed;inset:0;width:100%;height:100dvh;z-index:2147483647;background:#201b18';
 frame.title='Saved world preview';frame.allow='fullscreen';frame.style.cssText='display:block;border:0;width:100%;height:100%;visibility:hidden';
 const url=new URL('../play/first-steps/',doc.baseURI);url.searchParams.set('preview','admin');
 if(origin)url.searchParams.set('canonOrigin',new URL(origin).origin);
 frame.src=url.href;cover.append(frame);
 const overflow=doc.body.style.overflow,prior=[...doc.body.children].map(n=>[n,n.inert]);
 for(const [n] of prior)n.inert=true;doc.body.style.overflow='hidden';doc.body.append(cover);
 let closed=false;
 const close=()=>{if(closed)return;closed=true;win.removeEventListener('message',message);doc.removeEventListener('fullscreenchange',full);if(doc.fullscreenElement===cover)doc.exitFullscreen?.().catch(()=>{});cover.remove();for(const [n,inert] of prior)n.inert=inert;doc.body.style.overflow=overflow;trigger?.focus();};
 const message=e=>{if(e.origin===url.origin&&e.source===frame.contentWindow&&e.data==='foundation-preview-exit')close();};
 const full=()=>{if(!doc.fullscreenElement)frame.contentWindow?.postMessage('foundation-preview-pause',url.origin);};
 win.addEventListener('message',message);doc.addEventListener('fullscreenchange',full);
 // Gesture-bound request; rejection deliberately retains the edge-to-edge cover.
 try{Promise.resolve(cover.requestFullscreen?.()).catch(()=>{});}catch{}
 frame.addEventListener('load',()=>{frame.style.visibility='visible';frame.contentWindow?.focus();},{once:true});
 return {close};
}
