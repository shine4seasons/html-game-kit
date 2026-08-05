/**
 * Random helpers.
 */

export class Random {

    static range(min, max) {

        return min + Math.random() * (max - min);

    }

    static int(min, max) {

        return Math.floor(

            this.range(min, max + 1)

        );

    }

    static choice(array) {

        return array[

            this.int(0, array.length - 1)

        ];

    }

}