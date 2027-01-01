// The two symbols: a star for things made with AI, and a hand for things made without it.
import { C, Grid } from './grid.mjs';
import { SPARK, HAND } from './icons.mjs';

export const MARKS = { ai: SPARK, hand: HAND };

/** The same, small enough for a list or a label. */
export const TINY = {
  ai: new Grid(9, 9).typed(1, 1, '...a.../...a.../..awa../bbwwwbb/..cwc../...c.../...c...', { a: C.rose, b: C.plum, c: C.sky, w: C.white }).edge(),
  hand: new Grid(9, 9).typed(0, 0, '..kk...../.kwwk..../.kwwkkk../.kwwwwwk./kkwwwwwwk/kwwwwwwwk/.kwwwwwwk/..kwwwwk./..kkkkkk.', { k: C.black, w: C.white }),
};
