/* Curso de Transporte de sedimentos y dinámica costera — utilidades compartidas.
   - Tema claro/oscuro (misma clave "tema" que el sitio) y modo incrustado.
   - Fórmulas con KaTeX.
   - Bloques de Python ejecutables en el navegador (Pyodide).
   - Preguntas de opción múltiple e índice lateral.
   - Graf: mini librería para las visualizaciones interactivas. */
(function () {
  'use strict';
  const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.29.5/full/';
  const raiz = document.documentElement;
  const INCRUSTADO = window.self !== window.top;
  if (INCRUSTADO) raiz.classList.add('incrustado');

  // ---------- Tema ----------
  function aplicarTema(t) {
    raiz.dataset.theme = t;
    document.dispatchEvent(new CustomEvent('temacambio'));
  }
  aplicarTema(localStorage.getItem('tema') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  window.addEventListener('storage', (e) => { if (e.key === 'tema' && e.newValue) aplicarTema(e.newValue); });
  window.addEventListener('message', (e) => {
    if (e.origin === location.origin && e.data && e.data.tipo === 'tema') aplicarTema(e.data.valor);
  });

  document.addEventListener('DOMContentLoaded', () => {
    const b = document.getElementById('tema');
    if (b) b.addEventListener('click', () => {
      const t = raiz.dataset.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('tema', t); aplicarTema(t);
    });

    // Fórmulas
    if (window.renderMathInElement) {
      renderMathInElement(document.body, {
        delimiters: [{ left: '$$', right: '$$', display: true }, { left: '\\(', right: '\\)', display: false }],
        ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'],
        throwOnError: false,
      });
    }

    prepararPython();
    prepararQuizzes();
    armarTemario();
    avisoErrores();
    prepararIndice();
    if (INCRUSTADO) {
      const pagina = decodeURIComponent(location.pathname.split('/').pop() || 'index.html');
      const avisar = () => window.parent.postMessage({ tipo: 'ruta', pagina, hash: location.hash, titulo: document.title }, location.origin);
      // Los enlaces a otros sitios se abren en una pestaña nueva, fuera del marco
      document.querySelectorAll('a[href^="http"]').forEach((a) => {
        if (new URL(a.href).origin !== location.origin) { a.target = '_blank'; a.rel = 'noopener'; }
      });
      avisar(); window.addEventListener('hashchange', avisar);
    }
  });

  // ---------- Python (Pyodide) ----------
  const PRELUDIO = `
import os, sys, io, base64, warnings
os.makedirs('/tmp/mpl', exist_ok=True)
os.environ['MPLCONFIGDIR'] = '/tmp/mpl'
with open('/tmp/mpl/matplotlibrc', 'w') as f:
    f.write("""backend: Agg
figure.figsize: 7.2, 3.6
figure.dpi: 100
font.size: 10
axes.grid: True
grid.alpha: 0.3
axes.spines.top: False
axes.spines.right: False
axes.prop_cycle: cycler('color', ['1f5f7a', 'c4692f', '6b8e23', '8e5ea2', '7a7a7a'])
""")
warnings.filterwarnings('ignore', message='.*non-interactive.*')
warnings.filterwarnings('ignore', message='.*FigureCanvasAgg.*')
def _figuras():
    if 'matplotlib.pyplot' not in sys.modules:
        return []
    import matplotlib.pyplot as plt
    salida = []
    for n in plt.get_fignums():
        b = io.BytesIO()
        plt.figure(n).savefig(b, format='png', dpi=110, bbox_inches='tight')
        salida.append(base64.b64encode(b.getvalue()).decode())
    plt.close('all')
    return salida
`;
  let promesaPy = null;
  function cargarPython(estado) {
    if (!promesaPy) {
      promesaPy = (async () => {
        estado('Descargando Python (solo la primera vez; puede tardar unos segundos)…');
        if (!window.loadPyodide) {
          await new Promise((ok, mal) => {
            const s = document.createElement('script');
            s.src = PYODIDE + 'pyodide.js';
            s.onload = ok;
            s.onerror = () => mal(new Error('No se pudo descargar Python. Revisa tu conexión a internet.'));
            document.head.appendChild(s);
          });
        }
        const py = await loadPyodide({ indexURL: PYODIDE });
        estado('Cargando NumPy…');
        await py.loadPackage('numpy');
        await py.runPythonAsync(PRELUDIO);
        return py;
      })();
      promesaPy.catch(() => { promesaPy = null; });
    }
    return promesaPy;
  }

  function limpiarError(msg) {
    const l = String(msg).split('\n');
    const i = l.findIndex((x) => x.includes('File "<exec>"'));
    let txt = (i >= 0 ? ['Traceback (most recent call last):', ...l.slice(i)] : l).join('\n').trim();
    if (/NameError: name '/.test(txt)) txt += '\n\n→ Este bloque usa variables o funciones de bloques anteriores de la página. Ejecútalos primero, en orden.';
    return txt;
  }

  function prepararPython() {
    document.querySelectorAll('.py').forEach((bloque, idx) => {
      const ta = bloque.querySelector('textarea');
      const original = ta.value.replace(/^\n/, '').replace(/\s+$/, '');
      ta.value = original;
      ta.spellcheck = false;
      const ajustar = () => { ta.rows = Math.min(ta.value.split('\n').length + 1, 34); };
      ajustar(); ta.addEventListener('input', ajustar);

      const barra = document.createElement('div'); barra.className = 'barra';
      barra.innerHTML = `<span class="lbl">Python · ${bloque.dataset.titulo || 'bloque ' + (idx + 1)}</span>`;
      const bRun = document.createElement('button'); bRun.className = 'run'; bRun.textContent = '▶ Ejecutar';
      bRun.title = 'Ejecutar (Ctrl+Enter)';
      const bReset = document.createElement('button'); bReset.textContent = '↺'; bReset.title = 'Restaurar el código original';
      barra.append(bRun, bReset);
      bloque.prepend(barra);
      const salida = document.createElement('div'); salida.className = 'salida';
      const figs = document.createElement('div'); figs.className = 'figs';
      bloque.append(salida, figs);

      const escribir = (txt, cls) => {
        salida.classList.add('vis');
        const s = document.createElement('span'); if (cls) s.className = cls; s.textContent = txt;
        salida.appendChild(s);
      };
      const ejecutar = async () => {
        bRun.disabled = true; salida.textContent = ''; salida.classList.remove('vis'); figs.textContent = '';
        let info = null;
        const estado = (m) => { if (!info) { info = document.createElement('span'); info.className = 'info'; salida.appendChild(info); salida.classList.add('vis'); } info.textContent = m + '\n'; };
        try {
          const py = await cargarPython(estado);
          const codigo = ta.value;
          await py.loadPackagesFromImports(codigo, { messageCallback: (m) => { if (/Loading/.test(m)) estado('Cargando librerías…'); } });
          if (info) { info.remove(); info = null; }
          py.setStdout({ batched: (s) => escribir(s + '\n') });
          py.setStderr({ batched: (s) => escribir(s + '\n', 'err') });
          try {
            await py.runPythonAsync(codigo);
          } catch (e) {
            escribir(limpiarError(e.message) + '\n', 'err');
          }
          const imgs = py.runPython('_figuras()').toJs();
          imgs.forEach((b64) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; im.alt = 'Figura generada por el código'; figs.appendChild(im); });
          if (!salida.textContent.trim()) salida.classList.remove('vis');
        } catch (e) {
          if (info) info.remove();
          escribir(String(e.message || e) + '\n', 'err');
        } finally {
          bRun.disabled = false;
        }
      };
      bRun.addEventListener('click', ejecutar);
      bReset.addEventListener('click', () => { ta.value = original; ajustar(); });
      ta.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); ejecutar(); }
        if (e.key === 'Tab') {
          e.preventDefault();
          const i = ta.selectionStart; ta.setRangeText('    ', i, ta.selectionEnd, 'end');
        }
      });
    });
  }

  // ---------- Preguntas ----------
  function prepararQuizzes() {
    document.querySelectorAll('.quiz').forEach((q) => {
      const fb = document.createElement('div'); fb.className = 'fb'; q.appendChild(fb);
      q.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
        q.querySelectorAll('button').forEach((x) => x.classList.remove('ok', 'mal'));
        const bien = b.hasAttribute('data-ok');
        b.classList.add(bien ? 'ok' : 'mal');
        fb.textContent = (bien ? '✔ Correcto. ' : '✘ No exactamente. ') + (b.dataset.fb || '');
        fb.classList.add('vis');
      }));
    });
  }

  // ---------- Diseño de documentación: módulos a la izquierda, "En esta página" a la derecha ----------
  function armarTemario() {
    const wrap = document.querySelector('.wrap'); const toc = document.querySelector('nav.toc'); const T = window.TEMARIO;
    if (!wrap || !toc || !T || !T.modulos) return;
    const actual = decodeURIComponent(location.pathname.split('/').pop() || 'index.html');
    const esIndice = !T.modulos.some((m) => m.archivo === actual);
    // Izquierda: todos los módulos, con el actual resaltado
    const izq = document.createElement('nav'); izq.className = 'lista-modulos'; izq.setAttribute('aria-label', 'Módulos del curso');
    const det = document.createElement('details');
    const sum = document.createElement('summary'); sum.textContent = 'Módulos del curso'; det.append(sum);
    const cab = document.createElement('a'); cab.className = 'curso'; cab.href = 'index.html'; cab.textContent = T.curso; det.append(cab);
    const ol = document.createElement('ol');
    const item = (href, txt, activo) => {
      const li = document.createElement('li'); const a = document.createElement('a'); a.href = href; a.textContent = txt;
      if (activo) { a.className = 'actual'; a.setAttribute('aria-current', 'page'); }
      li.append(a); ol.append(li);
    };
    item('index.html', 'Presentación y temario', esIndice);
    T.modulos.forEach((m) => item(m.archivo, m.titulo, m.archivo === actual));
    det.append(ol); izq.append(det); wrap.prepend(izq);
    // En pantallas pequeñas la lista de módulos se pliega en un menú
    const ancho = matchMedia('(min-width: 761px)');
    const ajustar = () => { det.open = ancho.matches; };
    ajustar(); ancho.addEventListener('change', ajustar);
    // Derecha: las secciones de esta página
    [...toc.querySelectorAll(':scope > .volver, :scope > .sub')].forEach((e) => e.parentNode.removeChild(e));
    let tit = toc.querySelector(':scope > .titulo');
    if (!tit) { tit = document.createElement('div'); tit.className = 'titulo'; toc.prepend(tit); }
    tit.textContent = 'En esta página';
    toc.setAttribute('aria-label', 'En esta página');
    const act = izq.querySelector('a.actual');
    if (act) izq.scrollTop = Math.max(0, act.offsetTop - izq.clientHeight / 2);
  }

  // ---------- Nota discreta sobre posibles errores ----------
  function avisoErrores() {
    const m = document.querySelector('main'); if (!m) return;
    const p = document.createElement('p'); p.className = 'aviso-errores';
    const asunto = encodeURIComponent('Error en el curso: ' + document.title);
    p.innerHTML = 'Este material puede contener errores. Si encuentras alguno, te agradezco que me escribas a '
      + '<a href="mailto:keiner.ruizm@gmail.com?subject=' + asunto + '">keiner.ruizm@gmail.com</a>.';
    m.append(p);
  }

  // ---------- Índice lateral activo ----------
  function prepararIndice() {
    const enlaces = [...document.querySelectorAll('nav.toc a[href^="#"]')];
    if (!enlaces.length || !('IntersectionObserver' in window)) return;
    const mapa = new Map(enlaces.map((a) => [a.getAttribute('href').slice(1), a]));
    const obs = new IntersectionObserver((ents) => {
      ents.forEach((en) => {
        if (en.isIntersecting) {
          enlaces.forEach((a) => a.classList.remove('activo'));
          const a = mapa.get(en.target.id); if (a) a.classList.add('activo');
        }
      });
    }, { rootMargin: '0px 0px -75% 0px' });
    mapa.forEach((_, id) => { const el = document.getElementById(id); if (el) obs.observe(el); });
  }

  // ---------- Graf: gráficas simples en canvas ----------
  const css = (v) => getComputedStyle(raiz).getPropertyValue(v).trim();
  function colores() {
    const osc = raiz.dataset.theme === 'dark';
    return {
      fg: css('--fg'), muted: css('--muted'), line: css('--line'), bg: css('--bg'),
      serie: osc ? ['#8fcbe0', '#f0a36b', '#a9d18e', '#c9a0dc', '#bbbbbb'] : ['#1f5f7a', '#c4692f', '#6b8e23', '#8e5ea2', '#7a7a7a'],
    };
  }
  function ticks(a, b, n) {
    const paso0 = (b - a) / Math.max(n, 1);
    const p = Math.pow(10, Math.floor(Math.log10(paso0)));
    const paso = [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= paso0) || paso0;
    const out = [];
    for (let v = Math.ceil(a / paso) * paso; v <= b + paso * 1e-9; v += paso) out.push(Math.abs(v) < paso * 1e-9 ? 0 : v);
    return out;
  }
  const fmt = (v) => (Math.abs(v) >= 1000 || (Math.abs(v) < 0.01 && v !== 0) ? v.toExponential(0) : +v.toPrecision(4) + '');

  /* graf(canvas, series, opc)
     series: [{x:[], y:[], color: índice o css, ancho, guiones:[..], puntos: radio, barras: true}]
     opc: {xlim:[a,b], ylim:[a,b], xlab, ylab, logy, logx} */
  function graf(cv, series, opc = {}) {
    const dpr = window.devicePixelRatio || 1;
    const W = cv.clientWidth || cv.width, H = Math.round(W * (opc.aspecto || 0.42));
    cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const col = colores();
    c.clearRect(0, 0, W, H);
    const m = { l: 56, r: 12, t: 10, b: 38 };
    const tx = opc.logx ? Math.log10 : (v) => v, ty = opc.logy ? Math.log10 : (v) => v;
    let xs = [], ys = [];
    series.forEach((s) => { xs = xs.concat(s.x); ys = ys.concat(s.y); });
    const fin = (a) => a.filter((v) => Number.isFinite(v) && (!opc.logy || v > 0));
    let [x0, x1] = opc.xlim || [Math.min(...fin(xs)), Math.max(...fin(xs))];
    let [y0, y1] = opc.ylim || [Math.min(...fin(ys)), Math.max(...fin(ys))];
    if (!opc.ylim && !opc.logy) { const d = (y1 - y0) || 1; y0 -= d * 0.06; y1 += d * 0.06; }
    const X0 = tx(x0), X1 = tx(x1), Y0 = ty(y0), Y1 = ty(y1);
    const px = (v) => m.l + (tx(v) - X0) / ((X1 - X0) || 1) * (W - m.l - m.r);
    const py = (v) => H - m.b - (ty(v) - Y0) / ((Y1 - Y0) || 1) * (H - m.t - m.b);
    c.font = '11px ' + css('--sans'); c.lineWidth = 1;
    // cuadrícula y ejes
    const tk = (a, b, log) => (log ? ticks(Math.floor(Math.log10(a)), Math.ceil(Math.log10(b)), 6).map((e) => Math.pow(10, Math.round(e))) : ticks(a, b, 6));
    c.strokeStyle = col.line; c.fillStyle = col.muted;
    tk(x0, x1, opc.logx).forEach((v) => { if (v < x0 || v > x1) return; const X = px(v); c.beginPath(); c.moveTo(X, m.t); c.lineTo(X, H - m.b); c.stroke(); c.textAlign = 'center'; c.fillText(fmt(v), X, H - m.b + 14); });
    tk(y0, y1, opc.logy).forEach((v) => { if (v < y0 || v > y1) return; const Y = py(v); c.beginPath(); c.moveTo(m.l, Y); c.lineTo(W - m.r, Y); c.stroke(); c.textAlign = 'right'; c.fillText(fmt(v), m.l - 6, Y + 4); });
    c.strokeStyle = col.muted; c.beginPath(); c.moveTo(m.l, m.t); c.lineTo(m.l, H - m.b); c.lineTo(W - m.r, H - m.b); c.stroke();
    if (opc.xlab) { c.textAlign = 'center'; c.fillText(opc.xlab, m.l + (W - m.l - m.r) / 2, H - 6); }
    if (opc.ylab) { c.save(); c.translate(12, m.t + (H - m.t - m.b) / 2); c.rotate(-Math.PI / 2); c.textAlign = 'center'; c.fillText(opc.ylab, 0, 0); c.restore(); }
    // series
    c.save(); c.beginPath(); c.rect(m.l, m.t, W - m.l - m.r, H - m.t - m.b); c.clip();
    series.forEach((s, i) => {
      const color = typeof s.color === 'string' ? s.color : col.serie[(s.color ?? i) % col.serie.length];
      c.strokeStyle = color; c.fillStyle = color; c.lineWidth = s.ancho || 1.6; c.setLineDash(s.guiones || []);
      if (s.barras) {
        const w = s.anchoBarra || (s.x.length > 1 ? Math.abs(s.x[1] - s.x[0]) : 1);
        c.globalAlpha = s.alfa ?? 0.35;
        s.x.forEach((x, k) => { const a = px(x - w / 2), b = px(x + w / 2); c.fillRect(a, py(s.y[k]), b - a - 1, py(y0 < 0 ? 0 : y0) - py(s.y[k])); });
        c.globalAlpha = 1;
      } else if (!s.soloPuntos) {
        c.beginPath(); let abierto = false;
        s.x.forEach((x, k) => { const y = s.y[k]; if (!Number.isFinite(y) || (opc.logy && y <= 0)) { abierto = false; return; } abierto ? c.lineTo(px(x), py(y)) : c.moveTo(px(x), py(y)); abierto = true; });
        c.stroke();
      }
      if (s.puntos) s.x.forEach((x, k) => { c.beginPath(); c.arc(px(x), py(s.y[k]), s.puntos, 0, 2 * Math.PI); c.fill(); });
      c.setLineDash([]);
    });
    c.restore();
    // rótulos sueltos: opc.textos = [{x, y, t}]
    (opc.textos || []).forEach((o) => { c.font = '10px ' + css('--sans'); c.fillStyle = col.fg; c.textAlign = 'center'; c.fillText(o.t, px(o.x), py(o.y)); });
    c.font = '11px ' + css('--sans');
    // leyenda
    const ley = series.filter((s) => s.nombre);
    if (ley.length) {
      c.textAlign = 'left'; let yy = m.t + 12;
      ley.forEach((s) => {
        const i = series.indexOf(s);
        const color = typeof s.color === 'string' ? s.color : col.serie[(s.color ?? i) % col.serie.length];
        c.fillStyle = color; c.fillRect(W - m.r - 150, yy - 7, 14, 3);
        c.fillStyle = col.fg; c.fillText(s.nombre, W - m.r - 130, yy - 3); yy += 15;
      });
    }
  }

  // Generador de números aleatorios reproducible (para las demos)
  function azar(semilla = 1) {
    let s = semilla >>> 0;
    const u = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const n = () => { let a = 0, b = 0; while (a === 0) a = u(); b = u(); return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * b); };
    return { u, n };
  }

  window.Curso = { graf, azar, colores };
})();
