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
 * @param {number} fadeDuration
 */
play(name, fadeDuration = 0.2) {

    if (this.currentAction === name) {

        return;

    }

    const next = this.actions.get(name);

    if (!next) {

        return;

    }

    const previous = this.actions.get(this.currentAction);

    if (previous) {

        previous.fadeOut(fadeDuration);

    }

    next
        .reset()
        .fadeIn(fadeDuration)
        .play();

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