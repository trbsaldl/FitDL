// 3.33: agua, aviso de copia de seguridad, menú para mañana y buscador (palabras de enlace, faltas, palabra exacta). Uso: npm test
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');

function loadApp() {
    const store = {}, noop = () => { };
    const el = new Proxy({}, { get: (t, k) => k === 'classList' ? { add: noop, remove: noop, toggle: noop, contains: () => false } : (k === 'style' || k === 'dataset') ? {} : noop });
    const ctx = {
        console, Intl, Date, Math, JSON, Promise, setTimeout, clearTimeout, setInterval, clearInterval, Map, Set,
        window: { addEventListener: noop }, navigator: {}, location: { protocol: 'file:', hostname: '', search: '' }, matchMedia: () => ({ matches: false }),
        localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
        document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener: noop, createElement: () => el, body: { style: {}, appendChild: noop } },
    };
    vm.createContext(ctx);
    for (const f of ['data/lang-en', 'data/foods-en', 'i18n', 'core', 'data/foods', 'data/foods-marcas', 'data/exercises', 'calc', 'analytics', 'progress', 'engine', 'parser', 'insights', 'gym', 'diary', 'profiles', 'dashboard', 'plans', 'kitchen', 'coach', 'app']) {
        vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8'), ctx, { filename: f + '.js' });
    }
    const run = code => vm.runInContext(code, ctx);
    run('toast = () => {}; renderMenuView = () => {}; renderDashboard = () => {}; renderDiary = () => {}; afterLog = () => {}; checkAchievements = () => {}; needPro = () => false;');
    run("Object.assign(state, { gender: 'male', age: 30, height: 178, weight: 78, activity: 1.55, calcOk: true }); compute();");
    return { run, store, json: code => JSON.parse(run(`JSON.stringify(${code})`)) };
}

test('Agua: los vasos suman y restan, nunca bajan de 0, y una copia con datos raros no rompe nada', () => {
    const { run, json } = loadApp();
    run('addWater(250); addWater(250); addWater(-250)');
    assert.equal(json('waterOn()'), 250);
    run('addWater(-250); addWater(-250)');
    assert.equal(json('waterOn()'), 0);
    const m = json(`mergeState({ water: { '2026-11-29': 1500, 'hola': 3, '2026-11-28': -5, '2026-11-27': 'x', '2026-11-26': 99999 } })`);
    assert.deepEqual(m.water, { '2026-11-29': 1500 });
    assert.deepEqual(json('mergeState({ water: [1, 2] }).water'), {});
});

test('Copia de seguridad: el aviso sale con 7 días apuntados y sin copia, y no sale tras guardarla ni al decir «Ahora no»', () => {
    const { run, json, store } = loadApp();
    run(`for (let i = 0; i < 8; i++) state.diary[shiftISO(todayISO(), -i)] = [{ id: 'x' + i, slot: 'L', name: 'Pollo', kcal: 300, p: 40, c: 0, f: 5 }];`);
    assert.equal(json('backupAgeDays()'), null);
    assert.equal(json('(dayMoment() || {}).k'), 'backup');
    store.nutridl_lastexport = json('shiftISO(todayISO(), -3)');
    assert.equal(json('backupAgeDays()'), 3);
    assert.notEqual(json('(dayMoment() || {}).k || null'), 'backup', 'copia reciente: no se pide otra');
    store.nutridl_lastexport = json('shiftISO(todayISO(), -20)');
    assert.equal(json('(dayMoment() || {}).k'), 'backup', 'copia vieja: se vuelve a ofrecer');
    run("momentSeen('backup')");
    assert.notEqual(json('(dayMoment() || {}).k || null'), 'backup', '«Ahora no» lo aparta 7 días');
});

test('Menú para mañana: se apunta en el diario de mañana y lo «Añadido» es de ese día', () => {
    const { run, json } = loadApp();
    run('genMenu(true)');
    const manana = json('shiftISO(todayISO(), 1)');
    assert.equal(json('state.menu.for'), manana);
    assert.equal(json('menuDay()'), manana);
    run('menuAdd(0)');
    assert.ok(json(`(state.diary['${manana}'] || []).length`) > 0, 'en el diario de mañana');
    assert.equal(json('(state.diary[todayISO()] || []).length'), 0, 'hoy no se toca');
    assert.deepEqual(json('state.menu.added'), [0]);
    run('genMenu()');
    assert.equal(json('menuDay()'), json('todayISO()'), 'el normal sigue siendo de hoy');
});

test('Buscador: «de», «con», «y» no son obligatorias; faltas y nombres de otros países; palabra exacta primero; sin resultados basura', () => {
    const { run } = loadApp();
    const first = q => run(`(searchFoods(${JSON.stringify(q)})[0] || {}).name || ''`);
    assert.match(first('napolitana de crema'), /napolitana/i);
    assert.match(first('palmera de chocolate'), /palmer/i);
    assert.match(first('croisant'), /croissant|cruas/i);
    assert.match(first('medialuna'), /croissant|cruas/i);
    assert.match(first('pain au chocolat'), /napolitana/i);
    assert.match(first('bola de berlin'), /berlina/i);
    assert.match(first('cafe con leche'), /^Café con leche/);
    assert.equal(run("searchFoods('ron con cola').filter(f => /galleta|croissant|captain/i.test(f.name)).length"), 0, '«cola» no sale dentro de «chocolate»');
});
