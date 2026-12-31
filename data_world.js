/* =========================================================
 * data_world.js — フロア・マップ・座標・アイテム定数設定
 * ========================================================= */

window.WORLD_DATA = {
  mapW: 480,
  mapH: 320,

  // 各フロアの画像・当たり判定マスク
  floors: {
    1: { mapSrc: 'map_1f.jpeg', maskSrc: 'mask_1f.png' },
    2: { mapSrc: 'map_2f.jpeg', maskSrc: 'mask_2f.png' }
  },

  // 重要スポットの座標
  positions: {
    groomSeat: { x: 86, y: 150 },
    brideSeat: { x: 104, y: 150 },
    gacha: { x: 312, y: 189 },
    pond: { xMin: 351, xMax: 393, yMin: 276, yMax: 293 },
    stairs1Fto2F: { x: 229, yMin: 125, yMax: 143, yCenter: 134 },
    stairs2Fto1F: { x: 243, yMin: 150, yMax: 169, yCenter: 159 },
    chapelAltar: { x: 64, y: 226 },
    treasure: { x: 68, y: 88 }
  },

  // 1Fの調べるポイント（ストーリー進行用）
  inspectSpots1F: [
    { id: 'album',  x: 355, y: 150, label: 'おもいでアルバム',   text: 'ふたりの 大学じだいの しゃしんが\nいっぱい はってある！' },
    { id: 'table',  x: 390, y: 175, label: 'ウエルカムテーブル', text: 'かわいい どうぶつたちの\nししゅうハンカチが かざってある！' },
    { id: 'flower', x: 355, y: 215, label: 'あおい おはな',       text: 'とても きれいな おはなだ。' },
    { id: 'drink',  x: 405, y: 225, label: 'ドリンクバー',       text: '「こおり なし」で ちゅうもんできる！' }
  ],

  // 隠しキーワード（3つ集めると新郎・新婦モード解放）
  secretItems: [
    { id: 'kw1', x: 430, y: 260, word: '『きずな』' },
    { id: 'kw2', x: 210, y: 265, word: '『えがお』' },
    { id: 'kw3', x: 95,  y: 120, word: '『みらい』' }
  ],

  // ランダム出現ガチャコインの候補座標
  coinSpots: [
    { floor: 1, x: 290, y: 160 }, { floor: 1, x: 380, y: 160 }, { floor: 1, x: 420, y: 240 },
    { floor: 1, x: 180, y: 260 }, { floor: 1, x: 120, y: 190 }, { floor: 1, x: 260, y: 270 },
    { floor: 2, x: 290, y: 220 }, { floor: 2, x: 360, y: 200 }, { floor: 2, x: 140, y: 230 },
    { floor: 2, x: 330, y: 140 }
  ],

  // ガチャ全11種（コンプリート判定用）
  gachaAllItems: [
    '金があしらわれた袈裟',
    'アユモドキ',
    '京都水族館にいたオオサンショウウオ',
    '父が手作りした芳香剤',
    'おじいちゃんの作ったお米',
    'ラーメン一蓮家のスタンプカード',
    '母がつんできた茶葉',
    '王将のスタンプカード',
    '林さんおすすめのそば',
    '端切れを使った手作り缶バッチ',
    'よくなげたふにゃふにゃのサッカーボール'
  ]
};
```

---

### 2. `data_npcs.js`（NPCの配置・見た目）

ゲストを増やしたいときは、配列に1ブロックコピペするだけで増やせます。

```javascript
/* =========================================================
 * data_npcs.js — NPCの配置・見た目・怒りセリフ設定
 * style: 'default' | 'reception' | 'groom' | 'bride' | 'koi'
 * ========================================================= */

window.NPCS_DATA = {
  1: [
    {
      id: 'reception',
      x: 288, y: 210, dir: 'down',
      style: 'reception', color: '#e67e22', isBride: false,
      angryTimer: 0,
      angryMsg: 'うけつけ「イテッ！\nものを なげないで ください！」'
    },
    {
      id: 'staff',
      x: 360, y: 190, dir: 'left',
      style: 'default', color: '#27ae60', isBride: false,
      angryTimer: 0,
      angryMsg: 'スタッフ「うわっ、あぶないっ！」'
    },
    {
      id: 'guest1',
      x: 100, y: 170, dir: 'right',
      style: 'default', color: '#8e44ad', isBride: false,
      angryTimer: 0,
      angryMsg: 'ゲスト「おっ！ いきなり なんだ！？」'
    },
    {
      id: 'brother',
      x: 382, y: 205, dir: 'down',
      style: 'default', color: '#0ea5e9', isBride: false,
      angryTimer: 0,
      angryMsg: 'おとうと「イテッ！ つりざお あげないぞ！」'
    },
    {
      id: 'groom_npc',
      x: window.WORLD_DATA.positions.groomSeat.x,
      y: window.WORLD_DATA.positions.groomSeat.y,
      dir: 'down',
      style: 'groom', color: '#212121', isBride: false,
      angryTimer: 0,
      angryMsg: 'しんろう「イテッ！ なにするんだー！」'
    },
    {
      id: 'bride_npc',
      x: window.WORLD_DATA.positions.brideSeat.x,
      y: window.WORLD_DATA.positions.brideSeat.y,
      dir: 'down',
      style: 'bride', color: '#ffffff', isBride: true,
      angryTimer: 0,
      angryMsg: 'しんぷ「きゃっ！ あぶないよー！」'
    },
    {
      id: 'koi_oyaji',
      x: 333, y: 296, dir: 'right',
      style: 'koi', color: '#6b7280', isBride: false,
      angryTimer: 0,
      angryMsg: 'こいおやじ「わしに ぶつけるな！」'
    }
  ],

  2: [
    {
      id: 'staff2',
      x: 245, y: 225, dir: 'right',
      style: 'default', color: '#27ae60', isBride: false,
      angryTimer: 0,
      angryMsg: 'スタッフ「2Fで なげちゃ ダメだよー！」'
    },
    {
      id: 'groom_2f',
      x: 42, y: 218, dir: 'right',
      style: 'groom', color: '#212121', isBride: false,
      angryTimer: 0,
      angryMsg: 'しんろう「式の まえに 当てないでー！」'
    },
    {
      id: 'bride_2f',
      x: 42, y: 234, dir: 'right',
      style: 'bride', color: '#ffffff', isBride: true,
      angryTimer: 0,
      angryMsg: 'しんぷ「きゃっ！ ドレスが よごれちゃう！」'
    }
  ]
};
```[cite: 5]

---

### 3. `data_dialogues.js`（NPCのセリフ・複数ページ会話）

ここを書き換えるだけで、ゲーム本体のロジックに触らずにセリフを調整できます。

```javascript
/* =========================================================
 * data_dialogues.js — 各NPCのセリフ・イベント文章設定
 * 配列にすると、タップごとに次のページへ進みます。
 * ========================================================= */

window.NPC_DIALOGUES = {
  // 通常NPC（talkをそのまま表示）
  staff: {
    talk: ['スタッフ「キラキラ ひかる ばしょは\n[A]ボタンで しらべられるよ！」']
  },
  guest1: {
    talk: ['ゲスト「KIYOMIZUの かいじょう、\nあおい おはなが とても きれいだなあ！」']
  },
  groom_npc: {
    talk: ['しんろう「きょうは きてくれて ありがとう！」']
  },
  groom_2f: {
    talk: ['しんろう「きょうは きてくれて ありがとう！」']
  },
  bride_npc: {
    talk: ['しんぷ「ゆっくり たのしんで いってね！」']
  },
  bride_2f: {
    talk: ['しんぷ「ゆっくり たのしんで いってね！」']
  },
  staff2: {
    talk: ['スタッフ「ひだりしたの チャペルで きょしきです！\nしんぞくひかえしつは しんろうしんぷ せんようです。」']
  },

  // 特殊イベントありNPC
  reception: {
    phase0: 'うけつけ「ようこそ！\nごしゅうぎぶくろを おねがいします！」\n（カバンから しゅうぎぶくろを とりだそう！）',
    after:  'うけつけ「ガチャコインは\nx:312 y:189 の ガチャで つかえますよ！」'
  },

  brother: {
    lines: [
      'しんぷけの おとうと「きょうは いい天気だね。」',
      'しんぷけの おとうと「池に 魚が いるらしいよ。」',
      'しんぷけの おとうと「……ひまなの？」',
      'しんぷけの おとうと「あと1回 はなしかけたら…？」'
    ],
    giveRod: 'しんぷけの おとうと「そんなに はなしかけて\nくれるなら… これ あげるよ！」\n\n【つりざお を てにいれた！】\nまえの 池で つりができるよ！',
    after:   'しんぷけの おとうと「いっぱい つってね！」'
  },

  koi_oyaji: {
    firstMeet: [
      'ふしんなおじい「……おお、おまえさんか。\n驚かせて すまんな。わしは こいおやじ じゃ。」',
      'こいおやじ「実は 昔、この池で\n金のコイキングを みたことが あるんじゃ……\nもし コイキングを つれたら\nゆずってくれんか？」'
    ],
    goldReward: [
      'こいおやじ「……！！\nこ、これじゃあ！！\n金のコイキングじゃあ！！」',
      'こいおやじ「昔 みんなに 言ったが\n信じてもらえず、人生 何もうまく\nいかなかったんじゃ……。」',
      'こいおやじ「また 見れることを\n夢見ながら、こうして この池で\n余生を 過ごしておった……。」',
      'こいおやじ「お礼と いっては なんじゃが、\nわしと 金のコイキングの 自撮り画像を\nスマホの 背景に くれてやるぞい！」'
    ],
    normalTrade: [
      'こいおやじ「おおっ！ 立派な コイキングじゃ！\n1匹 ゆずってくれるか？」',
      'こいおやじ「お礼に ガチャコイン 5まい じゃ！」\n（ガチャコイン +5まい！）'
    ],
    idle: [
      'こいおやじ「わしは 一度、ここで\n金のコイキングを みたことが あるんじゃ。」',
      'こいおやじ「コイキングが つれたら\n1匹 コイン5まいで ゆずって くれんかのう？」'
    ]
  },

  // 2F チャペル祭壇のセリフ
  chapelAltar: {
    groom: 'しんろう「きょうは いそがしい なか\nきてくれて ほんとうに ありがとう！\n\nみんなと このひを むかえられて\nほんとうに しあわせです！」',
    bride: 'しんぷ「これまで わたしたちを\nささえてくれて ありがとう！\n\nきょうは さいこうの 1にちに しようね。\nゆっくり たのしんで いってね！」'
  }
};
```[cite: 5]

---

### 4. `index_4.html` 側のつなぎ込み（ここだけ差し替え）

1. **`<script>` の直前に3ファイルを読み込む**
   ```html
   <script src="data_world.js"></script>
   <script src="data_npcs.js"></script>
   <script src="data_dialogues.js"></script>
   <script>