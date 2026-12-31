/* =========================================================
 * data_blocks.js — ブロック定義・家具・バイオーム設定
 * ========================================================= */

window.KURORIA_BLOCKS = {
  // ブロックID定数
  ID: {
    AIR: 0,
    GRASS: 1,
    DIRT: 2,
    STONE: 3,
    WOOD: 4,
    LEAF: 5,
    BRICK: 6,
    TORCH: 7,
    ORE_GOLD: 8,
    ORE_CRYSTAL: 9,
    BALL: 10,
    SAND: 11,
    WATER: 12,
    DESK: 13,
    CHAIR: 14,
    FLASK_LAMP: 15
  },

  // 各ブロックの物理・見た目・光源設定
  INFO: {
    0:  { name: '空気',         solid: false, color: null },
    1:  { name: '芝生',         solid: true,  color: '#4f9d3a', top: '#70c84b', drop: 2 },
    2:  { name: '土',           solid: true,  color: '#7c5333', shade: '#634025', drop: 2 },
    3:  { name: '石',           solid: true,  color: '#6e7685', shade: '#555c69', drop: 3 },
    4:  { name: '木材',         solid: true,  color: '#9c6b3b', shade: '#7d532b', drop: 4 },
    5:  { name: '葉っぱ',       solid: false, color: '#2f7d32', shade: '#236126', drop: 5 },
    6:  { name: 'レンガ',       solid: true,  color: '#b55242', shade: '#8a392c', drop: 6 },
    7:  { name: 'たいまつ',     solid: false, color: '#ffcf40', light: 110, lightColor: 'rgba(255, 200, 70, 0.35)', drop: 7 },
    8:  { name: '金鉱石',       solid: true,  color: '#6e7685', ore: '#ffd43b', drop: 8 },
    9:  { name: '結晶鉱石',     solid: true,  color: '#5a6270', ore: '#38bdf8', drop: 9 },
    10: { name: 'バレーボール', solid: true,  color: '#f8fafc', ball: true, drop: 10 },
    11: { name: '砂',           solid: true,  color: '#e5c67b', shade: '#caa453', drop: 11 },
    12: { name: '水',           solid: false, color: 'rgba(34, 150, 243, 0.62)', liquid: true, drop: null },
    13: { name: '机',           solid: false, color: '#9c6b3b', furniture: 'desk', drop: 13 },
    14: { name: '椅子',         solid: false, color: '#8a5a2b', furniture: 'chair', drop: 14 },
    15: { name: '光るフラスコ', solid: false, color: '#67e8f9', light: 145, lightColor: 'rgba(103, 232, 249, 0.42)', furniture: 'flask', drop: 15 }
  },

  // バイオーム（エリア）定義：横方向の割合で割り当て
  BIOMES: [
    { id: 'ocean',  name: '海エリア',     xStart: 0.00, xEnd: 0.22, surfaceBlock: 11, subBlock: 11, treeChance: 0.00 },
    { id: 'forest', name: '森・草原',     xStart: 0.22, xEnd: 0.72, surfaceBlock: 1,  subBlock: 2,  treeChance: 0.12 },
    { id: 'desert', name: '砂エリア',     xStart: 0.72, xEnd: 1.00, surfaceBlock: 11, subBlock: 11, treeChance: 0.02 }
  ]
};
