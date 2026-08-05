/**
 * ============================================================
 * Settings Panel
 * ------------------------------------------------------------
 * Small in-game settings UI for tuning a few demo values.
 * ============================================================
 */

export class SettingsPanel {

    constructor({
        onModelScaleChange,
        onCameraSensitivityChange,
        onMobileControlsChange,
        onRestartOpponent
    }) {

        this.onModelScaleChange = onModelScaleChange;
        this.onCameraSensitivityChange = onCameraSensitivityChange;
        this.onMobileControlsChange = onMobileControlsChange;
        this.onRestartOpponent = onRestartOpponent;

        this.root = document.createElement("div");
        this.root.className = "settings-panel-root";

        this.root.innerHTML = `
            <button type="button" class="settings-button">Settings</button>
            <div class="settings-panel" hidden>
                <div class="settings-header">Settings</div>
                <label class="settings-row">
                    <span>Model Scale</span>
                    <input type="range" min="0.01" max="100" step="0.001" value="1" />
                    <output>1.00</output>
                </label>
                <label class="settings-row">
                    <span>Camera Sensitivity</span>
                    <input type="range" min="0.0005" max="0.02" step="0.0001" value="0.002" />
                    <output>0.0020</output>
                </label>
                <label class="settings-row">
                    <span>Mobile Controls</span>
                    <input type="checkbox" checked />
                    <output>On</output>
                </label>
                <div class="settings-restart-row" hidden>
                    <button type="button" class="settings-restart-button">
                        Restart Opponent
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(this.root);

        this.button = this.root.querySelector(".settings-button");
        this.panel = this.root.querySelector(".settings-panel");
        this.inputs = this.root.querySelectorAll('input[type="range"]');
        this.outputs = this.root.querySelectorAll("output");
        this.scaleInput = this.inputs[0];
        this.scaleOutput = this.outputs[0];
        this.sensitivityInput = this.inputs[1];
        this.sensitivityOutput = this.outputs[1];
        this.mobileControlsInput = this.root.querySelector('input[type="checkbox"]');
        this.mobileControlsOutput = this.outputs[2];
        this.restartRow = this.root.querySelector(".settings-restart-row");
        this.restartButton = this.root.querySelector(".settings-restart-button");

        this.button.addEventListener("click", () => {
            const hidden = this.panel.hasAttribute("hidden");
            if (hidden) {
                this.panel.removeAttribute("hidden");
            } else {
                this.panel.setAttribute("hidden", "");
            }
        });

        this.scaleInput.addEventListener("input", () => {
            const value = Number(this.scaleInput.value);
            this.scaleOutput.textContent = value.toFixed(2);
            this.onModelScaleChange?.(value);
        });

        this.sensitivityInput.addEventListener("input", () => {
            const value = Number(this.sensitivityInput.value);
            this.sensitivityOutput.textContent = value.toFixed(4);
            this.onCameraSensitivityChange?.(value);
        });

        this.mobileControlsInput.addEventListener("change", () => {
            const enabled = this.mobileControlsInput.checked;
            this.mobileControlsOutput.textContent = enabled ? "On" : "Off";
            this.onMobileControlsChange?.(enabled);
        });

        this.restartButton.addEventListener("click", () => {
            const restarted = this.onRestartOpponent?.();

            if (restarted !== false) {
                this.setOpponentRestartAvailable(false);
            }
        });

    }

    setOpponentRestartAvailable(available) {

        this.restartRow.hidden = !available;

    }

}
