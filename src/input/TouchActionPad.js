export class TouchActionPad {

    constructor() {

        this.visible = true;
        this.runToggled = false;
        this.pressed = new Set();
        this.justPressed = new Set();

        this.root = document.createElement("div");
        this.root.className = "touch-action-pad";
        this.root.innerHTML = `
            <div class="touch-action-pad-toolbar">
                <button type="button" class="touch-action-pad-toggle">Mobile Controls: On</button>
            </div>
            <div class="touch-action-pad-buttons">
                <button type="button" data-action="jump">Jump</button>
                <button type="button" data-action="attack">Attack</button>
                <button type="button" data-action="roll">Roll</button>
                <button type="button" data-action="run">Run: Off</button>
            </div>
        `;

        document.body.appendChild(this.root);

        this.toggleButton = this.root.querySelector(".touch-action-pad-toggle");
        this.buttons = this.root.querySelectorAll("[data-action]");
        this.runButton = this.root.querySelector('[data-action="run"]');

        this.#bindEvents();

    }

    #bindEvents() {

        this.toggleButton.addEventListener("click", () => {
            this.setVisible(!this.visible);
        });

        this.buttons.forEach((button) => {
            button.addEventListener("pointerdown", this.#onButtonDown);
            button.addEventListener("pointerup", this.#onButtonUp);
            button.addEventListener("pointercancel", this.#onButtonUp);
            button.addEventListener("pointerleave", this.#onButtonUp);
        });

    }

    #onButtonDown = (event) => {

        event.preventDefault();

        const action = event.currentTarget?.dataset?.action;

        if (!action) {

            return;

        }

        if (action === "run") {

            this.runToggled = !this.runToggled;
            this.runButton.textContent = `Run: ${this.runToggled ? "On" : "Off"}`;
            return;

        }

        this.pressed.add(action);
        this.justPressed.add(action);
        event.currentTarget.setPointerCapture?.(event.pointerId);

    }

    #onButtonUp = (event) => {

        const action = event.currentTarget?.dataset?.action;

        if (!action || action === "run") {

            return;

        }

        this.pressed.delete(action);

    }

    isJumpPressed() {
        return this.pressed.has("jump");
    }

    wasJumpPressed() {
        return this.justPressed.has("jump");
    }

    isAttackPressed() {
        return this.pressed.has("attack");
    }

    wasAttackPressed() {
        return this.justPressed.has("attack");
    }

    isRollPressed() {
        return this.pressed.has("roll");
    }

    wasRollPressed() {
        return this.justPressed.has("roll");
    }

    isRunEnabled() {
        return this.runToggled;
    }

    setVisible(visible) {

        this.visible = visible;
        this.root.classList.toggle("is-hidden", !visible);
        this.toggleButton.textContent = `Mobile Controls: ${visible ? "On" : "Off"}`;

    }

    consumeFrame() {

        this.justPressed.clear();
        this.pressed.delete("jump");
        this.pressed.delete("attack");
        this.pressed.delete("roll");

    }

    destroy() {

        this.root.remove();

    }

}
