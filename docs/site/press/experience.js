/* The screen print is a typographic rendition of the same registered plates.
   Small local data tables keep the page usable on file:// without canvas readback. */
(() => {
  'use strict';
  const $=selector=>document.querySelector(selector);
  const motion=matchMedia('(prefers-reduced-motion:reduce)');
  const compact=matchMedia('(max-width:760px)');
  const cover=$('.cover'), toggle=$('#switch-print'), canvas=$('#ascii');
  const glyphs=' ..,::;~-=+!?rvnxJLUztfYZX8D%W#@';
  const colors=['','#fa5842','#56b5a7','#82a7c9','#e99c43','#ffe4ac','#dbbb80','#f2c174'];
  // Typeset the full-width sky using the same viewBox and cut line as the printed edition.
  function skyPrint(){
    const sky=$('#ascii-sky'),ctx=sky.getContext('2d'),tone=atob(window.reliefTone);
    const outline=new Path2D($('#coast').getAttribute('d'));
    const dots=new Path2D($('#drift').getAttribute('d'));
    const ribbon=new Path2D($('#scarlet').getAttribute('d'));
    const transforms=$('#mount').transform.baseVal;
    let mount=new DOMMatrix();
    for(let i=0;i<transforms.numberOfItems;i++)mount=mount.multiply(transforms.getItem(i).matrix);
    const inverse=mount.inverse();
    const w=compact.matches?8:5, h=w*1.72;
    ctx.clearRect(0,0,sky.width,sky.height);
    ctx.font='bold '+(h*2)+'px Consolas,monospace';
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.lineWidth=6;
    for(let y=h/2;y<530;y+=h)for(let x=w/2;x<1440;x+=w){
      if(ctx.isPointInStroke(ribbon,x,y)){
        ctx.fillStyle='#e95e52';ctx.fillText('#',x*2,y*2,w*2);continue;
      }
      if(!ctx.isPointInPath(outline,x,y)){
        if(ctx.isPointInPath(dots,x,y)){ctx.fillStyle='#a78256';ctx.fillText('·',x*2,y*2,w*2)}
        continue;
      }
      const u=inverse.a*x+inverse.e,v=inverse.d*y+inverse.f;
      const t=tone.charCodeAt(Math.floor(v*196/550)*144+Math.floor(u*144/404));
      ctx.fillStyle=t<48?'#346969':t<104?'#58a397':t<155?'#a2d2ae':t<190?'#fec26a':'#fff0c3';
      ctx.fillText(glyphs[Math.min(31,Math.round(3+29*t/255))],x*2,y*2,w*2);
    }
  }
  function print(){
    const small=compact.matches;
    const cols=small?150:270, rows=small?72:120;
    const data=atob(window.stationType[Number(small)]);
    const ctx=canvas.getContext('2d');
    const width=canvas.width/cols, height=canvas.height/rows;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='600 '+(height*.98)+'px Consolas, monospace';
    skyPrint();
    for(let i=0;i<data.length;i++){
      const mark=data.charCodeAt(i);
      const x=(i%cols+.5)*width, y=(Math.floor(i/cols)+.5)*height;
      if(mark){
        const density=mark&31;
        ctx.fillStyle=colors[mark>>5];
        ctx.globalAlpha=.5+.5*density/31;
        ctx.fillText(glyphs[density],x,y,width);
      }
    }
    ctx.globalAlpha=1;
  }
  if(window.stationType && canvas.getContext('2d')){
    let prepared=false;
    toggle.hidden=false;
    toggle.onclick=()=>{
      if(!prepared){print();prepared=true}
      const on=cover.classList.toggle('console');
      toggle.setAttribute('aria-pressed',String(on));
      toggle.querySelector('span').textContent=on?'原画':'字符画';
    };
    compact.addEventListener('change',()=>{if(prepared)print()});
  }
  const tower=$('#tower'), roll=$('#roll');
  const rollState=playing=>{
    roll.querySelector('use').setAttribute('href',playing?'#pauseicon':'#playicon');
    roll.querySelector('span').textContent=playing?'暂停':tower.ended?'重播骰塔动画':'播放骰塔动画';
  };
  const play=()=>tower.play().catch(()=>rollState(false));
  roll.onclick=()=>tower.paused?play():tower.pause();
  tower.onplay=()=>rollState(true);
  tower.onpause=tower.onended=()=>rollState(false);
  const view=new IntersectionObserver(([entry])=>{
    if(entry.intersectionRatio<.15)tower.pause();
    if(entry.intersectionRatio>.8&&!document.hidden&&!motion.matches&&!document.querySelector('dialog[open]')&&!tower.dataset.seen){
      tower.dataset.seen='1';play();
    }
  },{threshold:[0,.15,.8,1]});
  view.observe(tower);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)tower.pause()});
  document.addEventListener('click',e=>{if(e.target.closest('[data-film],[data-plate]'))tower.pause()});
  const btn=$('#luck'), proof=$('#proof'), result=$('#outcome'), finding=$('#finding');
  btn.onclick=()=>{
    const spent=result.classList.toggle('success');
    result.querySelector('b').textContent=spent?'65':'68';
    result.querySelector('strong').textContent=spent?'成功':'失败';
    result.querySelector('em').textContent=spent?'幸运 25':'幸运 28';
    proof.href=spent?'site/press/spend.webp':'site/press/luck.webp';
    proof.dataset.plate=spent?'Sykes · 花费幸运后的推论':'Sykes · 科学（数学）检定';
    proof.firstChild.textContent=spent?'查看推理结果 ':'查看检定实机 ';
    btn.firstChild.textContent=spent?'重看检定 ':'花费 3 点幸运 ';
    finding.hidden=!spent;
    if(!motion.matches)result.animate([{opacity:.28},{opacity:1}],{duration:260});
  };
})();
