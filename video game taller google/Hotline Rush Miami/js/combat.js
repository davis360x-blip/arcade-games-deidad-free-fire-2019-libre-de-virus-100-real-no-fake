/**
 * HOTLINE RUSH MIAMI — Combate, IA de mafiosos rusos, drops e items
 */
(function (global) {
  "use strict";

  const { TEX_SIZE } = global.HotlineDoom;

  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }

  /**
   * Registra sprites adicionales de combate (abatido, disparo enemigo, botiquín).
   */
  function ensureCombatSprites(sprites) {
    if (!sprites.mobster_dead) {
      const c = makeCanvas(TEX_SIZE, TEX_SIZE);
      const g = c.getContext("2d");
      // Charco de sangre neón/carmesí
      g.fillStyle = "#b80d2c";
      g.fillRect(8, 46, 48, 14);
      g.fillStyle = "#ff1e42";
      g.fillRect(14, 48, 36, 8);
      // Cuerpo caído en traje blanco
      g.fillStyle = "#dce6f2";
      g.fillRect(14, 42, 30, 10);
      g.fillStyle = "#00f0ff";
      g.fillRect(26, 43, 8, 6);
      // Cabeza caída
      g.fillStyle = "#e8ad88";
      g.fillRect(42, 43, 10, 9);
      g.fillStyle = "#090212";
      g.fillRect(46, 45, 4, 3);
      sprites.mobster_dead = c;
    }

    if (!sprites.mobster_fire) {
      const c = makeCanvas(TEX_SIZE, TEX_SIZE);
      const g = c.getContext("2d");
      if (sprites.mobster_pistol_a) {
        g.drawImage(sprites.mobster_pistol_a, 0, 0);
      }
      // Fogonazo amarillo/magenta
      g.fillStyle = "#fcee0a";
      g.fillRect(27, 23, 10, 10);
      g.fillStyle = "#ff007f";
      g.fillRect(29, 25, 6, 6);
      sprites.mobster_fire = c;
    }

    if (!sprites.prop_medkit) {
      const c = makeCanvas(TEX_SIZE, TEX_SIZE);
      const g = c.getContext("2d");
      g.fillStyle = "#f4f7fc";
      g.fillRect(18, 40, 28, 18);
      g.strokeStyle = "#00f0ff";
      g.lineWidth = 2;
      g.strokeRect(18, 40, 28, 18);
      g.fillStyle = "#ff1e42";
      g.fillRect(29, 43, 6, 12);
      g.fillRect(26, 46, 12, 6);
      sprites.prop_medkit = c;
    }
  }

  function hydrateFloorEntities(entities) {
    for (let i = 0; i < entities.length; i += 1) {
      const e = entities[i];
      if (e.kind !== "enemy") continue;

      const isHeavy = e.sprite === "mobster_heavy";
      const isShotgun = e.sprite === "mobster_shotgun";

      e.baseSprite = e.sprite;
      e.alive = true;
      e.hp = isHeavy ? 110 : isShotgun ? 65 : 40;
      e.speed = isHeavy ? 1.15 : isShotgun ? 1.35 : 1.65;
      e.damage = isShotgun ? 16 : isHeavy ? 14 : 9;
      e.fireRate = isShotgun ? 1.5 : isHeavy ? 0.95 : 1.15;
      e.fireTimer = 0.4 + Math.random() * 0.6;
      e.flashTimer = 0;
      e.walkClock = Math.random() * 6;
      e.state = "idle"; // idle | chase
      e.points = isHeavy ? 350 : isShotgun ? 250 : 150;
    }
  }

  function alertNearbyEnemies(entities, originX, originY, radius) {
    const r2 = radius * radius;
    for (let i = 0; i < entities.length; i += 1) {
      const e = entities[i];
      if (e.kind !== "enemy" || !e.alive) continue;
      const dx = e.x - originX;
      const dy = e.y - originY;
      if (dx * dx + dy * dy <= r2) {
        e.state = "chase";
      }
    }
  }

  /**
   * Disparo o golpe cuerpo a cuerpo del jugador (hitscan con Z/LOS).
   */
  function performPlayerAttack(player, engine, audio, callbacks) {
    const isMelee = player.weaponIndex === 0;
    const isShotgun = player.weaponIndex === 2;
    const isUzi = player.weaponIndex === 3;

    if (isMelee) {
      audio.playMeleeSwing();
    } else if (isShotgun) {
      audio.playShotgun();
      alertNearbyEnemies(engine.entities, player.x, player.y, 9.0);
    } else if (isUzi) {
      audio.playUzi();
      alertNearbyEnemies(engine.entities, player.x, player.y, 7.5);
    } else {
      audio.playPistol();
      alertNearbyEnemies(engine.entities, player.x, player.y, 7.5);
    }

    const pellets = isShotgun ? 5 : 1;
    const spreadRad = isShotgun ? 0.14 : isUzi ? 0.05 : 0.02;
    const maxRange = isMelee ? 1.75 : 14.0;
    const baseDamage = isMelee
      ? player.maskId === "tony"
        ? 95
        : 45
      : isShotgun
        ? 24
        : isUzi
          ? 22
          : 34;

    const baseAngle = Math.atan2(player.dirY, player.dirX);
    let hitAny = false;
    let killedAny = false;

    for (let p = 0; p < pellets; p += 1) {
      const offset = pellets === 1 ? 0 : (p / (pellets - 1) - 0.5) * spreadRad;
      const rayAngle = baseAngle + offset;
      const rdx = Math.cos(rayAngle);
      const rdy = Math.sin(rayAngle);
      const wallDist = engine.getWallDistance(player.x, player.y, rdx, rdy, maxRange);

      let closestEnemy = null;
      let closestDist = wallDist;

      for (let i = 0; i < engine.entities.length; i += 1) {
        const enemy = engine.entities[i];
        if (enemy.kind !== "enemy" || !enemy.alive) continue;

        const ex = enemy.x - player.x;
        const ey = enemy.y - player.y;
        const proj = ex * rdx + ey * rdy;
        if (proj <= 0.1 || proj >= closestDist) continue;

        const perpDist = Math.abs(ex * rdy - ey * rdx);
        const hitRadius = isMelee ? 0.48 : 0.32;
        if (perpDist <= hitRadius) {
          closestDist = proj;
          closestEnemy = enemy;
        }
      }

      if (closestEnemy) {
        hitAny = true;
        closestEnemy.state = "chase";
        closestEnemy.hp -= baseDamage;
        if (closestEnemy.hp <= 0) {
          closestEnemy.alive = false;
          closestEnemy.sprite = "mobster_dead";
          killedAny = true;
          callbacks.onEnemyKilled(closestEnemy);

          // 40% probabilidad de soltar munición o botiquín
          if (Math.random() < 0.42) {
            engine.entities.push({
              x: closestEnemy.x,
              y: closestEnemy.y,
              sprite: Math.random() < 0.3 ? "prop_medkit" : "prop_ammo",
              kind: "item"
            });
          }
        }
      }
    }

    if (isMelee && hitAny) {
      audio.playMeleeHit();
    }
    if (killedAny) {
      audio.playEnemyDown();
    }

    return hitAny;
  }

  /**
   * Actualiza IA de mafiosos rusos y recolección de ítems.
   */
  function updateCombat(dt, player, engine, audio, callbacks) {
    for (let i = engine.entities.length - 1; i >= 0; i -= 1) {
      const entity = engine.entities[i];

      // Ítems coleccionables (munición / botiquín)
      if (entity.kind === "item") {
        const dx = entity.x - player.x;
        const dy = entity.y - player.y;
        if (dx * dx + dy * dy < 0.52) {
          audio.playPickup();
          if (entity.sprite === "prop_medkit") {
            callbacks.onMedkitPickup(30);
          } else {
            callbacks.onAmmoPickup();
          }
          engine.entities.splice(i, 1);
        }
        continue;
      }

      if (entity.kind !== "enemy" || !entity.alive) continue;

      const dx = player.x - entity.x;
      const dy = player.y - entity.y;
      const dist = Math.hypot(dx, dy);

      const canSee =
        dist < 10.5 && engine.hasLineOfSight(entity.x, entity.y, player.x, player.y);

      if (canSee) {
        entity.state = "chase";
      }

      if (entity.flashTimer > 0) {
        entity.flashTimer = Math.max(0, entity.flashTimer - dt);
        if (entity.flashTimer === 0) {
          entity.sprite = entity.baseSprite;
        }
      }

      if (entity.state !== "chase") continue;

      // Movimiento hacia el jugador manteniendo distancia mínima de combate
      if (dist > 1.85) {
        const vx = (dx / dist) * entity.speed * dt;
        const vy = (dy / dist) * entity.speed * dt;
        const r = 0.25;
        if (!engine.isBlocked(entity.x + vx + Math.sign(vx) * r, entity.y)) {
          entity.x += vx;
        }
        if (!engine.isBlocked(entity.x, entity.y + vy + Math.sign(vy) * r)) {
          entity.y += vy;
        }
        entity.walkClock += dt * 7;
        if (entity.flashTimer <= 0 && entity.baseSprite.startsWith("mobster_pistol")) {
          entity.sprite = Math.floor(entity.walkClock) % 2 === 0 ? "mobster_pistol_a" : "mobster_pistol_b";
        }
      }

      // Disparo enemigo cuando tiene línea de visión
      if (canSee) {
        entity.fireTimer -= dt;
        if (entity.fireTimer <= 0) {
          entity.fireTimer = entity.fireRate + Math.random() * 0.45;
          entity.flashTimer = 0.14;
          entity.sprite = "mobster_fire";
          audio.playEnemyFire();

          const hitChance = Math.max(0.25, 0.85 - dist * 0.08);
          if (Math.random() < hitChance) {
            audio.playPlayerHurt();
            callbacks.onPlayerHurt(entity.damage);
          }
        }
      }
    }
  }

  global.HotlineDoom = Object.assign(global.HotlineDoom || {}, {
    ensureCombatSprites,
    hydrateFloorEntities,
    performPlayerAttack,
    updateCombat
  });
})(window);
