/**
 * ============================================================
 * Simple reusable timer.
 * ============================================================
 */

export class Timer {

    /**
     * @param {number} duration
     */
    constructor(duration = 0) {

        this.duration = duration;

        this.elapsed = 0;

        this.finished = false;

    }

    /**
     * Reset timer.
     *
     * @param {number} duration
     */
    reset(duration = this.duration) {

        this.duration = duration;

        this.elapsed = 0;

        this.finished = false;

    }

    /**
     * Update timer.
     *
     * @param {number} delta
     */
    update(delta) {

        if (this.finished) {

            return;

        }

        this.elapsed += delta;

        if (this.elapsed >= this.duration) {

            this.finished = true;

        }

    }

    /**
     * Completion ratio.
     *
     * @returns {number}
     */
    get progress() {

        if (this.duration === 0) {

            return 1;

        }

        return Math.min(this.elapsed / this.duration, 1);

    }

}