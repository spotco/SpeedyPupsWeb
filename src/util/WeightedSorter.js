import { arr_shuffle, int_random } from './Common.js';

export class WeightedSorter {
    constructor() {
        this.buckets = new Map();
        this.bucket_indexes = new Map();
    }

    static cons_vals(vals, use) {
        return new WeightedSorter().cons_vals(vals, use);
    }

    cons_vals(vals, use) {
        this.buckets = new Map();
        this.bucket_indexes = new Map();

        for (const key of use) {
            const bucket = [];
            this.buckets.set(key, bucket);
            this.bucket_indexes.set(key, 0);

            const lvl_to_dif = vals[key];
            if (lvl_to_dif) {
                for (const lvlname of Object.keys(lvl_to_dif)) {
                    bucket.push(lvlname);
                }

                arr_shuffle(bucket);

                bucket.sort((a, b) => {
                    const va = lvl_to_dif[a];
                    const vb = lvl_to_dif[b];
                    if (va < vb) return -1;
                    if (va > vb) return 1;
                    return 0;
                });

                this.somewhat_shuffle(bucket);
            }
        }
        return this;
    }

    somewhat_shuffle(tar) {
        for (let i = 0; i < tar.length - 1; i++) {
            if (int_random(0, 2)) {
                const a = tar[i];
                tar[i] = tar[i + 1];
                tar[i + 1] = a;
            }
        }
    }

    get_from_bucket(key) {
        const tar_bucket = this.buckets.get(key);
        if (!tar_bucket || tar_bucket.length === 0) {
            console.warn(`WeightedSorter: bucket for ${key} is null or empty`);
            return '';
        }
        let tar_ind = this.bucket_indexes.get(key) || 0;
        const rtv = tar_bucket[tar_ind];
        tar_ind = tar_ind + 1 >= tar_bucket.length ? 0 : tar_ind + 1;
        this.bucket_indexes.set(key, tar_ind);
        return rtv;
    }
}
