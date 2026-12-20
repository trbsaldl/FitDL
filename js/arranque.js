// FitDL · Arranque en dos tiempos (3.35.1)
// 1) El navegador pinta ya la portada, que viene escrita en index.html.
// 2) En cuanto se ha pintado, se carga el código de la app (la lista id="app-js" de index.html), en el mismo orden de siempre.
// Antes todo el JavaScript (~1 MB) se descargaba y ejecutaba ANTES del primer pintado: en un móvil la portada tardaba más en verse.
// Con la app instalada el código sale de la memoria del móvil (service worker), así que la espera es inapreciable.
'use strict';
(function () {
    // Con un perfil guardado, la bienvenida no se enseña ni un instante (init() quita la marca al pintar el panel)
    try {
        const p = JSON.parse(localStorage.getItem('nutridl_profiles') || 'null');
        if (p && p.current && p.list && p.list[p.current]) document.documentElement.classList.add('con-perfil');
    } catch (e) { }
    // El aviso «se puede instalar» del navegador puede llegar antes que el código de la app: se guarda para main.js
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.fitdlInstalar = e; }, { once: true });
    let srcs = [];
    try { srcs = JSON.parse(document.getElementById('app-js').textContent); } catch (e) { }
    // En español no hace falta el diccionario inglés (173 KB): se pide solo al cambiar de idioma (cargarIngles en i18n.js).
    // Misma regla que detectLang() en i18n.js; si no coincidiera, init() lo carga igualmente.
    let lang = '';
    try { lang = localStorage.getItem('nutridl_lang') || ''; } catch (e) { }
    if (lang !== 'es' && lang !== 'en') lang = String(navigator.language || 'es').slice(0, 2).toLowerCase() === 'en' ? 'en' : 'es';
    if (lang !== 'en') srcs = srcs.filter(src => !/lang-en\.js/.test(src));
    let hecho = false;
    const cargar = () => {
        if (hecho) return;
        hecho = true;
        // Se descargan todos a la vez…
        srcs.forEach(src => {
            const l = document.createElement('link');
            l.rel = 'preload'; l.as = 'script'; l.href = src;
            document.head.appendChild(l);
        });
        // …y se ejecutan de uno en uno, en el orden de la lista y con un respiro entre ellos:
        // así el móvil puede atender un toque entre script y script en vez de quedarse bloqueado de golpe.
        // Si uno fallara, se sigue con el siguiente (como pasaba con «defer»).
        let i = 0;
        const siguiente = () => {
            if (i >= srcs.length) return;
            const s = document.createElement('script');
            s.src = srcs[i++];
            s.async = false;
            s.onload = s.onerror = () => setTimeout(siguiente, 0);
            document.body.appendChild(s);
        };
        siguiente();
    };
    // Pestaña en segundo plano: no hay pintado que esperar
    if (document.hidden) { cargar(); return; }
    // Se espera al primer pintado real; si el navegador no lo avisa, como mucho 700 ms
    try {
        if (performance.getEntriesByName('first-contentful-paint').length) { cargar(); return; }
        new PerformanceObserver((lista, obs) => {
            if (lista.getEntriesByName('first-contentful-paint').length) { obs.disconnect(); setTimeout(cargar, 0); }
        }).observe({ type: 'paint', buffered: true });
    } catch (e) {
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => setTimeout(cargar, 0));
    }
    setTimeout(cargar, 700);
    document.addEventListener('visibilitychange', () => { if (document.hidden) cargar(); });
})();
