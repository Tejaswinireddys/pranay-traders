// Written by script/photos.py. Do not edit by hand.
import hero480 from "@/assets/photos/hero-480.webp";
import hero960 from "@/assets/photos/hero-960.webp";
import hero1536 from "@/assets/photos/hero-1536.webp";
import galTruck480 from "@/assets/photos/gal_truck-480.webp";
import galTruck960 from "@/assets/photos/gal_truck-960.webp";
import galTruck1536 from "@/assets/photos/gal_truck-1536.webp";
import galWood480 from "@/assets/photos/gal_wood-480.webp";
import galWood960 from "@/assets/photos/gal_wood-960.webp";
import galWood1536 from "@/assets/photos/gal_wood-1536.webp";
import prodBbq480 from "@/assets/photos/prod_bbq-480.webp";
import prodBbq960 from "@/assets/photos/prod_bbq-960.webp";
import prodBbq1536 from "@/assets/photos/prod_bbq-1536.webp";
import prodIndustrial480 from "@/assets/photos/prod_industrial-480.webp";
import prodIndustrial960 from "@/assets/photos/prod_industrial-960.webp";
import prodIndustrial1200 from "@/assets/photos/prod_industrial-1200.webp";
import prodWood480 from "@/assets/photos/prod_wood-480.webp";
import prodWood960 from "@/assets/photos/prod_wood-960.webp";
import prodWood1200 from "@/assets/photos/prod_wood-1200.webp";
import yardPile480 from "@/assets/photos/yard_pile-480.webp";
import yardPile960 from "@/assets/photos/yard_pile-960.webp";
import yardPile1600 from "@/assets/photos/yard_pile-1600.webp";
import yardSackEmptied480 from "@/assets/photos/yard_sack_emptied-480.webp";
import yardSackEmptied848 from "@/assets/photos/yard_sack_emptied-848.webp";
import yardSacksFilled480 from "@/assets/photos/yard_sacks_filled-480.webp";
import yardSacksFilled980 from "@/assets/photos/yard_sacks_filled-980.webp";
import yardSacksOpen480 from "@/assets/photos/yard_sacks_open-480.webp";
import yardSacksOpen848 from "@/assets/photos/yard_sacks_open-848.webp";
import yardSacksOpenWide480 from "@/assets/photos/yard_sacks_open_wide-480.webp";
import yardSacksOpenWide608 from "@/assets/photos/yard_sacks_open_wide-608.webp";

export interface PhotoData {
  width: number;
  height: number;
  /** Smallest first: [width in pixels, address]. */
  files: [number, string][];
  /** A 20-pixel copy, shown until the photo arrives. */
  blur: string;
}

export const PHOTOS = {
  hero: {
    width: 1536,
    height: 1024,
    files: [[480, hero480], [960, hero960], [1536, hero1536]],
    blur:
      "data:image/webp;base64,UklGRnAAAABXRUJQVlA4IGQAAAAwBACdASoUAA0APt1cpkyopSOiMAgBEBuJZQC7ACP7qqVm6SfagB2XXAAA/uwRPBzW9srG8EIgZgOvxmGjaxyzxIlC92uChdLMPX6AXhzCqCRM6ypDvKKRy1w2SCYqIyOMAAAA",
  },
  galTruck: {
    width: 1536,
    height: 1024,
    files: [[480, galTruck480], [960, galTruck960], [1536, galTruck1536]],
    blur:
      "data:image/webp;base64,UklGRo4AAABXRUJQVlA4IIIAAADwAwCdASoUAA0APt1cpkyopSOiMAgBEBuJYwCdACHdfZkj3+nj70AgAP7nr5/MbuueuXZv89Nd9xo/aY0lGCLtWnJqnmvXkIXjN6Yytj9Nv2YCtnYnrMZ5bKf9qgjfVsa4Cndf18zRELfuPKF5og/axcAkp8PgVYMSW/JGiRU68AAA",
  },
  galWood: {
    width: 1536,
    height: 1024,
    files: [[480, galWood480], [960, galWood960], [1536, galWood1536]],
    blur:
      "data:image/webp;base64,UklGRo4AAABXRUJQVlA4IIIAAAAwBACdASoUAA0APt1apkyopSOiMAgBEBuJaACdMoADNgdQ86agxQhy4AAA/VLeKOHKFyo7OTZkM06pt09I646Rk4iyhopLfnbOmzSWo3D4G7KZgzW5LOXqxFhpQcq7Thz9iWoaIpovm2sSFgTNsSG0SLHDoVLK5yNvT0+x0kGN1YAA",
  },
  prodBbq: {
    width: 1536,
    height: 1024,
    files: [[480, prodBbq480], [960, prodBbq960], [1536, prodBbq1536]],
    blur:
      "data:image/webp;base64,UklGRn4AAABXRUJQVlA4IHIAAADwAwCdASoUAA0APt1apkyopSOiMAgBEBuJZgCsMoADTSKDdBtO7SfgAP7ujwISpZsmnNb301oAYOVJepn9UE71aDoMxWv2+dLlt+M8+ZQsm2qdbDiEZ91f0i88wC6yswD916EYAvnXfOUBj8LvAYooAAA=",
  },
  prodIndustrial: {
    width: 1200,
    height: 900,
    files: [[480, prodIndustrial480], [960, prodIndustrial960], [1200, prodIndustrial1200]],
    blur:
      "data:image/webp;base64,UklGRpwAAABXRUJQVlA4IJAAAABwBACdASoUAA8APt1apkyopSOiMAgBEBuJaQAIEDiBb4aYIqlWH8Oial1UgAD2B6Qo6WRhfutt965OYsWkrMMr5xr09PZcwEHHiGWiqDIZaZKhDCIS+sZ+PhlfrJQC4KokL+248BGEH8XqOzE3hZCKj710fNxB4QTfe9ep2weDMU6OSx31CIL8bHEDIlh5AAA=",
  },
  prodWood: {
    width: 1200,
    height: 900,
    files: [[480, prodWood480], [960, prodWood960], [1200, prodWood1200]],
    blur:
      "data:image/webp;base64,UklGRqwAAABXRUJQVlA4IKAAAAAwBACdASoUAA8APt1apkyopSOiMAgBEBuJaQAOcDcBbvrsl5lKvHO8ZAAA/qV0Dhh9OZnP///ugOhTCOcSv+N36fz2NsrZBJpwXAYtPASPBzEyBodVAo4kAF8zudOhcBfD1mRYeAki3ifm65lTxpscRN4Qa0wr5S8NgRx8y6zTTAKIg0v5r3a96lUY0dODUGais0VKTFcHw06yJcccYAAA",
  },
  yardPile: {
    width: 1600,
    height: 1054,
    files: [[480, yardPile480], [960, yardPile960], [1600, yardPile1600]],
    blur:
      "data:image/webp;base64,UklGRp4AAABXRUJQVlA4IJIAAADwAwCdASoUAA0APt1cpkyopSOiMAgBEBuJQBYjYAKwTVeCvHzbVoVYAPylQGw5akfMy3ZOK0cfm9bZ8j14aUc2pdRFTjWUNwPTOlLaKua1p+0NB/LhWZNiJcesOZHFdxrFaeFuQX8SDdOPsCrdeUz8NFvRBJ1BJo8itR13AWKBdB50b5oNkz/0TpwYwCs77wAAAA==",
  },
  yardSackEmptied: {
    width: 848,
    height: 478,
    files: [[480, yardSackEmptied480], [848, yardSackEmptied848]],
    blur:
      "data:image/webp;base64,UklGRpAAAABXRUJQVlA4IIQAAADQAwCdASoUAAsAPt1apkyopSOiMAgBEBuJQBOgA+vgsoCbuND4NGgA/pOaGsPvxQPB7JEO3WP92JKd5Hz4L1PFiRhloNS6WAYx0FW315/Q+vM6CcbUhZ3n2eFd6vksDhcxP3Iv2t0egD9tx5om5ESvICX7W++9r1/LYfRE8FQdiGhB7AA=",
  },
  yardSacksFilled: {
    width: 980,
    height: 735,
    files: [[480, yardSacksFilled480], [980, yardSacksFilled980]],
    blur:
      "data:image/webp;base64,UklGRoYAAABXRUJQVlA4IHoAAADwAwCdASoUAA8APt1apkyopSOiMAgBEBuJZQCdAB09I84ul/FToeEAAP6OGiQe5WU6EIZpxUk7yLPLmRbMj1WdJ2/fBpXMslg/fZc8jspfbGPEZFGc7LRVXMmm/fmc1ZkVyYgubp02DU8jaMbOUS1ANjYw1OloqYAAAA==",
  },
  yardSacksOpen: {
    width: 848,
    height: 478,
    files: [[480, yardSacksOpen480], [848, yardSacksOpen848]],
    blur:
      "data:image/webp;base64,UklGRpgAAABXRUJQVlA4IIwAAADQAwCdASoUAAsAPt1apkyopSOiMAgBEBuJYgCdAYvqfsnzzIn+GaAA/NhbPlbVqEoAAxvgQt84gWJ7uISW1xY3+pT1K/FDH4gCezHg/7qYx/A5c0oh54PYQ1T5LJxn3fFXCKTZU894PPBW8t4MuLLYVMql9zSzaVkNb/mXvRdpoBpUikzwMawkUYAAAA==",
  },
  yardSacksOpenWide: {
    width: 608,
    height: 456,
    files: [[480, yardSacksOpenWide480], [608, yardSacksOpenWide608]],
    blur:
      "data:image/webp;base64,UklGRqIAAABXRUJQVlA4IJYAAAAQBACdASoUAA8APt1apkyopSOiMAgBEBuJQBdgMXwRnmhNA5CKSzt5GAD5dhxewP3OkiqidF1RCmGk69BaGs2brX49VRdFHPhK9fR3m5Y0jqyT0XxLTIgDCLP4OuZJE/72liHV0e062tQl+L2n5ftXrAxW9aC+KkMQ1b1YCrwG62m5YmfvzcBJ8ePKmNa9XAPsnnNAAAA=",
  },
} satisfies Record<string, PhotoData>;

/** Preview of the first frame of the scroll-to-pour clip. */
export const SACK_BLUR =
  "data:image/webp;base64,UklGRtYAAABXRUJQVlA4IMoAAABQBgCdASoUACQAPt1ep02opSOiKrgN+RAbiWUAsOwIbzN30OAQH91RLti3CNsDDkNLALY+zltVELcW4AD+fFoObu8WTqaI076fZZg8Y5o5yaBo+s1kPJvCOKnyK4D3DCe/dvH33VcGtB+lBbYCYvr7PnuhIFGONlzCUMVgqb9AxV7X1p4XnI2gGaG5YoogrRqc/Dwj19L56NwIZ5gj1tsTzcTtpPSBu9lpf474Tpdt+/bwoWP2YP5hZ7U8Ko54YandhbgVyodVo5AA";
