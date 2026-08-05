/**
 * ============================================================
 * Mouse Input
 * ------------------------------------------------------------
 * Handles camera movement.
 * ============================================================
 */

export class MouseInput {

    constructor(pointerLockElement = null, touchLookSurface = null) {

        this.deltaX = 0;
        this.deltaY = 0;

        this.leftPressed = false;
        this.rightPressed = false;

        this.pointerLockElement = pointerLockElement;
        this.touchLookSurface = touchLookSurface;
        this.isPointerLocked = false;
        this.activeLookPointerId = null;
        this.lastPointerX = 0;
        this.lastPointerY = 0;
        this.touchLookSensitivity = 2.2;

        window.addEventListener("mousemove", this.#onMove);

        window.addEventListener("mousedown", this.#onDown);

        window.addEventListener("mouseup", this.#onUp);

        window.addEventListener("pointerdown", this.#onPointerDown);
        window.addEventListener("pointermove", this.#onPointerMove);
        window.addEventListener("pointerup", this.#onPointerUp);
        window.addEventListener("pointercancel", this.#onPointerUp);
        document.addEventListener("pointerlockchange", this.#onPointerLockChange);
        window.addEventListener("keydown", this.#onKeyDown);

        this.#bindTouchLookSurface();

    }

    #bindTouchLookSurface() {

        if (!this.touchLookSurface) {

            return;

        }

        this.touchLookSurface.addEventListener("pointerdown", this.#onPointerDown);
        this.touchLookSurface.addEventListener("pointermove", this.#onPointerMove);
        this.touchLookSurface.addEventListener("pointerup", this.#onPointerUp);
        this.touchLookSurface.addEventListener("pointercancel", this.#onPointerUp);

    }

    #onMove = (event) => {

        if (!this.isPointerLocked && !this.leftPressed && !this.rightPressed) {

            return;

        }

        this.deltaX += event.movementX;
        this.deltaY += event.movementY;

    }

    #onDown = (event) => {

        if (event.button === 0) {

            this.leftPressed = true;

        }

        if (event.button === 2) {

            this.rightPressed = true;

        }

    }

    #onUp = (event) => {

        if (event.button === 0) {

            this.leftPressed = false;

        }

        if (event.button === 2) {

            this.rightPressed = false;

        }

    }

    #onPointerDown = (event) => {

        if (event.pointerType !== "touch") {

            return;

        }

        if (this.activeLookPointerId !== null) {

            return;

        }

        if (event.target?.closest?.(".touch-joystick, .touch-action-pad, .settings-panel-root")) {

            return;
        }

        this.activeLookPointerId = event.pointerId;
        this.lastPointerX = event.clientX;
        this.lastPointerY = event.clientY;
        event.preventDefault();

    }

    #onPointerMove = (event) => {

        if (event.pointerType !== "touch") {

            return;
        }

        if (this.activeLookPointerId !== event.pointerId) {

            return;
        }

        const dx = event.clientX - this.lastPointerX;
        const dy = event.clientY - this.lastPointerY;

        this.deltaX += dx * this.touchLookSensitivity;
        this.deltaY += dy * this.touchLookSensitivity;

        this.lastPointerX = event.clientX;
        this.lastPointerY = event.clientY;
        event.preventDefault();

    }

    #onPointerUp = (event) => {

        if (event.pointerType !== "touch") {

            return;
        }

        if (this.activeLookPointerId !== event.pointerId) {

            return;
        }

        this.activeLookPointerId = null;
        event.preventDefault();

    }

    #onPointerLockChange = () => {

        this.isPointerLocked = document.pointerLockElement === this.pointerLockElement;

        if (!this.isPointerLocked) {

            this.deltaX = 0;
            this.deltaY = 0;

        }

    }

    #onKeyDown = (event) => {

        if (event.code !== "KeyM") {

            return;
        }

        if (!this.pointerLockElement) {

            return;
        }

        if (document.pointerLockElement === this.pointerLockElement) {

            document.exitPointerLock?.();
            return;
        }

        this.pointerLockElement.requestPointerLock?.();

    }

    /**
     * Consume mouse movement.
     */
    consumeDelta() {

        const delta = {

            x: this.deltaX,

            y: this.deltaY

        };

        this.deltaX = 0;
        this.deltaY = 0;

        return delta;

    }

    setPointerLockElement(element) {

        this.pointerLockElement = element;

    }

    destroy() {

        window.removeEventListener("mousemove", this.#onMove);
        window.removeEventListener("mousedown", this.#onDown);
        window.removeEventListener("mouseup", this.#onUp);
        window.removeEventListener("pointerdown", this.#onPointerDown);
        window.removeEventListener("pointermove", this.#onPointerMove);
        window.removeEventListener("pointerup", this.#onPointerUp);
        window.removeEventListener("pointercancel", this.#onPointerUp);
        document.removeEventListener("pointerlockchange", this.#onPointerLockChange);
        window.removeEventListener("keydown", this.#onKeyDown);

        if (this.touchLookSurface) {
            this.touchLookSurface.removeEventListener("pointerdown", this.#onPointerDown);
            this.touchLookSurface.removeEventListener("pointermove", this.#onPointerMove);
            this.touchLookSurface.removeEventListener("pointerup", this.#onPointerUp);
            this.touchLookSurface.removeEventListener("pointercancel", this.#onPointerUp);
        }

    }

    setTouchLookSurface(element) {

        this.touchLookSurface = element;
        this.#bindTouchLookSurface();

    }

}
