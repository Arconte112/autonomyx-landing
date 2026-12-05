/* Servidor simulado de la demo de Despacho (sitio de AUTONOMYX).
 * Responde en el navegador a las mismas llamadas que la app real hace al ERP (/despacho/api/...), con una
 * distribuidora, clientes y productos FICTICIOS. No hay backend ni datos reales: todo vive en esta pestaña y
 * se borra al recargar. «Sin señal» hace que las llamadas fallen como falla la red. */
(function () {
    "use strict";
    const V = window.AxValidador;

    const DEMO = (window.AXD_DEMO = window.AXD_DEMO || {});

    // Cada visita empieza de cero, con su propia base: otra pestaña abierta con la demo no la bloquea.
    const visita = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    DEMO.db = "axd-demo-" + visita;
    DEMO.cola = "axd-demo-cola-" + visita;
    try {
        for (let i = localStorage.length - 1; i >= 0; i--) {
            const k = localStorage.key(i);
            if (k && k.startsWith("axd-demo-cola-") && k !== DEMO.cola) localStorage.removeItem(k);
        }
        if (indexedDB.databases) {
            indexedDB.databases().then((dbs) => {
                for (const d of dbs) if (d.name && d.name.startsWith("axd-demo-") && d.name !== DEMO.db) indexedDB.deleteDatabase(d.name);
            }).catch(() => null);
        }
        window.addEventListener("pagehide", () => {
            try {
                localStorage.removeItem(DEMO.cola);
                indexedDB.deleteDatabase(DEMO.db);
            } catch (e) {
                // se limpia en la próxima visita
            }
        });
    } catch (e) {
        // sin almacenamiento: la app avisa
    }
    DEMO.empresa = "Distribuidora Ámbar";
    DEMO.usuario = "Marta Rosario";
    DEMO.login = "marta@ambar.example";
    DEMO.offline = false;

    const ahora = () => new Date();
    const dia = (n) => {
        const d = new Date();
        d.setUTCHours(12, 0, 0, 0);
        d.setUTCDate(d.getUTCDate() + n);
        return d.toISOString().slice(0, 19);
    };
    const p2 = (n) => String(n).padStart(2, "0");
    function horaTxt(d) {
        let h = d.getHours();
        const ap = h >= 12 ? "pm" : "am";
        h = h % 12 || 12;
        return p2(d.getDate()) + "/" + p2(d.getMonth() + 1) + " " + p2(h) + ":" + p2(d.getMinutes()) + " " + ap;
    }
    const clone = (o) => JSON.parse(JSON.stringify(o));

    // ---------------------------------------------------------------- catálogo ficticio
    // [id, nombre, ref, código de unidad, empaque, factor, código del empaque, con lote]
    const PRODUCTOS = [
        [101, "Arroz selecto 10 lb", "ARZ-10", "7460912000101", "Fardo", 4, "2002000000101", false],
        [102, "Aceite vegetal 1 galón", "ACE-1G", "7460912000102", "Caja", 4, "2002000000102", false],
        [103, "Leche evaporada 315 g", "LEV-315", "7460912000103", "Caja", 48, "2002000000103", true],
        [104, "Espagueti 400 g", "ESP-400", "7460912000104", "Caja", 20, "2002000000104", false],
        [105, "Salsa de tomate 8 oz", "SAL-8", "7460912000105", "Caja", 48, "2002000000105", false],
        [106, "Detergente en polvo 1 kg", "DET-1K", "7460912000106", "Caja", 12, "2002000000106", false],
        [107, "Jugo de naranja 1 L", "JUG-1L", "7460912000107", "Caja", 12, "2002000000107", true],
        [108, "Café molido 1 lb", "CAF-1L", "7460912000108", "Caja", 24, "2002000000108", false],
        [109, "Galletas de soda 12 u", "GAL-12", "7460912000109", "Caja", 24, "2002000000109", false],
    ];
    const UBIC = { 101: "Pasillo 1 · A1", 102: "Pasillo 1 · B3", 103: "Pasillo 2 · A2", 104: "Pasillo 3 · A1", 105: "Pasillo 3 · C2",
        106: "Pasillo 4 · B1", 107: "Cuarto frío · 2", 108: "Pasillo 2 · C4", 109: "Pasillo 3 · B2" };
    const prod = (id) => PRODUCTOS.find((p) => p[0] === id);
    const productos = {};
    const empaques = {};
    for (const [id, nombre, , cod, emp, factor, codEmp, conLote] of PRODUCTOS) {
        productos[cod] = { product_id: id, nombre, tracking: conLote ? "lot" : "none" };
        empaques[codEmp] = { product_id: id, nombre, tracking: conLote ? "lot" : "none", cantidad: factor, como: emp.toLowerCase() };
    }
    // Lotes: uno VENCIDO para que el teléfono lo rechace, y los vigentes.
    const LOTES = [
        [9001, "LE-2611", 103, dia(-6), 40],
        [9002, "LE-2702", 103, dia(68), 144],
        [9003, "LE-2705", 103, dia(160), 288],
        [9011, "JN-2612", 107, dia(19), 36],
        [9012, "JN-2703", 107, dia(110), 96],
    ];
    const lotes = {};
    const quants = {};
    const disponible = {};
    for (const [lid, name, pid, vence, cant] of LOTES) {
        lotes[name] = { lot_id: lid, product_id: pid, nombre: prod(pid)[1], tracking: "lot", vence };
        (quants[String(pid)] = quants[String(pid)] || []).push({ lot_id: lid, lote: name, vence, cantidad: cant });
        disponible[String(lid)] = cant;
    }
    const UBICACION = 8;
    const existencias = { [UBICACION]: { quants, disponible } };

    let moveSeq = 700;
    function linea(pid, cantidad) {
        const p = prod(pid);
        const empaque = { nombre: p[4], factor: p[5] };
        const base = { empaque, pedido: cantidad };
        const vigentes = p[7] ? (quants[String(pid)] || []).filter((q) => new Date(q.vence + "Z") > ahora()) : [];
        return {
            move_id: ++moveSeq, producto: p[1], ref: p[2], codigo: p[3], pedido: cantidad, pedido_txt: V.partir(base, cantidad),
            escaneado: 0, empaque, lotes: [], lote_sugerido: vigentes[0] ? vigentes[0].lote : null, ubicacion: UBIC[pid],
            con_lote: p[7], product_id: pid, activa: true, reservados: vigentes[0] ? [vigentes[0].lot_id] : [], por_lote: {},
        };
    }
    function cliente(picking, cli, ciudad, orden, pedido, lineas) {
        return {
            picking_id: picking, transferencia: "AMB/SAL/0" + picking, pedido, cliente: cli, ciudad, orden,
            prep: "pendiente", falta_motivo: null, prep_por: null, prep_fecha: "", bultos: 0, cargados: [], cargado: false,
            cargado_por: null, cargado_fecha: "", lineas, completo: false, productos: lineas.map((l) => l.product_id),
            ubicacion_id: UBICACION, tomado_por: null,
        };
    }
    const MOTIVOS = ["No hay existencia", "Producto dañado", "Lote vencido o por vencer", "El cliente lo quitó del pedido", "No cabe en el camión"];

    function paqueteBase(id, nombre, ruta, camion, chofer, clientes) {
        return {
            lote: { id, nombre, ruta, camion, chofer, cerrado: false, cerrado_por: null, cerrado_fecha: "", puede_facturar: false, facturas: [], por_facturar: [] },
            clientes, motivos: MOTIVOS, rechazos: [], diferencias: [], productos, empaques, lotes, existencias, bultos: {},
        };
    }

    const temprano = (() => {
        const d = ahora();
        d.setMinutes(d.getMinutes() - 25);
        return horaTxt(d);
    })();

    // Ruta que el visitante trabaja: cuatro clientes en orden de entrega. El último ya lo preparó otra persona.
    const ruta = paqueteBase(41, "DESP/0041", "Ruta Este · La Romana", "L-204", "Julio Ferreras", [
        cliente(501, "Colmado La Esquina", "La Romana", 1, "PV-1041", [linea(101, 4), linea(102, 4), linea(103, 48)]),
        cliente(502, "Supermercado Brisas", "Villa Hermosa", 2, "PV-1042", [linea(104, 20), linea(106, 24)]),
        cliente(503, "Colmado Hermanos Rijo", "Guaymate", 3, "PV-1043", [linea(108, 24), linea(105, 2)]),
        cliente(504, "Minimarket Las Palmas", "Bayahíbe", 4, "PV-1044", [linea(102, 8), linea(105, 48)]),
    ]);
    {
        const c = ruta.clientes[3];
        c.lineas.forEach((l) => (l.escaneado = l.pedido));
        c.completo = true;
        c.prep = "hecho";
        c.bultos = 2;
        c.prep_por = "José Batista";
        c.prep_fecha = temprano;
    }
    // Otro camión del día: sus bultos sirven para «NO en este camión».
    const otra = paqueteBase(42, "DESP/0042", "Ruta Sur · Baní", "L-317", "Rafael Cuevas", [
        cliente(601, "Colmado El Faro", "Baní", 1, "PV-1051", [linea(109, 48), linea(101, 8)]),
        cliente(602, "Súper Económico", "Paya", 2, "PV-1052", [linea(104, 40)]),
    ]);
    otra.clientes.forEach((c) => {
        c.lineas.forEach((l) => (l.escaneado = l.pedido));
        c.completo = true;
        c.prep = "hecho";
        c.bultos = 2;
        c.prep_por = "José Batista";
        c.prep_fecha = temprano;
    });
    const SERVIDOR = { 41: ruta, 42: otra };
    const bultos = {};
    for (const p of Object.values(SERVIDOR)) {
        for (const c of p.clientes) bultos[String(c.picking_id)] = { batch_id: p.lote.id, ruta: p.lote.ruta, placa: p.lote.camion, cliente: c.cliente };
    }
    for (const p of Object.values(SERVIDOR)) p.bultos = bultos;
    const versiones = { 41: 1, 42: 1 };
    const vistos = new Map();

    // Lo que la página necesita para su hoja de códigos.
    DEMO.catalogo = { productos: PRODUCTOS.map(([id, nombre, ref, cod, emp, factor, codEmp, conLote]) => ({ id, nombre, cod, emp, factor, codEmp, conLote })), lotes: LOTES.map(([id, name, pid, vence]) => ({ id, name, pid, vence })) };
    DEMO.otroBulto = "AXB601-1";
    DEMO.otroCliente = "Colmado El Faro";
    DEMO.detergenteDisponible = 12; // en el almacén solo queda una caja

    // ---------------------------------------------------------------- endpoints
    function lista() {
        return Object.values(SERVIDOR).map((p) => ({
            id: p.lote.id, nombre: p.lote.nombre, ruta: p.lote.ruta, camion: p.lote.camion, chofer: p.lote.chofer,
            clientes: p.clientes.length, preparados: p.clientes.filter((c) => c.prep !== "pendiente").length,
            cargados: p.clientes.filter((c) => c.cargado || c.prep === "sin").length, rechazos: p.rechazos.length, cerrado: p.lote.cerrado,
        }));
    }

    function aplicarEvento(ev) {
        const p = SERVIDOR[ev.lote_id];
        if (!p) return { resultado: "rechazado", motivo: "Ese despacho ya no existe." };
        const c = p.clientes.find((x) => x.picking_id === ev.picking_id);
        if (ev.tipo === "escaneo") {
            if (!ev.ok) {
                p.rechazos.unshift({ hora: ev.hora_txt, usuario: ev.usuario, codigo: ev.codigo, motivo: ev.mensaje, cliente: c ? c.cliente : null, etapa: ev.etapa === "carga" ? "Carga" : "Preparación" });
                return { resultado: "aplicado", ok: false };
            }
            // El ERP vuelve a validar con lo que tiene.
            const res = ev.etapa === "prep" ? V.escanearPrep(p, ev.codigo, ev.picking_id, new Date(ev.hecho_en)) : V.escanearCarga(p, ev.codigo);
            const fueraDeOrden = !res.ok && ev.etapa === "carga" && /^Todavía no/.test(res.mensaje);
            if (res.ok || fueraDeOrden) {
                V.aplicar(p, Object.assign({}, ev, { efecto: res.efecto || ev.efecto }), ev.usuario);
                return { resultado: "aplicado", ok: true, mensaje: res.mensaje };
            }
            if (/ya se cargó/.test(res.mensaje)) return { resultado: "ya_estaba", mensaje: res.mensaje };
            const resumen = "El teléfono aceptó " + ev.codigo + (c ? " para " + c.cliente : "") + "; el ERP no: " + res.mensaje;
            p.diferencias.push({ resumen, cliente: c ? c.cliente : null, estado: "abierta" });
            return { resultado: "diferencia", motivo: resumen };
        }
        if (ev.tipo === "terminar") {
            if (!c) return { resultado: "rechazado", motivo: "Ese cliente no está en este despacho." };
            if (c.prep !== "pendiente") {
                const resumen = c.cliente + ": preparado dos veces (otro teléfono lo terminó primero).";
                p.diferencias.push({ resumen, cliente: c.cliente, estado: "abierta" });
                return { resultado: "diferencia", motivo: resumen };
            }
            V.aplicar(p, ev, ev.usuario);
            return { resultado: "aplicado" };
        }
        return { resultado: "rechazado", motivo: "Evento desconocido." };
    }

    function responder(path, url, body) {
        if (path === "entrar") return { usuario: DEMO.usuario, login: (body && body.login) || DEMO.login };
        if (path === "salir") return { ok: true };
        if (path === "hoy") {
            return { usuario: DEMO.usuario, login: DEMO.login, telefono: {}, despachos: lista(), motivos: MOTIVOS, hoy: dia(0).slice(0, 10), ahora: ahora().toISOString().slice(0, 19) };
        }
        if (path === "paquete") {
            const id = parseInt(url.searchParams.get("lote"));
            const p = SERVIDOR[id];
            if (!p) return { status: 404, data: { error: "Ese despacho no existe." } };
            const version = "demo-" + id + "-" + versiones[id];
            const bajado_en = ahora().toISOString().slice(0, 19);
            if (url.searchParams.get("version") === version) return { sin_cambios: true, bajado_en };
            return Object.assign(clone(p), { version, bajado_en });
        }
        if (path === "tomar") return { ok: true, tomado_por: DEMO.usuario };
        if (path === "eventos") {
            const resultados = [];
            for (const ev of (body && body.eventos) || []) {
                if (vistos.has(ev.uuid)) {
                    resultados.push(Object.assign({}, vistos.get(ev.uuid), { uuid: ev.uuid, resultado: "ya_estaba" }));
                    continue;
                }
                const r = aplicarEvento(ev);
                r.uuid = ev.uuid;
                vistos.set(ev.uuid, r);
                if (SERVIDOR[ev.lote_id]) versiones[ev.lote_id] += 1;
                resultados.push(r);
            }
            return { resultados, telefono: {} };
        }
        if (path === "cerrar") {
            const p = SERVIDOR[body && body.lote_id];
            if (!p) return { status: 404, data: { error: "Ese despacho no existe." } };
            const falta = p.clientes.filter((c) => c.prep === "pendiente" || (c.prep === "hecho" && !c.cargado));
            if (falta.length) return { status: 400, data: { error: "Falta preparar o cargar: " + falta.map((c) => c.cliente).join(", ") + "." } };
            p.lote.cerrado = true;
            p.lote.cerrado_por = DEMO.usuario;
            p.lote.cerrado_fecha = horaTxt(ahora());
            p.lote.por_facturar = p.clientes.filter((c) => c.cargado).map((c) => c.pedido);
            versiones[p.lote.id] += 1;
            return { ok: true };
        }
        if (path === "estado") return SERVIDOR[parseInt(url.searchParams.get("lote"))] || {};
        return { status: 404, data: { error: "No existe." } };
    }

    const fetchReal = window.fetch.bind(window);
    const espera = (ms) => new Promise((r) => setTimeout(r, ms));
    window.fetch = async function (input, init) {
        const raw = typeof input === "string" ? input : input.url;
        const url = new URL(raw, location.href);
        const i = url.pathname.indexOf("/despacho/api/");
        if (i < 0) return fetchReal(input, init);
        const path = url.pathname.slice(i + "/despacho/api/".length);
        await espera(path === "eventos" || path === "paquete" ? 380 : 160);
        if (DEMO.offline) throw new TypeError("Failed to fetch");
        let body = null;
        try {
            body = init && init.body ? JSON.parse(init.body) : null;
        } catch (e) {
            body = null;
        }
        let out = responder(path, url, body);
        let status = 200;
        if (out && out.status && out.data) {
            status = out.status;
            out = out.data;
        }
        return new Response(JSON.stringify(out), { status, headers: { "Content-Type": "application/json" } });
    };

    // Sonido y vibración: los códigos se tocan en la página, fuera de este marco, así que se usan los de la página,
    // que ya tiene el permiso del toque. Sin un toque todavía, no suenan ni vibran (como en la app real).
    try {
        const arriba = window.parent !== window ? window.parent : null;
        if (arriba && arriba.AudioContext) {
            const Propio = window.AudioContext || window.webkitAudioContext;
            window.AudioContext = function () {
                try {
                    return new arriba.AudioContext();
                } catch (e) {
                    return new Propio();
                }
            };
        }
        const activo = () => {
            const a = (arriba || window).navigator.userActivation;
            return !a || a.hasBeenActive;
        };
        const nav = (arriba || window).navigator;
        if (nav.vibrate) {
            Object.defineProperty(navigator, "vibrate", { configurable: true, value: (p) => (activo() ? nav.vibrate(p) : false) });
        }
    } catch (e) {
        // sin sonido ni vibración
    }

    // La página prende y apaga la señal.
    DEMO.setOffline = function (off) {
        DEMO.offline = !!off;
        window.dispatchEvent(new Event(off ? "offline" : "online"));
    };
})();
