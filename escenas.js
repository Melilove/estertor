// Escenas de paso: el radar al abrir el juego y la puerta roja al cruzar.
const ESCENA = (() => {
  const lienzo = document.getElementById('telon');
  const g = lienzo.getContext('2d');
  const TAU = Math.PI * 2, ROSA = '#ff5fa8', CIAN = '#4fe0d0', ORO = '#ffd166', CREMA = '#f6e7f2', ROJO = '#d42b3c';
  const DESTINOS = [['XXI', -1.57, 160, ROSA], ['Spade', -.4, 125, CIAN], ['Coppe', .9, 155, ROSA], ['Bastoni', 2.3, 115, '#ff6b6b'], ['Denari', 3.6, 150, ORO]];
  // Todo se dibuja en una caja de 360×600 centrada; el fondo cubre la pantalla entera.
  let x0 = 0, y0 = 0, ancho = 360, alto = 600;
  let cuadro = 0, partida = 0, t = 0, dibujo = null, fin = null, hueso = 'sacro', pal = PALETAS.visceral, frase = null;

  const limitar = x => Math.max(0, Math.min(1, x));

  function medir() {
    const r = lienzo.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    lienzo.width = Math.round(r.width * dpr);
    lienzo.height = Math.round(r.height * dpr);
    const k = Math.min(lienzo.width / 360, lienzo.height / 600);
    ancho = lienzo.width / k; alto = lienzo.height / k;
    x0 = (360 - ancho) / 2; y0 = (600 - alto) / 2;
    g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
  }

  function fondo(color) { g.fillStyle = color; g.fillRect(x0, y0, ancho, alto); }
  function trazo(color, grosor) { g.strokeStyle = color; g.lineWidth = grosor; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); }
  function disco(x, y, r, relleno, linea, grosor = 1.5) {
    g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU);
    if (relleno) { g.fillStyle = relleno; g.fill(); }
    if (linea) trazo(linea, grosor);
  }
  function texto(frase, y, tamano, color, alfa = 1, x = 180) {
    g.globalAlpha = limitar(alfa); g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = tamano + 'px "Share Tech Mono", monospace';
    g.fillText(frase, x, y); g.globalAlpha = 1;
  }
  // La nave de la persona, igual que en vuelo.
  function nave(x, y, k) {
    const h = HUESOS[hueso], figura = new Path2D(h.d);
    g.save(); g.translate(x, y); g.scale(k, k); g.translate(-50, -52);
    g.fillStyle = '#2a1b47'; g.fill(figura); g.strokeStyle = CREMA; g.lineWidth = 3.4; g.lineJoin = 'round'; g.stroke(figura);
    h.huecos.forEach(q => { g.beginPath(); g.ellipse(q[0], q[1], q[2], q[3], 0, 0, TAU); g.fillStyle = '#100709'; g.fill(); trazo(CREMA, 1.6); });
    g.restore();
    disco(x + (h.luz[0] - 50) * k, y + (h.luz[1] - 52) * k, Math.max(2, 7 * k), '#fff3ee');
  }

  function radar() {
    fondo(pal.b);
    for (let r = 40; r <= 280; r += 40) disco(180, 300, r, null, pal.c1, 1.5);
    const a = t * 2.2;
    for (let i = 0; i < 14; i++) {
      g.globalAlpha = 1 - i / 14; g.beginPath(); g.moveTo(180, 300);
      g.lineTo(180 + Math.cos(a - i * .05) * 220, 300 + Math.sin(a - i * .05) * 220); trazo(pal.c2, 2);
    }
    const eco = (t * 90) % 230;
    g.globalAlpha = 1 - eco / 230; disco(180, 300, eco, null, ROSA, 2); g.globalAlpha = 1;
    DESTINOS.forEach(([nombre, ang, lejos, color], i) => {
      if (t < .3 + i * .4) return;
      const x = 180 + Math.cos(ang) * lejos, y = 300 + Math.sin(ang) * lejos;
      disco(x, y, 5 + Math.sin(t * 4 + i), color);
      texto(nombre, y - 19, 16, color, 1, x);
    });
    nave(180, 300, .5);
    texto('ESTERTOR', 66, 52, pal.c3, t - 2);
    if (frase) { // el saludo de Fenira
      const alfa = t - 1.6, y = 494 - (frase.it.length - 1) * 19;
      frase.it.forEach((linea, i) => texto(linea, y + i * 19, 17, '#ffd166', alfa));
      texto(frase.es, y + frase.it.length * 19 + 2, 12, pal.c3, alfa * .8);
    }
    texto('toca para despertar', 556, 18, pal.c3, (t - 2.4) * (.65 + .35 * Math.sin(t * 3)));
  }

  function puerta() {
    const abre = limitar((t - .3) / 1.5), entra = (t - 1.2) / 2.2, w = 4 + abre * 46;
    fondo('#070306');
    for (let i = 0; i < 46; i++) { g.globalAlpha = .25 + .5 * Math.abs(Math.sin(t * .4 + i)); disco((i * 73) % 356 + 2, (i * 137) % 596 + 2, i % 7 ? 1 : 2, i % 3 ? CREMA : CIAN); }
    g.globalAlpha = 1;
    const luz = g.createRadialGradient(180, 300, 5, 180, 300, 60 + abre * 180);
    luz.addColorStop(0, 'rgba(255,241,201,' + (.12 + abre * .3) + ')'); luz.addColorStop(1, 'rgba(212,43,60,0)');
    fondo(luz);
    g.fillStyle = '#fff1c9'; g.beginPath(); g.moveTo(180 - w, 400); g.lineTo(180 - w, 240);
    g.quadraticCurveTo(180, 240 - w * 1.6, 180 + w, 240); g.lineTo(180 + w, 400); g.fill();
    g.beginPath(); g.moveTo(122, 404); g.lineTo(122, 232); g.quadraticCurveTo(180, 136, 238, 232); g.lineTo(238, 404); trazo(ROJO, 9);
    if (abre > .4) for (let i = 0; i < 4; i++) { // los dedos tras la puerta
      g.beginPath(); g.moveTo(180 + w, 260 + i * 32); g.quadraticCurveTo(180 + w + 16, 266 + i * 32, 180 + w + 4, 282 + i * 32); trazo(CIAN, 5);
    }
    if (entra < .05 && !(t % 2.3 < .14)) [[92, 170], [272, 440], [70, 470]].forEach(([x, y]) => [-11, 11].forEach(d => {
      g.fillStyle = ORO; g.beginPath(); g.ellipse(x + d, y, 7, 5, 0, 0, TAU); g.fill();
      g.fillStyle = '#070306'; g.fillRect(x + d - 1, y - 5, 2, 10);
    }));
    if (entra > 0 && entra < 1) {
      const e = entra * entra * (3 - 2 * entra), y = 640 - e * 320, k = 1.5 - e * 1.25;
      g.globalAlpha = e > .85 ? (1 - e) / .15 : 1;
      for (let i = 1; i < 5; i++) disco(180, y + i * 26 * k, 9 * k - i, 'rgba(255,95,168,' + (.4 - i * .08) + ')');
      nave(180, y, k);
      g.globalAlpha = 1;
    }
    if (t > 3.3) { g.globalAlpha = limitar((t - 3.3) * 1.8); fondo('#fff1c9'); g.globalAlpha = 1; }
    if (t > 3.9) salir();
  }

  // El tiempo es el del reloj: si el celular pierde cuadros, la escena no se arrastra.
  const reloj = () => Math.max(0, (performance.now() - partida) / 1000);
  function ciclo() {
    if (!dibujo) return;
    t = reloj();
    dibujo();
    if (dibujo) cuadro = requestAnimationFrame(ciclo);
  }

  function parar() { dibujo = null; cancelAnimationFrame(cuadro); }
  function salir() {
    if (!dibujo) return;
    const seguir = fin;
    parar(); seguir();
  }
  function empezar(cual, o, alTerminar) {
    parar();
    hueso = o.hueso || 'sacro'; pal = o.pal || pal; frase = o.frase || null; fin = alTerminar;
    t = 0; partida = performance.now(); dibujo = cual;
    medir(); dibujo(); cuadro = requestAnimationFrame(ciclo);
  }

  addEventListener('resize', () => { if (dibujo) { medir(); dibujo(); } });

  return {
    radar: (o, alTerminar) => empezar(radar, o, alTerminar),
    puerta: (o, alTerminar) => empezar(puerta, o, alTerminar),
    // Un toque salta la escena; el primer instante no cuenta, para no saltarla sin querer.
    tocar() { if (reloj() > .35) salir(); },
    terminar: parar
  };
})();
