(() => {
  "use strict";

  const SAVE_KEY = "israelcraft-dungeons-save-v1";
  const START = { x: 2, y: 2 };
  const canvas = document.querySelector("#game-canvas");
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
  const minimapCanvas = document.querySelector("#minimap-canvas");
  const minimapContext = minimapCanvas.getContext("2d");
  if (!gl) {
    document.querySelector("#message-log").textContent = "This browser does not support WebGL, so the 3D expedition cannot start.";
    throw new Error("WebGL is required to render the 3D dungeon.");
  }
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
  let hero = { x: START.x, y: START.y, yaw: 0, hp: progress.hp };
  let paused = false;
  let finished = false;
  let switchActive = false;
  let wardUntil = 0;
  let wardReadyAt = 0;
  let pulseReadyAt = 0;
  let starfallReadyAt = 0;
  let nextGateNoticeAt = 0;
  let nextHazardAt = 0;
  let flashUntil = 0;
  let shakeUntil = 0;
  let messageUntil = 0;
  let storageWarningShown = false;
  let messageText = "";
  let gameStarted = false;
  let lastFrameAt = 0;
  let lookPointerId = null;
  let lastLookX = 0;
  let lastCanvasPointerType = "mouse";

  const MOVE_SPEED = 3.4;
  const LOOK_SENSITIVITY = 0.0025;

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
    return {
      ...base,
      ...spec,
      x: spec.x,
      y: spec.y,
      hp: spec.hp || base.hp,
      maxHp: spec.hp || base.hp,
      boss: false,
      stunnedUntil: 0,
      attackReadyAt: 0,
    };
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
    hero.yaw = 0;
    cameraState = null;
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
      `W/S WALK <span>•</span> A/D STRAFE <span>•</span> MOUSE LOOK <span>•</span> SPACE SWORD <span>•</span> E ${room().goal === "switch" ? "ACTIVATE" : "INTERACT"}`;
    document.querySelector("#pause-button").setAttribute("aria-label", paused ? "Resume game" : "Pause game");
  }

  function updateHud() {
    refreshHud();
  }

  function tileAt(x, y) {
    const rows = mapRows();
    const tileX = Math.floor(x + 0.5);
    const tileY = Math.floor(y + 0.5);
    if (tileY < 0 || tileY >= rows.length || tileX < 0 || tileX >= rows[0].length) return "#";
    return rows[tileY][tileX];
  }

  function isBlocked(x, y) {
    const radius = 0.22;
    for (const [offsetX, offsetY] of [[-radius, -radius], [radius, -radius], [-radius, radius], [radius, radius]]) {
      const tile = tileAt(x + offsetX, y + offsetY);
      if (tile === "#" || tile === "~") return true;
    }
    return false;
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
      hero.yaw = 0;
      cameraState = null;
      enemies = (room().enemies || []).map(createEnemy);
      if (room().boss) enemies.push({
        ...room().boss,
        hp: room().boss.hp, maxHp: room().boss.hp, color: palette().glow,
        accent: palette().wall, damage: 1, boss: true, stunnedUntil: 0, attackReadyAt: 0,
      });
      switchActive = false;
      announce("You wake at the chamber entrance. The room has reset; your relics remain.");
    }
    updateHud();
    saveProgress();
  }

  function isEnemyAt(x, y, ignoredEnemy = null) {
    return enemies.some((enemy) => enemy !== ignoredEnemy && Math.hypot(enemy.x - x, enemy.y - y) < (enemy.boss ? 0.62 : 0.42));
  }

  function moveHero(dx, dy) {
    if (paused || finished) return;
    const distance = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.ceil(distance / 0.1));
    const stepX = dx / steps;
    const stepY = dy / steps;
    let moved = false;
    for (let index = 0; index < steps; index += 1) {
      const nextX = hero.x + stepX;
      const nextY = hero.y + stepY;
      const door = room().goal && tileAt(nextX, nextY) === "E";
      if (door && currentGateOpen()) {
        advanceRoom();
        return;
      }
      if (isBlocked(nextX, nextY) || isEnemyAt(nextX, nextY)) {
        if (stepX && !isBlocked(nextX, hero.y) && !isEnemyAt(nextX, hero.y)) hero.x = nextX;
        if (stepY && !isBlocked(hero.x, nextY) && !isEnemyAt(hero.x, nextY)) hero.y = nextY;
        break;
      }
      if (door) {
        if (now() >= nextGateNoticeAt) {
          nextGateNoticeAt = now() + 1600;
          announce("The way is sealed. Read the chamber and finish what it asks.");
        }
        break;
      }
      hero.x = nextX;
      hero.y = nextY;
      moved = true;
    }
    if (moved && tileAt(hero.x, hero.y) === "!" && now() > nextHazardAt) {
      nextHazardAt = now() + 800;
      damageHero(1, "The heated stone");
    }
  }

  function facingStep() {
    return { x: Math.sin(hero.yaw), y: -Math.cos(hero.yaw) };
  }

  function movementDirection(forwardInput, strafeInput) {
    const forward = facingStep();
    const right = { x: Math.cos(hero.yaw), y: Math.sin(hero.yaw) };
    const x = forward.x * forwardInput + right.x * strafeInput;
    const y = forward.y * forwardInput + right.y * strafeInput;
    const length = Math.hypot(x, y);
    return length ? { x: x / length, y: y / length } : { x: 0, y: 0 };
  }

  function turnCamera(deltaX) {
    hero.yaw = Math.atan2(Math.sin(hero.yaw + deltaX * LOOK_SENSITIVITY), Math.cos(hero.yaw + deltaX * LOOK_SENSITIVITY));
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
    const target = enemies.find((enemy) => {
      const dx = enemy.x - hero.x;
      const dy = enemy.y - hero.y;
      const distance = Math.hypot(dx, dy);
      return distance < (enemy.boss ? 1.75 : 1.35) &&
        (dx * step.x + dy * step.y) / Math.max(distance, 0.001) > 0.25;
    });
    if (target) strikeEnemy(target, 1, "Wayfinder's Edge");
    else announce("Your blade cuts through empty air.");
  }

  function dash() {
    if (paused || finished || !progress.powers.includes("dash")) return;
    const step = facingStep();
    const startX = hero.x;
    const startY = hero.y;
    moveHero(step.x * 2.5, step.y * 2.5);
    if (Math.hypot(hero.x - startX, hero.y - startY) > 0.05) {
      flashUntil = now() + 150;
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
      if (Math.hypot(enemy.x - hero.x, enemy.y - hero.y) <= 4) {
        strikeEnemy(enemy, 2, "Aether Pulse");
        hit += 1;
      }
    }
    if (room().switch && Math.hypot(room().switch.x - hero.x, room().switch.y - hero.y) <= 4) {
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
        Math.hypot(chest.x - hero.x, chest.y - hero.y) <= 1) {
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
        Math.hypot(room().switch.x - hero.x, room().switch.y - hero.y) <= 1) {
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
    heldKeys.clear();
    if (paused && document.pointerLockElement === canvas) document.exitPointerLock();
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
    hero = { x: START.x, y: START.y, yaw: 0, hp: progress.hp };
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

  function drawLegacy(time) {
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

  const vertexShaderSource = `
    attribute vec3 aPosition;
    attribute vec3 aColor;
    uniform mat4 uMatrix;
    varying vec3 vColor;
    void main() {
      gl_Position = uMatrix * vec4(aPosition, 1.0);
      vColor = aColor;
    }
  `;
  const fragmentShaderSource = `
    precision mediump float;
    varying vec3 vColor;
    void main() {
      gl_FragColor = vec4(vColor, 1.0);
    }
  `;

  function compileShader(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const error = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(`Unable to compile the 3D renderer: ${error}`);
    }
    return shader;
  }

  const shaderProgram = gl.createProgram();
  gl.attachShader(shaderProgram, compileShader(gl.VERTEX_SHADER, vertexShaderSource));
  gl.attachShader(shaderProgram, compileShader(gl.FRAGMENT_SHADER, fragmentShaderSource));
  gl.linkProgram(shaderProgram);
  if (!gl.getProgramParameter(shaderProgram, gl.LINK_STATUS)) {
    throw new Error(`Unable to link the 3D renderer: ${gl.getProgramInfoLog(shaderProgram)}`);
  }
  gl.useProgram(shaderProgram);
  const vertexBuffer = gl.createBuffer();
  const positionAttribute = gl.getAttribLocation(shaderProgram, "aPosition");
  const colorAttribute = gl.getAttribLocation(shaderProgram, "aColor");
  const matrixUniform = gl.getUniformLocation(shaderProgram, "uMatrix");
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.disable(gl.CULL_FACE);
  gl.clearColor(0.035, 0.055, 0.065, 1);
  let cameraState = null;

  function colorValues(color, shade = 1) {
    const value = Number.parseInt(color.slice(1), 16);
    return [
      Math.min(1, ((value >> 16) & 255) / 255 * shade),
      Math.min(1, ((value >> 8) & 255) / 255 * shade),
      Math.min(1, (value & 255) / 255 * shade),
    ];
  }

  function addBox(vertices, x, y, z, width, height, depth, color) {
    const x0 = x - width / 2;
    const x1 = x + width / 2;
    const y0 = y - height / 2;
    const y1 = y + height / 2;
    const z0 = z - depth / 2;
    const z1 = z + depth / 2;
    const faces = [
      { shade: 1.12, points: [[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]] },
      { shade: 0.66, points: [[x0, y0, z1], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1]] },
      { shade: 0.82, points: [[x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]] },
      { shade: 0.9, points: [[x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [x0, y0, z1]] },
      { shade: 0.76, points: [[x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [x0, y0, z0]] },
      { shade: 0.97, points: [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]] },
    ];
    for (const face of faces) {
      const rgb = colorValues(color, face.shade);
      for (const index of [0, 1, 2, 0, 2, 3]) vertices.push(...face.points[index], ...rgb);
    }
  }

  function worldPoint(gridX, gridY) {
    return { x: gridX - 9, z: gridY - 6 };
  }

  function addGridCube(vertices, gridX, gridY, centerY, width, height, depth, color) {
    const point = worldPoint(gridX, gridY);
    addBox(vertices, point.x, centerY, point.z, width, height, depth, color);
  }

  function normalize(vector) {
    const length = Math.hypot(...vector) || 1;
    return vector.map((value) => value / length);
  }

  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }

  function dot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  function viewMatrix(eye, target) {
    const zAxis = normalize([eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]]);
    const xAxis = normalize(cross([0, 1, 0], zAxis));
    const yAxis = cross(zAxis, xAxis);
    return new Float32Array([
      xAxis[0], yAxis[0], zAxis[0], 0,
      xAxis[1], yAxis[1], zAxis[1], 0,
      xAxis[2], yAxis[2], zAxis[2], 0,
      -dot(xAxis, eye), -dot(yAxis, eye), -dot(zAxis, eye), 1,
    ]);
  }

  function projectionMatrix(fov, aspect, near, far) {
    const f = 1 / Math.tan(fov / 2);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) / (near - far), -1,
      0, 0, (2 * far * near) / (near - far), 0,
    ]);
  }

  function multiplyMatrices(a, b) {
    const result = new Float32Array(16);
    for (let column = 0; column < 4; column += 1) {
      for (let row = 0; row < 4; row += 1) {
        let value = 0;
        for (let index = 0; index < 4; index += 1) value += a[index * 4 + row] * b[column * 4 + index];
        result[column * 4 + row] = value;
      }
    }
    return result;
  }

  function addRoomGeometry(vertices, time) {
    const colors = palette();
    for (let y = 0; y < 12; y += 1) {
      for (let x = 0; x < 18; x += 1) {
        const tile = tileAt(x, y);
        const varied = (x * 7 + y * 11 + areaIndex) % 5 === 0;
        const floorColor = tile === "~" ? colors.water : tile === "!" ? "#6b3328" : varied ? colors.floorAlt : colors.floor;
        addGridCube(vertices, x, y, -0.06, 0.98, 0.12, 0.98, floorColor);
        if (tile === "#") {
          addGridCube(vertices, x, y, 0.72, 0.96, 1.45, 0.96, colors.wall);
          if ((x + y) % 3 === 0) addGridCube(vertices, x, y, 1.4, 0.35, 0.08, 0.18, colors.wallTop);
        } else if (tile === "~") {
          const ripple = Math.sin(time / 310 + x * 2 + y) * 0.04;
          addGridCube(vertices, x - 0.17, y, 0.045 + ripple, 0.4, 0.025, 0.035, "#b1d4d7");
          addGridCube(vertices, x + 0.18, y + 0.2, 0.04 - ripple, 0.28, 0.025, 0.035, "#8fbfc8");
        } else if (tile === "!") {
          const pulse = 0.04 + Math.sin(time / 170 + x) * 0.025;
          addGridCube(vertices, x, y, pulse, 0.76, 0.045, 0.76, colors.hazard);
          addGridCube(vertices, x - 0.08, y + 0.1, 0.09, 0.28, 0.025, 0.22, "#f7c56e");
        } else if (tile === "E") {
          const open = currentGateOpen();
          addGridCube(vertices, x - 0.36, y, 0.58, 0.16, 1.16, 0.2, colors.wallTop);
          addGridCube(vertices, x + 0.36, y, 0.58, 0.16, 1.16, 0.2, colors.wallTop);
          addGridCube(vertices, x, y, 1.2, 0.88, 0.15, 0.2, open ? "#e6ca82" : colors.wallTop);
          if (open) {
            addGridCube(vertices, x, y, 0.06 + Math.sin(time / 160) * 0.025, 0.35, 0.04, 0.12, "#ffe68d");
          } else {
            addGridCube(vertices, x - 0.13, y, 0.52, 0.045, 1, 0.09, "#bcae86");
            addGridCube(vertices, x + 0.13, y, 0.52, 0.045, 1, 0.09, "#bcae86");
          }
        }
      }
    }
  }

  function addChestGeometry(vertices, time) {
    const chest = room().chest;
    if (!chest) return;
    const opened = progress.openedChests.includes(roomId());
    addGridCube(vertices, chest.x, chest.y, 0.18, 0.62, 0.36, 0.52, opened ? "#725b3e" : "#b47c3d");
    addGridCube(vertices, chest.x, chest.y, opened ? 0.53 : 0.48, 0.66, 0.2, 0.56, opened ? "#826746" : "#d5a656");
    if (!opened) addGridCube(vertices, chest.x, chest.y, 0.61 + Math.sin(time / 120) * 0.025, 0.08, 0.08, 0.08, "#f1d48b");
  }

  function addSwitchGeometry(vertices, time) {
    const lever = room().switch;
    if (!lever) return;
    const metal = switchActive ? "#d6c174" : "#807965";
    addGridCube(vertices, lever.x, lever.y, 0.11, 0.62, 0.22, 0.54, "#302d27");
    addGridCube(vertices, lever.x, lever.y, 0.34, 0.11, 0.42, 0.12, metal);
    addGridCube(vertices, lever.x + (switchActive ? 0.18 : -0.18), lever.y, switchActive ? 0.57 : 0.42, 0.38, 0.1, 0.11, metal);
    if (switchActive) addGridCube(vertices, lever.x, lever.y, 0.03 + Math.sin(time / 180) * 0.02, 0.74, 0.025, 0.7, "#fff0a6");
  }

  function addCharacterGeometry(vertices, character, time, isHero = false) {
    const point = worldPoint(character.x, character.y);
    const scale = character.boss ? 1.42 : 1;
    const bob = Math.sin(time / (character.boss ? 110 : 150) + character.x) * 0.035;
    const bodyWidth = character.boss ? 0.84 : 0.48;
    const body = isHero ? "#4c8db6" : character.color;
    const clothes = isHero ? "#213a52" : character.accent;
    if (!isHero && now() < character.stunnedUntil) addBox(vertices, point.x, 1.8 * scale + bob, point.z, 0.12, 0.12, 0.12, "#fff2bd");
    if (isHero && now() < flashUntil && Math.floor(time / 75) % 2 === 0) return;
    addBox(vertices, point.x, 0.48 * scale + bob, point.z, bodyWidth, 0.68 * scale, 0.42 * scale, clothes);
    addBox(vertices, point.x, 0.54 * scale + bob, point.z - 0.04, bodyWidth * 0.78, 0.43 * scale, 0.46 * scale, body);
    addBox(vertices, point.x, 1.03 * scale + bob, point.z, 0.42 * scale, 0.42 * scale, 0.42 * scale, isHero ? "#dbc39a" : character.color);
    if (isHero) {
      addBox(vertices, point.x, 1.27 * scale + bob, point.z, 0.53, 0.16, 0.5, "#324b36");
      addBox(vertices, point.x, 1.39 * scale + bob, point.z, 0.32, 0.1, 0.4, "#263e30");
      const facing = facingStep();
      addBox(vertices, point.x + facing.x * 0.17, 1.04 + bob, point.z + facing.y * 0.17, Math.abs(facing.x) > 0.5 ? 0.035 : 0.1, 0.06, Math.abs(facing.y) > 0.5 ? 0.035 : 0.1, "#211f1a");
      addBox(vertices, point.x - 0.15, 0.12 + bob, point.z, 0.17, 0.22, 0.22, "#b9d1da");
      addBox(vertices, point.x + 0.15, 0.12 + bob, point.z, 0.17, 0.22, 0.22, "#b9d1da");
      const sword = facingStep();
      addBox(vertices, point.x + sword.x * 0.34, 0.62 + bob, point.z + sword.y * 0.34, 0.1, 0.42, 0.1, "#d5dfe0");
      if (now() < wardUntil) {
        for (const [dx, dz] of [[0, -0.52], [0, 0.52], [-0.52, 0], [0.52, 0]]) {
          addBox(vertices, point.x + dx, 0.9 + Math.sin(time / 85) * 0.05, point.z + dz, 0.08, 1.5, 0.08, "#c5e7a7");
        }
      }
    } else {
      addBox(vertices, point.x - 0.1 * scale, 1.04 * scale + bob, point.z + 0.18 * scale, 0.055 * scale, 0.065 * scale, 0.055 * scale, "#171b1c");
      addBox(vertices, point.x + 0.1 * scale, 1.04 * scale + bob, point.z + 0.18 * scale, 0.055 * scale, 0.065 * scale, 0.055 * scale, "#171b1c");
      if (character.hp < character.maxHp) {
        addBox(vertices, point.x, 1.65 * scale, point.z, 0.62 * scale, 0.055, 0.1, "#6a2926");
        addBox(vertices, point.x - 0.31 * scale * (1 - character.hp / character.maxHp) / 2, 1.68 * scale, point.z, 0.62 * scale * character.hp / character.maxHp, 0.04, 0.11, "#d5584a");
      }
    }
  }

  function cameraMatrix() {
    const player = worldPoint(hero.x, hero.y);
    const direction = facingStep();
    const desiredEye = [
      player.x - direction.x * 5.2,
      4.9,
      player.z - direction.y * 5.2,
    ];
    const desiredTarget = [player.x + direction.x * 0.8, 0.72, player.z + direction.y * 0.8];
    if (!cameraState) cameraState = { eye: desiredEye, target: desiredTarget };
    else {
      for (let i = 0; i < 3; i += 1) {
        cameraState.eye[i] += (desiredEye[i] - cameraState.eye[i]) * 0.16;
        cameraState.target[i] += (desiredTarget[i] - cameraState.target[i]) * 0.18;
      }
    }
    const view = viewMatrix(cameraState.eye, cameraState.target);
    const projection = projectionMatrix(Math.PI / 2.3, canvas.width / canvas.height, 0.1, 60);
    return multiplyMatrices(projection, view);
  }

  function drawMinimap() {
    const map = minimapContext;
    const width = minimapCanvas.width;
    const cell = 8;
    const left = Math.floor((width - 18 * cell) / 2);
    const top = 33;
    map.clearRect(0, 0, width, minimapCanvas.height);
    map.fillStyle = "#0c1517";
    map.fillRect(0, 0, width, minimapCanvas.height);
    map.fillStyle = "#e8dfcb";
    map.font = "bold 9px Courier New, monospace";
    map.textAlign = "left";
    map.fillText("LOCAL MAP", 9, 15);
    map.fillStyle = "#9daeb1";
    map.textAlign = "right";
    map.fillText(`${areaIndex + 1}.${roomIndex + 1}`, width - 9, 15);
    for (let y = 0; y < 12; y += 1) {
      for (let x = 0; x < 18; x += 1) {
        const tile = tileAt(x, y);
        map.fillStyle = tile === "#" ? palette().wallTop : tile === "~" ? palette().water : tile === "!" ? palette().hazard : palette().floor;
        map.fillRect(left + x * cell, top + y * cell, cell - 1, cell - 1);
        if (tile === "E") {
          map.fillStyle = currentGateOpen() ? "#ffe08a" : "#989078";
          map.fillRect(left + x * cell + 2, top + y * cell + 1, 4, 6);
        }
      }
    }
    if (room().chest && !progress.openedChests.includes(roomId())) {
      map.fillStyle = "#f1d48b";
      map.fillRect(left + room().chest.x * cell + 2, top + room().chest.y * cell + 2, 4, 4);
    }
    if (room().switch) {
      map.fillStyle = switchActive ? "#fff0a6" : "#9bc5bd";
      map.fillRect(left + room().switch.x * cell + 2, top + room().switch.y * cell + 2, 4, 4);
    }
    for (const enemy of enemies) {
      map.fillStyle = enemy.boss ? "#ff8c56" : "#e47b68";
      map.fillRect(left + enemy.x * cell + 1, top + enemy.y * cell + 1, 6, 6);
    }
    const playerX = left + hero.x * cell + cell / 2;
    const playerY = top + hero.y * cell + cell / 2;
    const facing = facingStep();
    map.fillStyle = "#f4efdf";
    map.beginPath();
    map.moveTo(playerX + facing.x * 4, playerY + facing.y * 4);
    map.lineTo(playerX - facing.x * 2 - facing.y * 2, playerY - facing.y * 2 + facing.x * 2);
    map.lineTo(playerX - facing.x * 2 + facing.y * 2, playerY - facing.y * 2 - facing.x * 2);
    map.closePath();
    map.fill();
    map.fillStyle = "#9daeb1";
    map.font = "7px Courier New, monospace";
    map.textAlign = "center";
    map.fillText("YOU", playerX, top + 12 * cell + 10);
  }

  function draw(time) {
    resizeGameCanvas();
    const vertices = [];
    addRoomGeometry(vertices, time);
    addChestGeometry(vertices, time);
    addSwitchGeometry(vertices, time);
    for (const enemy of enemies) addCharacterGeometry(vertices, enemy, time);
    addCharacterGeometry(vertices, hero, time, true);

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(...colorValues(palette().deep, 0.85), 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(shaderProgram);
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(positionAttribute);
    gl.vertexAttribPointer(positionAttribute, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(colorAttribute);
    gl.vertexAttribPointer(colorAttribute, 3, gl.FLOAT, false, 24, 12);
    gl.uniformMatrix4fv(matrixUniform, false, cameraMatrix());
    gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 6);
    drawMinimap();
  }

  function resizeGameCanvas() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(rect.width * scale);
    const height = Math.round(rect.height * scale);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
  }

  new ResizeObserver(resizeGameCanvas).observe(canvas);
  resizeGameCanvas();

  function enemyTurn(deltaTime) {
    const time = now();
    for (const enemy of enemies) {
      if (time < enemy.stunnedUntil) continue;
      const deltaX = hero.x - enemy.x;
      const deltaY = hero.y - enemy.y;
      const distance = Math.hypot(deltaX, deltaY);
      if (distance <= (enemy.boss ? 1.25 : 0.82)) {
        if (time > enemy.attackReadyAt) {
          enemy.attackReadyAt = time + (enemy.boss ? 1200 : 1550);
          damageHero(enemy.damage, enemy.name);
        }
        continue;
      }
      if (distance > 9) continue;
      const stride = (enemy.boss ? 1.05 : 0.78) * deltaTime / Math.max(distance, 0.001);
      const nextX = enemy.x + deltaX * stride;
      const nextY = enemy.y + deltaY * stride;
      if (!isBlocked(nextX, nextY) && !isEnemyAt(nextX, nextY, enemy) && tileAt(nextX, nextY) !== "E") {
        enemy.x = nextX;
        enemy.y = nextY;
      } else if (!isBlocked(nextX, enemy.y) && !isEnemyAt(nextX, enemy.y, enemy)) {
        enemy.x = nextX;
      } else if (!isBlocked(enemy.x, nextY) && !isEnemyAt(enemy.x, nextY, enemy)) {
        enemy.y = nextY;
      }
    }
  }

  function frame(time) {
    const deltaTime = lastFrameAt ? Math.min((time - lastFrameAt) / 1000, 0.05) : 0;
    lastFrameAt = time;
    if (!paused && !finished) {
      const forwardInput = Number(heldKeys.has("w") || heldKeys.has("ArrowUp")) -
        Number(heldKeys.has("s") || heldKeys.has("ArrowDown"));
      const strafeInput = Number(heldKeys.has("d") || heldKeys.has("ArrowRight")) -
        Number(heldKeys.has("a") || heldKeys.has("ArrowLeft"));
      if (forwardInput || strafeInput) {
        const direction = movementDirection(forwardInput, strafeInput);
        moveHero(direction.x * MOVE_SPEED * deltaTime, direction.y * MOVE_SPEED * deltaTime);
      }
      enemyTurn(deltaTime);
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
  canvas.addEventListener("click", (event) => {
    if (event.pointerType === "touch" || lastCanvasPointerType === "touch") return;
    if (document.pointerLockElement === canvas || !canvas.requestPointerLock) return;
    try {
      const lock = canvas.requestPointerLock();
      if (lock && typeof lock.catch === "function") {
        lock.catch(() => announce("Mouse capture was blocked. Drag across the view to look around."));
      }
    } catch (error) {
      announce("Mouse capture was blocked. Drag across the view to look around.");
    }
  });
  canvas.addEventListener("pointerdown", (event) => {
    lastCanvasPointerType = event.pointerType;
    if ((event.pointerType !== "mouse" && event.pointerType !== "touch") || event.button !== 0) return;
    lookPointerId = event.pointerId;
    lastLookX = event.clientX;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (lookPointerId !== event.pointerId || document.pointerLockElement === canvas) return;
    const deltaX = event.clientX - lastLookX;
    lastLookX = event.clientX;
    if (!paused && !finished) turnCamera(deltaX);
  });
  const stopDragLook = (event) => {
    if (lookPointerId === event.pointerId) lookPointerId = null;
  };
  canvas.addEventListener("pointerup", stopDragLook);
  canvas.addEventListener("pointercancel", stopDragLook);
  document.addEventListener("mousemove", (event) => {
    if (document.pointerLockElement === canvas && !paused && !finished) turnCamera(event.movementX);
  });
  document.addEventListener("pointerlockchange", () => {
    document.querySelector("#canvas-hint").dataset.mouseCaptured =
      document.pointerLockElement === canvas ? "true" : "false";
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
        const movement = key === "ArrowUp" ? movementDirection(1, 0) :
          key === "ArrowDown" ? movementDirection(-1, 0) :
            key === "ArrowRight" ? movementDirection(0, 1) : movementDirection(0, -1);
        moveHero(movement.x * 0.18, movement.y * 0.18);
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
