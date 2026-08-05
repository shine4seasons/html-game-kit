/**
 * Entry point.
 */

import * as THREE from "three";

import { Game } from "./core/Game.js";

import { GameScene } from "./scenes/GameScene.js";

import { SettingsPanel } from "./ui/SettingsPanel.js";

document.body.style.margin = "0";
document.body.style.overflow = "hidden";
document.body.style.fontFamily = "system-ui, sans-serif";
document.body.style.touchAction = "none";
document.documentElement.style.touchAction = "none";

const appRoot = document.createElement("div");
appRoot.id = "app-root";
document.body.appendChild(appRoot);

const style = document.createElement("style");
style.textContent = `
    #app-root {
        width: 100vw;
        height: 100vh;
        position: relative;
    }

    .player-health-hud {
        position: fixed;
        top: 18px;
        left: 18px;
        z-index: 18;
        width: min(320px, calc(100vw - 36px));
        color: #fff;
        pointer-events: none;
        text-shadow: 0 2px 5px rgba(0, 0, 0, 0.75);
    }

    .player-health-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 7px;
        font-size: 13px;
        font-weight: 800;
    }

    .player-health-header output {
        font-variant-numeric: tabular-nums;
    }

    .player-health-track {
        height: 18px;
        overflow: hidden;
        border: 2px solid rgba(255, 255, 255, 0.9);
        border-radius: 5px;
        background: rgba(12, 17, 20, 0.82);
        box-shadow: 0 5px 16px rgba(0, 0, 0, 0.3);
    }

    .player-health-fill {
        width: 100%;
        height: 100%;
        transform-origin: left center;
        transition: transform 140ms ease, background-color 140ms ease;
        background: #22c55e;
    }

    .player-health-fill[data-level="warning"] {
        background: #f59e0b;
    }

    .player-health-fill[data-level="critical"] {
        background: #ef4444;
    }

    .touch-look-surface {
        position: fixed;
        inset: 0;
        z-index: 5;
        touch-action: none;
        overscroll-behavior: none;
        background: transparent;
    }

    .webgl-error {
        position: fixed;
        inset: 0;
        display: grid;
        place-items: center;
        padding: 24px;
        background: linear-gradient(180deg, #dff2ff 0%, #ffffff 100%);
        color: #10222f;
        z-index: 9999;
    }

    .webgl-error-card {
        max-width: 640px;
        padding: 24px;
        border-radius: 20px;
        background: rgba(255, 255, 255, 0.92);
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.18);
        line-height: 1.6;
    }

    .webgl-error-card h1 {
        margin: 0 0 12px;
        font-size: 24px;
    }

    .webgl-error-card p {
        margin: 0 0 10px;
    }

    .webgl-error-card code {
        background: #edf6fb;
        padding: 2px 6px;
        border-radius: 6px;
    }

    .settings-panel-root {
        position: fixed;
        top: 16px;
        right: 16px;
        z-index: 20;
        color: #10222f;
    }

    .settings-button {
        border: 0;
        border-radius: 999px;
        padding: 10px 14px;
        background: rgba(16, 34, 47, 0.88);
        color: #fff;
        cursor: pointer;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
    }

    .settings-panel {
        margin-top: 10px;
        min-width: 240px;
        padding: 14px;
        border-radius: 16px;
        background: rgba(255, 255, 255, 0.92);
        backdrop-filter: blur(10px);
        box-shadow: 0 16px 40px rgba(0, 0, 0, 0.18);
    }

    .settings-header {
        font-weight: 700;
        margin-bottom: 12px;
    }

    .settings-row {
        display: grid;
        gap: 8px;
        font-size: 14px;
    }

    .settings-row output {
        font-variant-numeric: tabular-nums;
        opacity: 0.75;
    }

    .settings-restart-row {
        margin-top: 14px;
        padding-top: 14px;
        border-top: 1px solid rgba(16, 34, 47, 0.16);
    }

    .settings-restart-button {
        width: 100%;
        border: 0;
        border-radius: 6px;
        padding: 10px 12px;
        background: #b42318;
        color: #fff;
        font-weight: 700;
        cursor: pointer;
    }

    .touch-joystick {
        position: fixed;
        left: 16px;
        bottom: 16px;
        width: 160px;
        height: 160px;
        z-index: 25;
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
    }

    .touch-joystick.is-hidden {
        display: none;
    }

    .touch-joystick-base {
        position: absolute;
        inset: 20px;
        border-radius: 50%;
        background: rgba(16, 34, 47, 0.22);
        border: 1px solid rgba(255, 255, 255, 0.2);
        box-shadow: inset 0 0 24px rgba(0, 0, 0, 0.15);
    }

    .touch-joystick-knob {
        position: absolute;
        left: 50%;
        top: 50%;
        width: 64px;
        height: 64px;
        margin-left: -32px;
        margin-top: -32px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.88);
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.22);
        pointer-events: none;
    }

    .touch-action-pad {
        position: fixed;
        right: 16px;
        bottom: 16px;
        z-index: 26;
        display: grid;
        gap: 10px;
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
    }

    .touch-action-pad.is-hidden {
        display: none;
    }

    .touch-action-pad-toolbar {
        display: flex;
        justify-content: flex-end;
    }

    .touch-action-pad-toggle {
        border: 0;
        border-radius: 999px;
        padding: 8px 12px;
        background: rgba(16, 34, 47, 0.88);
        color: #fff;
        font-size: 12px;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
    }

    .touch-action-pad-buttons {
        display: grid;
        grid-template-columns: repeat(2, minmax(88px, 1fr));
        gap: 10px;
    }

    .touch-action-pad-buttons button {
        border: 0;
        border-radius: 16px;
        min-height: 54px;
        padding: 12px 14px;
        background: rgba(255, 255, 255, 0.92);
        color: #10222f;
        font-weight: 700;
        box-shadow: 0 10px 24px rgba(0, 0, 0, 0.18);
    }

    .touch-action-pad-buttons button:active {
        transform: translateY(1px);
    }

    canvas.is-pointer-locked {
        cursor: none;
    }
`;
document.head.appendChild(style);

const game = new Game();

const touchLookSurface = document.createElement("div");
touchLookSurface.className = "touch-look-surface";
document.body.appendChild(touchLookSurface);

const settingsPanel = new SettingsPanel({
    onModelScaleChange: (scale) => {
        game.sceneManager.currentScene?.setModelScale?.(scale);
    },
    onCameraSensitivityChange: (value) => {
        game.sceneManager.currentScene?.setCameraSensitivity?.(value);
    },
    onMobileControlsChange: (enabled) => {
        game.sceneManager.currentScene?.input?.setMobileControlsVisible?.(enabled);
    },
    onRestartOpponent: () => {
        return game.sceneManager.currentScene?.restartOpponent?.() ?? false;
    }
});

function showWebGLError(message) {

    appRoot.innerHTML = `
        <div class="webgl-error">
            <div class="webgl-error-card">
                <h1>WebGL is not available</h1>
                <p>${message}</p>
                <p>Try enabling hardware acceleration in the browser, updating your GPU driver, or opening the page in another browser.</p>
            </div>
        </div>
    `;

}

function createRenderer() {

    const canvas = document.createElement("canvas");

    try {

        const renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: false,
            powerPreference: "low-power",
            alpha: false
        });

        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setClearColor(0x9fd4ff, 1);
        renderer.domElement.style.display = "block";

        return renderer;

    } catch (error) {

        return null;

    }

}

const renderer = createRenderer();

if (!renderer) {

    showWebGLError("Your browser could not create a WebGL context for this page.");

} else {

    appRoot.appendChild(renderer.domElement);

    game.sceneManager.currentScene?.input?.setPointerLockElement?.(renderer.domElement);
    renderer.domElement.addEventListener("click", () => {
        renderer.domElement.focus?.();
    });
    document.addEventListener("pointerlockchange", () => {
        renderer.domElement.classList.toggle("is-pointer-locked", document.pointerLockElement === renderer.domElement);
    });

    game.sceneManager.change(
        new GameScene(renderer, {
            onOpponentRestartAvailabilityChange: (available) => {
                settingsPanel.setOpponentRestartAvailable(available);
            }
        })
    );

    game.sceneManager.currentScene?.input?.setPointerLockElement?.(renderer.domElement);
    game.sceneManager.currentScene?.input?.setTouchLookSurface?.(touchLookSurface);

    game.start();

}
