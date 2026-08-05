const DEFAULT_BUTTONS = Object.freeze({
    jump: 0,
    roll: 1,
    attack: 2,
    interact: 3,
    sprint: 7
});

/**
 * Standard-layout gamepad input used by a single local player.
 */
export class GamepadInput {

    constructor(index = 0, deadZone = 0.18) {

        this.index = index;
        this.deadZone = deadZone;
        this.previousButtons = [];

    }

    getMovementVector() {

        const gamepad = this.#getGamepad();

        if (!gamepad) {

            return { x: 0, z: 0 };

        }

        const x = gamepad.axes[0] ?? 0;
        const z = gamepad.axes[1] ?? 0;
        const length = Math.hypot(x, z);

        if (length <= this.deadZone) {

            return { x: 0, z: 0 };

        }

        const scaledLength = Math.min(
            1,
            (length - this.deadZone) / (1 - this.deadZone)
        );

        return {
            x: x / length * scaledLength,
            z: z / length * scaledLength
        };

    }

    isSprintPressed() {

        return this.#isButtonPressed(DEFAULT_BUTTONS.sprint);

    }

    wasJumpPressed() {

        return this.#wasButtonPressed(DEFAULT_BUTTONS.jump);

    }

    wasAttackPressed() {

        return this.#wasButtonPressed(DEFAULT_BUTTONS.attack);

    }

    wasRollPressed() {

        return this.#wasButtonPressed(DEFAULT_BUTTONS.roll);

    }

    wasInteractPressed() {

        return this.#wasButtonPressed(DEFAULT_BUTTONS.interact);

    }

    endFrame() {

        const gamepad = this.#getGamepad();

        this.previousButtons = gamepad
            ? gamepad.buttons.map(button => button.pressed)
            : [];

    }

    destroy() {}

    #getGamepad() {

        return navigator.getGamepads?.()[this.index] ?? null;

    }

    #isButtonPressed(index) {

        return this.#getGamepad()?.buttons[index]?.pressed ?? false;

    }

    #wasButtonPressed(index) {

        return this.#isButtonPressed(index) && !this.previousButtons[index];

    }

}
