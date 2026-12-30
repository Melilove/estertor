// Sonido generado en el momento: respiración, latido y techno. Sin archivos ni canciones ajenas.
const SONIDO = (() => {
  let ctx, salida, dist, ruido, eco, reloj;
  let modo = 'menu', peligro = 0, suave = 0, paso = 0, prox = 0, activo = true;

  function preparar() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor(); comp.connect(ctx.destination);
    salida = ctx.createGain(); salida.gain.value = activo ? .8 : 0; salida.connect(comp);
    dist = ctx.createWaveShaper();
    const curva = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) curva[i] = Math.tanh((i / 512 - 1) * 2);
    dist.curve = curva; dist.connect(salida);
    eco = ctx.createDelay(1); eco.delayTime.value = .38;
    const vuelta = ctx.createGain(); vuelta.gain.value = .4;
    eco.connect(vuelta); vuelta.connect(eco); eco.connect(salida);
    ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    prox = ctx.currentTime + .05;
    reloj = setInterval(secuencia, 25);
  }

  function env(t, pico, dur, destino = salida, ataque = .004) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(pico, .0002), t + ataque);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    g.connect(destino);
    return g;
  }
  function osc(tipo, f, t, dur, destino) {
    const o = ctx.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f, t);
    o.connect(destino); o.start(t); o.stop(t + dur + .05); return o;
  }
  function filtro(tipo, f, q, destino) {
    const b = ctx.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q; b.connect(destino); return b;
  }
  function soplo(t, dur, destino) {
    const s = ctx.createBufferSource(); s.buffer = ruido; s.loop = true; s.connect(destino); s.start(t); s.stop(t + dur + .05);
  }
  const respiro = (t, dur, f, p) => soplo(t, dur, filtro('bandpass', f, 1.4, env(t, p, dur, salida, dur * .45)));
  const latido = (t, p) => osc('triangle', 80, t, .2, env(t, p, .2));
  function bombo(t, p) {
    const o = osc('sine', 140, t, .36, env(t, p, .36, dist));
    o.frequency.exponentialRampToValueAtTime(44, t + .12);
  }
  const plato = (t, p, dur) => soplo(t, dur, filtro('highpass', 8000, .7, env(t, p, dur)));
  function acido(t, f, sd, abre, vol) {
    const b = filtro('lowpass', 200, 14, env(t, vol, sd * 1.6, dist));
    b.frequency.setValueAtTime(220, t);
    b.frequency.exponentialRampToValueAtTime(abre, t + .02);
    b.frequency.exponentialRampToValueAtTime(180, t + sd * 1.4);
    osc('sawtooth', f, t, sd * 1.6, b);
  }
  function nota(t, f, vol) {
    const g = env(t, vol, .5); g.connect(eco); osc('triangle', f, t, .5, g);
  }
  function colchon(t, dur, vol) {
    [220, 261.6, 329.6].forEach(f => osc('sawtooth', f * 1.003, t, dur, filtro('lowpass', 900, 1, env(t, vol, dur, salida, dur * .5))));
  }

  // --- La Porta Rossa ---
  function caja(t, p) {
    soplo(t, .16, filtro('bandpass', 1900, .8, env(t, p, .16)));
    osc('triangle', 185, t, .1, env(t, p * .7, .1));
  }
  // filos: tres sierras en quinta, cortadas en seco
  function filo(t, f, dur, vol) {
    const b = filtro('lowpass', 2200, 1, env(t, vol, dur, dist));
    [f, f * 1.498, f * 2.004].forEach(x => osc('sawtooth', x, t, dur, b));
  }
  const SEMI = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, Bb: 10, B: 11 };
  const notas = texto => texto.trim().split(/\s+/).map(x => x === '.' ? 0 : 440 * Math.pow(2, (SEMI[x.slice(0, -1)] + 12 * (+x.slice(-1) + 1) - 69) / 12));
  const LAMA_SUAVE = notas('A4 . Bb4 . C#5 . . Bb4 A4 . . . E4 . . . F4 . E4 . C#5 . . D5 C#5 . Bb4 . A4 . . .');
  const LAMA_FILO = notas('A2 A2 . A2 . . Bb2 . A2 A2 . . D3 . C#3 . A2 A2 . A2 . . F3 . E3 . . D3 . C#3 Bb2 .');
  // La Lama (Spade): susurra dos compases y corta en los otros dos.
  function lama(t, sd, s, n) {
    const i = paso % 32;
    if (Math.floor(paso / 16) % 4 < 2) {
      if (s % 8 === 0) bombo(t, .45 + n * .2);
      if (s % 4 === 2) plato(t, .05, .05);
      if (LAMA_SUAVE[i]) nota(t, LAMA_SUAVE[i], .12);
      if (i === 0) colchon(t, sd * 30, .02);
    } else {
      if (LAMA_FILO[i]) filo(t, LAMA_FILO[i], sd * 1.3, .13);
      if (s % 4 === 0 || s === 14) bombo(t, .7 + n * .15);
      if (s === 4 || s === 12) caja(t, .4);
      if (s % 2 === 0) plato(t, .07, .04);
    }
  }

  // La Corrente (Coppe): lenta por dentro, bajo redondo y una flauta nostálgica.
  const COR_BAJO = notas('D2 . . . . . D2 F2 . . A2 . G2 . . . Bb1 . . . . . Bb1 D2 . . F2 . C2 . A1 .');
  const COR_FLAUTA = notas('. . A4 . D5 . . F5 E5 . . . C5 . . . . . D5 . F5 . . A4 Bb4 . . A4 . G4 . .');
  const COR_ACORDES = [notas('F4 A4 D5'), notas('F4 Bb4 D5')];
  function corriente(t, sd, s, n) {
    const i = paso % 32;
    if (s === 0 || s === 10) bombo(t, .6 + n * .15);
    if (s === 8) caja(t, .34);
    if (s % 2 === 0) plato(t, s % 4 === 2 ? .08 : .03, .05);
    if (COR_BAJO[i]) osc('sine', COR_BAJO[i], t, sd * 3.2, env(t, .5, sd * 3.2, salida, .012));
    if (s === 4 || s === 12) { // golpes de acorde, secos
      const b = filtro('bandpass', 1300, 1.2, env(t, .07, .12, dist));
      COR_ACORDES[i < 16 ? 0 : 1].forEach(f => osc('sawtooth', f, t, .12, b));
    }
    if (paso % 64 >= 16 && COR_FLAUTA[i]) melodica(t, COR_FLAUTA[i], sd * 3, .09);
  }
  function melodica(t, f, dur, vol) {
    const g = env(t, vol, dur, salida, .03); g.connect(eco);
    const o = osc('square', f, t, dur, filtro('lowpass', 1500, 1, g));
    const lfo = ctx.createOscillator(), cuanto = ctx.createGain();
    lfo.frequency.value = 5.5; cuanto.gain.value = f * .008; lfo.connect(cuanto); cuanto.connect(o.frequency);
    lfo.start(t); lfo.stop(t + dur + .05);
  }

  // Il Falò (Bastoni): 124 de bombo roto, caja, bajo ácido y sirena.
  const FALO_BAJO = notas('E2 . E2 E3 . E2 F2 . E2 . G2 E2 . Bb2 A2 . E2 . E2 E3 . E2 F2 . G2 . E3 . D3 . B2 F2');
  function hoguera(t, sd, p) {
    const s = p % 16, i = p % 32;
    if (s === 0 || s === 2 || s === 10 || s === 11) bombo(t, .72);
    if (s === 4 || s === 12) caja(t, .5);
    if (s === 7 || s === 15) caja(t, .14);
    plato(t, s % 4 === 2 ? .11 : .045, .04);
    if (FALO_BAJO[i]) acido(t, FALO_BAJO[i], sd, 900 + Math.abs(Math.sin(p / 20)) * 2200, .15);
    if (i === 6 || i === 14) {
      const b = filtro('bandpass', 1300, 1.2, env(t, .14, .16, dist));
      notas('E4 G4 B4').forEach(f => osc('sawtooth', f, t, .16, b));
    }
    if (p % 64 === 48) {
      const o = osc('triangle', 480, t, sd * 14, env(t, .07, sd * 14, salida, sd * 4));
      o.frequency.exponentialRampToValueAtTime(1350, t + sd * 8);
      o.frequency.exponentialRampToValueAtTime(600, t + sd * 14);
    }
  }
  // L'Oro lento (Denari): bajo que salta, balanceo y un silbido que resbala.
  const ORO_BAJO = notas('G1 . . G2 . G1 . . Bb1 . C2 . . C3 D2 . G1 . . G2 . G1 F2 . Eb2 . . Eb3 . D2 . F2');
  const ORO_SILBO = notas('D5 . . . . . . . F5 . . G5 . . . . D5 . . . . . C5 . Bb4 . . . A4 . . .');
  const ORO_COLCHON = notas('G3 Bb3 D4 F4');
  function orolento(t, sd, p) {
    const s = p % 16, i = p % 32;
    if (s % 2) t += sd * .2; // balanceo
    if (s === 0 || s === 7 || s === 10) bombo(t, .6);
    if (s === 8) caja(t, .46);
    plato(t, s % 4 === 2 ? .08 : .025, .045);
    if (ORO_BAJO[i]) { // golpeado, con el filtro que se cierra rápido
      const d = sd * 1.7, b = filtro('lowpass', 2800, 6, env(t, .24, d));
      b.frequency.setValueAtTime(2800, t); b.frequency.exponentialRampToValueAtTime(220, t + d * .7);
      osc('square', ORO_BAJO[i], t, d, b);
    }
    if (ORO_SILBO[i]) {
      let antes = i; do { antes = (antes + 31) % 32; } while (!ORO_SILBO[antes]);
      const d = sd * (i === 8 ? 7 : 5), g = env(t, .075, d, salida, .02); g.connect(eco);
      const o = osc('sine', ORO_SILBO[antes], t, d, g);
      o.frequency.exponentialRampToValueAtTime(ORO_SILBO[i], t + .11);
      const lfo = ctx.createOscillator(), cuanto = ctx.createGain();
      lfo.frequency.value = 6; cuanto.gain.value = ORO_SILBO[i] * .012; lfo.connect(cuanto); cuanto.connect(o.frequency);
      lfo.start(t + .15); lfo.stop(t + d + .05);
    }
    if (p % 32 === 0) ORO_COLCHON.forEach(f => osc('sawtooth', f * 1.003, t, sd * 30, filtro('lowpass', 900, 1, env(t, .018, sd * 30, salida, sd * 15))));
  }
  // La canción de Bastoni sigue el reloj del juego, para que brasas y bombos caigan juntos.
  let tema = null, golpe = 0;
  function tocarTema() {
    const cero = tema && tema.cero();
    if (cero === null || cero === undefined) return;
    while (golpe < tema.pasos && cero + tema.tiempo(golpe / 4) < ctx.currentTime + .15) {
      const t = cero + tema.tiempo(golpe / 4);
      if (t >= ctx.currentTime - .02) (modo === 'denari' ? orolento : hoguera)(t, tema.tiempo((golpe + 1) / 4) - tema.tiempo(golpe / 4), golpe);
      golpe++;
    }
  }

  function secuencia() {
    if (!ctx || ctx.state !== 'running') return;
    if (modo === 'bastoni' || modo === 'denari') return tocarTema();
    if (prox < ctx.currentTime) prox = ctx.currentTime + .03;
    while (prox < ctx.currentTime + .12) {
      suave += (peligro - suave) * .05;
      const n = modo === 'juego' || modo === 'spade' || modo === 'coppe' ? suave : 0;
      const bpm = modo === 'juego' ? 112 + 12 * n : modo === 'spade' || modo === 'coppe' ? 124 : modo === 'hogar' ? 100 : 66;
      const sd = 60 / bpm / 4, s = paso % 16, t = prox;
      if (s === 0 && modo !== 'hogar') respiro(t, sd * 6, 800, .12 + n * .2);
      if (s === 8 && modo !== 'hogar') respiro(t, sd * 7, 500, .16 + n * .25);
      if (modo === 'menu') {
        if (s === 0 || s === 8) { latido(t, .5); latido(t + sd * .8, .34); }
      } else if (modo === 'spade') {
        lama(t, sd, s, n);
      } else if (modo === 'coppe') {
        corriente(t, sd, s, n);
      } else if (modo === 'juego') {
        if (s % 4 === 0) bombo(t, .55 + n * .2);
        if (s % 4 === 2) plato(t, .1 + n * .06, .07);
        const linea = [55,0,0,55,0,0,65.4,0,55,0,0,55,0,82.4,0,0][s];
        if (linea) acido(t, linea, sd, 420 + n * 1500 + Math.sin(paso / 24) * 200, .06 + n * .1);
        if (n < .85) {
          const claro = 1 - n;
          if (paso % 32 === 0) colchon(t, sd * 30, .024 * claro + .001);
          const a = [440,0,0,659.3,0,0,523.3,0,0,0,880,0,0,0,659.3,0][s];
          if (a) nota(t, a, .085 * claro + .001);
        }
        if (n > .6 && (s === 4 || s === 12)) soplo(t, .12, filtro('bandpass', 1800, 1, env(t, .16, .12)));
      } else {
        if (s % 4 === 0) bombo(t, .3);
        if (s % 4 === 2) plato(t, .06, .06);
        if (paso % 32 === 0) colchon(t, sd * 30, .03);
        const a = [523.3,0,659.3,0,784,0,659.3,0,880,0,784,0,659.3,0,587.3,0][s];
        if (a) nota(t, a, .08);
      }
      paso++; prox += sd;
    }
  }

  function efecto(tipo) {
    if (!ctx) return;
    const t = ctx.currentTime;
    if (tipo === 'susurro') { respiro(t, .9, 3200, .14); respiro(t + .25, .7, 2400, .1); }
    else if (tipo === 'golpe') { bombo(t, .9); soplo(t, .25, filtro('bandpass', 1200, 4, env(t, .3, .25))); }
    else if (tipo === 'luz') [880, 1318.5, 1760].forEach((f, i) => nota(t + i * .06, f, .1));
    else if (tipo === 'fenix') [220, 330, 440, 660, 880].forEach((f, i) => nota(t + i * .11, f, .14));
    else if (tipo === 'mano') soplo(t, .4, filtro('bandpass', 600, 8, env(t, .35, .4)));
    else if (tipo === 'brasa') soplo(t, .09, filtro('bandpass', 3200, 1.5, env(t, .25, .09)));
    else if (tipo === 'zum') { // un ronroneo corto con tintineo de moneda
      for (let i = 0; i < 6; i++) osc('triangle', 98, t + i * .037, .03, env(t + i * .037, .3, .032));
      osc('sine', 1568, t, .16, env(t, .06, .16));
    }
    else if (tipo === 'ovillo') { const o = osc('triangle', 330, t, .22, env(t, .12, .22, salida, .02)); o.frequency.exponentialRampToValueAtTime(880, t + .18); }
    else if (tipo === 'dormir') [784, 523.3].forEach((f, i) => nota(t + i * .08, f, .07));
    else if (tipo === 'onda') [392, 587.3].forEach((f, i) => nota(t + i * .04, f, .06));
    else if (tipo === 'ultimo') { latido(t, .7); latido(t + .18, .45); }
    else if (tipo === 'punto') [659.3, 987.8, 1318.5].forEach((f, i) => nota(t + i * .16, f, .16));
    else if (tipo === 'luna') [523.3, 784].forEach((f, i) => nota(t + i * .1, f, .13));
    else if (tipo === 'marea') { respiro(t, 1.6, 500, .35); respiro(t + .5, 1.6, 900, .25); }
    else if (tipo === 'enigma') [880, 698.5, 587.3, 440].forEach((f, i) => nota(t + i * .13, f, .13));
    else if (tipo === 'orbita') [1046.5, 1568, 2093].forEach((f, i) => nota(t + i * .05, f, .09));
    else if (tipo === 'ronroneo') { // un golpeteo grave y parejo, como de gato
      for (let i = 0; i < 44; i++) osc('sawtooth', 55, t + i * .045, .04, filtro('lowpass', 260, 1, env(t + i * .045, .22, .04)));
    }
  }

  return {
    iniciar() { preparar(); if (ctx && ctx.state === 'suspended') ctx.resume(); },
    modo(m) { modo = m; paso = 0; tema = null; if (m !== 'juego' && m !== 'spade' && m !== 'coppe') { peligro = 0; suave = 0; } },
    cancion(c) { tema = c; golpe = c.desde; },
    // La hora del audio; null mientras no esté sonando.
    hora: () => ctx && ctx.state === 'running' ? ctx.currentTime : null,
    atraso: () => ctx ? ctx.outputLatency || ctx.baseLatency || 0 : 0,
    peligro(x) { peligro = Math.max(0, Math.min(1, x)); },
    activar(si) { activo = si; if (salida) salida.gain.value = si ? .8 : 0; },
    pausar() { if (ctx) ctx.suspend(); },
    efecto
  };
})();
