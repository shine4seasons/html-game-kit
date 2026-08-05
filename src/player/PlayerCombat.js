import * as THREE from "three";
import { COMBAT_CONFIG } from "../config/GameConfig.js";

/**
 * Shared combat data and hit detection for a Player.
 */
export class PlayerCombat {

    constructor(owner, options = {}) {

        this.owner = owner;
        this.teamId = options.teamId ?? null;
        this.maxHealth = options.maxHealth ?? COMBAT_CONFIG.maxHealth;
        this.health = this.maxHealth;
        this.hitboxRadius = options.hitboxRadius ?? COMBAT_CONFIG.hitboxRadius;
        this.hitboxHeight = options.hitboxHeight ?? COMBAT_CONFIG.hitboxHeight;
        this.attackRange = options.attackRange ?? COMBAT_CONFIG.attackRange;
        this.attackArcDegrees = options.attackArcDegrees ?? COMBAT_CONFIG.attackArcDegrees;
        this.attackDamage = options.attackDamage ?? COMBAT_CONFIG.attackDamage;

        this.hitbox = {
            center: new THREE.Vector3(),
            radius: this.hitboxRadius,
            height: this.hitboxHeight
        };

        this.forward = new THREE.Vector3();
        this.toTarget = new THREE.Vector3();

    }

    reset() {

        this.health = this.maxHealth;

    }

    isAlive() {

        return this.health > 0;

    }

    getHitbox() {

        const model = this.owner.model;

        if (!model) {

            return null;

        }

        const feetY = model.position.y - this.owner.groundOffset;

        this.hitbox.center.set(
            model.position.x,
            feetY + this.hitboxHeight * 0.5,
            model.position.z
        );

        return this.hitbox;

    }

    canHit(targetCombat) {

        if (!this.isAlive() || !targetCombat?.isAlive()) {

            return false;

        }

        if (
            this.teamId !== null &&
            this.teamId === targetCombat.teamId
        ) {

            return false;

        }

        const sourceHitbox = this.getHitbox();
        const targetHitbox = targetCombat.getHitbox();

        if (!sourceHitbox || !targetHitbox) {

            return false;

        }

        const verticalReach =
            (sourceHitbox.height + targetHitbox.height) * 0.5;
        const verticalDistance = Math.abs(
            sourceHitbox.center.y - targetHitbox.center.y
        );

        if (verticalDistance > verticalReach) {

            return false;

        }

        this.toTarget.subVectors(
            targetHitbox.center,
            sourceHitbox.center
        );
        this.toTarget.y = 0;

        const maximumDistance =
            sourceHitbox.radius +
            this.attackRange +
            targetHitbox.radius;
        const distanceSquared = this.toTarget.lengthSq();

        if (distanceSquared > maximumDistance * maximumDistance) {

            return false;

        }

        if (distanceSquared <= 0.000001) {

            return true;

        }

        this.toTarget.normalize();
        this.forward.set(
            Math.sin(this.owner.model.rotation.y),
            0,
            Math.cos(this.owner.model.rotation.y)
        );

        const minimumFacingDot = Math.cos(
            THREE.MathUtils.degToRad(this.attackArcDegrees * 0.5)
        );

        return this.forward.dot(this.toTarget) >= minimumFacingDot;

    }

    resolveAttack(targets) {

        const hits = [];

        for (const target of targets) {

            if (!target?.combat || !this.canHit(target.combat)) {

                continue;

            }

            if (target.receiveDamage(this.attackDamage, this.owner)) {

                hits.push(target);

            }

        }

        return hits;

    }

    takeDamage(amount) {

        if (!this.isAlive() || amount <= 0) {

            return false;

        }

        this.health = Math.max(0, this.health - amount);

        return true;

    }

}
