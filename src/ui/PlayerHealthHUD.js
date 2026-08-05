export class PlayerHealthHUD {

    constructor(player) {

        this.player = player;
        this.lastHealth = null;
        this.lastMaxHealth = null;

        this.root = document.createElement("div");
        this.root.className = "player-health-hud";
        this.root.innerHTML = `
            <div class="player-health-header">
                <span>PLAYER</span>
                <output>100 / 100</output>
            </div>
            <div class="player-health-track">
                <div class="player-health-fill"></div>
            </div>
        `;

        document.body.appendChild(this.root);

        this.output = this.root.querySelector("output");
        this.fill = this.root.querySelector(".player-health-fill");

        this.update();

    }

    update() {

        const combat = this.player?.combat;

        if (!combat) {

            this.root.hidden = true;
            return;

        }

        this.root.hidden = false;

        if (
            combat.health === this.lastHealth &&
            combat.maxHealth === this.lastMaxHealth
        ) {

            return;

        }

        this.lastHealth = combat.health;
        this.lastMaxHealth = combat.maxHealth;

        const ratio = combat.maxHealth > 0
            ? Math.max(0, Math.min(1, combat.health / combat.maxHealth))
            : 0;

        this.output.textContent =
            `${Math.ceil(combat.health)} / ${combat.maxHealth}`;
        this.fill.style.transform = `scaleX(${ratio})`;
        this.fill.dataset.level = ratio <= 0.3
            ? "critical"
            : ratio <= 0.6
                ? "warning"
                : "healthy";

    }

    destroy() {

        this.root.remove();

    }

}
