// 3.35.1 · Arranque en dos tiempos: la portada se pinta antes de cargar el código (js/arranque.js)
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const os = require('os');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const lista = () => JSON.parse(/<script type="application\/json" id="app-js">([\s\S]*?)<\/script>/.exec(html)[1]);

test('index.html: el código de la app está en la lista id="app-js", con versión, en orden y sin scripts sueltos que frenen el pintado', () => {
    const srcs = lista();
    assert.ok(srcs.length >= 20, 'faltan scripts en la lista');
    for (const s of srcs) {
        assert.match(s, /^js\/[\w/-]+\.js\?v=[0-9a-f]{10}$/, 'sin marca de versión: ' + s);
        assert.ok(fs.existsSync(path.join(root, s.split('?')[0])), 'no existe ' + s);
    }
    const pos = f => srcs.findIndex(s => s.startsWith(f));
    assert.ok(pos('js/i18n.js') < pos('js/core.js') && pos('js/core.js') < pos('js/data/foods.js'), 'orden de arranque roto');
    assert.strictEqual(srcs[srcs.length - 1].split('?')[0], 'js/main.js', 'main.js tiene que ser el último');
    const sueltos = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1].split('?')[0]);
    assert.deepStrictEqual(sueltos, ['js/arranque.js'], 'solo arranque.js va como <script src>');
});

// Ejecuta js/arranque.js con un documento de mentira y devuelve los scripts que pide
function arrancar({ idioma = null, navegador = 'es-ES', perfil = false, pintado = true } = {}) {
    const pedidos = [], precargas = [], clases = new Set();
    const store = { nutridl_lang: idioma, nutridl_profiles: perfil ? JSON.stringify({ current: 'a', list: { a: {} } }) : null };
    const ctx = {
        JSON, String, Array, setTimeout: fn => fn(), console,
        window: { addEventListener: () => { } },
        localStorage: { getItem: k => store[k] ?? null },
        navigator: { language: navegador },
        performance: { getEntriesByName: () => (pintado ? [{}] : []) },
        PerformanceObserver: function () { this.observe = () => { }; },
        requestAnimationFrame: fn => fn(),
        document: {
            hidden: false,
            documentElement: { classList: { add: c => clases.add(c) } },
            getElementById: () => ({ textContent: JSON.stringify(lista()) }),
            createElement: tag => ({ tag }),
            head: { appendChild: l => precargas.push(l.href.split('?')[0]) },
            // Al «cargar» un script se avisa al momento, como haría el navegador, y arranque.js pide el siguiente
            body: { appendChild: s => { pedidos.push({ src: s.src.split('?')[0], async: s.async }); if (s.onload) s.onload(); } },
            addEventListener: () => { },
        },
    };
    vm.createContext(ctx);
    vm.runInContext(fs.readFileSync(path.join(root, 'js', 'arranque.js'), 'utf8'), ctx);
    return { pedidos, precargas, clases };
}

test('arranque.js: en español no descarga el diccionario inglés; en inglés sí; todo en orden (async=false)', () => {
    const es = arrancar();
    assert.ok(es.pedidos.length >= 20);
    assert.ok(!es.pedidos.some(p => /lang-en\.js/.test(p.src)), 'en español no hace falta lang-en.js');
    assert.ok(es.pedidos.every(p => p.async === false), 'tienen que ejecutarse en orden');
    assert.strictEqual(es.pedidos[es.pedidos.length - 1].src, 'js/main.js');
    assert.deepStrictEqual(es.precargas, es.pedidos.map(p => p.src), 'todos se descargan a la vez, en el mismo orden');
    assert.ok(arrancar({ navegador: 'en-GB' }).pedidos.some(p => /lang-en\.js/.test(p.src)), 'navegador en inglés');
    assert.ok(arrancar({ idioma: 'en', navegador: 'es-ES' }).pedidos.some(p => /lang-en\.js/.test(p.src)), 'inglés elegido en la app');
    assert.ok(!arrancar({ idioma: 'es', navegador: 'en-US' }).pedidos.some(p => /lang-en\.js/.test(p.src)), 'español elegido en la app');
});

test('arranque.js: con perfil guardado marca la página para no enseñar la bienvenida; sin pintado aún, no carga hasta que toque', () => {
    assert.ok(arrancar({ perfil: true }).clases.has('con-perfil'));
    assert.ok(!arrancar().clases.has('con-perfil'));
    // setTimeout de mentira ejecuta al momento: aun sin aviso de pintado, el plan B (700 ms) carga la app
    assert.ok(arrancar({ pintado: false }).pedidos.length >= 20, 'el plan B tiene que cargar la app');
    assert.match(fs.readFileSync(path.join(root, 'css', 'app.css'), 'utf8'), /html\.con-perfil #landing \{ display: none; \}/);
    assert.match(fs.readFileSync(path.join(root, 'js', 'main.js'), 'utf8'), /classList\.remove\('con-perfil'\)/, 'init() tiene que quitar la marca');
});

test('Copia en un solo archivo (tools/bundle.js): lleva todo el código dentro y no depende de arranque.js', () => {
    const out = path.join(os.tmpdir(), 'fitdl-copia-prueba-' + process.pid + '.html');
    try {
        execFileSync(process.execPath, [path.join(root, 'tools', 'bundle.js'), out], { stdio: 'pipe' });
        const h = fs.readFileSync(out, 'utf8');
        assert.ok(!/<script src=/.test(h), 'la copia no puede pedir scripts sueltos');
        assert.ok(!/id="app-js"/.test(h), 'la lista ya no hace falta en la copia');
        assert.ok(h.includes('const LANG_EN = {'), 'la copia lleva el inglés');
        assert.ok(h.includes('function init()') && h.includes('const BRAND_FOODS = JSON.parse('), 'falta código en la copia');
    } finally { try { fs.unlinkSync(out); } catch (e) { } }
});

test('Ningún código de la app espera a «load» o «DOMContentLoaded» sin mirar si ya pasaron (el código entra después desde 3.36)', () => {
    // Fallo real que encontró la prueba de navegador: sin esto no se registraba el modo sin conexión
    for (const f of fs.readdirSync(path.join(root, 'js')).filter(x => x.endsWith('.js') && x !== 'arranque.js')) {
        const src = fs.readFileSync(path.join(root, 'js', f), 'utf8');
        for (const m of src.matchAll(/addEventListener\('(load|DOMContentLoaded)'/g)) {
            const antes = src.slice(Math.max(0, m.index - 200), m.index);
            assert.match(antes, /readyState/, `${f}: «${m[1]}» sin comprobar document.readyState`);
        }
    }
});
