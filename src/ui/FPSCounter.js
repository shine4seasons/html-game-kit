/**
 * ============================================================
 * FPS Counter
 * ============================================================
 */

export class FPSCounter {

    constructor(loop) {

        this.loop = loop;

        this.element = document.createElement("div");

        this.element.style.position = "absolute";
        this.element.style.top = "10px";
        this.element.style.left = "10px";
        this.element.style.color = "white";
        this.element.style.fontFamily = "monospace";
        this.element.style.pointerEvents = "none";

        document.body.appendChild(this.element);

    }

    update() {

        this.element.textContent =

            `FPS : ${this.loop.fps}`;

    }

}