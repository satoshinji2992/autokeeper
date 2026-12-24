"use strict";

const picker = document.querySelector(".exhibit-picker");
const exhibits = document.querySelector(".exhibits");
if (picker && exhibits) {
    const tabs = picker.querySelector('[role="tablist"]');
    const figures = [...exhibits.querySelectorAll("figure")];
    const names = ["线索板", "小镇地图", "楼内平面图"];
    const buttons = figures.map((panel, i) => {
        panel.id = 'evidence-panel-' + i;
        const button = document.createElement("button");
        button.type = "button";
        button.id = 'evidence-tab-' + i;
        button.setAttribute("role", "tab");
        button.setAttribute("aria-controls", panel.id);
        button.textContent = names[i];
        panel.setAttribute("role", "tabpanel");
        panel.setAttribute("aria-labelledby", button.id);
        tabs.append(button);
        return button;
    });
    function select(index, focus = false) {
        buttons.forEach((button, i) => {
            const selected = i === index;
            button.setAttribute("aria-selected", String(selected));
            button.tabIndex = selected ? 0 : -1;
            figures[i].hidden = !selected;
        });
        if (focus) buttons[index].focus();
    }
    buttons.forEach((button, i) => button.addEventListener("click", () => select(i)));
    tabs.addEventListener("keydown", event => {
        const current = buttons.indexOf(event.target);
        if (current < 0) return;
        const last = buttons.length - 1;
        const next = {
            ArrowRight: (current + 1) % buttons.length,
            ArrowLeft: (current + last) % buttons.length,
            Home: 0,
            End: last,
        }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        select(next, true);
    });
    exhibits.classList.add("enhanced");
    select(0);
    picker.hidden = false;
}
document.querySelectorAll('main figure img').forEach(image => {
    image.tabIndex = 0;
    image.setAttribute("role", "button");
    image.setAttribute("aria-label", "放大：" + image.alt);
    image.addEventListener("keydown", event => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        image.click();
    });
});
const tracks = [...document.querySelectorAll("#music audio")];
tracks.forEach(track => track.addEventListener("play", () => {
    tracks.filter(other => other !== track).forEach(other => other.pause());
}));
document.querySelectorAll(".clip").forEach(clip => {
    const video = clip.querySelector("video");
    clip.addEventListener("toggle", () => { if (!clip.open) video.pause(); });
});
