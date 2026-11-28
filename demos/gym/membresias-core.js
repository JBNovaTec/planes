/* JB NOVA · Núcleo de membresías (gimnasios, academias, clubes). Lo usan la Web Pro y el panel.
   Guarda los miembros en DB_DEMO.MIEMBROS y las entradas (check-in) en DB_DEMO.ASISTENCIA.
   En un cliente real esto va a una hoja "Miembros" y otra "Asistencia" del Apps Script. */
(function () {
  "use strict";
  var DB = window.DB_DEMO, K = DB.MIEMBROS, AK = DB.ASISTENCIA, AV = DB.AVISO_DIAS || 7;
  var pad = function (n) { return String(n).padStart(2, "0"); };
  var dkey = function (v) { var d = new Date(v); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  var addD = function (k, n) { var d = new Date(k + "T12:00:00"); d.setDate(d.getDate() + n); return dkey(d); };
  var diff = function (a, b) { return Math.round((new Date(a + "T12:00:00") - new Date(b + "T12:00:00")) / 864e5); };
  var hoy = function () { return dkey(new Date()); };
  function get(k) { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function list() { return get(K); }
  function save(L) { put(K, L); }
  function plan(m) { return (DB.PRODS || []).find(function (p) { return p.id === +m.plan_id; }) || (DB.PRODS || []).find(function (p) { return p.nombre === m.plan; }); }
  function estado(m) {
    if (m.pendiente || !m.vence) return { k: "pendiente", t: "Por cobrar", dias: null };
    var d = diff(m.vence, hoy());
    if (d < 0) return { k: "vencido", t: "Vencida hace " + (-d) + (d === -1 ? " día" : " días"), dias: d };
    if (d === 0) return { k: "porvencer", t: "Vence hoy", dias: 0 };
    if (d <= AV) return { k: "porvencer", t: "Vence en " + d + (d === 1 ? " día" : " días"), dias: d };
    return { k: "activo", t: d + " días restantes", dias: d };
  }
  function nextId(L) { return "M-" + pad3(L.reduce(function (m, x) { return Math.max(m, +(/^M-(\d+)$/.exec(x.id) || [0, 0])[1]); }, 0) + 1); }
  function pad3(n) { return String(n).padStart(3, "0"); }
  function add(m) { var L = list(); m = Object.assign({ id: nextId(L), origen: "Panel", pendiente: false, pedido: "", ultima: "", visitas: 0, nota: "", objetivo: "", creado: new Date().toISOString() }, m); L.push(m); save(L); return m; }
  function update(id, patch) { var L = list(), m = L.find(function (x) { return x.id === id; }); if (!m) return null; Object.assign(m, patch); save(L); return m; }
  /* Activa o renueva: si sigue vigente, suma desde el vencimiento; si venció, arranca hoy */
  function renovar(id, p, extra) { var L = list(), m = L.find(function (x) { return x.id === id; }); if (!m || !p) return null;
    var h = hoy(), vig = !m.pendiente && m.vence && m.vence >= h, desde = vig ? addD(m.vence, 1) : h;
    Object.assign(m, { plan: p.nombre, plan_id: p.id, inicio: vig ? m.inicio : desde, vence: addD(desde, (p.dias || 30) - 1), pendiente: false }, extra || {}); save(L); return m; }
  function asist() { return get(AK); }
  function hoyN() { var h = hoy(); return asist().filter(function (a) { return a.fecha === h; }); }
  function checkin(id) { var m = list().find(function (x) { return x.id === id; }); if (!m) throw new Error("Miembro no encontrado");
    var e = estado(m); if (e.k === "vencido" || e.k === "pendiente") throw new Error(m.nombre.split(" ")[0] + ": membresía " + (e.k === "vencido" ? e.t.toLowerCase() : "sin pagar") + ". Renueva antes de entrar.");
    var h = hoy(), A = asist(); if (A.some(function (a) { return a.m === id && a.fecha === h; })) throw new Error(m.nombre.split(" ")[0] + " ya marcó entrada hoy");
    A.push({ m: id, fecha: h, t: new Date().toISOString() }); put(AK, A.slice(-3000)); update(id, { ultima: h, visitas: (+m.visitas || 0) + 1 }); return e; }
  function buscar(q) { var t = String(q || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim(), dig = t.replace(/\D/g, "");
    if (!t) return []; return list().filter(function (m) { var n = m.nombre.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); return n.indexOf(t) >= 0 || (dig.length >= 4 && String(m.telefono).replace(/\D/g, "").indexOf(dig) >= 0) || m.id.toLowerCase() === t; }); }
  function fmt(k) { return k ? new Date(k + "T12:00:00").toLocaleDateString("es-VE", { day: "numeric", month: "short", year: "numeric" }) : "—"; }
  window.MEMB = { K: K, AK: AK, AV: AV, list: list, save: save, add: add, update: update, renovar: renovar, estado: estado, plan: plan, asist: asist, hoyN: hoyN, checkin: checkin, buscar: buscar, fmt: fmt, dkey: dkey, addD: addD, diff: diff, hoy: hoy };
})();
