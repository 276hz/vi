(() => {
  "use strict";
  let currentScript=null, raf=null, entries=[];
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const ease=v=>{v=clamp(v);return 1-Math.pow(1-v,3);};
  function reveal(el,t){
    const at=Number(el.dataset.at||0), until=el.dataset.until?Number(el.dataset.until):Infinity;
    const fin=.55, fout=.35;
    let p=t<at?0:t<at+fin?ease((t-at)/fin):t<until?1:t<until+fout?1-ease((t-until)/fout):0;
    const a=el.dataset.anim||"fade"; let transform="";
    if(a==="rise") transform=`translate3d(0,${32*(1-p)}px,0)`;
    if(a==="line") transform=`scaleX(${p})`;
    if(a==="zoom") transform=`scale(${.94+.06*p})`;
    el.style.opacity=clamp(p);el.style.transform=transform;
  }
  function build(script){
    const stage=document.getElementById("stage");stage.innerHTML="";entries=[];
    script.scenes.forEach(scene=>{
      const template=SCENES[scene.type];if(!template)throw new Error(`Unknown scene type: ${scene.type}`);
      const el=document.createElement("section");el.className="scene";el.dataset.type=scene.type;el.innerHTML=template(scene);el.style.display="none";stage.append(el);entries.push({el,scene});
    });currentScript=script;
  }
  window.seekTo=t=>{
    if(!currentScript)return;
    entries.forEach(({el,scene})=>{
      const local=t-scene.start,visible=local>=0&&local<scene.end-scene.start;
      el.style.display=visible?"flex":"none";
      if(visible)el.querySelectorAll("[data-anim]").forEach(node=>reveal(node,local));
    });
    const bar=document.querySelector("#progress span");
    if(bar)bar.style.transform=`scaleX(${clamp(t/currentScript.meta.duration)})`;
  };
  function stop(){if(raf!==null)cancelAnimationFrame(raf);raf=null;}
  function play(){stop();const start=performance.now();const loop=now=>{const t=(now-start)/1000;if(t<currentScript.meta.duration){window.seekTo(t);raf=requestAnimationFrame(loop);}else{window.seekTo(currentScript.meta.duration-.001);raf=null;}};raf=requestAnimationFrame(loop);}
  window.rebuild=(script,autoPlay=true)=>{stop();build(script);window.seekTo(0);if(autoPlay)play();};
  document.addEventListener("DOMContentLoaded",()=>{try{build(window.SCRIPT);window.seekTo(0);window.__ready=true;play();}catch(e){document.body.innerHTML=`<pre style="color:white;padding:2rem">${String(e.message)}</pre>`;}});
})();