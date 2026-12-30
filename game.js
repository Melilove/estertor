// El viaje: la nave-hueso sube por el conducto, de Il Matto (0) a Il Mondo (XXI).
const VIAJE = (() => {
  const W = 360, SEG_ETAPA = 8, FINAL = 21, RADIO = 13;
  // La vida es el Estertor, de 0 a 100: cada uno de los 4 latidos vale 25.
  const GOLPE = 25, BAJA = 1.5, LUZ = 15, LLENA = 8;
  // AVISO queda bajo 75 porque la recuperación lenta deja el tercer golpe en unos 65.
  const AVISO = 60, REVIVE = 75;
  // Segundos entre un disparo y otro en la puerta roja.
  // Se guardan hasta dos ondas; cada una vuelve tras la recarga. SEGUIDA separa las dos.
  const RECARGA = .7, CARGAS = 2, SEGUIDA = .15;
  const lienzo = document.getElementById('viaje');
  const g = lienzo.getContext('2d');
  // pal: la paleta que se está dibujando; propio: la que eligió la persona.
  let H = 700, pal = PALETAS.visceral, propio = PALETAS.visceral, cbs = {}, clave = 'sacro', figura;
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
  // Dónde está la nave en la pantalla: fija al subir, libre al saltar entre anillos.
  const posY = () => e.cp ? e.cp.y - e.cp.cam : navY();
  // Segundos que dura el viaje: los arcanos mayores o un palo de la puerta roja.
  const duracion = () => e.palo ? CARTAS.length * SEG_CARTA : FINAL * SEG_ETAPA;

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

  // viaje: lo que se conserva al renacer (luna y poderes ya usados).
  function nuevo(o) {
    const etapa = o.etapa || 0, v = o.viaje || {}, palo = o.palo || null;
    return { t: 0, reloj: etapa * (palo ? SEG_CARTA : SEG_ETAPA), etapa: -1, inicial: etapa, dist: 0, x: W / 2, meta: W / 2, estertor: 0,
      cp: palo && palo.id === 'coppe' ? nuevoCoppe(etapa) : null, presagio: 0, dormir: 0, observa: 0, despierta: 0, jefa: null, dormida: false, aparece: 0, menos: 0, firme: 0, brillo: 0,
      inmune: 0, obs: [], falta: 150, luces: 3, mano: null, fenix: 0, piel: !palo && etapa >= 13, otra: 5,
      palo, ondas: [], cargas: CARGAS, pulso: 0, espera: 0, aguijon: 0,
      nombre: o.nombre, gato: o.gato ?? null, gatos: o.gatos || 0, gx: W / 2 + 43, lado: 1,
      // En los palos difíciles la luna parte a medio llenar, para que la ayuda llegue a tiempo.
      luna: Math.max(v.luna || 0, (palo && palo.lunaInicial) || 0), sobra: v.sobra || 0, llenas: v.llenas || 0, roja: !!v.roja, revivio: !!v.revivio,
      marea: 0, chispa: 0, enigma: 0, orbita: false, ronroneo: 0, destello: 0, latir: 0, cartel: 0,
      guia: o.guiar ? 0 : 3, visto: {} };
  }

  // ---------- Obstáculos ----------
  function crear(tipo) {
    const o = { tipo, y: -70, t: 0, fase: azar(0, 7), lado: Math.random() < .5 ? -1 : 1 };
    if (tipo === 'costillas') o.largo = azar(150, 210);
    if (tipo === 'mandibulas') o.cx = azar(140, 220);
    if (tipo === 'retonos') o.hijos = [0, 1, 2].map(i => ({ x: azar(100, 260), y: -40 - i * 42 }));
    if (tipo === 'beso') { o.ext = 0; o.aviso = false; }
    if (tipo === 'resto') o.x = azar(90, 270);
    // Filos de Spade.
    if (tipo === 'lama') { const n = Math.max(0, e.etapa); o.base = azar(100, 260); o.amp = Math.min(80, 8 + n * 6); o.freq = azar(1.2, 2); }
    if (tipo === 'cierre') { o.cx = azar(105, 255); o.lados = [{ sueno: 0 }, { sueno: 0 }]; }
    if (tipo === 'abanico') {
      const libre = Math.floor(Math.random() * 6);
      o.hojas = [0, 1, 2, 3, 4, 5].filter(i => i !== libre).map(i => ({ f: i / 5, sueno: 0 }));
    }
    return o;
  }

  // ---------- La Porta Rossa: los filos y el ronroneo ----------
  function elegirFilo() {
    const n = e.etapa, bolsa = ['lama', 'lama'];
    if (n >= 3) bolsa.push('cierre', 'cierre');
    if (n >= 7) bolsa.push('lama');
    if (n >= 5) bolsa.push('abanico', 'abanico', 'abanico');
    return bolsa[Math.floor(Math.random() * bolsa.length)];
  }
  const xLama = o => { const b = pared(o.y) + 16; return limitar(o.base + Math.sin(o.t * o.freq + o.fase) * o.amp, b, W - b); };
  const xHoja = (o, h) => { const b = pared(o.y) + 18; return b + h.f * (W - 2 * b); };
  const aberturaCierre = o => 44 + 120 * Math.pow(.5 + .5 * Math.sin(o.t * 3 + o.fase), 1.4);

  // Una onda duerme lo primero que toca.
  function alcanza(onda, o) {
    const cerca = x => Math.abs(onda.x - x) < 28;
    if (o.tipo === 'cierre') {
      if (Math.abs(o.y - onda.y) > 16) return null;
      const medio = aberturaCierre(o) / 2;
      if (!o.lados[0].sueno && onda.x - 20 < o.cx - medio) return o.lados[0];
      if (!o.lados[1].sueno && onda.x + 20 > o.cx + medio) return o.lados[1];
      return null;
    }
    if (Math.abs(o.y - onda.y) > 30) return null;
    if (o.tipo === 'lama') return !o.sueno && cerca(xLama(o)) ? o : null;
    return o.hojas.find(h => !h.sueno && cerca(xHoja(o, h))) || null;
  }

  // El ronroneo se dispara con el botón; el gato tiene aire para dos seguidos.
  const cargar = n => { e.cargas = n; cbs.alCargas && cbs.alCargas(n); };
  function disparar() {
    if (!corriendo || !e || !e.palo || !e.cargas || e.espera > 0) return;
    if (e.cargas === CARGAS) e.pulso = RECARGA;
    e.espera = SEGUIDA;
    cargar(e.cargas - 1);
    (e.aguijon > 0 ? [-130, 0, 130] : [0]).forEach(dx => e.ondas.push({ x: e.x, y: navY() - 30, dx, sube: 0 }));
    SONIDO.efecto('onda');
  }

  function ronronear(dt) {
    e.espera = Math.max(0, e.espera - dt);
    if (e.cargas < CARGAS && (e.pulso -= dt) <= 0) { e.pulso = RECARGA; cargar(e.cargas + 1); }
    for (const w of e.ondas) {
      w.y -= 330 * dt; w.x += w.dx * dt; w.sube += 330 * dt;
      for (const o of e.obs) {
        if (o.tipo === 'lumella') continue;
        const dormido = alcanza(w, o);
        if (dormido) {
          dormido.sueno = .001; w.sube = 999; SONIDO.efecto('dormir');
          if (e.brillo > 0) e.obs.push({ ...lumella(), x: w.x, y: o.y }); // Brillo de Ciuffo
          break;
        }
      }
    }
    e.ondas = e.ondas.filter(w => w.sube < 230);
  }
  const lumella = () => ({ tipo: 'lumella', y: -20, t: 0, x: azar(100, 260) });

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
    if (o.dormido || o.piedra || Math.abs(o.y - y) > 240) return false;
    if (o.tipo === 'lengua') return o.largo > .9 && Math.abs(x - o.x) < 15 + RADIO * .7;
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
    // Lo dormido no pica.
    else if (o.tipo === 'lama') {
      const lx = xLama(o);
      return !o.sueno && [[1, 18], [5, 2], [6, -14]].some(q => circulo(lx + q[0], o.y + q[1], 6));
    } else if (o.tipo === 'cierre') {
      if (Math.abs(o.y - y) > 8 + RADIO) return false;
      const medio = aberturaCierre(o) / 2;
      return (!o.lados[0].sueno && x - RADIO * .7 < o.cx - medio) || (!o.lados[1].sueno && x + RADIO * .7 > o.cx + medio);
    } else if (o.tipo === 'abanico') {
      return o.hojas.some(h => !h.sueno && [14, -2].some(dy => circulo(xHoja(o, h) + 3, o.y + dy, 6)));
    }
    return false;
  }

  // ---------- Avance ----------
  function susurrar(italiano, espanol) { cbs.susurro && cbs.susurro(italiano, espanol); }

  // Avisa a la pantalla solo cuando cambian los respiri o la luna.
  function informar() {
    const respiri = e.cp ? anillosQueFaltan() : Math.ceil((duracion() - e.reloj) / RESPIRO);
    if (!e.jefa && respiri !== e.visto.respiri) { e.visto.respiri = respiri; cbs.alRespiro && cbs.alRespiro(respiri); }
    if (e.luna !== e.visto.luna) { e.visto.luna = e.luna; cbs.alLuna && cbs.alLuna(e.luna, e.gatos > 0); }
  }

  function entrarEtapa(n) {
    e.etapa = n;
    cbs.alEtapa && cbs.alEtapa(n);
    if (PUNTOS.includes(n) && n > e.inicial) {
      e.cartel = 2.2; SONIDO.efecto('punto'); cbs.punto && cbs.punto(n);
    }
    if (n === 0) susurrar('Cuorelle, ' + e.nombre, 'late, ' + e.nombre);
    if (n === 7 && e.cartel) susurrar('La nave recuerda', 'desde aquí renacerás');
    if (n === 13 && !e.piel) {
      e.despierta = DESPERTAR; e.obs = []; soltarMano(); e.falta = 320; e.inmune = DESPERTAR + 1; e.observa = 0;
      SONIDO.efecto('mano'); susurrar('Si sveglia', 'Estertor despierta');
    }
    if (n === 9 && n > e.inicial) { e.observa = 9; SONIDO.efecto('susurro'); susurrar('Ti guarda', 'alguien te observa'); }
    if (n === 16) susurrar('La Torre', 'las paredes se derrumban');
    if (n === 17) susurrar('Lumella', 'un destello de casa');
    if (n === 18) susurrar('Nottara', 'el conducto se oscurece');
  }

  function entrarCarta(n) {
    e.etapa = n;
    if (n >= CARTAS.length) return;
    cbs.alEtapa && cbs.alEtapa(n);
    if (n === CARTA_PUNTO && n > e.inicial) {
      e.cartel = 2.2; SONIDO.efecto('punto'); cbs.punto && cbs.punto(n);
      susurrar('Fante di ' + e.palo.nombre, 'desde aquí renacerás');
    }
    const dicho = e.palo.susurros[n];
    if (dicho) susurrar(...dicho);
  }

  // ---------- Estertor en persona ----------
  // Aparece tres veces en el bloque 1: te observa, despierta y, al final, la arrullas. Nunca muere.
  const ARRULLO = 8, DESPERTAR = 4.6, ATAQUES = ['lengua', 'crias', 'lengua', 'mano', 'crias', 'lengua', 'lengua', 'crias'];
  const BOCA = 195; // altura de su boca cuando la enfrentas
  const arrullar = () => cbs.alArrullo && cbs.alArrullo(e.jefa.arrullo, ARRULLO);

  function enfrentar() {
    e.jefa = { t: 0, arrullo: 0, sig: 2.6, paso: 0, luz: 1.4, duerme: 0 };
    e.obs = []; soltarMano(); e.inmune = 2;
    SONIDO.efecto('mano'); susurrar('Estertor', 'no se mata: junta luz y arrúllala');
    arrullar();
  }

  function atacar(tipo) {
    if (tipo === 'mano') {
      if (!e.mano) { e.mano = { x: Math.random() < .5 ? 40 : W - 40, y: 120, t: 0, pegada: false }; SONIDO.efecto('mano'); }
      return;
    }
    let o;
    if (tipo === 'lengua') { o = { tipo, x: e.x, y: navY(), t: 0, largo: 0 }; SONIDO.efecto('susurro'); }
    else o = { tipo: 'retonos', y: BOCA, t: 0, fase: azar(0, 7), lado: 1, hijos: [-1, 0, 1].map(k => ({ x: W / 2 + k * 8, y: Math.abs(k) * -12, vx: k * azar(90, 170) })) };
    if (e.dormir > 0) { o.dormido = true; e.dormir--; }
    e.obs.push(o);
  }

  // Lo que hace mientras la enfrentas.
  function pelear(dt, quieto) {
    const j = e.jefa;
    j.t += dt;
    if (j.duerme) {
      if ((j.duerme -= dt) <= 0) { j.duerme = 0; e.dormida = true; }
      return;
    }
    if (quieto) return;
    if ((j.sig -= dt) <= 0) {
      atacar(ATAQUES[j.paso++ % ATAQUES.length]);
      // Desde la mitad del arrullo, a ratos vienen dos cosas a la vez.
      if (j.arrullo >= ARRULLO / 2 && j.paso % 2) atacar(ATAQUES[(j.paso + 1) % ATAQUES.length]);
      j.sig = Math.max(1.1, 1.8 - j.arrullo * .09);
    }
    if ((j.luz -= dt) <= 0) { e.obs.push({ ...lumella(), x: azar(70, W - 70) }); j.luz = azar(2.1, 2.9); }
  }

  // Cada luz la calma; con todas, se duerme.
  function calmar() {
    const j = e.jefa;
    if (!j || j.duerme) return;
    j.arrullo++; arrullar();
    if (j.arrullo < ARRULLO) return;
    j.duerme = 3.4; e.obs = []; soltarMano(); e.inmune = 5; e.ronroneo = 3;
    SONIDO.efecto('ronroneo');
    susurrar('Ninna nanna', (e.gato !== null ? FICHAS_GATOS[e.gato].apodo : 'la nave') + ' la arrulla');
  }

  // La soñadora recibe el golpe en lugar de la nave.
  function absorber() {
    e.orbita = false; SONIDO.efecto('orbita'); susurrar('Órbita', 'la soñadora te abrazó');
  }

  function dano() {
    if (e.inmune > 0) return;
    e.inmune = 1.6;
    if (e.orbita) return absorber();
    e.estertor = Math.min(100, e.estertor + GOLPE);
    e.destello = .45;
    SONIDO.efecto('golpe');
    navigator.vibrate && navigator.vibrate(90);
    if (e.estertor >= AVISO) susurrar('Último latido', 'busca Lumella');
    else if (e.estertor >= 50) susurrar('Velluna nella Nottara', 'algo susurra en el vacío');
  }

  // Cada Lumella hace crecer la luna; dormida mientras no haya gatos.
  function sumarLuna() {
    if (!e.gatos || e.marea > 0) return;
    if (e.luna < LLENA) { if (++e.luna < LLENA) return; }
    else if (++e.sobra < LLENA) return;
    e.sobra = 0; e.llenas++;
    if (e.gatos >= 4 && e.llenas >= 3 && !e.roja) {
      e.roja = true; e.luna = 0; e.estertor = 0; e.ronroneo = 2.4;
      SONIDO.efecto('ronroneo'); susurrar('Luna rossa', 'los cuatro gatos ronronean juntos');
    } else {
      SONIDO.efecto('luna'); susurrar('Luna piena', e.gato === 2 ? 'el fénix vela por ti' : 'toca la luna');
    }
  }

  function usarLuna() {
    if (!corriendo || !e || e.gato === null) return;
    if (e.luna < LLENA) return susurrar('La luna crece', 'recoge Lumella');
    if (e.gato === 2) return susurrar('Otra vida', 'el fénix actúa solo');
    if (e.gato === 3 && e.orbita) return;
    // Spina en Coppe vuelve antes: la luna le queda algo encendida.
    e.luna = e.gato === 4 && e.cp ? 3 : 0; e.sobra = 0;
    if (e.cp) {
      e.aparece = 1.5; e.cp.mundo[e.cp.p].peso = 0;
      if (e.gato === 4) { e.firme = 8; if (e.cp.reina !== null) e.cp.reina += 260; }
    }
    if (e.gato === 0) { e.marea = 6; e.chispa = 0; SONIDO.efecto('marea'); susurrar('Marea', 'las Lumellas vienen a ti'); }
    else if (e.gato === 1) {
      e.enigma = 3; SONIDO.efecto('enigma'); susurrar('Enigma', e.cp ? 'todo se detiene' : 'todo se detiene: atraviésalo');
      if (!e.cp) { e.obs.forEach(o => { if (o.tipo !== 'lumella') o.piedra = true; }); if (e.mano) soltarMano(); }
    }
    else if (e.gato === 4) {
      SONIDO.efecto('ronroneo');
      if (e.cp) { dormirCriaturas(5); susurrar('Aguijón', 'cinco criaturas se duermen'); }
      else if (e.palo) { e.aguijon = 6; susurrar('Aguijón', 'tres ondas a la vez'); }
      else { e.dormir = 3; dormirObstaculos(); susurrar('Aguijón', 'lo que viene se duerme'); }
    } else if (e.gato === 5) { e.presagio = 9; SONIDO.efecto('enigma'); susurrar('Presagio', 'ves un poco más allá'); }
    else if (e.gato === 6) {
      // Onda: duerme todo lo que hay a la vista.
      if (e.cp) dormirCriaturas(4); // las que caben en la pantalla
      else { e.obs.forEach(o => { if (o.tipo !== 'lumella') o.dormido = true; }); if (e.mano) soltarMano(); }
      SONIDO.efecto('dormir'); susurrar('Bajo', 'todo lo que ves se duerme');
    }
    else if (e.gato === 7) brillar();
    else { e.orbita = true; SONIDO.efecto('orbita'); susurrar('Órbita', 'la soñadora te cuida'); }
    informar();
  }

  // Ciuffo: lo peligroso se vuelve luz. En cada juego, a su manera.
  function brillar() {
    SONIDO.efecto('luz');
    if (e.cp) {
      const antes = e.cp.mundo.filter(p => p.bicho && p.bicho.sueno).length;
      dormirCriaturas(3);
      const dormidas = e.cp.mundo.filter(p => p.bicho && p.bicho.sueno).length - antes;
      for (let i = 0; i < dormidas; i++) { e.estertor = Math.max(0, e.estertor - LUZ * .6); cbs.lumella && cbs.lumella(); }
      return susurrar('Brillo', 'tres criaturas dejan su luz');
    }
    if (e.palo) { e.brillo = 8; return susurrar('Brillo', 'cada filo dormido deja Lumella'); }
    if (e.mano) soltarMano();
    e.obs = e.obs.map(o => o.tipo === 'lumella' ? o : { ...lumella(), x: limitar(o.x ?? W / 2, 60, W - 60), y: Math.min(o.y ?? 0, navY() - 90) });
    susurrar('Brillo', 'lo que ves se vuelve luz');
  }

  // Spina en el conducto: duerme los tres obstáculos que vienen, estén a la vista o por llegar.
  function dormirObstaculos() {
    if (e.mano) { soltarMano(); e.dormir--; }
    e.obs.filter(o => o.tipo !== 'lumella' && !o.dormido && o.y < navY() + 20).sort((a, b) => b.y - a.y)
      .slice(0, e.dormir).forEach(o => { o.dormido = true; e.dormir--; });
  }

  // Augurio en el conducto: por dónde pasar cuando cada obstáculo llegue a la nave.
  const RAPIDEZ = { retonos: .8, beso: .75, resto: 1.15 };
  function camino() {
    const vel = 135 + Math.max(0, e.etapa) * 5, y = navY(), x0 = e.x, dist = e.dist;
    const puntos = [[x0, y]];
    let x = x0;
    e.obs.filter(o => o.tipo !== 'lumella' && !o.dormido && o.y > -20 && o.y < y - 20).sort((a, b) => b.y - a.y).slice(0, 3).forEach(o => {
      const antes = { y: o.y, t: o.t, ext: o.ext }, rapidez = RAPIDEZ[o.tipo] || 1;
      // Las paredes solo importan en el momento de cruzar.
      e.dist = dist + vel * Math.max(0, (y - antes.y) / (vel * rapidez));
      const borde = pared(y) + RADIO, libres = [];
      for (let px = 24; px <= W - 24; px += 6) if (px >= borde && px <= W - borde) libres.push(px);
      // Se revisa todo el rato que dura el paso, no solo un instante.
      for (let dy = -60; dy <= 160 && libres.length; dy += 12) {
        const falta = (y + dy - antes.y) / (vel * rapidez);
        if (falta < 0) continue;
        o.y = y + dy; o.t = antes.t + falta; e.dist = dist + vel * falta;
        if (o.tipo === 'beso') o.ext = Math.max(0, Math.min(W - 2 * pared(o.y) - 100, antes.ext + 250 * Math.max(0, o.y - Math.max(antes.y, H * .2)) / (vel * rapidez)));
        for (let i = libres.length - 1; i >= 0; i--) {
          e.x = libres[i];
          if (toca(o)) libres.splice(i, 1);
        }
      }
      o.y = antes.y; o.t = antes.t; o.ext = antes.ext; e.dist = dist; e.x = x0;
      if (!libres.length) return;
      // El sitio libre más cercano al anterior, sin rozar los bordes del hueco.
      const margen = px => libres.includes(px - 12) && libres.includes(px + 12);
      const buenos = libres.filter(margen);
      x = (buenos.length ? buenos : libres).reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a);
      puntos.push([x, o.y]);
    });
    if (puntos.length < 2) return null;
    g.setLineDash([3, 8]); linea(puntos); trazo('#c39bff', 2.5); g.setLineDash([]);
    puntos.slice(1).forEach(([px, py]) => { ovalo(px, py, 13, 13, 'rgba(195,155,255,.3)'); ovalo(px, py, 4.5, 4.5, '#f6e7f2', '#c39bff', 2); });
    return puntos[1][0]; // el primer paso
  }

  // Tres mensajes, solo en el primer viaje.
  const GUIA = [[3, 'Arrastra el dedo', 'para mover la nave'], [6.2, 'Cada golpe', 'apaga un latido'], [9.4, 'La Lumella', 'los recupera']];

  // Lo mismo para la primera visita a la puerta roja.
  const GUIA_PORTA = [[2.8, 'Toca las ondas', 'tu gato ronronea'], [6, 'Ponte bajo un filo', 'y dispara: se duerme'], [9.2, 'Dormido no pica', 'pasa sin miedo']];

  // ---------- Coppe: el impulso de los anillos ----------
  // La nave gira en el anillo de un planeta; al tocar sale por donde mira y otro anillo la atrapa.
  const VUELO = 330;
  const METAS_COPPE = () => CARTAS.length * SALTOS_CARTA;
  const orbitaDe = p => p.r + 24;
  // Desde la quinta carta las criaturas despiertan del todo: más rápidas y de más alcance.
  const bravas = () => cartaActual() >= 4;
  const cartaActual = () => Math.max(0, e.etapa);
  const anillosQueFaltan = () => Math.max(0, METAS_COPPE() - e.cp.p);

  // ---- Los tramos ----
  const rasgo = i => { const c = Math.floor(i / SALTOS_CARTA); return c >= 12 ? 'regina' : c >= 10 ? 'rompe' : c >= 7 ? 'corriente' : c >= 4 ? 'mueve' : ''; };
  const VAIVEN = 52, EMPUJE = 300, AGUANTE = 3.4, REINA = 46;
  const xDe = (i, pt) => { const p = e.cp.mundo[i]; return rasgo(i) === 'mueve' ? p.x0 + Math.sin(pt * 1.35 + i * 2) * VAIVEN : p.x0; };
  const empuje = i => rasgo(i) === 'corriente' ? (i % 2 ? 1 : -1) * EMPUJE : 0;
  // El anillo donde empiezas y el del Fante (punto de retorno) aguantan.
  const seRompe = i => rasgo(i) === 'rompe' && i > e.cp.inicio && i !== CARTA_PUNTO * SALTOS_CARTA;

  // Los planetas suben en zigzag; entre dos hay una perla (Lumella) y, desde el segundo salto, una criatura.
  function planeta(mundo, i) {
    const a = mundo[i - 1];
    const x = i === 0 ? 180 : (i % 2 ? 250 : 110) + Math.sin(i * 2.7) * 28;
    const y = i === 0 ? 0 : a.y - 195 - Math.sin(i * 1.9) * 18;
    const p = { x, x0: x, y, r: 26 + (i * 7) % 11, perla: null, bicho: null, peso: 0 };
    if (i) {
      const mx = (a.x + x) / 2, my = (a.y + y) / 2;
      p.perla = { x: mx, y: my };
      if (i > 1) p.bicho = { tipo: ['arana', 'boca', 'cola'][(i - 2) % 3], x: mx, y: my, lado: i % 2 ? -1 : 1, fase: i * 1.3, sueno: false };
    }
    mundo.push(p);
  }
  function nuevoCoppe(etapa) {
    const mundo = [];
    while (mundo.length <= METAS_COPPE() + 1) planeta(mundo, mundo.length);
    const cp = { mundo, p: etapa * SALTOS_CARTA, a: Math.PI / 2, s: 1, vuela: false, x: 0, y: 0, vx: 0, vy: 0, tv: 0, bt: 0, pt: 0, reina: null, inicio: etapa * SALTOS_CARTA, cam: null, giro: 0 };
    colgar(cp);
    return cp;
  }
  function colgar(cp) {
    const p = cp.mundo[cp.p];
    cp.vuela = false;
    cp.x = p.x + Math.cos(cp.a) * orbitaDe(p); cp.y = p.y + Math.sin(cp.a) * orbitaDe(p);
    cp.giro = cp.a + (cp.s > 0 ? Math.PI : 0);
  }
  // El planeta actual queda sobre el borde de Estertor, con los siguientes a la vista.
  const camara = cp => cp.mundo[cp.p].y - (H - (rasgo(cp.p) === 'regina' ? 330 : 215));
  const impulso = cp => ({ x: cp.x, y: cp.y, vx: -Math.sin(cp.a) * cp.s * VUELO, vy: Math.cos(cp.a) * cp.s * VUELO });

  // Avanza un instante (también dibuja la guía) y dice qué anillo atrapó, si alguno.
  function volar(v, origen, dt) {
    const mundo = e.cp.mundo, captura = Math.max(22, 30 - cartaActual() * .6), real = v === e.cp;
    if (!real) v.t = (v.t || 0) + dt;
    v.vx += empuje(origen) * dt;
    for (let i = Math.max(0, origen - 1); i <= origen + 2 && i < mundo.length; i++) {
      if (i === origen) continue;
      const p = mundo[i], dx = (real ? p.x : xDe(i, e.cp.pt + v.t)) - v.x, dy = p.y - v.y, d = Math.hypot(dx, dy);
      if (d < orbitaDe(p) + captura) return i;
      if (d < 170) { const tiron = 26000 / Math.max(60, d); v.vx += dx / d * tiron * dt; v.vy += dy / d * tiron * dt; }
    }
    v.x += v.vx * dt; v.y += v.vy * dt;
    return -1;
  }
  function soltar() {
    if (!corriendo || !e || !e.cp || e.cp.vuela) return;
    Object.assign(e.cp, impulso(e.cp), { vuela: true, tv: 0 });
    SONIDO.efecto('onda');
  }
  function atrapar(i) {
    const cp = e.cp, p = cp.mundo[i], rx = cp.x - p.x, ry = cp.y - p.y;
    cp.s = rx * cp.vy - ry * cp.vx >= 0 ? 1 : -1;
    cp.a = Math.atan2(ry, rx); cp.p = i; cp.vuela = false; p.peso = 0;
    // La criatura que ya pasaste se duerme: nada te ataca por la espalda.
    cp.mundo.slice(0, i + 1).forEach(q => { if (q.bicho) { q.bicho.sueno = true; q.bicho.ido = q.bicho.ido || e.t + .001; } });
    const n = Math.floor(i / SALTOS_CARTA);
    if (n > e.etapa) entrarCarta(n);
    if (n >= CARTAS.length) { parar(); cbs.llegada && cbs.llegada(); }
  }
  // Un golpe en pleno vuelo devuelve la nave al último anillo.
  function herirCoppe() {
    if (e.inmune > 0) return;
    const protegida = e.orbita;
    if (!protegida) e.menos = 1.2;
    e.cp.mundo[e.cp.p].peso = 0;
    dano();
    if (!protegida && e.cp.vuela) { e.cp.a = Math.PI / 2; colgar(e.cp); }
  }
  function dormirCriaturas(cuantas) {
    e.cp.mundo.slice(e.cp.p + 1).filter(p => p.bicho && !p.bicho.sueno).slice(0, cuantas).forEach(p => p.bicho.sueno = true);
  }
  // Las partes de cada criatura que tocan, como círculos.
  function puntosBicho(b) {
    const t = e.cp.bt + b.fase, alcance = bravas() ? 1.25 : 1;
    if (b.tipo === 'arana') return [{ x: b.x + Math.sin(t * 1.5) * 95 * alcance, y: b.y + Math.cos(t * 3) * 16, r: 17 }];
    const lista = [];
    if (b.tipo === 'boca') {
      const x0 = b.lado < 0 ? -6 : 366, largo = 30 + Math.max(0, Math.sin(t * 1.7)) * 140 * alcance;
      for (let k = 1; k <= 6; k++) lista.push({ x: x0 - b.lado * largo * k / 6, y: b.y + 36 - Math.sin(k / 6 * Math.PI) * 13, r: k === 6 ? 17 : 6 });
      return lista;
    }
    let x = b.lado < 0 ? -8 : 368, y = b.y - 46;
    const dir = b.lado < 0 ? .12 : Math.PI - .12;
    for (let i = 0; i < (bravas() ? 15 : 12); i++) {
      const a = dir + Math.sin(t * 2 - i * .35) * .6;
      x += Math.cos(a) * 13; y += Math.sin(a) * 13;
      lista.push({ x, y, r: 12 - i * (bravas() ? .52 : .65), a });
    }
    return lista;
  }
  function avanzarCoppe(dt) {
    const cp = e.cp, n = cartaActual();
    if (e.etapa < 0) entrarCarta(e.inicial);
    if (cp.cam === null) cp.cam = camara(cp);
    ['inmune', 'fenix', 'destello', 'cartel', 'marea', 'enigma', 'ronroneo', 'presagio', 'menos', 'firme'].forEach(k => e[k] = Math.max(0, e[k] - dt));
    e.estertor = Math.max(0, e.estertor - BAJA * .4 * dt);
    if (!e.enigma) cp.bt += dt * (1 + n * .045) * (bravas() ? 1.4 : 1);
    if (!e.enigma) { cp.pt += dt; cp.mundo.forEach((p, i) => p.x = xDe(i, cp.pt)); }

    if (cp.vuela) {
      cp.tv += dt;
      const i = volar(cp, cp.p, dt);
      cp.giro = Math.atan2(cp.vy, cp.vx) + Math.PI / 2;
      if (i >= 0) { atrapar(i); if (!corriendo) return; }
      else if (cp.tv > 2.2 || cp.x < -30 || cp.x > W + 30 || cp.y - cp.cam > H + 30) {
        e.inmune = 0; herirCoppe(); // perderse en el vacío también apaga un latido
        if (cp.vuela) { cp.a = Math.PI / 2; colgar(cp); }
      }
    } else {
      cp.a += cp.s * Math.min(3.15, 2.5 + n * .05) * dt; colgar(cp);
      if (seRompe(cp.p) && !e.enigma && !e.firme) {
        const p = cp.mundo[cp.p];
        if ((p.peso += dt) > AGUANTE) { p.peso = 0; SONIDO.efecto('golpe'); susurrar('Si rompe', 'el anillo te suelta'); Object.assign(cp, impulso(cp), { vuela: true, tv: 0 }); }
      }
    }

    for (let i = Math.max(1, cp.p); i <= cp.p + 2 && i < cp.mundo.length; i++) {
      const p = cp.mundo[i], q = p.perla;
      if (q) {
        if (e.marea > 0) { q.x += (cp.x - q.x) * Math.min(1, dt * 2.5); q.y += (cp.y - q.y) * Math.min(1, dt * 2.5); }
        if (Math.hypot(q.x - cp.x, q.y - cp.y) < 32) {
          p.perla = null; e.estertor = Math.max(0, e.estertor - LUZ * .6); // en Coppe cada perla cura menos SONIDO.efecto('luz');
          cbs.lumella && cbs.lumella(); sumarLuna();
        }
      }
      // En el anillo estás a salvo: las criaturas solo alcanzan la nave en pleno salto.
      if (cp.vuela && p.bicho && !p.bicho.sueno && !e.enigma && puntosBicho(p.bicho).some(c => Math.hypot(c.x - cp.x, c.y - cp.y) < c.r + 8)) herirCoppe();
    }
    if (rasgo(cp.p) === 'regina') {
      if (cp.reina === null) { cp.reina = cp.vista = cp.y + 250; }
      if (!e.enigma && !e.firme) cp.reina -= REINA * dt;
      cp.reina = Math.min(cp.reina, cp.y + 270);
      if (cp.reina < cp.y + 30) { herirCoppe(); cp.reina = cp.y + 240; }
      cp.vista += (cp.reina - cp.vista) * Math.min(1, dt * 4); // retrocede a la vista, no de golpe
    }
    gataSola();
    cp.cam += (camara(cp) - cp.cam) * Math.min(1, dt * 4);
    e.x = cp.x;
    e.gx += (e.x + (e.x > W - 70 ? -43 : 43) - e.gx) * Math.min(1, dt * 6);
  }

  function vaAPicar() {
    const cp = e.cp, bt = cp.bt;
    let si = false;
    for (let f = 1; f <= 27 && !si; f++) {
      const x = cp.x + cp.vx * f / 60, y = cp.y + cp.vy * f / 60;
      cp.bt = bt + f / 60 * 1.6;
      si = [cp.mundo[cp.p + 1], cp.mundo[cp.p + 2]].some(q => q && q.bicho && !q.bicho.sueno && puntosBicho(q.bicho).some(c => Math.hypot(c.x - x, c.y - y) < c.r + 14));
    }
    cp.bt = bt;
    return si;
  }
  function gataSola() {
    const cp = e.cp;
    if (e.gato === null || e.gato === 2 || e.luna < LLENA || (e.gato === 3 && e.orbita) || e.aparece) return;
    if ((cp.vuela && vaAPicar()) || (cp.reina !== null && rasgo(cp.p) === 'regina' && cp.reina - cp.y < 120) ||
      (!cp.vuela && seRompe(cp.p) && cp.mundo[cp.p].peso > AGUANTE * .6) || e.estertor >= 50) usarLuna();
  }

  // La Regina: una medusa de hueso con corona que sube desde abajo.
  function regina() {
    const cp = e.cp;
    if (cp.reina === null || rasgo(cp.p) !== 'regina') return;
    const y = cp.vista - cp.cam, x = W / 2 + Math.sin(e.t * .9) * 34, duerme = e.firme > 0 || e.enigma > 0;
    if (y > H + 40) return;
    g.save(); g.globalAlpha = duerme ? .5 : 1;
    for (let k = 0; k < 7; k++) {
      const bx = x + (k - 3) * 38, punta = y + 10 + Math.abs(k - 3) * 16;
      for (let j = 0; j < 9; j++) {
        const s = j / 8, ox = Math.sin(e.t * (duerme ? .6 : 3) + k + j * .6) * 13 * (1 - s);
        ovalo(bx + (x + (k - 3) * 22 - bx) * s + ox, punta + (y + 118 - punta) * s, 3 + s * 6, 4 + s * 7, '#2a1b47', '#c39bff', 1.3);
      }
    }
    g.beginPath(); g.moveTo(x - 118, y + 190); g.bezierCurveTo(x - 118, y + 62, x + 118, y + 62, x + 118, y + 190); g.closePath();
    g.fillStyle = '#4a2c78'; g.fill(); trazo('#f6e7f2', 2);
    [-2, -1, 0, 1, 2].forEach(k => {
      const cx = x + k * 30, base = y + 100 + k * k * 5;
      linea([[cx - 9, base], [cx, base - 34 + Math.abs(k) * 7], [cx + 9, base]]); g.closePath(); g.fillStyle = '#e0c2ba'; g.fill();
      ovalo(cx, base - 37 + Math.abs(k) * 7, 3.5, 3.5, '#ffd166');
    });
    [[-34, 138], [0, 126], [34, 138]].forEach(([dx, dy], i) => {
      ovalo(x + dx, y + dy, 9, duerme ? 1.5 : 6, i === 1 ? '#ffd166' : '#c39bff');
      if (!duerme) ovalo(x + dx, y + dy, 2, 5, '#0b1030');
    });
    g.restore();
    if (duerme) { g.fillStyle = '#f6e7f2'; g.font = '22px "Share Tech Mono", monospace'; g.textAlign = 'center'; g.fillText('z z', x + 70, y + 80); }
  }

  // El momento de la gata: su carita cruza la pantalla y dice qué hace.
  function momento() {
    if (!e.aparece) return;
    const k = Math.min(1, (1.5 - e.aparece) * 5), y = H * .36;
    g.save(); g.globalAlpha = Math.min(1, e.aparece * 3);
    g.fillStyle = 'rgba(11,16,48,.86)'; g.fillRect(0, y, W, 132);
    g.fillStyle = '#ffd166'; g.fillRect(0, y, W, 2); g.fillRect(0, y + 130, W, 2);
    if (cbs.retrato) g.drawImage(cbs.retrato, -120 + 134 * k, y + 8, 116, 116);
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.font = '30px "Share Tech Mono", monospace'; g.fillText(PODERES[e.gato].nombre, 142, y + 58);
    g.fillStyle = '#f6e7f2'; g.font = '15px "Share Tech Mono", monospace'; g.fillText(FICHAS_GATOS[e.gato].apodo, 144, y + 82);
    g.font = '12px "Share Tech Mono", monospace'; g.fillText(poderEn(e.gato, 'coppe'), 144, y + 102);
    g.restore();
  }

  function criatura(b) {
    const puntos = puntosBicho(b);
    g.save();
    if (b.ido) {
      const k = (e.t - b.ido) / .9;
      if (k >= 1) return g.restore();
      g.globalAlpha = .7 * (1 - k); g.translate(0, k * 46);
    } else if (b.sueno) g.globalAlpha = .45; else if (e.enigma > 0) g.globalAlpha = .45;
    if (b.tipo === 'arana') {
      g.translate(puntos[0].x, puntos[0].y);
      [-105, -70, -38, 38, 70, 105].forEach((grados, i) => {
        const r = grados * Math.PI / 180 + Math.sin(e.cp.bt * 9 + i) * .14, q = r - (grados < 0 ? -.7 : .7);
        g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.sin(r) * 21, -Math.cos(r) * 21, Math.sin(q) * 30, -Math.cos(q) * 30);
        trazo('#a3303f', 5); trazo('#e0c2ba', 2.4);
      });
      ovalo(0, 0, 9, 9, '#e0c2ba', '#a3303f', 2);
    } else if (b.tipo === 'boca') {
      const fin = puntos[puntos.length - 1];
      linea(puntos.map(c => [c.x, c.y])); trazo('#4a121c', 16); trazo('#a3303f', 11); trazo('#e0c2ba', 2);
      g.translate(fin.x, fin.y); g.rotate(e.cp.bt * .7);
      for (let k = 0; k < 6; k++) {
        g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, -4); g.bezierCurveTo(-9, -8, -6, -19, 0, -21); g.bezierCurveTo(6, -19, 9, -8, 0, -4);
        g.fillStyle = '#a3303f'; g.fill(); trazo('#e0c2ba', .8);
      }
      ovalo(0, 0, 8, 8, '#100709', '#e0c2ba', 1.4);
    } else {
      puntos.forEach(c => ovalo(c.x, c.y, c.r, c.r, '#2a1b47', '#c39bff', 2));
      const f = puntos[puntos.length - 1];
      linea([[f.x - 5, f.y - 5], [f.x + Math.cos(f.a) * 22, f.y + Math.sin(f.a) * 22], [f.x + 5, f.y + 5]]); g.closePath(); g.fillStyle = '#e0c2ba'; g.fill();
    }
    g.restore();
    if (b.sueno && !b.ido) { g.fillStyle = '#f6e7f2'; g.font = '18px "Share Tech Mono", monospace'; g.textAlign = 'center'; g.fillText('z', puntos[0].x + 14, puntos[0].y - 22); }
  }

  function pintarCoppe() {
    const cp = e.cp;
    if (cp.cam === null) cp.cam = camara(cp);
    g.fillStyle = pal.b; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 46; i++) {
      g.globalAlpha = .25 + .5 * Math.abs(Math.sin(e.t + i));
      ovalo((i * 73) % 356 + 2, (((i * 137) % H - cp.cam * .25) % H + H) % H, i % 7 ? 1 : 2, i % 7 ? 1 : 2, i % 3 ? pal.c3 : '#4fe0d0');
    }
    g.globalAlpha = 1;
    const lado = Math.sign(empuje(cp.p));
    if (lado) for (let i = 0; i < 14; i++) {
      const x = ((lado * e.t * 150 + i * 97) % (W + 60) + W + 60) % (W + 60) - 30, y = 70 + (i * 173) % (H - 190);
      linea([[x - lado * 8, y - 9], [x + lado * 5, y], [x - lado * 8, y + 9]]); trazo('rgba(79,224,208,.6)', 2.5);
      linea([[x - lado * 44, y], [x - lado * 10, y]]); trazo('rgba(79,224,208,.28)', 2);
    }
    g.save(); g.translate(0, -cp.cam);
    cp.mundo.forEach((p, i) => {
      if (p.y - cp.cam < -110 || p.y - cp.cam > H + 110) return;
      const mio = i === cp.p && !cp.vuela, ultimo = i === METAS_COPPE();
      if (rasgo(i) === 'mueve') { g.setLineDash([2, 6]); linea([[p.x0 - VAIVEN, p.y], [p.x0 + VAIVEN, p.y]]); trazo('rgba(246,231,242,.35)', 1.5); g.setLineDash([]); }
      ovalo(p.x, p.y, p.r, p.r, ultimo ? '#ffd166' : '#4a2c78', '#ff5fa8', 2);
      ovalo(p.x - p.r * .3, p.y - p.r * .3, p.r * .22, p.r * .22, 'rgba(246,231,242,.25)');
      if (seRompe(i)) {
        const queda = 1 - p.peso / AGUANTE;
        [[[-.9, -.3], [-.3, 0], [-.5, .5]], [[.2, -.95], [.05, -.35], [.5, -.1], [.95, -.2]], [[-.1, .2], [.3, .5], [.2, .95]]]
          .slice(0, p.peso ? Math.ceil((1 - queda) * 3) : 1).forEach(c => { linea(c.map(([a, b]) => [p.x + a * p.r, p.y + b * p.r])); trazo('#f6e7f2', 2); });
        if (p.peso) { g.beginPath(); g.arc(p.x, p.y, orbitaDe(p) + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * queda); trazo(queda < .4 ? '#d42b3c' : '#4fe0d0', 4); }
      }
      g.setLineDash([3, 7]); ovalo(p.x, p.y, orbitaDe(p), orbitaDe(p), null, mio ? '#ffd166' : 'rgba(255,209,102,.4)', mio ? 3 : 1.5); g.setLineDash([]);
      if (p.perla) ovalo(p.perla.x, p.perla.y + (e.marea > 0 ? 0 : Math.sin(e.t * 2 + i) * 4), 9, 9, '#fff1c9', '#ff5fa8', 2);
      if (p.bicho) criatura(p.bicho);
    });
    // La guía muestra el comienzo del salto: larga al principio y más corta carta a carta.
    if (!cp.vuela && e.fenix <= 0) {
      const v = impulso(cp), n = cartaActual(), pasos = e.presagio > 0 ? 66 : n < 4 ? 28 : n < 10 ? 18 : 10;
      for (let k = 1; k <= pasos; k++) {
        if (volar(v, cp.p, 1 / 60) >= 0) break;
        if (k % 4 === 0) ovalo(v.x, v.y, 2.2, 2.2, 'rgba(246,231,242,.6)');
      }
    }
    g.restore();
  }

  // Presagio en Spade: una línea marca por dónde bajará cada filo.
  function presagios() {
    g.setLineDash([3, 8]); g.globalAlpha = .7;
    e.obs.forEach(o => {
      if (o.tipo !== 'lama' || o.sueno || o.y > navY()) return;
      const x = xLama({ ...o, t: o.t + (navY() - o.y) / (155 + Math.max(0, e.etapa) * 7), y: navY() });
      linea([[x, Math.max(0, o.y + 30)], [x, navY()]]); trazo('#c39bff', 2);
    });
    g.globalAlpha = 1; g.setLineDash([]);
  }

  // Lo mismo para la primera visita a Coppe.
  const GUIA_COPPE = [[2.4, 'Toca para soltarte', 'sales hacia donde mira la nave'], [6, 'Las perlas', 'son Lumella'], [9.4, 'Cuidado', 'en el salto, las criaturas pican']];

  function avanzar(dt) {
    if (e.aparece) { e.aparece = Math.max(0, e.aparece - dt); if (e.aparece > .7) dt *= .2; }
    e.t += dt; e.reloj += dt;
    if (e.cp) { avanzarCoppe(dt); if (corriendo) rematar(dt); return; }
    const fin = e.palo ? CARTAS.length : FINAL;
    const n = Math.min(fin, Math.floor(e.reloj / (e.palo ? SEG_CARTA : SEG_ETAPA)));
    if (n !== e.etapa) e.palo ? entrarCarta(n) : entrarEtapa(n);
    // Antes de Bellisimalandia está ella.
    if (n >= fin) {
      if (e.palo || e.dormida) { parar(); cbs.llegada && cbs.llegada(); return; }
      e.reloj = FINAL * SEG_ETAPA;
      if (!e.jefa) enfrentar();
    }

    const vel = e.palo ? 155 + n * 7 : 135 + n * 5;
    e.dist += vel * dt;
    if (e.despierta) {
      const antes = e.despierta;
      e.despierta = Math.max(0, e.despierta - dt);
      if (antes > 1.5 && e.despierta <= 1.5) { e.piel = true; e.fenix = 2.4; e.estertor = 0; SONIDO.efecto('fenix'); susurrar('Fenira', 'la nave arde y renace'); cbs.renace && cbs.renace(); }
    }
    ['inmune', 'fenix', 'destello', 'cartel', 'marea', 'enigma', 'ronroneo', 'aguijon', 'presagio', 'observa', 'brillo'].forEach(k => e[k] = Math.max(0, e[k] - dt));
    e.estertor = Math.max(0, e.estertor - BAJA * dt);
    e.x += (e.meta - e.x) * Math.min(1, dt * 18);
    const borde = pared(navY()) + RADIO;
    if (e.x < borde || e.x > W - borde) { e.x = limitar(e.x, borde, W - borde); e.meta = limitar(e.meta, borde, W - borde); }

    // El gato flota al lado con un pequeño retraso y cambia de costado junto a la pared. Nada lo toca.
    const libre = W - pared(navY()) - e.x;
    if (e.lado > 0 && libre < 66) e.lado = -1; else if (e.lado < 0 && libre > 86) e.lado = 1;
    e.gx += (e.x + 43 * e.lado - e.gx) * Math.min(1, dt * 5);

    const quieto = e.enigma > 0, tranquilo = !e.jefa && !e.despierta; // sin obstáculos sueltos mientras ella está
    if (e.jefa) pelear(dt, quieto);
    if (!quieto && tranquilo) {
      e.falta -= vel * dt;
      if (e.falta <= 0) {
        const nuevoObs = crear(e.palo ? elegirFilo() : elegir());
        if (e.dormir > 0) { nuevoObs.dormido = true; e.dormir--; }
        e.obs.push(nuevoObs);
        // En Spade, desde la quinta carta, un filo suelto viene detrás apuntando a la nave.
        if (e.palo && n >= 4 && nuevoObs.tipo !== 'abanico') { const u = crear('lama'); u.y = -150; u.base = e.x + azar(-30, 30); e.obs.push(u); }
        e.falta = e.palo ? Math.max(160, 260 - n * 8) : Math.max(265, 390 - n * 6);
      }
    }
    e.luces -= dt;
    if (tranquilo && e.luces <= 0) {
      e.obs.push(lumella());
      e.luces = n === 17 ? .6 : azar(3.5, 6);
    }
    if (e.marea > 0 && (e.chispa -= dt) <= 0) { e.obs.push(lumella()); e.chispa = 1.5; }
    if (!e.palo && n >= 13 && !e.mano && !quieto && tranquilo) {
      e.otra -= dt;
      if (e.otra <= 0) {
        e.mano = { x: Math.random() < .5 ? 40 : W - 40, y: 60, t: 0, pegada: false };
        SONIDO.efecto('mano');
      }
    }

    for (const o of e.obs) {
      if (o.tipo === 'lumella') {
        o.t += dt;
        if (e.marea > 0) {
          o.x += (e.x - o.x) * Math.min(1, dt * 3);
          o.y += (navY() - o.y) * Math.min(1, dt * 2.5);
        } else o.y += vel * dt;
        if (Math.hypot(o.x - e.x, o.y - navY()) < 24) {
          o.fuera = true; e.estertor = Math.max(0, e.estertor - LUZ); SONIDO.efecto('luz');
          cbs.lumella && cbs.lumella(); sumarLuna(); calmar();
        }
        continue;
      }
      // De piedra: la nave sigue avanzando y lo deja atrás.
      if (o.piedra) {
        if (o.tipo === 'lengua') o.fuera = true;
        else o.y += vel * dt * (o.tipo === 'resto' ? 1.15 : 1);
        continue;
      }
      // Su segunda boca: avisa, se lanza hasta abajo y vuelve.
      if (o.tipo === 'lengua') {
        if (quieto) continue;
        o.t += dt;
        o.largo = o.t < .95 ? 0 : o.t < 1.2 ? (o.t - .95) / .25 : o.t < 1.6 ? 1 : Math.max(0, 1 - (o.t - 1.6) / .3);
        if (o.t > 1.9) o.fuera = true; else if (toca(o)) dano();
        continue;
      }
      // Los filos dormidos se desvanecen.
      (o.lados || o.hojas || []).forEach(h => { if (h.sueno) h.sueno += dt; });
      if (o.tipo === 'lama' && o.sueno) {
        o.y += vel * dt * .5;
        if ((o.sueno += dt) > 1.1) o.fuera = true;
        continue;
      }
      o.t += dt;
      o.y += vel * dt * (o.tipo === 'retonos' ? .8 : o.tipo === 'beso' ? .75 : o.tipo === 'resto' ? 1.15 : 1);
      // Mientras dura el Presagio los retoños bajan derecho: su camino ya se vio.
      if (o.tipo === 'retonos' && !o.dormido && !e.presagio) o.hijos.forEach(h => h.x += limitar(e.x - h.x, -1, 1) * 24 * dt);
      if (o.tipo === 'retonos' && !o.dormido) o.hijos.forEach(h => { if (h.vx) { h.x = limitar(h.x + h.vx * dt, 40, W - 40); h.vx *= Math.pow(.12, dt); } });
      if (o.tipo === 'beso' && !o.dormido) {
        if (!o.aviso) { o.aviso = true; SONIDO.efecto('susurro'); }
        if (o.y > H * .2) o.ext = Math.min(W - 2 * pared(o.y) - 100, o.ext + 250 * dt);
      }
      if (toca(o)) dano();
    }
    if (e.palo) ronronear(dt);
    e.obs = e.obs.filter(o => !o.fuera && o.y < H + 160);

    const m = e.mano;
    if (m && !quieto) {
      m.t += dt;
      if (!m.pegada) {
        const dx = e.x - m.x, dy = navY() - m.y, d = Math.hypot(dx, dy) || 1;
        if (m.t < 3.2) { m.x += dx / d * 165 * dt; m.y += dy / d * 165 * dt; } else m.y += 260 * dt;
        if (d < 24) {
          if (e.orbita) { absorber(); soltarMano(); }
          else { m.pegada = true; m.t = 0; sacudida.giros = []; susurrar('Le Carezze', 'sacude el dedo de lado a lado'); }
        } else if (m.y > H + 60) soltarMano();
      } else {
        m.x = e.x; m.y = navY();
        e.estertor = Math.min(100, e.estertor + 6 * dt);
        sacudida.giros = sacudida.giros.filter(t => e.t - t < 1.4);
        if (sacudida.giros.length >= 3 || m.t > 6) soltarMano();
      }
    }
    rematar(dt);
  }

  // Lo que se revisa al final de cada cuadro, en cualquier forma de juego.
  function rematar(dt) {
    if (e.estertor >= 100) {
      if (e.gato === 2 && e.luna >= LLENA && !e.revivio) {
        e.revivio = true; e.luna = 0; e.sobra = 0; e.estertor = REVIVE;
        e.inmune = 2.4; e.fenix = 2.4; e.obs = []; e.mano = null; e.falta = 320;
        SONIDO.efecto('fenix'); susurrar('Otra vida', 'el gato fénix te revive');
      } else { parar(); cbs.caida && cbs.caida(e.etapa); return; }
    }

    SONIDO.peligro(e.estertor / 100);
    if (e.estertor >= AVISO && (e.latir -= dt) <= 0) { e.latir = .9; SONIDO.efecto('ultimo'); }
    const guia = e.cp ? GUIA_COPPE : e.palo ? GUIA_PORTA : GUIA;
    if (e.guia < guia.length && e.t >= guia[e.guia][0]) {
      susurrar(guia[e.guia][1], guia[e.guia][2]);
      if (++e.guia === guia.length) cbs.guiaLista && cbs.guiaLista();
    }
    informar();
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

  // La figura del inicio, en los colores elegidos, lista para moverse.
  let retratoMusa = null, colorMusa = '';
  function musa() {
    if (typeof ARTE === 'undefined' || typeof Image === 'undefined') return null;
    if (colorMusa !== pal.c2) {
      colorMusa = pal.c2;
      const svg = ARTE.musa().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="880" ')
        .replace(/var\(--(c1|c2|c3|b)\)/g, (_, k) => pal[k]);
      retratoMusa = new Image(); retratoMusa.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }
    return retratoMusa.complete && retratoMusa.naturalWidth ? retratoMusa : null;
  }

  // Estertor viva. y: arriba del dibujo; k: tamaño; ojos y boca de 0 (cerrados) a 1; corte: hasta dónde se ve.
  function estertorViva(y, k, ojos, boca, alfa, corte) {
    const img = musa(), x = W / 2 - 60 * k, respira = Math.sin(e.t * 1.6) * 3;
    y += respira;
    if (img) {
      const tramo = (desde, hasta, a) => {
        g.save(); g.globalAlpha = a; g.beginPath(); g.rect(0, desde, W, hasta - desde); g.clip();
        g.drawImage(img, x, y, 120 * k, 220 * k); g.restore();
      };
      if (corte) { tramo(0, corte, alfa); for (let i = 0; i < 6; i++) tramo(corte + i * 16, corte + (i + 1) * 16, alfa * (5 - i) / 6); }
      else tramo(0, H, alfa);
    }
    g.save(); g.globalAlpha = alfa; g.translate(x, y); g.scale(k, k);
    const mira = limitar((e.x - W / 2) / W * 3, -1.4, 1.4);
    if (ojos > 0) [55.5, 64.5].forEach(cx => { ovalo(cx, 35.5, 3.4, 2.6 * ojos, '#ffd166'); ovalo(cx + mira, 35.5, .8, 2.4 * ojos, pal.b); });
    if (boca > 0) {
      ovalo(60, 50, 4.2, 6.5 * boca, pal.b, pal.c2, 1);
      [-1, 1].forEach(d => { linea([[57, 50 + d * 6 * boca], [58.5, 50 + d * 3 * boca], [60, 50 + d * 6 * boca], [61.5, 50 + d * 3 * boca], [63, 50 + d * 6 * boca]]); trazo(pal.c3, .7); });
    }
    g.restore();
  }
  const rampa = (t, desde, hasta) => limitar((t - desde) / (hasta - desde), 0, 1);

  // Te observa: enorme y tenue, detrás de las paredes del conducto.
  function observa() {
    const t = 9 - e.observa, k = 4.6;
    estertorViva(H * .3 - 35.5 * k + Math.sin(t * .5) * 14, k, rampa(t, 1.6, 2.6) * (1 - rampa(t, 7, 7.8)), 0, .5 * Math.min(rampa(t, 0, 2), 1 - rampa(t, 7.4, 9)));
  }

  // Despierta: baja, abre los ojos, abre la boca y salen sus crías; el fuego de Fenira las consume.
  function despertar() {
    const t = DESPERTAR - e.despierta, k = 3.3;
    const y = -330 + 365 * rampa(t, 0, 1.1) - 375 * rampa(t, 3.7, DESPERTAR);
    estertorViva(y, k, rampa(t, .9, 1.3), rampa(t, 1.5, 2.1), 1, 295);
    if (t > 1.9 && t < 3.1) {
      const sale = t - 1.9, boca = y + 50 * k;
      obstaculo({ tipo: 'retonos', y: boca, t: e.t, hijos: [-2, -1, 0, 1, 2].map(i => {
        const q = Math.max(0, sale - Math.abs(i) * .12);
        return { x: W / 2 + i * 70 * q, y: q * q * (navY() - boca - 60) * .8 + Math.abs(i) * 5 };
      }) });
    }
  }

  // Cuando la enfrentas llena la parte de arriba.
  function jefaDibujo() {
    const j = e.jefa, baja = rampa(j.t, 0, 1.4), duerme = j.duerme ? rampa(3.4 - j.duerme, 0, 1.2) : 0;
    const abre = Math.max(...e.obs.map(o => o.tipo === 'lengua' ? (o.t < .95 ? o.t / .95 : 1) : o.tipo === 'retonos' && o.t < .7 ? 1 - o.t : 0), .15);
    estertorViva(-290 + 325 * baja, 3.3, (1 - duerme) * rampa(j.t, 1, 1.5), j.duerme ? 0 : abre * baja, 1, 285);
    if (duerme > .5) { g.fillStyle = '#f6e7f2'; g.font = '24px "Share Tech Mono", monospace'; g.textAlign = 'center'; g.fillText('z z', W / 2 + 70, 128 - Math.sin(e.t * 2) * 6); }
  }

  // La segunda boca: primero la línea por donde vendrá.
  function lengua(o) {
    const fin = navY() + 34;
    if (!o.largo) {
      if (o.t < .95) { g.setLineDash([6, 8]); g.globalAlpha *= .4 + .6 * Math.abs(Math.sin(o.t * 16)); linea([[W / 2, BOCA], [o.x, BOCA + 90], [o.x, fin]]); trazo('#d42b3c', 3); g.setLineDash([]); }
      return;
    }
    const tallo = () => { g.beginPath(); g.moveTo(W / 2, BOCA); g.bezierCurveTo(W / 2, BOCA + 80, o.x, BOCA + 40, o.x, BOCA + 120 + (fin - BOCA - 120) * o.largo); };
    const punta = BOCA + 120 + (fin - BOCA - 120) * o.largo;
    relieve(tallo, 9);
    ovalo(o.x, punta, 13, 16, pal.c2, pal.c3, 1.6);
    ovalo(o.x, punta + 5, 7, 7, pal.b, pal.c3, 1);
    [-5, 0, 5].forEach(d => { linea([[o.x + d - 2.5, punta + 11], [o.x + d, punta + 19], [o.x + d + 2.5, punta + 11]]); g.closePath(); g.fillStyle = pal.c3; g.fill(); });
  }

  function obstaculo(o) {
    if (o.tipo === 'lengua') return lengua(o);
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
        ovalo(h.x, y, 10, 9, pal.c3, pal.c2, 1.4);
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

  // La hoja curva de Spade. Dormida se vuelve lila, se ladea y suelta una z.
  function hoja(x, y, k, sueno, giro) {
    g.save(); g.translate(x, y); g.scale(k, k);
    g.globalAlpha *= sueno ? Math.max(0, 1 - sueno / 1.1) : 1;
    g.save(); g.rotate(giro * (sueno ? .9 : .2));
    g.beginPath(); g.moveTo(0, 28); g.quadraticCurveTo(15, 4, 6, -26); g.quadraticCurveTo(-4, -6, 0, 28);
    g.fillStyle = sueno ? '#8d6ad6' : '#d4fbf5'; g.fill(); trazo(sueno ? '#c39bff' : '#4fe0d0', 2.5);
    linea([[-8, -24], [20, -28]]); trazo(sueno ? '#c39bff' : '#ffd166', 3);
    g.restore();
    if (sueno) { g.fillStyle = '#f6e7f2'; g.font = '18px "Share Tech Mono", monospace'; g.fillText('z', 12, -22 - sueno * 24); }
    g.restore();
  }

  function filo(o) {
    if (o.tipo === 'lama') return hoja(xLama(o), o.y, 1, o.sueno, o.lado);
    if (o.tipo === 'abanico') return o.hojas.forEach(h => hoja(xHoja(o, h), o.y, .8, h.sueno, h.f < .5 ? -1 : 1));
    const medio = aberturaCierre(o) / 2, borde = pared(o.y);
    [[borde, o.cx - medio, 1], [W - borde, o.cx + medio, -1]].forEach(([desde, hasta, dir], i) => {
      const sueno = o.lados[i].sueno, largo = (hasta - desde) * dir * Math.max(0, 1 - sueno * 2.5);
      if (largo > 4) {
        const punta = desde + dir * largo, base = desde + dir * Math.max(0, largo - 24);
        linea([[desde, o.y - 8], [base, o.y - 9], [punta, o.y + 2], [base, o.y + 8], [desde, o.y + 8]]); g.closePath();
        g.fillStyle = sueno ? '#8d6ad6' : '#d4fbf5'; g.fill(); trazo(sueno ? '#c39bff' : '#4fe0d0', 2);
      }
      linea([[desde + dir * 6, o.y - 14], [desde + dir * 6, o.y + 14]]); trazo(sueno ? '#c39bff' : '#ffd166', 4);
      if (sueno && sueno < 1.1) {
        g.globalAlpha = 1 - sueno / 1.1; g.fillStyle = '#f6e7f2'; g.font = '18px "Share Tech Mono", monospace';
        g.fillText('z', desde + dir * 22, o.y - 12 - sueno * 24); g.globalAlpha = 1;
      }
    });
  }

  function ondas() {
    e.ondas.forEach(w => {
      [0, 1].forEach(k => {
        g.globalAlpha = Math.max(0, Math.min(1, (230 - w.sube) / 70)) * (1 - k * .55);
        g.beginPath(); g.arc(w.x, w.y + k * 13 + 14, 20 - k * 4, Math.PI * 1.22, Math.PI * 1.78); trazo('#ff5fa8', 3.5);
      });
    });
    g.globalAlpha = 1;
  }

  function nave() {
    const h = HUESOS[clave], x = e.x, y = posY() + (e.cp ? 0 : Math.sin(e.t * 3) * 2), k = e.cp ? .44 : .56;
    const piel = e.piel ? '#ffd166' : pal.c3;
    if (e.inmune > 0 && !e.fenix && Math.floor(e.t * 12) % 2) g.globalAlpha = .4;
    g.save(); g.translate(x, y); if (e.cp) g.rotate(e.cp.giro); g.scale(k, k); g.translate(-50, -52);
    g.fillStyle = pal.c1; g.fill(figura);
    g.strokeStyle = piel; g.lineWidth = 3.4; g.lineJoin = 'round'; g.stroke(figura);
    h.huecos.forEach(q => ovalo(q[0], q[1], q[2], q[3], pal.b, piel, 1.6));
    g.restore();
    const luzX = e.cp ? x : x + (h.luz[0] - 50) * k, luzY = e.cp ? y : y + (h.luz[1] - 52) * k, p = Math.sin(e.t * 5);
    ovalo(luzX, luzY, 3, 4.4, '#fff3ee');
    ovalo(luzX, luzY, 6.5 + p, 8.5 + p, null, piel, 1);
    if (!e.cp) ovalo(luzX, luzY, 30, 34, null, pal.c2, .8);
    g.globalAlpha = 1;
  }

  // cbs.retrato: el gato elegido, ya dibujado. Mientras la soñadora orbita, no está al lado.
  function companero() {
    if (!cbs.retrato || e.orbita) return;
    g.drawImage(cbs.retrato, e.gx - 15, posY() - 2 + Math.sin(e.t * 2.4) * 4, 30, 30); // más pequeño que la nave
  }

  // La soñadora gira alrededor de la nave.
  function orbita() {
    if (!e.orbita) return;
    const a = e.t * 2.6, x = e.x + Math.cos(a) * 36, y = posY() + Math.sin(a) * 18;
    ovalo(e.x, posY(), 36, 18, null, '#ffd166', .8);
    [-1, 1].forEach(d => { linea([[x + d * 7, y - 2], [x + d * 7, y - 12], [x + d * 1, y - 7]]); g.closePath(); g.fillStyle = '#ffd166'; g.fill(); });
    ovalo(x, y, 8, 7, '#2a1b47', '#ffd166', 1.4);
    ovalo(x - 3, y, 1.3, 1.8, '#4fe0d0'); ovalo(x + 3, y, 1.3, 1.8, '#4fe0d0');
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
    const alto = 34 + n * n * 30 + n * 130 + e.destello * 90, resp = 1 + Math.sin(e.t * (2 + n * 5)) * .08;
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

  // Destello rojo al recibir un golpe y aviso constante en el último latido.
  function bordes() {
    const a = e.destello > 0 ? e.destello / .45 * .75 : e.estertor >= AVISO ? .26 + .14 * Math.sin(e.t * 5) : 0;
    if (!a) return;
    const luz = g.createRadialGradient(W / 2, H / 2, H * .24, W / 2, H / 2, H * .62);
    luz.addColorStop(0, 'rgba(212,43,60,0)'); luz.addColorStop(1, 'rgba(212,43,60,' + a.toFixed(3) + ')');
    g.fillStyle = luz; g.fillRect(0, 0, W, H);
  }

  // Los 4 latidos: una línea de pulso arriba a la izquierda.
  function latidos() {
    const x = 12, y = 28, paso = 21, vida = 1 - e.estertor / 100;
    const pulso = () => {
      g.beginPath(); g.moveTo(x, y);
      for (let i = 0; i < 4; i++) {
        const a = x + i * paso;
        g.lineTo(a + 5, y); g.lineTo(a + 8, y - 10); g.lineTo(a + 12, y + 10); g.lineTo(a + 15, y); g.lineTo(a + paso, y);
      }
    };
    g.globalAlpha = .72; g.fillStyle = pal.b; g.fillRect(x - 6, y - 16, paso * 4 + 12, 32);
    g.globalAlpha = .45; pulso(); trazo(pal.c2, 2.6); g.globalAlpha = 1;
    g.save(); g.beginPath(); g.rect(x - 3, y - 16, Math.max(0, paso * 4 * vida + 3), 32); g.clip();
    pulso(); trazo(e.estertor >= AVISO && Math.floor(e.t * 4) % 2 ? '#d42b3c' : pal.c3, 2.6);
    g.restore();
  }

  function cartel() {
    if (!e.cartel) return;
    g.globalAlpha = Math.min(1, e.cartel * 2);
    const r = (2.2 - e.cartel) * 110;
    ovalo(e.x, posY(), r, r, null, '#ffd166', 2);
    g.fillStyle = pal.c1; g.fillRect(W / 2 - 96, H * .34, 192, 42);
    g.strokeStyle = pal.c3; g.lineWidth = 1; g.strokeRect(W / 2 - 96, H * .34, 192, 42);
    g.fillStyle = '#fff3ee'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '17px "Share Tech Mono", monospace';
    g.fillText('punto guardado', W / 2, H * .34 + 21);
    g.globalAlpha = 1;
  }

  function anillos(cuanto, color) {
    g.globalAlpha = Math.min(1, cuanto);
    for (let i = 0; i < 4; i++) {
      const r = ((e.t * 90 + i * 45) % 180) + 20;
      ovalo(e.x, posY(), r, r, null, color, 1.6);
    }
    g.globalAlpha = 1;
  }

  function pintar() {
    if (e.cp) pintarCoppe(); else {
      fondo(); if (e.observa > 0) observa(); paredes();
      if (e.despierta > 0) despertar(); if (e.jefa) jefaDibujo();
    }
    e.obs.forEach(o => {
      if ((e.enigma > 0 && o.tipo !== 'lumella') || o.piedra) g.globalAlpha = .45;
      if (o.dormido) g.globalAlpha = .28;
      if (e.palo && o.tipo !== 'lumella') filo(o); else obstaculo(o);
      g.globalAlpha = 1;
      if (o.dormido) { g.fillStyle = '#f6e7f2'; g.font = '18px "Share Tech Mono", monospace'; g.textAlign = 'center'; g.fillText('z', W / 2, o.y - 22); }
    });
    if (!e.palo && e.etapa === 18 && !e.marea) {
      const luz = g.createRadialGradient(e.x, navY(), 70, e.x, navY(), 300);
      luz.addColorStop(0, 'rgba(0,0,0,0)'); luz.addColorStop(1, 'rgba(0,0,0,.93)');
      g.fillStyle = luz; g.fillRect(0, 0, W, H);
    }
    estertor();
    if (e.cp) regina();
    if (e.marea > 0) anillos(e.marea, '#4fe0d0');
    if (e.ronroneo > 0) anillos(e.ronroneo, '#ff5fa8');
    if (e.palo && !e.cp) { ondas(); if (e.presagio > 0) presagios(); }
    if (!e.palo && e.presagio > 0) camino();
    nave();
    orbita();
    companero();
    manoDibujo();
    if (e.fenix > 0) {
      const a = e.fenix / 2.4, r = (1 - a) * 260 + 20;
      g.globalAlpha = a;
      for (let i = 0; i < 26; i++) {
        const ang = i * Math.PI / 13;
        linea([[e.x + Math.cos(ang) * r * .5, posY() + Math.sin(ang) * r * .5], [e.x + Math.cos(ang) * r, posY() + Math.sin(ang) * r]]);
        trazo(i % 2 ? '#ffd166' : '#ff5fa8', 2.5);
      }
      g.globalAlpha = 1;
    }
    bordes();
    latidos();
    cartel();
    if (e.menos > 0) {
      g.globalAlpha = Math.min(1, e.menos * 2); g.fillStyle = '#ff6b7a'; g.textAlign = 'center';
      g.font = '22px "Share Tech Mono", monospace'; g.fillText('−1 latido', limitar(e.x, 70, W - 70), posY() - 36 - (1.2 - e.menos) * 30); g.globalAlpha = 1;
    }
    momento();
  }

  function ciclo(ahora) {
    if (!corriendo) return;
    // Nunca negativo: la hora del cuadro puede venir unos milisegundos antes que la de seguir().
    const dt = Math.max(0, Math.min(.04, (ahora - antes) / 1000 || 0));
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
    if (!e) return; // en Bastoni el lienzo lo usa FALO
    if (e.cp) return soltar(); // en Coppe basta tocar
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
    if (ev.key === ' ') { ev.preventDefault(); return usarLuna(); }
    if (ev.key === 'ArrowUp') { ev.preventDefault(); return e.cp ? soltar() : disparar(); }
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
      e = nuevo(opciones);
      pal = e.palo ? e.palo.paleta : propio;
      medir(); SONIDO.modo(e.palo ? e.palo.id : 'juego'); informar(); seguir();
    },
    pausar: parar,
    seguir,
    usarLuna,
    disparar,
    soltar,
    terminar() { parar(); e = null; pal = propio; g.clearRect(0, 0, W, H); },
    color(p) { propio = p; if (!e || !e.palo) pal = p; if (e && !corriendo) pintar(); },
    etapa: () => e ? e.etapa : 0,
    estado: () => e && { luna: e.luna, sobra: e.sobra, llenas: e.llenas, roja: e.roja, revivio: e.revivio },
    // En Coppe lo que falta se cuenta en anillos, no en tiempo.
    radar: () => e && {
      etapa: Math.max(0, e.etapa), segundos: e.cp ? null : Math.max(0, Math.ceil(duracion() - e.reloj)),
      respiri: e.cp ? anillosQueFaltan() : Math.max(0, Math.ceil((duracion() - e.reloj) / RESPIRO)), palo: e.palo,
      estertor: e.estertor, latidos: e.estertor >= AVISO ? 1 : Math.ceil((100 - e.estertor) / 25), luna: e.luna, llena: LLENA
    }
  };
})();
