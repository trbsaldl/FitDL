// 3.37 · Ideas de las mejores apps de calorías y de gym, hechas a la manera de FitDL:
// calculadora de discos, calentamiento automático, descanso que recuerda cada ejercicio,
// recientes de cada comida, copiar el día de ayer y copiar una comida al día siguiente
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
    run('toast = () => {}; toastUndo = () => {}; renderGym = () => {}; renderDashboard = () => {}; renderDiary = () => {};');
    const json = code => JSON.parse(run(`JSON.stringify(${code})`));
    return { run, json };
}

test('Discos: 100 kg con barra de 20 → 25 + 15 por lado; lo que no sale exacto avisa del más cercano', () => {
    const { json } = loadApp();
    assert.deepEqual(json('discosPara(100, 20)'), { lado: [25, 15], real: 100 });
    assert.deepEqual(json('discosPara(62.5, 20)'), { lado: [20, 1.25], real: 62.5 });
    assert.deepEqual(json('discosPara(20, 20)'), { lado: [], real: 20 });
    assert.equal(json('discosPara(61, 20)').real, 60);           // 61 kg no se puede: 60
    assert.deepEqual(json('discosPara(40, 15)').lado, [10, 2.5]); // barra de 15 kg
});

test('Calentamiento: sube por pasos, nunca llega al peso de trabajo y con barra empieza con la barra vacía', () => {
    const { json } = loadApp();
    const c = json('calentamientoPara(100, true)');
    assert.deepEqual(c.map(x => x.kg), [20, 50, 70, 85]);
    assert.ok(c.every(x => x.kg < 100) && c[0].r > c[c.length - 1].r, 'menos repeticiones cuanto más pesa');
    assert.deepEqual(json('calentamientoPara(30, false)').map(x => x.kg), [15, 22.5]);
    assert.deepEqual(json('calentamientoPara(12, false)').map(x => x.kg), [6]);
    assert.ok(json('calentamientoPara(40, true)').every(x => x.kg < 40));
});

test('Calentamiento: se añade delante, marcado como calentamiento, y no se duplica', () => {
    const { run, json } = loadApp();
    run("state.workouts = []; state.gym = { myDays: 1, plan: [{ name: 'Pierna', ex: [{ id: 'sq_barra', n: 'Sentadilla con barra', s: [{ kg: 100, r: 5 }, { kg: 100, r: 5 }] }] }] }; gymDay = 0;");
    run('addCalentamiento(0)');
    const s = json('curDay().ex[0].s');
    assert.equal(s.length, 6);
    assert.deepEqual(s.slice(0, 4).map(x => x.t), ['warm', 'warm', 'warm', 'warm']);
    assert.deepEqual(s.slice(4).map(x => x.kg), [100, 100], 'las series de trabajo siguen igual');
    run('addCalentamiento(0)');
    assert.equal(json('curDay().ex[0].s.length'), 6, 'no se duplica');
});

test('Descanso: según el ejercicio (con barra más), y si lo cambias con ±15 ese ejercicio lo recuerda', () => {
    const { run, json } = loadApp();
    run("state.gym = { myDays: 1, plan: [] }; gymDay = 0;");
    assert.equal(json("descansoDe({ id: 'sq_barra' })"), 150);
    assert.equal(json("descansoDe({ id: 'prensa' })"), 120);
    assert.equal(json("descansoDe({ id: 'curl_polea' })"), 90);   // aislamiento
    assert.equal(json("descansoDe({ id: 'elev_lat' })"), 60);     // laterales, gemelos, core…
    // Barra de descanso de mentira: restAdd guarda el tiempo para ese ejercicio
    run(`(() => { const bar = { dataset: { end: String(Date.now() + 150000), total: '150', ex: 'sq_barra' }, classList: { contains: () => false } };
        document.getElementById = id => id === 'rest-bar' ? bar : null; restAdd(30); })()`);
    assert.equal(json("descansoDe({ id: 'sq_barra' })"), 180);
    assert.equal(json("descansoDe({ id: 'banca' })"), 150, 'los demás no cambian');
});

test('Diario: los recientes de esa comida salen primero', () => {
    const { run, json } = loadApp();
    const hoy = run('todayISO()');
    const [a, b] = json("FOODS.filter(f => !f.brand).slice(0, 2).map(f => f.id)");
    run(`state.diary = { '${hoy}': [{ id: 'e1', fid: '${a}', slot: 'B', name: 'a', kcal: 1 }, { id: 'e2', fid: '${b}', slot: 'L', name: 'b', kcal: 1 }] };`);
    assert.equal(json("recentFoods('B')[0].id"), a);
    assert.equal(json("recentFoods('L')[0].id"), b);
    assert.equal(json('recentFoods().length'), 2);
});

test('Diario: copiar todo lo de ayer (solo si hoy está vacío) y copiar una comida al día siguiente', () => {
    const { run, json } = loadApp();
    const hoy = run('todayISO()'), ayer = run(`shiftISO('${hoy}', -1)`), man = run(`shiftISO('${hoy}', 1)`);
    run(`checkDayMoments = () => {}; checkAchievements = () => {}; diaryDate = '${hoy}';
        state.diary = { '${ayer}': [{ id: 'y1', slot: 'B', name: 'Café', kcal: 30 }, { id: 'y2', slot: 'L', name: 'Lentejas', kcal: 400 }] };`);
    run('copyDayFromYesterday()');
    assert.deepEqual(json(`state.diary['${hoy}'].map(e => e.name)`), ['Café', 'Lentejas']);
    assert.ok(json(`state.diary['${hoy}'].every(e => !['y1', 'y2'].includes(e.id))`), 'ids nuevos');
    run('copyDayFromYesterday()');
    assert.equal(json(`state.diary['${hoy}'].length`), 2, 'con el día ya apuntado no copia otra vez');
    run("copyMealToTomorrow('L')");
    assert.deepEqual(json(`state.diary['${man}'].map(e => e.name)`), ['Lentejas']);
});
