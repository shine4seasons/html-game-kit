/**
 * ============================================================
 * Player Animator
 * ------------------------------------------------------------
 * Wrapper around AnimationMixer.
 *
 * Gameplay code never talks directly to AnimationMixer.
 * ============================================================
 */

export class PlayerAnimator {

    constructor(mixer = null) {

        this.mixer = mixer;

        this.actions = new Map();

        this.currentAction = null;

    }

    /**
     * Register animation.
     *
     * @param {string} name
     * @param {THREE.AnimationAction} action
     */
    register(name, action) {

        this.actions.set(name, action);

    }

    /**
     * Play animation.
     *
     * @param {string} name
     */
    play(name) {

        if (this.currentAction === name) {

            return;

        }

        const next = this.actions.get(name);

        if (!next) {

            return;

        }

        this.actions.forEach(action => action.stop());

        next.reset();

        next.fadeIn(0.2);

        next.play();

        this.currentAction = name;

    }

    /**
     * Update AnimationMixer.
     */
    update(delta) {

        if (!this.mixer) {

            return;

        }

        this.mixer.update(delta);

    }

}