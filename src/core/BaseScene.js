/**
 * ============================================================
 * Base Scene
 * ------------------------------------------------------------
 * Shared scene contract for gameplay scenes.
 *
 * Subclasses can override only the lifecycle methods they need.
 * ============================================================
 */

export class BaseScene {

    enter() {}

    exit() {}

    update(delta) {}

    render(alpha) {}

}
