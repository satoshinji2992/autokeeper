(() => {
"use strict";
const ns="http://www.w3.org/2000/svg";
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
document.querySelectorAll("[data-switcher]").forEach(figure=>{
    const menu=figure.querySelector(".classic-selector"), img=figure.querySelector("img");
    const caption=figure.querySelector("figcaption"), buttons=[...menu.querySelectorAll("button")];
    let version=0;
    async function select(button, initial=false){
        const n=++version,src=button.dataset.src;
        const probe=new Image();
        probe.src=src;
        try{await probe.decode();}catch{return;}
        if(n!==version)return;
        img.width=Number(button.dataset.w)||probe.naturalWidth;
        img.height=Number(button.dataset.h)||probe.naturalHeight;
        img.alt=button.dataset.caption;
        img.src=src;
        caption.textContent=button.dataset.caption;
        buttons.forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
        if(!initial){
            img.classList.remove("cutting");
            requestAnimationFrame(()=>requestAnimationFrame(()=>img.classList.add("cutting")));
        }
    }
    if(!img.getAttribute("src").endsWith(buttons[0].dataset.src)){
        if("IntersectionObserver" in window){
            const observer=new IntersectionObserver(([e])=>{
                if(e.isIntersecting){observer.disconnect();if(version===0)select(buttons[0],true);}
            },{rootMargin:"240px"});
            observer.observe(figure);
        } else select(buttons[0],true);
    }
    buttons.forEach((button,i)=>{
        button.addEventListener("click",()=>select(button));
        button.addEventListener("keydown",e=>{
            if(e.key!=="ArrowLeft" && e.key!=="ArrowRight")return;
            e.preventDefault();
            const index=(i+buttons.length+(e.key==="ArrowLeft"?-1:1))%buttons.length;
            buttons[index].focus({preventScroll:true});
            select(buttons[index]);
        });
    });
    img.tabIndex=0;
    img.setAttribute("role","button");
    img.addEventListener("keydown",e=>{
        if(e.key===" "||e.key==="Enter"){e.preventDefault();img.click();}
    });
    menu.hidden=false;
});

const board=document.querySelector(".classic-board");
const scene=board.querySelector(".board-scene"), svg=board.querySelector("svg");
const saved=svg.querySelector("g"), preview=svg.querySelector(".thread-preview");
const pins=[...scene.querySelectorAll(".board-pin")], state=board.querySelector("#board-state");
const modes=[...document.querySelectorAll("[data-board-mode]")], baseline=document.querySelector(".board-baseline");
const edges=new Map();
let selected=-1, drag=null, orbit=null, pitch=14, roll=-3, ignoreUntil=0;
function coordinates(pin){
    const origin=svg.getBoundingClientRect(), rect=pin.getBoundingClientRect();
    return [rect.left+rect.width/2-origin.left,rect.top+rect.height/2-origin.top];
}
function wire(a,b){
    return `M${a[0]},${a[1]} Q${(a[0]+b[0])/2},${(a[1]+b[1])/2+Math.min(23,Math.hypot(a[0]-b[0],a[1]-b[1])*.10)} ${b[0]},${b[1]}`;
}
function draw(){
    for(const {a,b,path} of edges.values())path.setAttribute("d",wire(coordinates(pins[a]),coordinates(pins[b])));
}
function pick(i){
    selected=i;
    pins.forEach((pin,index)=>pin.setAttribute("aria-pressed",String(index===i)));
}
function connect(a,b){
    if(a<0||b<0||a===b)return false;
    const key=[a,b].sort().join(":");
    if(!edges.has(key)){
        const path=document.createElementNS(ns,"path");
        edges.set(key,{a,b,path});saved.append(path);
    }
    draw();pick(-1);
    state.textContent="已连线："+pins[a].ariaLabel.replace("图钉","")+"、"+pins[b].ariaLabel.replace("图钉","")+"。";
    return true;
}
pins.forEach((pin,i)=>{
    pin.addEventListener("click",()=>{
        if(performance.now()<ignoreUntil)return;
        if(i===selected){pick(-1);return;}
        if(!connect(selected,i)){pick(i);state.textContent="已选"+pin.ariaLabel+"，请选择另一枚。";}
    });
    pin.addEventListener("pointerdown",e=>{
        if(e.button!==0||drag||orbit)return;
        drag={i,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
        pin.setPointerCapture(e.pointerId);
    });
    pin.addEventListener("pointermove",e=>{
        if(drag?.id!==e.pointerId)return;
        if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
        drag.moved=true;
        const v=svg.getBoundingClientRect();
        preview.setAttribute("d",wire(coordinates(pin),[e.clientX-v.left,e.clientY-v.top]));
    });
    for(const type of ["pointerup","pointercancel","lostpointercapture"])pin.addEventListener(type,e=>{
        if(drag?.id!==e.pointerId)return;
        const moved=drag.moved;drag=null;
        preview.removeAttribute("d");
        if(!moved)return;
        ignoreUntil=performance.now()+250;
        if(type==="pointerup") {
            const target=document.elementFromPoint(e.clientX,e.clientY)?.closest(".board-pin");
            connect(i,pins.indexOf(target));
        }
    });
});
function tilt(x,z){
    pitch=clamp(x,0,36);roll=clamp(z,-21,21);
    scene.style.setProperty("--desk-x",pitch+"deg");
    scene.style.setProperty("--desk-z",roll+"deg");
    draw();
}
scene.addEventListener("pointerdown",e=>{
    if(e.button!==0||e.target.closest("button")||orbit||drag)return;
    orbit={id:e.pointerId,x:e.clientX,y:e.clientY,pitch,roll};
    scene.setPointerCapture(e.pointerId);scene.classList.add("moving");
});
scene.addEventListener("pointermove",e=>{
    if(orbit?.id!==e.pointerId)return;
    tilt(orbit.pitch+(e.clientY-orbit.y)*.17,orbit.roll+(e.clientX-orbit.x)*.17);
});
for(const kind of ["pointerup","pointercancel","lostpointercapture"])scene.addEventListener(kind,e=>{
    if(orbit?.id!==e.pointerId)return;
    orbit=null;scene.classList.remove("moving");
});
scene.addEventListener("keydown",e=>{
    if(e.target!==scene)return;
    const delta={ArrowUp:[-4,0],ArrowDown:[4,0],ArrowLeft:[0,-4],ArrowRight:[0,4]}[e.key];
    if(!delta&&e.key!=="Home")return;
    e.preventDefault();
    if(delta)tilt(pitch+delta[0],roll+delta[1]);
    else tilt(14,-3);
});
board.querySelector(".classic-flat").addEventListener("click",()=>{
    saved.replaceChildren();edges.clear();pick(-1);state.textContent="已清除连线。";
});
modes.forEach(b=>b.addEventListener("click",()=>{
    const demo=b.dataset.boardMode==="demo";
    baseline.hidden=demo;board.hidden=!demo;
    modes.forEach(x=>x.setAttribute("aria-pressed",String(b===x)));
    if(demo)draw();
}));
if("ResizeObserver" in window)new ResizeObserver(()=>{if(!board.hidden)draw();}).observe(scene);
document.querySelector(".board-switch").hidden=false;
})();
