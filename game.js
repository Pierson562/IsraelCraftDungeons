(() => {
  "use strict";

  const SAVE_KEY = "israelcraft-dungeons-save-v1";
  const TILE = 32;
  const MAP_X = 96;
  const MAP_Y = 64;
  const EXIT = { x: 14, y: 10 };
  const START = { x: 2, y: 2 };
  const canvas = document.querySelector("#game-canvas");
  const ctx = canvas.getContext("2d");
  const heldKeys = new Set();
  const roomMaps = {
    mossEntry: [
      "##################", "#................#", "#...#............#", "#...#....#.......#",
      "#.........#......#", "#................#", "#..#.............#", "#..#......#......#",
      "#.........#......#", "#................#", "#.............E..#", "##################",
    ],
    mossPuzzle: [
      "##################", "#....#...........#", "#....#...........#", "#...........#....#",
      "#..#........#....#", "#..#.............#", "#................#", "#..........#.....#",
      "#..........#.....#", "#................#", "#.............E..#", "##################",
    ],
    mossBoss: [
      "##################", "#................#", "#..#........#....#", "#..#........#....#",
      "#................#", "#......####......#", "#................#", "#................#",
      "#....#......#....#", "#................#", "#.............E..#", "##################",
    ],
    tideEntry: [
      "##################", "#................#", "#..~~~...........#", "#..~~~..#........#",
      "#.......#........#", "#.......#..~~~...#", "#..........~~~...#", "#..#.............#",
      "#..#......#......#", "#.................".slice(0, 18), "#.............E..#", "##################",
    ],
    tidePuzzle: [
      "##################", "#................#", "#......#.........#", "#..~~~.#.........#",
      "#..~~~...........#", "#......#.........#", "#......#....~~~..#", "#...........~~~..#",
      "#...........~~~..#", "#................#", "#.............E..#", "##################",
    ],
    tideBoss: [
      "##################", "#................#", "#..~~~...........#", "#..~~~...........#",
      "#................#", "#.......##.......#", "#.......##.......#", "#................#",
      "#...........~~~..#", "#...........~~~..#", "#.............E..#", "##################",
    ],
    emberEntry: [
      "##################", "#................#", "#..!!............#", "#..!!....#.......#",
      "#.........#......#", "#.........#......#", "#................#", "#....#...........#",
      "#....#......!!...#", "#...........!!...#", "#.............E..#", "##################",
    ],
    emberPuzzle: [
      "##################", "#................#", "#....#...........#", "#....#...........#",
      "#..!!............#", "#..!!....#.......#", "#.........#......#", "#.........#......#",
      "#.................".slice(0, 18), "#...........!!...#", "#.............E..#", "##################",
    ],
    emberBoss: [
      "##################", "#................#", "#..!!............#", "#..!!............#",
      "#...........!!...#", "#...........!!...#", "#................#", "#.......##.......#",
      "#.......##.......#", "#................#", "#.............E..#", "##################",
    ],
    crownEntry: [
      "##################", "#................#", "#....#...........#", "#....#...........#",
      "#................#", "#..#.........#...#", "#..#.........#...#", "#................#",
      "#...........#....#", "#...........#....#", "#.............E..#", "##################",
    ],
    crownPuzzle: [
      "##################", "#................#", "#..#..........#..#", "#..#..........#..#",
      "#................#", "#......####......#", "#................#", "#..#..........#..#",
      "#..#..........#..#", "#................#", "#.............E..#", "##################",
    ],
    crownBoss: [
      "##################", "#................#", "#................#", "#....#......#....#",
      "#....#......#....#", "#................#", "#.......##.......#", "#.......##.......#",
      "#................#", "#................#", "#.............E..#", "##################",
    ],
  };

  const areas = [
    {
      name: "Mosswood Bastion",
      palette: { floor: "#455849", floorAlt: "#4b5e4d", wall: "#26362d", wallTop: "#65765a", deep: "#17251f", water: "#367a8d", hazard: "#c67338", glow: "#a9c776" },
      rooms: [
        { title: "The Root Gate", map: "mossEntry", goal: "clear", note: "The old watchtower's sentries still answer the bell.", enemies: [{ x: 8, y: 3, type: "mossling" }, { x: 12, y: 7, type: "mossling" }, { x: 6, y: 9, type: "thornling" }], chest: { x: 3, y: 8, reward: "potion" } },
        { title: "The Listening Grove", map: "mossPuzzle", goal: "switch", note: "Three roots meet at the listening stone. Wake it.", switch: { x: 13, y: 5 }, enemies: [{ x: 5, y: 8, type: "thornling" }] },
        { title: "Briarwarden's Court", map: "mossBoss", goal: "boss", note: "The Briar Warden is bound to the tower, not its king.", boss: { x: 9, y: 4, type: "briarwarden", name: "Briar Warden", hp: 5 } },
      ],
    },
    {
      name: "Sunken Archive",
      palette: { floor: "#3d6572", floorAlt: "#446f7c", wall: "#293d4b", wallTop: "#668391", deep: "#162732", water: "#21688e", hazard: "#d3b86c", glow: "#b0d7dc" },
      rooms: [
        { title: "The Silted Index", map: "tideEntry", goal: "clear", note: "The catalogue's keepers patrol by the old light.", enemies: [{ x: 8, y: 4, type: "drifter" }, { x: 13, y: 8, type: "drifter" }, { x: 5, y: 9, type: "mirrorling" }], chest: { x: 3, y: 6, reward: "shards" } },
        { title: "The Mirror Stacks", map: "tidePuzzle", goal: "switch", note: "A lens still points at the archive's buried heart.", switch: { x: 14, y: 5 }, enemies: [{ x: 5, y: 8, type: "mirrorling" }] },
        { title: "The Quiet Curator", map: "tideBoss", goal: "boss", note: "The Curator guards a map of a shore that no longer exists.", boss: { x: 9, y: 4, type: "curator", name: "Drowned Curator", hp: 6 } },
      ],
    },
    {
      name: "Ember Vault",
      palette: { floor: "#725447", floorAlt: "#805c48", wall: "#40342f", wallTop: "#a0704e", deep: "#241c1a", water: "#45677b", hazard: "#ef6e35", glow: "#ffc46b" },
      rooms: [
        { title: "The Cinder Walk", map: "emberEntry", goal: "clear", note: "The forge is warm. It should have been cold for centuries.", enemies: [{ x: 8, y: 3, type: "cinderling" }, { x: 12, y: 7, type: "ashguard" }, { x: 5, y: 9, type: "cinderling" }], chest: { x: 3, y: 7, reward: "potion" } },
        { title: "The Living Anvil", map: "emberPuzzle", goal: "switch", note: "The anvil remembers the hammer. Give it a spark.", switch: { x: 13, y: 4 }, enemies: [{ x: 7, y: 8, type: "ashguard" }] },
        { title: "The Cinder Colossus", map: "emberBoss", goal: "boss", note: "Something has mistaken the forge-fire for a heart.", boss: { x: 9, y: 4, type: "colossus", name: "Cinder Colossus", hp: 7 } },
      ],
    },
    {
      name: "Crown Keep",
      palette: { floor: "#55556b", floorAlt: "#606078", wall: "#333244", wallTop: "#77748c", deep: "#1d1b29", water: "#4b7180", hazard: "#b95c59", glow: "#d5b9eb" },
      rooms: [
        { title: "The Royal Vestibule", map: "crownEntry", goal: "clear", note: "The royal guard has kept its final watch.", enemies: [{ x: 8, y: 4, type: "oathbound" }, { x: 13, y: 7, type: "shade" }, { x: 5, y: 9, type: "oathbound" }], chest: { x: 3, y: 8, reward: "shards" } },
        { title: "The Unsworn Hall", map: "crownPuzzle", goal: "switch", note: "The old oath has a witness. Find the stone that heard it.", switch: { x: 9, y: 5 }, enemies: [{ x: 4, y: 8, type: "shade" }, { x: 13, y: 8, type: "shade" }] },
        { title: "The Hollow Throne", map: "crownBoss", goal: "boss", note: "The last sovereign waits for an answer, not a challenger.", boss: { x: 9, y: 4, type: "sovereign", name: "Hollow Sovereign", hp: 9 } },
      ],
    },
  ];

  for (const [name, rows] of Object.entries(roomMaps)) {
    const width = rows[0].length;
    if (rows.some((row) => row.length !== width) || rows.length !== 12 || width !== 18) {
      throw new Error(`Room map ${name} must be a 18 by 12 grid.`);
    }
  }

  const enemyCatalog = {
    mossling: { name: "Mossling", hp: 2, color: "#a4c96e", accent: "#355f43", damage: 1 },
    thornling: { name: "Thornling", hp: 3, color: "#bd8b59", accent: "#714a3a", damage: 1 },
    drifter: { name: "Silt Drifter", hp: 2, color: "#8fc6d1", accent: "#397486", damage: 1 },
    mirrorling: { name: "Mirrorling", hp: 3, color: "#d2e0d5", accent: "#779ca5", damage: 1 },
    cinderling: { name: "Cinderling", hp: 2, color: "#f4a052", accent: "#ab4934", damage: 1 },
    ashguard: { name: "Ash Guard", hp: 4, color: "#d17b4c", accent: "#713b35", damage: 1 },
    oathbound: { name: "Oathbound", hp: 4, color: "#b3a5cc", accent: "#584d75", damage: 1 },
    shade: { name: "Keep Shade", hp: 3, color: "#8b82b1", accent: "#413957", damage: 1 },
  };

  function initialProgress() {
    return {
      unlockedArea: 0,
      completedBosses: [],
      powers: ["dash"],
      shards: 0,
      potions: 2,
      maxHp: 5,
      hp: 5,
      area: 0,
      room: 0,
      openedChests: [],
      campaignComplete: false,
    };
  }

  function loadProgress() {
    let raw;
    try {
      raw = localStorage.getItem(SAVE_KEY);
    } catch (error) {
      document.querySelector("#save-label").textContent = "SAVE UNAVAILABLE";
      return initialProgress();
    }
    if (!raw) return initialProgress();
    try {
      const saved = JSON.parse(raw);
      if (!saved || !Number.isInteger(saved.area) || saved.area < 0 || saved.area > 3 ||
          !Number.isInteger(saved.room) || saved.room < 0 || saved.room > 2 ||
          !Number.isInteger(saved.unlockedArea) || saved.unlockedArea < 0 || saved.unlockedArea > 3 ||
          !Array.isArray(saved.powers) || !Array.isArray(saved.completedBosses) ||
          !Number.isInteger(saved.maxHp) || saved.maxHp < 5 || saved.maxHp > 9 ||
          !Number.isInteger(saved.hp) || saved.hp < 0 || saved.hp > saved.maxHp ||
          !Number.isInteger(saved.potions) || saved.potions < 0 || saved.potions > 99 ||
          !Number.isInteger(saved.shards) || saved.shards < 0 || !Array.isArray(saved.openedChests)) {
        throw new Error("Save data has an unexpected shape.");
      }
      return { ...initialProgress(), ...saved, hp: Math.max(1, saved.hp) };
    } catch (error) {
      try {
        localStorage.removeItem(SAVE_KEY);
        document.querySelector("#save-label").textContent = "SAVE RESET";
      } catch (storageError) {
        document.querySelector("#save-label").textContent = "SAVE UNAVAILABLE";
      }
      document.querySelector("#message-log").textContent = "The field journal was unreadable, so a fresh page has been opened.";
      return initialProgress();
    }
  }

  let progress = loadProgress();
  let areaIndex = Math.min(progress.area, progress.unlockedArea);
  let roomIndex = progress.room;
  let currentRoom;
  let enemies = [];
  let hero = { x: START.x, y: START.y, facing: "right", hp: progress.hp };
  let paused = false;
  let finished = false;
  let switchActive = false;
  let wardUntil = 0;
  let wardReadyAt = 0;
  let pulseReadyAt = 0;
  let starfallReadyAt = 0;
  let nextMoveAt = 0;
  let nextEnemyTurnAt = 0;
  let nextHazardAt = 0;
  let flashUntil = 0;
  let shakeUntil = 0;
  let messageUntil = 0;
  let storageWarningShown = false;
  let messageText = "";
  let gameStarted = false;

  const palette = () => areas[areaIndex].palette;
  const area = () => areas[areaIndex];
  const room = () => area().rooms[roomIndex];
  const mapRows = () => roomMaps[room().map];
  const roomId = () => `${areaIndex}-${roomIndex}`;
  const now = () => performance.now();

  function saveProgress() {
    progress.area = areaIndex;
    progress.room = roomIndex;
    progress.hp = hero.hp;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
      document.querySelector("#save-label").textContent = "AUTOSAVE ON";
    } catch (error) {
      document.querySelector("#save-label").textContent = "SAVE UNAVAILABLE";
      if (!storageWarningShown) {
        storageWarningShown = true;
        announce("Browser storage is unavailable. Progress will not survive a reload.");
      }
    }
  }

  function announce(text, duration = 2600) {
    messageText = text;
    messageUntil = now() + duration;
    document.querySelector("#message-log").textContent = text;
  }

  function createEnemy(spec) {
    const base = enemyCatalog[spec.type];
    return { ...base, ...spec, hp: spec.hp || base.hp, maxHp: spec.hp || base.hp, boss: false, stunnedUntil: 0, attackReadyAt: 0 };
  }

  function loadRoom() {
    currentRoom = room();
    switchActive = false;
    enemies = (currentRoom.enemies || []).map(createEnemy);
    if (currentRoom.boss && !(progress.campaignComplete && areaIndex === 3 && roomIndex === 2)) {
      enemies.push({
        ...currentRoom.boss,
        hp: currentRoom.boss.hp,
        maxHp: currentRoom.boss.hp,
        color: palette().glow,
        accent: palette().wall,
        damage: 1,
        boss: true,
        stunnedUntil: 0,
        attackReadyAt: 0,
      });
    }
    hero.x = START.x;
    hero.y = START.y;
    hero.facing = "right";
    nextMoveAt = 0;
    nextEnemyTurnAt = now() + 550;
    updateHud();
    saveProgress();
  }

  function currentGateOpen() {
    if (currentRoom.goal === "clear") return enemies.length === 0;
    if (currentRoom.goal === "switch") return switchActive;
    if (currentRoom.goal === "boss") return enemies.length === 0;
    return false;
  }

  function refreshHud() {
    const totalChambers = areas.reduce((sum, item) => sum + item.rooms.length, 0);
    const chamber = areaIndex * 3 + roomIndex + 1;
    document.querySelector("#region-label").textContent = area().name.toUpperCase();
    document.querySelector("#room-label").textContent = room().title.toUpperCase();
    document.querySelector("#depth-label").textContent = `DEPTH ${String(chamber).padStart(2, "0")} / ${totalChambers}`;
    document.querySelector("#room-count").textContent = `CHAMBER ${String(chamber).padStart(2, "0")} / ${totalChambers}`;
    document.querySelector("#health-text").textContent = `${hero.hp} / ${progress.maxHp}`;
    document.querySelector("#potion-count").textContent = String(progress.potions);
    document.querySelector("#shard-count").textContent = String(progress.shards);
    const hearts = document.querySelector("#hearts");
    hearts.replaceChildren();
    for (let i = 0; i < progress.maxHp; i += 1) {
      const heart = document.createElement("span");
      heart.textContent = "♥";
      if (i >= hero.hp) heart.className = "heart-empty";
      hearts.append(heart);
    }
    hearts.setAttribute("aria-label", `${hero.hp} of ${progress.maxHp} health`);
    const powerRows = [
      ["sword", "Wayfinder's Edge", "SPACE"],
      ["dash", "Harestep Sigil", "SHIFT"],
      ["pulse", "Aether Pulse", "Q"],
      ["ward", "Thorn Ward", "R"],
      ["starfall", "Starfall", "T"],
    ];
    const powerList = document.querySelector("#power-list");
    powerList.replaceChildren();
    for (const [id, label, key] of powerRows) {
      const unlocked = id === "sword" || progress.powers.includes(id);
      const row = document.createElement("div");
      row.className = `power-row${unlocked ? "" : " locked"}`;
      const name = document.createElement("span");
      name.textContent = label;
      const shortcut = document.createElement("b");
      shortcut.textContent = unlocked ? key : "SEALED";
      row.append(name, shortcut);
      powerList.append(row);
    }
    document.querySelector("#objective-text").textContent = room().note;
    const gate = currentGateOpen();
    const objectiveStatus = document.querySelector("#objective-status");
    const objectiveProgress = document.querySelector("#objective-progress");
    let status = "GATE SEALED";
    let percent = 0;
    if (room().goal === "clear") {
      const total = room().enemies.length;
      const defeated = total - enemies.length;
      percent = total ? (defeated / total) * 100 : 100;
      status = gate ? "CHAMBER CLEARED" : `${enemies.length} SENTR${enemies.length === 1 ? "Y" : "IES"} REMAIN`;
    } else if (room().goal === "switch") {
      percent = switchActive ? 100 : 0;
      status = switchActive ? "MECHANISM AWAKENED" : "ACTIVATE THE MECHANISM";
    } else {
      const boss = enemies.find((enemy) => enemy.boss);
      percent = boss ? ((boss.maxHp - boss.hp) / boss.maxHp) * 100 : 100;
      status = boss ? `${boss.name.toUpperCase()} // ${boss.hp} VITAL` : "GUARDIAN DEFEATED";
    }
    objectiveStatus.textContent = status;
    objectiveProgress.style.width = `${percent}%`;
    const gateLabel = document.querySelector("#room-gate");
    gateLabel.textContent = gate ? (roomIndex === 2 && areaIndex === 3 ? "THE KEEP IS SILENT" : "EXIT OPEN") : "GATE SEALED";
    gateLabel.style.color = gate ? "#9cc779" : "";
    document.querySelector("#canvas-hint").innerHTML =
      `WASD / ARROWS MOVE <span>•</span> SPACE SWORD <span>•</span> E ${room().goal === "switch" ? "ACTIVATE" : "INTERACT"}`;
    document.querySelector("#pause-button").setAttribute("aria-label", paused ? "Resume game" : "Pause game");
  }

  function updateHud() {
    refreshHud();
  }

  function tileAt(x, y) {
    const rows = mapRows();
    if (y < 0 || y >= rows.length || x < 0 || x >= rows[0].length) return "#";
    return rows[y][x];
  }

  function isBlocked(x, y) {
    const tile = tileAt(x, y);
    return tile === "#" || tile === "~";
  }

  function damageHero(amount, source) {
    if (now() < wardUntil) {
      wardUntil = 0;
      hero.hp = Math.min(progress.maxHp, hero.hp + 1);
      announce("Thorn Ward catches the blow and returns a heart.");
      updateHud();
      return;
    }
    if (now() < flashUntil) return;
    hero.hp = Math.max(0, hero.hp - amount);
    flashUntil = now() + 650;
    shakeUntil = now() + 180;
    announce(source ? `${source} strikes you. Find a little room to breathe.` : "The deep bites back.");
    if (hero.hp <= 0) {
      hero.hp = Math.max(1, Math.ceil(progress.maxHp / 2));
      hero.x = START.x;
      hero.y = START.y;
      enemies = (room().enemies || []).map(createEnemy);
      if (room().boss) enemies.push({
        ...room().boss, hp: room().boss.hp, maxHp: room().boss.hp, color: palette().glow,
        accent: palette().wall, damage: 1, boss: true, stunnedUntil: 0, attackReadyAt: 0,
      });
      switchActive = false;
      announce("You wake at the chamber entrance. The room has reset; your relics remain.");
    }
    updateHud();
    saveProgress();
  }

  function isEnemyAt(x, y) {
    return enemies.some((enemy) => enemy.x === x && enemy.y === y);
  }

  function moveHero(dx, dy) {
    if (paused || finished || now() < nextMoveAt) return;
    nextMoveAt = now() + 135;
    if (dx > 0) hero.facing = "right";
    else if (dx < 0) hero.facing = "left";
    else if (dy > 0) hero.facing = "down";
    else if (dy < 0) hero.facing = "up";
    const x = hero.x + dx;
    const y = hero.y + dy;
    const tile = tileAt(x, y);
    if (tile === "E") {
      if (currentGateOpen()) advanceRoom();
      else announce("The way is sealed. Read the chamber and finish what it asks.");
      return;
    }
    if (isBlocked(x, y) || isEnemyAt(x, y)) return;
    hero.x = x;
    hero.y = y;
    if (tile === "!") {
      if (now() > nextHazardAt) {
        nextHazardAt = now() + 800;
        damageHero(1, "The heated stone");
      }
    }
    if (now() < wardUntil) wardUntil = Math.min(wardUntil, now() + 120);
  }

  function facingStep() {
    if (hero.facing === "up") return { x: 0, y: -1 };
    if (hero.facing === "down") return { x: 0, y: 1 };
    if (hero.facing === "left") return { x: -1, y: 0 };
    return { x: 1, y: 0 };
  }

  function strikeEnemy(enemy, damage, powerName) {
    enemy.hp -= damage;
    enemy.stunnedUntil = now() + 700;
    if (enemy.hp <= 0) {
      enemies = enemies.filter((item) => item !== enemy);
      if (enemy.boss) {
        const bossKey = String(areaIndex);
        if (!progress.completedBosses.includes(bossKey)) {
          progress.completedBosses.push(bossKey);
          if (areaIndex < 3) progress.unlockedArea = Math.max(progress.unlockedArea, areaIndex + 1);
          if (areaIndex === 0 && !progress.powers.includes("pulse")) progress.powers.push("pulse");
          if (areaIndex === 1 && !progress.powers.includes("ward")) progress.powers.push("ward");
          if (areaIndex === 2 && !progress.powers.includes("starfall")) progress.powers.push("starfall");
          if (areaIndex === 1 || areaIndex === 3) progress.maxHp = Math.min(9, progress.maxHp + 1);
          hero.hp = Math.min(progress.maxHp, hero.hp + 2);
          announce(`${enemy.name} falls. A new route opens, and an old power stirs.`);
        } else {
          announce(`${enemy.name} is defeated. The exit is open.`);
        }
      } else {
        progress.shards += 1;
        announce(`${enemy.name} fades. You recover a relic shard.`);
      }
      updateHud();
      saveProgress();
    } else {
      announce(`${powerName} lands. ${enemy.name}: ${enemy.hp} remaining.`);
      updateHud();
    }
  }

  function swordAttack() {
    if (paused || finished) return;
    const step = facingStep();
    const target = enemies.find((enemy) => enemy.x === hero.x + step.x && enemy.y === hero.y + step.y);
    if (target) strikeEnemy(target, 1, "Wayfinder's Edge");
    else announce("Your blade cuts through empty air.");
  }

  function dash() {
    if (paused || finished || !progress.powers.includes("dash")) return;
    const step = facingStep();
    let moved = 0;
    for (let i = 0; i < 3; i += 1) {
      const x = hero.x + step.x;
      const y = hero.y + step.y;
      if (isBlocked(x, y) || isEnemyAt(x, y) || tileAt(x, y) === "E") break;
      hero.x = x;
      hero.y = y;
      moved += 1;
    }
    if (moved) {
      flashUntil = now() + 150;
      nextMoveAt = now() + 220;
      announce("Harestep! You slip through the danger.");
    } else announce("There is no room to dash.");
  }

  function aetherPulse() {
    if (paused || finished || !progress.powers.includes("pulse")) return;
    if (now() < pulseReadyAt) {
      announce(`Aether Pulse recharges in ${Math.ceil((pulseReadyAt - now()) / 1000)}s.`);
      return;
    }
    pulseReadyAt = now() + 6500;
    let hit = 0;
    for (const enemy of [...enemies]) {
      if (Math.abs(enemy.x - hero.x) + Math.abs(enemy.y - hero.y) <= 4) {
        strikeEnemy(enemy, 2, "Aether Pulse");
        hit += 1;
      }
    }
    if (room().switch && Math.abs(room().switch.x - hero.x) + Math.abs(room().switch.y - hero.y) <= 4) {
      switchActive = true;
      announce("Aether Pulse wakes the listening stone. The sealed way answers.");
      updateHud();
    } else if (!hit) announce("Aether Pulse rolls out into the dark.");
  }

  function thornWard() {
    if (paused || finished || !progress.powers.includes("ward")) return;
    if (now() < wardReadyAt) {
      announce(`Thorn Ward recharges in ${Math.ceil((wardReadyAt - now()) / 1000)}s.`);
      return;
    }
    wardReadyAt = now() + 6500;
    wardUntil = now() + 3500;
    announce("Thorn Ward unfurls around you. The next hit will mend a heart.");
  }

  function starfall() {
    if (paused || finished || !progress.powers.includes("starfall")) return;
    if (now() < starfallReadyAt) {
      announce(`Starfall recharges in ${Math.ceil((starfallReadyAt - now()) / 1000)}s.`);
      return;
    }
    starfallReadyAt = now() + 12000;
    const targets = [...enemies];
    for (const enemy of targets) strikeEnemy(enemy, 2, "Starfall");
    if (!targets.length) announce("Starfall lights the empty chamber.");
  }

  function interact() {
    if (paused || finished) return;
    const chest = room().chest;
    if (chest && !progress.openedChests.includes(roomId()) &&
        Math.abs(chest.x - hero.x) + Math.abs(chest.y - hero.y) <= 1) {
      progress.openedChests.push(roomId());
      if (chest.reward === "potion") {
        progress.potions += 1;
        announce("A sealed flask is still good. One potion recovered.");
      } else {
        progress.shards += 3;
        announce("The chest holds three relic shards, carefully wrapped in waxed cloth.");
      }
      updateHud();
      saveProgress();
      return;
    }
    if (room().switch && !switchActive &&
        Math.abs(room().switch.x - hero.x) + Math.abs(room().switch.y - hero.y) <= 1) {
      switchActive = true;
      announce("The mechanism clicks. Somewhere, a lock remembers how to open.");
      updateHud();
      return;
    }
    announce("Nothing nearby answers your hand.");
  }

  function usePotion() {
    if (paused || finished) return;
    if (hero.hp >= progress.maxHp) {
      announce("You are already at full strength.");
    } else if (progress.potions < 1) {
      announce("Your field flask is empty.");
    } else {
      progress.potions -= 1;
      hero.hp = Math.min(progress.maxHp, hero.hp + 2);
      announce("A warm draught restores your strength.");
      updateHud();
      saveProgress();
    }
  }

  function advanceRoom() {
    if (roomIndex < 2) {
      roomIndex += 1;
    } else if (areaIndex < 3) {
      areaIndex += 1;
      roomIndex = 0;
      announce(`${area().name}: the air changes. Your next map is blank.`, 4000);
    } else {
      finished = true;
      progress.campaignComplete = true;
      showOverlay("EXPEDITION COMPLETE", "The Hollow Sovereign's last oath falls quiet.", "The old kingdom is yours to explore now. Your field journal has recorded the route.", "KEEP EXPLORING");
      progress.area = 3;
      progress.room = 2;
      saveProgress();
      return;
    }
    loadRoom();
    announce(room().note, 3200);
  }

  function togglePause(force) {
    if (finished) return;
    paused = typeof force === "boolean" ? force : !paused;
    const overlay = document.querySelector("#canvas-overlay");
    if (paused) showOverlay("EXPEDITION PAUSED", "The deep can wait.", "Catch your breath. Your progress is saved automatically.", "CONTINUE");
    else overlay.hidden = true;
    updateHud();
  }

  function showOverlay(eyebrow, title, copy, button) {
    document.querySelector("#overlay-eyebrow").textContent = eyebrow;
    document.querySelector("#overlay-title").textContent = title;
    document.querySelector("#overlay-copy").textContent = copy;
    document.querySelector("#overlay-button").textContent = button;
    document.querySelector("#canvas-overlay").hidden = false;
  }

  function resetCampaign() {
    if (!window.confirm("Restart the campaign? This clears your locally saved expedition.")) return;
    progress = initialProgress();
    hero = { x: START.x, y: START.y, facing: "right", hp: progress.hp };
    areaIndex = 0;
    roomIndex = 0;
    paused = false;
    finished = false;
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch (error) {
      document.querySelector("#save-label").textContent = "SAVE UNAVAILABLE";
    }
    document.querySelector("#canvas-overlay").hidden = true;
    loadRoom();
    announce("A new field journal. The gate waits.", 3200);
  }

  function handleKey(key) {
    if (key === " " || key === "Spacebar") swordAttack();
    else if (key === "Shift") dash();
    else if (key.toLowerCase() === "q") aetherPulse();
    else if (key.toLowerCase() === "r") thornWard();
    else if (key.toLowerCase() === "t") starfall();
    else if (key.toLowerCase() === "e") interact();
    else if (key.toLowerCase() === "f") usePotion();
    else if (key.toLowerCase() === "p") togglePause();
  }

  function renderTile(x, y, tile, time) {
    const colors = palette();
    const px = MAP_X + x * TILE;
    const py = MAP_Y + y * TILE;
    if (tile === "#") {
      ctx.fillStyle = colors.wall;
      ctx.fillRect(px, py, TILE, TILE);
      ctx.fillStyle = colors.wallTop;
      ctx.fillRect(px + 2, py + 2, TILE - 4, 4);
      ctx.fillStyle = colors.deep;
      ctx.fillRect(px + 2, py + 8, TILE - 4, TILE - 10);
      ctx.fillStyle = colors.wallTop;
      ctx.fillRect(px + ((x + y) % 2 ? 7 : 18), py + 15, 3, 3);
      ctx.fillRect(px + ((x + y) % 2 ? 21 : 8), py + 24, 3, 2);
      return;
    }
    ctx.fillStyle = (x * 7 + y * 11) % 5 === 0 ? colors.floorAlt : colors.floor;
    ctx.fillRect(px, py, TILE, TILE);
    ctx.fillStyle = "rgb(0 0 0 / 10%)";
    ctx.fillRect(px, py + TILE - 2, TILE, 2);
    if ((x * 3 + y * 5 + areaIndex) % 4 === 0) {
      ctx.fillStyle = "rgb(235 221 176 / 13%)";
      ctx.fillRect(px + 7, py + 9, 3, 3);
      ctx.fillRect(px + 21, py + 20, 2, 2);
    }
    if (tile === "~") {
      ctx.fillStyle = colors.water;
      ctx.fillRect(px + 1, py + 1, TILE - 2, TILE - 2);
      ctx.fillStyle = "rgb(194 228 226 / 60%)";
      const ripple = Math.floor((time / 180 + x + y) % 12);
      ctx.fillRect(px + 5 + ripple, py + 10, 9, 2);
      ctx.fillRect(px + 14 - ripple / 2, py + 21, 8, 2);
    }
    if (tile === "!") {
      ctx.fillStyle = "#5f2d29";
      ctx.fillRect(px + 1, py + 1, TILE - 2, TILE - 2);
      ctx.fillStyle = colors.hazard;
      ctx.fillRect(px + 3, py + 5 + Math.sin(time / 160 + x) * 2, TILE - 6, 8);
      ctx.fillStyle = "#f4c368";
      ctx.fillRect(px + 9, py + 18, 12, 4);
    }
    if (tile === "E") {
      const open = currentGateOpen();
      ctx.fillStyle = open ? "rgb(220 184 104 / 38%)" : "rgb(17 22 22 / 80%)";
      ctx.fillRect(px + 4, py + 3, TILE - 8, TILE - 4);
      ctx.fillStyle = open ? "#e6ca82" : "#7f7a69";
      ctx.fillRect(px + 3, py + 3, TILE - 6, 3);
      ctx.fillRect(px + 3, py + 3, 3, TILE - 4);
      ctx.fillRect(px + TILE - 6, py + 3, 3, TILE - 4);
      if (open) {
        ctx.fillStyle = `rgb(255 227 144 / ${0.38 + Math.sin(time / 160) * 0.2})`;
        ctx.fillRect(px + 11, py + 8, 10, 17);
      } else {
        ctx.fillStyle = "#bcae86";
        ctx.fillRect(px + 10, py + 4, 3, 25);
        ctx.fillRect(px + 19, py + 4, 3, 25);
      }
    }
  }

  function drawChest(time) {
    const chest = room().chest;
    if (!chest) return;
    const px = MAP_X + chest.x * TILE;
    const py = MAP_Y + chest.y * TILE;
    const opened = progress.openedChests.includes(roomId());
    ctx.fillStyle = "rgb(0 0 0 / 28%)";
    ctx.fillRect(px + 6, py + 24, 22, 4);
    ctx.fillStyle = opened ? "#654d36" : "#b47c3d";
    ctx.fillRect(px + 6, py + 12, 21, 12);
    ctx.fillStyle = opened ? "#826746" : "#d5a656";
    ctx.fillRect(px + 6, py + 8, 21, 8);
    ctx.fillStyle = "#42362a";
    ctx.fillRect(px + 6, py + 14, 21, 3);
    ctx.fillRect(px + 15, py + 14, 4, 6);
    if (!opened) {
      ctx.fillStyle = "#f1d48b";
      ctx.fillRect(px + 16, py + 15, 2, 2 + Math.sin(time / 120) * 1.4);
    }
  }

  function drawSwitch(time) {
    const lever = room().switch;
    if (!lever) return;
    const px = MAP_X + lever.x * TILE;
    const py = MAP_Y + lever.y * TILE;
    ctx.fillStyle = "#252725";
    ctx.fillRect(px + 7, py + 19, 19, 7);
    ctx.fillStyle = switchActive ? "#d6c174" : "#847b62";
    ctx.fillRect(px + 12, py + (switchActive ? 7 : 13), 4, 12);
    ctx.fillRect(px + (switchActive ? 17 : 10), py + (switchActive ? 6 : 12), 9, 4);
    ctx.fillStyle = switchActive ? "#fff0a6" : "#bdb39a";
    ctx.fillRect(px + 18, py + (switchActive ? 6 : 12), 4, 4);
    if (switchActive) {
      ctx.fillStyle = `rgb(255 229 147 / ${0.22 + Math.sin(time / 180) * 0.12})`;
      ctx.fillRect(px - 5, py - 5, TILE + 10, TILE + 10);
    }
  }

  function drawEnemy(enemy, time) {
    const px = MAP_X + enemy.x * TILE;
    const py = MAP_Y + enemy.y * TILE;
    const bob = Math.sin(time / (enemy.boss ? 110 : 150) + enemy.x) * (enemy.boss ? 2 : 1.5);
    ctx.fillStyle = "rgb(0 0 0 / 35%)";
    ctx.fillRect(px + (enemy.boss ? 3 : 7), py + 26, enemy.boss ? 26 : 18, 4);
    if (enemy.boss) {
      ctx.fillStyle = enemy.accent;
      ctx.fillRect(px + 4, py + 8 + bob, 24, 21);
      ctx.fillRect(px + 8, py + 3 + bob, 16, 8);
      ctx.fillStyle = enemy.color;
      ctx.fillRect(px + 7, py + 8 + bob, 18, 12);
      ctx.fillRect(px + 2, py + 14 + bob, 5, 11);
      ctx.fillRect(px + 25, py + 14 + bob, 5, 11);
      ctx.fillStyle = "#201c20";
      ctx.fillRect(px + 11, py + 12 + bob, 3, 3);
      ctx.fillRect(px + 20, py + 12 + bob, 3, 3);
      ctx.fillStyle = "#f5e5bb";
      ctx.fillRect(px + 9, py - 3, 14, 3);
      ctx.fillStyle = "#bf5146";
      ctx.fillRect(px + 10, py - 2, 12 * (enemy.hp / enemy.maxHp), 1);
    } else {
      ctx.fillStyle = enemy.accent;
      ctx.fillRect(px + 7, py + 10 + bob, 18, 15);
      ctx.fillRect(px + 4, py + 15 + bob, 24, 8);
      ctx.fillStyle = enemy.color;
      ctx.fillRect(px + 8, py + 8 + bob, 16, 14);
      ctx.fillStyle = "#171b1c";
      ctx.fillRect(px + 11, py + 14 + bob, 3, 3);
      ctx.fillRect(px + 19, py + 14 + bob, 3, 3);
      if (enemy.hp < enemy.maxHp) {
        ctx.fillStyle = "#c34f43";
        ctx.fillRect(px + 9, py + 5, 14 * (enemy.hp / enemy.maxHp), 2);
      }
    }
    if (now() < enemy.stunnedUntil) {
      ctx.fillStyle = "#fff2bd";
      ctx.fillRect(px + 14, py - 3, 4, 4);
    }
  }

  function drawHero(time) {
    const px = MAP_X + hero.x * TILE;
    const py = MAP_Y + hero.y * TILE;
    const bob = heldKeys.size && !paused ? Math.sin(time / 45) * 1.5 : 0;
    ctx.fillStyle = "rgb(0 0 0 / 35%)";
    ctx.fillRect(px + 7, py + 26, 19, 4);
    if (now() < wardUntil) {
      ctx.strokeStyle = `rgb(197 231 167 / ${.7 + Math.sin(time / 85) * .2})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px + 16, py + 16, 18, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (now() < flashUntil && Math.floor(time / 75) % 2 === 0) return;
    ctx.fillStyle = "#213a52";
    ctx.fillRect(px + 8, py + 13 + bob, 16, 13);
    ctx.fillStyle = "#4c8db6";
    ctx.fillRect(px + 9, py + 14 + bob, 14, 8);
    ctx.fillStyle = "#dbc39a";
    ctx.fillRect(px + 10, py + 4 + bob, 12, 11);
    ctx.fillStyle = "#324b36";
    ctx.fillRect(px + 8, py + 3 + bob, 16, 5);
    ctx.fillRect(px + 11, py + bob, 10, 4);
    ctx.fillStyle = "#211f1a";
    if (hero.facing === "left") ctx.fillRect(px + 10, py + 9 + bob, 2, 2);
    else if (hero.facing === "right") ctx.fillRect(px + 20, py + 9 + bob, 2, 2);
    else {
      ctx.fillRect(px + 11, py + 9 + bob, 2, 2);
      ctx.fillRect(px + 19, py + 9 + bob, 2, 2);
    }
    ctx.fillStyle = "#b9d1da";
    ctx.fillRect(px + 9, py + 24 + bob, 6, 4);
    ctx.fillRect(px + 18, py + 24 + bob, 6, 4);
  }

  function draw(time) {
    ctx.fillStyle = "#10171a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const offsetX = now() < shakeUntil ? Math.sin(time / 16) * 3 : 0;
    ctx.save();
    ctx.translate(offsetX, 0);
    ctx.fillStyle = palette().deep;
    ctx.fillRect(MAP_X - 9, MAP_Y - 9, 18 * TILE + 18, 12 * TILE + 18);
    ctx.strokeStyle = "rgb(227 209 162 / 30%)";
    ctx.strokeRect(MAP_X - 8.5, MAP_Y - 8.5, 18 * TILE + 17, 12 * TILE + 17);
    for (let y = 0; y < 12; y += 1) {
      for (let x = 0; x < 18; x += 1) renderTile(x, y, tileAt(x, y), time);
    }
    drawChest(time);
    drawSwitch(time);
    for (const enemy of enemies) drawEnemy(enemy, time);
    drawHero(time);
    ctx.restore();
  }

  function enemyTurn() {
    const time = now();
    for (const enemy of enemies) {
      if (time < enemy.stunnedUntil) continue;
      const distance = Math.abs(enemy.x - hero.x) + Math.abs(enemy.y - hero.y);
      if (distance <= (enemy.boss ? 2 : 1)) {
        if (time > enemy.attackReadyAt) {
          enemy.attackReadyAt = time + (enemy.boss ? 1200 : 1550);
          damageHero(enemy.damage, enemy.name);
        }
        continue;
      }
      if (distance > (enemy.boss ? 9 : 7)) continue;
      const choices = [
        { x: Math.sign(hero.x - enemy.x), y: 0 },
        { x: 0, y: Math.sign(hero.y - enemy.y) },
      ].filter((step) => step.x || step.y);
      if (Math.random() < 0.24) choices.reverse();
      for (const step of choices) {
        const x = enemy.x + step.x;
        const y = enemy.y + step.y;
        if (!isBlocked(x, y) && !isEnemyAt(x, y) && !(x === hero.x && y === hero.y) && tileAt(x, y) !== "E") {
          enemy.x = x;
          enemy.y = y;
          break;
        }
      }
    }
    updateHud();
  }

  function frame(time) {
    if (!paused && !finished) {
      const vertical = heldKeys.has("ArrowUp") || heldKeys.has("w") ? -1 : heldKeys.has("ArrowDown") || heldKeys.has("s") ? 1 : 0;
      const horizontal = heldKeys.has("ArrowLeft") || heldKeys.has("a") ? -1 : heldKeys.has("ArrowRight") || heldKeys.has("d") ? 1 : 0;
      if (vertical || horizontal) {
        if (horizontal) moveHero(horizontal, 0);
        else moveHero(0, vertical);
      }
      if (time >= nextEnemyTurnAt) {
        nextEnemyTurnAt = time + 650;
        enemyTurn();
      }
      if (messageText && time > messageUntil) {
        messageText = "";
        document.querySelector("#message-log").textContent = room().note;
      }
    }
    draw(time);
    requestAnimationFrame(frame);
  }

  document.addEventListener("keydown", (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Shift"].includes(event.key)) event.preventDefault();
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d"].includes(key)) {
      heldKeys.add(key);
      return;
    }
    if (event.repeat) return;
    handleKey(key);
  });
  document.addEventListener("keyup", (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    heldKeys.delete(key);
  });
  window.addEventListener("blur", () => heldKeys.clear());
  document.querySelector("#pause-button").addEventListener("click", () => togglePause());
  document.querySelector("#overlay-button").addEventListener("click", () => {
    if (finished) {
      finished = false;
      document.querySelector("#canvas-overlay").hidden = true;
      announce("The expedition is complete. Walk the Keep at your own pace.");
    } else togglePause(false);
  });
  document.querySelector("#reset-button").addEventListener("click", resetCampaign);

  for (const button of document.querySelectorAll("[data-key]")) {
    const key = button.dataset.key;
    const isDirection = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key);
    if (isDirection) {
      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        heldKeys.add(key);
        const step = {
          ArrowUp: { x: 0, y: -1 },
          ArrowDown: { x: 0, y: 1 },
          ArrowLeft: { x: -1, y: 0 },
          ArrowRight: { x: 1, y: 0 },
        }[key];
        moveHero(step.x, step.y);
      });
      const release = () => heldKeys.delete(key);
      button.addEventListener("pointerup", release);
      button.addEventListener("pointercancel", release);
      button.addEventListener("lostpointercapture", release);
    } else {
      button.addEventListener("click", () => handleKey(key));
    }
  }

  loadRoom();
  if (progress.campaignComplete) {
    finished = true;
    showOverlay("EXPEDITION COMPLETE", "The Hollow Sovereign's last oath falls quiet.", "The old kingdom is yours to explore now. Your field journal has recorded the route.", "KEEP EXPLORING");
  } else if (!gameStarted) {
    gameStarted = true;
    announce(room().note, 3600);
  }
  requestAnimationFrame(frame);
})();
