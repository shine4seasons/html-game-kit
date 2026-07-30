/**
 * ============================================================
 * Mouse Input
 * ------------------------------------------------------------
 * Handles camera movement.
 * ============================================================
 */

export class MouseInput {

    constructor() {

        this.deltaX = 0;
        this.deltaY = 0;

        this.leftPressed = false;
        this.rightPressed = false;

        window.addEventListener("mousemove", this.#onMove);

        window.addEventListener("mousedown", this.#onDown);

        window.addEventListener("mouseup", this.#onUp);

    }

    #onMove = (event) => {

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

}