import { KeyboardInput } from "./KeyboardInput.js";
import { MouseInput } from "./MouseInput.js";
import { TouchJoystick } from "./TouchJoystick.js";
import { TouchActionPad } from "./TouchActionPad.js";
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

        this.touchJoystick = new TouchJoystick();

        this.touchActionPad = new TouchActionPad();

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

        const touchVector = this.touchJoystick.getMovementVector();
        x += touchVector.x;
        z += touchVector.z;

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

        return this.keyboard.isPressed(ACTIONS.JUMP) || this.touchActionPad.isJumpPressed();

    }

    wasJumpPressed() {

        return this.keyboard.wasPressed(ACTIONS.JUMP) || this.touchActionPad.wasJumpPressed();

    }

    isSprintPressed() {

        return this.keyboard.isPressed(ACTIONS.SPRINT) || this.touchActionPad.isRunEnabled();

    }

    isInteractPressed() {

        return this.keyboard.isPressed(ACTIONS.INTERACT);

    }

    wasInteractPressed() {

        return this.keyboard.wasPressed(ACTIONS.INTERACT);

    }

    wasAttackPressed() {

        return this.keyboard.wasPressed(ACTIONS.ATTACK) || this.touchActionPad.wasAttackPressed();

    }

    wasRollPressed() {

        return this.keyboard.wasPressed(ACTIONS.ROLL) || this.touchActionPad.wasRollPressed();

    }

    consumeLookDelta() {

        return this.mouse.consumeDelta();

    }

    endFrame() {

        this.keyboard.clearPressed();
        this.touchActionPad.consumeFrame();

    }

    destroy() {

        this.keyboard.destroy();
        this.touchJoystick.destroy();
        this.touchActionPad.destroy();
        this.mouse.destroy?.();

    }

    setMobileControlsVisible(visible) {

        this.touchJoystick.setVisible?.(visible);
        this.touchActionPad.setVisible?.(visible);

    }

    setPointerLockElement(element) {

        this.mouse.setPointerLockElement?.(element);

    }

    setTouchLookSurface(element) {

        this.mouse.setTouchLookSurface?.(element);

    }

}
