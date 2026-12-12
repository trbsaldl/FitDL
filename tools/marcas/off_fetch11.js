// 3.34 · Tanda v11: lo que pidió Ángel (12-12) — productos de TODOS los supermercados (Mercadona, Lidl, Aldi, Dia,
// Carrefour, Alcampo, Eroski, Consum, Ahorramás…) en barritas, bollería y napolitanas, cereales y bebidas proteicas;
// y productos COLOMBIANOS de marca (buñuelos, panela, malta, kumis, avena, café…) que no están en el USDA.
// Los grupos colombianos buscan en Colombia (5.º campo = país); el resto, lo vendido en España.
// Uso: node tools/marcas/off_fetch11.js            → cache_off/v11_<grupo>_p<N>.json
//      node tools/marcas/off_fetch11.js <grupo>    → solo ese grupo
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, 'cache_off'); if (!fs.existsSync(dir)) fs.mkdirSync(dir);
const FIELDS = 'code,product_name,product_name_es,brands,brands_tags,nutriments,nutrition_data_per,quantity,serving_size,serving_quantity,unique_scans_n,countries_tags,categories_tags';
const UA = 'FitDL-tools/1.0 (https://github.com/trbsaldl/FitDL)';
const sleep = ms => new Promise(r => setTimeout(r, ms));

// [nombre, parámetros, nº de páginas de 100, tipo] · tipo 'v2' = filtros por etiqueta · 'texto' = búsqueda por palabra
const GRUPOS = [
    // ----- Supermercados: cada categoría por cadena (marca blanca) -----
    ['hacendado_barritas', 'brands_tags=hacendado&categories_tags_en=cereal-bars', 1, 'v2'],
    ['hacendado_proteinbar', 'brands_tags=hacendado&categories_tags_en=protein-bars', 1, 'v2'],
    ['hacendado_bolleria', 'brands_tags=hacendado&categories_tags_en=viennoiseries', 1, 'v2'],
    ['hacendado_cereales', 'brands_tags=hacendado&categories_tags_en=breakfast-cereals', 1, 'v2'],
    ['hacendado_proteicas', 'brands_tags=hacendado&categories_tags_en=protein-drinks', 1, 'v2'],
    ['hacendado_batidos', 'brands_tags=hacendado&categories_tags_en=milkshakes', 1, 'v2'],
    ['lidl_barritas', 'brands_tags=lidl&categories_tags_en=cereal-bars', 1, 'v2'],
    ['lidl_proteinbar', 'brands_tags=lidl&categories_tags_en=protein-bars', 1, 'v2'],
    ['lidl_bolleria', 'brands_tags=lidl&categories_tags_en=viennoiseries', 1, 'v2'],
    ['lidl_cereales', 'brands_tags=lidl&categories_tags_en=breakfast-cereals', 1, 'v2'],
    ['lidl_proteicas', 'brands_tags=lidl&categories_tags_en=protein-drinks', 1, 'v2'],
    ['lidl_batidos', 'brands_tags=lidl&categories_tags_en=milkshakes', 1, 'v2'],
    ['aldi_barritas', 'brands_tags=aldi&categories_tags_en=cereal-bars', 1, 'v2'],
    ['aldi_proteinbar', 'brands_tags=aldi&categories_tags_en=protein-bars', 1, 'v2'],
    ['aldi_bolleria', 'brands_tags=aldi&categories_tags_en=viennoiseries', 1, 'v2'],
    ['aldi_cereales', 'brands_tags=aldi&categories_tags_en=breakfast-cereals', 1, 'v2'],
    ['aldi_proteicas', 'brands_tags=aldi&categories_tags_en=protein-drinks', 1, 'v2'],
    ['aldi_batidos', 'brands_tags=aldi&categories_tags_en=milkshakes', 1, 'v2'],
    ['dia_barritas', 'brands_tags=dia&categories_tags_en=cereal-bars', 1, 'v2'],
    ['dia_proteinbar', 'brands_tags=dia&categories_tags_en=protein-bars', 1, 'v2'],
    ['dia_bolleria', 'brands_tags=dia&categories_tags_en=viennoiseries', 1, 'v2'],
    ['dia_cereales', 'brands_tags=dia&categories_tags_en=breakfast-cereals', 1, 'v2'],
    ['dia_proteicas', 'brands_tags=dia&categories_tags_en=protein-drinks', 1, 'v2'],
    ['dia_batidos', 'brands_tags=dia&categories_tags_en=milkshakes', 1, 'v2'],
    ['carrefour_barritas', 'brands_tags=carrefour&categories_tags_en=cereal-bars', 1, 'v2'],
    ['carrefour_proteinbar', 'brands_tags=carrefour&categories_tags_en=protein-bars', 1, 'v2'],
    ['carrefour_bolleria', 'brands_tags=carrefour&categories_tags_en=viennoiseries', 1, 'v2'],
    ['carrefour_cereales', 'brands_tags=carrefour&categories_tags_en=breakfast-cereals', 1, 'v2'],
    ['carrefour_proteicas', 'brands_tags=carrefour&categories_tags_en=protein-drinks', 1, 'v2'],
    ['carrefour_batidos', 'brands_tags=carrefour&categories_tags_en=milkshakes', 1, 'v2'],
    ['alcampo_barritas', 'brands_tags=alcampo&categories_tags_en=cereal-bars', 1, 'v2'],
    ['alcampo_proteinbar', 'brands_tags=alcampo&categories_tags_en=protein-bars', 1, 'v2'],
    ['alcampo_bolleria', 'brands_tags=alcampo&categories_tags_en=viennoiseries', 1, 'v2'],
    ['alcampo_cereales', 'brands_tags=alcampo&categories_tags_en=breakfast-cereals', 1, 'v2'],
    ['alcampo_proteicas', 'brands_tags=alcampo&categories_tags_en=protein-drinks', 1, 'v2'],
    ['alcampo_batidos', 'brands_tags=alcampo&categories_tags_en=milkshakes', 1, 'v2'],
    ['auchan_barritas', 'brands_tags=auchan&categories_tags_en=cereal-bars', 1, 'v2'],
    ['auchan_proteinbar', 'brands_tags=auchan&categories_tags_en=protein-bars', 1, 'v2'],
    ['auchan_bolleria', 'brands_tags=auchan&categories_tags_en=viennoiseries', 1, 'v2'],
    ['auchan_cereales', 'brands_tags=auchan&categories_tags_en=breakfast-cereals', 1, 'v2'],
    ['auchan_proteicas', 'brands_tags=auchan&categories_tags_en=protein-drinks', 1, 'v2'],
    ['auchan_batidos', 'brands_tags=auchan&categories_tags_en=milkshakes', 1, 'v2'],
    ['eroski_barritas', 'brands_tags=eroski&categories_tags_en=cereal-bars', 1, 'v2'],
    ['eroski_proteinbar', 'brands_tags=eroski&categories_tags_en=protein-bars', 1, 'v2'],
    ['eroski_bolleria', 'brands_tags=eroski&categories_tags_en=viennoiseries', 1, 'v2'],
    ['eroski_cereales', 'brands_tags=eroski&categories_tags_en=breakfast-cereals', 1, 'v2'],
    ['eroski_proteicas', 'brands_tags=eroski&categories_tags_en=protein-drinks', 1, 'v2'],
    ['eroski_batidos', 'brands_tags=eroski&categories_tags_en=milkshakes', 1, 'v2'],
    ['consum_barritas', 'brands_tags=consum&categories_tags_en=cereal-bars', 1, 'v2'],
    ['consum_proteinbar', 'brands_tags=consum&categories_tags_en=protein-bars', 1, 'v2'],
    ['consum_bolleria', 'brands_tags=consum&categories_tags_en=viennoiseries', 1, 'v2'],
    ['consum_cereales', 'brands_tags=consum&categories_tags_en=breakfast-cereals', 1, 'v2'],
    ['consum_proteicas', 'brands_tags=consum&categories_tags_en=protein-drinks', 1, 'v2'],
    ['consum_batidos', 'brands_tags=consum&categories_tags_en=milkshakes', 1, 'v2'],
    ['ahorramas_barritas', 'brands_tags=ahorramas&categories_tags_en=cereal-bars', 1, 'v2'],
    ['ahorramas_proteinbar', 'brands_tags=ahorramas&categories_tags_en=protein-bars', 1, 'v2'],
    ['ahorramas_bolleria', 'brands_tags=ahorramas&categories_tags_en=viennoiseries', 1, 'v2'],
    ['ahorramas_cereales', 'brands_tags=ahorramas&categories_tags_en=breakfast-cereals', 1, 'v2'],
    ['ahorramas_proteicas', 'brands_tags=ahorramas&categories_tags_en=protein-drinks', 1, 'v2'],
    ['ahorramas_batidos', 'brands_tags=ahorramas&categories_tags_en=milkshakes', 1, 'v2'],
    // ----- Cualquier marca vendida en España -----
    ['todas_barritas', 'categories_tags_en=cereal-bars', 3, 'v2'],
    ['todas_proteinbar', 'categories_tags_en=protein-bars', 2, 'v2'],
    ['todas_cereales', 'categories_tags_en=breakfast-cereals', 3, 'v2'],
    ['todas_proteicas', 'categories_tags_en=protein-drinks', 2, 'v2'],
    ['todas_batidos', 'categories_tags_en=milkshakes', 1, 'v2'],
    ['todas_bolleria', 'categories_tags_en=viennoiseries', 2, 'v2'],
    ['texto_barrita_proteica', 'barrita proteica', 1, 'texto'],
    ['texto_barrita_cereales', 'barrita cereales', 1, 'texto'],
    ['texto_napolitana_chocolate', 'napolitana chocolate', 1, 'texto'],
    ['texto_napolitana_crema', 'napolitana crema', 1, 'texto'],
    ['texto_batido_proteinas', 'batido proteinas', 1, 'texto'],
    ['texto_bebida_proteica', 'bebida proteica', 1, 'texto'],
    ['texto_cereales_chocolate', 'cereales chocolate', 1, 'texto'],
    ['texto_copos_de_avena', 'copos de avena', 1, 'texto'],
    // ----- Colombia (productos de marca colombianos) -----
    ['co_bunuelo', 'buñuelo', 1, 'texto', 'colombia'],
    ['co_panela', 'panela', 1, 'texto', 'colombia'],
    ['co_pony_malta', 'pony malta', 1, 'texto', 'colombia'],
    ['co_malta', 'malta', 1, 'texto', 'colombia'],
    ['co_kumis', 'kumis', 1, 'texto', 'colombia'],
    ['co_avena_alpina', 'avena alpina', 1, 'texto', 'colombia'],
    ['co_colombiana_gaseosa', 'colombiana gaseosa', 1, 'texto', 'colombia'],
    ['co_cafe_colombiano', 'cafe colombiano', 1, 'texto', 'colombia'],
    ['co_arepa', 'arepa', 1, 'texto', 'colombia'],
    ['co_pandebono', 'pandebono', 1, 'texto', 'colombia'],
    ['co_natilla', 'natilla', 1, 'texto', 'colombia'],
    ['co_chocolate_de_mesa', 'chocolate de mesa', 1, 'texto', 'colombia'],
    ['co_bocadillo_veleno', 'bocadillo veleño', 1, 'texto', 'colombia'],
    ['co_arequipe', 'arequipe', 1, 'texto', 'colombia'],
    ['co_galletas_festival', 'galletas festival', 1, 'texto', 'colombia'],
    ['co_milo', 'milo', 1, 'texto', 'colombia'],
];

const url = (params, n, tipo, pais = 'spain') => tipo === 'texto'
    ? `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(params)}&search_simple=1&action=process&json=1&tagtype_0=countries&tag_contains_0=contains&tag_0=${pais}&sort_by=unique_scans_n&page_size=100&page=${n}&fields=${FIELDS}`
    : `https://world.openfoodfacts.org/api/v2/search?${params}&countries_tags_en=${pais}&sort_by=unique_scans_n&page_size=100&page=${n}&fields=${FIELDS}`;

async function pagina(params, n, tipo, pais) {
    for (let intento = 1; intento <= 4; intento++) {
        try {
            const r = await fetch(url(params, n, tipo, pais), { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(45000) });
            const t = await r.text();
            if (t.trim().startsWith('{')) return JSON.parse(t).products || [];
            console.log(`  página ${n}: el servidor no respondió bien (intento ${intento})`);
        } catch (e) { console.log(`  página ${n}: ${e.message} (intento ${intento})`); }
        await sleep(30000 * intento); // 503 = «demasiadas búsquedas»: esperar más cada vez
    }
    return null;
}

(async () => {
    const soloGrupo = process.argv[2];
    for (const [nombre, params, paginas, tipo, pais] of GRUPOS) {
        if (soloGrupo && soloGrupo !== nombre) continue;
        console.log(`\n== ${nombre} ==`);
        for (let n = 1; n <= paginas; n++) {
            const destino = path.join(dir, `v11_${nombre}_p${n}.json`);
            if (fs.existsSync(destino)) { console.log(`  página ${n}: ya estaba`); continue; }
            const p = await pagina(params, n, tipo, pais);
            if (!p) { console.log(`  página ${n} sin datos: sigo`); continue; }
            fs.writeFileSync(destino, JSON.stringify(p));
            console.log(`  página ${n}: ${p.length} productos`);
            if (p.length < 100) break; // no hay más
            await sleep(12000);
        }
        await sleep(12000); // Open Food Facts deja ~10 búsquedas por minuto: mejor 5
    }
    const fich = fs.readdirSync(dir).filter(f => f.startsWith('v11_'));
    const total = fich.reduce((a, f) => a + JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).length, 0);
    console.log(`\nGuardado: ${total} productos en ${fich.length} archivos cache_off/v11_*`);
})();
