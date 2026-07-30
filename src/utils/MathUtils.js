/**
 * ============================================================
 * Math helper functions.
 * ============================================================
 */

export class MathUtils {

    /**
     * Clamp a value.
     */
    static clamp(value, min, max) {

        return Math.max(min, Math.min(max, value));

    }

    /**
     * Linear interpolation.
     */
    static lerp(start, end, alpha) {

        return start + (end - start) * alpha;

    }

    /**
     * Inverse lerp.
     */
    static inverseLerp(min, max, value) {

        if (min === max) {

            return 0;

        }

        return (value - min) / (max - min);

    }

    /**
     * Remap value.
     */
    static remap(value, inMin, inMax, outMin, outMax) {

        return this.lerp(

            outMin,

            outMax,

            this.inverseLerp(inMin, inMax, value)

        );

    }

    /**
     * Degrees -> Radians.
     */
    static degToRad(degrees) {

        return degrees * Math.PI / 180;

    }

    /**
     * Radians -> Degrees.
     */
    static radToDeg(radians) {

        return radians * 180 / Math.PI;

    }

}