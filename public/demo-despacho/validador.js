/* Validador del despacho en el teléfono: las mismas reglas y los mismos mensajes que ax_despacho en el ERP
 * (_ax_escanear_prep, _ax_escanear_carga y ax_despacho_terminar_cliente), aplicadas al paquete bajado más lo
 * escaneado en el teléfono. La tabla de casos de tests/ comprueba que los dos responden igual. */
(function (root, factory) {
    if (typeof module === "object" && module.exports) {
        module.exports = factory();
    } else {
        root.AxValidador = factory();
    }
})(typeof self !== "undefined" ? self : this, function () {
    "use strict";

    const BULTO_RE = /^AXB(\d+)-(\d+)$/;
    const EPS = 0.005;

    function qty(q) {
        q = Number(q) || 0;
        return Number.isInteger(q) ? q : Math.round(q * 100) / 100;
    }
    function cmp(a, b) {
        const d = a - b;
        return Math.abs(d) < EPS ? 0 : d > 0 ? 1 : -1;
    }
    function fecha(iso) {
        if (!iso) {
            return null;
        }
        return new Date(iso.endsWith("Z") ? iso : iso + "Z");
    }
    function ddmmyyyy(iso) {
        const d = fecha(iso);
        const p = (n) => String(n).padStart(2, "0");
        return p(d.getUTCDate()) + "/" + p(d.getUTCMonth() + 1) + "/" + d.getUTCFullYear();
    }

    /** «2 × caja de 24 + 3 u», como _ax_partir. */
    function partir(linea, q) {
        const emp = linea.empaque;
        if (!emp || q < emp.factor) {
            return qty(q) + " u";
        }
        const cajas = Math.floor(q / emp.factor);
        const resto = q - cajas * emp.factor;
        return cajas + " × " + emp.nombre.toLowerCase() + (resto ? " + " + qty(resto) + " u" : "");
    }

    /** Qué es un código: bulto, producto (unidad), empaque (caja) o lote; como _ax_resolver. */
    function resolver(paq, codigo) {
        const m = BULTO_RE.exec(codigo);
        if (m) {
            return { tipo: "bulto", picking_id: parseInt(m[1]), bulto: parseInt(m[2]) };
        }
        const p = paq.productos[codigo];
        if (p) {
            return { tipo: "producto", product_id: p.product_id, nombre: p.nombre, tracking: p.tracking, cantidad: 1, lot: null, como: "unidad" };
        }
        const e = paq.empaques[codigo];
        if (e) {
            return { tipo: "producto", product_id: e.product_id, nombre: e.nombre, tracking: e.tracking, cantidad: e.cantidad, lot: null, como: e.como };
        }
        const l = paq.lotes[codigo];
        if (l) {
            return {
                tipo: "producto", product_id: l.product_id, nombre: l.nombre, tracking: l.tracking, cantidad: 1,
                lot: { id: l.lot_id, name: codigo, vence: l.vence }, como: "unidad",
            };
        }
        return { tipo: "desconocido" };
    }

    function nombreLote(paq, lotId) {
        for (const [name, l] of Object.entries(paq.lotes)) {
            if (l.lot_id === lotId) {
                return { id: lotId, name, vence: l.vence };
            }
        }
        return null;
    }

    function cliente(paq, pickingId) {
        return paq.clientes.find((c) => c.picking_id === pickingId);
    }

    /** Escaneo de preparación. Devuelve {ok, mensaje, efecto?}; el efecto se aplica con aplicar(). */
    function escanearPrep(paq, codigo, pickingId, ahora) {
        ahora = ahora || new Date();
        const c = cliente(paq, pickingId);
        if (!c) {
            return { ok: false, mensaje: "Elija primero el cliente que está preparando.", sinRegistro: true };
        }
        const r = resolver(paq, codigo);
        const cli = c.cliente;
        if (r.tipo === "bulto") {
            return { ok: false, mensaje: "Es una etiqueta de bulto: se escanea en la carga." };
        }
        if (r.tipo === "desconocido") {
            return { ok: false, mensaje: "Código no reconocido: " + codigo + "." };
        }
        if (c.prep !== "pendiente") {
            return { ok: false, mensaje: "La preparación de " + cli + " ya se terminó." };
        }
        let lot = r.lot;
        const q = r.cantidad;
        const lineas = c.lineas.filter((l) => l.product_id === r.product_id && l.activa !== false);
        if (!lineas.length) {
            const otros = [];
            for (const o of paq.clientes) {
                if (o.picking_id !== pickingId && (o.productos || []).includes(r.product_id) && !otros.includes(o.cliente)) {
                    otros.push(o.cliente);
                }
            }
            const extra = otros.length ? " Va en el pedido de " + otros.join(", ") + "." : "";
            return { ok: false, mensaje: r.nombre + " no va en el pedido de " + cli + "." + extra };
        }
        const linea = lineas[0];
        const ex = (paq.existencias[String(c.ubicacion_id)] || { quants: {}, disponible: {} });
        if (r.tracking === "lot" && !lot) {
            const quants = (ex.quants[String(r.product_id)] || []).filter((x) => !x.vence || fecha(x.vence) > ahora);
            const cand = [];
            for (const id of linea.reservados || []) {
                if (!cand.includes(id)) {
                    cand.push(id);
                }
            }
            for (const x of quants) {
                if (!cand.includes(x.lot_id)) {
                    cand.push(x.lot_id);
                }
            }
            for (const id of cand) {
                const disp = quants.filter((x) => x.lot_id === id).reduce((s, x) => s + x.cantidad, 0);
                if (cmp((linea.por_lote[String(id)] || 0) + q, disp) <= 0) {
                    lot = nombreLote(paq, id);
                    break;
                }
            }
            if (!lot && cand.length) {
                lot = nombreLote(paq, cand[0]);
            }
            if (!lot) {
                return { ok: false, mensaje: "No hay un lote vigente de " + r.nombre + " en el almacén." };
            }
        }
        if (lot) {
            if (lot.vence && fecha(lot.vence) <= ahora) {
                return { ok: false, mensaje: "Lote " + lot.name + " VENCIDO el " + ddmmyyyy(lot.vence) + ". No se despacha." };
            }
            const disponible = ex.disponible[String(lot.id)] || 0;
            if (cmp((linea.por_lote[String(lot.id)] || 0) + q, disponible) > 0) {
                return { ok: false, mensaje: "El lote " + lot.name + " no tiene esa cantidad en el almacén (quedan " + qty(disponible) + ")." };
            }
        }
        const ya = linea.escaneado;
        if (cmp(ya + q, linea.pedido) > 0) {
            const falta = linea.pedido - ya;
            let msg = "Excede el pedido de " + cli + ": lleva " + qty(linea.pedido) + " de " + r.nombre + " y ya hay " + qty(ya) + ".";
            if (r.como !== "unidad" && falta > 0) {
                msg += " Faltan " + qty(falta) + ": escanee unidades.";
            }
            return { ok: false, mensaje: msg };
        }
        const total = ya + q;
        let msg = "+" + qty(q) + " " + (r.como === "unidad" ? r.nombre : "(" + r.como + ") " + r.nombre) + " · " + qty(total) + "/" + qty(linea.pedido);
        if (lot) {
            msg += " · lote " + lot.name;
        }
        return {
            ok: true, mensaje: msg,
            efecto: { move_id: linea.move_id, product_id: r.product_id, lot_id: lot ? lot.id : null, lote: lot ? lot.name : null, cantidad: q },
        };
    }

    /** Escaneo de carga, como _ax_escanear_carga (con los bultos de todos los camiones del día). */
    function escanearCarga(paq, codigo) {
        const r = resolver(paq, codigo);
        if (r.tipo !== "bulto") {
            return { ok: false, mensaje: "En la carga se escanea la etiqueta de cada bulto." };
        }
        const n = r.bulto;
        const c = cliente(paq, r.picking_id);
        if (!c) {
            const otro = paq.bultos[String(r.picking_id)];
            if (!otro) {
                return { ok: false, mensaje: "Etiqueta de bulto desconocida.", efecto: { bulto: n } };
            }
            return {
                ok: false, efecto: { bulto: n },
                mensaje: "Bulto de " + otro.cliente + ": va en " + otro.ruta + (otro.placa ? " (" + otro.placa + ")" : "") + ", NO en este camión.",
            };
        }
        const cli = c.cliente;
        if (c.prep !== "hecho") {
            return { ok: false, mensaje: "La preparación de " + cli + " no está terminada.", picking_id: c.picking_id, efecto: { bulto: n } };
        }
        if (n < 1 || n > c.bultos) {
            return { ok: false, mensaje: cli + " tiene " + c.bultos + " bultos; la etiqueta " + n + " no existe.", picking_id: c.picking_id, efecto: { bulto: n } };
        }
        if (c.cargados.includes(n)) {
            return { ok: false, mensaje: "El bulto " + n + " de " + cli + " ya se cargó.", picking_id: c.picking_id, efecto: { bulto: n } };
        }
        const antes = paq.clientes.filter(
            (p) => p.picking_id !== c.picking_id && p.prep === "hecho" && !p.cargado && p.bultos && p.orden > c.orden
        );
        if (antes.length) {
            const p0 = antes[antes.length - 1];
            return { ok: false, mensaje: "Todavía no: primero se carga " + p0.cliente + ", que se entrega después.", picking_id: c.picking_id, efecto: { bulto: n } };
        }
        let msg = "Bulto " + n + " de " + c.bultos + " · " + cli;
        if (c.cargados.length + 1 >= c.bultos) {
            msg += " · cliente cargado completo";
        }
        return { ok: true, mensaje: msg, picking_id: c.picking_id, efecto: { bulto: n } };
    }

    /** Lo que falta para terminar un cliente, como ax_despacho_terminar_cliente. Devuelve el error o null. */
    function validarTerminar(c, bultos, motivo) {
        const faltan = c.lineas.filter((l) => l.activa !== false && cmp(l.escaneado, l.pedido) < 0);
        const total = c.lineas.reduce((s, l) => s + l.escaneado, 0);
        if (c.prep !== "pendiente") {
            return "La preparación de este cliente ya se terminó.";
        }
        if (faltan.length && !(motivo || "").trim()) {
            return "Faltan " + faltan.map((l) => qty(l.pedido - l.escaneado) + " " + l.producto).join(", ") + ". Indique el motivo para terminar.";
        }
        if (Math.abs(total) >= EPS && !(parseInt(bultos) >= 1)) {
            return "Indique cuántos bultos salen para este cliente (al menos 1).";
        }
        return null;
    }

    /** Aplica al paquete el efecto de un evento aceptado (en el teléfono), sin volver a validar. */
    function aplicar(paq, ev, usuario) {
        if (!ev.ok && ev.tipo === "escaneo") {
            return;
        }
        if (ev.tipo === "escaneo" && ev.etapa === "prep") {
            const c = cliente(paq, ev.picking_id);
            const l = c && c.lineas.find((x) => x.move_id === ev.efecto.move_id);
            if (!l) {
                return;
            }
            l.escaneado = qty(l.escaneado + ev.efecto.cantidad);
            if (ev.efecto.lot_id) {
                const k = String(ev.efecto.lot_id);
                l.por_lote[k] = (l.por_lote[k] || 0) + ev.efecto.cantidad;
                const txt = {};
                for (const [id, q] of Object.entries(l.por_lote)) {
                    const lot = nombreLote(paq, parseInt(id));
                    txt[lot ? lot.name : id] = q;
                }
                l.lotes = Object.entries(txt).map(([n, q]) => n + " (" + qty(q) + ")");
            }
            c.completo = c.lineas.every((x) => cmp(x.escaneado, x.pedido) >= 0);
        } else if (ev.tipo === "escaneo" && ev.etapa === "carga") {
            const c = cliente(paq, ev.picking_id);
            if (!c || c.cargados.includes(ev.efecto.bulto)) {
                return;
            }
            c.cargados.push(ev.efecto.bulto);
            c.cargados.sort((a, b) => a - b);
            if (c.cargados.length >= c.bultos) {
                c.cargado = true;
                c.cargado_por = ev.usuario || usuario;
                c.cargado_fecha = ev.hora_txt;
            }
        } else if (ev.tipo === "terminar") {
            const c = cliente(paq, ev.picking_id);
            if (!c || c.prep !== "pendiente") {
                return;
            }
            const total = c.lineas.reduce((s, l) => s + l.escaneado, 0);
            c.prep = Math.abs(total) < EPS ? "sin" : "hecho";
            c.bultos = c.prep === "hecho" ? parseInt(ev.bultos) || 1 : 0;
            c.falta_motivo = ev.motivo || null;
            c.prep_por = ev.usuario || usuario;
            c.prep_fecha = ev.hora_txt;
        }
    }

    return { resolver, escanearPrep, escanearCarga, validarTerminar, aplicar, partir, qty };
});
