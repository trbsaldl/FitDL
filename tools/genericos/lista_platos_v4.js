// Tanda 4 (3.34, petición de Ángel 12-12) · Pollo, arroces, pastas y cafés muy usados con su ficha EXACTA de USDA FNDDS (dominio público).
// [id, nombre en la app, categoría, descripción FNDDS exacta, [ración singular, plural], flags] · ración = «Quantity not specified» de FNDDS, salvo los cafés y bebidas (taza o vaso de aquí).
// Fuera a propósito: buñuelo colombiano (el «fritter» del USDA es otra cosa) y panela/aguapanela (no están): vienen de marcas colombianas (tanda v11).
module.exports = [
    // ---------- Pollo ----------
    ['pollo_jamoncito_sin', 'Jamoncito de pollo asado (sin piel)', 'prot', 'Chicken drumstick, baked, broiled, or roasted, skin not eaten, from raw', ['jamoncito', 'jamoncitos'], 'M'],
    ['pollo_jamoncito_con', 'Jamoncito de pollo asado (con piel)', 'prot', 'Chicken drumstick, baked, broiled, or roasted, skin eaten, from raw', ['jamoncito', 'jamoncitos'], 'M'],
    ['pollo_contramuslo_asado', 'Contramuslo de pollo asado (sin piel)', 'prot', 'Chicken thigh, baked, broiled, or roasted, skin not eaten, from raw', ['contramuslo', 'contramuslos'], 'M'],
    // ---------- Arroces ----------
    ['arroz_frito_pollo', 'Arroz frito con pollo', 'platos', 'Rice, fried, with chicken', ['plato', 'platos'], 'M'],
    ['arroz_frito_gambas', 'Arroz frito con gambas', 'platos', 'Rice, fried, with shrimp', ['plato', 'platos'], 'P'],
    ['arroz_frito_solo', 'Arroz frito (sin carne)', 'platos', 'Rice, fried, meatless', ['plato', 'platos'], 'V'],
    ['arroz_coco', 'Arroz con coco', 'platos', 'Rice, cooked with coconut milk', ['plato', 'platos'], 'N'],
    ['arroz_verduras_soja', 'Arroz con verduras y salsa de soja', 'platos', 'Rice, white, with vegetables, soy-based sauce, NS as to fat', ['plato', 'platos'], 'N'],
    ['arroz_pilaf', 'Arroz pilaf', 'platos', 'Rice pilaf', ['plato', 'platos'], 'V'],
    ['arroz_carne_picada', 'Arroz con carne picada', 'platos', 'Spanish rice with ground beef', ['plato', 'platos'], 'M'],
    ['cuscus_cocido', 'Cuscús cocido', 'hc', 'Couscous, plain, cooked', ['ración', 'raciones'], 'N G'],
    // ---------- Pastas ----------
    ['pasta_tomate_casera', 'Espaguetis con tomate (caseros)', 'platos', 'Pasta with tomato-based sauce, home recipe', ['plato', 'platos'], 'V G'],
    ['macarrones_queso', 'Macarrones con queso', 'platos', 'Macaroni or noodles with cheese', ['plato', 'platos'], 'V G L'],
    ['lasana_verduras', 'Lasaña de verduras', 'platos', 'Lasagna, meatless, with vegetables', ['ración', 'raciones'], 'V G L'],
    ['raviolis_carne', 'Raviolis de carne con tomate', 'platos', 'Ravioli, meat-filled, with tomato sauce or meat sauce', ['plato', 'platos'], 'M G L'],
    ['raviolis_queso', 'Raviolis de queso (sin salsa)', 'platos', 'Ravioli, cheese-filled, no sauce', ['plato', 'platos'], 'V G L'],
    ['tortellini_queso_nata', 'Tortellini de queso con nata', 'platos', 'Tortellini, cheese-filled, with cream sauce', ['plato', 'platos'], 'V G L'],
    ['tortellini_carne_tomate', 'Tortellini de carne con tomate', 'platos', 'Tortellini, meat-filled, with tomato sauce', ['plato', 'platos'], 'M G L'],
    ['pasta_atun_bechamel', 'Pasta con atún y bechamel (al horno)', 'platos', 'Tuna noodle casserole with cream or white sauce', ['plato', 'platos'], 'P G L'],
    // ---------- Cafés ----------
    ['cafe_latte', 'Café latte', 'bebida', 'Coffee, Latte', [250, 'taza', 'tazas'], 'V L ml'],
    ['cafe_latte_desnatada', 'Café latte con leche desnatada', 'bebida', 'Coffee, Latte, nonfat', [250, 'taza', 'tazas'], 'V L ml'],
    ['cafe_latte_vegetal', 'Café latte con bebida vegetal (avena, soja…)', 'bebida', 'Coffee, Latte, with non-dairy milk', [250, 'taza', 'tazas'], 'N ml'],
    ['cafe_latte_sirope', 'Café latte con sirope', 'bebida', 'Coffee, Latte, flavored', [250, 'taza', 'tazas'], 'V L ml'],
    ['cafe_moca', 'Café moca', 'bebida', 'Coffee, Cafe Mocha', [250, 'taza', 'tazas'], 'V L ml'],
    ['cafe_latte_hielo', 'Café con leche con hielo (iced latte)', 'bebida', 'Coffee, Iced Latte', [350, 'vaso', 'vasos'], 'V L ml'],
    ['cafe_frappe_moca', 'Café frappé de moca', 'bebida', 'Frozen mocha coffee drink', [350, 'vaso', 'vasos'], 'V L ml'],
    ['cafe_frio_envasado', 'Café frío con leche y azúcar (lata o botella)', 'bebida', 'Iced Coffee, pre-lightened and pre-sweetened', [250, 'lata o botella', 'latas o botellas'], 'V L ml'],
    // ---------- Colombia ----------
    ['avena_colombiana', 'Avena (bebida colombiana) / atole de avena', 'bebida', 'Atole de avena', [250, 'vaso', 'vasos'], 'V L G ml'],
];
