/* =========================================================
 * game_core.js — クロリア（KURORIA）メインエンジン
 *   対応ファイル: data_blocks.js, data_items.js, data_enemies.js
 * ========================================================= */

(function () {
  const B = window.KURORIA_BLOCKS.ID;
  const B_INFO = window.KURORIA_BLOCKS.INFO;
  const BIOMES = window.KURORIA_BLOCKS.BIOMES;
  const WEAPONS = window.KURORIA_ITEMS.WEAPONS;
  const ARMORS = window.KURORIA_ITEMS.ARMORS;
  const RECIPES = window.KURORIA_ITEMS.RECIPES;
  const ENEMY_LIST = window.KURORIA_ENEMIES.LIST;
  const BOSS_LIST = window.KURORIA_ENEMIES.BOSSES;

  const SAVE_KEY = 'kuroria_world_v2';
  const TILE = 24;
  const WORLD_W = 180;
  const WORLD_H = 68;
  const GRAVITY = 960;
  const WATER_GRAVITY = 280;
  const MOVE_SPEED = 170;
  const JUMP_VEL = -390;
  const REACH_TILES = 7;

  // ゲーム全体の状態
  const state = {
    world: [],
    spawn: { x: 0, y: 0 },
    time: 0.25,          // 0.0〜1.0 (0.0=深夜, 0.25=朝, 0.5=昼, 0.75=夕方)
    dayLength: 180,      // 1日の秒数
    creative: false,     // クリエイティブ（自由エディット）モード
    selectedSlot: 0,
    equippedArmor: null, // armor id
    ownedWeapons: ['wood_sword'],
    ownedArmors: [],
    inv: {               // ブロック所持数
      [B.DIRT]: 20,
      [B.STONE]: 15,
      [B.WOOD]: 20,
      [B.BRICK]: 12,
      [B.TORCH]: 12,
      [B.BALL]: 5,
      [B.SAND]: 10,
      [B.DESK]: 2,
      [B.CHAIR]: 2,
      [B.FLASK_LAMP]: 3
    },
    hotbar: [],
    enemies: [],
    drops: [],           // 地面に落ちているドロップアイテム
    projectiles: [],
    particles: [],
    floatTexts: [],
    spawnTimer: 0,
    bossSpawned: false
  };

  const player = {
    x: 0, y: 0, w: 16, h: 30,
    vx: 0, vy: 0,
    grounded: false,
    inWater: false,
    facing: 1,
    walkFrame: 0,
    walkTimer: 0,
    hp: 100,
    maxHp: 100,
    invuln: 0,
    fallStartY: null,
    attackTimer: 0,
    attackCooldown: 0,
    attackAngle: 0,
    activeWeapon: null
  };

  const cam = { x: 0, y: 0 };
  const pointer = { x: 0, y: 0, down: false, active: false };
  const keys = { left: false, right: false, jump: false, down: false };

  let canvas, ctx;
  let toastTimer = null;
  let actionCooldown = 0;

  /* ====== 初期化・リサイズ ====== */
  function init() {
    canvas = document.getElementById('game');
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);

    rebuildHotbar();
    if (!loadWorld()) {
      generateWorld();
      saveWorld(false);
    }

    bindEvents();
    renderHotbar();
    renderCraftList();
    updateHUD();

    let last = performance.now();
    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      update(dt, now);
      render(now);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  function resize() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 1600);
  }

  /* ====== バイオーム判定 ====== */
  function getBiomeAtX(tx) {
    const ratio = tx / WORLD_W;
    for (const b of BIOMES) {
      if (ratio >= b.xStart && ratio < b.xEnd) return b;
    }
    return BIOMES[1];
  }

  function getCurrentBiomeName() {
    const tx = Math.floor((player.x + player.w / 2) / TILE);
    const ty = Math.floor((player.y + player.h / 2) / TILE);
    if (ty > 32) return '洞窟エリア';
    return getBiomeAtX(tx).name;
  }

  function isNight() {
    return state.time < 0.2 || state.time > 0.78;
  }

  /* ====== ワールド生成 ====== */
  function generateWorld() {
    state.world = Array.from({ length: WORLD_H }, () => Array(WORLD_W).fill(B.AIR));
    state.enemies = [];
    state.drops = [];
    state.projectiles = [];
    state.particles = [];
    state.floatTexts = [];
    state.bossSpawned = false;

    const heights = [];
    let h = 24;
    const seaLevel = 26;

    for (let x = 0; x < WORLD_W; x++) {
      const biome = getBiomeAtX(x);
      if (biome.id === 'ocean') {
        const edge = Math.floor(WORLD_W * 0.22);
        const depth = Math.min(1, (edge - x) / 14);
        h = Math.round(seaLevel + depth * 6 + Math.sin(x * 0.3) * 1.2);
      } else {
        if (Math.random() < 0.32) h += (Math.random() < 0.5 ? -1 : 1);
        h = Math.max(18, Math.min(28, h));
      }
      heights.push(h);

      for (let y = h; y < WORLD_H; y++) {
        if (y === h) {
          state.world[y][x] = biome.surfaceBlock;
        } else if (y < h + 5 + Math.floor(Math.random() * 2)) {
          state.world[y][x] = biome.subBlock;
        } else {
          const r = Math.random();
          if (y > h + 9 && r < 0.038) state.world[y][x] = B.ORE_GOLD;
          else if (y > h + 15 && r < 0.072) state.world[y][x] = B.ORE_CRYSTAL;
          else state.world[y][x] = B.STONE;
        }
      }

      // 海エリアの水を埋める
      if (biome.id === 'ocean') {
        for (let y = seaLevel; y < h; y++) {
          if (y >= 0 && y < WORLD_H) state.world[y][x] = B.WATER;
        }
      }
    }

    // 地下洞窟
    for (let i = 0; i < 24; i++) {
      let cx = 10 + Math.floor(Math.random() * (WORLD_W - 20));
      let cy = 32 + Math.floor(Math.random() * (WORLD_H - 38));
      const len = 10 + Math.floor(Math.random() * 14);
      for (let s = 0; s < len; s++) {
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = cx + dx, ny = cy + dy;
            if (nx > 1 && nx < WORLD_W - 2 && ny > heights[nx] + 3 && ny < WORLD_H - 2) {
              if (Math.abs(dx) + Math.abs(dy) <= 2) state.world[ny][nx] = B.AIR;
            }
          }
        }
        cx += Math.floor(Math.random() * 3) - 1;
        cy += Math.floor(Math.random() * 3) - 1;
      }
    }

    // 木の配置（森・草原中心）
    const sx = Math.floor(WORLD_W * 0.46);
    for (let x = 5; x < WORLD_W - 5; x++) {
      const biome = getBiomeAtX(x);
      if (Math.random() < biome.treeChance && Math.abs(x - sx) > 5) {
        const gy = heights[x];
        const th = 3 + Math.floor(Math.random() * 3);
        for (let t = 1; t <= th; t++) {
          if (gy - t >= 0) state.world[gy - t][x] = B.WOOD;
        }
        for (let dy = -2; dy <= 0; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.abs(dx) + Math.abs(dy) <= 3) {
              const lx = x + dx, ly = gy - th + dy;
              if (lx >= 0 && lx < WORLD_W && ly >= 0 && state.world[ly][lx] === B.AIR) {
                state.world[ly][lx] = B.LEAF;
              }
            }
          }
        }
        x += 3;
      }
    }

    // 初期スポーン（森・草原の中央）
    state.spawn.x = sx * TILE + TILE / 2 - player.w / 2;
    state.spawn.y = (heights[sx] - 3) * TILE;
    respawnPlayer(false);
  }

  /* ====== リスポーン ====== */
  function respawnPlayer(showMsg = true) {
    player.x = state.spawn.x;
    player.y = state.spawn.y;
    player.vx = 0;
    player.vy = 0;
    player.hp = player.maxHp;
    player.invuln = 1.5;
    player.fallStartY = null;
    if (showMsg) showToast('拠点でリスポーンしました');
    updateHUD();
  }

  /* ====== セーブ & ロード ====== */
  function saveWorld(notify = false) {
    try {
      const data = {
        world: state.world,
        spawn: state.spawn,
        time: state.time,
        inv: state.inv,
        ownedWeapons: state.ownedWeapons,
        ownedArmors: state.ownedArmors,
        equippedArmor: state.equippedArmor,
        player: { x: player.x, y: player.y, hp: player.hp }
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
      if (notify) showToast('セーブしました！');
    } catch (e) {
      if (notify) showToast('セーブに失敗しました');
    }
  }

  function loadWorld() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      if (!Array.isArray(data.world) || data.world.length !== WORLD_H) return false;
      state.world = data.world;
      if (data.spawn) state.spawn = data.spawn;
      if (typeof data.time === 'number') state.time = data.time;
      if (data.inv) state.inv = data.inv;
      if (Array.isArray(data.ownedWeapons)) state.ownedWeapons = data.ownedWeapons;
      if (Array.isArray(data.ownedArmors)) state.ownedArmors = data.ownedArmors;
      if (data.equippedArmor) state.equippedArmor = data.equippedArmor;
      if (data.player) {
        player.x = data.player.x;
        player.y = data.player.y;
        player.hp = typeof data.player.hp === 'number' ? data.player.hp : player.maxHp;
      }
      rebuildHotbar();
      return true;
    } catch (e) {
      return false;
    }
  }

  function resetWorld() {
    if (!confirm('今の世界を消して、新しいワールドを作りますか？')) return;
    localStorage.removeItem(SAVE_KEY);
    state.ownedWeapons = ['wood_sword'];
    state.ownedArmors = [];
    state.equippedArmor = null;
    state.inv = {
      [B.DIRT]: 20, [B.STONE]: 15, [B.WOOD]: 20, [B.BRICK]: 12,
      [B.TORCH]: 12, [B.BALL]: 5, [B.SAND]: 10, [B.DESK]: 2,
      [B.CHAIR]: 2, [B.FLASK_LAMP]: 3
    };
    state.time = 0.25;
    rebuildHotbar();
    generateWorld();
    renderHotbar();
    renderCraftList();
    saveWorld(true);
  }

  /* ====== ホットバー管理 ====== */
  function rebuildHotbar() {
    const items = [
      { kind: 'tool', id: 'pickaxe', label: 'ツルハシ', icon: '⛏️' }
    ];
    state.ownedWeapons.forEach(wid => {
      const w = WEAPONS[wid];
      if (w) items.push({ kind: 'weapon', id: wid, label: w.name, icon: w.icon });
    });
    Object.keys(B_INFO).forEach(k => {
      const id = Number(k);
      if (id === B.AIR || id === B.WATER || id === B.GRASS || id === B.LEAF) return;
      if (state.creative || (state.inv[id] && state.inv[id] > 0)) {
        items.push({
          kind: 'block',
          id,
          label: B_INFO[id].name,
          icon: getBlockIcon(id)
        });
      }
    });
    state.hotbar = items;
    if (state.selectedSlot >= state.hotbar.length) state.selectedSlot = 0;
  }

  function getBlockIcon(id) {
    const map = {
      [B.DIRT]: '🟫', [B.STONE]: '⬜', [B.WOOD]: '🪵', [B.BRICK]: '🧱',
      [B.TORCH]: '🔥', [B.ORE_GOLD]: '🟡', [B.ORE_CRYSTAL]: '💎',
      [B.BALL]: '🏐', [B.SAND]: '🟨', [B.DESK]: '🪑', [B.CHAIR]: '💺',
      [B.FLASK_LAMP]: '🧪'
    };
    return map[id] || '■';
  }

  function renderHotbar() {
    const bar = document.getElementById('hotbar');
    if (!bar) return;
    bar.innerHTML = '';
    state.hotbar.forEach((it, idx) => {
      const div = document.createElement('div');
      div.className = 'slot' + (idx === state.selectedSlot ? ' active' : '');
      const cnt = it.kind === 'block' ? (state.creative ? '∞' : (state.inv[it.id] || 0)) : '';
      div.innerHTML = `<div>${it.icon}</div><div class="slot-name">${it.label}</div>` +
        (cnt !== '' ? `<span class="slot-cnt">${cnt}</span>` : '');
      div.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        state.selectedSlot = idx;
        renderHotbar();
      });
      bar.appendChild(div);
    });
  }

  /* ====== クラフト ====== */
  function canCraft(recipe) {
    if (state.creative) return true;
    return recipe.cost.every(c => (state.inv[c.id] || 0) >= c.count);
  }

  function craftItem(recipeId) {
    const r = RECIPES.find(x => x.id === recipeId);
    if (!r || !canCraft(r)) {
      showToast('素材が足りません');
      return;
    }
    if (!state.creative) {
      r.cost.forEach(c => { state.inv[c.id] -= c.count; });
    }
    if (r.result.kind === 'block') {
      state.inv[r.result.id] = (state.inv[r.result.id] || 0) + r.result.count;
      showToast(`${r.name} を作りました！`);
    } else if (r.result.kind === 'weapon') {
      if (!state.ownedWeapons.includes(r.result.id)) {
        state.ownedWeapons.push(r.result.id);
      }
      showToast(`${r.name} を作成・装備候補に追加！`);
    } else if (r.result.kind === 'armor') {
      if (!state.ownedArmors.includes(r.result.id)) {
        state.ownedArmors.push(r.result.id);
      }
      state.equippedArmor = r.result.id;
      showToast(`${r.name} を装備しました！`);
    }
    rebuildHotbar();
    renderHotbar();
    renderCraftList();
    updateHUD();
    saveWorld(false);
  }

  function renderCraftList() {
    const el = document.getElementById('craft-list');
    if (!el) return;
    el.innerHTML = '';
    RECIPES.forEach(r => {
      const ok = canCraft(r);
      const costTxt = r.cost.map(c => `${B_INFO[c.id].name}×${c.count}`).join(' / ');
      const row = document.createElement('div');
      row.className = 'craft-row' + (ok ? '' : ' locked');
      row.innerHTML = `
        <div class="craft-info">
          <span class="craft-icon">${r.icon}</span>
          <div>
            <div class="craft-name">[${r.category}] ${r.name}</div>
            <div class="craft-cost">${state.creative ? 'クリエイティブ無料' : costTxt}</div>
          </div>
        </div>
        <button class="hud-btn ${ok ? 'gold' : ''}" ${ok ? '' : 'disabled'}>作成</button>
      `;
      row.querySelector('button').addEventListener('click', () => craftItem(r.id));
      el.appendChild(row);
    });
  }

  /* ====== HUD更新 ====== */
  function updateHUD() {
    const hpEl = document.getElementById('hp-txt');
    const hpBar = document.getElementById('hp-fill');
    if (hpEl) hpEl.textContent = state.creative ? 'HP ∞' : `HP ${Math.ceil(player.hp)}/${player.maxHp}`;
    if (hpBar) hpBar.style.width = state.creative ? '100%' : `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;

    const coordEl = document.getElementById('coord-txt');
    if (coordEl) {
      coordEl.textContent = `${getCurrentBiomeName()} (${Math.floor(player.x / TILE)}, ${Math.floor(player.y / TILE)})`;
    }

    const armorEl = document.getElementById('armor-txt');
    if (armorEl) {
      const def = state.equippedArmor ? ARMORS[state.equippedArmor].defense : 0;
      armorEl.textContent = `防御:${def}`;
    }

    const timeEl = document.getElementById('time-txt');
    if (timeEl) timeEl.textContent = isNight() ? '🌙 夜' : '☀️ 昼';

    const modeBtn = document.getElementById('btn-mode');
    if (modeBtn) {
      modeBtn.textContent = state.creative ? '✨ 自由' : '⚔️ 冒険';
      modeBtn.classList.toggle('gold', state.creative);
    }

    const bossWrap = document.getElementById('boss-bar-wrap');
    const boss = state.enemies.find(e => e.isBoss);
    if (bossWrap) {
      if (boss) {
        bossWrap.style.display = 'block';
        document.getElementById('boss-name').textContent = boss.name;
        document.getElementById('boss-fill').style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
      } else {
        bossWrap.style.display = 'none';
      }
    }
  }

  /* ====== フローティングテキスト & パーティクル ====== */
  function addFloatText(x, y, text, color = '#fff') {
    state.floatTexts.push({ x, y, text, color, life: 0.75, vy: -38 });
  }

  function spawnParticles(x, y, color, count = 6) {
    for (let i = 0; i < count; i++) {
      state.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 140,
        vy: -Math.random() * 110,
        size: 3 + Math.random() * 3,
        color,
        life: 0.4 + Math.random() * 0.25
      });
    }
  }

  /* ====== ダメージ処理 ====== */
  function damagePlayer(rawDmg, knockDir = 0) {
    if (state.creative || player.invuln > 0) return;
    const def = state.equippedArmor ? ARMORS[state.equippedArmor].defense : 0;
    const dmg = Math.max(1, Math.round(rawDmg - def * 0.6));
    player.hp = Math.max(0, player.hp - dmg);
    player.invuln = 0.85;
    player.vx = knockDir * 190;
    player.vy = -190;
    addFloatText(player.x + player.w / 2, player.y - 6, `-${dmg}`, '#f87171');
    spawnParticles(player.x + player.w / 2, player.y + player.h / 2, '#f87171', 8);

    if (player.hp <= 0) {
      respawnPlayer(true);
    }
    updateHUD();
  }

  /* ====== アクション（掘る・置く・攻撃） ====== */
  function useItemAt(screenX, screenY) {
    const cur = state.hotbar[state.selectedSlot];
    if (!cur) return;

    const wx = screenX + cam.x;
    const wy = screenY + cam.y;
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;
    player.facing = wx >= px ? 1 : -1;

    if (cur.kind === 'weapon') {
      if (player.attackCooldown > 0) return;
      const w = WEAPONS[cur.id];
      player.activeWeapon = w;
      player.attackCooldown = w.cooldown;
      player.attackTimer = 0.18;
      player.attackAngle = Math.atan2(wy - py, wx - px);

      if (w.type === 'melee') {
        // 近接斬撃ヒット判定
        const hitX = px + Math.cos(player.attackAngle) * (w.reach * 0.6);
        const hitY = py + Math.sin(player.attackAngle) * (w.reach * 0.6);
        state.enemies.forEach(e => {
          const ex = e.x + e.w / 2, ey = e.y + e.h / 2;
          if (Math.hypot(ex - hitX, ey - hitY) <= w.reach * 0.72 + Math.max(e.w, e.h) * 0.4) {
            damageEnemy(e, w.damage, Math.sign(ex - px) * w.knockback);
          }
        });
      } else {
        // 遠距離投てき
        state.projectiles.push({
          fromPlayer: true,
          x: px, y: py,
          vx: Math.cos(player.attackAngle) * w.speed,
          vy: Math.sin(player.attackAngle) * w.speed - 40,
          damage: w.damage,
          color: w.color,
          r: w.id === 'spike_ball' ? 7 : 6,
          life: 2.2
        });
      }
      return;
    }

    if (actionCooldown > 0) return;
    const tx = Math.floor(wx / TILE);
    const ty = Math.floor(wy / TILE);
    if (tx < 0 || tx >= WORLD_W || ty < 0 || ty >= WORLD_H) return;

    const dist = Math.hypot((tx * TILE + TILE / 2) - px, (ty * TILE + TILE / 2) - py);
    if (!state.creative && dist > REACH_TILES * TILE) return;

    if (cur.kind === 'tool') {
      const target = state.world[ty][tx];
      if (target !== B.AIR && target !== B.WATER) {
        const info = B_INFO[target];
        state.world[ty][tx] = B.AIR;
        spawnParticles(tx * TILE + 12, ty * TILE + 12, info.color || '#ccc', 5);
        if (info.drop) {
          state.inv[info.drop] = (state.inv[info.drop] || 0) + 1;
          rebuildHotbar();
          renderHotbar();
        }
        actionCooldown = state.creative ? 0.05 : 0.13;
        saveWorld(false);
      }
    } else if (cur.kind === 'block') {
      if (!state.creative && (state.inv[cur.id] || 0) <= 0) return;
      if (state.world[ty][tx] !== B.AIR && state.world[ty][tx] !== B.WATER) return;
      const bx = tx * TILE, by = ty * TILE;
      if (B_INFO[cur.id].solid &&
          player.x < bx + TILE && player.x + player.w > bx &&
          player.y < by + TILE && player.y + player.h > by) {
        return;
      }
      state.world[ty][tx] = cur.id;
      if (!state.creative) {
        state.inv[cur.id] -= 1;
        rebuildHotbar();
        renderHotbar();
      }
      actionCooldown = state.creative ? 0.05 : 0.13;
      saveWorld(false);
    }
  }

  /* ====== 敵＆ボス管理 ====== */
  function damageEnemy(e, dmg, knockVx) {
    e.hp -= dmg;
    e.vx = knockVx;
    e.vy = -120;
    addFloatText(e.x + e.w / 2, e.y - 4, `${dmg}`, '#ffe066');
    spawnParticles(e.x + e.w / 2, e.y + e.h / 2, e.color, 6);

    if (e.hp <= 0) {
      if (e.drops) {
        e.drops.forEach(d => {
          // 個数分だけドロップアイテムをポンッと飛ばして生成
          for (let i = 0; i < d.count; i++) {
            state.drops.push({
              id: d.id,
              count: 1,
              x: e.x + e.w / 2 - 7,
              y: e.y + e.h / 2 - 7,
              vx: (Math.random() - 0.5) * 160,
              vy: -180 - Math.random() * 120,
              life: 30,         // 30秒で消滅
              pickupDelay: 0.35 // 出てすぐ吸われないよう一瞬待つ
            });
          }
        });
      }
      if (e.isBoss) {
        showToast(`${e.name} を倒した！`);
        state.bossSpawned = false;
      }
      state.enemies = state.enemies.filter(x => x !== e);
      updateHUD();
    }
  }

  function spawnRandomEnemy() {
    if (state.creative || state.enemies.length >= 6) return;
    const ptx = Math.floor((player.x + player.w / 2) / TILE);
    const pty = Math.floor((player.y + player.h / 2) / TILE);
    const biomeId = pty > 32 ? 'cave' : getBiomeAtX(ptx).id;
    const night = isNight();

    const pool = ENEMY_LIST.filter(e =>
      e.biome === biomeId && (e.time === 'any' || (night ? e.time === 'night' : e.time === 'day'))
    );
    if (pool.length === 0) return;

    const proto = pool[Math.floor(Math.random() * pool.length)];
    const side = Math.random() < 0.5 ? -1 : 1;
    const sx = Math.max(2 * TILE, Math.min((WORLD_W - 3) * TILE, player.x + side * (280 + Math.random() * 140)));
    const sy = Math.max(4 * TILE, player.y - 80);

    state.enemies.push({
      ...proto,
      x: sx, y: sy,
      vx: 0, vy: 0,
      maxHp: proto.hp,
      grounded: false,
      aiTimer: 1 + Math.random(),
      isBoss: false
    });
  }

  function summonBoss(index = 0) {
    if (state.enemies.some(e => e.isBoss)) {
      showToast('すでにボスが出現中です！');
      return;
    }
    const proto = BOSS_LIST[index % BOSS_LIST.length];
    state.enemies.push({
      ...proto,
      x: player.x + player.facing * 220,
      y: Math.max(4 * TILE, player.y - 180),
      vx: 0, vy: 0,
      maxHp: proto.hp,
      grounded: false,
      aiTimer: 1.5,
      isBoss: true
    });
    state.bossSpawned = true;
    showToast(`ボス「${proto.name}」が出現！`);
    updateHUD();
  }

  /* ====== 衝突判定 ====== */
  function isSolidAt(tx, ty) {
    if (tx < 0 || tx >= WORLD_W || ty >= WORLD_H) return true;
    if (ty < 0) return false;
    const id = state.world[ty][tx];
    return B_INFO[id] ? !!B_INFO[id].solid : false;
  }

  function isWaterAt(x, y) {
    const tx = Math.floor(x / TILE);
    const ty = Math.floor(y / TILE);
    if (tx < 0 || tx >= WORLD_W || ty < 0 || ty >= WORLD_H) return false;
    return state.world[ty][tx] === B.WATER;
  }

  /* ====== 更新ループ ====== */
  function update(dt, now) {
    // 昼夜サイクル
    state.time = (state.time + dt / state.dayLength) % 1;

    if (actionCooldown > 0) actionCooldown = Math.max(0, actionCooldown - dt);
    if (player.attackCooldown > 0) player.attackCooldown = Math.max(0, player.attackCooldown - dt);
    if (player.attackTimer > 0) player.attackTimer = Math.max(0, player.attackTimer - dt);
    if (player.invuln > 0) player.invuln = Math.max(0, player.invuln - dt);

    if (pointer.down) useItemAt(pointer.x, pointer.y);

    // プレイヤー移動
    player.inWater = isWaterAt(player.x + player.w / 2, player.y + player.h / 2);
    let moveDir = 0;
    if (keys.left) moveDir -= 1;
    if (keys.right) moveDir += 1;
    const speed = state.creative ? MOVE_SPEED * 1.45 : (player.inWater ? MOVE_SPEED * 0.65 : MOVE_SPEED);
    player.vx = moveDir * speed;
    if (moveDir !== 0) {
      player.facing = moveDir;
      player.walkTimer += dt;
      if (player.walkTimer > 0.13) { player.walkTimer = 0; player.walkFrame = (player.walkFrame + 1) % 2; }
    } else {
      player.walkFrame = 0;
    }

    player.x = Math.max(0, Math.min(WORLD_W * TILE - player.w, player.x + player.vx * dt));
    const lt = Math.floor(player.x / TILE), rt = Math.floor((player.x + player.w - 0.01) / TILE);
    const tt = Math.floor(player.y / TILE), bt = Math.floor((player.y + player.h - 0.01) / TILE);
    for (let ty = tt; ty <= bt; ty++) {
      if (player.vx > 0 && isSolidAt(rt, ty)) { player.x = rt * TILE - player.w; player.vx = 0; }
      else if (player.vx < 0 && isSolidAt(lt, ty)) { player.x = (lt + 1) * TILE; player.vx = 0; }
    }

    // 縦移動・クリエイティブ飛行・落下ダメージ
    if (state.creative) {
      player.vy = keys.jump ? -230 : (keys.down ? 230 : 0);
      player.fallStartY = null;
    } else {
      if (player.inWater) {
        if (keys.jump) player.vy = -170;
        player.vy = Math.min(180, player.vy + WATER_GRAVITY * dt);
        player.fallStartY = null;
      } else {
        if (keys.jump && player.grounded) {
          player.vy = JUMP_VEL;
          player.grounded = false;
          player.fallStartY = player.y;
        }
        player.vy = Math.min(760, player.vy + GRAVITY * dt);
        if (!player.grounded && player.vy > 0 && player.fallStartY === null) {
          player.fallStartY = player.y;
        }
      }
    }

    const wasGrounded = player.grounded;
    player.y += player.vy * dt;
    player.grounded = false;

    const lt2 = Math.floor(player.x / TILE), rt2 = Math.floor((player.x + player.w - 0.01) / TILE);
    const tt2 = Math.floor(player.y / TILE), bt2 = Math.floor((player.y + player.h - 0.01) / TILE);
    for (let tx = lt2; tx <= rt2; tx++) {
      if (player.vy > 0 && isSolidAt(tx, bt2)) {
        player.y = bt2 * TILE - player.h;
        player.vy = 0;
        player.grounded = true;
      } else if (player.vy < 0 && isSolidAt(tx, tt2)) {
        player.y = (tt2 + 1) * TILE;
        player.vy = 0;
      }
    }

    // 落下ダメージ判定
    if (!state.creative && !player.inWater && player.grounded && !wasGrounded && player.fallStartY !== null) {
      const fallDist = (player.y - player.fallStartY) / TILE;
      if (fallDist >= 7) {
        const dmg = Math.round((fallDist - 6) * 6);
        damagePlayer(dmg, 0);
      }
      player.fallStartY = null;
    }

    // 敵スポーン
    state.spawnTimer += dt;
    if (state.spawnTimer > 5.5) {
      state.spawnTimer = 0;
      spawnRandomEnemy();
    }

    // 敵AI更新
    state.enemies.forEach(e => {
      const dx = (player.x + player.w / 2) - (e.x + e.w / 2);
      const dy = (player.y + player.h / 2) - (e.y + e.h / 2);
      const dir = dx >= 0 ? 1 : -1;

      if (e.ai === 'flyer' || e.ai === 'boss_flyer') {
        const dist = Math.hypot(dx, dy) || 1;
        e.vx += ((dx / dist) * e.speed - e.vx) * Math.min(1, dt * 3);
        e.vy += ((dy / dist) * e.speed - e.vy) * Math.min(1, dt * 3);
        e.x += e.vx * dt;
        e.y += e.vy * dt;
      } else {
        e.aiTimer -= dt;
        if (e.ai === 'hopper' || e.ai === 'boss_hopper') {
          if (e.grounded && e.aiTimer <= 0) {
            e.vy = e.jumpVel || -260;
            e.vx = dir * e.speed;
            e.grounded = false;
            e.aiTimer = e.isBoss ? 1.4 : (1.1 + Math.random() * 0.8);
          } else if (e.grounded) {
            e.vx *= 0.85;
          }
        } else {
          e.vx = dir * e.speed;
        }
        e.vy = Math.min(680, e.vy + GRAVITY * dt);
        e.x += e.vx * dt;
        const ert = Math.floor((e.x + e.w - 0.01) / TILE), elt = Math.floor(e.x / TILE);
        const ebt = Math.floor((e.y + e.h - 0.01) / TILE), ett = Math.floor(e.y / TILE);
        for (let ty = ett; ty <= ebt; ty++) {
          if (e.vx > 0 && isSolidAt(ert, ty)) { e.x = ert * TILE - e.w; if (e.grounded) e.vy = -240; }
          else if (e.vx < 0 && isSolidAt(elt, ty)) { e.x = (elt + 1) * TILE; if (e.grounded) e.vy = -240; }
        }
        e.y += e.vy * dt;
        e.grounded = false;
        const ebt2 = Math.floor((e.y + e.h - 0.01) / TILE);
        for (let tx = Math.floor(e.x / TILE); tx <= Math.floor((e.x + e.w - 0.01) / TILE); tx++) {
          if (e.vy > 0 && isSolidAt(tx, ebt2)) { e.y = ebt2 * TILE - e.h; e.vy = 0; e.grounded = true; }
        }
      }

      // プレイヤー接触ダメージ
      if (player.x < e.x + e.w && player.x + player.w > e.x &&
          player.y < e.y + e.h && player.y + player.h > e.y) {
        damagePlayer(e.damage, dir);
      }
    });

    // ドロップアイテム更新（重力・着地・マグネット回収）
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;
    state.drops.forEach(item => {
      item.life -= dt;
      if (item.pickupDelay > 0) item.pickupDelay -= dt;

      const ix = item.x + 7;
      const iy = item.y + 7;
      const dist = Math.hypot(px - ix, py - iy);
      if (item.pickupDelay <= 0 && dist < 56) {
        item.vx += ((px - ix) / (dist || 1)) * 680 * dt;
        item.vy += ((py - iy) / (dist || 1)) * 680 * dt;
      } else {
        item.vy = Math.min(480, item.vy + GRAVITY * 0.7 * dt);
        item.vx *= 0.94;
      }

      item.x += item.vx * dt;
      if (isSolidAt(Math.floor((item.x + 7) / TILE), Math.floor((item.y + 7) / TILE))) {
        item.vx *= -0.4;
        item.x += item.vx * dt;
      }

      item.y += item.vy * dt;
      const footTy = Math.floor((item.y + 14) / TILE);
      if (item.vy > 0 && isSolidAt(Math.floor((item.x + 7) / TILE), footTy)) {
        item.y = footTy * TILE - 14;
        item.vy = 0;
      }

      if (item.pickupDelay <= 0 && dist < 22) {
        state.inv[item.id] = (state.inv[item.id] || 0) + item.count;
        const name = B_INFO[item.id] ? B_INFO[item.id].name : 'アイテム';
        addFloatText(px, player.y - 10, `+${name}`, '#67e8f9');
        rebuildHotbar();
        renderHotbar();
        item.life = 0;
      }
    });
    state.drops = state.drops.filter(item => item.life > 0);

    // 投てき弾
    state.projectiles.forEach(p => {
      p.life -= dt;
      p.vy += GRAVITY * 0.45 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (isSolidAt(Math.floor(p.x / TILE), Math.floor(p.y / TILE))) {
        p.life = 0;
        spawnParticles(p.x, p.y, p.color, 5);
      }
      if (p.fromPlayer && p.life > 0) {
        state.enemies.forEach(e => {
          if (p.x > e.x && p.x < e.x + e.w && p.y > e.y && p.y < e.y + e.h) {
            damageEnemy(e, p.damage, Math.sign(p.vx) * 180);
            p.life = 0;
          }
        });
      }
    });
    state.projectiles = state.projectiles.filter(p => p.life > 0);

    // パーティクル・テキスト
    state.particles.forEach(pt => {
      pt.life -= dt;
      pt.vy += 320 * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
    });
    state.particles = state.particles.filter(pt => pt.life > 0);

    state.floatTexts.forEach(ft => { ft.life -= dt; ft.y += ft.vy * dt; });
    state.floatTexts = state.floatTexts.filter(ft => ft.life > 0);

    // カメラ
    cam.x = Math.max(0, Math.min(WORLD_W * TILE - canvas.width, player.x + player.w / 2 - canvas.width / 2));
    cam.y = Math.max(0, Math.min(WORLD_H * TILE - canvas.height, player.y + player.h / 2 - canvas.height / 2));

    updateHUD();
  }

  /* ====== 描画 ====== */
  function render(now) {
    // 昼夜に応じた空色
    const dayFactor = Math.max(0, Math.sin(state.time * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5);
    const rTop = Math.round(15 + dayFactor * 45);
    const gTop = Math.round(23 + dayFactor * 107);
    const bTop = Math.round(42 + dayFactor * 204);
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, `rgb(${rTop},${gTop},${bTop})`);
    grad.addColorStop(1, dayFactor > 0.3 ? '#bfdbfe' : '#1e293b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 地下背景
    const groundY = 28 * TILE - cam.y;
    if (groundY < canvas.height) {
      ctx.fillStyle = '#181e2b';
      ctx.fillRect(0, Math.max(0, groundY), canvas.width, canvas.height - groundY);
    }

    const startX = Math.max(0, Math.floor(cam.x / TILE));
    const endX = Math.min(WORLD_W - 1, Math.ceil((cam.x + canvas.width) / TILE));
    const startY = Math.max(0, Math.floor(cam.y / TILE));
    const endY = Math.min(WORLD_H - 1, Math.ceil((cam.y + canvas.height) / TILE));

    for (let y = startY; y <= endY; y++) {
      for (let x = startX; x <= endX; x++) {
        const id = state.world[y][x];
        if (id !== B.AIR) drawBlock(x, y, id, now);
      }
    }

    // 敵描画
    state.enemies.forEach(e => drawEnemy(e));

    // ドロップアイテム描画（ふわふわ浮遊）
    state.drops.forEach(item => {
      const bob = Math.sin(now * 0.008 + item.x) * 2.5;
      const sx = item.x - cam.x;
      const sy = item.y - cam.y + bob;

      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.beginPath();
      ctx.arc(sx + 7, sy + 7, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(getBlockIcon(item.id), sx + 7, sy + 12);
    });

    // プレイヤー描画
    drawPlayer();

    // 弾描画
    state.projectiles.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x - cam.x, p.y - cam.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // パーティクル
    state.particles.forEach(pt => {
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - cam.x, pt.y - cam.y, pt.size, pt.size);
    });

    // 夜の薄暗さオーバーレイ
    const darkness = (1 - dayFactor) * 0.45;
    if (darkness > 0.04) {
      ctx.fillStyle = `rgba(10, 15, 30, ${darkness})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // ターゲット枠
    if (pointer.active) {
      const tx = Math.floor((pointer.x + cam.x) / TILE);
      const ty = Math.floor((pointer.y + cam.y) / TILE);
      const cur = state.hotbar[state.selectedSlot];
      if (cur && cur.kind !== 'weapon' && tx >= 0 && tx < WORLD_W && ty >= 0 && ty < WORLD_H) {
        ctx.strokeStyle = cur.kind === 'tool' ? '#ffe066' : '#38bdf8';
        ctx.lineWidth = 2;
        ctx.strokeRect(tx * TILE - cam.x, ty * TILE - cam.y, TILE, TILE);
      }
    }

    // フローティングテキスト
    ctx.font = 'bold 13px DotGothic16, monospace';
    ctx.textAlign = 'center';
    state.floatTexts.forEach(ft => {
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x - cam.x, ft.y - cam.y);
    });
  }

  function drawBlock(x, y, id, now) {
    const info = B_INFO[id];
    const sx = x * TILE - cam.x;
    const sy = y * TILE - cam.y;

    if (id === B.TORCH) {
      ctx.fillStyle = '#7d532b';
      ctx.fillRect(sx + 10, sy + 9, 4, 15);
      const flicker = Math.sin(now * 0.018 + x * 2) * 1.5;
      ctx.fillStyle = info.lightColor;
      ctx.beginPath();
      ctx.arc(sx + 12, sy + 8, 24 + flicker, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff9800';
      ctx.fillRect(sx + 8, sy + 4, 8, 7);
      ctx.fillStyle = '#ffe066';
      ctx.fillRect(sx + 10, sy + 6, 4, 4);
      return;
    }

    if (id === B.FLASK_LAMP) {
      ctx.fillStyle = info.lightColor;
      ctx.beginPath();
      ctx.arc(sx + 12, sy + 12, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(sx + 9, sy + 4, 6, 6);
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(sx + 12, sy + 15, 7, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (id === B.DESK) {
      ctx.fillStyle = '#9c6b3b';
      ctx.fillRect(sx, sy + 6, TILE, 5);
      ctx.fillStyle = '#6f4824';
      ctx.fillRect(sx + 2, sy + 11, 4, 13);
      ctx.fillRect(sx + 18, sy + 11, 4, 13);
      return;
    }

    if (id === B.CHAIR) {
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(sx + 4, sy + 12, 16, 4);
      ctx.fillRect(sx + 4, sy + 2, 4, 22);
      ctx.fillRect(sx + 16, sy + 16, 4, 8);
      return;
    }

    if (id === B.BALL) {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(sx + 12, sy + 12, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1e3a8a';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(sx + 3, sy + 12);
      ctx.lineTo(sx + 21, sy + 12);
      ctx.stroke();
      return;
    }

    ctx.fillStyle = info.color;
    ctx.fillRect(sx, sy, TILE, TILE);

    if (id === B.GRASS) {
      ctx.fillStyle = info.top;
      ctx.fillRect(sx, sy, TILE, 6);
      ctx.fillStyle = '#7c5333';
      ctx.fillRect(sx, sy + 10, TILE, TILE - 10);
    } else if (id === B.BRICK) {
      ctx.fillStyle = info.shade;
      ctx.fillRect(sx, sy + 11, TILE, 2);
      ctx.fillRect(sx, sy + 22, TILE, 2);
      ctx.fillRect(sx + 11, sy, 2, 11);
      ctx.fillRect(sx + 22, sy + 11, 2, 11);
    } else if (info.ore) {
      ctx.fillStyle = info.ore;
      ctx.fillRect(sx + 4, sy + 5, 5, 5);
      ctx.fillRect(sx + 13, sy + 12, 6, 6);
      ctx.fillRect(sx + 6, sy + 16, 4, 4);
    } else if (info.shade) {
      ctx.fillStyle = info.shade;
      ctx.fillRect(sx + 3, sy + 4, 4, 4);
      ctx.fillRect(sx + 14, sy + 15, 5, 5);
    }
  }

  function drawEnemy(e) {
    const sx = Math.round(e.x - cam.x);
    const sy = Math.round(e.y - cam.y);
    ctx.fillStyle = e.color;
    ctx.fillRect(sx, sy, e.w, e.h);
    if (e.crownColor) {
      ctx.fillStyle = e.crownColor;
      ctx.fillRect(sx + e.w * 0.25, sy - 10, e.w * 0.5, 10);
    }
    ctx.fillStyle = e.eyeColor || '#000';
    ctx.fillRect(sx + e.w * 0.2, sy + e.h * 0.3, 4, 4);
    ctx.fillRect(sx + e.w * 0.65, sy + e.h * 0.3, 4, 4);

    if (!e.isBoss && e.hp < e.maxHp) {
      ctx.fillStyle = '#111';
      ctx.fillRect(sx, sy - 6, e.w, 4);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(sx, sy - 6, e.w * Math.max(0, e.hp / e.maxHp), 4);
    }
  }

  function drawPlayer() {
    if (player.invuln > 0 && Math.floor(player.invuln * 16) % 2 === 0) return;
    const sx = Math.round(player.x - cam.x);
    const sy = Math.round(player.y - cam.y);
    const legOff = player.walkFrame ? 3 : 0;

    // 頭・髪
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(sx + 2, sy, 12, 7);
    ctx.fillStyle = '#ffd0a8';
    ctx.fillRect(sx + 3, sy + 5, 10, 7);
    ctx.fillStyle = '#111';
    ctx.fillRect(player.facing > 0 ? sx + 9 : sx + 5, sy + 7, 2, 3);

    // 体（防具反映）
    ctx.fillStyle = state.equippedArmor ? ARMORS[state.equippedArmor].color : '#1e293b';
    ctx.fillRect(sx + 2, sy + 12, 12, 11);
    ctx.fillStyle = '#fff';
    ctx.fillRect(sx + 6, sy + 12, 4, 5);

    // 足
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(sx + 3, sy + 23 - legOff, 4, 7);
    ctx.fillRect(sx + 9, sy + 23 + legOff * 0.5, 4, 7);

    // 近接攻撃モーション（斬撃アーク）
    if (player.attackTimer > 0 && player.activeWeapon && player.activeWeapon.type === 'melee') {
      const px = sx + player.w / 2;
      const py = sy + player.h / 2;
      ctx.save();
      ctx.strokeStyle = player.activeWeapon.color;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(px, py, player.activeWeapon.reach * 0.72, player.attackAngle - 0.7, player.attackAngle + 0.7);
      ctx.stroke();
      ctx.restore();
    }
  }

  /* ====== イベント登録 ====== */
  function bindEvents() {
    window.addEventListener('keydown', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
      if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') { e.preventDefault(); keys.jump = true; }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = true;
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= state.hotbar.length) { state.selectedSlot = num - 1; renderHotbar(); }
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
      if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') keys.jump = false;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = false;
    });

    const bindBtn = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); keys[key] = true; });
      el.addEventListener('pointerup', (e) => { e.preventDefault(); e.stopPropagation(); keys[key] = false; });
      el.addEventListener('pointercancel', () => { keys[key] = false; });
      el.addEventListener('pointerleave', () => { keys[key] = false; });
    };
    bindBtn('btn-left', 'left');
    bindBtn('btn-right', 'right');
    bindBtn('btn-jump', 'jump');

    canvas.addEventListener('pointerdown', (e) => {
      pointer.down = true; pointer.active = true;
      pointer.x = e.clientX; pointer.y = e.clientY;
      useItemAt(pointer.x, pointer.y);
    });
    canvas.addEventListener('pointermove', (e) => {
      pointer.active = true; pointer.x = e.clientX; pointer.y = e.clientY;
    });
    window.addEventListener('pointerup', () => { pointer.down = false; });
  }

  // 外部UI（index.html）から呼び出す公開API
  window.KURORIA = {
    init,
    saveWorld,
    resetWorld,
    respawnPlayer,
    summonBoss,
    toggleCreative() {
      state.creative = !state.creative;
      rebuildHotbar();
      renderHotbar();
      renderCraftList();
      updateHUD();
      showToast(state.creative ? '自由エディットモードON！' : '冒険モードに戻りました');
    },
    toggleCraft() {
      const m = document.getElementById('craft-modal');
      if (!m) return;
      const open = m.classList.toggle('show');
      if (open) renderCraftList();
    }
  };
})();
