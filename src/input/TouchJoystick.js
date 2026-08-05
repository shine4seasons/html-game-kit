export class TouchJoystick {

    constructor() {

        this.activePointerId = null;
        this.baseX = 0;
        this.baseY = 0;
        this.knobX = 0;
        this.knobY = 0;
        this.maxRadius = 56;
        this.vector = { x: 0, z: 0 };

        this.root = document.createElement("div");
        this.root.className = "touch-joystick";
        this.root.innerHTML = `
            <div class="touch-joystick-base">
                <div class="touch-joystick-knob"></div>
            </div>
        `;

        document.body.appendChild(this.root);

        this.base = this.root.querySelector(".touch-joystick-base");
        this.knob = this.root.querySelector(".touch-joystick-knob");
        this.knob.style.left = "50%";
        this.knob.style.top = "50%";

        this.#bindEvents();

    }

    #bindEvents() {

        this.base.addEventListener("pointerdown", this.#onPointerDown);
        this.base.addEventListener("pointerup", this.#onPointerUp);
        this.base.addEventListener("lostpointercapture", this.#onPointerUp);
        window.addEventListener("pointermove", this.#onPointerMove);
        window.addEventListener("pointerup", this.#onPointerUp);
        window.addEventListener("pointercancel", this.#onPointerUp);
        window.addEventListener("blur", this.#reset);

    }

    #onPointerDown = (event) => {

        event.preventDefault();

        if (this.activePointerId !== null) {

            return;

        }

        const rect = this.base.getBoundingClientRect();
        this.activePointerId = event.pointerId;
        this.baseX = rect.left + rect.width / 2;
        this.baseY = rect.top + rect.height / 2;

        this.base.setPointerCapture?.(event.pointerId);
        this.#updateFromPointer(event.clientX, event.clientY);

    }

    #onPointerMove = (event) => {

        if (this.activePointerId !== event.pointerId) {

            return;

        }

        this.#updateFromPointer(event.clientX, event.clientY);

    }

    #onPointerUp = (event) => {

        if (this.activePointerId !== null && event.pointerId !== undefined && this.activePointerId !== event.pointerId) {

            return;
        }

        this.#reset();

    }

    #reset = () => {

        this.activePointerId = null;
        this.vector.x = 0;
        this.vector.z = 0;
        this.knobX = 0;
        this.knobY = 0;
        this.knob.style.left = "50%";
        this.knob.style.top = "50%";

    }

    #updateFromPointer(clientX, clientY) {

        const dx = clientX - this.baseX;
        const dy = clientY - this.baseY;
        const distance = Math.hypot(dx, dy);
        const max = this.maxRadius;
        const ratio = distance > max ? max / distance : 1;

        this.knobX = dx * ratio;
        this.knobY = dy * ratio;

        this.vector.x = this.knobX / max;
        this.vector.z = this.knobY / max;

        this.knob.style.left = `calc(50% + ${this.knobX}px)`;
        this.knob.style.top = `calc(50% + ${this.knobY}px)`;

    }

    getMovementVector() {

        const x = Math.abs(this.vector.x) < 0.08 ? 0 : this.vector.x;
        const z = Math.abs(this.vector.z) < 0.08 ? 0 : this.vector.z;
        const length = Math.hypot(x, z);

        if (length > 1) {

            return { x: x / length, z: z / length };

        }

        return { x, z };

    }

    setVisible(visible) {

        this.root.classList.toggle("is-hidden", !visible);

    }

    destroy() {

        this.base.removeEventListener("pointerdown", this.#onPointerDown);
        this.base.removeEventListener("pointerup", this.#onPointerUp);
        this.base.removeEventListener("lostpointercapture", this.#onPointerUp);
        window.removeEventListener("pointermove", this.#onPointerMove);
        window.removeEventListener("pointerup", this.#onPointerUp);
        window.removeEventListener("pointercancel", this.#onPointerUp);
        window.removeEventListener("blur", this.#reset);
        this.root.remove();

    }

}
