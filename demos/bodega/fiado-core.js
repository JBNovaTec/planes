/* JB NOVA · Núcleo del fiado (cuaderno digital). Lo usan la Web Pro y el panel.
   El fiado es un pedido a crédito del panel base (credito:true, pagos = abonos). Aquí se agrupa por cliente
   y se guarda el cupo de cada uno en DB_DEMO.CUPOS. En un cliente real el cupo va en la hoja "Clientes". */
(function () {
  "use strict";
  var DB = window.DB_DEMO, K = DB.CUPOS, DIAS = DB.FIADO_DIAS || 15;
  var r2 = function (n) { return Math.round(n * 100) / 100; };
  var pad = function (n) { return String(n).padStart(2, "0"); };
  var dkey = function (v) { var d = new Date(v); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  var telK = function (t) { return String(t || "").replace(/\D/g, "").slice(-8); };
  var days = function (a, b) { return Math.floor((new Date(dkey(b || Date.now()) + "T12:00:00") - new Date(dkey(a) + "T12:00:00")) / 864e5); };
  function cupos() { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } }
  function setCupo(tel, patch) { var c = cupos(), k = telK(tel); c[k] = Object.assign(c[k] || { cupo: DB.CUPO_BASE || 20 }, patch); try { localStorage.setItem(K, JSON.stringify(c)); } catch (e) {} return c[k]; }
  var saldo = function (o) { return o.credito && o.estado === "Crédito" ? r2(o.total - (o.abonado || 0)) : 0; };
  function cuenta(orders, tel, clientes) {
    var k = telK(tel); if (k.length < 7) return null;
    var mine = orders.filter(function (o) { return telK(o.telefono) === k && o.estado !== "Cancelado"; });
    var cr = mine.filter(function (o) { return o.credito; }), abiertos = cr.filter(function (o) { return o.estado === "Crédito"; }).sort(function (a, b) { return Date.parse(a.fecha) - Date.parse(b.fecha); });
    var pend = mine.filter(function (o) { return o.estado === "Pendiente" && /fiado/i.test(o.pago); });
    var cfg = cupos()[k], cli = (clientes || []).find(function (c) { return telK(c.telefono) === k; });
    if (!cfg && !cr.length && !pend.length) return null;
    var pagos = []; cr.forEach(function (o) { (o.pagos || []).forEach(function (p) { pagos.push({ f: p.f, m: +p.m, mt: p.mt, o: o.id }); }); }); pagos.sort(function (a, b) { return String(b.f).localeCompare(String(a.f)); });
    var s = r2(abiertos.reduce(function (a, o) { return a + saldo(o); }, 0)), sp = r2(pend.reduce(function (a, o) { return a + o.total; }, 0)), cupo = cfg ? +cfg.cupo : (DB.CUPO_BASE || 20);
    var hoy = dkey(Date.now()), vencido = abiertos.some(function (o) { var v = (o.venc || [])[0]; return v && v.f < hoy; });
    var ref = abiertos[0] || pend[0] || cr[cr.length - 1] || {};
    return { tel: k, cliente: (cli && cli.nombre) || ref.cliente || "", telefono: (cli && cli.telefono) || ref.telefono || tel, saldo: s, porAprobar: sp, cupo: cupo, disp: r2(Math.max(0, cupo - s - sp)), bloqueado: !!(cfg && cfg.bloqueado), nota: (cfg && cfg.nota) || "",
      abiertos: abiertos, pendientes: pend, pagos: pagos, ultimo: pagos[0] || null, desde: abiertos.length ? days(abiertos[0].fecha) : 0, vencido: vencido, habilitado: !!cfg };
  }
  function todos(orders, clientes) { var ks = {}; orders.forEach(function (o) { if ((o.credito || /fiado/i.test(o.pago)) && telK(o.telefono).length >= 7) ks[telK(o.telefono)] = o.telefono; }); Object.keys(cupos()).forEach(function (k) { if (!ks[k]) { var c = (clientes || []).find(function (x) { return telK(x.telefono) === k; }); ks[k] = c ? c.telefono : k; } });
    return Object.keys(ks).map(function (k) { return cuenta(orders, ks[k], clientes); }).filter(Boolean); }
  /* ¿se le puede fiar este monto? */
  function puede(c, monto) { if (!c || !c.habilitado) return { ok: false, why: "Este teléfono no tiene cuenta de fiado. Pídela en la bodega." }; if (c.bloqueado) return { ok: false, why: "Tu fiado está en pausa. Pasa por la bodega para ponerte al día." };
    if (c.vencido) return { ok: false, why: "Tienes un fiado con más de " + DIAS + " días. Abona y lo reactivamos." }; if (monto > c.disp + .005) return { ok: false, why: "Te quedan $" + c.disp.toFixed(2) + " de cupo." }; return { ok: true }; }
  window.FIADO = { K: K, DIAS: DIAS, telK: telK, cupos: cupos, setCupo: setCupo, cuenta: cuenta, todos: todos, puede: puede, saldo: saldo, days: days, dkey: dkey };
})();
