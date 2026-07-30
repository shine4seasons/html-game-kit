/**
 * ============================================================
 * Loading Screen
 * ============================================================
 */

export class LoadingScreen {

    constructor() {

        this.root = document.createElement("div");

        this.root.className = "loading-screen";

        this.root.innerHTML = `

            <div class="loading-text">

                Loading...

            </div>

        `;

        document.body.appendChild(this.root);

    }

    hide() {

        this.root.remove();

    }

}