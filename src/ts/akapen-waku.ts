// 赤ペン検品台のワクワク要素: 検品した数・責任サインした数・見つけた指摘の数で、ランク（称号）が上がる。
// 保存データは増やさず、記録（inspections）から計算する。
import { findingCount } from './stats';
import { Inspection } from './types';
import { RankDef, RankState, rankOf } from './wakuwaku';

export const RANKS: RankDef[] = [
  { name: '検品見習い', min: 0 },
  { name: '赤ペン使い', min: 80 },
  { name: '目利きの人', min: 200 },
  { name: '検品の職人', min: 420 },
  { name: '品質の番人', min: 800 },
  { name: '責任の神様', min: 1400 },
];

export const XP_HINT = '検品する +10 / 責任サイン +20 / 指摘を見つける +3';

/** 経験値 = 検品×10 ＋ 責任サイン×20 ＋ 見つけた指摘×3 */
export function computeRank(items: Inspection[]): RankState {
  let xp = 0;
  items.forEach((i) => {
    xp += 10 + findingCount(i) * 3;
    if (i.signature) xp += 20;
  });
  return rankOf(xp, RANKS);
}
