(() => {
  'use strict';
  const root = document.getElementById('thread');
  if (!root || root.querySelector('.th-field')) return;

  // Only the four prints from 追书人 can be linked. The other campaign has its own viewer link.
  const prints = [
    { key:'board', name:'实机线索板', angle:-4, width:33, small:45, wide:[.219,.28], slim:[.258,.207] },
    { key:'game',  name:'图书馆调查', angle:3,  width:29, small:41, wide:[.76,.249], slim:[.746,.243] },
    { key:'plan',  name:'金博尔家平面图', angle:2, width:27, small:43, wide:[.286,.751], slim:[.259,.749] },
    { key:'paper', name:'手稿原文', angle:-3, width:32, small:45, wide:[.767,.723], slim:[.739,.79] }
  ];
  root.innerHTML = [
    '<div class="th-tools">',
    '<span class="th-title">《追书人》<small>四份案卷材料</small></span>',
    '<button type="button" data-act="undo"><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M8 3 3 8l5 5M3 8h9a4.5 4.5 0 0 1 0 9H8"/></svg>撤销</button>',
    '<button type="button" data-act="clear" aria-label="清除连线"><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M2 5h16M7 5V2h6v3M5 5l1 12h8l1-12M10 8v6"/></svg>清线</button>',
    '<button type="button" data-act="reset" aria-label="资料归位"><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M2 8V3h5M13 3h5v5M2 12v5h5M13 17h5v-5M7 7h6v6H7Z"/></svg>归位</button>',
    '</div>',
    '<div class="th-field" role="group" aria-label="整理调查资料" aria-describedby="th-help">',
    '<svg aria-hidden="true" class="th-strings"></svg></div>',
    '<div class="th-foot"><span id="th-help">点选或拖拽图钉拉红线，拖动卡片排布版面，点画面查看原件。<span class="th-key">方向键微调。</span></span>',
    '<button type="button" data-act="map">另阅《冬雪之下》地图 ↗</button></div>',
    '<span class="th-status" role="status" aria-live="polite"></span>'
  ].join('');

  const field = root.querySelector('.th-field');
  const svg = root.querySelector('.th-strings');
  const status = root.querySelector('.th-status');
  const action = key => root.querySelector('[data-act="'+key+'"]');
  const show = (key,caption) => root.dispatchEvent(new CustomEvent('openplate', {
    bubbles:true, detail:{ src:root.dataset[key], caption }
  }));
  action('map').addEventListener('click', () => show('map','《冬雪之下》小镇地图'));

  // normalized centers survive zoom, resize and reopening. Pin coordinates include print rotation.
  let layout, active = null, gesture = null;
  let links = [[0,1],[0,3]];
  const undo = [];
  const clamp = (n,min,max) => Math.min(Math.max(min,n),max);
  function position(p, center) {
    const w = field.clientWidth, h = field.clientHeight;
    if (!w || !h) return;
    const pw = p.sheet.offsetWidth, ph = p.sheet.offsetHeight;
    const a = p.angle * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    const mx = (pw*c + ph*Math.abs(s))/2 + 4, my = (ph*c + pw*Math.abs(s))/2 + 5;
    const x = clamp(center[0]*w,mx,w-mx), y = clamp(center[1]*h,my,h-my);
    p.center = [x/w,y/h];
    const dx = (p.index%2 ? -1 : 1) * (pw/2-21);
    const dy = p.index<2 ? ph/2 - p.sheet.lastElementChild.offsetHeight - 12 : -ph/2 + 17;
    p.tip = [x + c*dx - s*dy, y + s*dx + c*dy];
    p.sheet.style.left = x+'px';
    p.sheet.style.top = y+'px';
    p.pin.style.left = p.tip[0]+'px';
    p.pin.style.top = p.tip[1]+'px';
  }

  function draw(tail) {
    if (!field.clientWidth || prints.some(p=>!p.tip)) return;
    const paths = links.map(([a,b])=>[prints[a].tip,prints[b].tip]);
    if (tail && active!==null) paths.push([prints[active].tip,tail]);
    while (svg.childElementCount > paths.length) svg.lastChild.remove();
    paths.forEach(([[x,y],[u,v]],i) => {
      if (!svg.children[i]) {
        const g = document.createElementNS(svg.namespaceURI,'g');
        for (let k=0;k<3;k++) g.append(document.createElementNS(svg.namespaceURI,'path'));
        svg.append(g);
      }
      const slack = Math.min(52,Math.hypot(u-x,v-y)*.14);
      const d = 'M'+x+' '+y+' Q'+((x+u)/2 - (v-y)*.028)+' '+((y+v)/2 + slack)+' '+u+' '+v;
      for (const path of svg.children[i].children) path.setAttribute('d',d);
    });
  }

  function arrange(reset=false) {
    if (!field.clientWidth) return;
    const next = field.clientWidth<=660 ? 'slim':'wide';
    prints.forEach(p=>position(p,reset || next!==layout ? p[next] : p.center));
    layout=next;
    draw();
  }

  function select(i, message) {
    active=i;
    for (const p of prints) {
      p.pin.setAttribute('aria-pressed',String(p.index===i));
      p.pin.removeAttribute('data-near');
      const connected=links.filter(pair=>pair.includes(p.index)).map(pair=>prints[pair[0]===p.index ? pair[1] : pair[0]].name);
      p.pin.setAttribute('aria-label',p.name+'图钉'+(connected.length?'，已连接'+connected.join('、'):''));
    }
    action('undo').disabled=!undo.length && active===null;
    action('clear').disabled=!links.length && active===null;
    status.textContent = message || (i===null ? '' : '已选'+prints[i].name+'。请点另一个图钉，重复连接可拆线。');
    draw();
  }

  function edit(next,message) {
    undo.push(links);
    links=next;
    select(null,message+'。现有'+links.length+'条线。');
  }
  function toggle(i) {
    if (active===null || active===i) return select(active===i ? null : i);
    const a = Math.min(active,i), b = Math.max(active,i);
    const exists = links.find(pair=>pair[0]===a && pair[1]===b);
    edit(exists ? links.filter(pair=>pair!==exists) : [...links,[a,b]],
         (exists?'已拆开':'已连接')+prints[a].name+'与'+prints[b].name);
  }

  action('undo').addEventListener('click',()=>{
    if (active!==null) select(null,'已取消选择。');
    else if (undo.length) {
      links=undo.pop();
      select(null,'已撤销。现有'+links.length+'条线。');
    }
  });
  action('clear').addEventListener('click',()=>{
    if (links.length) edit([],'已清除连线');
    else select(null,'已取消选择。');
  });
  action('reset').addEventListener('click',()=>{
    arrange(true);
    select(null,'资料已归位。');
  });

  function front(p) {
    for (const item of prints) item.sheet.style.zIndex = item===p ? 2 : 1;
  }
  function nearest(x,y,origin) {
    let best=null, distance=30;
    for (const p of prints) {
      const d=Math.hypot(x-p.tip[0],y-p.tip[1]);
      if (p!==origin && d<distance) { best=p; distance=d; }
    }
    return best;
  }

  function bind(p,isPin) {
    const button=isPin?p.pin:p.sheet;
    let dragged=false;
    button.addEventListener('click',e=>{
      if (e.detail && dragged) return;
      if (isPin) toggle(p.index);
      else show(p.key,'《追书人》'+p.name);
    });
    button.addEventListener('pointerdown',e=>{
      if (!e.isPrimary || e.button!==0 || gesture) return;
      dragged=false;
      front(p);
      button.setPointerCapture(e.pointerId);
      gesture={id:e.pointerId,button,start:[e.clientX,e.clientY],origin:p.center};
    });
    function move(e) {
      if (gesture?.button!==button || gesture.id!==e.pointerId) return;
      const dx=e.clientX-gesture.start[0],dy=e.clientY-gesture.start[1];
      if (!dragged && Math.hypot(dx,dy)<5) return;
      if (!dragged && isPin) select(p.index);
      dragged=true;
      if (!isPin) {
        p.sheet.setAttribute('data-moving','');
        position(p,[gesture.origin[0]+dx/field.clientWidth,gesture.origin[1]+dy/field.clientHeight]);
        draw();
        return;
      }
      const bounds=field.getBoundingClientRect();
      const x=e.clientX-bounds.left-field.clientLeft, y=e.clientY-bounds.top-field.clientTop;
      const near=nearest(x,y,p);
      prints.forEach(item=>item.pin.toggleAttribute('data-near',item===near));
      draw(near?near.tip:[x,y]);
      return near;
    }
    button.addEventListener('pointermove',move);
    function finish(e) {
      if (gesture?.button!==button || gesture.id!==e.pointerId) return;
      const dest=e.type==='pointerup' ? move(e) : null;
      gesture=null;
      p.sheet.removeAttribute('data-moving');
      if (dragged && isPin) {
        if (dest) toggle(dest.index);
        else select(null,'已取消连线。');
      }
    }
    for (const type of ['pointerup','pointercancel','lostpointercapture']) button.addEventListener(type,finish);
  }

  prints.forEach((p,i)=>{
    p.index=i;
    const sheet=p.sheet=document.createElement('button');
    sheet.type='button';
    sheet.className='th-sheet';
    sheet.style.setProperty('--size',p.width+'%');
    sheet.style.setProperty('--small',p.small+'%');
    sheet.style.setProperty('--turn',p.angle+'deg');
    sheet.setAttribute('aria-label','查看'+p.name+'，方向键移动资料');
    const img=new Image();
    img.draggable=false;
    img.decoding='async';
    img.alt='';
    img.dataset.src=root.dataset[p.key];
    const legend=document.createElement('span');
    legend.className='th-caption';
    legend.innerHTML='<b>0'+(i+1)+'</b>'+p.name;
    sheet.append(img,legend);
    const pin=p.pin=document.createElement('button');
    pin.type='button';
    pin.className='th-pin';
    pin.title=p.name+' · 点击或拖动连线';
    field.append(sheet,pin);
    bind(p,false);
    bind(p,true);
    sheet.addEventListener('focus',()=>front(p));
    sheet.addEventListener('keydown',e=>{
      const offsets={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
      const d=offsets[e.key];
      if (!d || e.altKey || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      e.stopPropagation();
      const step=e.shiftKey?25:6;
      position(p,[p.center[0]+d[0]*step/field.clientWidth,p.center[1]+d[1]*step/field.clientHeight]);
      draw();
    });
  });
  root.addEventListener('keydown',e=>{
    if (e.key==='Escape' && active!==null) {
      e.preventDefault();
      e.stopPropagation();
      select(null,'已取消选择。');
    } else if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase()==='z') {
      e.preventDefault();
      action('undo').click();
    }
  });
  let hydrated=false;
  root.addEventListener('opened',()=>{
    if (!hydrated) {
      hydrated=true;
      for (const p of prints) {
        const img=p.sheet.querySelector('img');
        if (img && img.dataset.src) { img.src=img.dataset.src; delete img.dataset.src; }
      }
    }
    select(null);
    arrange();
  });
  new ResizeObserver(()=>{ if (field.clientWidth) arrange(); }).observe(field);
  select(null);
})();
