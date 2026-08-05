/**
 * ============================================================
 * Save Manager
 * ============================================================
 */

const STORAGE_KEY = "html5_game_template";

export class SaveManager {

    static load() {

        const data = localStorage.getItem(STORAGE_KEY);

        if (!data) {

            return {};

        }

        return JSON.parse(data);

    }

    static save(object) {

        localStorage.setItem(

            STORAGE_KEY,

            JSON.stringify(object)

        );

    }

}