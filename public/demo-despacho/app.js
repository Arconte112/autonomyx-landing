/* DEMO para el sitio de AUTONOMYX: copia de la app Despacho real (ax_despacho_app/static/app/app.js)
 * que corre contra un servidor simulado (servidor-demo.js), con una distribuidora ficticia.
 * Cambios respecto a la app real, todos marcados con «DEMO»: nombre de la empresa, rutas de imágenes,
 * la hoja de códigos y la cámara abren la hoja de la página, sin service worker, sesión ya iniciada
 * y ganchos para que la página lea el estado y mande escaneos. */
/* App Despacho (teléfono). Las mismas pantallas que el despacho del ERP (Despacho de hoy, Preparar, Cargar,
 * Cierre, Escaneos) y lo necesario para trabajar sin señal: bajar el trabajo de hoy, cola, sincronización y
 * diferencias. Todo escaneo se valida aquí con lo bajado (validador.js), se guarda en la cola y sube al ERP,
 * que lo vuelve a validar. */
(function () {
    "use strict";
    const V = window.AxValidador;
    const DEMO = window.AXD_DEMO || {}; // DEMO
    const API = "/despacho/api/";
    const KEY_GAP_MS = 300;
    const AVISO_OK_MS = 3000;
    const AVISO_RECHAZO_MS = 6000;
    const SYNC_MS = 30000;
    const esIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

    // ---------------------------------------------------------------- utilidades
    const $app = document.getElementById("app");
    const $cam = document.getElementById("cam");
    const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
    }));
    const p2 = (n) => String(n).padStart(2, "0");
    function horaTxt(d) {
        d = d || new Date();
        let h = d.getHours();
        const ap = h >= 12 ? "pm" : "am";
        h = h % 12 || 12;
        return p2(d.getDate()) + "/" + p2(d.getMonth() + 1) + " " + p2(h) + ":" + p2(d.getMinutes()) + " " + ap;
    }
    function hora(iso) {
        if (!iso) return "";
        const d = new Date(iso);
        let h = d.getHours();
        const ap = h >= 12 ? "p. m." : "a. m.";
        h = h % 12 || 12;
        return h + ":" + p2(d.getMinutes()) + " " + ap;
    }
    const clone = (o) => JSON.parse(JSON.stringify(o));
    const ICON = {
        enter: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M19.5 5v7.5H6M10 8.5l-4 4 4 4"/></svg>',
        cam: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M3.5 8V4.5H8M16 4.5h4.5V8M20.5 16v3.5H16M8 19.5H3.5V16"/><path d="M7.5 8.5v7M10.5 8.5v7M13.5 8.5v7M16.5 8.5v7"/></svg>',
        check: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
        clock: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
        down: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/></svg>',
        chev: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M9.5 6l6 6-6 6"/></svg>',
        search: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>',
        okbig: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/></svg>',
    };

    let audioCtx = null;
    function beep(ok) {
        try {
            audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
            const tones = ok ? [[1046, 0, 0.09]] : [[220, 0, 0.16], [180, 0.2, 0.16], [150, 0.4, 0.22]];
            for (const [freq, start, dur] of tones) {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = ok ? "sine" : "square";
                osc.frequency.value = freq;
                gain.gain.value = ok ? 0.18 : 0.12;
                osc.connect(gain).connect(audioCtx.destination);
                const t = audioCtx.currentTime + start;
                osc.start(t);
                osc.stop(t + dur);
            }
        } catch (e) {
            // sin audio: queda el color y la vibración
        }
        if (navigator.vibrate) {
            navigator.vibrate(ok ? 60 : [220, 90, 220, 90, 220]);
        }
    }

    // ---------------------------------------------------------------- almacenamiento (IndexedDB + copia de la cola)
    let dbp = null;
    function idb() {
        if (!dbp) {
            dbp = new Promise((resolve, reject) => {
                const r = indexedDB.open(DEMO.db || "axd", 1); // DEMO: una base por visita
                r.onupgradeneeded = () => {
                    const db = r.result;
                    if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta");
                    if (!db.objectStoreNames.contains("paquetes")) db.createObjectStore("paquetes");
                    if (!db.objectStoreNames.contains("eventos")) db.createObjectStore("eventos", { keyPath: "uuid" });
                };
                r.onsuccess = () => resolve(r.result);
                r.onerror = () => reject(r.error);
            });
        }
        return dbp;
    }
    async function tx(store, mode, fn) {
        const db = await idb();
        return new Promise((resolve, reject) => {
            const t = db.transaction(store, mode);
            const out = fn(t.objectStore(store));
            t.oncomplete = () => resolve(out && "result" in out ? out.result : undefined);
            t.onerror = () => reject(t.error);
        });
    }
    const metaGet = (k) => tx("meta", "readonly", (s) => s.get(k));
    const metaSet = (k, v) => tx("meta", "readwrite", (s) => s.put(v, k));

    // Copia de lo que falta por subir en localStorage: Safari puede perder IndexedDB.
    function copiaCola() {
        try {
            localStorage.setItem(DEMO.cola || "axd_cola", JSON.stringify(S.eventos.filter((e) => e.estado === "cola")));
        } catch (e) {
            // lleno: queda IndexedDB
        }
    }

    // ---------------------------------------------------------------- estado
    const S = {
        vista: "inicio", tel: null, usuario: null, login: null,
        hoy: null, paquetes: {}, eventos: [], seq: 0,
        lote: null, tab: "prep", activo: null,
        msg: null, ok: null, flash: null, manual: "", sheet: null,
        conn: navigator.onLine ? "on" : "off", sinSenalDesde: null, ultimoIntento: null, sincronizando: false,
        necesitaEntrar: false, error: null, aviso: null, resultadoSync: null, ultimaSync: null,
        filtros: { hoy: true, rechazados: false, sin: false }, agrupar: "despacho", buscar: "",
        bajando: false, listo: null, entrando: false,
    };

    function pendientes() {
        return S.eventos.filter((e) => e.estado === "cola").length;
    }

    // ---------------------------------------------------------------- red
    async function api(path, opts) {
        opts = opts || {};
        const headers = Object.assign({
            "X-Despacho-Telefono": S.tel.uuid,
            "X-Despacho-Nombre": encodeURIComponent(S.tel.nombre || "Teléfono"),
            "X-Despacho-Pendientes": String(pendientes()),
        }, opts.body ? { "Content-Type": "application/json" } : {});
        let r;
        const ctl = new AbortController();
        const t = setTimeout(() => ctl.abort(), opts.timeout || 15000);
        try {
            r = await fetch(API + path, { method: opts.body ? "POST" : "GET", headers, credentials: "same-origin", body: opts.body ? JSON.stringify(opts.body) : undefined, signal: ctl.signal, cache: "no-store" });
        } catch (e) {
            clearTimeout(t);
            sinSenal();
            const err = new Error("Sin señal");
            err.red = true;
            throw err;
        }
        clearTimeout(t);
        let data = null;
        try {
            data = await r.json();
        } catch (e) {
            data = null;
        }
        if (!data) {
            // Un proxy o un portal sin JSON: se trata como sin señal.
            sinSenal();
            const err = new Error("Sin señal");
            err.red = true;
            throw err;
        }
        conSenal();
        if (r.status === 401) {
            S.necesitaEntrar = true;
            const err = new Error(data.error || "Entre con su cuenta.");
            err.entrar = true;
            throw err;
        }
        if (!r.ok) {
            const err = new Error(data.error || "No se pudo.");
            err.status = r.status;
            throw err;
        }
        S.necesitaEntrar = false;
        return data;
    }
    function sinSenal() {
        if (S.conn !== "off") {
            S.conn = "off";
            S.sinSenalDesde = S.sinSenalDesde || new Date().toISOString();
            render();
        }
    }
    function conSenal() {
        if (S.conn === "off") {
            S.conn = "on";
            S.sinSenalDesde = null;
            render();
            setTimeout(sincronizar, 50);
        }
    }

    // ---------------------------------------------------------------- paquete efectivo: lo bajado + lo hecho aquí
    function efectivo(loteId) {
        const base = S.paquetes[loteId];
        if (!base) return null;
        const paq = clone(base);
        const desde = base._bajado_local || "";
        for (const e of S.eventos) {
            if (e.datos.lote_id !== loteId) continue;
            const vivo = e.estado === "cola" || e.estado === "rechazado" || (e.enviado_en && e.enviado_en > desde);
            if (vivo) V.aplicar(paq, e.datos, S.usuario);
        }
        return paq;
    }

    function conteo(paq) {
        const cl = paq.clientes;
        const conBultos = cl.filter((c) => c.prep === "hecho" && c.bultos);
        return { prep: cl.filter((c) => c.prep !== "pendiente").length, total: cl.length, cargados: conBultos.filter((c) => c.cargado).length, aCargar: conBultos.length };
    }

    // ---------------------------------------------------------------- arranque
    async function iniciar() {
        let tel = await metaGet("telefono");
        if (!tel) {
            tel = { uuid: uuid(), nombre: nombreTelefono() };
            await metaSet("telefono", tel);
        }
        S.tel = tel;
        const ses = (await metaGet("sesion")) || {};
        S.usuario = ses.usuario || null;
        S.login = ses.login || null;
        if (!S.usuario) { S.usuario = DEMO.usuario; S.login = DEMO.login; } // DEMO: sesión ya iniciada
        S.hoy = (await metaGet("hoy")) || null;
        S.ultimaSync = (await metaGet("ultima_sync")) || null;
        const paqs = await tx("paquetes", "readonly", (s) => s.getAll());
        for (const p of paqs || []) S.paquetes[p.lote.id] = p;
        await cargarEventos();
        // Recupera lo que Safari pudiera haber perdido de IndexedDB.
        try {
            const copia = JSON.parse(localStorage.getItem(DEMO.cola || "axd_cola") || "[]");
            const ids = new Set(S.eventos.map((e) => e.uuid));
            const perdidos = copia.filter((e) => !ids.has(e.uuid));
            if (perdidos.length) {
                await tx("eventos", "readwrite", (s) => perdidos.forEach((e) => s.put(e)));
                await cargarEventos();
            }
        } catch (e) {
            // copia ilegible
        }
        S.seq = S.eventos.reduce((m, e) => Math.max(m, e.seq || 0), 0);
        S.vista = S.usuario ? "hoy" : "entrar";
        render();
        if (navigator.storage && navigator.storage.persist) {
            navigator.storage.persist().catch(() => null);
        }
        if (S.usuario) {
            await refrescarHoy();
            await sincronizar();
        }
        setInterval(() => sincronizar(), SYNC_MS);
    }

    async function cargarEventos() {
        const evs = (await tx("eventos", "readonly", (s) => s.getAll())) || [];
        // Se guardan dos días; lo que no subió no se borra nunca.
        const limite = new Date(Date.now() - 2 * 86400000).toISOString();
        const viejos = evs.filter((e) => e.estado !== "cola" && e.estado !== "rechazado" && e.datos.hecho_en < limite);
        if (viejos.length) {
            await tx("eventos", "readwrite", (s) => viejos.forEach((e) => s.delete(e.uuid)));
        }
        S.eventos = evs.filter((e) => !viejos.includes(e)).sort((a, b) => a.seq - b.seq);
        copiaCola();
    }

    function nombreTelefono() {
        const ua = navigator.userAgent;
        const so = /Android/.test(ua) ? "Android" : esIOS ? "iPhone" : /Windows/.test(ua) ? "Windows" : /Mac/.test(ua) ? "Mac" : "Teléfono";
        const nav = /CriOS|Chrome/.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : /Firefox/.test(ua) ? "Firefox" : "";
        return so + (nav ? " · " + nav : "");
    }

    async function refrescarHoy() {
        try {
            const hoy = await api("hoy");
            S.hoy = hoy;
            S.usuario = hoy.usuario;
            await metaSet("hoy", hoy);
            await metaSet("sesion", { usuario: hoy.usuario, login: hoy.login });
            // Si la oficina cambió algo, se baja la versión nueva de lo que ya estaba bajado.
            for (const id of Object.keys(S.paquetes)) {
                if (!hoy.despachos.find((d) => String(d.id) === String(id))) continue;
                await bajarPaquete(parseInt(id), true);
            }
            render();
        } catch (e) {
            if (e.entrar) render();
        }
    }

    async function bajarPaquete(loteId, soloSiCambio) {
        const actual = S.paquetes[loteId];
        const q = "paquete?lote=" + loteId + (soloSiCambio && actual ? "&version=" + encodeURIComponent(actual.version) : "");
        const p = await api(q, { timeout: 30000 });
        const ahora = new Date().toISOString();
        if (p.sin_cambios) {
            actual._bajado_local = ahora;
            actual.bajado_en = p.bajado_en;
            await tx("paquetes", "readwrite", (s) => s.put(actual, loteId));
            return actual;
        }
        const cambio = actual && actual.version !== p.version && soloSiCambio;
        p._bajado_local = ahora;
        S.paquetes[loteId] = p;
        await tx("paquetes", "readwrite", (s) => s.put(p, loteId));
        if (cambio && S.lote === loteId && pendientes() === 0) {
            S.aviso = "Se bajó la versión nueva de " + p.lote.ruta + ".";
        }
        return p;
    }

    async function bajarTodo() {
        if (!S.hoy || S.bajando) return;
        S.bajando = true;
        S.error = null;
        render();
        try {
            const abiertos = S.hoy.despachos.filter((d) => !d.cerrado);
            for (const d of abiertos) {
                await bajarPaquete(d.id, false);
            }
            const ps = abiertos.map((d) => S.paquetes[d.id]).filter(Boolean);
            const p0 = ps[0];
            const camiones = p0 ? new Set(Object.values(p0.bultos).map((b) => b.batch_id)).size : 0;
            S.listo = {
                despachos: abiertos.map((d) => d.ruta), codigos: p0 ? Object.keys(p0.productos).length + Object.keys(p0.empaques).length : 0,
                lotes: p0 ? Object.keys(p0.lotes).length : 0, camiones, hora: new Date().toISOString(),
            };
            S.vista = "listo";
        } catch (e) {
            S.error = e.red ? "Sin señal: bajar el trabajo necesita señal. Inténtelo cerca del Wi-Fi." : e.message;
        } finally {
            S.bajando = false;
            render();
        }
    }

    // ---------------------------------------------------------------- cola y sincronización
    async function encolar(datos, extra) {
        S.seq += 1;
        const ev = Object.assign({ uuid: datos.uuid, seq: S.seq, estado: "cola", datos }, extra || {});
        S.eventos.push(ev);
        await tx("eventos", "readwrite", (s) => s.put(ev));
        copiaCola();
        if (navigator.serviceWorker && navigator.serviceWorker.ready && "SyncManager" in window) {
            navigator.serviceWorker.ready.then((reg) => reg.sync && reg.sync.register("axd-cola")).catch(() => null);
        }
        clearTimeout(S._syncT);
        S._syncT = setTimeout(sincronizar, 400);
        return ev;
    }

    async function sincronizar(manual) {
        if (!S.tel || !S.usuario || S.sincronizando) return;
        const pend = S.eventos.filter((e) => e.estado === "cola");
        S.ultimoIntento = new Date().toISOString();
        if (!pend.length) {
            if (manual || S.conn === "off") {
                try {
                    await api("hoy");
                } catch (e) {
                    // sigue sin señal
                }
                render();
            }
            return;
        }
        S.sincronizando = true;
        const prevConn = S.conn;
        S.conn = S.conn === "off" ? "off" : "sync";
        render();
        let subidos = 0;
        let difs = [];
        const lotes = new Set();
        try {
            for (let i = 0; i < pend.length; i += 100) {
                const tanda = pend.slice(i, i + 100);
                const res = await api("eventos", { body: { eventos: tanda.map((e) => e.datos) }, timeout: 60000 });
                const ahora = new Date().toISOString();
                await tx("eventos", "readwrite", (s) => {
                    for (const x of res.resultados) {
                        const e = tanda.find((p) => p.uuid === x.uuid);
                        if (!e) continue;
                        e.respuesta = x;
                        e.enviado_en = ahora;
                        e.estado = x.resultado === "diferencia" ? "diferencia" : x.resultado === "rechazado" ? "rechazado" : "enviado";
                        if (e.estado === "diferencia") difs.push(e);
                        if (e.estado !== "rechazado") subidos += 1;
                        lotes.add(e.datos.lote_id);
                        s.put(e);
                    }
                });
            }
            copiaCola();
            for (const id of lotes) {
                try {
                    await bajarPaquete(id, false);
                } catch (e) {
                    // se baja en la próxima
                }
            }
            S.ultimaSync = new Date().toISOString();
            await metaSet("ultima_sync", S.ultimaSync);
            S.resultadoSync = { subidos, total: pend.length, diferencias: difs.map((e) => e.respuesta && e.respuesta.motivo), hora: S.ultimaSync };
            if (S.vista === "cola" && manual) {
                S.vista = "sincronizado";
            } else if (difs.length && S.vista === "lote") {
                S.aviso = difs.length === 1 ? "Al sincronizar quedó 1 diferencia para la oficina." : "Al sincronizar quedaron " + difs.length + " diferencias para la oficina.";
            }
            S.conn = "on";
        } catch (e) {
            if (!e.red && !e.entrar) {
                S.error = e.message;
            }
            S.conn = e.red ? "off" : prevConn === "sync" ? "on" : prevConn;
        } finally {
            S.sincronizando = false;
            render();
        }
    }

    if (navigator.serviceWorker) {
        navigator.serviceWorker.addEventListener("message", async (m) => {
            if (m.data && m.data.tipo === "cola-subida") {
                await cargarEventos();
                render();
            }
        });
    }
    window.addEventListener("online", () => sincronizar());
    window.addEventListener("offline", () => sinSenal());
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") sincronizar();
    });

    // ---------------------------------------------------------------- escaneo
    let buffer = "";
    let lastKey = 0;
    document.addEventListener("keydown", (ev) => {
        if (S.vista !== "lote" || S.sheet) return;
        const t = ev.target;
        if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
        if (ev.ctrlKey || ev.altKey || ev.metaKey) return;
        const now = Date.now();
        if (now - lastKey > KEY_GAP_MS) buffer = "";
        lastKey = now;
        if (ev.key === "Enter" || ev.key === "Tab") {
            if (buffer.length >= 3) {
                ev.preventDefault();
                const code = buffer;
                buffer = "";
                escanear(code, "lector");
            }
            return;
        }
        if (ev.key.length === 1) {
            buffer += ev.key;
            ev.preventDefault();
        }
    }, true);

    function aviso(ok, msg) {
        S.ok = ok;
        S.msg = msg;
        S.flash = ok ? "ok" : "bad";
        beep(ok);
        clearTimeout(S._flashT);
        S._flashT = setTimeout(() => {
            S.flash = null;
            $app.classList.remove("flash-ok", "flash-bad");
        }, ok ? 450 : 1200);
        clearTimeout(S._msgT);
        S._msgT = setTimeout(() => {
            S.msg = null;
            render();
        }, ok ? AVISO_OK_MS : AVISO_RECHAZO_MS);
        render();
        if (camaraActiva) pintarCamaraMsg();
    }

    async function escanear(codigo, dispositivo) {
        codigo = (codigo || "").trim();
        const paq = efectivo(S.lote);
        if (!paq || !codigo) return;
        if (paq.lote.cerrado) {
            aviso(false, "Este despacho ya está cerrado.");
            return;
        }
        let etapa = S.tab;
        if (etapa === "cierre") {
            etapa = codigo.startsWith("AXB") ? "carga" : "prep";
            S.tab = etapa;
        }
        if (etapa === "prep" && codigo.startsWith("AXB")) {
            aviso(false, "Es una etiqueta de bulto: se escanea en Cargar.");
            return;
        }
        if (etapa === "prep" && !S.activo) {
            aviso(false, "Elija primero el cliente que está preparando.");
            return;
        }
        const res = etapa === "prep" ? V.escanearPrep(paq, codigo, S.activo, new Date()) : V.escanearCarga(paq, codigo);
        const ahora = new Date();
        const pickingId = etapa === "prep" ? S.activo : res.picking_id || null;
        const cli = pickingId && paq.clientes.find((c) => c.picking_id === pickingId);
        const datos = {
            uuid: uuid(), tipo: "escaneo", lote_id: S.lote, etapa, picking_id: pickingId, codigo, dispositivo,
            hecho_en: ahora.toISOString(), ok: res.ok, mensaje: res.mensaje, efecto: res.efecto || null,
            usuario: S.usuario, hora_txt: horaTxt(ahora),
        };
        await encolar(datos, { ruta: paq.lote.ruta, camion: paq.lote.camion, cliente: cli ? cli.cliente : null, producto: productoDe(paq, codigo, res) });
        aviso(res.ok, res.mensaje);
        if (res.ok && etapa === "carga") {
            const p2_ = efectivo(S.lote);
            if (!p2_.clientes.some((c) => c.prep === "hecho" && c.bultos && !c.cargado) && !p2_.clientes.some((c) => c.prep === "pendiente")) {
                S.tab = "cierre";
                render();
            }
        }
    }

    function productoDe(paq, codigo, res) {
        const r = V.resolver(paq, codigo);
        if (r.tipo === "producto") return r.nombre + (res.efecto && res.efecto.lote ? " · " + res.efecto.lote : r.lot ? " · " + r.lot.name : "") + (res.ok ? " · " + V.qty(r.cantidad) : "");
        if (r.tipo === "bulto") return "Bulto " + r.bulto + " · " + codigo;
        return codigo;
    }

    // ---------------------------------------------------------------- terminar cliente
    function abrirTerminar() {
        const paq = efectivo(S.lote);
        const c = paq.clientes.find((x) => x.picking_id === S.activo);
        if (!c) return;
        const faltan = c.lineas.filter((l) => l.activa !== false && l.escaneado < l.pedido);
        const nada = c.lineas.every((l) => !l.escaneado);
        const cajas = c.lineas.reduce((n, l) => n + (l.empaque ? Math.floor(l.escaneado / l.empaque.factor) : 0), 0);
        S.sheet = {
            picking_id: c.picking_id, cliente: c.cliente, faltan, nada, motivo: "", otro: "",
            bultos: nada ? 0 : Math.max(1, cajas + (c.lineas.some((l) => (l.empaque ? l.escaneado % l.empaque.factor : l.escaneado)) ? 1 : 0)),
            error: null,
        };
        render();
    }

    async function confirmarTerminar() {
        const s = S.sheet;
        const paq = efectivo(S.lote);
        const c = paq.clientes.find((x) => x.picking_id === s.picking_id);
        const motivo = s.motivo === "Otro" ? s.otro.trim() : s.motivo;
        if (s.faltan.length && !motivo) {
            s.error = "Elija o escriba el motivo de lo que falta.";
            render();
            return;
        }
        if (!s.nada && !(parseInt(s.bultos) >= 1)) {
            s.error = "Indique cuántos bultos salen (al menos 1).";
            render();
            return;
        }
        const err = V.validarTerminar(c, s.bultos, motivo);
        if (err) {
            s.error = err;
            render();
            return;
        }
        const ahora = new Date();
        await encolar({
            uuid: uuid(), tipo: "terminar", lote_id: S.lote, picking_id: s.picking_id, bultos: parseInt(s.bultos) || 0,
            motivo: motivo || null, hecho_en: ahora.toISOString(), usuario: S.usuario, hora_txt: horaTxt(ahora), ok: true,
        }, { ruta: paq.lote.ruta, camion: paq.lote.camion, cliente: s.cliente, producto: "Terminar cliente" });
        S.sheet = null;
        const detalle = s.nada ? " (sin mercancía)" : ", " + s.bultos + " bultos";
        aviso(true, s.cliente + ": preparación terminada" + detalle + ".");
        const p = efectivo(S.lote);
        const sig = p.clientes.find((x) => x.prep === "pendiente");
        S.activo = sig ? sig.picking_id : null;
        if (!sig) {
            S.tab = "carga";
            window.scrollTo(0, 0);
        }
        render();
    }

    // ---------------------------------------------------------------- cierre (necesita señal)
    async function cerrar() {
        if (pendientes()) {
            await sincronizar(true);
        }
        if (pendientes()) {
            aviso(false, "Cerrar necesita que el ERP tenga todo: quedan " + pendientes() + " por sincronizar.");
            return;
        }
        try {
            await api("cerrar", { body: { lote_id: S.lote } });
            await bajarPaquete(S.lote, false);
            aviso(true, "Despacho cerrado. Ya se puede facturar lo cargado.");
        } catch (e) {
            aviso(false, e.red ? "Cerrar necesita señal: el ERP debe tener todo antes del cierre." : e.message);
        }
    }

    // ---------------------------------------------------------------- abrir un despacho
    async function abrirLote(id) {
        id = parseInt(id);
        if (!S.paquetes[id]) {
            try {
                S.aviso = null;
                await bajarPaquete(id, false);
            } catch (e) {
                S.error = e.red ? "Este despacho no está bajado y no hay señal. Bájelo cuando tenga señal." : e.message;
                render();
                return;
            }
        }
        const paq = efectivo(id);
        S.lote = id;
        S.vista = "lote";
        S.msg = null;
        S.sheet = null;
        const pend = paq.clientes.filter((c) => c.prep === "pendiente");
        S.tab = pend.length ? "prep" : paq.lote.cerrado ? "cierre" : "carga";
        S.activo = pend[0] ? pend[0].picking_id : null;
        window.scrollTo(0, 0);
        render();
        if (S.activo) tomar(S.activo);
    }

    async function tomar(pickingId) {
        if (S.conn === "off" || !pickingId) return;
        try {
            const r = await api("tomar", { body: { lote_id: S.lote, picking_id: pickingId } });
            if (!r.ok && r.tomado_por) {
                S.aviso = "Lo está preparando " + r.tomado_por + " desde otro teléfono.";
                render();
            }
        } catch (e) {
            // sin señal: se prepara igual
        }
    }

    // ---------------------------------------------------------------- cámara
    let camaraActiva = false;
    let camStream = null;
    let camTimer = null;
    let zxingReader = null;
    let ultimoCam = { code: null, t: 0 };

    function cargarZXing() {
        return new Promise((resolve, reject) => {
            if (window.ZXing) return resolve(window.ZXing);
            const s = document.createElement("script");
            s.src = "/despacho/zxing.js";
            s.onload = () => resolve(window.ZXing);
            s.onerror = () => reject(new Error("No se pudo cargar el lector de la cámara."));
            document.head.appendChild(s);
        });
    }

    function pintarCamaraMsg() {
        const box = $cam.querySelector(".cam-msg");
        if (!box) return;
        box.innerHTML = S.msg ? '<div class="r-msg ' + (S.ok ? "r-msg-ok" : "r-msg-bad") + '" role="status">' + esc(S.msg) + "</div>" : "";
    }

    async function abrirCamara() {
        if (DEMO.abrirHoja) { DEMO.abrirHoja(); return; } // DEMO
        const paq = efectivo(S.lote);
        const cli = S.tab === "prep" && S.activo ? paq.clientes.find((c) => c.picking_id === S.activo) : null;
        camaraActiva = true;
        $cam.innerHTML = '<header class="m-top"><button class="x" data-act="cam-cerrar" aria-label="Cerrar la cámara">×</button><div class="ttl"><b>' +
            esc(cli ? cli.cliente : S.tab === "carga" ? "Cargar · " + paq.lote.ruta : paq.lote.ruta) + "</b><span>Apunte al código de barras</span></div>" + netPill() + "</header>" +
            '<main class="vf"><video playsinline muted autoplay></video><div class="frame"><div class="laser"></div></div><div class="hint">Lee unidad, caja, fardo o etiqueta de bulto</div></main>' +
            '<footer class="cam-foot"><div class="cam-msg"></div><button class="btn" data-act="cam-cerrar">Cerrar la cámara</button><span class="cap">Sin señal funciona igual.</span></footer>';
        $cam.classList.add("on");
        pintarCamaraMsg();
        const video = $cam.querySelector("video");
        try {
            camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
            video.srcObject = camStream;
            await video.play().catch(() => null);
            const leido = (code) => {
                const now = Date.now();
                if (!code || (code === ultimoCam.code && now - ultimoCam.t < 2000)) return;
                ultimoCam = { code, t: now };
                escanear(code, "camara");
            };
            if ("BarcodeDetector" in window) {
                const det = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "code_128", "code_39", "upc_a", "upc_e", "itf", "qr_code"] });
                const loop = async () => {
                    if (!camaraActiva) return;
                    try {
                        const r = await det.detect(video);
                        if (r && r[0]) leido(r[0].rawValue);
                    } catch (e) {
                        // cuadro aún vacío
                    }
                    camTimer = setTimeout(loop, 150);
                };
                loop();
            } else {
                const ZX = await cargarZXing();
                zxingReader = new ZX.BrowserMultiFormatReader();
                zxingReader.decodeFromVideoElementContinuously(video, (result) => {
                    if (result && camaraActiva) leido(result.getText());
                });
            }
        } catch (e) {
            cerrarCamara();
            aviso(false, "No se pudo usar la cámara: " + (e && e.message ? e.message : e));
        }
    }

    function cerrarCamara() {
        camaraActiva = false;
        clearTimeout(camTimer);
        if (zxingReader) {
            try {
                zxingReader.reset();
            } catch (e) {
                // ya cerrado
            }
            zxingReader = null;
        }
        if (camStream) {
            camStream.getTracks().forEach((t) => t.stop());
            camStream = null;
        }
        $cam.classList.remove("on");
        $cam.innerHTML = "";
    }

    // ---------------------------------------------------------------- vistas
    function netPill() {
        const n = pendientes();
        if (S.conn === "sync" || S.sincronizando) return '<button class="net net-sync" data-act="ver-cola"><i></i>Sincronizando…</button>';
        if (S.conn === "off") return '<button class="net net-off" data-act="ver-cola"><i></i>Sin señal</button>';
        return '<button class="net net-on" data-act="ver-cola"><i></i>' + (n ? "En línea" : "En línea") + "</button>";
    }

    function appbar() {
        let out = '<header class="m-top"><div class="brand"><img src="img/icon-192.png" alt="">Despacho <small>' + esc(S.usuario || DEMO.empresa) + "</small></div>" + netPill() + "</header>";
        const n = pendientes();
        const rech = S.eventos.filter((e) => e.estado === "rechazado").length;
        if (S.necesitaEntrar && S.usuario) {
            out += '<button class="qstrip bad" data-act="ir-entrar">' + ICON.clock + "<span><b>Entre otra vez para sincronizar</b> · lo escaneado sigue guardado</span>" + ICON.chev + "</button>";
        } else if (n) {
            out += '<button class="qstrip" data-act="ver-cola">' + ICON.clock + "<span><b>" + n + " por sincronizar</b> · guardados aquí</span>" + ICON.chev + "</button>";
        } else if (rech) {
            out += '<button class="qstrip bad" data-act="ver-cola">' + ICON.clock + "<span><b>" + rech + " no aceptados por el ERP</b> · siguen en el teléfono</span>" + ICON.chev + "</button>";
        }
        return out;
    }

    function vistaEntrar() {
        return '<header class="m-top"><div class="brand"><img src="img/icon-192.png" alt="">Despacho <small>' + esc(DEMO.empresa) + '</small></div>' + netPill() + "</header>" +
            '<form class="m-body" data-form="entrar" autocomplete="on" style="padding-top:32px">' +
            '<div><span class="cap">' + esc(DEMO.empresa) + '</span><h1 class="h1">Entrar</h1></div>' +
            '<p class="lead">Con su misma cuenta del ERP. La primera vez hace falta señal; después trabaja sin ella.</p>' +
            '<label class="field"><span>Correo</span><input name="login" type="email" inputmode="email" autocomplete="username" required value="' + esc(S.login || "") + '"></label>' +
            '<label class="field"><span>Contraseña</span><input name="password" type="password" autocomplete="current-password" required></label>' +
            '<label class="field"><span>Nombre de este teléfono</span><input name="tel" type="text" maxlength="40" value="' + esc(S.tel.nombre) + '"></label>' +
            '<span class="cap">Queda registrado: la oficina ve quién lo usa y puede retirarlo.</span>' +
            (S.error ? '<div class="r-msg r-msg-bad" style="margin:0;box-shadow:none">' + esc(S.error) + "</div>" : "") +
            '<div class="m-foot"><div class="m-foot-in" style="margin:0 auto"><button class="btn btn-primary btn-lg" type="submit"' + (S.entrando ? " disabled" : "") + ">" + (S.entrando ? "Entrando…" : "Entrar") + "</button></div></div>" +
            "</form>";
    }

    function chipBajado(d) {
        const p = S.paquetes[d.id];
        if (p) return '<span class="r-chip info">' + ICON.check + " Bajado " + esc(hora(p._bajado_local)) + "</span>";
        return '<span class="r-chip">' + ICON.down + " Sin bajar</span>";
    }

    function vistaHoy() {
        const lista = (S.hoy && S.hoy.despachos) || [];
        let cards = "";
        for (const l of lista) {
            const paq = S.paquetes[l.id] ? efectivo(l.id) : null;
            let pre = l.preparados, car = l.cargados, cli = l.clientes;
            if (paq) {
                const cl = paq.clientes;
                pre = cl.filter((c) => c.prep !== "pendiente").length;
                car = cl.filter((c) => c.cargado || c.prep === "sin").length;
                cli = cl.length;
            }
            const cerrado = paq ? paq.lote.cerrado : l.cerrado;
            const chip = cerrado ? '<span class="r-chip ok">Cerrado</span>' : car === cli && cli ? '<span class="r-chip ok">Cargado</span>' : "";
            cards += '<button class="r-card pad" data-act="abrir" data-id="' + l.id + '">' +
                '<div class="r-row"><span class="r-ruta">' + esc(l.ruta) + "</span>" + chip + chipBajado(l) + "</div>" +
                '<div class="r-meta">' + (l.camion ? "Camión " + esc(l.camion) : "") + (l.chofer ? " · " + esc(l.chofer) : "") + "</div>" +
                '<div class="r-progress"><span>Preparados <b>' + pre + "/" + cli + "</b></span><span>Cargados <b>" + car + "/" + cli + "</b></span>" +
                (l.rechazos ? '<span class="r-bad-text">' + l.rechazos + (l.rechazos === 1 ? " rechazo" : " rechazos") + "</span>" : "") + "</div></button>";
        }
        const sinBajar = lista.filter((d) => !d.cerrado && !S.paquetes[d.id]).length;
        return appbar() +
            '<div class="r-head" style="top:56px"><div class="r-title" style="font-size:20px">Despacho de hoy</div><button class="r-link" data-act="hoja" style="background:none;border:0;padding:0">Hoja de códigos</button></div>' +
            '<main class="r-body">' +
            (S.error ? '<div class="r-msg r-msg-bad" style="margin:0;box-shadow:none">' + esc(S.error) + "</div>" : "") +
            (!S.hoy ? '<p class="r-empty">Todavía no se ha bajado el trabajo de hoy. Necesita señal la primera vez.</p>' : "") +
            (S.hoy && !lista.length ? '<p class="r-empty">No hay despachos abiertos. Los pedidos aprobados se agrupan solos por ruta y camión.</p>' : "") +
            cards +
            '<button class="r-link" data-act="escaneos" style="margin:6px 0 0;text-align:left">Escaneos de este teléfono</button>' +
            "</main>" +
            '<div class="m-foot"><div class="m-foot-in" style="margin:0 auto"><button class="btn btn-primary btn-lg" data-act="bajar"' + (S.bajando || !S.hoy ? " disabled" : "") + ">" + ICON.down +
            (S.bajando ? " Bajando…" : " Bajar el trabajo de hoy") + "</button>" +
            (S.hoy ? '<span class="cap" style="text-align:center">' + (sinBajar ? sinBajar + (sinBajar === 1 ? " despacho sin bajar" : " despachos sin bajar") : "Todo bajado: puede trabajar sin señal") + "</span>" : "") +
            "</div></div>";
    }

    function vistaListo() {
        const l = S.listo;
        const item = (t) => '<div class="chk">' + ICON.check + "<span>" + t + "</span></div>";
        return appbar() + '<main class="m-body">' +
            '<div class="row"><span class="t-ok">' + ICON.okbig + '</span><h1 class="h1">Listo para trabajar sin señal</h1></div>' +
            '<div class="card">' +
            item(l.despachos.length + (l.despachos.length === 1 ? " despacho: " : " despachos: ") + esc(l.despachos.join(", ")) + ", con sus clientes en orden de ruta") +
            item(l.codigos + " códigos de unidad, caja y fardo") +
            item(l.lotes + " lotes con vencimiento y existencia, para el lote a sacar") +
            item("Bultos de los " + l.camiones + " camiones de hoy, para «NO en este camión»") +
            item("Motivos de faltante") +
            "</div>" +
            '<span class="cap">Bajado a las ' + esc(hora(l.hora)) + ". Si la oficina cambia un pedido, se baja solo con la próxima señal.</span>" +
            '</main><div class="m-foot"><div class="m-foot-in" style="margin:0 auto"><button class="btn btn-primary btn-lg" data-act="ir-hoy">Ir al despacho de hoy</button></div></div>';
    }

    function pct(l) {
        return Math.min(100, Math.round((100 * l.escaneado) / (l.pedido || 1)));
    }

    function vistaLote() {
        const b = efectivo(S.lote);
        if (!b) return vistaHoy();
        const n = conteo(b);
        const cerrado = b.lote.cerrado;
        let h = appbar();
        h += '<div class="r-head"><button class="r-back" data-act="volver" aria-label="Volver">‹</button><div class="r-titlewrap"><div class="r-title">' + esc(b.lote.ruta) +
            '</div><div class="r-meta">' + (b.lote.camion ? "Camión " + esc(b.lote.camion) : "") + (b.lote.chofer ? " · " + esc(b.lote.chofer) : "") + "</div></div></div>";
        h += '<nav class="r-tabs" role="tablist">' +
            '<button class="' + (S.tab === "prep" ? "on" : "") + '" data-act="tab" data-tab="prep">Preparar <small>' + n.prep + "/" + n.total + "</small></button>" +
            '<button class="' + (S.tab === "carga" ? "on" : "") + '" data-act="tab" data-tab="carga">Cargar <small>' + n.cargados + "/" + n.aCargar + "</small></button>" +
            '<button class="' + (S.tab === "cierre" ? "on" : "") + '" data-act="tab" data-tab="cierre">Cierre</button></nav>';
        h += '<div class="r-scanwrap">';
        if (S.tab !== "cierre" && !cerrado) {
            h += '<div class="r-scan"><input class="r-input" id="manual" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Escanee o escriba el código" value="' + esc(S.manual) + '">' +
                '<button class="r-ibtn" data-act="enviar" aria-label="Enviar código" title="Enviar código">' + ICON.enter + "</button>" +
                '<button class="r-ibtn" data-act="camara" aria-label="Escanear con la cámara" title="Escanear con la cámara">' + ICON.cam + "</button></div>";
        }
        if (S.msg) h += '<div class="r-msg ' + (S.ok ? "r-msg-ok" : "r-msg-bad") + '" role="status" aria-live="assertive" data-act="limpiar">' + esc(S.msg) + "</div>";
        else if (S.aviso) h += '<div class="r-msg r-msg-info" role="status" data-act="limpiar-aviso">' + esc(S.aviso) + "</div>";
        h += "</div><main class=\"r-body\">";
        if (S.tab === "prep") h += tabPreparar(b);
        if (S.tab === "carga") h += tabCargar(b);
        if (S.tab === "cierre") h += tabCierre(b);
        h += "</main>";
        if (S.sheet) h += hojaTerminar(b);
        return h;
    }

    function tabPreparar(b) {
        let h = '<p class="r-hint">Elija el cliente y escanee cada producto: la unidad suma 1 y la caja suma la caja completa.</p>';
        b.clientes.forEach((c, i) => {
            const act = c.picking_id === S.activo;
            let chip;
            if (c.prep === "pendiente") chip = '<span class="r-chip' + (c.completo ? " ok" : "") + '">' + (c.completo ? "Completo" : "Por preparar") + "</span>";
            else if (c.prep === "hecho") chip = '<span class="r-chip ok">Preparado · ' + c.bultos + " b.</span>";
            else chip = '<span class="r-chip bad">Sin preparar</span>';
            const otro = c.prep === "pendiente" && c.tomado_por && c.tomado_por !== S.usuario ? '<small class="t-warn">Lo prepara ' + esc(c.tomado_por) + "</small>" : "";
            h += '<div class="r-card' + (act ? " on" : "") + '"><button class="r-cli" data-act="elegir" data-id="' + c.picking_id + '"><span class="r-num">' + (i + 1) + '</span><span class="r-name">' + esc(c.cliente) + "<small>" + esc(c.ciudad) + "</small>" + otro + "</span>" + chip + "</button>";
            if (act) {
                h += '<div class="r-pedido">' + esc(c.pedido) + "</div>";
                for (const l of c.lineas) {
                    const cls = l.escaneado >= l.pedido ? " ok" : c.prep !== "pendiente" && l.escaneado < l.pedido ? " falta" : "";
                    h += '<div class="r-line' + cls + '"><div class="r-row"><span class="r-prod">' + esc(l.producto) + '</span><span class="r-qty"><b>' + l.escaneado + "</b>/" + l.pedido + "</span></div>" +
                        '<div class="r-bar"><span style="width:' + pct(l) + '%"></span></div><div class="r-meta">' + esc(l.pedido_txt) + " · " + esc(l.ubicacion) + (l.ref ? " · " + esc(l.ref) : "") +
                        (l.lotes && l.lotes.length ? "<br>Lotes: " + esc(l.lotes.join(", ")) : l.lote_sugerido ? "<br>Lote a sacar: " + esc(l.lote_sugerido) : "") + "</div></div>";
                }
                if (c.prep === "pendiente") h += '<div class="r-actions"><button class="btn btn-primary" data-act="terminar">Terminar cliente</button></div>';
                else h += '<div class="r-meta r-done">Preparó ' + esc(c.prep_por) + " · " + esc(c.prep_fecha) + (c.falta_motivo ? "<br>Falta: " + esc(c.falta_motivo) : "") + "</div>";
            }
            h += "</div>";
        });
        return h;
    }

    function tabCargar(b) {
        let h = '<p class="r-hint">Escanee la etiqueta de cada bulto al subirlo. Se carga al revés de la ruta: lo último que se entrega entra primero.</p>' +
            '<button class="r-link" data-act="hoja" style="display:inline-block;margin-bottom:6px;background:none;border:0;padding:0;text-align:left">Etiquetas de bulto</button>';
        const lista = b.clientes.filter((c) => c.prep === "hecho" && c.bultos).sort((x, y) => y.orden - x.orden);
        const sig = lista.find((c) => !c.cargado);
        if (!lista.length) h += '<p class="r-empty">Todavía no hay clientes preparados con bultos.</p>';
        lista.forEach((c, i) => {
            const nums = Array.from({ length: c.bultos }, (_, k) => k + 1);
            h += '<div class="r-card' + (sig && sig.picking_id === c.picking_id ? " on" : c.cargado ? " okb" : "") + '"><div class="r-cli"><span class="r-num">' + (i + 1) + '</span><span class="r-name">' + esc(c.cliente) + "<small>" + esc(c.ciudad) + '</small></span><span class="r-qty"><b>' + c.cargados.length + "</b>/" + c.bultos + "</span></div>" +
                '<div class="r-bultos">' + nums.map((k) => '<span class="r-bulto' + (c.cargados.includes(k) ? " ok" : "") + '">' + k + "</span>").join("") + "</div>" +
                (c.cargado ? '<div class="r-meta r-done" style="padding-top:0">Cargó ' + esc(c.cargado_por) + " · " + esc(c.cargado_fecha) + "</div>" : sig && sig.picking_id === c.picking_id ? '<div class="r-meta r-done" style="padding-top:0"><b>Siguiente en subir</b></div>' : "") + "</div>";
        });
        for (const c of b.clientes) {
            if (c.prep === "pendiente") h += '<div class="r-muted">• ' + esc(c.cliente) + ": falta terminar la preparación</div>";
        }
        return h;
    }

    function tabCierre(b) {
        const n = pendientes();
        const falta = [];
        for (const c of b.clientes) {
            if (c.prep === "pendiente") falta.push("Terminar la preparación de " + c.cliente);
            else if (c.prep === "hecho" && !c.cargado) falta.push("Cargar los bultos de " + c.cliente);
        }
        const locales = S.eventos.filter((e) => e.datos.lote_id === b.lote.id);
        const difLocales = locales.filter((e) => e.estado === "diferencia" && !(b.diferencias || []).some((d) => d.resumen === (e.respuesta && e.respuesta.motivo)));
        const difs = (b.diferencias || []).filter((d) => d.estado === "abierta").map((d) => ({ resumen: d.resumen, cliente: d.cliente }))
            .concat(difLocales.map((e) => ({ resumen: e.respuesta.motivo, cliente: e.cliente })));
        const rechLocales = locales.filter((e) => e.datos.tipo === "escaneo" && !e.datos.ok && (e.estado === "cola" || (e.enviado_en && e.enviado_en > (S.paquetes[b.lote.id]._bajado_local || ""))))
            .map((e) => ({ hora: e.datos.hora_txt, usuario: e.datos.usuario, etapa: e.datos.etapa === "carga" ? "Carga" : "Preparación", motivo: e.datos.mensaje, cliente: e.cliente }));
        const rechazos = rechLocales.reverse().concat(b.rechazos || []);
        let h = "";
        // Sincronización: cerrar pide que el ERP tenga todo.
        if (n) {
            h += '<div class="r-card r-res warn"><div class="row t-warn">' + ICON.clock + "<b>" + n + ' por sincronizar</b></div><div class="r-meta">Cerrar pide que el ERP ya tenga todo. Se sube solo cuando haya señal.</div></div>';
        } else if (S.conn !== "off") {
            h += '<div class="r-card r-res okc"><div class="row t-ok">' + ICON.check + "<b>Todo sincronizado" + (S.ultimaSync ? " · " + esc(hora(S.ultimaSync)) : "") + '</b></div><div class="r-meta">El ERP tiene todo lo escaneado en este teléfono.</div></div>';
        } else {
            h += '<div class="r-card r-res warn"><div class="row t-warn">' + ICON.clock + '<b>Sin señal</b></div><div class="r-meta">Nada pendiente en este teléfono. Cerrar necesita señal.</div></div>';
        }
        if (b.lote.cerrado) {
            h += '<div class="r-card pad okb"><div class="r-ruta">Despacho cerrado</div><div class="r-meta">Cerró ' + esc(b.lote.cerrado_por) + " · " + esc(b.lote.cerrado_fecha) + "</div>" +
                (b.lote.facturas && b.lote.facturas.length ? '<div class="r-meta">Facturas: ' + esc(b.lote.facturas.join(", ")) + "</div>" : "") +
                (b.lote.por_facturar && b.lote.por_facturar.length ? '<div class="r-meta">' + (difs.length ? "No se factura hasta que la oficina resuelva las diferencias." : "Listo para facturar: " + esc(b.lote.por_facturar.join(", ")) + ". Lo hace Facturación.") + "</div>" : "") + "</div>";
        } else if (falta.length) {
            h += '<div class="r-card pad"><div class="r-ruta">Falta para cerrar</div>' + falta.map((f) => '<div class="r-meta">• ' + esc(f) + "</div>").join("") + "</div>";
        }
        if (b.lote.cerrado || !falta.length) {
            h += '<h3 class="r-h">Clientes</h3>';
            for (const c of b.clientes) {
                const est = c.prep === "sin" ? "sin preparar" : c.cargado ? "cargado" : c.prep === "hecho" ? "preparado" : "pendiente";
                h += '<div class="r-card r-res"><div class="r-row"><span class="r-prod">' + esc(c.cliente) + '</span><span class="r-chip' + (est === "cargado" ? " ok" : est === "sin preparar" ? " bad" : "") + '">' + est + "</span></div>" +
                    '<div class="r-meta">' + esc(c.pedido) + " · " + c.bultos + " bultos" + (c.prep_por ? " · preparó " + esc(c.prep_por) + " " + esc(c.prep_fecha) : "") + (c.cargado_por ? " · cargó " + esc(c.cargado_por) + " " + esc(c.cargado_fecha) : "") + "</div></div>";
            }
            const faltantes = [];
            for (const c of b.clientes) {
                for (const l of c.lineas) {
                    if (l.escaneado < l.pedido) faltantes.push({ cliente: c.cliente, producto: l.producto, pedido: l.pedido, preparado: l.escaneado, falta: V.qty(l.pedido - l.escaneado), motivo: c.falta_motivo || "—" });
                }
            }
            h += '<h3 class="r-h">Faltantes <small>' + faltantes.length + "</small></h3>";
            if (!faltantes.length) h += '<p class="r-muted">Sin faltantes: salió todo lo pedido.</p>';
            for (const f of faltantes) {
                h += '<div class="r-card r-res warn"><div class="r-row"><span class="r-prod">' + esc(f.producto) + '</span><span class="r-qty">−' + f.falta + "</span></div>" +
                    '<div class="r-meta">' + esc(f.cliente) + " · pedido " + f.pedido + ", salió " + f.preparado + " · " + esc(f.motivo) + "</div></div>";
            }
        }
        h += '<h3 class="r-h">Diferencias <small>' + difs.length + "</small></h3>";
        if (!difs.length) h += '<p class="r-muted">Sin diferencias entre el teléfono y el ERP.</p>';
        for (const d of difs) {
            h += '<div class="r-card r-res infoc"><div class="r-meta" style="color:var(--text)">' + esc(d.resumen) + '</div><div class="r-meta">La revisa la oficina antes de facturar.</div></div>';
        }
        h += '<h3 class="r-h">' + (b.lote.cerrado || !falta.length ? "Rechazos" : "Rechazos hasta ahora") + " <small>" + rechazos.length + "</small></h3>";
        if (!rechazos.length) h += '<p class="r-muted">Ningún escaneo rechazado.</p>';
        for (const r of rechazos.slice(0, 60)) {
            h += '<div class="r-card r-res bad"><div class="r-meta"><b>' + esc(r.hora) + "</b> · " + esc(r.usuario) + " · " + esc(r.etapa) + (r.cliente ? " · " + esc(r.cliente) : "") + "</div><div>" + esc(r.motivo) + "</div></div>";
        }
        if (!b.lote.cerrado && !falta.length) {
            h += '<div class="m-foot"><div class="m-foot-in" style="margin:0 auto"><button class="btn btn-primary btn-lg" data-act="cerrar"' + (S.conn === "off" ? " disabled" : "") + ">Cerrar despacho</button>" +
                (S.conn === "off" ? '<span class="cap" style="text-align:center">Cerrar necesita señal.</span>' : "") + "</div></div>";
        }
        return h;
    }

    function hojaTerminar(b) {
        const s = S.sheet;
        let h = '<div class="overlay" data-act="sheet-fondo"><div class="sheet" role="dialog" aria-modal="true" aria-label="Terminar ' + esc(s.cliente) + '">';
        h += '<div class="r-ruta">Terminar ' + esc(s.cliente) + "</div>";
        if (s.faltan.length) {
            h += '<div class="warnbox"><b>' + (s.nada ? "No se escaneó nada." : "Faltan:") + "</b>" + s.faltan.map((l) => "<div>• " + V.qty(l.pedido - l.escaneado) + " de " + esc(l.producto) + "</div>").join("") + "</div>";
            h += '<label class="lbl">Motivo</label><div class="motivos">' + b.motivos.concat(["Otro"]).map((m) => '<button class="motivo' + (s.motivo === m ? " on" : "") + '" data-act="motivo" data-m="' + esc(m) + '">' + esc(m) + "</button>").join("") + "</div>";
            if (s.motivo === "Otro") h += '<input class="r-input" id="otro" type="text" placeholder="Escriba el motivo" value="' + esc(s.otro) + '" style="width:100%">';
        } else {
            h += '<p class="r-meta">Todo lo pedido está escaneado.</p>';
        }
        if (!s.nada) h += '<label class="lbl" for="bultos">Bultos que salen</label><input id="bultos" class="r-input num-input" type="number" min="1" inputmode="numeric" value="' + esc(s.bultos) + '">';
        if (S.conn === "off") h += '<div class="note">Sin señal se termina igual: queda en el teléfono y el ERP valida la preparación al sincronizar.</div>';
        if (s.error) h += '<div class="r-msg r-msg-bad">' + esc(s.error) + "</div>";
        h += '<div class="r-actions"><button class="btn" data-act="sheet-cerrar">Volver</button><button class="btn btn-primary" data-act="sheet-ok">Terminar</button></div></div></div>';
        return h;
    }

    function vistaEscaneos() {
        const hoy = new Date().toDateString();
        const q = S.buscar.trim().toLowerCase();
        let evs = S.eventos.filter((e) => e.datos.tipo === "escaneo");
        if (S.filtros.hoy) evs = evs.filter((e) => new Date(e.datos.hecho_en).toDateString() === hoy);
        if (S.filtros.rechazados) evs = evs.filter((e) => !e.datos.ok);
        if (S.filtros.sin) evs = evs.filter((e) => e.estado === "cola");
        if (q) evs = evs.filter((e) => [e.ruta, e.cliente, e.producto, e.datos.usuario, e.datos.codigo].some((x) => (x || "").toLowerCase().includes(q)));
        evs = evs.slice().reverse();
        const grupos = new Map();
        for (const e of evs) {
            const k = S.agrupar === "usuario" ? e.datos.usuario || "—" : (e.ruta || "—") + (e.camion ? " · " + e.camion : "");
            if (!grupos.has(k)) grupos.set(k, []);
            grupos.get(k).push(e);
        }
        const f = (k, t) => '<button class="' + (S.filtros[k] ? "on" : "") + '" data-act="filtro" data-f="' + k + '">' + (S.filtros[k] ? ICON.check : "") + t + "</button>";
        const g = (k, t) => '<button class="' + (S.agrupar === k ? "on" : "") + '" data-act="agrupar" data-g="' + k + '">' + (S.agrupar === k ? ICON.check : "") + t + "</button>";
        let rows = "";
        for (const [k, items] of grupos) {
            rows += '<div class="group"><span>' + esc(k) + '</span><span class="r-meta" style="margin:0">' + items.length + "</span></div>";
            for (const e of items) {
                const res = e.datos.ok ? '<span class="r-chip ok">Aceptado</span>' : '<span class="r-chip bad">Rechazado</span>';
                rows += '<div class="scanrow"><div class="r-row"><span class="r-prod" style="font-size:14px">' + esc(e.producto || e.datos.codigo) + "</span>" + res + "</div>" +
                    '<div class="r-meta">' + esc(hora(e.datos.hecho_en)) + " · " + (e.datos.etapa === "carga" ? "Carga" : "Preparación") + (e.cliente ? " · " + esc(e.cliente) : "") + " · " + esc(e.datos.usuario) + "</div>" +
                    (!e.datos.ok ? '<div class="r-meta">' + esc(e.datos.mensaje) + "</div>" : "") +
                    (e.estado === "cola" ? '<div class="pend">' + ICON.clock + " En el teléfono, sin sincronizar</div>" : e.estado === "diferencia" ? '<div class="pend">Diferencia: ' + esc(e.respuesta && e.respuesta.motivo) + "</div>" : "") + "</div>";
            }
        }
        return appbar() + '<div class="r-head"><button class="r-back" data-act="ir-hoy" aria-label="Volver">‹</button><div class="r-titlewrap"><div class="r-title" style="font-size:20px">Escaneos</div><div class="r-meta">De este teléfono</div></div></div>' +
            '<main class="r-body"><label class="field search">' + ICON.search + '<input id="buscar" type="search" placeholder="Despacho, cliente, producto o usuario" value="' + esc(S.buscar) + '" aria-label="Buscar"></label>' +
            '<span class="cap">Filtros</span><div class="filters">' + f("hoy", "Hoy") + f("rechazados", "Rechazados") + f("sin", "Sin sincronizar") + "</div>" +
            '<span class="cap">Agrupar por</span><div class="filters">' + g("despacho", "Despacho") + g("usuario", "Usuario") + "</div>" +
            (rows ? '<div class="r-card">' + rows + "</div>" : '<p class="r-empty">No hay escaneos con estos filtros.</p>') + "</main>";
    }

    function vistaCola() {
        const n = pendientes();
        const porGrupo = new Map();
        for (const e of S.eventos) {
            if (new Date(e.datos.hecho_en).toDateString() !== new Date().toDateString() && e.estado !== "cola") continue;
            const k = (e.ruta || "—") + " · " + (e.datos.tipo === "terminar" || e.datos.etapa === "prep" ? "Preparar" : "Cargar") + "|" + (e.estado === "cola" ? "cola" : e.estado);
            if (!porGrupo.has(k)) porGrupo.set(k, []);
            porGrupo.get(k).push(e);
        }
        let rows = "";
        const chip = { cola: '<span class="r-chip warn">En el teléfono</span>', enviado: '<span class="r-chip ok">En el ERP</span>', diferencia: '<span class="r-chip info">Diferencia</span>', rechazado: '<span class="r-chip bad">No aceptado</span>' };
        for (const [k, items] of porGrupo) {
            const [titulo, estado] = k.split("|");
            const esc_ = items.filter((e) => e.datos.tipo === "escaneo").length;
            const term = items.filter((e) => e.datos.tipo === "terminar");
            const clientes = [...new Set(items.map((e) => e.cliente).filter(Boolean))];
            let det = esc_ + (esc_ === 1 ? " escaneo" : " escaneos");
            if (term.length) det += ", " + term.length + (term.length === 1 ? " cliente terminado" : " clientes terminados");
            if (clientes.length) det += " · " + clientes.join(", ");
            rows += '<div class="scanrow"><div class="r-row"><span class="r-prod">' + esc(titulo) + "</span>" + (chip[estado] || "") + '</div><div class="r-meta">' + esc(det) + "</div>" +
                (estado === "rechazado" ? items.map((e) => '<div class="r-meta">' + esc(e.respuesta && e.respuesta.motivo) + "</div>").join("") : "") + "</div>";
        }
        const titulo = n ? n + " por sincronizar" : "Todo sincronizado";
        let sub = "";
        if (S.conn === "off") sub = "Sin señal" + (S.sinSenalDesde ? " desde las " + hora(S.sinSenalDesde) : "") + (S.ultimoIntento ? " · último intento " + hora(S.ultimoIntento) : "");
        else if (S.ultimaSync) sub = "Última sincronización " + hora(S.ultimaSync);
        return appbar() + '<div class="r-head"><button class="r-back" data-act="atras" aria-label="Volver">‹</button><div class="r-titlewrap"><div class="r-title">Conexión</div><div class="r-meta">' + esc(S.tel.nombre) + " · " + esc(S.usuario) + "</div></div></div>" +
            '<main class="r-body" style="gap:14px"><div><h1 class="h1">' + titulo + '</h1><span class="cap">' + esc(sub) + "</span></div>" +
            (n ? '<div class="r-msg r-msg-ok" style="margin:0;font-weight:500;box-shadow:none">Todo está guardado en este teléfono. Se sube solo cuando vuelva la señal, con la hora en que lo hizo.</div>' : "") +
            (S.necesitaEntrar ? '<div class="r-msg r-msg-bad" style="margin:0;box-shadow:none">La sesión venció. Entre otra vez para sincronizar; lo escaneado sigue guardado.</div>' : "") +
            (rows ? '<div class="r-card">' + rows + "</div>" : '<p class="r-empty">Nada escaneado hoy en este teléfono.</p>') +
            (esIOS ? '<div class="r-card r-res warn"><b>En iPhone, abra la app para que se suba</b><div class="r-meta">iPhone no sincroniza con la app cerrada. En los lectores Android se sube aunque se cierre.</div></div>' : "") +
            '<button class="r-link" data-act="salir" style="text-align:left">Salir de esta cuenta</button>' +
            '</main><div class="m-foot"><div class="m-foot-in" style="margin:0 auto">' +
            (S.necesitaEntrar ? '<button class="btn btn-primary btn-lg" data-act="ir-entrar">Entrar otra vez</button>' : '<button class="btn btn-primary btn-lg" data-act="sync"' + (S.sincronizando ? " disabled" : "") + ">" + (S.sincronizando ? "Sincronizando…" : "Intentar ahora") + "</button>") +
            "</div></div>";
    }

    function vistaSincronizado() {
        const r = S.resultadoSync || { subidos: 0, total: 0, diferencias: [] };
        const d = r.diferencias || [];
        return appbar() + '<main class="m-body"><div class="row"><span class="t-ok">' + ICON.okbig + '</span><h1 class="h1">' + r.subidos + " de " + r.total + " en el ERP</h1></div>" +
            '<p class="lead" style="font-size:15px;line-height:22px">Nada se perdió.' + (d.length ? " Hubo " + d.length + (d.length === 1 ? " diferencia" : " diferencias") + "; la revisa la oficina antes de facturar." : " Sin diferencias.") + "</p>" +
            d.map((x) => '<div class="r-card r-res infoc"><div class="r-row"><b>Diferencia</b><span class="r-chip info">La revisa la oficina</span></div><div style="font-size:14px;line-height:20px;margin-top:4px">' + esc(x) + "</div></div>").join("") +
            '</main><div class="m-foot"><div class="m-foot-in" style="margin:0 auto"><button class="btn btn-primary btn-lg" data-act="' + (S.lote ? "ir-lote" : "ir-hoy") + '">' + (S.lote ? "Volver al despacho" : "Ir al despacho de hoy") + "</button></div></div>";
    }

    // ---------------------------------------------------------------- pintar
    function render() {
        const foco = document.activeElement && document.activeElement.id;
        const selStart = foco && document.activeElement.selectionStart;
        let html;
        switch (S.vista) {
            case "entrar": html = vistaEntrar(); break;
            case "listo": html = vistaListo(); break;
            case "lote": html = vistaLote(); break;
            case "escaneos": html = vistaEscaneos(); break;
            case "cola": html = vistaCola(); break;
            case "sincronizado": html = vistaSincronizado(); break;
            case "inicio": html = '<p style="padding:24px">Abriendo Despacho…</p>'; break;
            default: html = vistaHoy();
        }
        $app.innerHTML = html;
        $app.classList.toggle("flash-ok", S.flash === "ok");
        $app.classList.toggle("flash-bad", S.flash === "bad");
        if (foco) {
            const el = document.getElementById(foco);
            if (el) {
                el.focus();
                try {
                    if (selStart != null) el.setSelectionRange(selStart, selStart);
                } catch (e) {
                    // number/email no admiten selección
                }
            }
        }
        if (DEMO.onRender) { try { DEMO.onRender(S); } catch (e) { /* DEMO */ } }
        if (camaraActiva) {
            const pill = $cam.querySelector(".net");
            if (pill) pill.outerHTML = netPill();
        }
    }

    // ---------------------------------------------------------------- acciones
    $app.addEventListener("input", (ev) => {
        const t = ev.target;
        if (t.id === "manual") S.manual = t.value;
        if (t.id === "otro" && S.sheet) S.sheet.otro = t.value;
        if (t.id === "bultos" && S.sheet) S.sheet.bultos = t.value;
        if (t.id === "buscar") {
            S.buscar = t.value;
            render();
        }
    });
    $app.addEventListener("keydown", (ev) => {
        if (ev.target.id === "manual" && ev.key === "Enter") {
            ev.preventDefault();
            enviarManual();
        }
    });
    function enviarManual() {
        const code = (S.manual || "").trim();
        if (code) {
            S.manual = "";
            const el = document.getElementById("manual");
            if (el) {
                el.value = "";
                el.blur();
            }
            escanear(code, "manual");
        }
    }

    $app.addEventListener("submit", async (ev) => {
        ev.preventDefault();
        const f = ev.target;
        if (f.dataset.form !== "entrar") return;
        const login = f.login.value.trim();
        const password = f.password.value;
        const nombre = (f.tel.value || "").trim() || nombreTelefono();
        S.tel.nombre = nombre;
        await metaSet("telefono", S.tel);
        S.entrando = true;
        S.error = null;
        render();
        try {
            const r = await api("entrar", { body: { login, password } });
            const cambio = S.login && S.login !== r.login;
            S.usuario = r.usuario;
            S.login = r.login;
            S.necesitaEntrar = false;
            await metaSet("sesion", { usuario: r.usuario, login: r.login });
            if (cambio && !pendientes()) {
                // Otra persona en este teléfono: el trabajo bajado se vuelve a bajar con su cuenta.
                S.paquetes = {};
                await tx("paquetes", "readwrite", (s) => s.clear());
            }
            S.vista = "hoy";
            await refrescarHoy();
            await sincronizar();
        } catch (e) {
            S.error = e.red ? "Sin señal: entrar la primera vez necesita señal." : e.message;
        } finally {
            S.entrando = false;
            render();
        }
    });

    document.addEventListener("click", async (ev) => {
        const el = ev.target.closest("[data-act]");
        if (!el) return;
        const act = el.dataset.act;
        if (act === "sheet-fondo" && ev.target !== el) return;
        // El primer toque habilita el sonido en Safari.
        if (audioCtx === null) {
            try {
                audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            } catch (e) {
                audioCtx = undefined;
            }
        }
        switch (act) {
            case "abrir": await abrirLote(el.dataset.id); break;
            case "volver":
            case "ir-hoy":
                S.vista = "hoy"; S.lote = null; S.sheet = null; S.msg = null; S.error = null; S.aviso = null;
                window.scrollTo(0, 0); render(); refrescarHoy(); break;
            case "ir-lote": S.vista = "lote"; render(); break;
            case "tab":
                if (S.tab !== el.dataset.tab) {
                    S.tab = el.dataset.tab; S.msg = null; window.scrollTo(0, 0); render();
                    if (S.tab === "cierre") sincronizar();
                }
                break;
            case "elegir": {
                const id = parseInt(el.dataset.id);
                S.msg = null;
                S.activo = S.activo === id ? null : id;
                render();
                if (S.activo) tomar(S.activo);
                break;
            }
            case "enviar": enviarManual(); break;
            case "camara": abrirCamara(); break;
            case "hoja": if (DEMO.abrirHoja) DEMO.abrirHoja(); break; // DEMO
            case "cam-cerrar": cerrarCamara(); render(); break;
            case "limpiar": S.msg = null; render(); break;
            case "limpiar-aviso": S.aviso = null; render(); break;
            case "terminar": abrirTerminar(); break;
            case "sheet-fondo":
            case "sheet-cerrar": S.sheet = null; render(); break;
            case "sheet-ok": await confirmarTerminar(); break;
            case "motivo": S.sheet.motivo = el.dataset.m; S.sheet.error = null; render(); break;
            case "cerrar": await cerrar(); break;
            case "bajar": await bajarTodo(); break;
            case "ver-cola":
                if (S.vista !== "entrar") { S._antes = S.vista === "cola" ? S._antes : S.vista; S.vista = "cola"; window.scrollTo(0, 0); render(); }
                break;
            case "atras": S.vista = S._antes && S._antes !== "cola" && S._antes !== "sincronizado" ? S._antes : S.lote ? "lote" : "hoy"; render(); break;
            case "sync": await sincronizar(true); break;
            case "escaneos": S.vista = "escaneos"; window.scrollTo(0, 0); render(); break;
            case "filtro": S.filtros[el.dataset.f] = !S.filtros[el.dataset.f]; render(); break;
            case "agrupar": S.agrupar = el.dataset.g; render(); break;
            case "ir-entrar": S.vista = "entrar"; S.error = null; render(); break;
            case "salir":
                if (pendientes()) {
                    S.error = null;
                    alert("Quedan " + pendientes() + " por sincronizar. Espere a tener señal antes de salir.");
                    break;
                }
                try {
                    await api("salir", { body: {} });
                } catch (e) {
                    // sin señal: se sale igual en el teléfono
                }
                S.usuario = null;
                S.paquetes = {};
                await tx("paquetes", "readwrite", (s) => s.clear());
                await metaSet("sesion", {});
                S.vista = "entrar";
                render();
                break;
        }
    });
    $cam.addEventListener("click", (ev) => {
        const el = ev.target.closest("[data-act]");
        if (!el) return;
        if (el.dataset.act === "cam-cerrar") {
            cerrarCamara();
            render();
        } else if (el.dataset.act === "ver-cola") {
            cerrarCamara();
            S._antes = S.vista;
            S.vista = "cola";
            render();
        }
    });

    // DEMO: sin service worker.
    iniciar().catch((e) => {
        $app.innerHTML = '<p style="padding:24px">No se pudo abrir Despacho: ' + esc(e && e.message) + "</p>";
    });
    window.__axd = S; // para las pruebas automáticas
    DEMO.escanear = (codigo) => escanear(codigo, "lector"); // DEMO
    DEMO.efectivo = (id) => efectivo(id); // DEMO
    DEMO.pendientes = () => pendientes(); // DEMO
})();
