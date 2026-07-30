import { KeyboardInput } from "./KeyboardInput.js";
import { MouseInput } from "./MouseInput.js";
import { ACTIONS } from "./InputActions.js";

/**
 * ============================================================
 * Input Manager
 * ------------------------------------------------------------
 * Central input API used by the entire project.
 *
 * No gameplay code should directly access keyboard or mouse.
 * ============================================================
 */

export class InputManager {

    constructor() {

        this.keyboard = new KeyboardInput();

        this.mouse = new MouseInput();

    }

    /**
     * Returns normalized movement direction.
     */
    getMovementVector() {

        let x = 0;
        let z = 0;

        if (this.keyboard.isPressed(ACTIONS.MOVE_FORWARD)) {

            z -= 1;

        }

        if (this.keyboard.isPressed(ACTIONS.MOVE_BACKWARD)) {

            z += 1;

        }

        if (this.keyboard.isPressed(ACTIONS.MOVE_LEFT)) {

            x -= 1;

        }

        if (this.keyboard.isPressed(ACTIONS.MOVE_RIGHT)) {

            x += 1;

        }

        const length = Math.hypot(x, z);

        if (length > 0) {

            x /= length;
            z /= length;

        }

        return {

            x,

            z

        };

    }

    isJumpPressed() {

        return this.keyboard.isPressed(ACTIONS.JUMP);

    }

    isSprintPressed() {

        return this.keyboard.isPressed(ACTIONS.SPRINT);

    }

    isInteractPressed() {

        return this.keyboard.isPressed(ACTIONS.INTERACT);

    }

    consumeLookDelta() {

        return this.mouse.consumeDelta();

    }

}