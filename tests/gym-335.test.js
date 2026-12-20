// Pruebas de la 3.35 (gym): buscador por palabras, recomendaciones por músculo, volumen bien contado,
// progresión según el tipo de ejercicio, descarga si te estancas y editar sin perder el calentamiento
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');

function loadApp() {
    const store = {};
    const noop = () => { };
    const el = new Proxy({}, { get: (t, k) => k === 'classList' ? { add: noop, remove: noop, toggle: noop, contains: () => false } : (k === 'style' || k === 'dataset') ? {} : noop });
    const ctx = {
        console, Intl, Date, Math, JSON, Promise, setTimeout, clearTimeout, setInterval, clearInterval, Map, Set,
        window: { addEventListener: noop }, navigator: {}, location: { protocol: 'file:', hostname: '', search: '' },
        matchMedia: () => ({ matches: false }),
        localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
        document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener: noop, createElement: () => el, body: { style: {} } },
    };
    vm.createContext(ctx);
    for (const f of ['data/lang-en', 'data/foods-en', 'i18n', 'core', 'data/foods', 'data/foods-marcas', 'data/exercises', 'calc', 'analytics', 'progress', 'engine', 'parser', 'insights', 'gym', 'diary', 'profiles', 'dashboard', 'plans', 'kitchen', 'coach', 'app']) {
        vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8'), ctx, { filename: f + '.js' });
    }
    const run = code => vm.runInContext(code, ctx);
    run('toast = () => {}; toastUndo = () => {}; renderGym = () => {}; renderDashboard = () => {};');
    const json = code => JSON.parse(run(`JSON.stringify(${code})`));
    return { run, json, store };
}
const W = (id, d, sets, name = id) => ({ id: Date.parse(d), d, t: 'Día', ex: [{ id, name, sets }] });

test('Buscador: «press banca», «bench» y los de casa se encuentran', () => {
    const { json } = loadApp();
    const top = q => json(`EX.map(e => ({ id: e.id, s: exMatch(e, norm('${q}')) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s).map(x => x.id)`);
    assert.equal(top('press banca')[0], 'banca');
    assert.ok(top('bench').includes('banca'));
    assert.ok(top('flexiones pica').includes('pica'));          // solo de casa (eq «b»): antes no salía nunca
    assert.ok(top('pullover').includes('pullover'));
    assert.equal(top('zzzz').length, 0);
});

test('Volumen: «Isquios y glúteos» es un grupo, no dos inventados', () => {
    const { run, json } = loadApp();
    assert.deepEqual(json("gruposSec('Isquios y glúteos')"), ['Isquios y glúteos']);
    assert.deepEqual(json("gruposSec('Hombros y tríceps')"), ['Hombros', 'Tríceps']);
    const hoy = run('todayISO()');
    run(`state.workouts = [${JSON.stringify(W('zancada', hoy, [{ kg: 20, reps: 10 }, { kg: 20, reps: 10 }]))}]`);
    const V = json('Object.fromEntries(volumenSemana().map(v => [v.g, v.n]))');
    assert.equal(V['Cuádriceps'], 2);
    assert.equal(V['Isquios y glúteos'], 1);                    // secundario: media serie por serie
    assert.equal(V['Isquios'], undefined);
});

test('Recomendados: salen primero los músculos que faltan (nadie se queda sin tríceps)', () => {
    const { run, json } = loadApp();
    run("state.workouts = []; state.gym = { myDays: 1, plan: [{ name: 'Empuje', ex: [{ id: 'banca', n: 'Press de banca con barra', s: [] }] }] }; gymDay = 0;");
    const g = json("recomendados(EX.filter(e => e.eq.includes('g') && e.id !== 'banca'), curDay()).map(e => e.group)");
    assert.ok(g.length >= 5 && g.length <= 6);
    assert.ok(g.includes('Tríceps') || g.length === 6);
    assert.notEqual(g[0], 'Pecho');                              // el pecho ya está en el día
    assert.equal(new Set(g).size, g.length);                     // sin duplicados
});

test('Progresión: rango y salto de peso según el ejercicio', () => {
    const { run, json } = loadApp();
    assert.deepEqual(json("rangoReps({ id: 'banca' })"), [8, 12]);
    const gem = run("(EX.find(e => e.group === 'Gemelos') || {}).id");
    assert.deepEqual(json(`rangoReps({ id: '${gem}' })`), [12, 20]);
    assert.equal(run("saltoKg(60, { id: 'banca' })"), 2.5);      // press de 60 kg: +2,5 (5 kg sería un 8 %)
    assert.equal(run("saltoKg(100, { id: 'sq_barra' })"), 5);    // sentadilla pesada: +5
    assert.equal(run("saltoKg(12, { id: 'banca' })"), 2);
    // Banca 60 × 12 → toca subir: 62,5 × 8
    run(`state.workouts = [${JSON.stringify(W('banca', '2026-12-01', [{ kg: 60, reps: 12 }]))}]`);
    const o = json("objetivoHoy({ id: 'banca', name: 'Press de banca con barra' })");
    assert.equal(o.kg, 62.5); assert.equal(o.reps, 8);
});

test('Estancado 3 entrenos: descarga del 10 % (y el calentamiento no cuenta)', () => {
    const { run, json } = loadApp();
    const ws = [['2026-12-01', 80, 8], ['2026-12-03', 80, 8], ['2026-12-05', 77.5, 8], ['2026-12-08', 80, 7]]
        .map(([d, kg, reps]) => W('banca', d, [{ kg: 100, reps: 3, w: 1 }, { kg, reps }]));
    run(`state.workouts = ${JSON.stringify(ws)}`);
    assert.equal(run("estancado({ id: 'banca' })"), true);
    const o = json("objetivoHoy({ id: 'banca', name: 'Press de banca con barra' })");
    assert.equal(o.descarga, true); assert.equal(o.kg, 72.5);
    // Con una mejora en el último, ya no
    run("state.workouts[3].ex[0].sets[1] = { kg: 82.5, reps: 8 }");
    assert.equal(run("estancado({ id: 'banca' })"), false);
});

test('1RM estimado (Epley) limitado a 12 repeticiones', () => {
    const { run } = loadApp();
    assert.equal(Math.round(run('e1rm({ kg: 100, reps: 5 })') * 10) / 10, 116.7);
    assert.equal(run('e1rm({ kg: 50, reps: 30 })'), run('e1rm({ kg: 50, reps: 12 })'));
    assert.equal(run('e1rm({ kg: 0, reps: 20 })'), 0);
});

test('Editar un entreno conserva el calentamiento y el RIR', () => {
    const { run, json } = loadApp();
    run(`state.workouts = [${JSON.stringify(W('banca', '2026-12-01', [{ kg: 40, reps: 10, w: 1 }, { kg: 80, reps: 8, rir: 2 }]))}]`);
    run(`document.querySelector = sel => { const m = sel.match(/data-w="(\\d+)-(\\d+)-(\\w+)"/); const s = state.workouts[0].ex[+m[1]].sets[+m[2]]; return { value: String(m[3] === 'kg' ? s.kg : s.reps) }; }; closeSheet = () => {};`);
    run('saveWorkoutEdit(state.workouts[0].id)');
    const s = json('state.workouts[0].ex[0].sets');
    assert.equal(s[0].w, 1); assert.equal(s[1].rir, 2);
});

test('Copias semanales: semana ISO correcta', () => {
    const { run } = loadApp();
    assert.equal(run("semanaISO(new Date(2026, 11, 20))"), '2026-W51');
    assert.equal(run("semanaISO(new Date(2027, 0, 1))"), '2026-W53');
    assert.equal(run("semanaISO(new Date(2026, 0, 1))"), '2026-W01');
});

test('Series por músculo: los grupos pequeños tienen su propio rango', () => {
    const { json } = loadApp();
    assert.deepEqual(json("rangoSeries('Pecho')"), [10, 20]);
    assert.deepEqual(json("rangoSeries('Antebrazo')"), [4, 10]);
    assert.deepEqual(json("rangoSeries('Gemelos')"), [8, 16]);
});
