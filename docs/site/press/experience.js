/* The screen print is a typographic rendition of the same registered plates.
   Small local data tables keep the page usable on file:// without canvas readback. */
(() => {
  'use strict';
  const $=selector=>document.querySelector(selector);
  const motion=matchMedia('(prefers-reduced-motion:reduce)');
  const compact=matchMedia('(max-width:760px)');
  const cover=$('.cover'), toggle=$('#switch-print'), canvas=$('#ascii'), sky=$('#ascii-sky');
  const glyphs=' ..,::;~-=+!?rvnxJLUztfYZX8D%W#@';
  const colors=['','#fa5842','#56b5a7','#82a7c9','#e99c43','#ffe4ac','#dbbb80','#f2c174'];
  const COAST='M-10 -10H1450V290Q1365 276 1317 262L1295 268 1239 242 1221 252 1212 244 1170 262 1118 283 1107 278 1032 302 948 284 910 276 856 305 758 348 708 336 634 298 556 261 440 224 374 229 322 201 290 213 258 200 198 212 169 226 123 224 96 239 71 230 -10 274Z';
  const DRIFT='M-10 260L66 211 113 227 165 220 242 194 294 200 344 183 426 232 490 228 577 236 684 279 747 324 826 270 888 249 967 263 1032 278 1080 273 1172 240 1200 213 1229 224 1250 209 1344 236 1404 239 1450 264V339L1360 312 1283 320 1224 270 1154 303 1064 336 977 315 851 356 733 393 613 301 522 292 442 255 370 253 288 217 250 258 189 253 124 285 79 264 -10 340Z';
  const SCARLET='M-5 272C170 107 256 304 436 230S635 337 749 345S921 268 1006 264S1264 175 1445 310';
  const SKY_PALETTE=['#e95e52','#a78256','#346969','#58a397','#a2d2ae','#fec26a','#fff0c3'];

  let matrixPromise=null;
  function loadMatrix(){
    if(window.stationType && window.reliefTone)return Promise.resolve();
    if(!matrixPromise){
      matrixPromise=new Promise((resolve,reject)=>{
        const s=document.createElement('script');
        s.src='site/press/matrix.js';
        s.onload=resolve;
        s.onerror=reject;
        document.head.append(s);
      });
    }
    return matrixPromise;
  }

  let skyMask=null;
  function getSkyMask(){
    if(skyMask)return skyMask;
    // Rasterize the three sky regions once onto a 360x133 mask canvas (O(1) lookup vs 50k path hit-tests).
    const mw=360, mh=133, sx=mw/1440, sy=mh/530;
    const off=document.createElement('canvas');
    off.width=mw;off.height=mh;
    const mctx=off.getContext('2d',{willReadFrequently:true});
    mctx.scale(sx,sy);
    mctx.fillStyle='#0000ff';mctx.fill(new Path2D(DRIFT));
    mctx.fillStyle='#00ff00';mctx.fill(new Path2D(COAST));
    mctx.strokeStyle='#ff0000';mctx.lineWidth=6;mctx.stroke(new Path2D(SCARLET));
    skyMask={w:mw,h:mh,sx,sy,data:mctx.getImageData(0,0,mw,mh).data};
    return skyMask;
  }

  function makeAtlas(palette, chars, font, cellW, cellH){
    const cw=Math.ceil(cellW), ch=Math.ceil(cellH);
    const atlas=document.createElement('canvas');
    atlas.width=cw*chars.length;
    atlas.height=ch*palette.length;
    const actx=atlas.getContext('2d');
    actx.font=font;actx.textAlign='center';actx.textBaseline='middle';
    for(let row=0;row<palette.length;row++){
      if(!palette[row])continue;
      actx.fillStyle=palette[row];
      const cy=row*ch+ch*.5;
      for(let col=0;col<chars.length;col++){
        const chText=chars[col];
        if(chText&&chText!==' ')actx.fillText(chText,col*cw+cw*.5,cy,cw);
      }
    }
    return {atlas,cw,ch};
  }

  // Typeset the full-width sky using the same viewBox and cut line as the printed edition.
  function skyPrint(){
    const dpr=Math.min(2,window.devicePixelRatio||1);
    const scale=dpr>1.25?2:1;
    const targetW=1440*scale, targetH=530*scale;
    if(sky.width!==targetW||sky.height!==targetH){sky.width=targetW;sky.height=targetH}
    const ctx=sky.getContext('2d'),tone=atob(window.reliefTone);
    const mask=getSkyMask();
    const w=compact.matches?8:5, h=w*1.72;
    const cellW=w*scale, cellH=h*scale;
    const skyChars=glyphs+'·';
    const dotCol=glyphs.length, hashCol=glyphs.indexOf('#');
    const {atlas,cw,ch}=makeAtlas(SKY_PALETTE,skyChars,'bold '+cellH+'px Consolas,monospace',cellW,cellH);
    ctx.clearRect(0,0,targetW,targetH);
    const md=mask.data, mw=mask.w, mh=mask.h, msx=mask.sx, msy=mask.sy;
    const halfW=cellW*.5, halfH=cellH*.5;
    for(let y=h/2;y<530;y+=h){
      const my=Math.min(mh-1,Math.floor(y*msy));
      const rowOff=my*mw;
      const vRow=Math.floor(((y+594)*0.25)*196/550)*144;
      const dy=y*scale-halfH;
      for(let x=w/2;x<1440;x+=w){
        const idx=(rowOff+Math.min(mw-1,Math.floor(x*msx)))<<2;
        const dx=x*scale-halfW;
        if(md[idx]>127){
          ctx.drawImage(atlas,hashCol*cw,0,cw,ch,dx,dy,cellW,cellH);
          continue;
        }
        if(md[idx+1]>127){
          const u=(x+23)*0.25;
          const t=tone.charCodeAt(vRow+Math.floor(u*144/404));
          const c=t<48?2:t<104?3:t<155?4:t<190?5:6;
          const g=Math.min(31,Math.round(3+29*t/255));
          ctx.drawImage(atlas,g*cw,c*ch,cw,ch,dx,dy,cellW,cellH);
        }else if(md[idx+2]>127){
          ctx.drawImage(atlas,dotCol*cw,ch,cw,ch,dx,dy,cellW,cellH);
        }
      }
    }
  }

  function print(){
    const small=compact.matches;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    const scale=dpr>1.25?1:0.5;
    const cw=Math.round(2160*scale), ch=Math.round(1800*scale);
    if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
    const cols=small?150:270, rows=small?72:120;
    const data=atob(window.stationType[Number(small)]);
    const ctx=canvas.getContext('2d');
    const width=cw/cols, height=ch/rows;
    skyPrint();
    const {atlas,cw:aw,ch:ah}=makeAtlas(colors,glyphs,'600 '+(height*.98)+'px Consolas, monospace',width,height);
    // Bucket non-empty cells by quantized alpha (8 levels) and stamp pre-rasterized glyphs via drawImage.
    const groups=new Array(8);
    let idx=0;
    for(let r=0;r<rows;r++){
      const dy=r*height;
      for(let c=0;c<cols;c++,idx++){
        const mark=data.charCodeAt(idx);
        if(!mark)continue;
        const density=mark&31;
        if(!density)continue;
        const ab=density>>2;
        let list=groups[ab];
        if(!list)list=groups[ab]=[];
        list.push(density,mark>>5,c*width,dy);
      }
    }
    ctx.clearRect(0,0,cw,ch);
    for(let ab=0;ab<8;ab++){
      const list=groups[ab];
      if(!list)continue;
      ctx.globalAlpha=.5+.5*((ab*4+2)/31);
      for(let i=0;i<list.length;i+=4){
        ctx.drawImage(atlas,list[i]*aw,list[i+1]*ah,aw,ah,list[i+2],list[i+3],width,height);
      }
    }
    ctx.globalAlpha=1;
  }

  if(canvas.getContext('2d')){
    let prepared=false, busy=false;
    toggle.hidden=false;
    const warm=()=>{if(!prepared)loadMatrix().catch(()=>{})};
    toggle.addEventListener('pointerenter',warm,{once:true});
    toggle.addEventListener('focus',warm,{once:true});
    toggle.onclick=async()=>{
      if(busy)return;
      if(!prepared){
        busy=true;
        try{
          await loadMatrix();
          print();
          prepared=true;
          cover.classList.add('console-ready');
          // Flush initial canvas layout before starting the GPU curtain transform.
          void cover.offsetWidth;
        }catch{busy=false;return}
        busy=false;
      }
      const on=cover.classList.toggle('console');
      document.body.classList.toggle('console',on);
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
