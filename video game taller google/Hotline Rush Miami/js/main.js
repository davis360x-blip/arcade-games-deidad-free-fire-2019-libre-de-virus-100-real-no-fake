/**
 * HOTLINE RUSH MIAMI — Bucle principal, combate DOOM 1993, pisos y audio
 */
(function (global) {
  "use strict";

  const {
    createWallTextures,
    createSprites,
    drawMaskPortrait,
    drawWeaponViewmodel,
    RaycasterEngine,
    HotlineDoomAudio,
    ensureCombatSprites,
    hydrateFloorEntities,
    performPlayerAttack,
    updateCombat
  } = global.HotlineDoom;

  const canvas = document.getElementById("doom-canvas");
  const ctx = canvas.getContext("2d");
  const faceCanvas = document.getElementById("hud-face");
  const faceCtx = faceCanvas.getContext("2d");

  const ui = {
    scoreTag: document.getElementById("hud-score-tag"),
    health: document.getElementById("hud-health"),
    ammo: document.getElementById("hud-ammo"),
    weapon: document.getElementById("hud-weapon"),
    floor: document.getElementById("hud-floor"),
    promptHint: document.getElementById("prompt-hint"),
    overlay: document.getElementById("game-overlay"),
    kicker: document.getElementById("overlay-kicker"),
    title: document.getElementById("overlay-title"),
    subtitle: document.getElementById("overlay-subtitle"),
    maskGrid: document.getElementById("mask-selector"),
    maskButtons: Array.from(document.querySelectorAll(".mask-btn")),
    weaponChips: Array.from(document.querySelectorAll(".weapon-chip")),
    btnPrimary: document.getElementById("btn-primary"),
    btnSound: document.getElementById("btn-sound"),
    btnMusic: document.getElementById("btn-music"),
    musicInput: document.getElementById("music-input"),
    btnMap: document.getElementById("btn-map"),
    btnPause: document.getElementById("btn-pause"),
    btnForward: document.getElementById("btn-forward"),
    btnBackward: document.getElementById("btn-backward"),
    btnStrafeLeft: document.getElementById("btn-strafe-left"),
    btnStrafeRight: document.getElementById("btn-strafe-right"),
    btnTurnLeft: document.getElementById("btn-turn-left"),
    btnTurnRight: document.getElementById("btn-turn-right"),
    btnFire: document.getElementById("btn-fire"),
    btnDoor: document.getElementById("btn-door")
  };

  const MASKS = {
    richard: {
      id: "richard",
      name: "RICHARD (GALLO)",
      moveSpeed: 3.15,
      health: 100,
      startWeapon: 1,
      ammo: { 1: 24, 2: 8, 3: 30 }
    },
    tony: {
      id: "tony",
      name: "TONY (TIGRE)",
      moveSpeed: 3.6,
      health: 100,
      startWeapon: 0,
      ammo: { 1: 12, 2: 4, 3: 0 }
    },
    brandon: {
      id: "brandon",
      name: "BRANDON (PANTERA)",
      moveSpeed: 4.35,
      health: 90,
      startWeapon: 1,
      ammo: { 1: 18, 2: 6, 3: 24 }
    },
    mark: {
      id: "mark",
      name: "MARK (OSO)",
      moveSpeed: 2.85,
      health: 130,
      startWeapon: 3,
      ammo: { 1: 24, 2: 12, 3: 60 }
    }
  };

  const WEAPONS = [
    { id: 0, name: "BATE", cooldown: 0.25 },
    { id: 1, name: "PISTOLA", cooldown: 0.24 },
    { id: 2, name: "ESCOPETA", cooldown: 0.52 },
    { id: 3, name: "UZI", cooldown: 0.11 }
  ];

  const wallTextures = createWallTextures();
  const sprites = createSprites();
  ensureCombatSprites(sprites);

  const engine = new RaycasterEngine(wallTextures, sprites);
  const audio = new HotlineDoomAudio();

  const player = {
    x: 3.5,
    y: 13.7,
    dirX: 0,
    dirY: -1,
    planeX: 0.66,
    planeY: 0,
    radius: 0.24,
    health: 100,
    maxHealth: 100,
    maskId: "richard",
    weaponIndex: 1,
    ammo: { 1: 24, 2: 8, 3: 30 },
    bobClock: 0,
    isMoving: false,
    attackTimer: 0
  };

  const game = {
    state: "menu", // menu | playing | paused | gameover | victory
    score: 0,
    combo: 1,
    comboTimer: 0,
    floorClearedNotified: false,
    showMinimap: true,
    shakeTime: 0,
    damageFlash: 0,
    hitMarkerTimer: 0,
    bannerText: "",
    bannerTimer: 0,
    clock: 0,
    lastTimestamp: 0,
    lastTouchX: null
  };

  const input = {
    forward: false,
    backward: false,
    strafeLeft: false,
    strafeRight: false,
    turnLeft: false,
    turnRight: false,
    fire: false
  };

  function showBanner(text, duration) {
    game.bannerText = text;
    game.bannerTimer = duration || 1.6;
  }

  function pad(value, digits) {
    return String(value).padStart(digits, "0");
  }

  function updateHud() {
    const weapon = WEAPONS[player.weaponIndex];
    const ammoVal = player.weaponIndex === 0 ? "∞" : String(player.ammo[player.weaponIndex] ?? 0);
    const aliveEnemies = engine.getAliveEnemyCount();

    ui.scoreTag.textContent = `SCORE ${pad(game.score, 5)} • x${game.combo} • RUSOS ${pad(aliveEnemies, 2)}`;
    ui.health.textContent = `${Math.max(0, player.health)}%`;
    ui.ammo.textContent = ammoVal;
    ui.weapon.textContent =
      player.weaponIndex === 0 && player.maskId === "tony" ? "PUÑOS" : weapon.name;
    ui.floor.textContent = pad(engine.floorIndex + 1, 2);

    ui.btnSound.textContent = audio.isMuted() ? "AUDIO: OFF" : "AUDIO: ON";
    ui.btnPause.textContent = game.state === "paused" ? "SEGUIR" : "PAUSA";
    ui.btnMap.textContent = game.showMinimap ? "MAPA: ON" : "MAPA: OFF";

    ui.weaponChips.forEach((chip) => {
      const idx = Number(chip.dataset.weapon);
      chip.classList.toggle("is-active", idx === player.weaponIndex);
      if (idx === 0) {
        chip.textContent = player.maskId === "tony" ? "1: PUÑOS" : "1: BATE";
      }
    });

    ui.maskButtons.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.mask === player.maskId);
    });
  }

  function applyMask(maskId) {
    const mask = MASKS[maskId] || MASKS.richard;
    player.maskId = mask.id;
    player.maxHealth = mask.health;
    player.health = mask.health;
    player.weaponIndex = mask.startWeapon;
    player.ammo = Object.assign({}, mask.ammo);
    updateHud();
  }

  function placePlayerAtFloorSpawn() {
    const spawn = engine.getCurrentSpawn();
    player.x = spawn.x;
    player.y = spawn.y;
    player.dirX = 0;
    player.dirY = -1;
    player.planeX = 0.66;
    player.planeY = 0;
    player.bobClock = 0;
    player.attackTimer = 0;
  }

  function loadFloor(floorIdx) {
    engine.loadFloor(floorIdx);
    hydrateFloorEntities(engine.entities);
    placePlayerAtFloorSpawn();
    game.floorClearedNotified = false;
    showBanner(engine.getCurrentFloorName(), 1.8);
    updateHud();
  }

  function startMission() {
    audio.unlock();
    audio.resumeMusic();
    game.score = 0;
    game.combo = 1;
    game.comboTimer = 0;
    game.damageFlash = 0;
    game.hitMarkerTimer = 0;
    applyMask(player.maskId);
    loadFloor(0);
    game.state = "playing";
    ui.overlay.classList.remove("is-visible");
    updateHud();
  }

  function triggerEndOverlay(kicker, title, subtitle, btnLabel) {
    if (global.document.pointerLockElement === canvas) {
      global.document.exitPointerLock();
    }
    audio.pauseMusic();
    ui.kicker.textContent = kicker;
    ui.title.textContent = title;
    ui.subtitle.textContent = subtitle;
    ui.maskGrid.classList.remove("is-hidden");
    ui.btnPrimary.textContent = btnLabel;
    ui.overlay.classList.add("is-visible");
    updateHud();
  }

  function togglePause() {
    if (game.state === "playing") {
      game.state = "paused";
      audio.pauseMusic();
      if (global.document.pointerLockElement === canvas) {
        global.document.exitPointerLock();
      }
      ui.kicker.textContent = "CINTA PAUSADA // 1993";
      ui.title.textContent = "PAUSA";
      ui.subtitle.textContent = "Pulsa CONTINUAR o P para volver al edificio.";
      ui.maskGrid.classList.add("is-hidden");
      ui.btnPrimary.textContent = "CONTINUAR";
      ui.overlay.classList.add("is-visible");
      updateHud();
    } else if (game.state === "paused") {
      audio.unlock();
      audio.resumeMusic();
      game.state = "playing";
      ui.overlay.classList.remove("is-visible");
      updateHud();
    }
  }

  function rotatePlayer(angle) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    const oldDirX = player.dirX;
    player.dirX = player.dirX * cos - player.dirY * sin;
    player.dirY = oldDirX * sin + player.dirY * cos;

    const oldPlaneX = player.planeX;
    player.planeX = player.planeX * cos - player.planeY * sin;
    player.planeY = oldPlaneX * sin + player.planeY * cos;
  }

  function canStandAt(x, y) {
    const r = player.radius;
    return (
      !engine.isBlocked(x - r, y - r) &&
      !engine.isBlocked(x + r, y - r) &&
      !engine.isBlocked(x - r, y + r) &&
      !engine.isBlocked(x + r, y + r)
    );
  }

  function movePlayer(dx, dy) {
    if (canStandAt(player.x + dx, player.y)) {
      player.x += dx;
    }
    if (canStandAt(player.x, player.y + dy)) {
      player.y += dy;
    }
  }

  const combatCallbacks = {
    onEnemyKilled(enemy) {
      game.score += enemy.points * game.combo;
      game.combo = Math.min(10, game.combo + 1);
      game.comboTimer = 3.5;
      game.shakeTime = 0.1;

      if (engine.getAliveEnemyCount() === 0 && !game.floorClearedNotified) {
        game.floorClearedNotified = true;
        audio.playFloorClear();
        showBanner("PISO LIMPIO // VE A EXIT", 2.4);
      }
      updateHud();
    },
    onPlayerHurt(damage) {
      player.health = Math.max(0, player.health - damage);
      game.damageFlash = 0.45;
      game.shakeTime = 0.16;
      updateHud();

      if (player.health <= 0) {
        game.state = "gameover";
        audio.playGameOver();
        triggerEndOverlay(
          "SEÑAL CORTADA // 1993",
          "YOU DIED",
          `Piso ${pad(engine.floorIndex + 1, 2)} • Score final: ${pad(game.score, 5)}. Elige máscara para reintentar.`,
          "REINTENTAR"
        );
      }
    },
    onAmmoPickup() {
      player.ammo[1] += 12;
      player.ammo[2] += 4;
      player.ammo[3] += 20;
      showBanner("+MUNICIÓN", 0.9);
      updateHud();
    },
    onMedkitPickup(healAmount) {
      player.health = Math.min(player.maxHealth, player.health + healAmount);
      showBanner(`+SALUD (${player.health}%)`, 0.9);
      updateHud();
    }
  };

  function triggerAttack() {
    if (game.state !== "playing" || player.attackTimer > 0) return;

    const weapon = WEAPONS[player.weaponIndex];
    if (player.weaponIndex > 0) {
      const currentAmmo = player.ammo[player.weaponIndex] || 0;
      if (currentAmmo <= 0) {
        player.weaponIndex = 0;
        updateHud();
        return;
      }
      player.ammo[player.weaponIndex] = currentAmmo - 1;
      game.shakeTime = 0.08;
    }

    player.attackTimer = weapon.cooldown;
    const hit = performPlayerAttack(player, engine, audio, combatCallbacks);
    if (hit) {
      game.hitMarkerTimer = 0.12;
    }
    updateHud();
  }

  function selectWeapon(index) {
    if (index < 0 || index >= WEAPONS.length) return;
    player.weaponIndex = index;
    updateHud();
  }

  function advanceFloorOrVictory() {
    audio.playFloorClear();
    if (engine.floorIndex + 1 < engine.getTotalFloors()) {
      loadFloor(engine.floorIndex + 1);
    } else {
      game.state = "victory";
      triggerEndOverlay(
        "EDIFICIO DESPEJADO // MISIÓN COMPLETA",
        "STAGE CLEAR!",
        `Limpiaste todos los pisos. Puntuación final: ${pad(game.score, 5)}.`,
        "JUGAR DE NUEVO"
      );
    }
  }

  function update(dt) {
    game.clock += dt;

    if (game.shakeTime > 0) {
      game.shakeTime = Math.max(0, game.shakeTime - dt);
    }
    if (game.damageFlash > 0) {
      game.damageFlash = Math.max(0, game.damageFlash - dt * 1.4);
    }
    if (game.hitMarkerTimer > 0) {
      game.hitMarkerTimer = Math.max(0, game.hitMarkerTimer - dt);
    }
    if (game.bannerTimer > 0) {
      game.bannerTimer = Math.max(0, game.bannerTimer - dt);
    }

    if (game.state !== "playing") return;

    if (game.combo > 1) {
      game.comboTimer -= dt;
      if (game.comboTimer <= 0) {
        game.combo = 1;
        updateHud();
      }
    }

    engine.updateDoors(dt);
    updateCombat(dt, player, engine, audio, combatCallbacks);
    if (game.state !== "playing") return;

    if (player.attackTimer > 0) {
      player.attackTimer = Math.max(0, player.attackTimer - dt);
    }

    if (input.fire && player.attackTimer <= 0) {
      triggerAttack();
    }

    const rotSpeed = 2.4;
    if (input.turnLeft) rotatePlayer(-rotSpeed * dt);
    if (input.turnRight) rotatePlayer(rotSpeed * dt);

    const mask = MASKS[player.maskId] || MASKS.richard;
    const moveStep = mask.moveSpeed * dt;
    let moveX = 0;
    let moveY = 0;

    if (input.forward) {
      moveX += player.dirX * moveStep;
      moveY += player.dirY * moveStep;
    }
    if (input.backward) {
      moveX -= player.dirX * moveStep;
      moveY -= player.dirY * moveStep;
    }
    if (input.strafeRight) {
      moveX += -player.dirY * moveStep;
      moveY += player.dirX * moveStep;
    }
    if (input.strafeLeft) {
      moveX += player.dirY * moveStep;
      moveY += -player.dirX * moveStep;
    }

    player.isMoving = Math.abs(moveX) > 0.0001 || Math.abs(moveY) > 0.0001;
    if (player.isMoving) {
      movePlayer(moveX, moveY);
      player.bobClock += dt * 10;
    }

    // Comprobar si está junto a una puerta o al ascensor EXIT
    const nearExit = engine.isNearExit(player.x, player.y);
    const aliveEnemies = engine.getAliveEnemyCount();

    if (nearExit) {
      if (aliveEnemies === 0) {
        advanceFloorOrVictory();
        return;
      }
      ui.promptHint.textContent = `ELIMINA ${aliveEnemies} RUSOS PARA USAR EXIT`;
      ui.promptHint.classList.remove("is-hidden");
    } else {
      const nearDoor = engine.findInteractableDoor(player.x, player.y, player.dirX, player.dirY);
      if (nearDoor) {
        ui.promptHint.textContent = "PULSA [E] O PUERTA PARA ABRIR";
        ui.promptHint.classList.remove("is-hidden");
      } else {
        ui.promptHint.classList.add("is-hidden");
      }
    }
  }

  function render() {
    ctx.save();
    if (game.shakeTime > 0) {
      ctx.translate((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4);
    }

    engine.renderScene(ctx, player, canvas.width, canvas.height);

    const bobX = player.isMoving ? Math.cos(player.bobClock) * 6 : 0;
    const bobY = player.isMoving ? Math.abs(Math.sin(player.bobClock)) * 6 : 0;
    drawWeaponViewmodel(
      ctx,
      canvas.width,
      canvas.height,
      player.weaponIndex,
      bobX,
      bobY,
      player.attackTimer,
      player.maskId
    );

    // Mira central + hitmarker
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    ctx.fillStyle = game.hitMarkerTimer > 0 ? "#ff1e42" : "rgba(0, 240, 255, 0.88)";
    ctx.fillRect(cx - 4, cy, 3, 1);
    ctx.fillRect(cx + 2, cy, 3, 1);
    ctx.fillRect(cx, cy - 4, 1, 3);
    ctx.fillRect(cx, cy + 2, 1, 3);

    if (game.hitMarkerTimer > 0) {
      ctx.strokeStyle = "#fcee0a";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy - 5);
      ctx.lineTo(cx - 2, cy - 2);
      ctx.moveTo(cx + 5, cy - 5);
      ctx.lineTo(cx + 2, cy - 2);
      ctx.moveTo(cx - 5, cy + 5);
      ctx.lineTo(cx - 2, cy + 2);
      ctx.moveTo(cx + 5, cy + 5);
      ctx.lineTo(cx + 2, cy + 2);
      ctx.stroke();
    }

    if (game.showMinimap) {
      engine.drawMinimap(ctx, player);
    }

    ctx.restore();

    // Flash rojo al recibir daño
    if (game.damageFlash > 0) {
      ctx.save();
      ctx.globalAlpha = game.damageFlash;
      ctx.fillStyle = "#ff1e42";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }

    // Banner de piso o aviso
    if (game.bannerTimer > 0 && game.bannerText) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, game.bannerTimer * 1.6);
      ctx.fillStyle = "rgba(8, 2, 16, 0.82)";
      ctx.fillRect(28, 26, canvas.width - 56, 24);
      ctx.strokeStyle = "#ff007f";
      ctx.strokeRect(28, 26, canvas.width - 56, 24);
      ctx.fillStyle = "#fcee0a";
      ctx.font = 'bold 12px "Impact", "Arial Black", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(game.bannerText, canvas.width / 2, 38);
      ctx.restore();
    }

    drawMaskPortrait(faceCtx, player.maskId, game.clock, player.isMoving);
  }

  function loop(timestamp) {
    if (!game.lastTimestamp) game.lastTimestamp = timestamp;
    const dt = Math.min((timestamp - game.lastTimestamp) / 1000, 0.033);
    game.lastTimestamp = timestamp;

    update(dt);
    render();
    global.requestAnimationFrame(loop);
  }

  function bindHoldButton(button, keyName) {
    const press = (e) => {
      e.preventDefault();
      audio.unlock();
      input[keyName] = true;
    };
    const release = (e) => {
      e.preventDefault();
      input[keyName] = false;
    };

    button.addEventListener("pointerdown", press);
    button.addEventListener("pointerup", release);
    button.addEventListener("pointerleave", release);
    button.addEventListener("pointercancel", release);
  }

  function tryOpenDoor() {
    if (game.state !== "playing") return;
    if (engine.toggleNearestDoor(player.x, player.y, player.dirX, player.dirY)) {
      audio.playDoor();
    }
  }

  function registerEvents() {
    ui.btnPrimary.addEventListener("click", () => {
      if (game.state === "paused") {
        togglePause();
      } else {
        startMission();
      }
    });

    ui.btnPause.addEventListener("click", togglePause);
    ui.btnSound.addEventListener("click", () => {
      audio.unlock();
      audio.toggleMute();
      updateHud();
    });

    ui.btnMusic.addEventListener("click", () => {
      audio.unlock();
      if (audio.tracks.length === 0) {
        ui.musicInput.click();
      } else {
        const name = audio.playRandomTrack();
        if (name) showBanner(`♪ ${name.slice(0, 22)}`, 1.1);
      }
    });

    ui.musicInput.addEventListener("change", (event) => {
      const count = audio.setTracksFromFiles(event.target.files);
      if (count > 0) {
        ui.btnMusic.textContent = "MÚSICA ▶▶";
      }
      event.target.value = "";
    });

    ui.btnMap.addEventListener("click", () => {
      game.showMinimap = !game.showMinimap;
      updateHud();
    });

    ui.maskButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        audio.unlock();
        applyMask(btn.dataset.mask);
      });
    });

    ui.weaponChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        audio.unlock();
        selectWeapon(Number(chip.dataset.weapon));
      });
    });

    bindHoldButton(ui.btnForward, "forward");
    bindHoldButton(ui.btnBackward, "backward");
    bindHoldButton(ui.btnStrafeLeft, "strafeLeft");
    bindHoldButton(ui.btnStrafeRight, "strafeRight");
    bindHoldButton(ui.btnTurnLeft, "turnLeft");
    bindHoldButton(ui.btnTurnRight, "turnRight");
    bindHoldButton(ui.btnFire, "fire");
    ui.btnDoor.addEventListener("click", tryOpenDoor);

    canvas.addEventListener("pointerdown", (event) => {
      audio.unlock();
      if (game.state !== "playing") return;
      if (event.pointerType === "mouse") {
        if (global.document.pointerLockElement !== canvas && canvas.requestPointerLock) {
          try {
            canvas.requestPointerLock();
          } catch (_err) {
            // Ignorar
          }
        }
        triggerAttack();
      } else {
        game.lastTouchX = event.clientX;
      }
    });

    canvas.addEventListener("pointermove", (event) => {
      if (game.state !== "playing" || event.pointerType === "mouse") return;
      if (game.lastTouchX !== null) {
        const deltaX = event.clientX - game.lastTouchX;
        game.lastTouchX = event.clientX;
        rotatePlayer(deltaX * 0.008);
      }
    });

    canvas.addEventListener("pointerup", () => {
      game.lastTouchX = null;
    });

    global.document.addEventListener("mousemove", (event) => {
      if (game.state === "playing" && global.document.pointerLockElement === canvas) {
        rotatePlayer(event.movementX * 0.0028);
      }
    });

    global.addEventListener("keydown", (event) => {
      audio.unlock();
      if (event.code === "KeyW" || event.code === "ArrowUp") input.forward = true;
      else if (event.code === "KeyS" || event.code === "ArrowDown") input.backward = true;
      else if (event.code === "KeyA") input.strafeLeft = true;
      else if (event.code === "KeyD") input.strafeRight = true;
      else if (event.code === "ArrowLeft" || event.code === "KeyQ") input.turnLeft = true;
      else if (event.code === "ArrowRight") input.turnRight = true;
      else if (event.code === "Space") {
        event.preventDefault();
        if (game.state === "menu" || game.state === "gameover" || game.state === "victory") {
          startMission();
        } else if (game.state === "playing") {
          input.fire = true;
        }
      } else if (event.code === "KeyE" || event.code === "KeyF") {
        tryOpenDoor();
      } else if (event.code === "KeyM" || event.code === "Tab") {
        event.preventDefault();
        game.showMinimap = !game.showMinimap;
        updateHud();
      } else if (event.code === "KeyP") {
        togglePause();
      } else if (event.code === "Digit1") selectWeapon(0);
      else if (event.code === "Digit2") selectWeapon(1);
      else if (event.code === "Digit3") selectWeapon(2);
      else if (event.code === "Digit4") selectWeapon(3);
    });

    global.addEventListener("keyup", (event) => {
      if (event.code === "KeyW" || event.code === "ArrowUp") input.forward = false;
      else if (event.code === "KeyS" || event.code === "ArrowDown") input.backward = false;
      else if (event.code === "KeyA") input.strafeLeft = false;
      else if (event.code === "KeyD") input.strafeRight = false;
      else if (event.code === "ArrowLeft" || event.code === "KeyQ") input.turnLeft = false;
      else if (event.code === "ArrowRight") input.turnRight = false;
      else if (event.code === "Space") input.fire = false;
    });
  }

  hydrateFloorEntities(engine.entities);
  applyMask("richard");
  registerEvents();
  global.requestAnimationFrame(loop);
})(window);
