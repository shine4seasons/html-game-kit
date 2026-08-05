import { ACTIONS } from "./InputActions.js";

/**
 * ============================================================
 * Keyboard Input
 * ------------------------------------------------------------
 * Converts keyboard keys into gameplay actions.
 * ============================================================
 */

export class KeyboardInput {

    constructor() {

        this.keys = new Set();
        this.justPressedKeys = new Set();

        this.bindings = new Map([

            ["KeyW", ACTIONS.MOVE_FORWARD],
            ["ArrowUp", ACTIONS.MOVE_FORWARD],

            ["KeyS", ACTIONS.MOVE_BACKWARD],
            ["ArrowDown", ACTIONS.MOVE_BACKWARD],

            ["KeyA", ACTIONS.MOVE_LEFT],
            ["ArrowLeft", ACTIONS.MOVE_LEFT],

            ["KeyD", ACTIONS.MOVE_RIGHT],
            ["ArrowRight", ACTIONS.MOVE_RIGHT],

            ["ShiftLeft", ACTIONS.SPRINT],
            ["ShiftRight", ACTIONS.SPRINT],

            ["Space", ACTIONS.JUMP],

            ["KeyF", ACTIONS.ATTACK],

            ["KeyQ", ACTIONS.ROLL],

            ["KeyE", ACTIONS.INTERACT],

            ["Escape", ACTIONS.PAUSE]

        ]);

        window.addEventListener("keydown", this.#onKeyDown);
        window.addEventListener("keyup", this.#onKeyUp);

    }

    #onKeyDown = (event) => {

        if (!this.keys.has(event.code)) {

            this.justPressedKeys.add(event.code);

        }

        this.keys.add(event.code);

    }

    #onKeyUp = (event) => {

        this.keys.delete(event.code);

    }

    /**
     * Returns true if an action is currently held.
     */
    isPressed(action) {

        for (const [key, mappedAction] of this.bindings) {

            if (mappedAction !== action) {

                continue;

            }

            if (this.keys.has(key)) {

                return true;

            }

        }

        return false;

    }

    wasPressed(action) {

        for (const [key, mappedAction] of this.bindings) {

            if (mappedAction !== action) {

                continue;

            }

            if (this.justPressedKeys.has(key)) {

                return true;

            }

        }

        return false;

    }

    clearPressed() {

        this.justPressedKeys.clear();

    }

    destroy() {

        window.removeEventListener("keydown", this.#onKeyDown);
        window.removeEventListener("keyup", this.#onKeyUp);

    }

}
