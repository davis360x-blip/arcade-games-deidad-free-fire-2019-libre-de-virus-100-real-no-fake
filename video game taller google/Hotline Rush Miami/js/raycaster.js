/**
 * HOTLINE RUSH MIAMI — Motor Raycasting DDA, 3 Pisos/Edificios y Línea de Visión
 */
(function (global) {
  "use strict";

  const { TEX_SIZE } = global.HotlineDoom;

  const FLOORS = [
    {
      name: "01 // CLUB NEÓN",
      spawn: { x: 3.5, y: 13.7 },
      map: [
        [1, 1, 6, 1, 1, 1, 2, 2, 2, 2, 2, 6, 1, 7, 1, 1],
        [1, 0, 0, 0, 4, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [6, 0, 0, 0, 0, 5, 0, 0, 2, 0, 0, 0, 0, 0, 0, 6],
        [1, 0, 0, 0, 4, 1, 0, 0, 2, 2, 5, 2, 2, 0, 0, 1],
        [1, 4, 0, 4, 1, 1, 0, 0, 0, 0, 0, 0, 2, 0, 0, 1],
        [1, 1, 5, 1, 1, 2, 2, 5, 2, 2, 0, 0, 2, 2, 5, 1],
        [3, 0, 0, 0, 3, 2, 0, 0, 0, 2, 0, 0, 0, 0, 0, 1],
        [3, 0, 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 6],
        [3, 3, 3, 3, 3, 2, 0, 0, 0, 2, 0, 0, 2, 2, 2, 1],
        [1, 0, 0, 0, 0, 2, 2, 5, 2, 2, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6],
        [6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 5, 1, 1, 1, 1, 1, 1, 5, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 1, 6, 1, 1, 1, 6, 1, 1, 6, 1, 1, 1, 6, 1, 1]
      ],
      entities: [
        { x: 3.5, y: 10.8, sprite: "mobster_pistol_a", kind: "enemy" },
        { x: 7.5, y: 10.5, sprite: "mobster_pistol_b", kind: "enemy" },
        { x: 11.5, y: 10.5, sprite: "mobster_shotgun", kind: "enemy" },
        { x: 7.5, y: 7.5, sprite: "mobster_heavy", kind: "enemy" },
        { x: 2.5, y: 6.5, sprite: "mobster_pistol_a", kind: "enemy" },
        { x: 2.5, y: 2.5, sprite: "mobster_shotgun", kind: "enemy" },
        { x: 11.5, y: 2.5, sprite: "mobster_heavy", kind: "enemy" },
        { x: 13.5, y: 6.8, sprite: "mobster_pistol_b", kind: "enemy" },
        { x: 1.5, y: 11.4, sprite: "prop_palm", kind: "prop" },
        { x: 5.5, y: 11.4, sprite: "prop_palm", kind: "prop" },
        { x: 14.3, y: 11.2, sprite: "prop_table", kind: "prop" },
        { x: 6.5, y: 6.5, sprite: "prop_table", kind: "prop" },
        { x: 11.5, y: 7.5, sprite: "prop_ammo", kind: "item" },
        { x: 1.8, y: 1.8, sprite: "prop_medkit", kind: "item" }
      ]
    },
    {
      name: "02 // OFICINAS RUSAS",
      spawn: { x: 2.5, y: 13.7 },
      map: [
        [1, 4, 6, 4, 1, 1, 1, 7, 1, 1, 4, 6, 4, 1, 1, 1],
        [1, 0, 0, 0, 5, 0, 0, 0, 0, 0, 5, 0, 0, 0, 4, 1],
        [6, 0, 4, 0, 1, 0, 2, 0, 2, 0, 1, 0, 4, 0, 0, 6],
        [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 4, 1],
        [1, 1, 5, 1, 1, 4, 4, 5, 4, 4, 1, 1, 5, 1, 1, 1],
        [3, 0, 0, 0, 5, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 1],
        [3, 0, 3, 0, 4, 0, 0, 0, 0, 0, 4, 0, 2, 2, 0, 6],
        [3, 0, 0, 0, 4, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 1],
        [3, 3, 5, 3, 1, 1, 5, 1, 5, 1, 1, 1, 5, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6],
        [6, 0, 4, 4, 0, 0, 2, 0, 2, 0, 0, 4, 4, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 1, 5, 1, 1, 1, 1, 5, 1, 1, 1, 1, 5, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 6, 1, 1, 6, 1, 1, 6, 1, 1, 6, 1, 1, 6, 1, 1]
      ],
      entities: [
        { x: 2.5, y: 10.2, sprite: "mobster_pistol_a", kind: "enemy" },
        { x: 7.5, y: 10.5, sprite: "mobster_shotgun", kind: "enemy" },
        { x: 12.5, y: 10.5, sprite: "mobster_pistol_b", kind: "enemy" },
        { x: 1.8, y: 6.5, sprite: "mobster_pistol_a", kind: "enemy" },
        { x: 7.5, y: 6.5, sprite: "mobster_heavy", kind: "enemy" },
        { x: 13.5, y: 6.8, sprite: "mobster_shotgun", kind: "enemy" },
        { x: 2.5, y: 2.5, sprite: "mobster_heavy", kind: "enemy" },
        { x: 7.5, y: 2.2, sprite: "mobster_shotgun", kind: "enemy" },
        { x: 12.5, y: 2.5, sprite: "mobster_pistol_b", kind: "enemy" },
        { x: 5.5, y: 2.5, sprite: "mobster_pistol_a", kind: "enemy" },
        { x: 1.5, y: 11.4, sprite: "prop_table", kind: "prop" },
        { x: 14.3, y: 11.4, sprite: "prop_palm", kind: "prop" },
        { x: 8.5, y: 6.5, sprite: "prop_ammo", kind: "item" },
        { x: 1.8, y: 5.6, sprite: "prop_medkit", kind: "item" },
        { x: 13.6, y: 1.6, sprite: "prop_ammo", kind: "item" }
      ]
    },
    {
      name: "03 // ÁTICO DEL JEFE",
      spawn: { x: 8.0, y: 13.7 },
      map: [
        [2, 6, 2, 2, 6, 2, 2, 7, 7, 2, 2, 6, 2, 2, 6, 2],
        [2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2],
        [6, 0, 2, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 2, 0, 6],
        [2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2],
        [2, 2, 5, 2, 2, 2, 5, 2, 2, 5, 2, 2, 2, 5, 2, 2],
        [2, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 2],
        [3, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 2],
        [3, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 6],
        [3, 3, 5, 3, 2, 2, 2, 5, 5, 2, 2, 2, 5, 2, 2, 2],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 5, 5, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 6, 1, 1, 6, 1, 1, 6, 6, 1, 1, 6, 1, 1, 6, 1]
      ],
      entities: [
        { x: 4.5, y: 10.5, sprite: "mobster_pistol_a", kind: "enemy" },
        { x: 11.5, y: 10.5, sprite: "mobster_pistol_b", kind: "enemy" },
        { x: 8.0, y: 10.2, sprite: "mobster_shotgun", kind: "enemy" },
        { x: 2.2, y: 6.5, sprite: "mobster_shotgun", kind: "enemy" },
        { x: 13.5, y: 6.5, sprite: "mobster_shotgun", kind: "enemy" },
        { x: 7.5, y: 6.5, sprite: "mobster_heavy", kind: "enemy" },
        { x: 8.8, y: 6.5, sprite: "mobster_heavy", kind: "enemy" },
        { x: 3.5, y: 2.5, sprite: "mobster_heavy", kind: "enemy" },
        { x: 12.5, y: 2.5, sprite: "mobster_heavy", kind: "enemy" },
        { x: 8.0, y: 2.0, sprite: "mobster_heavy", kind: "enemy" },
        { x: 6.5, y: 2.8, sprite: "mobster_shotgun", kind: "enemy" },
        { x: 1.5, y: 11.4, sprite: "prop_palm", kind: "prop" },
        { x: 14.5, y: 11.4, sprite: "prop_palm", kind: "prop" },
        { x: 6.2, y: 6.2, sprite: "prop_ammo", kind: "item" },
        { x: 9.8, y: 6.2, sprite: "prop_medkit", kind: "item" },
        { x: 1.8, y: 5.5, sprite: "prop_medkit", kind: "item" },
        { x: 14.0, y: 5.5, sprite: "prop_ammo", kind: "item" }
      ]
    }
  ];

  class RaycasterEngine {
    constructor(wallTextures, sprites) {
      this.wallTextures = wallTextures;
      this.sprites = sprites;
      this.doors = new Map();
      this.floorIndex = 0;
      this.loadFloor(0);
    }

    getTotalFloors() {
      return FLOORS.length;
    }

    getCurrentFloorName() {
      return FLOORS[this.floorIndex].name;
    }

    getCurrentSpawn() {
      return FLOORS[this.floorIndex].spawn;
    }

    loadFloor(index) {
      this.floorIndex = Math.max(0, Math.min(FLOORS.length - 1, index));
      const data = FLOORS[this.floorIndex];
      this.map = data.map.map((row) => row.slice());
      this.mapHeight = this.map.length;
      this.mapWidth = this.map[0].length;
      this.entities = data.entities.map((e) => Object.assign({}, e));
      this.initDoors();
    }

    doorKey(mx, my) {
      return `${mx},${my}`;
    }

    initDoors() {
      this.doors.clear();
      for (let y = 0; y < this.mapHeight; y += 1) {
        for (let x = 0; x < this.mapWidth; x += 1) {
          if (this.map[y][x] === 5) {
            this.doors.set(this.doorKey(x, y), {
              x,
              y,
              openAmount: 0,
              state: "closed",
              timer: 0
            });
          }
        }
      }
    }

    reset() {
      this.loadFloor(0);
    }

    isBlocked(x, y) {
      const mx = Math.floor(x);
      const my = Math.floor(y);
      if (mx < 0 || my < 0 || mx >= this.mapWidth || my >= this.mapHeight) {
        return true;
      }
      const tile = this.map[my][mx];
      if (tile === 0) return false;
      if (tile === 5) {
        const door = this.doors.get(this.doorKey(mx, my));
        return !door || door.openAmount < 0.72;
      }
      return true;
    }

    getAliveEnemyCount() {
      let count = 0;
      for (let i = 0; i < this.entities.length; i += 1) {
        const e = this.entities[i];
        if (e.kind === "enemy" && e.alive) count += 1;
      }
      return count;
    }

    isNearExit(px, py) {
      const checkX = Math.floor(px);
      const checkY = Math.floor(py);
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const tx = checkX + dx;
          const ty = checkY + dy;
          if (
            tx >= 0 &&
            ty >= 0 &&
            tx < this.mapWidth &&
            ty < this.mapHeight &&
            this.map[ty][tx] === 7
          ) {
            const dist = Math.hypot(px - (tx + 0.5), py - (ty + 0.5));
            if (dist < 1.35) return true;
          }
        }
      }
      return false;
    }

    /**
     * Comprueba si existe línea de visión libre de paredes/puertas entre dos puntos.
     */
    hasLineOfSight(x1, y1, x2, y2) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.1) return true;

      const stepSize = 0.15;
      const steps = Math.floor(dist / stepSize);
      const ux = (dx / dist) * stepSize;
      const uy = (dy / dist) * stepSize;

      let cx = x1;
      let cy = y1;
      for (let i = 0; i < steps; i += 1) {
        cx += ux;
        cy += uy;
        if (this.isBlocked(cx, cy)) {
          return false;
        }
      }
      return true;
    }

    /**
     * Devuelve la distancia hasta el primer muro/puerta cerrada en dirección (rdx, rdy).
     */
    getWallDistance(px, py, rdx, rdy, maxRange) {
      const stepSize = 0.08;
      let d = 0;
      while (d < maxRange) {
        d += stepSize;
        if (this.isBlocked(px + rdx * d, py + rdy * d)) {
          return d;
        }
      }
      return maxRange;
    }

    findInteractableDoor(px, py, dirX, dirY) {
      const checkDistances = [0.75, 1.25, 1.65];
      for (let i = 0; i < checkDistances.length; i += 1) {
        const tx = Math.floor(px + dirX * checkDistances[i]);
        const ty = Math.floor(py + dirY * checkDistances[i]);
        if (tx >= 0 && ty >= 0 && tx < this.mapWidth && ty < this.mapHeight && this.map[ty][tx] === 5) {
          return this.doors.get(this.doorKey(tx, ty)) || null;
        }
      }
      return null;
    }

    toggleNearestDoor(px, py, dirX, dirY) {
      const door = this.findInteractableDoor(px, py, dirX, dirY);
      if (!door) return false;
      if (door.state === "closed" || door.state === "closing") {
        door.state = "opening";
      } else {
        door.state = "closing";
      }
      return true;
    }

    updateDoors(dt) {
      this.doors.forEach((door) => {
        if (door.state === "opening") {
          door.openAmount = Math.min(1, door.openAmount + dt * 2.4);
          if (door.openAmount >= 1) {
            door.state = "open";
            door.timer = 5.0;
          }
        } else if (door.state === "open") {
          door.timer -= dt;
          if (door.timer <= 0) {
            door.state = "closing";
          }
        } else if (door.state === "closing") {
          door.openAmount = Math.max(0, door.openAmount - dt * 1.8);
          if (door.openAmount <= 0) {
            door.state = "closed";
          }
        }
      });
    }

    renderScene(ctx, player, viewWidth, viewHeight) {
      const ceilGrad = ctx.createLinearGradient(0, 0, 0, viewHeight / 2);
      ceilGrad.addColorStop(0, "#05010a");
      ceilGrad.addColorStop(1, "#18042b");
      ctx.fillStyle = ceilGrad;
      ctx.fillRect(0, 0, viewWidth, viewHeight / 2);

      const floorGrad = ctx.createLinearGradient(0, viewHeight / 2, 0, viewHeight);
      floorGrad.addColorStop(0, "#1d0626");
      floorGrad.addColorStop(0.55, "#3a0a36");
      floorGrad.addColorStop(1, "#5c0e44");
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, viewHeight / 2, viewWidth, viewHeight / 2);

      const zBuffer = new Float32Array(viewWidth);

      for (let x = 0; x < viewWidth; x += 1) {
        const cameraX = (2 * x) / viewWidth - 1;
        const rayDirX = player.dirX + player.planeX * cameraX;
        const rayDirY = player.dirY + player.planeY * cameraX;

        let mapX = Math.floor(player.x);
        let mapY = Math.floor(player.y);

        const deltaDistX = rayDirX === 0 ? 1e30 : Math.abs(1 / rayDirX);
        const deltaDistY = rayDirY === 0 ? 1e30 : Math.abs(1 / rayDirY);

        let stepX;
        let stepY;
        let sideDistX;
        let sideDistY;

        if (rayDirX < 0) {
          stepX = -1;
          sideDistX = (player.x - mapX) * deltaDistX;
        } else {
          stepX = 1;
          sideDistX = (mapX + 1.0 - player.x) * deltaDistX;
        }

        if (rayDirY < 0) {
          stepY = -1;
          sideDistY = (player.y - mapY) * deltaDistY;
        } else {
          stepY = 1;
          sideDistY = (mapY + 1.0 - player.y) * deltaDistY;
        }

        let hit = 0;
        let side = 0;
        let wallX = 0;
        let doorShift = 0;

        for (let steps = 0; steps < 48; steps += 1) {
          if (sideDistX < sideDistY) {
            sideDistX += deltaDistX;
            mapX += stepX;
            side = 0;
          } else {
            sideDistY += deltaDistY;
            mapY += stepY;
            side = 1;
          }

          if (mapX < 0 || mapY < 0 || mapX >= this.mapWidth || mapY >= this.mapHeight) {
            hit = 1;
            break;
          }

          const tile = this.map[mapY][mapX];
          if (tile === 0) continue;

          const distNow =
            side === 0
              ? (mapX - player.x + (1 - stepX) / 2) / (rayDirX || 1e-6)
              : (mapY - player.y + (1 - stepY) / 2) / (rayDirY || 1e-6);

          wallX = side === 0 ? player.y + distNow * rayDirY : player.x + distNow * rayDirX;
          wallX -= Math.floor(wallX);

          if (tile === 5) {
            const door = this.doors.get(this.doorKey(mapX, mapY));
            const openAmt = door ? door.openAmount : 0;
            if (wallX < openAmt) {
              continue;
            }
            doorShift = openAmt;
          }

          hit = tile;
          break;
        }

        const perpWallDist = Math.max(
          0.08,
          side === 0
            ? (mapX - player.x + (1 - stepX) / 2) / (rayDirX || 1e-6)
            : (mapY - player.y + (1 - stepY) / 2) / (rayDirY || 1e-6)
        );

        zBuffer[x] = perpWallDist;

        const lineHeight = Math.floor(viewHeight / perpWallDist);
        const drawStart = Math.floor(-lineHeight / 2 + viewHeight / 2);

        let texCoordX = wallX;
        if (hit === 5) {
          texCoordX = Math.max(0, Math.min(0.999, wallX - doorShift));
        }

        let texX = Math.floor(texCoordX * TEX_SIZE);
        if ((side === 0 && rayDirX > 0) || (side === 1 && rayDirY < 0)) {
          texX = TEX_SIZE - texX - 1;
        }
        texX = Math.max(0, Math.min(TEX_SIZE - 1, texX));

        const tex = this.wallTextures[hit] || this.wallTextures[1];
        ctx.drawImage(tex, texX, 0, 1, TEX_SIZE, x, drawStart, 1, lineHeight);

        const fogAlpha = Math.min(0.82, Math.max(0, (perpWallDist - 1.5) / 11)) + (side === 1 ? 0.16 : 0);
        if (fogAlpha > 0.01) {
          ctx.fillStyle = `rgba(9, 2, 18, ${Math.min(0.9, fogAlpha).toFixed(2)})`;
          ctx.fillRect(x, drawStart, 1, lineHeight);
        }
      }

      this.renderSprites(ctx, player, zBuffer, viewWidth, viewHeight);
    }

    renderSprites(ctx, player, zBuffer, viewWidth, viewHeight) {
      const sorted = this.entities
        .map((entity) => {
          const dx = entity.x - player.x;
          const dy = entity.y - player.y;
          return { entity, distSq: dx * dx + dy * dy };
        })
        .sort((a, b) => b.distSq - a.distSq);

      const invDet = 1.0 / (player.planeX * player.dirY - player.dirX * player.planeY);

      for (let i = 0; i < sorted.length; i += 1) {
        const { entity } = sorted[i];
        const spriteTex = this.sprites[entity.sprite];
        if (!spriteTex) continue;

        const spriteX = entity.x - player.x;
        const spriteY = entity.y - player.y;

        const transformX = invDet * (player.dirY * spriteX - player.dirX * spriteY);
        const transformY = invDet * (-player.planeY * spriteX + player.planeX * spriteY);

        if (transformY <= 0.18) continue;

        const spriteScreenX = Math.floor((viewWidth / 2) * (1 + transformX / transformY));
        const spriteHeight = Math.abs(Math.floor(viewHeight / transformY));
        const spriteWidth = spriteHeight;

        const drawStartY = Math.floor(-spriteHeight / 2 + viewHeight / 2);
        const drawStartX = Math.floor(-spriteWidth / 2 + spriteScreenX);
        const drawEndX = Math.floor(spriteWidth / 2 + spriteScreenX);

        const clampedStart = Math.max(0, drawStartX);
        const clampedEnd = Math.min(viewWidth - 1, drawEndX);

        for (let stripe = clampedStart; stripe <= clampedEnd; stripe += 1) {
          if (transformY >= zBuffer[stripe]) continue;
          const texX = Math.floor(((stripe - drawStartX) * TEX_SIZE) / Math.max(1, spriteWidth));
          if (texX < 0 || texX >= TEX_SIZE) continue;

          ctx.drawImage(spriteTex, texX, 0, 1, TEX_SIZE, stripe, drawStartY, 1, spriteHeight);
        }
      }
    }

    drawMinimap(ctx, player) {
      const cell = 5;
      const pad = 6;
      const mapPxW = this.mapWidth * cell;
      const mapPxH = this.mapHeight * cell;

      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = "#07010f";
      ctx.fillRect(pad - 2, pad - 2, mapPxW + 4, mapPxH + 4);
      ctx.strokeStyle = "#00f0ff";
      ctx.lineWidth = 1;
      ctx.strokeRect(pad - 2, pad - 2, mapPxW + 4, mapPxH + 4);

      for (let y = 0; y < this.mapHeight; y += 1) {
        for (let x = 0; x < this.mapWidth; x += 1) {
          const t = this.map[y][x];
          if (t === 0) continue;
          ctx.fillStyle = t === 5 ? "#fcee0a" : t === 7 ? "#00f0ff" : "#ff007f";
          ctx.fillRect(pad + x * cell, pad + y * cell, cell - 0.5, cell - 0.5);
        }
      }

      for (let i = 0; i < this.entities.length; i += 1) {
        const e = this.entities[i];
        if (e.kind !== "enemy" || !e.alive) continue;
        ctx.fillStyle = "#ff1e42";
        ctx.fillRect(pad + e.x * cell - 1, pad + e.y * cell - 1, 2.5, 2.5);
      }

      const px = pad + player.x * cell;
      const py = pad + player.y * cell;
      ctx.fillStyle = "#fcee0a";
      ctx.beginPath();
      ctx.arc(px, py, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#fcee0a";
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + player.dirX * 8, py + player.dirY * 8);
      ctx.stroke();
      ctx.restore();
    }
  }

  global.HotlineDoom = Object.assign(global.HotlineDoom || {}, {
    RaycasterEngine
  });
})(window);
