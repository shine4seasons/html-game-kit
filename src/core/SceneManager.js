/**
 * ============================================================
 * Scene Manager
 * ------------------------------------------------------------
 * Keeps track of the active scene.
 *
 * Every scene must implement:
 *
 * enter()
 * exit()
 * update(delta)
 * render(alpha)
 * ============================================================
 */

export class SceneManager {

    constructor() {

        this.currentScene = null;

    }

    /**
     * Switch to another scene.
     *
     * @param {Object} scene
     */
    change(scene) {

        if (this.currentScene) {

            this.currentScene.exit();

        }

        this.currentScene = scene;

        this.currentScene.enter();

    }

    /**
     * Update active scene.
     *
     * @param {number} delta
     */
    update(delta) {

        if (!this.currentScene) {

            return;

        }

        this.currentScene.update(delta);

    }

    /**
     * Render active scene.
     *
     * @param {number} alpha
     */
    render(alpha) {

        if (!this.currentScene) {

            return;

        }

        this.currentScene.render(alpha);

    }

}