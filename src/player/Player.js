import { PlayerMovement } from "./PlayerMovement.js";
import { PlayerAnimator } from "./PlayerAnimator.js";
import { PlayerStateMachine } from "./PlayerStateMachine.js";
import { PlayerCombat } from "./PlayerCombat.js";
import { PLAYER_STATE } from "./PlayerState.js";
import { PLAYER_ANIMATION } from "./PlayerAnimation.js";
import * as THREE from "three";
import { AUDIO_CONFIG } from "../config/AudioConfig.js";
import {
    COMBAT_CONFIG,
    PLAYER_CONFIG
} from "../config/GameConfig.js";

/**
 * ============================================================
 * Player
 * ------------------------------------------------------------
 * Main player controller.
 *
 * This class combines smaller player systems together.
 *
 * It should remain small and readable.
 * ============================================================
 */

export class Player {

    /**
     * @param {THREE.Object3D} model
     */
    constructor(
        model,
        animations = [],
        animationNames = null,
        options = {}
    ) {

        this.stateMachine = new PlayerStateMachine();

        this.movement = null;

        this.animator = new PlayerAnimator();

        this.mixer = null;

        this.model = null;

        this.groundCollider = null;

        this.groundSampler = null;

        this.groundSurfaceSample = {
            height: 0,
            slopeAngle: 0
        };

        this.sampledGroundPoint = new THREE.Vector3();

        this.sampledGroundHit = {
            point: this.sampledGroundPoint,
            slopeAngle: 0
        };

        this.collisionManager = null;

        this.audioManager = null;

        this.environmentCollisionBlocked = false;

        this.groundOffset = 0.5;

        this.groundRaycaster = new THREE.Raycaster();

        this.groundRayOrigin = new THREE.Vector3();

        this.groundRayDirection = new THREE.Vector3(0, -1, 0);

        this.groundNormal = new THREE.Vector3(0, 1, 0);

        this.upDirection = new THREE.Vector3(0, 1, 0);

        this.groundNormalMatrix = new THREE.Matrix3();

        this.groundSlopeAngle = 0;

        this.movementBlocked = false;

        this.velocityY = 0;

        this.isGrounded = true;

        this.landingTimer = 0;

        this.actionLockTimer = 0;

        this.footstepTimer = 0;

        this.zeroMovementDirection = new THREE.Vector3();

        this.rollDirection = new THREE.Vector3();

        this.attackTargets = [];

        this.attackImpactTimer = 0;

        this.attackResolved = true;
        this.rollDirection.set(0, 0, 0);

        this.combat = new PlayerCombat(
            this,
            options.combat
        );

        this.setModel(model, animations, animationNames);

    }

    /**
     * Attach a new model and optional animation clips.
     *
     * @param {THREE.Object3D} model
     * @param {Array<THREE.AnimationClip>} animations
     * @param {Record<string, string[]>} animationNames
     */
    setModel(model, animations = [], animationNames = null) {

        this.model = model;

        this.movement = new PlayerMovement(model);

        this.refreshGroundOffset();

        this.mixer = animations.length > 0
            ? new THREE.AnimationMixer(model)
            : null;

        this.animator = new PlayerAnimator(this.mixer);

        if (this.mixer) {

            this.#registerAnimations(animations, animationNames);

        }

    }

    /**
     * Set ground collider used to keep the player on the floor.
     *
     * @param {THREE.Object3D} ground
     */
    setGroundCollider(ground) {

        this.groundCollider = ground;
        this.groundSampler = ground?.userData?.sampleSurface ?? null;

    }

    setCollisionManager(collisionManager) {

        this.collisionManager = collisionManager;

    }

    setAudioManager(audioManager) {

        this.audioManager = audioManager;

    }

    setAttackTargets(targets) {

        this.attackTargets = targets ?? [];

    }

    isActionLocked() {

        return this.actionLockTimer > 0;

    }

    isDead() {

        return !this.combat.isAlive();

    }

    requestAttack() {

        if (
            this.isDead() ||
            !this.isGrounded ||
            this.actionLockTimer > 0
        ) {

            return false;

        }

        this.stateMachine.set(PLAYER_STATE.ATTACK);
        this.animator.play(PLAYER_ANIMATION.ATTACK, 0.05);
        this.actionLockTimer = PLAYER_CONFIG.attackDuration;
        this.attackImpactTimer = COMBAT_CONFIG.attackImpactTime;
        this.attackResolved = false;
        this.footstepTimer = 0;

        this.#playSound("attack");

        return true;

    }

    receiveDamage(amount, source = null) {

        if (!this.combat.takeDamage(amount)) {

            return false;

        }

        this.attackImpactTimer = 0;
        this.attackResolved = true;
        this.landingTimer = 0;
        this.footstepTimer = 0;

        if (this.isDead()) {

            this.actionLockTimer = 0;
            this.stateMachine.set(PLAYER_STATE.DEAD);
            this.animator.play(PLAYER_ANIMATION.DEATH, 0.08);
            this.#playSound("death");

            return true;

        }

        this.actionLockTimer = COMBAT_CONFIG.hitDuration;
        this.stateMachine.set(PLAYER_STATE.HIT);
        this.animator.play(PLAYER_ANIMATION.HIT, 0.05);
        this.#playSound("hit");

        return true;

    }

    /**
     * Recalculate the distance between the model origin and its feet.
     */
    refreshGroundOffset() {

        if (!this.model) {

            return;

        }

        this.model.updateWorldMatrix(true, true);

        const bounds = new THREE.Box3().setFromObject(this.model);

        if (bounds.isEmpty()) {

            return;

        }

        const offset = this.model.position.y - bounds.min.y;

        if (Number.isFinite(offset)) {

            // A model pivot can be above or below its feet.
            // Negative offsets are valid and must not fall back to 0.5.
            this.groundOffset = offset;

        }

    }

    /**
     * Place the player directly on the terrain below its current X/Z.
     */
    snapToGround() {

        if (!this.groundCollider || !this.model) {

            return false;

        }

        const rayOriginY = Math.max(this.model.position.y + 100, 100);
        const groundHit = this.#findGroundHit(rayOriginY);

        if (!groundHit) {

            this.isGrounded = false;
            return false;

        }

        this.groundSlopeAngle = this.#getSlopeAngle(groundHit);
        this.model.position.y = groundHit.point.y + this.groundOffset;
        this.velocityY = 0;
        this.isGrounded =
            this.groundSlopeAngle <= PLAYER_CONFIG.maxSlopeAngle;

        return this.isGrounded;

    }

    /**
     * Reset movement and place the player at a spawn position.
     *
     * @param {THREE.Vector3} position
     */
    respawn(position) {

        if (!this.model) {

            return false;

        }

        this.model.position.copy(position);

        this.velocityY = 0;
        this.isGrounded = false;
        this.landingTimer = 0;
        this.actionLockTimer = 0;
        this.footstepTimer = 0;
        this.attackImpactTimer = 0;
        this.attackResolved = true;
        this.groundSlopeAngle = 0;
        this.movementBlocked = false;
        this.environmentCollisionBlocked = false;

        this.combat.reset();

        this.stateMachine.set(PLAYER_STATE.IDLE);
        this.animator.play(
            PLAYER_ANIMATION.IDLE,
            PLAYER_CONFIG.respawnAnimationFadeDuration
        );

        return this.snapToGround();

    }

    /**
     * Update player.
     *
     * @param {Object} command
     * @param {number} delta
     */
    update(command, delta) {

        if (!this.model || !this.movement) {

            return;

        }

        if (this.isDead()) {

            this.animator.update(delta);
            return;

        }

        const direction = command.moveDirection;

        const sprint = command.sprint;
        const jumpPressed = command.jumpPressed;
        const attackPressed = command.attackPressed;
        const rollPressed = command.rollPressed;

        if (attackPressed) {

            this.requestAttack();

        } else if (
            rollPressed &&
            this.isGrounded &&
            this.actionLockTimer <= 0
        ) {

            if (direction.lengthSq() > 0) {

                this.rollDirection.copy(direction).normalize();

            } else {

                this.rollDirection.set(
                    Math.sin(this.model.rotation.y),
                    0,
                    Math.cos(this.model.rotation.y)
                );

            }

            this.stateMachine.set(PLAYER_STATE.ROLL);
            this.animator.play(PLAYER_ANIMATION.ROLL, 0.05);
            this.actionLockTimer = PLAYER_CONFIG.rollDuration;
            this.footstepTimer = 0;
            this.#playSound("roll");

        }

        if (jumpPressed && this.isGrounded && this.actionLockTimer <= 0) {

            this.velocityY = PLAYER_CONFIG.jumpForce;
            this.isGrounded = false;
            this.footstepTimer = 0;
            this.stateMachine.set(PLAYER_STATE.JUMP);
            this.animator.play(PLAYER_ANIMATION.JUMP);
            this.#playSound("jump");

        }

        const previousX = this.model.position.x;
        const previousZ = this.model.position.z;

        const rolling =
            this.actionLockTimer > 0 &&
            this.stateMachine.is(PLAYER_STATE.ROLL);
        const movementDirection = rolling
            ? this.rollDirection
            : this.actionLockTimer > 0
                ? this.zeroMovementDirection
                : direction;

        this.movement.update(
            movementDirection,
            delta,
            sprint,
            rolling ? PLAYER_CONFIG.rollSpeed : null
        );

        this.#resolveEnvironmentCollisions(previousX, previousZ);
        this.#preventUnwalkableClimb(previousX, previousZ);

        this.velocityY -= PLAYER_CONFIG.gravity * delta;
        this.model.position.y += this.velocityY * delta;

        this.#updateAttack(delta);

        if (this.actionLockTimer > 0) {

            this.actionLockTimer -= delta;

        }

        const wasGrounded = this.isGrounded;

        this.#resolveGroundCollision();

        const moving = direction.x !== 0 || direction.z !== 0;
        const isFalling = !this.isGrounded && this.velocityY <= PLAYER_CONFIG.fallAnimationVelocityThreshold;
        const justLanded = !wasGrounded && this.isGrounded;

        if (this.actionLockTimer > 0 && this.isGrounded) {

            if (
                this.stateMachine.is(PLAYER_STATE.ATTACK) ||
                this.stateMachine.is(PLAYER_STATE.HIT) ||
                this.stateMachine.is(PLAYER_STATE.ROLL)
            ) {

                this.animator.update(delta);
                return;

            }

        }

        if (!this.isGrounded) {

            this.landingTimer = 0;

            if (isFalling) {

                this.stateMachine.set(PLAYER_STATE.FALL);
                this.animator.play(PLAYER_ANIMATION.FALL);

            } else {

                this.stateMachine.set(PLAYER_STATE.JUMP);
                this.animator.play(PLAYER_ANIMATION.JUMP);

            }

        } else if (justLanded) {

            this.landingTimer = 0.22;
            this.stateMachine.set(PLAYER_STATE.LAND);
            this.animator.play(PLAYER_ANIMATION.LAND, 0.05);
            this.#playSound("land");

        } else if (this.landingTimer > 0) {

            this.landingTimer -= delta;

            if (this.landingTimer <= 0) {

                this.landingTimer = 0;

                if (!moving) {

                    this.stateMachine.set(PLAYER_STATE.IDLE);
                    this.animator.play(PLAYER_ANIMATION.IDLE);

                } else if (sprint) {

                    this.stateMachine.set(PLAYER_STATE.RUN);
                    this.animator.play(PLAYER_ANIMATION.RUN);

                } else {

                    this.stateMachine.set(PLAYER_STATE.WALK);
                    this.animator.play(PLAYER_ANIMATION.WALK);

                }

            }

        } else if (this.isGrounded) {

            if (!moving) {

                this.stateMachine.set(PLAYER_STATE.IDLE);
                this.animator.play(PLAYER_ANIMATION.IDLE);

            } else if (sprint) {

                this.stateMachine.set(PLAYER_STATE.RUN);
                this.animator.play(PLAYER_ANIMATION.RUN);

            } else {

                this.stateMachine.set(PLAYER_STATE.WALK);
                this.animator.play(PLAYER_ANIMATION.WALK);

            }
        }

        this.#updateFootsteps(moving, sprint, delta);
        this.animator.update(delta);

    }

    getDebugInfo() {

        const position = this.model?.position ?? new THREE.Vector3();

        return {
            x: position.x,
            y: position.y,
            z: position.z,
            velocityY: this.velocityY,
            isGrounded: this.isGrounded,
            state: this.stateMachine.current,
            animation: this.animator.currentAction ?? "none",
            landingTimer: this.landingTimer,
            groundSlopeAngle: this.groundSlopeAngle,
            movementBlocked: this.movementBlocked,
            environmentCollisionBlocked: this.environmentCollisionBlocked,
            health: this.combat.health,
            maxHealth: this.combat.maxHealth,
            attackRange: this.combat.attackRange,
            hitboxRadius: this.combat.hitboxRadius
        };

    }

    #resolveEnvironmentCollisions(previousX, previousZ) {

        if (!this.collisionManager || !this.model) {

            this.environmentCollisionBlocked = false;
            return;

        }

        this.environmentCollisionBlocked =
            this.collisionManager.resolvePlayer({
                position: this.model.position,
                previousX,
                previousZ,
                groundOffset: this.groundOffset
            });

    }

    #updateAttack(delta) {

        if (this.attackResolved) {

            return;

        }

        this.attackImpactTimer -= delta;

        if (this.attackImpactTimer > 0) {

            return;

        }

        this.attackResolved = true;
        this.combat.resolveAttack(this.attackTargets);

    }

    #updateFootsteps(moving, sprint, delta) {

        if (
            !moving ||
            !this.isGrounded ||
            this.actionLockTimer > 0 ||
            this.landingTimer > 0
        ) {

            this.footstepTimer = 0;
            return;

        }

        this.footstepTimer -= delta;

        if (this.footstepTimer > 0) {

            return;

        }

        this.#playSound("footstep");
        this.footstepTimer = sprint
            ? AUDIO_CONFIG.footstepRunInterval
            : AUDIO_CONFIG.footstepWalkInterval;

    }

    #playSound(name) {

        this.audioManager?.play(name);

    }

    #preventUnwalkableClimb(previousX, previousZ) {

        this.movementBlocked = false;

        if (!this.isGrounded || !this.groundCollider || !this.model) {

            return;

        }

        const movementX = this.model.position.x - previousX;
        const movementZ = this.model.position.z - previousZ;

        if (movementX * movementX + movementZ * movementZ < 0.000001) {

            return;

        }

        const rayOriginY = Math.max(this.model.position.y + 100, 100);
        const groundHit = this.#findGroundHit(rayOriginY);

        if (!groundHit) {

            return;

        }

        const slopeAngle = this.#getSlopeAngle(groundHit);
        const desiredY = groundHit.point.y + this.groundOffset;
        const heightIncrease = desiredY - this.model.position.y;
        const stepTooHigh =
            heightIncrease > PLAYER_CONFIG.maxStepHeight;
        const slopeTooSteep =
            heightIncrease > 0.01 &&
            slopeAngle > PLAYER_CONFIG.maxSlopeAngle;

        if (!stepTooHigh && !slopeTooSteep) {

            return;

        }

        this.model.position.x = previousX;
        this.model.position.z = previousZ;
        this.movementBlocked = true;

    }

    #resolveGroundCollision() {

        if (!this.groundCollider || !this.model) {

            return;

        }

        const groundHit = this.#findGroundHit(
            this.model.position.y + Math.max(5, this.groundOffset + 2)
        );

        if (!groundHit) {

            this.isGrounded = false;
            return;

        }

        this.groundSlopeAngle = this.#getSlopeAngle(groundHit);

        if (this.groundSlopeAngle > PLAYER_CONFIG.maxSlopeAngle) {

            this.isGrounded = false;
            return;

        }

        const desiredY = groundHit.point.y + this.groundOffset;
        const distanceToGround = this.model.position.y - desiredY;
        const canFollowSlope =
            this.isGrounded &&
            distanceToGround <= PLAYER_CONFIG.groundSnapDistance;
        const canLand =
            !this.isGrounded &&
            distanceToGround <= 0;

        if (this.velocityY <= 0 && (canFollowSlope || canLand)) {

            this.model.position.y = desiredY;
            this.velocityY = 0;
            this.isGrounded = true;

            return;

        }

        this.isGrounded = false;

    }

    #findGroundHit(originY) {

        if (this.groundSampler) {

            const sample = this.groundSampler(
                this.model.position.x,
                this.model.position.z,
                this.groundSurfaceSample
            );

            if (!sample) {

                return null;

            }

            this.sampledGroundPoint.set(
                this.model.position.x,
                sample.height,
                this.model.position.z
            );
            this.sampledGroundHit.slopeAngle = sample.slopeAngle;

            return this.sampledGroundHit;

        }

        this.groundRayOrigin.set(
            this.model.position.x,
            originY,
            this.model.position.z
        );

        this.groundRaycaster.set(
            this.groundRayOrigin,
            this.groundRayDirection
        );

        const hits = this.groundRaycaster.intersectObject(
            this.groundCollider,
            true
        );

        return hits[0] ?? null;

    }

    #getSlopeAngle(groundHit) {

        if (Number.isFinite(groundHit.slopeAngle)) {

            return groundHit.slopeAngle;

        }

        if (!groundHit.face) {

            return 0;

        }

        this.groundNormalMatrix.getNormalMatrix(
            groundHit.object.matrixWorld
        );

        this.groundNormal
            .copy(groundHit.face.normal)
            .applyNormalMatrix(this.groundNormalMatrix)
            .normalize();

        const upDot = Math.max(
            -1,
            Math.min(1, this.groundNormal.dot(this.upDirection))
        );

        return Math.acos(upDot) * 180 / Math.PI;

    }

    /**
     * Bind animation clips to player states.
     *
     * @param {Array<THREE.AnimationClip>} animations
     * @param {Record<string, string[]>} animationNames
     */
    #registerAnimations(animations, animationNames) {

        const lookup = new Map(
            animations.map(animation => [animation.name, animation])
        );

        const resolveClip = (stateName, fallbackNames) => {

            const names = animationNames?.[stateName] ?? fallbackNames;

            for (const name of names) {

                const clip = lookup.get(name);

                if (clip) {

                    return clip;

                }

            }

            return null;

        };

        const clips = animations.slice(0, 5);
        const idle = resolveClip("idle", [PLAYER_ANIMATION.IDLE]) ?? clips[0] ?? null;
        const walk = resolveClip("walk", [PLAYER_ANIMATION.WALK]) ?? clips[1] ?? idle;
        const run = resolveClip("run", [PLAYER_ANIMATION.RUN]) ?? clips[2] ?? walk;
        const jump = resolveClip("jump", [PLAYER_ANIMATION.JUMP]) ?? clips[3] ?? run;
        const fall = resolveClip("fall", [PLAYER_ANIMATION.FALL, "Falling", "falling"]) ?? clips[4] ?? jump;

        if (idle) {

            this.animator.register(PLAYER_ANIMATION.IDLE, this.mixer.clipAction(idle));

        }

        if (walk) {

            this.animator.register(PLAYER_ANIMATION.WALK, this.mixer.clipAction(walk));

        }

        if (run) {

            this.animator.register(PLAYER_ANIMATION.RUN, this.mixer.clipAction(run));

        }

        if (jump) {

            const jumpAction = this.mixer.clipAction(jump);
            jumpAction.setLoop(THREE.LoopOnce, 1);
            jumpAction.clampWhenFinished = true;
            this.animator.register(PLAYER_ANIMATION.JUMP, jumpAction);

        }

        if (fall) {

            this.animator.register(PLAYER_ANIMATION.FALL, this.mixer.clipAction(fall));

        }

        const hit = resolveClip("hit", [PLAYER_ANIMATION.HIT, "Hit", "hit"]) ?? clips[5] ?? null;
        const configuredAttack = resolveClip(
            "attack",
            [PLAYER_ANIMATION.ATTACK, "Attack", "attack"]
        );
        const attack = configuredAttack ?? hit?.clone() ?? null;
        const roll = resolveClip("roll", [PLAYER_ANIMATION.ROLL, "Roll", "roll"]) ?? clips[6] ?? null;

        if (attack) {

            if (!configuredAttack) {

                attack.name = `${hit.name}:AttackFallback`;

            }

            const attackAction = this.mixer.clipAction(attack);
            attackAction.setLoop(THREE.LoopOnce, 1);
            attackAction.clampWhenFinished = true;
            this.animator.register(PLAYER_ANIMATION.ATTACK, attackAction);

        }

        if (hit) {

            const hitAction = this.mixer.clipAction(hit);
            hitAction.setLoop(THREE.LoopOnce, 1);
            hitAction.clampWhenFinished = true;
            this.animator.register(PLAYER_ANIMATION.HIT, hitAction);

        }

        if (roll) {

            const rollAction = this.mixer.clipAction(roll);
            rollAction.setLoop(THREE.LoopOnce, 1);
            rollAction.clampWhenFinished = true;
            this.animator.register(PLAYER_ANIMATION.ROLL, rollAction);

        }

        const land = resolveClip("land", [PLAYER_ANIMATION.LAND, "Land", "landing"]);

        if (land) {

            const landAction = this.mixer.clipAction(land);
            landAction.setLoop(THREE.LoopOnce, 1);
            landAction.clampWhenFinished = true;
            this.animator.register(PLAYER_ANIMATION.LAND, landAction);

        }

        const death = resolveClip(
            "death",
            [PLAYER_ANIMATION.DEATH, "Death", "death"]
        );

        if (death) {

            const deathAction = this.mixer.clipAction(death);
            deathAction.setLoop(THREE.LoopOnce, 1);
            deathAction.clampWhenFinished = true;
            this.animator.register(PLAYER_ANIMATION.DEATH, deathAction);

        }

    }

}
