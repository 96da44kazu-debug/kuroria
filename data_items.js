/* =========================================================
 * data_items.js — 武器・防具・クラフトレシピ設定
 * ========================================================= */

window.KURORIA_ITEMS = {
  // 武器データ（melee: 近接斬撃 / ranged: 投てき）
  WEAPONS: {
    wood_sword: {
      id: 'wood_sword',
      name: '木の剣',
      icon: '🗡️',
      type: 'melee',
      damage: 12,
      reach: 52,
      knockback: 180,
      cooldown: 0.35,
      color: '#b07d4f'
    },
    stone_sword: {
      id: 'stone_sword',
      name: '石の剣',
      icon: '⚔️',
      type: 'melee',
      damage: 20,
      reach: 58,
      knockback: 220,
      cooldown: 0.32,
      color: '#94a3b8'
    },
    gold_sword: {
      id: 'gold_sword',
      name: '金の剣',
      icon: '✨',
      type: 'melee',
      damage: 34,
      reach: 64,
      knockback: 260,
      cooldown: 0.28,
      color: '#facc15'
    },
    crystal_sword: {
      id: 'crystal_sword',
      name: '結晶の剣',
      icon: '💎',
      type: 'melee',
      damage: 50,
      reach: 72,
      knockback: 300,
      cooldown: 0.24,
      color: '#38bdf8'
    },
    spike_ball: {
      id: 'spike_ball',
      name: 'スパイクボール',
      icon: '🏐',
      type: 'ranged',
      damage: 22,
      speed: 420,
      cooldown: 0.45,
      color: '#ffffff'
    },
    flask_bomb: {
      id: 'flask_bomb',
      name: '発光フラスコ',
      icon: '🧪',
      type: 'ranged',
      damage: 30,
      speed: 360,
      cooldown: 0.55,
      color: '#67e8f9'
    }
  },

  // 防具データ
  ARMORS: {
    wood_armor: {
      id: 'wood_armor',
      name: '木の防具',
      icon: '🦺',
      defense: 4,
      color: '#9c6b3b'
    },
    stone_armor: {
      id: 'stone_armor',
      name: '石の防具',
      icon: '🛡️',
      defense: 9,
      color: '#6e7685'
    },
    gold_armor: {
      id: 'gold_armor',
      name: '金の防具',
      icon: '👑',
      defense: 16,
      color: '#facc15'
    },
    crystal_armor: {
      id: 'crystal_armor',
      name: '結晶の防具',
      icon: '💠',
      defense: 25,
      color: '#38bdf8'
    }
  },

  // クラフトレシピ（result.kind: 'block' | 'weapon' | 'armor'）
  // costのidは data_blocks.js の KURORIA_BLOCKS.ID と対応
  RECIPES: [
    // --- 家具・建築 ---
    {
      id: 'craft_desk',
      name: '机',
      icon: '🪑',
      category: '家具',
      result: { kind: 'block', id: 13, count: 1 },
      cost: [{ id: 4, count: 4 }]
    },
    {
      id: 'craft_chair',
      name: '椅子',
      icon: '💺',
      category: '家具',
      result: { kind: 'block', id: 14, count: 1 },
      cost: [{ id: 4, count: 2 }]
    },
    {
      id: 'craft_flask_lamp',
      name: '光るフラスコ',
      icon: '🧪',
      category: '家具',
      result: { kind: 'block', id: 15, count: 1 },
      cost: [{ id: 9, count: 1 }, { id: 7, count: 1 }]
    },
    {
      id: 'craft_torch',
      name: 'たいまつ ×4',
      icon: '🔥',
      category: '建築',
      result: { kind: 'block', id: 7, count: 4 },
      cost: [{ id: 4, count: 1 }]
    },
    {
      id: 'craft_brick',
      name: 'レンガ ×4',
      icon: '🧱',
      category: '建築',
      result: { kind: 'block', id: 6, count: 4 },
      cost: [{ id: 3, count: 2 }, { id: 2, count: 2 }]
    },

    // --- 武器 ---
    {
      id: 'craft_wood_sword',
      name: '木の剣',
      icon: '🗡️',
      category: '武器',
      result: { kind: 'weapon', id: 'wood_sword', count: 1 },
      cost: [{ id: 4, count: 5 }]
    },
    {
      id: 'craft_stone_sword',
      name: '石の剣',
      icon: '⚔️',
      category: '武器',
      result: { kind: 'weapon', id: 'stone_sword', count: 1 },
      cost: [{ id: 3, count: 6 }, { id: 4, count: 2 }]
    },
    {
      id: 'craft_gold_sword',
      name: '金の剣',
      icon: '✨',
      category: '武器',
      result: { kind: 'weapon', id: 'gold_sword', count: 1 },
      cost: [{ id: 8, count: 5 }, { id: 3, count: 4 }]
    },
    {
      id: 'craft_crystal_sword',
      name: '結晶の剣',
      icon: '💎',
      category: '武器',
      result: { kind: 'weapon', id: 'crystal_sword', count: 1 },
      cost: [{ id: 9, count: 5 }, { id: 8, count: 3 }]
    },
    {
      id: 'craft_spike_ball',
      name: 'スパイクボール',
      icon: '🏐',
      category: '武器',
      result: { kind: 'weapon', id: 'spike_ball', count: 1 },
      cost: [{ id: 10, count: 1 }, { id: 4, count: 2 }]
    },
    {
      id: 'craft_flask_bomb',
      name: '発光フラスコ',
      icon: '🧪',
      category: '武器',
      result: { kind: 'weapon', id: 'flask_bomb', count: 1 },
      cost: [{ id: 9, count: 2 }, { id: 11, count: 4 }]
    },

    // --- 防具 ---
    {
      id: 'craft_wood_armor',
      name: '木の防具',
      icon: '🦺',
      category: '防具',
      result: { kind: 'armor', id: 'wood_armor', count: 1 },
      cost: [{ id: 4, count: 8 }]
    },
    {
      id: 'craft_stone_armor',
      name: '石の防具',
      icon: '🛡️',
      category: '防具',
      result: { kind: 'armor', id: 'stone_armor', count: 1 },
      cost: [{ id: 3, count: 10 }, { id: 4, count: 3 }]
    },
    {
      id: 'craft_gold_armor',
      name: '金の防具',
      icon: '👑',
      category: '防具',
      result: { kind: 'armor', id: 'gold_armor', count: 1 },
      cost: [{ id: 8, count: 8 }, { id: 3, count: 5 }]
    },
    {
      id: 'craft_crystal_armor',
      name: '結晶の防具',
      icon: '💠',
      category: '防具',
      result: { kind: 'armor', id: 'crystal_armor', count: 1 },
      cost: [{ id: 9, count: 8 }, { id: 8, count: 4 }]
    }
  ]
};
