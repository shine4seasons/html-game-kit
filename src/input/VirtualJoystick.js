/**
 * ============================================================
 * Virtual Joystick
 * ------------------------------------------------------------
 * Mobile joystick.
 *
 * This file intentionally contains only the public API.
 * The UI implementation will be added later.
 * ============================================================
 */

export class VirtualJoystick {

    constructor() {

        this.enabled = false;

        this.vector = {

            x: 0,

            y: 0

        };

    }

    enable() {

        this.enabled = true;

    }

    disable() {

        this.enabled = false;

        this.vector.x = 0;

        this.vector.y = 0;

    }

    /**
     * Returns joystick direction.
     */
    getVector() {

        return this.vector;

    }

}