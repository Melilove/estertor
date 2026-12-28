// El viaje: la nave-hueso sube por el conducto, de Il Matto (0) a Il Mondo (XXI).
const VIAJE = (() => {
  const W = 360, SEG_ETAPA = 8, RADIO = 13;
  const lienzo = document.getElementById('viaje');
  const g = lienzo.getContext('2d');
  let H = 700, pal = PALETAS.visceral, cbs = {}, clave = 'sacro', figura;
  let e = null, corriendo = false, cuadro = 0, antes = 0;
  let dedo = null, ultimoX = 0, sacudida = { dir: 0, desde: 0, giros: [] };

  const azar = (a, b) => a + Math.random() * (b - a);
  const limitar = (x, a, b) => Math.max(a, Math.min(b, x));
  // Borde del conducto: silueta de cintura y caderas que se desplaza.
  const pared = y => {
    const u = (e ? e.dist : 0) - y;
    return 46 + 26 * Math.sin(u / 130) + 12 * Math.sin(u / 53);
  };
  const navY = () => H - 180;

  function medir() {
    const r = lienzo.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    lienzo.width = Math.round(r.width * dpr);
    lienzo.height = Math.round(r.height * dpr);
    H = Math.max(520, W * r.height / r.width);
    g.setTransform(lienzo.width / W, 0, 0, lienzo.height / H, 0, 0);
    if (e) pintar();
  }

  function nuevo(etapaInicial) {
    return { t: 0, reloj: etapaInicial * SEG_ETAPA, etapa: -1, dist: 0, x: W / 2, meta: W / 2, estertor: 0,
      inmune: 0, obs: [], falta: 150, luces: 3, mano: null, fenix: 0, piel: etapaInicial >= 13, otra: 5 };
  }

  // ---------- Obstáculos ----------
  function crear(tipo) {
    const o = { tipo, y: -70, t: 0, fase: azar(0, 7), lado: Math.random() < .5 ? -1 : 1 };
    if (tipo === 'costillas') o.largo = azar(150, 210);
    if (tipo === 'mandibulas') o.cx = azar(140, 220);
    if (tipo === 'retonos') o.hijos = [0, 1, 2].map(i => ({ x: azar(100, 260), y: -40 - i * 42 }));
    if (tipo === 'beso') { o.ext = 0; o.aviso = false; }
    if (tipo === 'resto') o.x = azar(90, 270);
    return o;
  }

  function elegir() {
    const n = e.etapa, bolsa = ['costillas', 'costillas'];
    if (n >= 1) bolsa.push('retonos');
    if (n >= 3) bolsa.push('vertebras', 'vertebras');
    if (n >= 6) bolsa.push('mandibulas', 'mandibulas');
    if (n >= 13) bolsa.push('beso', 'beso');
    if (n >= 16) bolsa.push('resto');
    return bolsa[Math.floor(Math.random() * bolsa.length)];
  }

  function puntosCostilla(o, i) {
    const y = o.y + i * 24, borde = pared(y), dir = o.lado < 0 ? 1 : -1;
    const x0 = o.lado < 0 ? borde : W - borde;
    const crece = limitar((o.y + 40) / (H * .45), .35, 1);
    const alcance = Math.min(o.largo, W - 2 * borde - 104) * crece * (1 - i * .08);
    return [[x0, y - 8], [x0 + dir * alcance * .7, y - 22], [x0 + dir * alcance, y + 14]];
  }
  const curva = (p, t) => [0, 1].map(k => (1 - t) * (1 - t) * p[0][k] + 2 * (1 - t) * t * p[1][k] + t * t * p[2][k]);
  const hueco = o => e.etapa >= 12 ? 112 : 130;
  const centroVertebras = o => W / 2 + Math.sin(o.t * 1.3 + o.fase) * 68;
  // Aun cerrada deja pasar a una nave bien centrada.
  const aberturaMandibula = o => 50 + 114 * Math.pow(.5 + .5 * Math.sin(o.t * 2.7 + o.fase), 1.4);
  const cabezaBeso = o => {
    const borde = pared(o.y);
    return o.lado < 0 ? borde + 14 + o.ext : W - borde - 14 - o.ext;
  };

  // ¿El obstáculo toca la nave?
  function toca(o) {
    const x = e.x, y = navY();
    const circulo = (cx, cy, r) => Math.hypot(cx - x, cy - y) < r + RADIO;
    if (Math.abs(o.y - y) > 240) return false;
    if (o.tipo === 'costillas') {
      for (let i = 0; i < 3; i++) {
        const p = puntosCostilla(o, i);
        for (let k = 0; k <= 12; k++) { const q = curva(p, k / 12); if (circulo(q[0], q[1], 5)) return true; }
      }
    } else if (o.tipo === 'vertebras') {
      if (Math.abs(o.y - y) < 12 + RADIO) return Math.abs(x - centroVertebras(o)) > hueco(o) / 2 - RADIO;
    } else if (o.tipo === 'mandibulas') {
      if (Math.abs(o.y - y) < 15 + RADIO) return Math.abs(x - o.cx) > aberturaMandibula(o) / 2 - RADIO * .7;
    } else if (o.tipo === 'retonos') {
      return o.hijos.some(h => circulo(h.x, o.y + h.y, 8));
    } else if (o.tipo === 'beso') {
      if (o.ext < 6) return false;
      const cx = cabezaBeso(o), x0 = o.lado < 0 ? pared(o.y) : W - pared(o.y);
      return circulo(cx, o.y, 16) || (Math.abs(o.y - y) < 4 + RADIO && x > Math.min(x0, cx) && x < Math.max(x0, cx));
    } else if (o.tipo === 'resto') return circulo(o.x, o.y, 13);
    return false;
  }

  // ---------- Avance ----------
  function susurrar(italiano, espanol) { cbs.susurro && cbs.susurro(italiano, espanol); }

  function entrarEtapa(n) {
    e.etapa = n;
    cbs.alEtapa && cbs.alEtapa(n);
    if (n === 0) susurrar('Cuorelle, ' + e.nombre, 'late, ' + e.nombre);
    if (n === 13 && !e.piel) {
      e.piel = true; e.fenix = 2.4; e.estertor = 0; e.obs = []; e.falta = 320; e.inmune = 2.4;
      SONIDO.efecto('fenix'); susurrar('Fenira', 'la nave arde y renace');
    }
    if (n === 16) susurrar('La Torre', 'las paredes se derrumban');
    if (n === 17) susurrar('Lumella', 'un destello de casa');
    if (n === 18) susurrar('Nottara', 'el conducto se oscurece');
  }

  function dano(cuanto) {
    if (e.inmune > 0) return;
    e.estertor = Math.min(100, e.estertor + cuanto);
    e.inmune = 1.6;
    SONIDO.efecto('golpe');
    navigator.vibrate && navigator.vibrate(60);
    if (e.estertor > 55) susurrar('Velluna nella Nottara', 'algo susurra en el vacío');
  }

  function avanzar(dt) {
    e.t += dt; e.reloj += dt;
    const n = Math.min(21, Math.floor(e.reloj / SEG_ETAPA));
    if (n !== e.etapa) entrarEtapa(n);
    if (n >= 21) { parar(); cbs.llegada && cbs.llegada(); return; }

    const vel = 135 + n * 5;
    e.dist += vel * dt;
    e.inmune = Math.max(0, e.inmune - dt);
    e.fenix = Math.max(0, e.fenix - dt);
    e.estertor = Math.max(0, e.estertor - 2.6 * dt);
    e.x += (e.meta - e.x) * Math.min(1, dt * 18);
    const borde = pared(navY()) + RADIO;
    if (e.x < borde || e.x > W - borde) { e.x = limitar(e.x, borde, W - borde); e.meta = limitar(e.meta, borde, W - borde); }

    e.falta -= vel * dt;
    if (e.falta <= 0) {
      e.obs.push(crear(elegir()));
      e.falta = Math.max(265, 390 - n * 6);
    }
    e.luces -= dt;
    if (e.luces <= 0) {
      e.obs.push({ tipo: 'lumella', y: -20, t: 0, x: azar(100, 260) });
      e.luces = n === 17 ? .6 : azar(3.5, 6);
    }
    if (n >= 18 && !e.mano) {
      e.otra -= dt;
      if (e.otra <= 0) {
        e.mano = { x: Math.random() < .5 ? 40 : W - 40, y: 60, t: 0, pegada: false };
        SONIDO.efecto('mano');
      }
    }

    for (const o of e.obs) {
      o.t += dt;
      o.y += vel * dt * (o.tipo === 'retonos' ? .8 : o.tipo === 'beso' ? .75 : o.tipo === 'resto' ? 1.15 : 1);
      if (o.tipo === 'retonos') o.hijos.forEach(h => h.x += limitar(e.x - h.x, -1, 1) * 24 * dt);
      if (o.tipo === 'beso') {
        if (!o.aviso) { o.aviso = true; SONIDO.efecto('susurro'); }
        if (o.y > H * .2) o.ext = Math.min(W - 2 * pared(o.y) - 100, o.ext + 250 * dt);
      }
      if (o.tipo === 'lumella') {
        if (Math.hypot(o.x - e.x, o.y - navY()) < 24) {
          o.fuera = true; e.estertor = Math.max(0, e.estertor - 25); SONIDO.efecto('luz');
        }
      } else if (toca(o)) dano(20);
    }
    e.obs = e.obs.filter(o => !o.fuera && o.y < H + 160);

    const m = e.mano;
    if (m) {
      m.t += dt;
      if (!m.pegada) {
        const dx = e.x - m.x, dy = navY() - m.y, d = Math.hypot(dx, dy) || 1;
        if (m.t < 3.2) { m.x += dx / d * 165 * dt; m.y += dy / d * 165 * dt; } else m.y += 260 * dt;
        if (d < 24) { m.pegada = true; m.t = 0; sacudida.giros = []; susurrar('Le Carezze', 'sacude el dedo de lado a lado'); }
        else if (m.y > H + 60) soltarMano();
      } else {
        m.x = e.x; m.y = navY();
        e.estertor = Math.min(100, e.estertor + 6 * dt);
        sacudida.giros = sacudida.giros.filter(t => e.t - t < 1.4);
        if (sacudida.giros.length >= 3 || m.t > 6) soltarMano();
      }
    }

    SONIDO.peligro(e.estertor / 100);
    if (e.estertor >= 100) { parar(); cbs.caida && cbs.caida(e.etapa); }
  }

  function soltarMano() { e.mano = null; e.otra = azar(6, 10); }

  // ---------- Dibujo ----------
  function trazo(color, ancho) { g.strokeStyle = color; g.lineWidth = ancho; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); }
  function relieve(dibujar, ancho) { // hueso con volumen (estilo E1)
    dibujar(); trazo(pal.c1, ancho + 4); dibujar(); trazo(pal.c2, ancho);
    g.save(); g.translate(-1, -1.4); dibujar(); trazo(pal.c3, ancho * .22); g.restore();
  }
  function ovalo(x, y, rx, ry, relleno, linea, ancho = 1, giro = 0) {
    g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), giro, 0, 7);
    if (relleno) { g.fillStyle = relleno; g.fill(); }
    if (linea) trazo(linea, ancho);
  }
  function linea(puntos) { g.beginPath(); puntos.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); }

  function fondo() {
    g.fillStyle = pal.b; g.fillRect(0, 0, W, H);
    // Grabado fino (estilo E2): columna y ecos de la pared.
    const d = e.dist * .5;
    g.globalAlpha = .9;
    for (let y = (d % 46) - 46; y < H + 46; y += 46) {
      ovalo(W / 2, y, 17, 10, null, pal.c1, 1);
      g.beginPath(); g.moveTo(W / 2 - 18, y); g.quadraticCurveTo(W / 2 - 42, y + 4, W / 2 - 54, y + 24);
      g.moveTo(W / 2 + 18, y); g.quadraticCurveTo(W / 2 + 42, y + 4, W / 2 + 54, y + 24); trazo(pal.c1, .9);
    }
    for (let i = 1; i <= 5; i++) {
      g.globalAlpha = .5 - i * .08;
      [false, true].forEach(der => {
        g.beginPath();
        for (let y = -10; y <= H + 10; y += 14) {
          const x = pared(y) + i * 11;
          g[y < 0 ? 'moveTo' : 'lineTo'](der ? W - x : x, y);
        }
        trazo(pal.c2, .8);
      });
    }
    g.globalAlpha = 1;
  }

  function paredes() {
    [false, true].forEach(der => {
      const px = x => der ? W - x : x;
      g.beginPath(); g.moveTo(px(-4), -10);
      for (let y = -10; y <= H + 14; y += 8) g.lineTo(px(pared(y)), y);
      g.lineTo(px(-4), H + 14); g.closePath(); g.fillStyle = pal.c1; g.fill();
      const borde = dx => { g.beginPath(); for (let y = -10; y <= H + 14; y += 8) g.lineTo(px(pared(y) + dx), y); };
      borde(0); trazo(pal.c2, 7); borde(-2.5); trazo(pal.c3, 1.2);
      for (let y = (e.dist % 34) - 34; y < H + 34; y += 34) {
        g.beginPath(); g.moveTo(px(0), y - 8); g.quadraticCurveTo(px(pared(y) * .6), y, px(pared(y + 14) - 6), y + 14); trazo(pal.c2, 1.4);
      }
    });
  }

  function obstaculo(o) {
    if (o.tipo === 'costillas') {
      for (let i = 0; i < 3; i++) {
        const p = puntosCostilla(o, i);
        relieve(() => { g.beginPath(); g.moveTo(...p[0]); g.quadraticCurveTo(...p[1], ...p[2]); }, 9 - i);
      }
    } else if (o.tipo === 'vertebras') {
      const c = centroVertebras(o), medio = hueco(o) / 2, borde = pared(o.y);
      [[borde, c - medio], [c + medio, W - borde]].forEach(([a, b]) => {
        if (b - a < 4) return;
        const num = Math.max(1, Math.round((b - a) / 24)), paso = (b - a) / num;
        for (let i = 0; i < num; i++) {
          const x = a + paso * (i + .5), giro = o.t * 2 + i;
          ovalo(x, o.y, paso * .56, 12, pal.c1, pal.c2, 3);
          ovalo(x, o.y, paso * .2, 4 + 3 * Math.abs(Math.sin(giro)), pal.b, pal.c3, 1);
        }
      });
    } else if (o.tipo === 'mandibulas') {
      const medio = aberturaMandibula(o) / 2, borde = pared(o.y);
      [[borde, o.cx - medio, 1], [W - borde, o.cx + medio, -1]].forEach(([desde, hasta, dir]) => {
        linea([[desde, o.y - 17], [hasta - dir * 10, o.y - 14], [hasta - dir * 10, o.y + 14], [desde, o.y + 17]]);
        g.closePath(); g.fillStyle = pal.c2; g.fill(); trazo(pal.c3, 1);
        for (let k = -1; k <= 1; k++) {
          linea([[hasta - dir * 10, o.y + k * 9 - 4], [hasta, o.y + k * 9], [hasta - dir * 10, o.y + k * 9 + 4]]);
          g.closePath(); g.fillStyle = pal.c3; g.fill();
        }
      });
    } else if (o.tipo === 'retonos') {
      o.hijos.forEach((h, i) => {
        const y = o.y + h.y;
        for (let k = 5; k > 0; k--) ovalo(h.x + Math.sin(o.t * 6 + k + i) * 3, y - k * 5, 4.6 - k * .6, 4.6 - k * .6, pal.c2, pal.c3, .6);
        g.globalAlpha = .88; ovalo(h.x, y, 10, 9, pal.c3, pal.c2, 1.4); g.globalAlpha = 1;
        g.beginPath(); g.arc(h.x - 4, y + 1, 2.4, 0, 3.14); g.moveTo(h.x + 6.4, y + 1); g.arc(h.x + 4, y + 1, 2.4, 0, 3.14); trazo(pal.c1, 1);
      });
    } else if (o.tipo === 'beso') {
      const x0 = o.lado < 0 ? pared(o.y) : W - pared(o.y), cx = cabezaBeso(o);
      relieve(() => { g.beginPath(); g.moveTo(x0, o.y + 6); g.quadraticCurveTo((x0 + cx) / 2, o.y - 16, cx, o.y); }, 7);
      g.save(); g.translate(cx, o.y); g.rotate(o.t * .8);
      for (let k = 0; k < 6; k++) {
        g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, -5); g.bezierCurveTo(-11, -10, -7, -24, 0, -26); g.bezierCurveTo(7, -24, 11, -10, 0, -5);
        g.fillStyle = pal.c2; g.fill(); trazo(pal.c3, .7);
      }
      ovalo(0, 0, 9, 9, pal.b, pal.c3, 1);
      for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); linea([[-2, -8.5], [0, -3], [2, -8.5]]); g.fillStyle = pal.c3; g.fill(); }
      g.restore();
    } else if (o.tipo === 'resto') {
      ovalo(o.x, o.y, 15, 11, pal.c1, pal.c2, 3, o.t * 3); ovalo(o.x, o.y, 5, 4, pal.b, pal.c3, 1);
    } else if (o.tipo === 'lumella') {
      ovalo(o.x, o.y, 4, 5.5, '#fff3ee'); ovalo(o.x, o.y, 9 + Math.sin(o.t * 5) * 2, 11 + Math.sin(o.t * 5) * 2, null, pal.c3, 1);
    }
  }

  function nave() {
    const h = HUESOS[clave], x = e.x, y = navY() + Math.sin(e.t * 3) * 2, k = .56;
    const piel = e.piel ? '#ffd166' : pal.c3;
    if (e.inmune > 0 && !e.fenix && Math.floor(e.t * 12) % 2) g.globalAlpha = .4;
    g.save(); g.translate(x, y); g.scale(k, k); g.translate(-50, -52);
    g.fillStyle = pal.c1; g.fill(figura); trazo(piel, 3.4); g.stroke(figura);
    h.huecos.forEach(q => ovalo(q[0], q[1], q[2], q[3], pal.b, piel, 1.6));
    g.restore();
    const luzX = x + (h.luz[0] - 50) * k, luzY = y + (h.luz[1] - 52) * k, p = Math.sin(e.t * 5);
    ovalo(luzX, luzY, 3, 4.4, '#fff3ee');
    ovalo(luzX, luzY, 6.5 + p, 8.5 + p, null, piel, 1);
    ovalo(luzX, luzY, 30, 34, null, pal.c2, .8);
    g.globalAlpha = 1;
  }

  function manoDibujo() {
    const m = e.mano; if (!m) return;
    const k = m.pegada ? 2.1 : 1;
    g.save(); g.translate(m.x, m.y); g.scale(k, k);
    if (m.pegada) g.globalAlpha = .93;
    [-105, -72, -42, -14, 14, 44, 140].forEach((ang, i) => {
      const r = ang * Math.PI / 180 + Math.sin(e.t * 9 + i) * .12, L = i === 6 ? 17 : 27;
      const dedoP = () => {
        g.beginPath(); g.moveTo(0, 0);
        g.quadraticCurveTo(Math.sin(r) * L * .75, -Math.cos(r) * L * .75, Math.sin(r - .6) * L, -Math.cos(r - .6) * L);
      };
      dedoP(); trazo(pal.c2, 5); dedoP(); trazo(pal.c3, 2.8);
    });
    ovalo(0, 0, 8, 9, pal.c3, pal.c2, 1.4);
    g.restore(); g.globalAlpha = 1;
  }

  function estertor() {
    const n = e.estertor / 100;
    const alto = 34 + n * n * 30 + n * 130, resp = 1 + Math.sin(e.t * (2 + n * 5)) * .08;
    const techo = H - alto * resp;
    g.beginPath(); g.moveTo(0, H); g.lineTo(0, H - alto * .35);
    g.quadraticCurveTo(W / 2, techo - alto * .45, W, H - alto * .35); g.lineTo(W, H); g.closePath();
    g.fillStyle = pal.b; g.fill(); trazo(pal.c2, 2);
    for (let i = 0; i < 5; i++) {
      relieve(() => { g.beginPath(); g.moveTo(20 + i * 26, H); g.quadraticCurveTo(W / 2, techo - 14 + i * alto * .2, W - 20 - i * 26, H); }, 7 - i * .6);
    }
    [48, 92, 138, 222, 268, 312].forEach((x, i) => {
      const punta = techo - n * 34 + Math.sin(e.t * 3 + i * 2) * 8;
      const dedoP = () => { g.beginPath(); g.moveTo(x, H); g.quadraticCurveTo(x - 24 + (i % 2) * 48, (H + punta) / 2, x + (W / 2 - x) * .18, punta); };
      dedoP(); trazo(pal.c1, 8); dedoP(); trazo(pal.c2, 4); dedoP(); trazo(pal.c3, .9);
    });
  }

  function pintar() {
    fondo();
    paredes();
    e.obs.forEach(obstaculo);
    if (e.etapa === 18) {
      const luz = g.createRadialGradient(e.x, navY(), 70, e.x, navY(), 300);
      luz.addColorStop(0, 'rgba(0,0,0,0)'); luz.addColorStop(1, 'rgba(0,0,0,.93)');
      g.fillStyle = luz; g.fillRect(0, 0, W, H);
    }
    estertor();
    nave();
    manoDibujo();
    if (e.fenix > 0) {
      const a = e.fenix / 2.4, r = (1 - a) * 260 + 20;
      g.globalAlpha = a;
      for (let i = 0; i < 26; i++) {
        const ang = i * Math.PI / 13;
        linea([[e.x + Math.cos(ang) * r * .5, navY() + Math.sin(ang) * r * .5], [e.x + Math.cos(ang) * r, navY() + Math.sin(ang) * r]]);
        trazo(i % 2 ? '#ffd166' : '#ff5fa8', 2.5);
      }
      g.globalAlpha = 1;
    }
  }

  function ciclo(ahora) {
    if (!corriendo) return;
    const dt = Math.min(.04, (ahora - antes) / 1000 || 0);
    antes = ahora;
    avanzar(dt);
    if (e) pintar();
    if (corriendo) cuadro = requestAnimationFrame(ciclo);
  }

  function seguir() {
    if (corriendo || !e) return;
    corriendo = true; antes = performance.now();
    cuadro = requestAnimationFrame(ciclo);
  }
  function parar() { corriendo = false; cancelAnimationFrame(cuadro); }

  // ---------- Dedo ----------
  lienzo.addEventListener('pointerdown', ev => {
    if (dedo !== null) return; // manda el primer dedo; los demás se ignoran
    dedo = ev.pointerId; ultimoX = sacudida.desde = ev.clientX; sacudida.dir = 0;
    try { lienzo.setPointerCapture(ev.pointerId); } catch {}
  });
  lienzo.addEventListener('pointermove', ev => {
    if (ev.pointerId !== dedo || !corriendo) return;
    const dx = ev.clientX - ultimoX; ultimoX = ev.clientX;
    e.meta = limitar(e.meta + dx * W / lienzo.getBoundingClientRect().width * 1.25, 10, W - 10);
    const dir = Math.sign(dx);
    if (dir && dir !== sacudida.dir) {
      if (sacudida.dir && Math.abs(ev.clientX - sacudida.desde) > 24) sacudida.giros.push(e.t);
      sacudida.dir = dir; sacudida.desde = ev.clientX;
    }
  });
  const soltarDedo = ev => { if (ev.pointerId === dedo) dedo = null; };
  ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, soltarDedo));
  addEventListener('keydown', ev => {
    if (!corriendo) return;
    const dir = ev.key === 'ArrowLeft' ? -1 : ev.key === 'ArrowRight' ? 1 : 0;
    if (!dir) return;
    e.meta = limitar(e.meta + dir * 26, 10, W - 10);
    if (dir !== sacudida.dir) { sacudida.dir = dir; sacudida.giros.push(e.t); }
  });
  addEventListener('resize', medir);

  return {
    empezar(opciones) {
      parar(); dedo = null;
      clave = opciones.hueso; figura = new Path2D(HUESOS[clave].d); cbs = opciones;
      e = nuevo(opciones.etapa || 0); e.nombre = opciones.nombre;
      medir(); SONIDO.modo('juego'); seguir();
    },
    pausar: parar,
    seguir,
    terminar() { parar(); e = null; g.clearRect(0, 0, W, H); },
    color(p) { pal = p; if (e && !corriendo) pintar(); },
    etapa: () => e ? e.etapa : 0
  };
})();
