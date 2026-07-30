/**
 * ============================================================
 * Main Game
 * ------------------------------------------------------------
 * Connects every major system together.
 * ============================================================
 */

import { SceneManager } from "./SceneManager.js";
import { GameLoop } from "./GameLoop.js";

export class Game {

    constructor() {

        this.sceneManager = new SceneManager();

        this.loop = new GameLoop({

            update: this.update.bind(this),

            render: this.render.bind(this)

        });

    }

    /**
     * Start game.
     */
    start() {

        this.loop.start();

    }

    /**
     * Fixed update.
     */
    update(delta) {

        this.sceneManager.update(delta);

    }

    /**
     * Render.
     */
    render(alpha) {

        this.sceneManager.render(alpha);

    }

}