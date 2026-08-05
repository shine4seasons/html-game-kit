/**
 * ============================================================
 * HTML5 Game Starter Kit
 * ------------------------------------------------------------
 * Fixed timestep game loop.
 *
 * Responsibilities
 * ----------------
 * - Runs requestAnimationFrame
 * - Updates game logic at a fixed timestep
 * - Calls render every frame
 * - Handles pause/resume
 * - Calculates FPS
 *
 * Does NOT
 * --------
 * - Know anything about Three.js
 * - Know anything about Player
 * - Know anything about UI
 * ============================================================
 */

import { GAME_CONFIG } from "../config/GameConfig.js";

export class GameLoop {

    /**
     * @param {Object} callbacks
     * @param {Function} callbacks.update
     * @param {Function} callbacks.render
     */
    constructor({ update, render }) {

        this.updateCallback = update;
        this.renderCallback = render;

        this.fixedDelta = GAME_CONFIG.fixedTimeStep;

        this.maxDelta = 0.25;

        this.accumulator = 0;

        this.lastTime = 0;

        this.running = false;

        this.paused = false;

        this.frameId = null;

        this.fps = 0;

        this.frameCounter = 0;

        this.fpsTimer = 0;

    }

    /**
     * Start the loop.
     */
    start() {

        if (this.running) {

            return;

        }

        this.running = true;

        this.lastTime = performance.now() / 1000;

        this.frameId = requestAnimationFrame(this.#tick);

    }

    /**
     * Stop the loop completely.
     */
    stop() {

        this.running = false;

        cancelAnimationFrame(this.frameId);

    }

    /**
     * Pause game logic.
     */
    pause() {

        this.paused = true;

    }

    /**
     * Resume game logic.
     */
    resume() {

        this.paused = false;

        this.lastTime = performance.now() / 1000;

    }

    /**
     * Main animation frame.
     */
    #tick = () => {

        if (!this.running) {

            return;

        }

        const now = performance.now() / 1000;

        let delta = now - this.lastTime;

        this.lastTime = now;

        // Prevent giant delta after tab switching.
        delta = Math.min(delta, this.maxDelta);

        this.#calculateFPS(delta);

        if (!this.paused) {

            this.accumulator += delta;

            let fixedUpdates = 0;

            while (
                this.accumulator >= this.fixedDelta &&
                fixedUpdates < GAME_CONFIG.maxFixedUpdatesPerFrame
            ) {

                this.updateCallback(this.fixedDelta);

                this.accumulator -= this.fixedDelta;
                fixedUpdates++;

            }

            if (fixedUpdates >= GAME_CONFIG.maxFixedUpdatesPerFrame) {

                this.accumulator %= this.fixedDelta;

            }

        }

        const alpha = this.accumulator / this.fixedDelta;

        this.renderCallback(alpha);

        this.frameId = requestAnimationFrame(this.#tick);

    }

    /**
     * FPS calculation.
     *
     * @param {number} delta
     */
    #calculateFPS(delta) {

        this.frameCounter++;

        this.fpsTimer += delta;

        if (this.fpsTimer >= 1) {

            this.fps = this.frameCounter;

            this.frameCounter = 0;

            this.fpsTimer = 0;

        }

    }

}
