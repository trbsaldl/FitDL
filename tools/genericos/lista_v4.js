// Tanda 4 de genéricos (3.34, petición de Ángel 12-12): cortes de carne muy usados que faltaban.
// Cada uno con su ficha EXACTA del USDA FoodData Central · SR Legacy (dominio público). Solo añade, no toca nada.
// [id, nombre en la app, categoría, descripción USDA exacta, ración [g, singular, plural], flags]
module.exports = [
    ['res_entrecot_plancha', 'Entrecot / lomo alto a la plancha (sin grasa)', 'prot', 'Beef, rib, eye, small end (ribs 10-12), separable lean only, trimmed to 0" fat, choice, cooked, broiled', [200, 'filete', 'filetes'], 'M'],
    ['res_cadera_plancha', 'Cadera / punta de anca a la plancha', 'prot', 'Beef, top sirloin, steak, separable lean only, trimmed to 0" fat, all grades, cooked, broiled', [150, 'filete', 'filetes'], 'M'],
    ['res_redondo_magro', 'Redondo / babilla de ternera asado (sin grasa)', 'prot', 'Beef, round, eye of round roast, boneless, separable lean and fat, trimmed to 0" fat, all grades, cooked, roasted', [130, 'ración', 'raciones'], 'M'],
    ['cerdo_chuleta_lomo', 'Chuleta de lomo de cerdo a la plancha (sin grasa)', 'prot', 'Pork, fresh, loin, center loin (chops), bone-in, separable lean only, cooked, broiled', [150, 'chuleta', 'chuletas'], 'M'],
    ['pollo_alitas_asadas', 'Alitas de pollo asadas (con piel)', 'prot', 'Chicken, broilers or fryers, wing, meat and skin, cooked, roasted', [35, 'alita', 'alitas'], 'M'],
];
