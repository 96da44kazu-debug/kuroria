/* =========================================================
 * data_enemies.js — 敵モンスター・ボスのステータス＆行動設定
 * ========================================================= */

window.KURORIA_ENEMIES = {
  // 通常モンスター定義
  LIST: [
    {
      id: 'slime_green',
      name: 'グリーンスライム',
      biome: 'forest',
      time: 'day',
      hp: 30,
      damage: 8,
      speed: 55,
      jumpVel: -260,
      w: 22,
      h: 16,
      ai: 'hopper', // ぴょんぴょん跳ねて近づく
      color: '#4ade80',
      eyeColor: '#14532d',
      drops: [{ id: 2, count: 2 }]
    },
    {
      id: 'bat_night',
      name: 'ナイトバット',
      biome: 'forest',
      time: 'night',
      hp: 40,
      damage: 14,
      speed: 105,
      w: 24,
      h: 16,
      ai: 'flyer', // 空を飛んで追尾
      color: '#4c1d95',
      eyeColor: '#f87171',
      drops: [{ id: 7, count: 1 }]
    },
    {
      id: 'sand_crab',
      name: 'スナガニ',
      biome: 'desert',
      time: 'any',
      hp: 50,
      damage: 16,
      speed: 85,
      w: 26,
      h: 18,
      ai: 'walker', // 地上を素早く歩く
      color: '#f59e0b',
      eyeColor: '#111827',
      drops: [{ id: 11, count: 3 }]
    },
    {
      id: 'ocean_jelly',
      name: 'クラゲ',
      biome: 'ocean',
      time: 'any',
      hp: 45,
      damage: 14,
      speed: 65,
      w: 20,
      h: 22,
      ai: 'flyer', // 水中・空中を漂う
      color: '#38bdf8',
      eyeColor: '#e0f2fe',
      drops: [{ id: 9, count: 1 }]
    },
    {
      id: 'cave_golem',
      name: 'ストーンゴーレム',
      biome: 'cave',
      time: 'any',
      hp: 95,
      damage: 24,
      speed: 45,
      w: 28,
      h: 34,
      ai: 'walker',
      color: '#64748b',
      eyeColor: '#facc15',
      drops: [{ id: 3, count: 4 }, { id: 8, count: 1 }]
    }
  ],

  // ボス定義
  BOSSES: [
    {
      id: 'boss_king_slime',
      name: 'キングスライム',
      hp: 450,
      damage: 28,
      speed: 90,
      jumpVel: -380,
      w: 64,
      h: 48,
      ai: 'boss_hopper',
      color: '#22c55e',
      crownColor: '#facc15',
      eyeColor: '#052e16',
      drops: [{ id: 8, count: 5 }, { id: 9, count: 3 }]
    },
    {
      id: 'boss_kuroneko',
      name: 'シャドウ・クロネコ',
      hp: 650,
      damage: 34,
      speed: 140,
      w: 56,
      h: 52,
      ai: 'boss_flyer', // 空中を飛び回り体当たり＋弾
      color: '#1e1b4b',
      crownColor: '#67e8f9',
      eyeColor: '#facc15',
      drops: [{ id: 9, count: 8 }, { id: 10, count: 3 }]
    }
  ]
};
