// L'Ossario · sala II, la cerradura: adivina el orden de cuatro amuletos antes de que ella despierte.
// 6 llaves, cada una con su arena. Sin repetidos, y el orden cambia en cada partida.
// Su boca roba amuletos y los atrapa en las costillas: nunca se pierden, se rescatan tocando.
const CERRADURA = (() => {
  const LLAVES = 6, ARENA = 20, PRESOS = 2, TOQUES = 5, PASOS = 12;
  const ORO = '#ffd166', LILA = '#c39bff', MENTA = '#8ff0c0';
  const HUESO = 'var(--c3)', ROJO = 'var(--c2)', VINO = 'var(--c1)';
  const p = (d, s, w = 2, f = 'none', extra = '') => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const c = (x, y, r, f, s = 'none', w = 1.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;

  // Los amuletos de Bellisimalandia.
  const FICHAS = [
    ['ojo turco', c(0, 0, 16, '#1d4fbf') + c(0, 0, 11, '#f6f7ff') + c(0, 0, 7.5, '#7cc8f0') + c(0, 0, 3.5, '#0b0b18')],
    ['fénix', p('M0 4C-6-6-12-10-18-9C-14-6-13-3-15-1C-10-2-9 0-10 3C-6 1-3 3 0 8C3 3 6 1 10 3C9 0 10-2 15-1C13-3 14-6 18-9C12-10 6-6 0 4Z', ORO, 1.3, '#ff6a3d') + c(0, -6, 3.5, ORO) + p('M0 8Q-3 13 0 17Q3 13 0 8', ORO, 1.5, '#e8344e')],
    ['escorpio', p('M-15-12L-9-6L-3-4L1 2L2 9L8 14L14 11L13 4', '#7cc8f0', 1.4) + p('M-15-12L-16-4M-15-12L-7-15', '#7cc8f0', 1.4) + [[-15, -12, 2.6], [-9, -6, 2], [-3, -4, 3.4], [1, 2, 2], [2, 9, 2], [8, 14, 2.6], [14, 11, 2], [13, 4, 3], [-16, -4, 2], [-7, -15, 2]].map(([x, y, r]) => c(x, y, r, '#f6f7ff')).join('')],
    ['gatita', p('M-14-2L-13-15L-4-9Q0-10 4-9L13-15L14-2Q15 13 0 14Q-15 13-14-2Z', LILA, 1.5, LILA) + c(-5.5, 0, 2.4, '#2a1b47') + c(5.5, 0, 2.4, '#2a1b47') + p('M-2 6Q0 8 2 6', '#2a1b47', 1.5) + p('M-14 4H-19M14 4H19', LILA, 1.5)],
    ['helado', p('M-8 0L0 17L8 0Z', ORO, 1.5, '#d9964e') + c(0, -5, 10, '#ff9ec4') + c(-6, 0, 4, '#ff9ec4') + c(6, 0, 4, '#ff9ec4') + c(3, -9, 2.2, '#fff3ee') + c(0, -16, 2.6, '#e8344e')],
    ['tiburón', p('M-17 9Q-2 6 3-15Q6 0 14 9Z', MENTA, 1.5, '#4fb6c9') + p('M-18 14Q-12 10-6 14T6 14T18 14', MENTA, 2)]
  ];
  const icono = (s, extra = '') => `<svg ${extra} viewBox="-20 -20 40 40" aria-hidden="true">${FICHAS[s][1]}</svg>`;
  // lleno: en su lugar; vacío: va en otro lugar; apagado: nada.
  const corazon = estado => `<svg viewBox="-12 -12 24 24" aria-hidden="true"><path class="${estado}" d="M0 9C-12 1-13-9-6-10C-2-11 0-7 0-5C0-7 2-11 6-10C13-9 12 1 0 9Z"/></svg>`;

  let caja = null, e = null, reloj = 0, anima = 0;
  const q = s => caja.querySelector(s);
  const vibra = ms => navigator.vibrate && navigator.vibrate(ms);
  const decir = t => q('.cer-aviso').textContent = t;
  // Segundos hasta que asome la boca.
  const prepara = () => 2 + Math.random() * 6;
  const libre = () => [0, 1, 2, 3].filter(i => e.fijos[i] === null);
  const llena = () => !e.fila.includes(null);

  function nueva() {
    const bolsa = FICHAS.map((_, i) => i);
    return [0, 1, 2, 3].map(() => bolsa.splice(Math.floor(Math.random() * bolsa.length), 1)[0]);
  }
  // [en su lugar, en otro lugar]. Ni la clave ni el intento repiten.
  function medir(intento, clave) {
    const justos = intento.filter((v, i) => v === clave[i]).length;
    return [justos, intento.filter(v => clave.includes(v)).length - justos];
  }

  // La escena: reloj de arena galáctico, ella con sus costillas y las llaves que quedan.
  function escena() {
    const costilla = (lado, y) => p(lado < 0 ? `M141 ${y}Q151 ${y + 10} 167 ${y + 3}` : `M199 ${y}Q189 ${y + 10} 173 ${y + 3}`, HUESO, 3.5);
    const lado = (n, x) => `<g class="cer-costilla" data-lado="${n}">${[54, 68, 82].map(y => costilla(n, y)).join('')}${p(`M${x} 52V92`, HUESO, 3)}</g>`;
    const alto = 'M24 12H60C60 30 46 38 43 48H41C38 38 24 30 24 12Z', bajo = 'M41 48H43C46 58 60 66 60 84H24C24 66 38 58 41 48Z';
    const estrellas = [[34, 24], [48, 18], [42, 34], [52, 28], [31, 76], [50, 72], [42, 80], [37, 66]].map(([x, y], i) => c(x, y, i % 3 ? .8 : 1.3, '#fff')).join('');
    return '<defs><linearGradient id="cer-polvo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9ec4"/><stop offset=".5" stop-color="#c39bff"/><stop offset="1" stop-color="#7cc8f0"/></linearGradient>' +
      `<clipPath id="cer-alto"><path d="${alto}"/></clipPath><clipPath id="cer-bajo"><path d="${bajo}"/></clipPath></defs>` +
      '<g class="cer-reloj"><ellipse cx="42" cy="48" rx="38" ry="12" fill="none" stroke="#7cc8f0" stroke-width="1.2" opacity=".6" transform="rotate(-18 42 48)"/>' +
      p(alto, ORO, 2, '#160d2b') + p(bajo, ORO, 2, '#160d2b') +
      '<rect class="cer-arriba" x="22" width="40" fill="url(#cer-polvo)" clip-path="url(#cer-alto)"/><rect class="cer-abajo" x="22" width="40" fill="url(#cer-polvo)" clip-path="url(#cer-bajo)"/>' +
      '<path class="cer-hilo" d="M42 48V82" stroke="url(#cer-polvo)" stroke-width="1.6" stroke-dasharray="2 4"/>' + estrellas +
      `<rect x="18" y="6" width="48" height="7" rx="3" fill="${ORO}"/><rect x="18" y="83" width="48" height="7" rx="3" fill="${ORO}"/></g>` +
      '<text class="cer-segundos" x="42" y="102" text-anchor="middle" font-size="11"></text>' +
      '<g class="cer-jaula"><rect x="112" y="46" width="116" height="58" fill="transparent"/>' +
      p('M170 46V52', HUESO, 4) + '<g class="cer-preso"></g>' + lado(-1, 141) + lado(1, 199) + '</g>' +
      `<g transform="translate(170 25)">${p('M0-23C13-23 17-10 13 2C10 12 5 19 0 23C-5 19-10 12-13 2C-17-10-13-23 0-23Z', ROJO, 2.5, VINO)}<g class="cer-ojos"></g></g>` +
      `<text class="cer-quedan" x="290" y="50" text-anchor="middle" font-size="30" fill="${ORO}"></text><text class="cer-nombre" x="290" y="68" text-anchor="middle" font-size="11" fill="${HUESO}"></text>`;
  }

  function pintarArena() {
    const f = Math.max(0, e.resta / ARENA), h = 36;
    q('.cer-arriba').setAttribute('y', 48 - h * f); q('.cer-arriba').setAttribute('height', h * f);
    q('.cer-abajo').setAttribute('y', 84 - h * (1 - f)); q('.cer-abajo').setAttribute('height', h * (1 - f));
    q('.cer-hilo').style.display = e.corre && !e.fin && f > 0 ? '' : 'none';
    q('.cer-hilo').style.strokeDashoffset = -e.resta * 30;
    q('.cer-segundos').textContent = e.fin ? '' : e.corre ? Math.ceil(e.resta) + ' s' : 'en pausa';
    q('.cer-segundos').setAttribute('fill', e.corre && e.resta <= 10 ? '#ff5f7a' : LILA);
  }

  function pintar() {
    const quedan = LLAVES - e.usadas, despierta = e.fin && !e.abierta, cerca = e.usadas / LLAVES;
    q('.cer-quedan').textContent = e.fin ? '' : quedan;
    q('.cer-nombre').textContent = e.fin ? '' : quedan === 1 ? 'llave' : 'llaves';
    // Ella abre los ojos a medida que se gastan las llaves.
    const r = despierta ? 4 : 1.8 + cerca * 2.2;
    q('.cer-ojos').innerHTML = despierta || cerca >= .5 ? c(-6, 2, r, ORO) + c(6, 2, r, ORO) : p('M-9 2L-3 3M9 2L3 3', ORO, 2);
    q('.cer-preso').innerHTML = e.presos.map((v, i) => icono(v, e.presos.length === 1
      ? 'x="154" y="56" width="32" height="32"' : `x="${143 + i * 28}" y="60" width="26" height="26"`)).join('');
    const abiertas = (e.golpes[e.presos[0]] || 0) * 20 / TOQUES;
    caja.querySelectorAll('.cer-costilla').forEach(g => g.style.transform = `translateX(${g.dataset.lado * abiertas}px)`);

    const fila = despierta ? e.clave : e.fila;
    [...q('.cer-huecos').children].forEach((b, i) => {
      const v = fila[i];
      b.className = 'cer-hueco' + (v === null ? '' : ' llena') + (e.fijos[i] !== null ? ' gata' : '');
      b.setAttribute('aria-label', v === null ? 'hueco ' + (i + 1) + ', vacío' : 'quitar ' + FICHAS[v][0]);
      b.innerHTML = v === null ? '' : icono(v);
    });
    // Los botones no se rehacen: así no se pierde ningún toque mientras ella muerde.
    [...q('.cer-fichas').children].forEach((b, s) => {
      const preso = e.presos.includes(s), faltan = TOQUES - (e.golpes[s] || 0);
      b.className = 'cer-ficha' + (preso ? ' preso' : '');
      b.setAttribute('aria-label', preso ? 'rescatar ' + FICHAS[s][0] + ', faltan ' + faltan : FICHAS[s][0]);
      b.innerHTML = icono(s) + (preso ? '<b>' + faltan + '</b>' : '');
      b.disabled = !preso && (e.fila.includes(s) || llena());
    });
    q('.cer-abrir').disabled = !llena();
    for (const s of ['.cer-fichas', '.cer-abrir', '.cer-leyenda', '.cer-aviso']) q(s).hidden = e.fin;
    pintarArena();
  }

  function soltarBoca() {
    clearInterval(anima); e.mordiendo = false;
    q('.cer-boca').innerHTML = '';
  }

  function anotar(d) {
    q('.cer-historia').append(d);
    q('.cer-historia').scrollTop = 1e6;
  }

  function acabar(abierta) {
    e.fin = true; e.abierta = abierta;
    clearInterval(reloj); soltarBoca();
    SONIDO.efecto(abierta ? 'punto' : 'golpe'); vibra(abierta ? 60 : 120);
    pintar();
    abierta ? e.cbs.ganar() : e.cbs.despierta();
  }

  // Se gasta una llave: vuelve la arena, vuelven los amuletos y ella se prepara para morder.
  function otraLlave(aviso) {
    e.usadas++;
    if (e.usadas >= LLAVES) return acabar(false);
    soltarBoca();
    e.resta = ARENA; e.plan = prepara();
    e.presos = []; e.golpes = {};
    e.fila = e.fijos.slice();
    const g = q('.cer-reloj');
    g.classList.remove('voltea'); void g.getBoundingClientRect(); g.classList.add('voltea');
    SONIDO.efecto(LLAVES - e.usadas <= 2 ? 'ultimo' : 'mano');
    decir(aviso);
    pintar();
  }

  function abrir() {
    if (!e || e.fin || !llena()) return;
    const [justos, corridos] = medir(e.fila, e.clave);
    const d = document.createElement('div');
    d.className = 'cer-intento';
    d.setAttribute('aria-label', e.fila.map(s => FICHAS[s][0]).join(', ') + ': ' + justos + ' en su lugar, ' + corridos + ' en otro');
    d.innerHTML = e.fila.map(s => icono(s)).join('') +
      `<span class="cer-marcas">${[0, 1, 2, 3].map(k => corazon(k < justos ? 'lleno' : k < justos + corridos ? 'otro' : 'nada')).join('')}</span>`;
    anotar(d);
    if (justos === 4) { e.usadas++; return acabar(true); }
    otraLlave('');
  }

  function seAcabo() {
    const d = document.createElement('div');
    d.className = 'cer-perdida'; d.textContent = '· se acabó la arena: una llave perdida ·';
    anotar(d);
    otraLlave('se acabó la arena');
  }

  // La boca sale de ella, va hasta un amuleto y vuelve a sus costillas.
  // Con los cuatro huecos llenos se queda quieta: siempre alcanzas a girar la llave.
  function morder() {
    if (e.fin || e.mordiendo || llena() || e.presos.length >= PRESOS) return false;
    const puestos = libre().filter(i => e.fila[i] !== null);
    const hueco = puestos.length ? puestos[Math.floor(Math.random() * puestos.length)] : null;
    const sueltos = FICHAS.map((_, i) => i).filter(s => !e.fijos.includes(s) && !e.presos.includes(s));
    const s = hueco === null ? sueltos[Math.floor(Math.random() * sueltos.length)] : e.fila[hueco];
    const marco = caja.getBoundingClientRect(), dibujo = q('.cer-escena').getBoundingClientRect(), k = dibujo.width / 340;
    const origen = [dibujo.x - marco.x + 170 * k, dibujo.y - marco.y + 44 * k];
    const blanco = (hueco === null ? q('.cer-fichas').children[s] : q('.cer-huecos').children[hueco]).getBoundingClientRect();
    const meta = [blanco.x + blanco.width / 2 - marco.x, blanco.y + blanco.height / 2 - marco.y];
    let paso = 0, robado = false;
    e.mordiendo = true; e.plan = 4 + Math.random() * 4;
    decir('¡la boca!'); SONIDO.efecto('golpe'); vibra(80); pintar();
    anima = setInterval(() => {
      if (document.hidden) return;
      paso++;
      const t = paso <= PASOS ? paso / PASOS : 2 - paso / PASOS;
      const x = origen[0] + (meta[0] - origen[0]) * t, y = origen[1] + (meta[1] - origen[1]) * t;
      const cuello = `M${origen}Q${origen[0] + 26 * Math.sin(t * 3)} ${(origen[1] + y) / 2} ${x} ${y}`;
      q('.cer-boca').innerHTML = p(cuello, ROJO, 11) + p(cuello, VINO, 7) + p(cuello, HUESO, 7, 'none', 'stroke-dasharray="1 9"') +
        (robado ? icono(s, `x="${x - 15}" y="${y - 8}" width="30" height="30"`) : '') +
        `<g transform="translate(${x} ${y})">${c(0, 0, 12, VINO, ROJO, 2.5)}${p('M-8-4L-5 2L-2-3L1 3L4-3L7 2L9-4', '#fff3ee', 1.8)}${p('M-7 7L-4 3L-1 8L2 3L5 8L7 5', '#fff3ee', 1.8)}</g>`;
      if (paso === PASOS && !llena()) {
        robado = true; e.presos.push(s); e.fila = e.fila.map(v => v === s ? null : v); pintar();
      }
      if (paso >= 2 * PASOS) {
        soltarBoca();
        decir(robado ? '¡tócalo ' + TOQUES + ' veces! · con la llave vuelven todos' : '');
        pintar();
      }
    }, 40);
    return true;
  }

  // Se rescata tocando el amuleto gris o las costillas; los toques no se pierden.
  function golpear(cual) {
    if (!e || e.fin) return;
    const s = cual === undefined ? e.presos[0] : cual;
    if (!e.presos.includes(s)) return;
    e.golpes[s] = (e.golpes[s] || 0) + 1; e.corre = true;
    const faltan = TOQUES - e.golpes[s];
    if (faltan <= 0) {
      e.presos = e.presos.filter(v => v !== s); delete e.golpes[s];
      SONIDO.efecto('enigma'); decir(FICHAS[s][0] + ' vuelve contigo');
    } else {
      SONIDO.efecto('brasa'); decir(faltan + (faltan === 1 ? ' toque más' : ' toques más'));
    }
    pintar();
  }

  function elegir(s) {
    if (!e || e.fin) return;
    if (e.presos.includes(s)) return golpear(s);
    const i = e.fila.indexOf(null);
    if (i < 0 || e.fila.includes(s)) return;
    e.fila[i] = s; e.corre = true; SONIDO.efecto('brasa'); pintar();
  }

  function quitar(i) {
    if (!e || e.fin || e.fijos[i] !== null || e.fila[i] === null) return;
    e.fila[i] = null; e.corre = true; pintar();
  }

  // La arena corre desde el primer toque y se detiene si sales de la app.
  function correr() {
    if (!e || e.fin || !e.corre || document.hidden) return;
    e.resta -= .1;
    if (e.plan !== null && (e.plan -= .1) <= 0 && !morder()) e.plan = 3;
    if (e.resta <= 0) seAcabo(); else pintarArena();
  }

  // La gata revela un amuleto: lo deja fijo en su lugar, y lo libera si ella lo tenía.
  function revelar() {
    if (!e || e.fin || e.revelado || e.mordiendo) return false;
    const libres = libre();
    const i = libres[Math.floor(Math.random() * libres.length)], s = e.clave[i];
    e.revelado = true; e.fijos[i] = s;
    e.presos = e.presos.filter(v => v !== s); delete e.golpes[s];
    e.fila = e.fila.map(v => v === s ? null : v); e.fila[i] = s;
    SONIDO.efecto('enigma'); pintar();
    return true;
  }

  function boton(alTocar) {
    const b = document.createElement('button');
    b.type = 'button'; b.onclick = alTocar;
    return b;
  }

  function terminar() {
    clearInterval(reloj); clearInterval(anima);
    e = null;
  }

  return {
    empezar(donde, cbs) {
      terminar();
      caja = donde;
      e = { cbs, clave: nueva(), fila: [null, null, null, null], fijos: [null, null, null, null], usadas: 0, fin: false, abierta: false,
        revelado: false, presos: [], golpes: {}, resta: ARENA, corre: false, plan: prepara(), mordiendo: false };
      caja.innerHTML = `<svg class="cer-escena" viewBox="0 0 340 104">${escena()}</svg>` +
        '<p class="cer-aviso" role="status"></p><div class="cer-historia" aria-live="polite"></div><div class="cer-huecos"></div>' +
        '<div class="cer-fichas"></div><button type="button" class="principal cer-abrir">girar la llave</button>' +
        '<p class="nota cer-leyenda">corazón lleno: en su lugar · vacío: va en otro lugar</p><svg class="cer-boca" aria-hidden="true"></svg>';
      for (let i = 0; i < 4; i++) q('.cer-huecos').append(boton(() => quitar(i)));
      FICHAS.forEach((_, s) => q('.cer-fichas').append(boton(() => elegir(s))));
      q('.cer-jaula').onclick = () => golpear();
      q('.cer-abrir').onclick = abrir;
      decir('la arena cae desde tu primer toque');
      pintar();
      reloj = setInterval(correr, 100);
    },
    revelar, medir, terminar, ahora: () => e, LLAVES
  };
})();
