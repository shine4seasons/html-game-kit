import * as THREE from "three";

export class WorldHealthBar {

    constructor(scene, player) {

        this.scene = scene;
        this.player = player;
        this.lastHealth = null;
        this.lastMaxHealth = null;

        this.canvas = document.createElement("canvas");
        this.canvas.width = 512;
        this.canvas.height = 112;

        this.context = this.canvas.getContext("2d");
        this.texture = new THREE.CanvasTexture(this.canvas);
        this.texture.colorSpace = THREE.SRGBColorSpace;
        this.texture.minFilter = THREE.LinearFilter;

        this.material = new THREE.SpriteMaterial({
            map: this.texture,
            transparent: true,
            depthTest: false,
            depthWrite: false
        });

        this.sprite = new THREE.Sprite(this.material);
        this.sprite.name = "enemy-health-bar";
        this.sprite.scale.set(2.6, 0.57, 1);
        this.sprite.renderOrder = 1000;
        this.sprite.frustumCulled = false;

        this.scene.add(this.sprite);

        this.update();

    }

    update() {

        const model = this.player?.model;
        const combat = this.player?.combat;

        if (!model || !combat || !combat.isAlive()) {

            this.sprite.visible = false;
            return;

        }

        this.sprite.visible = true;

        const feetY = model.position.y - this.player.groundOffset;

        this.sprite.position.set(
            model.position.x,
            feetY + combat.hitboxHeight + 0.48,
            model.position.z
        );

        if (
            combat.health === this.lastHealth &&
            combat.maxHealth === this.lastMaxHealth
        ) {

            return;

        }

        this.lastHealth = combat.health;
        this.lastMaxHealth = combat.maxHealth;
        this.#draw();

    }

    destroy() {

        this.sprite.removeFromParent();
        this.material.dispose();
        this.texture.dispose();

    }

    #draw() {

        const context = this.context;
        const combat = this.player.combat;
        const ratio = combat.maxHealth > 0
            ? Math.max(0, Math.min(1, combat.health / combat.maxHealth))
            : 0;

        context.clearRect(0, 0, this.canvas.width, this.canvas.height);

        context.font = "700 29px system-ui, sans-serif";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillStyle = "rgba(255, 255, 255, 0.96)";
        context.strokeStyle = "rgba(0, 0, 0, 0.72)";
        context.lineWidth = 6;
        context.strokeText("ENEMY", 256, 22);
        context.fillText("ENEMY", 256, 22);

        this.#roundedRect(20, 48, 472, 46, 12);
        context.fillStyle = "rgba(16, 20, 24, 0.9)";
        context.fill();

        if (ratio > 0) {

            this.#roundedRect(28, 56, 456 * ratio, 30, 7);
            context.fillStyle = ratio <= 0.3
                ? "#ef4444"
                : ratio <= 0.6
                    ? "#f59e0b"
                    : "#22c55e";
            context.fill();

        }

        context.strokeStyle = "rgba(255, 255, 255, 0.9)";
        context.lineWidth = 4;
        this.#roundedRect(20, 48, 472, 46, 12);
        context.stroke();

        this.texture.needsUpdate = true;

    }

    #roundedRect(x, y, width, height, radius) {

        const context = this.context;
        const clampedRadius = Math.min(radius, width * 0.5, height * 0.5);

        context.beginPath();
        context.moveTo(x + clampedRadius, y);
        context.lineTo(x + width - clampedRadius, y);
        context.quadraticCurveTo(x + width, y, x + width, y + clampedRadius);
        context.lineTo(x + width, y + height - clampedRadius);
        context.quadraticCurveTo(x + width, y + height, x + width - clampedRadius, y + height);
        context.lineTo(x + clampedRadius, y + height);
        context.quadraticCurveTo(x, y + height, x, y + height - clampedRadius);
        context.lineTo(x, y + clampedRadius);
        context.quadraticCurveTo(x, y, x + clampedRadius, y);
        context.closePath();

    }

}
