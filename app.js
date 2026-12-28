// Pantallas, ritual, naves, guardado y compartir. Todo se queda en el celular.
(() => {
  const $ = id => document.getElementById(id);
  const LLAVE = 'estertor.v1';
  const MAX_ECOS = 6, MAX_ALIADAS = 12;
  // Este computador o la red de la casa: ahí se permite saltar etapas para probar.
  const local = /^(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)$/.test(location.hostname);

  // Naves: 'principal', 'eco-…' y 'afelio'. Los avances son de la persona, no de cada nave.
  let datos = { naves: [], activa: null, color: 'visceral', sonido: true, llegadas: 0, punto: 0, viaje: null,
    gato: null, guiado: false, viajes: 0, lejos: null, lumellas: 0, aliadas: [] };
  try { Object.assign(datos, JSON.parse(localStorage.getItem(LLAVE)) || {}); } catch {}
  const guardar = () => { try { localStorage.setItem(LLAVE, JSON.stringify(datos)); } catch {} };

  // Lo guardado por la versión 0.1: una sola nave y el portal de XIII.
  let soloAfelio = false;
  if (datos.nave !== undefined) {
    if (datos.nave) {
      const id = datos.nave.nombre === AFELIO.nombre ? 'afelio' : 'principal';
      datos.naves = [{ ...datos.nave, id, nacio: null }];
      datos.activa = id;
      soloAfelio = id === 'afelio';
    }
    delete datos.nave;
  }
  if (datos.portal !== undefined) { if (datos.portal) datos.punto = 13; delete datos.portal; }
  if (datos.llegadas > 0 && datos.lejos === null) datos.lejos = 21;

  const activa = () => datos.naves.find(n => n.id === datos.activa) || datos.naves[0] || null;
  const principal = () => datos.naves.find(n => n.id === 'principal');
  const ecos = () => datos.naves.filter(n => n.id.startsWith('eco'));
  const reunidos = () => Math.min(4, datos.llegadas);
  const apodo = n => n.id === 'principal' ? 'nave principal' : n.id === 'afelio' ? 'nave secreta' : 'eco';
  const romano = n => ARCANOS[n][0];
  const reloj2 = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

  // Ayudas para armar listas.
  function el(etiqueta, clase, texto) {
    const x = document.createElement(etiqueta);
    if (clase) x.className = clase;
    if (texto !== undefined) x.textContent = texto;
    return x;
  }
  function boton(texto, clase, accion) {
    const b = el('button', clase, texto);
    b.onclick = accion;
    return b;
  }
  const dato = (nombre, valor) => {
    const f = el('div', 'dato');
    f.append(el('span', '', nombre), el('span', '', valor));
    return f;
  };

  const pantallas = ['inicio', 'ritual', 'revelacion', 'zarpe', 'juego', 'pausa', 'radar', 'perdida', 'hogar', 'nave', 'gatos', 'habitat', 'aliada'];
  let enEspera = null; // versión nueva ya descargada
  // El aviso de versión nueva solo aparece en el inicio, para no interrumpir un viaje.
  const pintarNueva = () => $('nueva').hidden = !(enEspera && !$('inicio').hidden);
  function mostrar(...ids) { pantallas.forEach(p => $(p).hidden = !ids.includes(p)); pintarNueva(); }

  let relojAviso;
  function aviso(texto) {
    $('aviso').textContent = texto; clearTimeout(relojAviso);
    relojAviso = setTimeout(() => $('aviso').textContent = '', 3200);
  }

  function pintarAjustes() {
    const pal = PALETAS[datos.color] || PALETAS.visceral;
    ['b', 'c1', 'c2', 'c3'].forEach(k => document.documentElement.style.setProperty('--' + k, pal[k]));
    document.querySelector('meta[name="theme-color"]').content = pal.b;
    VIAJE.color(pal);
    SONIDO.activar(datos.sonido);
    document.querySelectorAll('[data-accion="color"]').forEach(b => b.textContent = 'color: ' + pal.nombre.toLowerCase());
    document.querySelectorAll('[data-accion="sonido"]').forEach(b => b.textContent = 'sonido: ' + (datos.sonido ? 'sí' : 'no'));
  }

  // ---------- Inicio ----------
  function inicio() {
    tocando = false; VIAJE.terminar(); SONIDO.modo('menu');
    if (pendiente) return verAliada();
    const n = activa();
    $('ini-nave').textContent = n ? 'nave ' + n.nombre : 'una nave viva te espera';
    $('ini-ficha').hidden = !n;
    if (n) $('ini-ficha').innerHTML = `${arcano(n.arcano)}<br>sello ${n.sello}<br>Tornami, Fenira`;
    $('despertar').textContent = n && datos.punto ? 'despertar en ' + romano(datos.punto) : 'despertar';
    $('mi-nave').hidden = $('mis-gatos').hidden = !n;
    mostrar('inicio');
  }

  // ---------- Ritual ----------
  let respuestas = [], huella = [], cargado = 0, marca = 0, tocando = false;
  let destino = 'principal', regreso = inicio, previa = null;
  const trazo = $('trazo'), tg = trazo.getContext('2d');

  function ritual(tipo, volverA = inicio) {
    destino = tipo; regreso = volverA; respuestas = [];
    $('preguntas').hidden = false; $('huella').hidden = true;
    preguntar();
    mostrar('ritual');
  }
  function preguntar() {
    const q = RITUAL[respuestas.length];
    $('pregunta').textContent = q.p;
    $('respuestas').replaceChildren(...q.r.map((texto, i) => boton(texto, '', () => {
      respuestas.push(i);
      if (respuestas.length < RITUAL.length) preguntar();
      else {
        $('preguntas').hidden = true; $('huella').hidden = false;
        huella = []; cargado = 0; tocando = false; $('carga').style.width = '0';
        tg.clearRect(0, 0, trazo.width, trazo.height);
      }
    })));
  }

  function punto(ev) {
    const r = trazo.getBoundingClientRect();
    return [(ev.clientX - r.left) * trazo.width / r.width, (ev.clientY - r.top) * trazo.height / r.height];
  }
  function brotar(x, y) {
    // La huella crece como una vértebra con costillas, en espejo.
    const pal = PALETAS[datos.color] || PALETAS.visceral;
    const largo = 14 + (huella.length % 7) * 5;
    [x, trazo.width - x].forEach((px, i) => {
      const d = i ? -1 : 1;
      tg.beginPath(); tg.moveTo(px, y); tg.quadraticCurveTo(px - d * largo, y - 10, px - d * largo * 1.3, y + 12);
      tg.strokeStyle = pal.c2; tg.lineWidth = 2; tg.stroke();
      tg.beginPath(); tg.ellipse(px, y, 5, 3.4, 0, 0, 7);
      tg.fillStyle = pal.c1; tg.fill(); tg.strokeStyle = pal.c3; tg.lineWidth = .8; tg.stroke();
    });
  }
  function cargar(ahora) {
    if (!tocando) return;
    cargado += Math.min(60, ahora - marca); marca = ahora;
    $('carga').style.width = Math.min(100, cargado / 30) + '%';
    if (cargado >= 3000) {
      tocando = false;
      const id = destino === 'principal' ? 'principal' : 'eco-' + Date.now();
      const n = { ...bautizar(respuestas, huella, Date.now()), id, nacio: Date.now() };
      datos.naves = [...datos.naves.filter(x => x.id !== id), n];
      previa = datos.activa;
      datos.activa = id; guardar();
      revelar();
    } else requestAnimationFrame(cargar);
  }
  trazo.addEventListener('pointerdown', ev => {
    tocando = true; marca = performance.now();
    try { trazo.setPointerCapture(ev.pointerId); } catch {}
    const p = punto(ev); huella.push(p); brotar(...p);
    requestAnimationFrame(cargar);
  });
  trazo.addEventListener('pointermove', ev => {
    if (!tocando) return;
    const p = punto(ev), u = huella[huella.length - 1];
    if (!u || Math.hypot(p[0] - u[0], p[1] - u[1]) > 9) { huella.push(p); brotar(...p); }
  });
  ['pointerup', 'pointercancel'].forEach(t => trazo.addEventListener(t, () => tocando = false));

  function revelar() {
    const n = activa();
    $('rev-tipo').textContent = n.id === 'principal' ? 'tu nave' : 'un eco despertó';
    $('rev-nombre').textContent = n.nombre;
    $('rev-hueso').innerHTML = ARTE.nave(n.hueso);
    $('rev-ficha').innerHTML = `${arcano(n.arcano)}<br>sello ${n.sello}<br>hueso: ${HUESOS[n.hueso].nombre}`;
    $('rev-soltar').hidden = !n.id.startsWith('eco'); // la nave principal no se borra
    SONIDO.efecto('fenix');
    mostrar('revelacion');
  }
  // Si se arrepiente del eco, se suelta y vuelve la nave que llevaba.
  $('rev-soltar').onclick = () => {
    datos.naves = datos.naves.filter(x => x.id !== datos.activa);
    datos.activa = previa; guardar(); regreso();
  };
  $('rev-volver').onclick = () => regreso();

  // ---------- Antes de zarpar ----------
  // Si hay gatos o un punto de retorno, primero se elige.
  function preparar() {
    if (!activa()) return ritual('principal');
    if (reunidos() || datos.punto) zarpe(); else zarpar();
  }
  function zarpe() {
    const k = reunidos();
    if (k && (datos.gato === null || datos.gato >= k)) datos.gato = k - 1;
    $('zar-titulo').textContent = k ? '¿Quién te acompaña?' : 'La nave recuerda.';
    $('zar-gatos').replaceChildren(...ARTE.gatos.slice(0, k).map((g, i) => {
      const b = boton('', 'compania', () => { datos.gato = i; guardar(); zarpe(); });
      b.setAttribute('aria-pressed', datos.gato === i);
      const dibujo = el('span', 'mini'); dibujo.innerHTML = ARTE.gato(i);
      const texto = el('span');
      texto.append(el('b', '', g.nombre), el('small', '', PODERES[i].nombre + ': ' + PODERES[i].texto));
      b.append(dibujo, texto);
      return b;
    }));
    $('zar-ir').textContent = datos.punto ? 'zarpar desde ' + romano(datos.punto) : 'zarpar';
    $('zar-cero').hidden = !datos.punto;
    mostrar('zarpe');
  }

  // ---------- Viaje ----------
  let apagar;
  function susurro(italiano, espanol) {
    const s = $('susurro');
    s.querySelector('span').textContent = italiano;
    s.querySelector('small').textContent = espanol;
    s.style.opacity = 1; clearTimeout(apagar);
    apagar = setTimeout(() => s.style.opacity = 0, 2600);
  }

  // La luna pasa de nueva a llena.
  function pintarLuna(fase, despierta) {
    const r = 15, p = Math.min(1, fase / 8);
    const b = $('btn-luna');
    b.innerHTML = `<svg viewBox="-18 -18 36 36" aria-hidden="true"><circle r="${r}" fill="none" stroke="currentColor" stroke-width="1.6"/>` +
      `<path d="M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${r * Math.abs(1 - 2 * p)} ${r} 0 0 ${p < .5 ? 0 : 1} 0 ${-r}Z" fill="currentColor"/></svg>`;
    b.classList.toggle('dormida', !despierta);
    b.classList.toggle('llena', p >= 1);
    b.setAttribute('aria-label', !despierta ? 'Luna dormida' : p >= 1 ? 'Luna llena: tocar' : 'Luna ' + fase + ' de 8');
  }

  // El dibujo de cada gato se prepara una sola vez para pintarlo durante el vuelo.
  const retratos = [];
  function retrato(i) {
    if (retratos[i]) return retratos[i];
    const hoja = retratos[i] = document.createElement('canvas');
    hoja.width = hoja.height = 120;
    const imagen = new Image();
    imagen.onload = () => hoja.getContext('2d').drawImage(imagen, 0, 0, 120, 120);
    imagen.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
      ARTE.carita(i).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" '));
    return hoja;
  }

  function zarpar() {
    const n = activa();
    if (!n) return ritual('principal');
    // En el computador se puede saltar a una etapa con ?etapa=20 para probar.
    const prueba = local ? Number(new URLSearchParams(location.search).get('etapa')) || 0 : 0;
    if (!datos.punto) datos.viaje = null; // desde el comienzo es otro viaje
    if (!datos.viaje) datos.viajes++;
    mostrar('juego');
    $('susurro').style.opacity = 0;
    VIAJE.empezar({
      hueso: n.hueso, nombre: n.nombre,
      etapa: prueba || datos.punto,
      gato: reunidos() ? datos.gato : null,
      gatos: reunidos(),
      retrato: reunidos() && datos.gato !== null ? retrato(datos.gato) : null,
      viaje: datos.viaje,
      guiar: !datos.guiado,
      alEtapa: e => { $('etapa').textContent = arcano(e); datos.lejos = Math.max(datos.lejos ?? 0, e); },
      alRespiro: r => $('respiri').textContent = r + ' respiri a casa',
      alLuna: pintarLuna,
      susurro,
      punto: p => { datos.punto = p; datos.viaje = VIAJE.estado(); guardar(); },
      lumella: () => datos.lumellas++,
      guiaLista: () => { datos.guiado = true; guardar(); },
      llegada,
      caida
    });
    datos.viaje = VIAJE.estado();
    guardar();
  }

  function caida(etapa) {
    datos.viaje = datos.punto ? VIAJE.estado() : null;
    guardar();
    SONIDO.modo('menu'); SONIDO.efecto('fenix');
    $('per-fenix').innerHTML = ARTE.fenix(activa().hueso);
    $('per-etapa').textContent = 'caíste en ' + arcano(etapa);
    $('per-punto').textContent = datos.punto ? 'último punto: ' + arcano(datos.punto) : 'el primer punto de retorno está en ' + arcano(PUNTOS[0]);
    $('renacer').textContent = datos.punto ? 'renacer en ' + romano(datos.punto) : 'volver a empezar';
    $('desde-cero').hidden = !datos.punto;
    VIAJE.terminar();
    mostrar('perdida');
  }

  function llegada() {
    datos.llegadas++; datos.punto = 0; datos.viaje = null; datos.lejos = 21;
    const k = reunidos(), nuevo = datos.llegadas <= 4;
    if (nuevo) datos.gato = k - 1; // el recién llegado quiere acompañar
    guardar();
    SONIDO.modo('hogar');
    $('hog-carta').innerHTML = ARTE.hogar(activa().hueso, k, nuevo ? k - 1 : -1);
    $('hog-texto').textContent = activa().nombre + ', estás en casa. ' +
      (nuevo ? 'Llegó ' + FICHAS_GATOS[k - 1].apodo + ', ' + ARTE.gatos[k - 1].nombre + ' (' + k + ' de 4).' : 'Los cuatro gatos te esperaban.');
    VIAJE.terminar();
    mostrar('hogar');
  }

  // ---------- Pausa y radar ----------
  const detenido = () => !$('pausa').hidden || !$('radar').hidden;
  function detener() {
    if ($('juego').hidden || detenido()) return false;
    VIAJE.pausar(); SONIDO.pausar(); guardar(); // Android puede cerrar la app en segundo plano
    return true;
  }
  function pausar() {
    if (!detener()) return;
    $('pau-hueso').innerHTML = ARTE.nave(activa().hueso);
    mostrar('juego', 'pausa');
  }
  function continuar() { mostrar('juego'); SONIDO.iniciar(); VIAJE.seguir(); }

  function dibujoRadar(r) {
    let s = '<g fill="none" stroke="var(--c1)" stroke-width="1.4"><circle cx="80" cy="80" r="74"/><circle cx="80" cy="80" r="50"/><circle cx="80" cy="80" r="26"/><path d="M80 6v148M6 80h148"/></g>';
    const barrido = 'style="transform-origin:80px 80px"';
    s += `<path class="barrido" ${barrido} d="M80 80L132 28" stroke="var(--c2)" stroke-width="1.5"/>`;
    s += '<circle cx="80" cy="14" r="6" fill="#ff5fa8"/><text x="90" y="17" fill="#ff5fa8">casa</text>';
    const p = PUNTOS.find(x => x > r.etapa);
    if (p) {
      const y = 80 - 66 * (p - r.etapa) / (21 - r.etapa);
      s += `<path d="M80 ${y - 6}l5 6-5 6-5-6z" fill="#ffd166"/><text x="90" y="${y + 4}" fill="#ffd166">${romano(p)}</text>`;
    }
    datos.aliadas.slice(0, 6).forEach((a, i) => {
      const [x, y] = [[34, 52], [128, 92], [30, 104], [122, 50], [52, 34], [108, 122]][i];
      s += `<circle cx="${x}" cy="${y}" r="3" fill="#4fe0d0"/><text x="${x}" y="${y - 5}" text-anchor="middle" fill="#4fe0d0" style="font-size:9px">${a.nombre}</text>`;
    });
    s += '<circle cx="80" cy="80" r="5" fill="#fff3ee"/>';
    const lejos = 62 - r.estertor * .48; // mientras más Estertor, más cerca
    s += `<ellipse class="pulso" cx="80" cy="${80 + lejos}" rx="${12 + r.estertor * .14}" ry="8" fill="var(--c2)"/><text x="80" y="160" text-anchor="middle" fill="var(--c3)">Estertor</text>`;
    return `<svg viewBox="0 0 160 164" role="img" aria-label="Radar de la nave">${s}</svg>`;
  }

  function radar() {
    if (!detener()) return;
    const r = VIAJE.radar(), n = activa(), k = reunidos();
    const sigue = PUNTOS.find(x => x > r.etapa);
    $('rad-titulo').textContent = 'radar de ' + n.nombre;
    $('rad-dibujo').innerHTML = dibujoRadar(r);
    $('rad-datos').replaceChildren(
      dato('a casa', r.respiri + ' respiri'),
      dato('tiempo', reloj2(r.segundos)),
      dato('próximo punto', sigue ? arcano(sigue) : 'Bellisimalandia'),
      dato('latidos', r.latidos + ' de 4'),
      dato('luna', k ? r.luna + ' de ' + r.llena : 'dormida'),
      dato('a bordo', k && datos.gato !== null ? ARTE.gatos[datos.gato].nombre : 'nadie aún'),
      dato('naves aliadas', datos.aliadas.length ? datos.aliadas.map(a => a.nombre).join(', ') : 'sin señal')
    );
    mostrar('radar');
  }

  // ---------- Mi nave ----------
  function tarjeta(n) {
    const c = el('div', 'ficha tarjeta');
    const dibujo = el('div', 'hueso'); dibujo.innerHTML = ARTE.nave(n.hueso);
    c.append(el('small', '', apodo(n)), dibujo, el('b', '', n.nombre),
      dato('arcano', arcano(n.arcano)), dato('sello', n.sello), dato('hueso', HUESOS[n.hueso].nombre),
      dato('nació', n.nacio ? new Date(n.nacio).toLocaleDateString('es-CL') : 'sin registro'));
    return c;
  }
  function elegirNave(n) { datos.activa = n.id; guardar(); verNave(); aviso('Viajas con ' + n.nombre + '.'); }

  // Una fila: el nombre elige la nave; soltar pide confirmación.
  function fila(n, detalle, alElegir, alSoltar, palabra) {
    const f = el('div', 'fila-nave');
    const nombre = boton(n.nombre, 'elige', alElegir || null);
    nombre.append(el('small', '', detalle));
    f.append(nombre);
    if (alSoltar) {
      const soltar = boton(palabra, 'chico', () => {
        soltar.replaceWith(
          boton('sí, ' + palabra, 'chico peligro', alSoltar),
          boton('no', 'chico', verNave));
      });
      f.append(soltar);
    }
    return f;
  }

  function verNave() {
    const n = activa();
    if (!n) return inicio();
    const cuerpo = [tarjeta(n)];
    const historia = el('div', 'ficha tarjeta');
    historia.append(el('small', '', 'tu historia'),
      dato('viajes', datos.viajes), dato('llegadas', datos.llegadas),
      dato('lo más lejos', datos.lejos === null ? 'sin registro' : arcano(datos.lejos)),
      dato('Lumellas', datos.lumellas), dato('gatos', reunidos() + ' de 4'));
    cuerpo.push(historia);

    const otras = datos.naves.filter(x => x.id === 'principal' || x.id === 'afelio').filter(x => x.id !== n.id);
    otras.forEach(x => cuerpo.push(fila(x, apodo(x) + ' · tocar para viajar', () => elegirNave(x))));

    if (!principal()) cuerpo.push(boton('crear mi nave principal', 'principal', () => ritual('principal', verNave)));
    else {
      cuerpo.push(el('p', 'sub', 'ecos ' + ecos().length + ' de ' + MAX_ECOS));
      ecos().forEach(x => cuerpo.push(fila(x, x.id === n.id ? 'a bordo' : 'tocar para viajar', () => elegirNave(x), () => {
        datos.naves = datos.naves.filter(y => y.id !== x.id);
        if (datos.activa === x.id) datos.activa = 'principal';
        guardar(); verNave();
      }, 'soltar')));
      cuerpo.push(boton('despertar un eco', '', () => {
        if (ecos().length >= MAX_ECOS) return aviso('Ya tienes ' + MAX_ECOS + ' ecos: suelta uno primero.');
        ritual('eco', verNave);
      }));
    }

    cuerpo.push(el('p', 'sub', 'naves aliadas'));
    if (!datos.aliadas.length) cuerpo.push(el('p', 'nota', 'Cuando alguien te comparta su nave y abras el enlace, aparecerá aquí y en tu radar.'));
    datos.aliadas.forEach((a, i) => cuerpo.push(fila(a, arcano(a.arcano) + ' · sello ' + a.sello, null, () => {
      datos.aliadas.splice(i, 1); guardar(); verNave();
    }, 'quitar')));

    $('nave-cuerpo').replaceChildren(...cuerpo);
    mostrar('nave');
  }

  // ---------- Mis gatos ----------
  function verGatos(volverA) {
    regreso = volverA;
    const k = reunidos();
    $('gat-cuenta').textContent = 'mis gatos · ' + k + ' de 4';
    $('gat-lista').replaceChildren(...ARTE.gatos.map((g, i) => {
      // Los que ya llegaron se pueden visitar; los demás son solo sombra.
      const c = i < k ? boton('', 'gato', () => visitar(i, () => mostrar('gatos'))) : el('div', 'gato sombra');
      const dibujo = el('span'); dibujo.innerHTML = ARTE.gato(i);
      c.append(dibujo, el('b', '', i < k ? FICHAS_GATOS[i].apodo : 'por llegar'));
      if (i < k) c.append(el('small', '', g.nombre));
      c.append(el('small', '', i < k ? PODERES[i].nombre + ': ' + PODERES[i].texto : '?'));
      return c;
    }));
    mostrar('gatos');
  }

  // ---------- Visitar a un gato ----------
  let visita = 0, pose = 0, salirVisita = inicio;
  function visitar(i, volverA) {
    visita = i; salirVisita = volverA;
    const f = FICHAS_GATOS[i];
    $('hab-nombre').textContent = f.apodo;
    $('hab-titulo').textContent = ARTE.gatos[i].nombre + ' · ' + f.lugar;
    $('hab-ficha').replaceChildren(dato('arcano', arcano(f.arcano)), dato('poder', PODERES[i].nombre), dato('le gusta', f.gusta));
    $('hab-historia').textContent = f.historia;
    posar(0);
    mostrar('habitat');
  }
  function posar(p) {
    pose = p;
    $('hab-escena').innerHTML = ARTE.habitat(visita, p);
    $('hab-poses').replaceChildren(...ARTE.poses.map((nombre, n) => {
      const b = boton(nombre, '', () => posar(n));
      b.setAttribute('aria-pressed', n === p);
      return b;
    }));
    if (p === 2) { SONIDO.iniciar(); SONIDO.efecto('ronroneo'); } // de guatita ronronea
  }
  const tocarGato = () => posar((pose + 1) % ARTE.poses.length);
  $('hab-escena').onclick = tocarGato;
  $('hab-volver').onclick = () => salirVisita();
  // En la carta de Bellisimalandia, cada gatito abre su hábitat.
  function elegirEnCarta(ev) {
    const zona = ev.target.closest('[data-gato]');
    if (zona) visitar(Number(zona.dataset.gato), cartaHogar);
  }
  $('hog-carta').addEventListener('click', elegirEnCarta);
  $('hog-carta').addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); elegirEnCarta(ev); } });
  $('hab-escena').addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); tocarGato(); } });

  // ---------- Compartir y naves aliadas ----------
  async function compartir() {
    const n = activa();
    const texto = `Mi nave es ${n.nombre} (${arcano(n.arcano)}, sello ${n.sello}). ¿Cuál es la tuya? ESTERTOR, de melitalove®.`;
    // La nave viaja después del #, que no se envía a ningún servidor.
    const url = location.protocol === 'https:'
      ? location.origin + location.pathname + '#aliada=' + encodeURIComponent([n.nombre, n.hueso, n.arcano, n.sello].join('~'))
      : '';
    try {
      if (navigator.share) await navigator.share(url ? { text: texto, url } : { text: texto });
      else { await navigator.clipboard.writeText((texto + ' ' + url).trim()); aviso('Copiado: pégalo donde quieras.'); }
    } catch (err) {
      if (err && err.name !== 'AbortError') aviso('No se pudo compartir.');
    }
  }

  // Lee una nave del enlace. Solo se acepta si cada dato tiene la forma esperada.
  let pendiente = null;
  function leerEnlace() {
    if (!location.hash.startsWith('#aliada=')) return;
    let partes = [];
    try { partes = decodeURIComponent(location.hash.slice(8)).split('~'); } catch {}
    history.replaceState(null, '', location.pathname + location.search);
    const [nombre, hueso, num, sello] = partes;
    const arc = Number(num);
    const valida = partes.length === 4 && /^\p{L}{2,16}$/u.test(nombre) && Object.hasOwn(HUESOS, hueso) &&
      /^\d{1,2}$/.test(num) && arc <= 21 && /^\d{1,2}-\d{1,2}-\d{1,2}$/.test(sello);
    if (!valida) return aviso('Ese enlace no trae una nave.');
    const igual = x => x.nombre === nombre && x.sello === sello;
    if (datos.naves.some(igual)) return aviso('Esa nave es tuya.');
    if (datos.aliadas.some(igual)) return aviso(nombre + ' ya está en tu radar.');
    pendiente = { nombre, hueso, arcano: arc, sello };
  }
  function verAliada() {
    $('ali-nombre').textContent = pendiente.nombre;
    $('ali-hueso').innerHTML = ARTE.nave(pendiente.hueso);
    $('ali-ficha').textContent = arcano(pendiente.arcano) + ' · sello ' + pendiente.sello;
    mostrar('aliada');
  }
  $('ali-si').onclick = () => {
    const nueva = pendiente; pendiente = null;
    if (datos.aliadas.length >= MAX_ALIADAS) { inicio(); return aviso('El radar está lleno: quita una nave aliada primero.'); }
    datos.aliadas.push(nueva); guardar(); inicio(); aviso(nueva.nombre + ' apareció en tu radar.');
  };
  $('ali-no').onclick = () => { pendiente = null; inicio(); };
  addEventListener('hashchange', () => { leerEnlace(); if (pendiente && !$('inicio').hidden) verAliada(); });

  // ---------- Botones ----------
  const acciones = {
    color() { datos.color = datos.color === 'visceral' ? 'abismo' : 'visceral'; },
    sonido() { datos.sonido = !datos.sonido; },
    volver() { tocando = false; regreso(); },
    salir() { SONIDO.iniciar(); inicio(); },
    continuar,
    compartir
  };
  document.querySelectorAll('[data-accion]').forEach(b => b.addEventListener('click', () => {
    acciones[b.dataset.accion](); guardar(); pintarAjustes();
  }));

  $('despertar').onclick = () => { SONIDO.iniciar(); preparar(); };
  $('zarpar').onclick = () => { SONIDO.iniciar(); preparar(); };
  $('zar-ir').onclick = () => { SONIDO.iniciar(); zarpar(); };
  $('zar-cero').onclick = () => { datos.punto = 0; SONIDO.iniciar(); zarpar(); };
  $('renacer').onclick = () => { SONIDO.iniciar(); zarpar(); };
  $('desde-cero').onclick = () => { datos.punto = 0; SONIDO.iniciar(); zarpar(); };
  $('viajar').onclick = () => { SONIDO.iniciar(); preparar(); };
  $('mi-nave').onclick = () => { regreso = inicio; verNave(); };
  $('mis-gatos').onclick = () => verGatos(inicio);
  const cartaHogar = () => mostrar('hogar');
  $('ver-gatos').onclick = () => verGatos(cartaHogar);
  $('nave-volver').onclick = inicio;
  $('pausar').onclick = pausar;
  $('btn-radar').onclick = radar;
  // La luna responde a un segundo dedo sin soltar la nave.
  $('btn-luna').addEventListener('pointerdown', () => VIAJE.usarLuna());
  $('btn-luna').addEventListener('click', ev => { if (!ev.detail) VIAJE.usarLuna(); }); // teclado

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { pausar(); SONIDO.pausar(); }
    else if (!detenido()) SONIDO.iniciar();
  });
  // El sonido solo puede partir después de un toque.
  addEventListener('pointerdown', () => { if (!detenido()) SONIDO.iniciar(); }, { once: true });

  // La Afelio: 13 toques sobre la firma.
  let toques = 0;
  $('firma').textContent = `v${ESTERTOR_VERSION} · creado por melitalove®`;
  $('firma').addEventListener('click', () => {
    if (++toques < 13) return;
    toques = 0;
    if (!datos.naves.some(n => n.id === 'afelio')) datos.naves.push({ ...AFELIO, id: 'afelio', nacio: Date.now() });
    datos.activa = 'afelio'; guardar();
    inicio(); aviso('La Afelio despertó.');
  });

  // En Android, mantener el dedo no debe abrir el menú del navegador.
  $('app').addEventListener('contextmenu', ev => ev.preventDefault());

  $('ini-musa').innerHTML = ARTE.musa();
  pintarAjustes();
  leerEnlace();
  inicio();

  // ---------- Versiones ----------
  if (soloAfelio) aviso('La Afelio es ahora tu nave secreta. Crea tu nave principal en «mi nave».');
  else if (datos.version && datos.version !== ESTERTOR_VERSION) aviso('Estertor se actualizó a la versión ' + ESTERTOR_VERSION + '.');
  datos.version = ESTERTOR_VERSION; guardar();

  function ofrecer(trabajador) {
    enEspera = trabajador;
    const canal = new MessageChannel();
    canal.port1.onmessage = ev => $('nueva-texto').textContent = 'Hay una versión nueva: v' + ev.data;
    trabajador.postMessage('version', [canal.port2]);
    pintarNueva();
  }

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const sw = navigator.serviceWorker;
    let recargar = false;
    sw.addEventListener('controllerchange', () => { if (recargar) location.reload(); });
    $('actualizar').onclick = () => { recargar = true; enEspera.postMessage('activar'); };
    sw.register('sw.js', { updateViaCache: 'none' }).then(reg => {
      // Sin controlador es la primera instalación: no hay nada que actualizar.
      if (reg.waiting && sw.controller) ofrecer(reg.waiting);
      const vigilar = nuevo => nuevo && nuevo.addEventListener('statechange', () => {
        if (nuevo.state === 'installed' && sw.controller) ofrecer(nuevo);
      });
      vigilar(reg.installing); // la descarga puede haber empezado antes de llegar aquí
      reg.addEventListener('updatefound', () => vigilar(reg.installing));
      // Revisa al abrir y cada vez que se vuelve a la app.
      reg.update().catch(() => {});
      document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
    }).catch(() => {});
  }

  // ---------- Instalar ----------
  let invitacion = null;
  addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); invitacion = ev; $('instalar').hidden = false; });
  addEventListener('appinstalled', () => { invitacion = null; $('instalar').hidden = true; });
  $('instalar').onclick = async () => {
    if (!invitacion) return;
    invitacion.prompt();
    await invitacion.userChoice;
    invitacion = null; $('instalar').hidden = true;
  };
})();
