/**
 * HOTLINE RUSH MIAMI — Generador procedural de texturas, sprites de enemigos rusos,
 * armas en primera persona y retratos de máscaras para el HUD estilo DOOM 1993.
 * (Diseñado para poder reemplazar texturas por imágenes propias fácilmente).
 */
(function (global) {
  "use strict";

  const TEX_SIZE = 64;

  function makeCanvas(width, height) {
    const c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    return c;
  }

  function createWallTextures() {
    const textures = {};

    // 1: Fachada exterior ladrillo Miami 80s
    {
      const c = makeCanvas(TEX_SIZE, TEX_SIZE);
      const g = c.getContext("2d");
      g.fillStyle = "#26082c";
      g.fillRect(0, 0, 64, 64);
      for (let row = 0; row < 8; row += 1) {
        const y = row * 8;
        const offset = (row % 2) * 8;
        for (let col = -1; col < 5; col += 1) {
          const x = col * 16 + offset;
          g.fillStyle = (row + col) % 2 === 0 ? "#4a103b" : "#3a0b2e";
          g.fillRect(x + 1, y + 1, 14, 6);
        }
      }
      g.fillStyle = "#ff007f";
      g.fillRect(0, 0, 64, 3);
      g.fillStyle = "#00f0ff";
      g.fillRect(0, 61, 64, 3);
      textures[1] = c;
    }

    // 2: Pared Club Neón (paneles oscuros + tiras magenta/cian)
    {
      const c = makeCanvas(TEX_SIZE, TEX_SIZE);
      const g = c.getContext("2d");
      g.fillStyle = "#12031f";
      g.fillRect(0, 0, 64, 64);
      g.fillStyle = "#1f0736";
      g.fillRect(4, 4, 56, 56);
      g.strokeStyle = "#340c59";
      g.lineWidth = 2;
      g.strokeRect(5, 5, 54, 54);
      // Tubos neón horizontales
      g.fillStyle = "#00f0ff";
      g.fillRect(0, 14, 64, 3);
      g.fillStyle = "#ff007f";
      g.fillRect(0, 47, 64, 3);
      // Detalle vertical
      g.fillStyle = "#fcee0a";
      g.fillRect(30, 18, 4, 28);
      textures[2] = c;
    }

    // 3: Baño / Cocina Azulejos Miami
    {
      const c = makeCanvas(TEX_SIZE, TEX_SIZE);
      const g = c.getContext("2d");
      g.fillStyle = "#133540";
      g.fillRect(0, 0, 64, 64);
      for (let y = 0; y < 64; y += 8) {
        for (let x = 0; x < 64; x += 8) {
          g.fillStyle = ((x + y) / 8) % 2 === 0 ? "#b8f7ff" : "#7ad9e8";
          g.fillRect(x + 1, y + 1, 6, 6);
        }
      }
      // Mancha roja estilo Hotline Miami
      g.fillStyle = "rgba(185, 12, 42, 0.72)";
      g.fillRect(14, 28, 12, 8);
      g.fillRect(18, 36, 4, 10);
      textures[3] = c;
    }

    // 4: Oficina / Estanterías con carpetas y monitor
    {
      const c = makeCanvas(TEX_SIZE, TEX_SIZE);
      const g = c.getContext("2d");
      g.fillStyle = "#2b1321";
      g.fillRect(0, 0, 64, 64);
      g.fillStyle = "#4d2233";
      g.fillRect(3, 3, 58, 58);
      // Estantes
      g.fillStyle = "#170912";
      g.fillRect(6, 10, 52, 16);
      g.fillRect(6, 34, 52, 20);
      // Carpetas de colores
      const bookColors = ["#ff007f", "#fcee0a", "#00f0ff", "#e8d5f2"];
      for (let i = 0; i < 8; i += 1) {
        g.fillStyle = bookColors[i % bookColors.length];
        g.fillRect(8 + i * 6, 12, 4, 13);
      }
      // Mini monitor encendido en estante inferior
      g.fillStyle = "#00f0ff";
      g.fillRect(22, 38, 20, 12);
      g.fillStyle = "#090212";
      g.fillRect(24, 40, 16, 8);
      textures[4] = c;
    }

    // 5: Puerta Metálica / Seguridad (deslizante)
    {
      const c = makeCanvas(TEX_SIZE, TEX_SIZE);
      const g = c.getContext("2d");
      g.fillStyle = "#2a2038";
      g.fillRect(0, 0, 64, 64);
      g.fillStyle = "#48375e";
      g.fillRect(4, 4, 56, 56);
      // Franja de advertencia amarilla/negra
      for (let i = 0; i < 8; i += 1) {
        g.fillStyle = i % 2 === 0 ? "#fcee0a" : "#12061c";
        g.fillRect(4 + i * 7, 26, 7, 8);
      }
      // Línea central de puerta doble + manijas
      g.fillStyle = "#090212";
      g.fillRect(31, 4, 2, 56);
      g.fillStyle = "#00f0ff";
      g.fillRect(25, 36, 3, 6);
      g.fillRect(36, 36, 3, 6);
      textures[5] = c;
    }

    // 6: Ventana Nocturna Miami (persianas sobre atardecer neón)
    {
      const c = makeCanvas(TEX_SIZE, TEX_SIZE);
      const g = c.getContext("2d");
      g.fillStyle = "#1a062b";
      g.fillRect(0, 0, 64, 64);
      const sky = g.createLinearGradient(0, 8, 0, 52);
      sky.addColorStop(0, "#190233");
      sky.addColorStop(0.55, "#ff007f");
      sky.addColorStop(1, "#fcee0a");
      g.fillStyle = sky;
      g.fillRect(8, 8, 48, 44);
      // Edificios silueta
      g.fillStyle = "#0a0214";
      g.fillRect(10, 32, 10, 20);
      g.fillRect(24, 26, 12, 26);
      g.fillRect(40, 34, 12, 18);
      // Persianas horizontales
      g.fillStyle = "rgba(18, 4, 30, 0.7)";
      for (let y = 10; y < 52; y += 6) {
        g.fillRect(8, y, 48, 2);
      }
      g.strokeStyle = "#00f0ff";
      g.lineWidth = 2;
      g.strokeRect(8, 8, 48, 44);
      textures[6] = c;
    }

    // 7: Ascensor / Salida EXIT
    {
      const c = makeCanvas(TEX_SIZE, TEX_SIZE);
      const g = c.getContext("2d");
      g.fillStyle = "#191124";
      g.fillRect(0, 0, 64, 64);
      g.fillStyle = "#36274a";
      g.fillRect(8, 16, 48, 48);
      g.fillStyle = "#090212";
      g.fillRect(31, 16, 2, 48);
      // Letrero EXIT
      g.fillStyle = "#05010a";
      g.fillRect(14, 3, 36, 11);
      g.strokeStyle = "#fcee0a";
      g.strokeRect(14, 3, 36, 11);
      g.fillStyle = "#ff007f";
      g.font = "bold 9px monospace";
      g.textAlign = "center";
      g.fillText("EXIT", 32, 11);
      textures[7] = c;
    }

    return textures;
  }

  /**
   * Sprites frontales pixel-art de enemigos rusos de traje blanco y props 3D.
   */
  function createSprites() {
    const sprites = {};

    function drawRussianMobster(variant, stepOffset) {
      const c = makeCanvas(TEX_SIZE, TEX_SIZE);
      const g = c.getContext("2d");
      const legShift = stepOffset ? 2 : -2;
      const isHeavy = variant === "heavy";
      const isShotgun = variant === "shotgun";

      // Sombra en el suelo
      g.fillStyle = "rgba(0, 0, 0, 0.45)";
      g.fillRect(18, 58, 28, 5);

      // Piernas (pantalón blanco o negro en heavy)
      g.fillStyle = isHeavy ? "#1e1233" : "#dce6f2";
      g.fillRect(22, 40 + (stepOffset ? 0 : 1), 8, 18);
      g.fillRect(34, 40 + (stepOffset ? 1 : 0), 8, 18);
      // Zapatos
      g.fillStyle = "#12071a";
      g.fillRect(21, 56 + legShift * 0.3, 9, 4);
      g.fillRect(34, 56 - legShift * 0.3, 9, 4);

      // Torso / Traje
      const torsoX = isHeavy ? 15 : 18;
      const torsoW = isHeavy ? 34 : 28;
      g.fillStyle = isHeavy ? "#3b1254" : "#f4f7fc";
      g.fillRect(torsoX, 20, torsoW, 22);

      // Camisa interior neón cian / rojo (estilo mafia rusa Hotline Miami)
      g.fillStyle = isShotgun ? "#ff1e42" : isHeavy ? "#f0b289" : "#00f0ff";
      g.fillRect(27, 21, 10, 18);

      // Corbata / Solapas
      g.fillStyle = "#ff007f";
      g.fillRect(30, 22, 4, 14);

      // Brazos
      g.fillStyle = isHeavy ? "#3b1254" : "#e3eaf5";
      g.fillRect(torsoX - 4, 21, 5, 16);
      g.fillRect(torsoX + torsoW - 1, 21, 5, 16);

      // Manos + Arma apuntando hacia adelante
      g.fillStyle = "#f2b895";
      g.fillRect(28, 31, 8, 5);
      g.fillStyle = "#191926";
      if (isShotgun) {
        g.fillRect(22, 29, 20, 4);
        g.fillStyle = "#7a3b2e";
        g.fillRect(22, 31, 6, 4);
      } else if (isHeavy) {
        g.fillRect(26, 28, 12, 7);
      } else {
        g.fillRect(29, 27, 6, 6);
        g.fillStyle = "#00f0ff";
        g.fillRect(30, 28, 4, 2);
      }

      // Cabeza
      g.fillStyle = "#f2b895";
      g.fillRect(25, 8, 14, 12);
      // Pelo rubio/rapado o oscuro
      g.fillStyle = isHeavy ? "#2b160c" : "#3a2b1d";
      g.fillRect(25, 6, 14, 4);

      // Gafas oscuras o rostro agresivo
      g.fillStyle = "#0b0312";
      g.fillRect(26, 12, 5, 3);
      g.fillRect(33, 12, 5, 3);
      g.fillRect(31, 13, 2, 1);

      // Boca seria
      g.fillStyle = "#8a2936";
      g.fillRect(29, 17, 6, 2);

      return c;
    }

    sprites.mobster_pistol_a = drawRussianMobster("pistol", true);
    sprites.mobster_pistol_b = drawRussianMobster("pistol", false);
    sprites.mobster_shotgun = drawRussianMobster("shotgun", true);
    sprites.mobster_heavy = drawRussianMobster("heavy", false);

    // Prop: Palmera en maceta estilo Miami
    {
      const c = makeCanvas(TEX_SIZE, TEX_SIZE);
      const g = c.getContext("2d");
      // Maceta
      g.fillStyle = "#ff007f";
      g.fillRect(22, 46, 20, 14);
      g.fillStyle = "#fcee0a";
      g.fillRect(20, 44, 24, 4);
      // Tronco
      g.fillStyle = "#6e3b2e";
      g.fillRect(29, 22, 6, 22);
      // Hojas neón verde/cian
      g.fillStyle = "#00e6a8";
      g.fillRect(10, 14, 44, 6);
      g.fillRect(16, 8, 32, 6);
      g.fillStyle = "#00f0ff";
      g.fillRect(6, 20, 18, 4);
      g.fillRect(40, 20, 18, 4);
      sprites.prop_palm = c;
    }

    // Prop: Mesa / Caja con cinta VHS
    {
      const c = makeCanvas(TEX_SIZE, TEX_SIZE);
      const g = c.getContext("2d");
      g.fillStyle = "#19072b";
      g.fillRect(12, 38, 40, 20);
      g.fillStyle = "#00f0ff";
      g.fillRect(10, 36, 44, 4);
      g.fillStyle = "#ff007f";
      g.fillRect(20, 30, 16, 6);
      g.fillStyle = "#fcee0a";
      g.fillRect(22, 32, 4, 2);
      g.fillRect(30, 32, 4, 2);
      sprites.prop_table = c;
    }

    // Prop: Caja de munición
    {
      const c = makeCanvas(TEX_SIZE, TEX_SIZE);
      const g = c.getContext("2d");
      g.fillStyle = "#2b123d";
      g.fillRect(20, 44, 24, 14);
      g.strokeStyle = "#fcee0a";
      g.lineWidth = 2;
      g.strokeRect(20, 44, 24, 14);
      g.fillStyle = "#00f0ff";
      g.fillRect(25, 49, 14, 4);
      sprites.prop_ammo = c;
    }

    return sprites;
  }

  /**
   * Dibuja la máscara equipada en la caja central del HUD estilo DOOM 1993.
   */
  function drawMaskPortrait(ctx, maskId, clock, isMoving) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = "#12031f";
    ctx.fillRect(0, 0, w, h);

    const lookX = isMoving ? Math.round(Math.sin(clock * 6) * 2) : 0;

    ctx.save();
    ctx.translate(lookX, 0);

    if (maskId === "tony") {
      // Tigre naranja con rayas negras y sangre
      ctx.fillStyle = "#ff7b1c";
      ctx.fillRect(10, 10, 28, 28);
      ctx.fillRect(8, 8, 8, 8);
      ctx.fillRect(32, 8, 8, 8);
      // Rayas negras
      ctx.fillStyle = "#140618";
      ctx.fillRect(14, 12, 4, 8);
      ctx.fillRect(30, 12, 4, 8);
      ctx.fillRect(10, 22, 6, 3);
      ctx.fillRect(32, 22, 6, 3);
      // Ojos furiosos
      ctx.fillStyle = "#fcee0a";
      ctx.fillRect(15, 20, 5, 4);
      ctx.fillRect(28, 20, 5, 4);
      // Hocico
      ctx.fillStyle = "#ffd7b5";
      ctx.fillRect(18, 28, 12, 8);
      ctx.fillStyle = "#ff1e42";
      ctx.fillRect(21, 32, 6, 4);
    } else if (maskId === "brandon") {
      // Pantera neón oscura
      ctx.fillStyle = "#1d1030";
      ctx.fillRect(10, 10, 28, 28);
      ctx.fillRect(10, 6, 7, 7);
      ctx.fillRect(31, 6, 7, 7);
      // Ojos brillantes magenta
      ctx.fillStyle = "#ff007f";
      ctx.fillRect(15, 19, 6, 4);
      ctx.fillRect(27, 19, 6, 4);
      // Hocico
      ctx.fillStyle = "#3c2459";
      ctx.fillRect(18, 28, 12, 8);
      ctx.fillStyle = "#00f0ff";
      ctx.fillRect(22, 29, 4, 3);
    } else if (maskId === "mark") {
      // Oso pesado
      ctx.fillStyle = "#7a442a";
      ctx.fillRect(9, 10, 30, 29);
      ctx.fillRect(8, 7, 8, 8);
      ctx.fillRect(32, 7, 8, 8);
      ctx.fillStyle = "#c98b63";
      ctx.fillRect(17, 25, 14, 11);
      ctx.fillStyle = "#090212";
      ctx.fillRect(15, 18, 5, 4);
      ctx.fillRect(28, 18, 5, 4);
      ctx.fillRect(22, 27, 4, 4);
    } else {
      // Richard (Gallo) por defecto
      ctx.fillStyle = "#f4f6fc";
      ctx.fillRect(11, 12, 26, 26);
      // Cresta roja
      ctx.fillStyle = "#ff1e42";
      ctx.fillRect(18, 4, 12, 9);
      ctx.fillRect(22, 2, 6, 4);
      // Ojos oscuros
      ctx.fillStyle = "#090212";
      ctx.fillRect(15, 19, 5, 4);
      ctx.fillRect(28, 19, 5, 4);
      // Pico amarillo
      ctx.fillStyle = "#fcee0a";
      ctx.fillRect(19, 25, 10, 8);
      // Barbilla roja
      ctx.fillStyle = "#ff1e42";
      ctx.fillRect(21, 33, 6, 5);
    }

    ctx.restore();
  }

  /**
   * Dibuja el arma equipada en primera persona (vista DOOM 1993).
   */
  function drawWeaponViewmodel(ctx, w, h, weaponIndex, bobX, bobY, attackTimer, maskId) {
    const recoil = attackTimer > 0 ? Math.sin((attackTimer / 0.22) * Math.PI) : 0;

    ctx.save();
    ctx.translate(w / 2 + bobX, h + bobY);

    // Destello de disparo
    if (weaponIndex > 0 && attackTimer > 0.14) {
      ctx.save();
      ctx.fillStyle = "#fcee0a";
      ctx.beginPath();
      ctx.arc(0, -68, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff007f";
      ctx.beginPath();
      ctx.arc(0, -68, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (weaponIndex === 0) {
      // Bate de béisbol o puños de Tony
      const swingX = recoil * -38;
      const swingY = recoil * 18;
      ctx.translate(28 + swingX, -10 + swingY);
      ctx.rotate(-0.35 - recoil * 0.75);

      if (maskId === "tony") {
        // Puño vendado ensangrentado
        ctx.fillStyle = "#e8d5c4";
        ctx.fillRect(-16, -42, 32, 36);
        ctx.fillStyle = "#ff1e42";
        ctx.fillRect(-14, -42, 28, 10);
      } else {
        // Bate de béisbol
        ctx.fillStyle = "#b8763e";
        ctx.fillRect(-6, -82, 12, 74);
        ctx.fillStyle = "#d99b5e";
        ctx.fillRect(-4, -80, 4, 68);
        ctx.fillStyle = "#ff007f";
        ctx.fillRect(-7, -22, 14, 16);
      }
    } else if (weaponIndex === 1) {
      // Pistola retro
      ctx.translate(0, recoil * 16);
      ctx.fillStyle = "#221830";
      ctx.fillRect(-10, -56, 20, 42);
      ctx.fillStyle = "#4f3c69";
      ctx.fillRect(-8, -58, 16, 28);
      ctx.fillStyle = "#00f0ff";
      ctx.fillRect(-3, -55, 6, 4);
      // Mano
      ctx.fillStyle = "#e6a77e";
      ctx.fillRect(-12, -24, 24, 26);
    } else if (weaponIndex === 2) {
      // Escopeta doble/pump estilo DOOM
      ctx.translate(0, recoil * 22);
      ctx.fillStyle = "#2a2038";
      ctx.fillRect(-12, -66, 24, 52);
      ctx.fillStyle = "#090212";
      ctx.fillRect(-8, -68, 6, 12);
      ctx.fillRect(2, -68, 6, 12);
      // Guardamanos madera/neón
      ctx.fillStyle = "#8a3c2b";
      ctx.fillRect(-10, -40, 20, 26);
      ctx.fillStyle = "#e6a77e";
      ctx.fillRect(-14, -22, 28, 24);
    } else {
      // Subfusil Uzi
      ctx.translate(0, recoil * 14);
      ctx.fillStyle = "#1c1429";
      ctx.fillRect(-11, -58, 22, 46);
      ctx.fillStyle = "#ff007f";
      ctx.fillRect(-9, -46, 18, 4);
      ctx.fillStyle = "#3f3054";
      ctx.fillRect(-4, -70, 8, 14);
      ctx.fillStyle = "#e6a77e";
      ctx.fillRect(-12, -22, 24, 24);
    }

    ctx.restore();
  }

  global.HotlineDoom = Object.assign(global.HotlineDoom || {}, {
    TEX_SIZE,
    createWallTextures,
    createSprites,
    drawMaskPortrait,
    drawWeaponViewmodel
  });
})(window);
