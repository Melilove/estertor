// Pantallas, ritual, guardado y compartir. Todo se queda en el celular.
(() => {
  const $ = id => document.getElementById(id);
  const LLAVE = 'estertor.v1';
  // Este computador o la red de la casa: ahí se permite saltar etapas para probar.
  const local = /^(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)$/.test(location.hostname);
  let datos = { nave: null, color: 'visceral', sonido: true, llegadas: 0, portal: false };
  try { Object.assign(datos, JSON.parse(localStorage.getItem(LLAVE)) || {}); } catch {}
  const guardar = () => { try { localStorage.setItem(LLAVE, JSON.stringify(datos)); } catch {} };

  const pantallas = ['inicio', 'ritual', 'revelacion', 'juego', 'pausa', 'perdida', 'hogar'];
  let enEspera = null; // versión nueva ya descargada
  // El aviso de versión nueva solo aparece en el inicio, para no interrumpir un viaje.
  const pintarNueva = () => $('nueva').hidden = !(enEspera && !$('inicio').hidden);
  function mostrar(...ids) { pantallas.forEach(p => $(p).hidden = !ids.includes(p)); pintarNueva(); }

  let reloj;
  function aviso(texto) {
    $('aviso').textContent = texto; clearTimeout(reloj);
    reloj = setTimeout(() => $('aviso').textContent = '', 2600);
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
    const n = datos.nave;
    $('ini-nave').textContent = n ? 'nave ' + n.nombre : 'una nave viva te espera';
    $('ini-ficha').hidden = !n;
    if (n) $('ini-ficha').innerHTML = `${arcano(n.arcano)}<br>sello ${n.sello}<br>Tornami, Fenira`;
    $('otra').hidden = !n;
    mostrar('inicio');
  }

  // ---------- Ritual ----------
  let respuestas = [], huella = [], cargado = 0, marca = 0, tocando = false;
  const trazo = $('trazo'), tg = trazo.getContext('2d');

  function ritual() {
    respuestas = [];
    $('preguntas').hidden = false; $('huella').hidden = true;
    preguntar();
    mostrar('ritual');
  }
  function preguntar() {
    const q = RITUAL[respuestas.length];
    $('pregunta').textContent = q.p;
    $('respuestas').replaceChildren(...q.r.map((texto, i) => {
      const b = document.createElement('button');
      b.textContent = texto;
      b.onclick = () => {
        respuestas.push(i);
        if (respuestas.length < RITUAL.length) preguntar();
        else {
          $('preguntas').hidden = true; $('huella').hidden = false;
          huella = []; cargado = 0; tocando = false; $('carga').style.width = '0';
          tg.clearRect(0, 0, trazo.width, trazo.height);
        }
      };
      return b;
    }));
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
      datos.nave = bautizar(respuestas, huella, Date.now());
      datos.portal = false; guardar(); // los gatos reunidos se conservan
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
    const n = datos.nave;
    $('rev-nombre').textContent = n.nombre;
    $('rev-hueso').innerHTML = ARTE.nave(n.hueso);
    $('rev-ficha').innerHTML = `${arcano(n.arcano)}<br>sello ${n.sello}<br>hueso: ${HUESOS[n.hueso].nombre}`;
    SONIDO.efecto('fenix');
    mostrar('revelacion');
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

  function zarpar() {
    const n = datos.nave;
    // En el computador se puede saltar a una etapa con ?etapa=20 para probar.
    const prueba = local ? Number(new URLSearchParams(location.search).get('etapa')) || 0 : 0;
    mostrar('juego');
    $('susurro').style.opacity = 0;
    VIAJE.empezar({
      hueso: n.hueso, nombre: n.nombre,
      etapa: prueba || (datos.portal ? 13 : 0),
      alEtapa: e => $('etapa').textContent = arcano(e),
      susurro,
      llegada,
      caida
    });
  }

  function caida(etapa) {
    if (etapa >= 13) { datos.portal = true; guardar(); }
    SONIDO.modo('menu'); SONIDO.efecto('fenix');
    $('per-fenix').innerHTML = ARTE.fenix(datos.nave.hueso);
    $('per-etapa').textContent = 'llegaste a ' + arcano(etapa) + (datos.portal ? ' · renacerás en XIII' : '');
    VIAJE.terminar();
    mostrar('perdida');
  }

  function llegada() {
    datos.llegadas++; datos.portal = false; guardar();
    SONIDO.modo('hogar');
    const cuantos = Math.min(4, datos.llegadas);
    $('hog-carta').innerHTML = ARTE.hogar(datos.nave.hueso, cuantos);
    $('hog-texto').textContent = datos.nave.nombre + ', estás en casa. ' +
      (datos.llegadas <= 4 ? 'Llegó ' + ARTE.gatos[cuantos - 1].nombre + ' (' + cuantos + ' de 4).' : 'Los cuatro gatos te esperaban.');
    VIAJE.terminar();
    mostrar('hogar');
  }

  async function compartir() {
    const n = datos.nave;
    const texto = `Mi nave es ${n.nombre} (${arcano(n.arcano)}, sello ${n.sello}). ¿Cuál es la tuya? ESTERTOR, de melitalove®.`;
    const url = location.protocol === 'https:' ? location.origin + location.pathname : '';
    try {
      if (navigator.share) await navigator.share(url ? { text: texto, url } : { text: texto });
      else { await navigator.clipboard.writeText((texto + ' ' + url).trim()); aviso('Copiado: pégalo donde quieras.'); }
    } catch (err) {
      if (err && err.name !== 'AbortError') aviso('No se pudo compartir.');
    }
  }

  function pausar() {
    if ($('juego').hidden || !$('pausa').hidden) return;
    VIAJE.pausar(); SONIDO.pausar();
    $('pau-hueso').innerHTML = ARTE.nave(datos.nave.hueso);
    mostrar('juego', 'pausa');
  }

  const acciones = {
    color() { datos.color = datos.color === 'visceral' ? 'abismo' : 'visceral'; },
    sonido() { datos.sonido = !datos.sonido; },
    volver: inicio,
    salir() { SONIDO.iniciar(); inicio(); },
    compartir
  };
  document.querySelectorAll('[data-accion]').forEach(b => b.addEventListener('click', () => {
    acciones[b.dataset.accion](); guardar(); pintarAjustes();
  }));

  $('despertar').onclick = () => { SONIDO.iniciar(); datos.nave ? zarpar() : ritual(); };
  $('otra').onclick = () => { SONIDO.iniciar(); ritual(); };
  $('zarpar').onclick = () => { SONIDO.iniciar(); zarpar(); };
  $('renacer').onclick = () => { SONIDO.iniciar(); zarpar(); };
  $('viajar').onclick = () => { SONIDO.iniciar(); zarpar(); };
  $('pausar').onclick = pausar;
  $('seguir').onclick = () => { mostrar('juego'); SONIDO.iniciar(); VIAJE.seguir(); };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { pausar(); SONIDO.pausar(); }
    else if ($('pausa').hidden) SONIDO.iniciar();
  });
  // El sonido solo puede partir después de un toque.
  addEventListener('pointerdown', () => { if ($('pausa').hidden) SONIDO.iniciar(); }, { once: true });

  // La Afelio: 13 toques sobre la firma.
  let toques = 0;
  $('firma').textContent = `v${ESTERTOR_VERSION} · creado por melitalove®`;
  $('firma').addEventListener('click', () => {
    if (++toques < 13) return;
    toques = 0;
    datos.nave = { ...AFELIO }; datos.portal = false; guardar();
    inicio(); aviso('La Afelio despertó.');
  });

  // En Android, mantener el dedo no debe abrir el menú del navegador.
  $('app').addEventListener('contextmenu', ev => ev.preventDefault());

  $('ini-musa').innerHTML = ARTE.musa();
  pintarAjustes();
  inicio();

  // ---------- Versiones ----------
  if (datos.version && datos.version !== ESTERTOR_VERSION) aviso('Estertor se actualizó a la versión ' + ESTERTOR_VERSION + '.');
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
