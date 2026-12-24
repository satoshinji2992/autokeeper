(() => {
    "use strict";
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const compact = matchMedia("(max-width: 760px)");
    const scrollArea = document.querySelector(".opening");
    const stage = scrollArea.querySelector(".opening-stage");
    const projector = document.querySelector("#projector");
    const reelWindow = projector.querySelector(".reel-window");
    const replayReel = projector.querySelector(".replay-reel");
    if ("IntersectionObserver" in window) {
        new IntersectionObserver(([entry])=>reelWindow.classList.toggle("in-view",entry.isIntersecting)).observe(reelWindow);
    }
    const folio = scrollArea.querySelector(".folio-plate");
    const heritage = stage.querySelector(".heritage-inner");
    const flight = document.querySelector(".folio-flight");
    const print = document.querySelector(".case-print");
    const canvas = document.querySelector("#glyph-scene");
    const fault = document.querySelector("#glyph-fault");
    const faultContext=fault.getContext("2d",{alpha:true});
    let faultStep=-1;
    const symbols=`#%&@/\\|:<>{}+?~=[].`;
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
    const between = (x, a, b) => clamp((x - a) / (b - a));
    const ease = t => t * t * (3 - 2 * t);
    let frame = 0, tx = 0, ty = 0;
    const attrs = (node, obj) => Object.entries(obj).forEach(([key, value]) => node.style.setProperty("--" + key, value));
    function draw() {
        const glyphs = window.AK_COVER?.[compact.matches ? "tall" : "wide"];
        if (!glyphs || !canvas) return;
        const w = 9, h = 15;
        canvas.width = glyphs[0].length * w;
        canvas.height = glyphs.length * h;
        const ctx = canvas.getContext("2d", {alpha:true});
        fault.width=canvas.width;
        fault.height=canvas.height;
        faultStep=-1;
        if (!ctx) return;
        ctx.font = "14px monospace";
        ctx.textBaseline = "top";
        const ink = ["#363326","#625337","#877047","#aa8b53","#c0a364","#dfbe7d"];
        glyphs.forEach((line, row) => {
            [...line].forEach((char, col) => {
                if (char === " ") return;
                const strength = " .,:;irsX253hMHGS#9B&@".indexOf(char) / 22;
                ctx.globalAlpha = .34 + .57 * strength;
                ctx.fillStyle = ink[Math.min(5, Math.floor(strength * 7))];
                ctx.fillText(char, col * w, row * h);
            });
        });
    }
    function renderFault(p) {
        if(!faultContext) return;
        const blocks=[[.29,.42],[.55,.655]];
        const region=blocks.findIndex(([start,end])=>p>=start && p<=end);
        const step=region<0 ? -1 : (region*100+Math.round(p*180));
        if(step===faultStep) return;
        faultStep=step;
        const width=fault.width,height=fault.height;
        faultContext.clearRect(0,0,width,height);
        if(region<0) return;
        const [from,to]=blocks[region];
        let seed=(step+1)*1723;
        const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
        const q=between(p,from,to);
        const strength=Math.sin(Math.PI*q);
        for(let i=0;i<5;i++){
            const y=Math.floor(height*(.12+rand()*.69));
            const h=Math.round(2 + rand()*22);
            const shift=Math.round((rand()-.5)*104*strength);
            faultContext.globalAlpha=.21+strength*.35;
            faultContext.fillStyle=i%2 ? "#160c11" : "#111a1b";
            faultContext.fillRect(0,y,width,h);
            faultContext.globalAlpha=.57*strength;
            faultContext.drawImage(canvas,0,y,width,h,shift,y,width,h);
            faultContext.globalAlpha=.42*strength;
            faultContext.fillStyle=i%2 ? "#c8402a" : "#e5a53c";
            faultContext.fillRect(Math.max(0,shift),y+h-1,width*.63,1);
        }
        faultContext.font="12px monospace";
        faultContext.textBaseline="top";
        for(let i=0;i<4;i++){
            const x=Math.round(width*(.12+rand()*.70));
            const y=Math.round(height*(.15+rand()*.58));
            let row="";
            for(let n=0;n<6+Math.floor(rand()*9);n++) row+=symbols[Math.floor(rand()*symbols.length)];
            faultContext.globalAlpha=(.42+rand()*.30)*strength;
            faultContext.fillStyle=i%2 ? "#e5a53c" : "#efe1c2";
            faultContext.fillText(row,x,y);
        }
        faultContext.globalAlpha=1;
    }
    function landPrint(bounds, stageHeight, distance, progress) {
        const nav = parseFloat(getComputedStyle(stage).top) || 0;
        const release = Math.min(0, bounds.bottom - nav - stageHeight);
        // The print and its destination share the original raster, aspect and mat.
        // Keep one object onscreen while the sticky header gives way to the chapter.
        if (progress < .95 || distance > innerHeight*1.22) {
            flight.hidden = true;
            stage.classList.remove("folio-carried");
            print.classList.remove("print-in-flight");
            return;
        }
        const source = folio.getBoundingClientRect();
        const target = print.getBoundingClientRect();
        const touchdown = Math.max(nav + 130, innerHeight * (compact.matches ? .68 : .59));
        const transfer = clamp(1 - (target.top - touchdown) /
            Math.max(165, distance + target.top - touchdown));
        if (release >= 0 || transfer >= .997 || target.bottom < nav) {
            flight.hidden = true;
            stage.classList.toggle("folio-carried", release < 0);
            print.classList.remove("print-in-flight");
            return;
        }
        const t = ease(transfer);
        const x = (source.left + source.width/2) * (1-t) + (target.left + target.width/2) * t;
        const originY = source.top + source.height/2 - release;
        const landingY = touchdown + target.height/2;
        const y = originY*(1-t) + landingY*t - Math.sin(t * Math.PI) * (compact.matches ? 35 : 60);
        const w = (folio.offsetWidth * .89) * (1-t) + print.offsetWidth*t;
        Object.assign(flight.style,{
            left:x+"px", top:y+"px", width:w+"px"
        });
        attrs(flight,{"flight-angle":(-2-3.3*Math.sin(t*Math.PI))+"deg"});
        flight.hidden = false;
        stage.classList.add("folio-carried");
        print.classList.add("print-in-flight");
    }
    let replayStart=0, replayFrame=0;
    function reelCamera(p) {
        const slide=ease(between(p,0,.40));
        const retreat=ease(between(p,.32,.88));
        const handoff=ease(between(p,.45,1));
        attrs(reelWindow,{
            "reel-pan":((1-slide)*(compact.matches ? 9 : 14) - Math.sin(handOffArc(p)*Math.PI)*(compact.matches?0:5)).toFixed(2)+"%",
            "reel-depth":(1.34-retreat*.34).toFixed(3),
            "reel-pitch":(11*(1-retreat)).toFixed(2)+"deg",
            "reel-yaw":(-9*(1-slide)).toFixed(2)+"deg",
            "reel-frame":handoff.toFixed(3),
            "reel-shadow":(1-handoff).toFixed(3),
            "projection-glow":(0.24+0.72*Math.sin(Math.PI*between(p,.14,.9))).toFixed(3)
        });
        function handOffArc(x) {return between(x,.18,.78);}
    }
    function alignReel() {
        const r=reelWindow.getBoundingClientRect();
        const trigger=(innerHeight-r.top)/Math.max(240,innerHeight*.62);
        reelCamera(clamp(trigger));
    }
    replayReel.addEventListener("click", () => {
        if (reduce.matches) return;
        replayReel.setAttribute("aria-disabled","true");
        cancelAnimationFrame(replayFrame);
        replayStart=performance.now();
        reelCamera(0);
        function advance(now) {
            if (reduce.matches || !replayStart) {
                replayReel.removeAttribute("aria-disabled");
                return;
            }
            const elapsed=clamp((now-replayStart)/1600);
            reelCamera(elapsed);
            if(elapsed<1) replayFrame=requestAnimationFrame(advance);
            else {
                replayStart=0;
                replayReel.removeAttribute("aria-disabled");
            }
        }
        replayFrame=requestAnimationFrame(advance);
    });
    function stopReel() {
        if (!replayStart) return;
        replayStart=0;
        cancelAnimationFrame(replayFrame);
        replayReel.removeAttribute("aria-disabled");
        refresh();
    }
    addEventListener("wheel",stopReel,{passive:true});
    addEventListener("touchmove",stopReel,{passive:true});
    function paint() {
        frame = 0;
        if (reduce.matches) {
            flight.hidden = true;
            stage.classList.remove("folio-carried","past-copy");
            heritage.inert=false;
            renderFault(0);
            print.classList.remove("print-in-flight");
            stage.removeAttribute("style");
            reelWindow.removeAttribute("style");
            return;
        }
        const bounds = scrollArea.getBoundingClientRect();
        const p = clamp(-bounds.top / Math.max(1, bounds.height - stage.offsetHeight));
        renderFault(p);
        const move = ease(between(p, .04, .85));
        const fade = ease(between(p, .43, .86));
        const arrival = ease(between(p, .55, .99));
        const folioShow = ease(between(p, .46, .73));
        const paper = ease(between(p,.62,.99));
        const ink = ease(between(p, .11, .52));
        attrs(stage, {
            "slit-y":(14+61*between(p,.19,.66)).toFixed(1)+"%",
            "slit-alpha":(.64*Math.sin(Math.PI*between(p,.19,.66))).toFixed(3),
            "heritage-alpha":(1-.84*ease(between(p,.02,.47))).toFixed(3),
            "heritage-scale":(1+move*.42).toFixed(3),
            "ascii-opacity":(ease(between(p,.035,.36))*(1-fade)).toFixed(3),
            zoom:(1 + move * (compact.matches ? .76 : 1.52)).toFixed(3),
            "portal-alpha":(1 - fade).toFixed(3), "frame-alpha":(1 - ink * .88).toFixed(3),
            veil:(1 - fade * .65).toFixed(3), "copy-alpha":(1 - ink).toFixed(3),
            "copy-x":(-ink * (compact.matches ? 45 : 185)).toFixed(2) + "px",
            px:(move * -96).toFixed(1) + "px", py:(move * 20).toFixed(1) + "px",
            "art-x":(tx * -10).toFixed(1) + "px", "art-y":(ty * -8).toFixed(1) + "px",
            "frame-x":(tx * -23).toFixed(1) + "px", "frame-y":(ty * -16).toFixed(1) + "px",
            "near-x":(tx * -39).toFixed(1) + "px", "near-y":(ty * -29).toFixed(1) + "px",
            "folio-alpha":folioShow.toFixed(3), "folio-x":(compact.matches ? 5 - arrival * 5 : 8 + arrival * 9).toFixed(1) + "vw",
            "folio-y":(-4 + arrival * 17).toFixed(1) + "vh", "folio-rot":(-2 * arrival).toFixed(1) + "deg",
            "folio-scale":(1.65 - .76 * arrival).toFixed(3), "folio-paper":paper.toFixed(3),
        });
        stage.classList.toggle("past-copy", p > .52);
        heritage.inert=p>.52;
        landPrint(bounds, stage.offsetHeight,
            Math.max(0, stage.offsetHeight + (parseFloat(getComputedStyle(stage).top) || 0) - bounds.bottom), p);
        if (!replayStart) alignReel();
    }
    const refresh = () => { if (!frame) frame = requestAnimationFrame(paint); };
    function configure() {
        document.body.classList.toggle("motion", !reduce.matches);
        replayReel.hidden=reduce.matches;
        draw();
        refresh();
    }
    stage.addEventListener("pointermove", e => {
        if (e.pointerType !== "mouse" || compact.matches) return;
        tx = e.clientX / innerWidth * 2 - 1;
        ty = e.clientY / innerHeight * 2 - 1;
        refresh();
    }, {passive:true});
    stage.addEventListener("pointerleave", () => {tx = ty = 0; refresh();});
    addEventListener("scroll",refresh,{passive:true});
    addEventListener("resize",refresh,{passive:true});
    reduce.addEventListener("change",configure);
    compact.addEventListener("change",configure);
    configure();
    document.body.classList.add("enhanced");

    const litArchive=document.querySelector(".lit-archive");
    const readRooms=[...litArchive.querySelectorAll(":scope > section")];
    let recheckLight=0,activeRoom=null;
    function lightView() {
        recheckLight=0;
        const room=readRooms.find(el=>{
            const box=el.getBoundingClientRect();
            return box.top<=innerHeight*.48 && box.bottom>innerHeight*.48;
        });
        if(room && room!==activeRoom){
            activeRoom?.removeAttribute("data-illuminated");
            activeRoom=room;
            activeRoom.setAttribute("data-illuminated","");
        }
    }
    function queueLightView() {
        if(!recheckLight) recheckLight=requestAnimationFrame(lightView);
    }
    addEventListener("scroll",queueLightView,{passive:true});
    addEventListener("resize",queueLightView,{passive:true});
    lightView();

    const prologue=document.querySelector("#prologue"), prologueStage=prologue.querySelector(".prologue-stage");
    const prologueCanvas=prologue.querySelector("canvas"), prologueContext=prologueCanvas.getContext("2d",{alpha:true});
    const statusSignal=prologue.querySelector(".prologue-signal");
    let prologueFrame=0, sceneStart=0, sample=-1, signalLast="";
    function prologueFrameAt(t) {
        const breakdown=ease(between(t,.20,.83));
        const stabilize=ease(between(t,1.77,2.62));
        const settle=ease(between(t,2.35,3.22));
        const caption = t<.45 ? "SIGNAL LOCKED" : t<1.77 ? "SYNC LOST   /   ▓▒░▓" : t<2.58 ? "RECOVERING   /   01" : "ARCHIVE   /   01";
        if(caption!==signalLast) {statusSignal.textContent=caption;signalLast=caption;}
        attrs(prologueStage,{
            "cover-opacity":(1-breakdown).toFixed(3),
            "cover-push":(1+breakdown*.12).toFixed(3),
            "fault-level":(breakdown*(1-stabilize)).toFixed(3),
            "fault-scan":(11+72*between(t,.45,2.57)).toFixed(1)+"%",
            "print-opacity":ease(between(t,1.94,2.62)).toFixed(3),
            "print-scale":(1.44-.44*settle).toFixed(3),
            "print-angle":(-5.3*(1-settle)-1.5).toFixed(2)+"deg",
            "print-offset":(-12+12*settle).toFixed(2)+"%",
            "stage-warm":(.40*settle).toFixed(3)
        });
        if(!prologueContext) return;
        const step=Math.floor(t*9);
        if(sample===step) return;
        sample=step;
        const w=prologueCanvas.width,h=prologueCanvas.height,g=breakdown*(1-stabilize);
        prologueContext.clearRect(0,0,w,h);
        if(g<.035)return;
        prologueContext.globalAlpha=.86;
        prologueContext.drawImage(canvas,0,0,w,h);
        const cycle=step%8;
        for(let i=0;i<8;i++) {
            const y=Math.floor(h*(.12+(i*.119+cycle*.049)% .76));
            const n=Math.floor(h*(.017+(i%3)*.012));
            const k=(i+cycle)%3===0?1:-1;
            const x=Math.floor((.025+i*.004)*w*g*k);
            prologueContext.globalAlpha=.75*g;
            prologueContext.fillStyle=i%2?"#3a120c":"#2a1d0c";
            prologueContext.fillRect(0,y,w,n);
            prologueContext.drawImage(canvas,0,y,w,n,x,y,w,n);
            prologueContext.globalAlpha=.72*g;
            prologueContext.fillStyle=i%2?"#c8402a":"#e5a53c";
            prologueContext.fillRect(Math.max(0,x),y+n-1,w*(.60+i*.043),1);
        }
        prologueContext.font="bold 14px monospace";
        prologueContext.globalAlpha=.87*g;
        for(let line=0;line<12;line++) {
            const idx=(line*7+cycle*2)%17;
            const x=w*(.10+(line%4)*.20);
            const y=h*(.08+idx*.044);
            let text="";
            for(let k=0;k<11+(line%9);k++)text+=symbols[(k*11+line*7+cycle)%symbols.length];
            prologueContext.fillStyle=line%3===0?"#e5a53c":"#d9c9a6";
            prologueContext.fillText(text,x,y);
        }
        prologueContext.globalAlpha=1;
    }
    function startPrologue() {
        cancelAnimationFrame(prologueFrame);
        prologueCanvas.width=canvas.width;
        prologueCanvas.height=canvas.height;
        sample=-1;
        if (reduce.matches) {prologueFrameAt(3.4);return;}
        sceneStart=performance.now();
        prologueFrameAt(0);
        function advance(now){
            if (!prologue.open) return;
            const t=reduce.matches?3.4:Math.max(0,(now-sceneStart)/1000);
            prologueFrameAt(Math.min(3.4,t));
            if(t<3.4)prologueFrame=requestAnimationFrame(advance);
        }
        prologueFrame=requestAnimationFrame(advance);
    }
    document.querySelectorAll("[data-prologue]").forEach(b=>{
        b.hidden=false;
        b.addEventListener("click",()=>{
            if(!prologue.open)prologue.showModal();
            startPrologue();
        });
    });
    prologue.querySelector("[data-prologue-close]").addEventListener("click",()=>prologue.close());
    prologue.querySelector("[data-prologue-replay]").addEventListener("click",startPrologue);
    prologue.querySelector("[data-prologue-file]").addEventListener("click",()=>{
        prologue.close();
        document.querySelector("#play").scrollIntoView({behavior:reduce.matches?"instant":"smooth"});
    });
    prologue.addEventListener("close",()=>cancelAnimationFrame(prologueFrame));

    const reading = document.querySelector("#viewer");
    function showImage(src, title, alt = title) {
        const pic = reading.querySelector("img");
        pic.src = src;
        pic.alt = alt;
        reading.querySelector("[data-caption]").textContent = title;
        reading.querySelector("a").href = src;
        reading.showModal();
    }
    document.querySelectorAll("main figure img").forEach(img => {
        img.tabIndex = 0;
        img.setAttribute("role","button");
        img.setAttribute("aria-label","放大：" + img.alt);
        img.addEventListener("keydown", e => {
            if (e.key === "Enter" || e.key === " ") {e.preventDefault();img.click();}
        });
    });
    const desk = document.querySelector(".desk-ui"), shell = desk.querySelector(".desk-shell");
    const pins = [...desk.querySelectorAll(".pin")];
    const svg = desk.querySelector("svg"), fixed = svg.querySelector("g"), loose = svg.querySelector(".loose-thread");
    const deskStatus = document.querySelector("#desk-status");
    const labels = ["图书馆调查","调查笔记","楼内平面图"];
    const urls = {game:["img/game.png","图书馆调查"],paper:["img/paper.png","调查笔记"],plan:["img/plan.png","楼内平面图"]};
    const get = i => {
        const r = pins[i].getBoundingClientRect(), a = svg.getBoundingClientRect();
        return [r.left + r.width / 2 - a.left, r.top + r.height / 2 - a.top];
    };
    const route = (a,b,bend = 0.16) => "M"+a[0]+","+a[1]+" Q"+(a[0]+b[0])/2+","+
        ((a[1]+b[1])/2 + Math.min(42,Math.hypot(a[0]-b[0],a[1]-b[1])*bend))+" "+b[0]+","+b[1];
    const threads = new Map();
    let selected = -1, capture = null, suppressClick = 0;
    function lines() {
        threads.forEach(({from,to,path}) => path.setAttribute("d",route(get(from),get(to))));
    }
    function choose(index) {
        selected = index;
        pins.forEach((pin,i) => pin.setAttribute("aria-pressed",String(i===index)));
    }
    function connect(a,b) {
        if (a === b || a < 0 || b < 0) return false;
        const id = [a,b].sort().join(":");
        if (!threads.has(id)) {
            const path = document.createElementNS("http://www.w3.org/2000/svg","path");
            path.setAttribute("pathLength","1");
            path.classList.add("new-line");
            fixed.append(path);
            threads.set(id,{from:a,to:b,path});
        }
        choose(-1);
        lines();
        deskStatus.textContent = "已连线：" + labels[a] + "、" + labels[b] + "。";
        return true;
    }
    pins.forEach((pin,i) => {
        pin.addEventListener("click", () => {
            if (performance.now() < suppressClick) return;
            if (selected === i) {
                choose(-1);
                deskStatus.textContent = "已取消选择。";
            } else if (!connect(selected,i)) {
                choose(i);
                deskStatus.textContent = "已选「" + labels[i] + "」。选择另一枚图钉。";
            }
        });
        pin.addEventListener("pointerdown",e => {
            if (e.button !== 0 || capture) return;
            capture = {i,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
            pin.setPointerCapture(e.pointerId);
        });
        pin.addEventListener("pointermove",e => {
            if (!capture || capture.id !== e.pointerId) return;
            if (!capture.moved && Math.hypot(e.clientX-capture.x,e.clientY-capture.y) < 6) return;
            capture.moved = true;
            desk.classList.add("dragging");
            const rect = svg.getBoundingClientRect();
            loose.setAttribute("d",route(get(i),[e.clientX-rect.left,e.clientY-rect.top],.09));
        });
        for (const event of ["pointerup","pointercancel","lostpointercapture"]) {
            pin.addEventListener(event,e => {
                if (!capture || capture.id !== e.pointerId) return;
                const c = capture;
                capture = null;
                loose.removeAttribute("d");
                desk.classList.remove("dragging");
                if (!c.moved) return;
                suppressClick = performance.now() + 300;
                const b = event === "pointerup" ? pins.indexOf(document.elementFromPoint(e.clientX,e.clientY)?.closest(".pin")) : -1;
                if (!connect(i,b)) deskStatus.textContent = "未连线。把红线拉到另一枚图钉上。";
            });
        }
    });
    document.querySelector("#clear-thread").addEventListener("click",() => {
        fixed.replaceChildren();
        threads.clear();
        choose(-1);
        deskStatus.textContent="连线已清除。";
    });
    let openingOriginal = false, readingSource = null, returningOriginal = false;
    reading.addEventListener("close", () => {
        const button = readingSource;
        readingSource = null;
        if (!button) return;
        button.focus({preventScroll:true});
        if (reduce.matches || !button.animate || reading.open) return;
        const end = button.querySelector("span").getBoundingClientRect();
        if (end.top<0 || end.bottom>innerHeight) return;
        const img = reading.querySelector("img");
        const naturalRatio = (img.naturalWidth || 1830)/(img.naturalHeight || 1074);
        const width = Math.min(innerWidth*.96, 1900, (innerHeight*.94-52)*naturalRatio);
        const height = width/naturalRatio;
        const fx = (innerWidth-width)/2, fy = (innerHeight-height)/2 + 20;
        const duplicate = document.createElement("img");
        duplicate.className = "flying-original";
        duplicate.src=img.currentSrc || img.src;
        duplicate.alt="";
        duplicate.setAttribute("aria-hidden","true");
        Object.assign(duplicate.style,{left:fx+"px",top:fy+"px",width:width+"px",height:height+"px"});
        document.body.append(duplicate);
        returningOriginal = true;
        const dx=end.left+end.width/2-(fx+width/2), dy=end.top+end.height/2-(fy+height/2);
        const z=end.width/width;
        duplicate.animate([
            {transform:"none",opacity:.76},
            {transform:`translate(${dx*.86}px,${dy*.83}px) rotate(-8deg) scale(${Math.max(z,.25)})`,opacity:.84,offset:.71},
            {transform:`translate(${dx}px,${dy}px) rotate(-5deg) scale(${z})`,opacity:0}
        ],{duration:260,easing:"cubic-bezier(.22,.61,.36,1)"}).finished.finally(() => {
            duplicate.remove();
            returningOriginal=false;
        });
    });
    async function liftOriginal(button) {
        if (openingOriginal || returningOriginal || reading.open) return;
        const [url,title] = urls[button.dataset.original];
        if (reduce.matches || !button.animate) { readingSource=button; showImage(url,title); return; }
        openingOriginal = true;
        const r = button.querySelector("span").getBoundingClientRect();
        const art = document.createElement("img");
        art.className = "flying-original";
        art.alt = "";
        art.src = url;
        art.setAttribute("aria-hidden","true");
        const large = Math.min(innerWidth*.88, innerHeight*1.19, 1100);
        const z = large / Math.max(1,r.width);
        const dx = innerWidth/2-r.left-r.width/2;
        const dy = innerHeight/2-r.top-r.height/2;
        Object.assign(art.style,{left:r.left+"px",top:r.top+"px",width:r.width+"px",height:r.height+"px"});
        document.body.append(art);
        const travel = art.animate([
            {transform:"translate3d(0,0,0) perspective(960px) rotateX(19deg) rotateZ(-5deg) scale(1)",opacity:.84},
            {transform:"translate3d("+dx*.63+"px,"+dy*.62+"px,0) perspective(960px) rotateX(-13deg) rotateZ(4deg) scale("+Math.max(1.15,z*.67)+")",opacity:1,offset:.53},
            {transform:"translate3d("+dx+"px,"+dy+"px,0) rotate(0) scale("+z+")",opacity:1}
        ],{duration:450,easing:"cubic-bezier(.2,.74,.28,1)",fill:"forwards"});
        try { await travel.finished; } catch {}
        art.remove();
        openingOriginal = false;
        if (document.visibilityState === "visible" && !reading.open) {
            readingSource=button;
            showImage(url,title);
        }
    }
    desk.querySelectorAll("[data-original]").forEach(b => b.addEventListener("click",() => liftOriginal(b)));
    let deskPitch=compact.matches ? 16 : 25, deskRoll=compact.matches ? -3 : -5, orbitDrag=null;
    function orientDesk(pitch,roll) {
        deskPitch=clamp(pitch,0,46);
        deskRoll=clamp(roll,-28,28);
        attrs(shell,{"desk-pitch":deskPitch+"deg","desk-roll":deskRoll+"deg","desk-scale":(1-deskPitch*.00175).toFixed(3)});
        lines();
    }
    shell.addEventListener("pointerdown",e=>{
        if (e.button!==0 || orbitDrag || e.target.closest("button,a,input,select,textarea")) return;
        orbitDrag={id:e.pointerId,x:e.clientX,y:e.clientY,pitch:deskPitch,roll:deskRoll};
        shell.setPointerCapture(e.pointerId);
        shell.classList.add("orbiting");
    });
    let lightFrame=0, lightX=51, lightY=31;
    function deskLight(x,y){
        lightX=x; lightY=y;
        if(!lightFrame) lightFrame=requestAnimationFrame(()=>{
            lightFrame=0;
            attrs(shell,{"lamp-x":lightX.toFixed(1)+"%","lamp-y":lightY.toFixed(1)+"%",
                "shadow-x":((50-lightX)*.19).toFixed(2)+"px","shadow-y":(8+(50-lightY)*.15).toFixed(2)+"px"});
        });
    }
    shell.addEventListener("pointerleave",()=>deskLight(51,31));
    shell.addEventListener("pointermove",e=>{
        if (e.pointerType==="mouse" && !reduce.matches) {
            const r=shell.getBoundingClientRect();
            deskLight(clamp((e.clientX-r.left)/r.width*100,8,92),clamp((e.clientY-r.top)/r.height*100,8,88));
        }
        if (orbitDrag?.id!==e.pointerId) return;
        orientDesk(orbitDrag.pitch+(e.clientY-orbitDrag.y)*.20,orbitDrag.roll+(e.clientX-orbitDrag.x)*.20);
    });
    for(const event of ["pointerup","pointercancel","lostpointercapture"])
        shell.addEventListener(event,e=>{
            if(orbitDrag?.id!==e.pointerId)return;
            orbitDrag=null;
            shell.classList.remove("orbiting");
        });
    shell.addEventListener("keydown",e=>{
        if(e.target!==shell) return;
        const offsets={ArrowUp:[-4,0],ArrowDown:[4,0],ArrowLeft:[0,-4],ArrowRight:[0,4]};
        if(e.key==="Home") {
            e.preventDefault();
            orientDesk(compact.matches ? 16 : 25,compact.matches ? -3 : -5);
        } else if(offsets[e.key]) {
            e.preventDefault();
            orientDesk(deskPitch+offsets[e.key][0],deskRoll+offsets[e.key][1]);
        }
    });
    orientDesk(deskPitch,deskRoll);
    const drawingTransitions = new Set();
    let tracing = 0;
    function trace() {
        tracing = 0;
        lines();
        if (drawingTransitions.size) tracing=requestAnimationFrame(trace);
    }
    desk.querySelectorAll(".desk-item").forEach(item => {
        item.addEventListener("transitionrun", e => {
            if (e.target!==item || e.propertyName!=="transform") return;
            drawingTransitions.add(item);
            if (!tracing) tracing=requestAnimationFrame(trace);
        });
        for (const type of ["transitionend","transitioncancel"]) item.addEventListener(type,e=>{
            if(e.target!==item || e.propertyName!=="transform") return;
            drawingTransitions.delete(item);
            lines();
        });
    });
    new ResizeObserver(lines).observe(shell);
    desk.hidden=false;
    document.querySelector(".actual-evidence").open=false;
    const party = document.querySelector(".party-console");
    const duplex = party.querySelector(".duplex");
    const range = duplex.querySelector("input");
    const setSplit = () => {
        duplex.style.setProperty("--split",range.value+"%");
        range.setAttribute("aria-valuetext",`主街 ${range.value}%，农场 ${100-Number(range.value)}%`);
    };
    range.addEventListener("input",setSplit);
    setSplit();
    party.querySelectorAll("[data-party]").forEach(b => b.addEventListener("click",() => {
        const joined = b.dataset.party === "join";
        party.dataset.party=b.dataset.party;
        party.querySelector(".dispatch-report").hidden=!joined;
        party.querySelector(".dispatch-actions").hidden=joined;
        range.disabled=joined;
        party.querySelectorAll("[data-party]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
    }));
    party.querySelectorAll("[data-viewpoint]").forEach(b=>b.addEventListener("click", () => {
        const item=b.dataset.viewpoint;
        if(item==="reset") {
            range.value="50";
            setSplit();
        } else {
            showImage("site/dossier-"+item+".webp",item==="street"?"《冬雪之下》· 主街":"《冬雪之下》· 农场");
        }
    }));
    party.hidden=false;

    const renderTable=document.querySelector(".render-table");
    const sampleArt=renderTable.querySelector("img");
    const renderButtons=[...renderTable.querySelectorAll("button")];
    const renderGate=renderTable.querySelector(".render-gate");
    let artVersion=0, sweep=null;
    function selectArt(button) {
        const version=++artVersion;
        const title=button.textContent+" · 雪中房屋";
        const src=button.dataset.render;
        renderButtons.forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
        const replace=()=>{
            if(version!==artVersion)return;
            sampleArt.src=src;
            sampleArt.alt=title;
            renderTable.querySelector(".render-label").textContent=title;
        };
        sweep?.cancel();
        if(reduce.matches||!renderGate.animate){replace();return;}
        const preload=new Image();
        preload.src=src;
        const close=renderGate.animate([{transform:"scaleX(0)"},{transform:"scaleX(1)"}],{duration:170,fill:"forwards",easing:"ease-in"});
        sweep=close;
        Promise.all([close.finished.catch(()=>{}),preload.decode().catch(()=>{})]).then(()=>{
            if(version!==artVersion)return;
            replace();
            close.cancel();
            sweep=renderGate.animate([{transform:"scaleX(1)",transformOrigin:"right"},{transform:"scaleX(0)",transformOrigin:"right"}],
                {duration:260,easing:"cubic-bezier(.22,.7,.3,1)"});
        });
    }
    renderButtons.forEach((b,i)=>{
        b.addEventListener("click",()=>selectArt(b));
        b.addEventListener("keydown",e=>{
            if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;
            e.preventDefault();
            const n=renderButtons[(i+renderButtons.length+(e.key==="ArrowLeft"?-1:1))%renderButtons.length];
            n.focus({preventScroll:true});selectArt(n);
        });
    });
    renderTable.hidden=false;
    document.querySelector(".render-baseline").hidden=true;

    const cases=[...document.querySelectorAll("#module-list .module-card")];
    const front=document.querySelector(".module-display");
    if(cases.length) {
        const rack=document.createElement("div"), book=document.createElement("div");
        const frame=document.createElement("div"), cover=document.createElement("img"), copy=document.createElement("div");
        rack.className="module-spines";
        rack.setAttribute("role","group");
        rack.setAttribute("aria-label","浏览模组封面");
        book.className="module-book";
        frame.className="module-cover-frame";
        copy.className="module-annotation";
        const num=document.createElement("p"), name=document.createElement("h3"), era=document.createElement("p");
        const note=document.createElement("p"), link=document.createElement("a");
        num.className="module-index";
        era.className="module-era";
        link.textContent="查看模组 ↗";
        frame.append(cover);
        copy.append(num,era,name,note,link);
        book.append(frame,copy);
        let current=-1, change=0, pageTurn;
        function fill(i,card,source) {
            cover.src=source;
            cover.alt=card.querySelector("h3").textContent+"封面";
            name.textContent=card.querySelector("h3").textContent;
            era.textContent=card.querySelector(".module-card-era")?.textContent || "";
            note.textContent=card.querySelector(".module-card-intro").textContent;
            num.textContent=String(i+1).padStart(2,"0")+" / "+String(cases.length).padStart(2,"0");
            link.href=card.querySelector(".module-card-link").href;
        }
        async function pick(i, first=false) {
            if(i===current) return;
            current=i;
            const generation=++change, card=cases[i];
            const source=card.querySelector("img").getAttribute("src");
            [...rack.children].forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)));
            pageTurn?.cancel();
            if(first || reduce.matches || !book.animate) {fill(i,card,source);return;}
            const preload=new Image();
            preload.src=source;
            const rise=book.animate([{transform:"perspective(1200px) rotateY(0) translateX(0)",opacity:1},
                {transform:"perspective(1200px) rotateY(-13deg) translateX(-24px)",opacity:.44}],
                {duration:160,fill:"forwards",easing:"ease-in"});
            pageTurn=rise;
            await Promise.all([rise.finished.catch(()=>{}),preload.decode().catch(()=>{})]);
            if(generation!==change) return;
            fill(i,card,source);
            rise.cancel();
            pageTurn=book.animate([{transform:"perspective(1200px) rotateY(15deg) translateX(25px)",opacity:.38},
                {transform:"perspective(1200px) rotateY(0) translateX(0)",opacity:1}],
                {duration:375,easing:"cubic-bezier(.16,.77,.18,1)"});
        }
        cases.forEach((card,i)=>{
            const button=document.createElement("button"), index=document.createElement("span"), title=document.createElement("strong");
            button.type="button";
            index.textContent=String(i+1).padStart(2,"0");
            index.setAttribute("aria-hidden","true");
            title.textContent=card.querySelector("h3").textContent;
            button.append(index,title);
            button.addEventListener("click",()=>pick(i));
            button.addEventListener("keydown",e=>{
                const delta=e.key==="ArrowRight" || e.key==="ArrowDown" ? 1 : e.key==="ArrowLeft" || e.key==="ArrowUp" ? -1 : 0;
                if(!delta && !["Home","End"].includes(e.key))return;
                e.preventDefault();
                const next=e.key==="Home"?0:e.key==="End"?cases.length-1:(i+delta+cases.length)%cases.length;
                rack.children[next].focus({preventScroll:true});
                pick(next);
            });
            rack.append(button);
        });
        front.append(rack,book);
        pick(0,true);
        front.hidden=false;
    }

    document.querySelector(".module-clips").hidden=false;
    const movies={menu:"主菜单",import:"导入模组",taffy:"塔菲 · 车卡三问",points:"塔菲 · 分配技能点",fight:"战斗",coop:"协作",result:"结团案卷"};
    const modal=document.querySelector("#reel-viewer"), film=modal.querySelector("video"), fallback=modal.querySelector("img");
    document.querySelectorAll("[data-exhibit]").forEach(b=>b.addEventListener("click",()=>{
        const key=b.dataset.exhibit;
        const still=b.querySelector("img")?.src || b.dataset.poster;
        modal.querySelector("strong").textContent=movies[key];
        fallback.src=still;fallback.alt=movies[key]+"实机画面";
        fallback.hidden=key!=="result";
        film.hidden=key==="result";
        if(!film.hidden) {
            film.poster=still;
            film.src="media/dossier/"+key+".mp4";
        }
        modal.showModal();
        if(!film.hidden) film.play().catch(()=>{});
    }));
    film.addEventListener("error",()=>{film.hidden=true;fallback.hidden=false;});
    modal.querySelector("button").addEventListener("click",()=>modal.close());
    modal.addEventListener("click",e=>{if(e.target===modal)modal.close();});
    modal.addEventListener("close",()=>{film.pause();film.removeAttribute("src");});
    document.querySelectorAll("details").forEach(d=>d.addEventListener("toggle",()=>{
        if(!d.open) d.querySelectorAll("audio,video").forEach(m=>m.pause());
    }));
    const tracks=[...document.querySelectorAll("#music audio")];
    const scoreTable=document.querySelector(".score-table");
    function markScore(){
        const active=tracks.findIndex(x=>!x.paused&&!x.ended);
        scoreTable.dataset.record=String(active);
        tracks.forEach((x,i)=>x.closest(".track").classList.toggle("playing",i===active));
    }
    tracks.forEach(track=>track.addEventListener("play",()=>{
        tracks.filter(other=>other!==track).forEach(other=>other.pause());
        markScore();
    }));
    tracks.forEach(t=>{t.addEventListener("pause",markScore);t.addEventListener("ended",markScore);});
    markScore();
})();
