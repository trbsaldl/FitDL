// 3.33 · Tanda v10: lo que pidió Ángel — NAPOLITANAS de todos los tipos y la PANADERÍA y BOLLERÍA de LIDL.
// Igual que la v9: los MÁS escaneados en España, por familias. Además, búsquedas por palabra para las
// napolitanas (jamón y queso, crema, chocolate…) que Open Food Facts no siempre pone en la misma categoría.
// Uso: node tools/marcas/off_fetch10.js            → cache_off/v10_<grupo>_p<N>.json
//      node tools/marcas/off_fetch10.js lidl_bolleria → solo ese grupo
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, 'cache_off'); if (!fs.existsSync(dir)) fs.mkdirSync(dir);
const FIELDS = 'code,product_name,product_name_es,brands,brands_tags,nutriments,nutrition_data_per,quantity,serving_size,serving_quantity,unique_scans_n,countries_tags,categories_tags';
const UA = 'FitDL-tools/1.0 (https://github.com/trbsaldl/FitDL)';
const sleep = ms => new Promise(r => setTimeout(r, ms));

// [nombre, parámetros, nº de páginas de 100, tipo] · tipo 'v2' = filtros por etiqueta · 'texto' = búsqueda por palabra
const GRUPOS = [
    // ----- Lidl (marca «Lidl» y sus panaderías) -----
    ['lidl_bolleria', 'brands_tags=lidl&categories_tags_en=viennoiseries', 2, 'v2'],
    ['lidl_pasteles', 'brands_tags=lidl&categories_tags_en=pastries', 2, 'v2'],
    ['lidl_croissants', 'brands_tags=lidl&categories_tags_en=croissants', 1, 'v2'],
    ['lidl_dulces', 'brands_tags=lidl&categories_tags_en=sweet-pastries-and-pies', 1, 'v2'],
    ['lidl_panes', 'brands_tags=lidl&categories_tags_en=breads', 2, 'v2'],
    ['lidl_bollos', 'brands_tags=lidl&categories_tags_en=buns', 1, 'v2'],
    ['lidl_donuts', 'brands_tags=lidl&categories_tags_en=doughnuts', 1, 'v2'],
    ['lidl_magdalenas', 'brands_tags=lidl&categories_tags_en=muffins', 1, 'v2'],
    ['lidl_bizcochos', 'brands_tags=lidl&categories_tags_en=cakes', 1, 'v2'],
    // Casi ningún producto de Lidl trae categoría en Open Food Facts: todos los de España y luego off_build10.js se queda con la bollería y el pan
    ['lidl_todo', 'brands_tags=lidl', 6, 'v2'],
    ['lidl_texto_napolitana', 'lidl napolitana', 1, 'texto'],
    ['lidl_texto_croissant', 'lidl croissant', 1, 'texto'],
    // ----- Bollería de cualquier marca -----
    ['bolleria', 'categories_tags_en=viennoiseries', 3, 'v2'],
    // ----- Napolitanas, caracolas, palmeras… por palabra (vendidas en España) -----
    ['napolitana', 'napolitana', 2, 'texto'],
    ['napolitanas', 'napolitanas', 2, 'texto'],
    ['caracola', 'caracola', 1, 'texto'],
    ['palmera', 'palmera chocolate', 1, 'texto'],
    ['cuerno', 'cuerno crema', 1, 'texto'],
    ['trenza', 'trenza hojaldre', 1, 'texto'],
    ['berlina', 'berlina', 1, 'texto'],
];

const url = (params, n, tipo) => tipo === 'texto'
    ? `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(params)}&search_simple=1&action=process&json=1&tagtype_0=countries&tag_contains_0=contains&tag_0=spain&sort_by=unique_scans_n&page_size=100&page=${n}&fields=${FIELDS}`
    : `https://world.openfoodfacts.org/api/v2/search?${params}&countries_tags_en=spain&sort_by=unique_scans_n&page_size=100&page=${n}&fields=${FIELDS}`;

async function pagina(params, n, tipo) {
    for (let intento = 1; intento <= 4; intento++) {
        try {
            const r = await fetch(url(params, n, tipo), { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(45000) });
            const t = await r.text();
            if (t.trim().startsWith('{')) return JSON.parse(t).products || [];
            console.log(`  página ${n}: el servidor no respondió bien (intento ${intento})`);
        } catch (e) { console.log(`  página ${n}: ${e.message} (intento ${intento})`); }
        await sleep(15000 * intento);
    }
    return null;
}

(async () => {
    const soloGrupo = process.argv[2];
    for (const [nombre, params, paginas, tipo] of GRUPOS) {
        if (soloGrupo && soloGrupo !== nombre) continue;
        console.log(`\n== ${nombre} ==`);
        for (let n = 1; n <= paginas; n++) {
            const destino = path.join(dir, `v10_${nombre}_p${n}.json`);
            if (fs.existsSync(destino)) { console.log(`  página ${n}: ya estaba`); continue; }
            const p = await pagina(params, n, tipo);
            if (!p) { console.log(`  página ${n} sin datos: sigo`); continue; }
            fs.writeFileSync(destino, JSON.stringify(p));
            console.log(`  página ${n}: ${p.length} productos`);
            if (p.length < 100) break; // no hay más
            await sleep(7000);
        }
    }
    const fich = fs.readdirSync(dir).filter(f => f.startsWith('v10_'));
    const total = fich.reduce((a, f) => a + JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).length, 0);
    console.log(`\nGuardado: ${total} productos en ${fich.length} archivos cache_off/v10_*`);
})();
