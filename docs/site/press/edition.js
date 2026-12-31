/* Three plates, a reading room and a signed, pre-rendered catalog. Works over file://. */
(() => {
'use strict';
const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
const icon=name=>'<svg class="ico" aria-hidden="true"><use href="#'+name+'"/></svg>';
const two=n=>String(n).padStart(2,'0');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(max-width:760px)');
const cap=(number,max=1)=>Math.max(0,Math.min(number,max));
const active=(list,at)=>list.forEach((item,i)=>item.setAttribute('aria-pressed',String(at===i)));
const change=(list,callback)=>{
 list.forEach((item,i)=>{
  item.addEventListener('click',()=>callback(i));
  item.addEventListener('keydown',event=>{
   if(event.altKey||event.ctrlKey||event.metaKey)return;
   const items=list.filter(node=>!node.hidden);
   const k=items.indexOf(item);
   const dest={ArrowRight:k+1,ArrowLeft:k-1,Home:0,End:items.length-1}[event.key];
   if(dest===undefined)return;
   event.preventDefault();
   const next=items[(dest+items.length)%items.length];
   next.focus();next.click();
  });
 });
};
const appear=el=>{
 if(!motion.matches)el.animate([{opacity:.68},{opacity:1}],{duration:240,easing:'ease-out'});
};
const $nav=$('#contents'),hamburger=$('#menu');
function menu(v) {
 hamburger.setAttribute('aria-expanded',String(v));
 hamburger.setAttribute('aria-label',v?'收起导航':'展开导航');
 $nav.classList.toggle('active',v);
}
hamburger.onclick=e=>{
 const opening=!$nav.classList.contains('active');
 menu(opening);
 if(opening&&e.detail===0)$('a',$nav).focus({preventScroll:true});
};
document.addEventListener('click',e=>{if(!hamburger.contains(e.target))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$nav.classList.contains('active')){menu(false);hamburger.focus()}});
mobile.addEventListener('change',()=>menu(false));
$('#top').addEventListener('focusout',e=>{if(!$('#top').contains(e.relatedTarget))menu(false)});

// Every layer comes from its own camera exposure. Keep the soles and the track registered.
const scene=$('.cover'),hills=$('.hills'),train=$('.train'),traveler=$('.traveler'),flight=$('.flight');
let aimX=0,aimY=0,x=0,y=0,h=0,target=0,raf=0,heroInView=true,sceneW=1440,sceneH=800,sceneTop=0;
function measureScene(){
 const r=scene.getBoundingClientRect();
 sceneW=r.width||1;sceneH=r.height||1;sceneTop=r.top+scrollY;
}
function paint(){
 raf=0;
 const n=motion.matches?1:.096;
 x+=(aimX-x)*n;y+=(aimY-y)*n;h+=(target-h)*n;
 hills.style.transform=`translate3d(${(x*.23).toFixed(2)}px,${(y*.28-h*12).toFixed(2)}px,0)`;
 train.style.transform=`translate3d(${(x*.68).toFixed(2)}px,0,0)`;
 traveler.style.transform=`translate3d(${(x*1.18).toFixed(2)}px,0,0)`;
 flight.style.transform=`translate3d(${(x*1.55).toFixed(2)}px,${(y-h*48).toFixed(2)}px,0)`;
 if(heroInView&&Math.abs(x-aimX)+Math.abs(y-aimY)+Math.abs(h-target)>.016)raf=requestAnimationFrame(paint);
}
function draw(){if(!raf&&heroInView)raf=requestAnimationFrame(paint)}
function tilt(){
 if(!heroInView&&target===1&&h===1)return;
 target=motion.matches?0:cap((scrollY-sceneTop)/sceneH);
 if(target!==h)draw();
}
new IntersectionObserver(([entry])=>{
 heroInView=entry.isIntersecting;
 scene.classList.toggle('offscreen',!heroInView);
 if(heroInView){measureScene();tilt();draw()}
 else if(raf){cancelAnimationFrame(raf);raf=0}
},{rootMargin:'120px 0px'}).observe(scene);
new ResizeObserver(()=>{measureScene();tilt()}).observe(scene);
measureScene();
scene.addEventListener('pointermove',e=>{
 if(motion.matches||!heroInView||e.pointerType!=='mouse')return;
 aimX=(e.clientX/sceneW-.5)*12;
 aimY=((e.clientY+scrollY-sceneTop)/sceneH-.5)*14;draw();
},{passive:true});
scene.addEventListener('pointerleave',()=>{aimX=0;aimY=0;draw()});
motion.addEventListener('change',()=>{aimX=0;aimY=0;tilt();draw();stopInserts();if(motion.matches)moon.remove()});
addEventListener('scroll',tilt,{passive:true});tilt();

// Only one silent scene can be on the press. No repeat and no automatic audio.
let insert=null;
function stopInserts(){
 if(!insert)return;
 const clip=insert;insert=null;
 clearTimeout(clip.timer);
 clip.video.onended=clip.video.onerror=clip.video.onplaying=clip.video.onloadeddata=clip.video.oncanplaythrough=null;
 clip.video.pause();clip.video.remove();clip.video.removeAttribute('src');clip.video.load();
 clip.restore?.();
 if(!skySeen)requestAnimationFrame(checkSky);
}
function spin(container,src,complete,restore){
 stopInserts();
 if(motion.matches){complete?.();return}
 const video=document.createElement('video');
 video.playsInline=true;video.muted=true;video.preload='auto';video.disablePictureInPicture=true;
 video.setAttribute('aria-hidden','true');video.className='insert';
 const done=()=>{
  if(insert?.video!==video)return;
  stopInserts();complete?.();
 };
 const clip=insert={video,restore};
 video.onended=video.onerror=done;
 const reveal=()=>{
  if(insert!==clip)return;
  video.classList.add('ready');
  if(container===sky)moon.remove();
 };
 if(container===sky)video.onloadeddata=reveal;
 video.onplaying=reveal;
 // Give the decoder a small lead on a cold, silent start. Also support
 // mobile browsers that withhold canplaythrough until play() is requested.
 const begin=()=>{
  if(insert!==clip)return;
  clearTimeout(clip.timer);
  video.oncanplaythrough=null;
  video.play().catch(done);
 };
 clip.timer=setTimeout(begin,500);
 video.oncanplaythrough=()=>{
  video.oncanplaythrough=null;
  clearTimeout(clip.timer);
  clip.timer=setTimeout(begin,container===sky?135:36);
 };
 video.src=src;container.append(video);
}
const inlineWatch=new IntersectionObserver(entries=>{
 for(const entry of entries)if(!entry.isIntersecting&&insert&&entry.target.contains(insert.video))stopInserts();
});
['#station','#split','.stations','#oculus'].forEach(s=>inlineWatch.observe($(s)));

const sky=$('#oculus'),moon=new Image();
let moonAdded=false;
function prepareMoon(){
 if(moonAdded||skySeen||motion.matches)return;
 moonAdded=true;
 moon.alt='';moon.width=1920;moon.height=1080;moon.decoding='async';
 moon.src='site/press/before-sky.webp';
 sky.append(moon);
}
new IntersectionObserver(([entry],obs)=>{
 if(entry.isIntersecting){prepareMoon();obs.disconnect()}
},{rootMargin:'400px 0px'}).observe(sky);
// Recheck after the current intersection batch. Leaving another scene may
// release its silent video later in the same batch, especially on anchor jumps.
let skySeen=false;
function checkSky(){
 if(skySeen||motion.matches||document.hidden||document.querySelector('dialog[open]'))return;
 const r=sky.getBoundingClientRect();
 if(Math.min(innerHeight,r.bottom)-Math.max(0,r.top)<Math.min(innerHeight,r.height)*.42)return;
 if(insert){
  const other=insert.video.getBoundingClientRect();
  if(other.bottom>0 && other.top<innerHeight)return;
  stopInserts();
 }
 skySeen=true;
 firstSight.disconnect();
 spin(sky,'site/press/oculus.mp4',null,()=>moon.remove());
}
const firstSight=new IntersectionObserver(()=>requestAnimationFrame(checkSky),{threshold:[0,.2,.42,.8]});
firstSight.observe(sky);
document.addEventListener('visibilitychange',checkSky);
document.addEventListener('close',()=>requestAnimationFrame(checkSky),true);

const table=$('#thread-reader'),viewer=$('#viewer'),full=$('#full'),cinema=$('#cinema');
const bar=$('.projection'),px=$('#pixels'),back=$('#back'),forward=$('#forward');
const sound=$('.takes audio'),marks=new WeakMap();
let strip=[],page=0,wide=false;
const still=(src,caption,extra={})=>({src,caption,...extra});
function hold(el,records,index,init=false){
 const shot=records[index];
 el.href=shot.src;el.dataset.plate=shot.caption;
 const img=$('img',el);
 if(img){
  img.alt=shot.caption;
  if(!init){img.src=shot.src;appear(img)}
 }
 marks.set(el,{records,index});
}
function actual(value){
 wide=value;bar.classList.toggle('actual',wide);px.textContent=wide?'适应屏幕':'原始尺寸';
 full.setAttribute('aria-label',wide?'缩小':'查看原始尺寸');
 if(!wide){bar.scrollLeft=0;bar.scrollTop=0}
}
function stopFilm(){
 cinema.pause();
 if(cinema.hasAttribute('src')){cinema.removeAttribute('src');cinema.removeAttribute('poster');cinema.load()}
}
function show(i){
 page=(i+strip.length)%strip.length;
 const shot=strip[page];
 actual(false);
 stopFilm();
 $('#media-message').hidden=true;
 $('#plate-name').textContent=shot.caption;
 $('#external').href=shot.src;
 const film=Boolean(shot.film);
 back.hidden=forward.hidden=strip.length===1;
 full.hidden=px.hidden=film;cinema.hidden=!film;
 if(film){
  full.removeAttribute('src');
  if(shot.poster)cinema.poster=shot.poster;
  cinema.src=shot.src;
  cinema.play().catch(e=>{if(e.name!=='AbortError'&&e.name!=='NotAllowedError')$('#media-message').hidden=false});
 }else{
  full.src=shot.src;full.alt=shot.caption;
 }
}
function project(records,index=0){
 stopInserts();sound.pause();
 strip=records;
 if(!viewer.open)viewer.showModal();
 show(index);
 $('[data-dismiss]',viewer).focus({preventScroll:true});
}
full.addEventListener('error',()=>{if(viewer.open&&!full.hidden&&full.getAttribute('src'))$('#media-message').hidden=false});
cinema.addEventListener('error',()=>{if(viewer.open&&!cinema.hidden&&cinema.getAttribute('src'))$('#media-message').hidden=false});
back.onclick=()=>show(page-1);forward.onclick=()=>show(page+1);
px.onclick=()=>actual(!wide);
full.onclick=e=>{
 const r=full.getBoundingClientRect(),s=Math.min(r.width/full.naturalWidth,r.height/full.naturalHeight);
 const dx=(e.clientX-r.x-r.width/2)/s,dy=(e.clientY-r.y-r.height/2)/s;
 actual(!wide);
 if(wide){
  bar.scrollLeft=Math.round((full.naturalWidth-bar.clientWidth)/2+dx);
  bar.scrollTop=Math.round((full.naturalHeight-bar.clientHeight)/2+dy);
 }
};
viewer.addEventListener('close',()=>{stopFilm();full.removeAttribute('src');strip=[]});
viewer.addEventListener('keydown',e=>{
 if(wide||strip.length<2||!cinema.hidden)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();show(page+(e.key==='ArrowRight'?1:-1));
 }
});
$$('dialog [data-dismiss]').forEach(btn=>btn.onclick=()=>btn.closest('dialog').close());
document.addEventListener('click',e=>{
 const a=e.target.closest('a[data-plate],a[data-film]');
 if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 if(marks.has(a)){const q=marks.get(a);project(q.records,q.index);return}
 project([still(a.getAttribute('href'),a.dataset.plate||a.dataset.film,{film:!!a.dataset.film,poster:a.dataset.poster})]);
});
$('#desk-opener').onclick=()=>{
 stopInserts();table.showModal();$('#thread').dispatchEvent(new Event('opened'));
};
table.addEventListener('openplate',e=>project([still(e.detail.src,e.detail.caption)]));
table.addEventListener('click',e=>{
 if(e.target!==table)return;
 const b=table.getBoundingClientRect();
 if(e.clientX<b.x||e.clientX>b.right||e.clientY<b.y||e.clientY>b.bottom)table.close();
});
const album=$$('#album a');
const photos=album.map(a=>still(a.getAttribute('href'),a.dataset.plate));
album.forEach((a,i)=>marks.set(a,{records:photos,index:i}));
$('#album').addEventListener('toggle',function(){
 if(!this.open||$('img',this))return;
 album.forEach((a,i)=>{
  const img=new Image();img.loading='lazy';img.alt='';img.src=photos[i].src;a.prepend(img);
 });
});

// Frame choices are exposures of the original player terminals. Notes sit beneath the image.
const chapter=(id,steps)=>{
 const host=$(id),buttons=$$('.tabs button',host),frame=$('.negative',host);
 const records=steps.map(([src,caption])=>still(src,caption));
 function choose(i,quiet=false){
  stopInserts();
  const [src,caption,note]=steps[i];
  active(buttons,i);
  hold(frame,records,i,quiet);
  $('.seat',host).textContent=caption;
  $('.frame-caption span+span',host).textContent=two(i+1)+'　/　'+two(steps.length);
  $('.note',host).textContent=note||'';
  if(!quiet&&id==='#split'&&i===0)spin(frame,'site/press/slices.mp4');
 }
 change(buttons,choose);choose(0,true);
 return choose;
};
const station=chapter('#station',[
 ['site/press/kettle.webp','街口小食铺　/　影片演绎','《追书人》开场时，AI KP 提到街口有家刚开门的小食铺。扮演哈罗德的玩家决定去吃顿早饭。'],
 ['site/press/before.webp','第 0 轮　/　行动前的地图','行动前，小镇地图上从车站出发的路线只通往镇中心。'],
 ['site/press/order.webp','第 0 轮　/　哈罗德的行动','哈罗德打算先去车站对街吃早饭，顺便和掌柜聊聊。'],
 ['site/press/counter.webp','第 1 轮　/　AI KP 的回应','铁板上的黄油滋啦作响。掌柜把咖啡壶往台上一放，顺势搭话：“镇上安静得很，一早也来不了几个客人。您是路过，还是来找人的？”'],
 ['site/press/route.webp','第 1 轮　/　更新后的地图','小食铺出现在镇上的地图中。离开车站后，哈罗德还可以沿着这条路回来。'],
 ['site/press/kova.webp','第 9 轮　/　线索板档案','到第 9 轮，打开线索板仍能查到掌柜科瓦的档案和街口的小食铺。']
]);
document.querySelectorAll('[data-station]').forEach(btn=>btn.onclick=()=>{
 station(Number(btn.dataset.station));
 $('#station').scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'});
 $('#station .tabs button[aria-pressed=true]').focus({preventScroll:true});
});
const order=$('#order'),oldOrder=order.innerHTML;
order.onclick=()=>{
 if(insert&&$('#station').contains(insert.video)){station(3);return}
 if(mobile.matches)$('#station').scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'});
 station(2);
 if(motion.matches){station(3);return}
 order.innerHTML='直接看回应 '+icon('go');
 spin($('#station .negative'),'site/press/breakfast.mp4',()=>station(3),()=>{order.innerHTML=oldOrder});
};
chapter('#split',[
 ['site/press/floor.webp','二楼剖面　/　影片演绎','Yau 走进詹姆斯家的卧室，Sykes 留在楼梯口警戒。切换两位 PL 的视角，查看他们各自获得的情报。'],
 ['site/press/sent.webp','Romano　/　分发手稿','Romano 找到一张画有几何图形的手稿。在线索板上，他选中了三位队友，向他们分享了这张手稿。'],
 ['site/press/received.webp','Yau　/　收到手稿','Yau 的线索板收到了 Romano 发来的手稿，可以随时打开查看。'],
 ['site/press/yau.webp','Yau　/　二楼卧室','在二楼卧室里，Yau 掀开毯子的一角，检查床上的尸体。'],
 ['site/press/sykes.webp','Sykes　/　二楼楼梯口','Sykes 在楼梯口听见一阵低鸣。声音从地板下传来，和卧室里的苍蝇声截然不同。'],
 ['site/press/luck.webp','Sykes　/　科学（数学）','Sykes 决定用数学直觉对比低鸣与手稿。科学（数学）技能值 65，掷出 68，检定失败。'],
 ['site/press/spend.webp','Sykes　/　花费幸运','Sykes 花费 3 点幸运，检定成功。他发现低鸣间隔不断缩短，与手稿中层层嵌套的图形遵循相似的规律。']
]);
chapter('#rift',[
 ['img/perception-affected.png','艾格尼丝　/　实机','艾格尼丝听见柜门后传来的低语，还看见了一个湿漉漉的人影。'],
 ['img/perception-witness.png','托马斯　/　实机','同一时刻，托马斯只看到多琳在招待客人。'],
 ['img/madness.png','记忆断层与执念　/　另一桌实机','调查员忘记了在公墓里的一段经历，却很想回头看看是谁在叫自己。面对执念，你可以接受、修改或拒绝它提出的行动。'],
 ['img/fracture.png','心态裂痕　/　另一桌实机','这次经历给调查员留下了怎样的影响？你可以修改人物卡上记录的心态裂痕。']
]);


const deckCopy=[
 [
  "成为你想成为的人",
  "从经验丰富的私家侦探到初出茅庐的大学生，自由选择调查员的职业、能力、外貌与人生经历。",
  "Investigator"
 ],
 [
  "将你的剧本带进游戏",
  "导入喜爱的模组，交给 AI 编译。剧本中的人物、地点和线索将组成可供调查员自由探索的世界。",
  "Scenarios"
 ],
 [
  "与队友分享发现",
  "把手稿、剪报和现场照片发给队友，借助线索板梳理人物关系，拼出事件的全貌。",
  "Cooperation"
 ],
 [
  "把握第二次机会",
  "部分检定失败后，你可以花费幸运扭转结果，也可以冒险孤注一掷。再次失败将付出更大的代价。",
  "Fortune"
 ],
 [
  "在危机中做出选择",
  "迎战、闪避，还是转身逃跑？选择武器，利用地形，在每一轮交锋与追逐中为自己争取生机。",
  "Conflict"
 ],
 [
  "重温你的冒险",
  "结团后翻开案卷，阅读根据你和同伴的行动写成的后日谈，了解调查员和故事中其他人物的命运。",
  "Epilogue"
 ]
];
const decks=[
 ['《追书人》自由车卡','site/press/create.webp','通过互动式背景问答塑造独一无二的角色，或亲手分配属性与技能。你的专业知识、社会关系和过往经历，都可能成为解开谜团的关键。',
  [['车卡三问','site/press/create.mp4','site/press/first-create.webp'],['人物经历','site/press/story.webp'],['技能分配','site/press/skill.webp']]],
 ['《冬雪之下》模组编译','site/press/compile.webp','导入个人模组需要在本机配置 Codex 或 Claude Code。支持 PDF、Word（.docx）、Markdown、纯文本与 ZIP 文件。',
  [['导入模组','site/press/winter.mp4','site/press/first-winter.webp'],['选择模组','img/module.png']]],
 ['Romano 分发手稿','site/press/sent.webp','Romano 将书桌上发现的几何手稿分享给了三位队友。',
  [['收到的手稿','site/press/drawing.webp'],['协作演示','site/press/handout.mp4','site/press/first-handout.webp'],['线索板','media/field-red-thread.mp4','site/press/first-field-red-thread.webp']]],
 ['只差 3 点的检定','site/press/luck.webp','Sykes 的科学（数学）技能值为 65，掷出 68。花费 3 点幸运后，检定由失败变为成功，剩余幸运值为 25。',
  [['花费幸运后','site/press/spend.webp'],['骰塔 · 影片演绎','site/press/glass.webp']]],
 ['《失落的对称》图书馆追逐','site/press/run.webp','《失落的对称》中，沃尔特带着借阅登记簿奔向图书馆出口，管理员紧追不舍。战斗片段来自另一场调查。',
  [['图书馆追逐','site/press/pursuit.mp4','site/press/first-pursuit.webp'],['另一桌的战斗','site/press/shot.mp4','site/press/first-shot.webp'],['伤害结算','site/press/brawl.webp']]],
 ['结团案卷与后日谈','img/debrief.png','游戏自动保存调查进度。联机时，房主还可以在本机回放中切换不同 PL 的视角，重温当时错过的细节。',
  [['继续调查','img/saves.png'],['主菜单','img/title.png']]]
];
const pad=$('.catalog-stage'),deckKeys=$$('.reels button');
const gallery=decks.map(row=>still(row[1],row[0]+' · 实机'));
function setDeck(i,init=false){
 const [title,,note,extras]=decks[i];
 active(deckKeys,i);
 const [heading,description,display]=deckCopy[i];
 $('#deck-title').textContent=heading;
 $('#deck-lead').textContent=description;
 $('#gallery .display-type').textContent=display;
 hold($('.negative',pad),gallery,i,init);
 $('.seat',pad).textContent=title+'　/　实机';
 $('.frame-caption span+span',pad).textContent=two(i+1)+'　/　'+two(decks.length);
 $('.note',pad).textContent=note;
 const nav=$('#play-cuts');
 nav.replaceChildren();
 for(const [label,url,poster] of extras){
  const a=document.createElement('a'),v=url.endsWith('.mp4');
  a.href=url;a.dataset[v?'film':'plate']=label;
  if(v)a.dataset.poster=poster;
  a.textContent=label;
  a.insertAdjacentHTML('beforeend',icon(v?'playicon':'out'));
  nav.append(a);
 }
}
change(deckKeys,setDeck);
setDeck(0,true);
const artKeys=$$('[data-print]');
const styles=artKeys.map(a=>still(a.dataset.print,a.textContent+' · 雪中房屋'));
function paintHouse(i,init=false){active(artKeys,i);hold($('#art .negative'),styles,i,init)}
change(artKeys,paintHouse);
paintHouse(0,true);
const songKeys=$$('[data-song]'),slider=$('.scrub input'),meter=$('.scrub time');
let song=-1;
function cueSong(){
 const running=!sound.paused&&!sound.ended;
 active(songKeys,running?song:-1);
 songKeys.forEach((btn,i)=>$('use',btn).setAttribute('href',running&&i===song?'#pauseicon':'#playicon'));
}
function clock(){
 const f=Number.isFinite(sound.duration)?sound.currentTime/sound.duration:0;
 slider.value=String(Math.round(f*1000));
 slider.disabled=!(sound.duration>0);
 const t=Math.floor(sound.currentTime||0);
 meter.textContent=two(Math.floor(t/60))+':'+two(t%60);
 slider.setAttribute('aria-valuetext',meter.textContent);
 slider.style.setProperty('--value',(f*100).toFixed(2)+'%');
}
slider.oninput=()=>{if(sound.duration>0)sound.currentTime=sound.duration*(+slider.value)/1000;clock()};
sound.addEventListener('timeupdate',clock);
sound.addEventListener('loadedmetadata',clock);
for(const k of ['play','pause','ended'])sound.addEventListener(k,cueSong);
sound.addEventListener('ended',()=>{sound.currentTime=0;clock()});
change(songKeys,i=>{
 if(i===song&&!sound.paused){sound.pause();return}
 if(song!==i){sound.src=songKeys[i].dataset.song;song=i;clock()}
 sound.play().then(()=>{$('#song-info').textContent='正在试听'+songKeys[i].textContent}).catch(e=>{
  if(e.name!=='AbortError')$('#song-info').textContent='播放失败，可稍后重试。';
 });
});

const worlds=[
 ['直到我们灰飞烟灭','1939 年冬雨中的埃森墓园，黑伞低垂。洛特夫人俯身告别时，棺木缝里忽然渗出一缕青烟。','site/press/ashfall.webp','site/press/ashfall.mp4','site/press/ember.webp','检查余烬','site/press/ash.webp'],
 ['鱼！鱼！鱼！','盛夏午后的蝉鸣里，锈蚀的摩天轮一动不动。十岁的孩子躲进树荫仰头望去，腥咸的液滴正顺着轮轴坠在滚烫的铁皮上。','site/press/pool.webp','site/press/pool.mp4','site/press/park.webp','伸出树叶去接','site/press/leaf.webp'],
 ['鲅鱼？鲅鱼！','破晓前的黄海薄雾弥漫，远方海平线上浮起一团异样的暗影。摄影师在摇晃的船尾架稳三脚架，将长焦镜头推到了尽头。','site/press/daybreak.webp','site/press/daybreak.mp4','site/press/dawn.webp']
];
const worldButtons=$$('.places button'),windowArt=$('.atlas a'),space=$('.world-text');
const places=worlds.map((w,i)=>still(w[2],$('small',worldButtons[i]).textContent+' · 《'+w[0]+'》影片演绎'));
const papers=$('.atlas .pages'),booklet=$('#open-leaves');
function layOut(i){
 const leaves=globalThis.paperLeaves?.[i]||[],records=leaves.map((a,n)=>still(a.src,a.label+'　'+(n+1)+' / '+leaves.length));
 papers.replaceChildren();
 booklet.hidden=!records.length;
 if(!records.length)return;
 $('span',booklet).textContent=two(records.length);
 booklet.onclick=()=>project(records);
 leaves.forEach(({label,p},index)=>{
  // The projection is taken from the rendered mesh, including the bent edges of the sheet.
  const x=p.map(q=>q[0]),y=p.map(q=>q[1]),l=Math.min(...x),t=Math.min(...y);
  const w=Math.max(...x)-l,h=Math.max(...y)-t;
  const btn=document.createElement('button');
  btn.type='button';btn.setAttribute('aria-label',label+'，第 '+(index+1)+' 张');
  btn.setAttribute('aria-haspopup','dialog');
  const pct=n=>(100*n).toFixed(4)+'%';
  Object.assign(btn.style,{left:pct(l),top:pct(t),width:pct(w),height:pct(h),
   clipPath:'polygon('+p.map(([a,b])=>pct((a-l)/w)+' '+pct((b-t)/h)).join(',')+')'});
  btn.addEventListener('click',()=>project(records,index));
  papers.append(btn);
 });
}
function visit(i,quiet=false){
 stopInserts();
 const [name,description,stillURL,film,neg,extra,second]=worlds[i];
 active(worldButtons,i);
 $('h3',space).textContent=name;
 $('p',space).textContent=description;
 const anchors=$$('a',space);
 const action=['棺中冒烟','望向轮轴','拍下黑影'][i];
 anchors[0].firstChild.nodeValue=action+' ';
 const records=[still(neg,'《'+name+'》'+action+' · 实机')];
 if(second)records.push(still(second,extra+' · 实机'));
 hold(anchors[0],records,0);
 anchors[1].hidden=!second;
 if(second){anchors[1].textContent=extra;hold(anchors[1],records,1)}
 hold(windowArt,places,i,quiet);
 layOut(i);
 papers.hidden=!quiet&&!motion.matches;
 const restore=()=>{papers.hidden=false};
 if(!quiet)spin(windowArt,film,restore,restore);
}
change(worldButtons,visit);visit(0,true);

// The release index is produced from the local public library. Never fetch module content here.
const shelf=$('.spines'),search=$('#module-search'),empty=$('#empty'),modules=$$('#module-list li.module-card');
const volumes=modules.map((li,i)=>{
 const btn=document.createElement('button');btn.type='button';
 const title=$('h3',li).textContent;const caption=document.createElement('span');
 caption.textContent=title;btn.append(caption);
 li.id='volume-'+i;btn.setAttribute('aria-controls',li.id);
 const pic=$('img',li);pic.alt='《'+title+'》封面';
 shelf.append(btn);
 return btn;
});
let book=0;
function chooseBook(i){
 book=i;active(volumes,i);
 modules.forEach((li,k)=>li.hidden=i!==k);
 if(book>=0)appear(modules[i]);
}
change(volumes,chooseBook);
const plain=text=>text.normalize('NFKC').toLowerCase().replace(/[，。！？“ ”·.!?《》\s]/gu,'');
function filter(){
 const queries=search.value.trim().split(/\s+/u).map(plain);
 const flags=modules.map(li=>queries.every(q=>plain(li.dataset.search).includes(q)));
 volumes.forEach((btn,i)=>btn.hidden=!flags[i]);
 const total=flags.filter(Boolean).length;
 empty.hidden=total>0;
 $('#module-count').textContent=total+' / '+modules.length;
 $('#module-count').setAttribute('aria-label','找到 '+total+' 个模组，共 '+modules.length+' 个');
 if(!flags[book])chooseBook(flags.indexOf(true));
}
if(volumes.length){
 shelf.hidden=false;chooseBook(0);filter();
 $$('[data-online-id]').forEach(link=>link.addEventListener('click',()=>{
   const index=modules.findIndex(m=>m.dataset.module===link.dataset.onlineId);
   if(index<0)return;
   $('#online').open=true;
   search.value='';
   filter();
   chooseBook(index);
   volumes[index].focus({preventScroll:true});
   $('.shelves').scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'});
 }));
 search.addEventListener('input',filter);
 search.addEventListener('search',filter);
 search.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&book>=0)volumes[book].focus();
 });
 $('button',empty).onclick=()=>{search.value='';filter();search.focus()};
}

const platforms=$$('.kit .tabs button');
function kit(i){
 active(platforms,i);$$('.platform').forEach((el,j)=>el.hidden=j!==i);
}
change(platforms,kit);kit(/linux/i.test(navigator.platform)&&!/android/i.test(navigator.userAgent)?1:0);
for(const btn of $$('[data-copy]')){
 const initial=btn.innerHTML;
 let timer=null;
 btn.addEventListener('click',async()=>{
  const code=$('code',btn.closest('.command')),value=code.textContent;
  let copied=false;
  try{await navigator.clipboard.writeText(value);copied=true}catch{
   const selection=getSelection(),r=document.createRange();
   r.selectNodeContents(code);selection.removeAllRanges();selection.addRange(r);
   try{copied=document.execCommand('copy')}catch{}
   if(copied)selection.removeAllRanges();
  }
  btn.textContent=copied?'已复制':'请手动复制';
  $('#copy-live').textContent=copied?'命令已复制':'已选中命令，请手动复制。';
  btn.classList.toggle('copied',copied);
  clearTimeout(timer);
  timer=setTimeout(()=>{btn.innerHTML=initial;btn.classList.remove('copied');$('#copy-live').textContent=''},2300);
 });
}
function anchors(){
 const hash=location.hash;
 if(hash==='#evidence')setDeck(2);
 if(hash==='#replay')setDeck(5);
 if(hash==='#prologue')$('.watch').focus();
}
window.addEventListener('hashchange',anchors);anchors();
})();
