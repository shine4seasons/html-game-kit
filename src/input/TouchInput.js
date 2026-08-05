/**
 * ============================================================
 * Touch Input
 * ------------------------------------------------------------
 * Handles touch gestures.
 *
 * Gesture recognition will be implemented separately to keep
 * this class focused and easy to maintain.
 * ============================================================
 */

export class TouchInput {

    constructor() {

        this.touches = [];

    }

    updateTouchList(touchList) {

        this.touches = [...touchList];

    }

    getTouchCount() {

        return this.touches.length;

    }

}