// 3.34 · Carnes, arroces, pastas y cafés muy usados: que existan, que cuadren y que se encuentren con las palabras de la gente. Uso: npm test
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');

function loadApp() {
    const noop = () => { }, store = {};
    const el = new Proxy({}, { get: (t, k) => k === 'classList' ? { add: noop, remove: noop, toggle: noop, contains: () => false } : (k === 'style' || k === 'dataset') ? {} : noop });
    const ctx = { console, Intl, Date, Math, JSON, Promise, setTimeout, clearTimeout, setInterval, clearInterval,
        window: { addEventListener: noop }, navigator: {}, location: { protocol: 'file:', hostname: '', search: '' }, matchMedia: () => ({ matches: false }),
        localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
        document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener: noop, createElement: () => el, body: { style: {} } } };
    vm.createContext(ctx);
    for (const f of ['data/lang-en', 'data/foods-en', 'i18n', 'core', 'data/foods', 'data/foods-marcas', 'data/exercises', 'calc', 'analytics', 'progress', 'engine', 'parser', 'insights', 'gym', 'diary', 'profiles']) {
        vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8'), ctx, { filename: f + '.js' });
    }
    return code => vm.runInContext(code, ctx);
}

test('3.34: los alimentos nuevos existen, tienen inglés y ración razonable, y no repiten ficha del USDA', () => {
    const run = loadApp();
    const ids = ['u_res_entrecot_plancha', 'u_res_cadera_plancha', 'u_cerdo_chuleta_lomo', 'u_pollo_jamoncito_sin', 'u_arroz_frito_pollo',
        'u_arroz_coco', 'u_macarrones_queso', 'u_raviolis_carne', 'u_tortellini_queso_nata', 'u_cafe_latte', 'u_cafe_moca', 'u_avena_colombiana'];
    for (const id of ids) {
        const f = run(`FOODS.find(x => x.id === ${JSON.stringify(id)})`);
        assert.ok(f, id + ' no está');
        assert.ok(run(`FOOD_EN[${JSON.stringify(id)}]`), id + ' sin nombre en inglés');
        assert.ok(f.serv && f.serv[0] > 0 && f.serv[0] <= 400, id + ' con ración rara');
        assert.ok(f.p + f.f + f.c <= 100, id + ' con macros imposibles');
    }
    // Ninguno de los nuevos repite la ficha del USDA de otro genérico (ya pasó con el solomillo de cerdo)
    for (const id of ids) {
        const n = run(`(() => { const f = FOODS.find(x => x.id === ${JSON.stringify(id)}); return f.fdc ? FOODS.filter(x => !x.brand && x.fdc === f.fdc).length : 1; })()`);
        assert.equal(n, 1, id + ' repite la ficha del USDA de otro alimento');
    }
});

test('3.34: el buscador entiende cómo lo escribe la gente (mocha, arroz chino, mac and cheese, bife, iced coffee)', () => {
    const run = loadApp();
    const first = q => run(`(searchFoods(${JSON.stringify(q)})[0] || {}).name || ''`);
    assert.match(first('mocha'), /moca/i);
    assert.match(first('mocca'), /moca/i);
    assert.match(first('latte'), /latte/i);
    assert.match(first('arroz chino'), /^Arroz frito/);
    assert.match(first('mac and cheese'), /^Macarrones con queso/);
    assert.match(first('iced coffee'), /hielo/);
    assert.match(first('bife'), /ternera|lomo alto|entrecot/i);
    assert.match(first('jamoncito'), /^Jamoncito de pollo/);
    assert.match(first('punta de anca'), /punta de anca/);
    assert.match(first('cappuccino'), /^Capuchino/);
});

test('Los avisos (errores, «Añadido», «Deshacer») quedan por encima de todas las ventanas: asistente, buscador, hojas', () => {
    const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
    const z = cls => { const m = /z-\[(\d+)\]/.exec(cls || ''); return m ? +m[1] : 0; };
    const toast = /<div id="toast"[^>]*class="([^"]+)"/.exec(html);
    assert.ok(toast, 'no encuentro el aviso');
    const capas = [...html.matchAll(/<div id="([\w-]+)"[^>]*class="([^"]*\bfixed inset-0[^"]*)"/g)].map(m => [m[1], z(m[2])]);
    assert.ok(capas.length >= 5, 'no encuentro las ventanas');
    for (const [id, zi] of capas) assert.ok(z(toast[1]) > zi, `el aviso (z ${z(toast[1])}) queda debajo de #${id} (z ${zi})`);
});

test('Buscador: sin resultados raros por trozos de marcas («cava» ≠ Cavada, «gulas» ≠ Gullón) y lo básico primero', () => {
    const run = loadApp();
    const names = q => run(`searchFoods(${JSON.stringify(q)}).slice(0, 5).map(f => f.name + ' ' + (f.brand || ''))`);
    assert.ok(!names('cava').some(n => /Cavada/.test(n)), 'cava encuentra la marca Loidi y Cavada');
    assert.ok(!names('gulas').some(n => /Gull[oó]n/.test(n)), 'gulas encuentra Gullón');
    assert.match(names('arroz')[0], /^Arroz blanco/);
    assert.ok(names('bebida proteica').length > 0, 'bebida proteica no encuentra nada');
    assert.ok(names('hacendado').length > 0 && names('hacen').length > 0, 'la marca entera o empezada (5+ letras) se sigue encontrando');
});

test('Marcas 3.34: barritas por pieza, cereales por bol, sin nombres en portugués ni fichas imposibles', () => {
    const v11 = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'tools', 'marcas', 'marcas_v11.json'), 'utf8'));
    assert.ok(v11.length > 0, 'marcas_v11.json vacío');
    const n = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    for (const m of v11) {
        const l = n(m.label);
        if (/\bbarrit/.test(l)) assert.ok(m.serv[1] === 'barrita' && m.serv[0] >= 15 && m.serv[0] <= 90, `${m.label}: ración ${m.serv}`);
        if (/^(copos|muesli|granola|cereales)\b/.test(l)) assert.ok(m.serv[0] <= 60, `${m.label}: ración de cereales de ${m.serv[0]} g`);
        assert.ok(!/\b(com|cereais|integrais|aveia)\b/.test(l), `${m.label}: nombre en portugués`);
        assert.ok(Math.abs(4 * m.p + 4 * m.c + 9 * m.f + 2 * m.fib - m.kcal) <= Math.max(12, m.kcal * 0.12) + 2, `${m.label}: kcal que no cuadran`);
        assert.ok(!/\b(con|de|y)$/i.test(m.label), `${m.label}: nombre cortado`);
    }
});

test('Colombia 3.34: buñuelo, aguapanela, kumis, Pony Malta y arepas de marca se encuentran', () => {
    const run = loadApp();
    const first = q => run(`(searchFoods(${JSON.stringify(q)})[0] || {}).name || ''`);
    assert.match(first('buñuelo'), /Buñuelo/);
    assert.match(first('bueñuelo'), /Buñuelo/, 'la falta «bueñuelo» también encuentra buñuelos');
    assert.ok(!run('FOODS.some(f => /[Cc]éréales/.test(f.name))'), 'nombres en francés («Céréales»)');
    assert.match(first('aguapanela'), /Panela/);
    assert.match(first('kumis'), /Kumis/);
    assert.match(first('pony malta'), /Pony Malta/);
    assert.match(first('arepa'), /Arepa/);
});
