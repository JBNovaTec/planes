/* JB NOVA · Núcleo de citas (web y panel). Rubros con turnos: barbería, consultorio, belleza, etc.
   Config en DB_DEMO.AGENDA = { inicio:"09:00", fin:"19:00", paso:30, cerrado:[0], descanso:["13:00","14:00"] }
   Las citas se guardan en localStorage[DB_DEMO.CITAS] (en producción irían a la hoja "Citas" del Apps Script). */
(function () {
  "use strict";
  var DB = window.DB_DEMO, K = DB.CITAS, AG = DB.AGENDA || { inicio: "09:00", fin: "18:00", paso: 30, cerrado: [0] };
  var ACT = ["Por confirmar", "Confirmada", "Atendida"];
  function toMin(h) { var p = String(h).split(":"); return +p[0] * 60 + (+p[1] || 0); }
  function fmt(m) { return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); }
  function h12(h) { var m = toMin(h), H = Math.floor(m / 60), mm = String(m % 60).padStart(2, "0"); return (H % 12 || 12) + ":" + mm + (H < 12 ? " am" : " pm"); }
  function dkey(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function list() { try { return JSON.parse(localStorage.getItem(K)) || []; } catch (e) { return []; } }
  function save(L) { try { localStorage.setItem(K, JSON.stringify(L)); } catch (e) {} }
  function durOf(c) { return +c.duracion || AG.paso; }
  function abierto(fecha) { var d = new Date(fecha + "T12:00:00"); return (AG.cerrado || []).indexOf(d.getDay()) < 0; }
  /* horas libres de un profesional (pro = "" → cualquiera con hueco) */
  function slots(fecha, pro, dur, ignora, cands) {
    dur = dur || AG.paso; var out = [], L = list().filter(function (c) { return c.fecha === fecha && ACT.indexOf(c.estado) >= 0 && c.id !== ignora; });
    if (!abierto(fecha)) return out;
    var ini = toMin(AG.inicio), fin = toMin(AG.fin), des = AG.descanso ? [toMin(AG.descanso[0]), toMin(AG.descanso[1])] : null;
    var ahora = new Date(), hoy = dkey(ahora) === fecha, now = ahora.getHours() * 60 + ahora.getMinutes();
    var pros = pro ? [pro] : (cands && cands.length ? cands : (DB.PROFESIONALES || []).map(function (p) { return p.n; }));
    for (var t = ini; t + dur <= fin; t += AG.paso) {
      if (des && t < des[1] && t + dur > des[0]) continue;
      if (hoy && t <= now + 15) continue;
      var libres = pros.filter(function (p) { return !L.some(function (c) { var a = toMin(c.hora), b = a + durOf(c); return c.profesional === p && t < b && t + dur > a; }); });
      if (libres.length) out.push({ h: fmt(t), pros: libres });
    }
    return out;
  }
  function add(c) {
    var L = list(); if (!c.profesional) { var s = slots(c.fecha, "", c.duracion, null, c.cands).find(function (x) { return x.h === c.hora; }); if (!s) throw new Error("Esa hora ya no está disponible"); c.profesional = s.pros[0]; }
    else if (!slots(c.fecha, c.profesional, c.duracion, c.id).some(function (x) { return x.h === c.hora; })) throw new Error("Esa hora ya no está disponible");
    delete c.cands; c.id = "CIT-" + (L.reduce(function (m, x) { return Math.max(m, +String(x.id).slice(4) || 0); }, 100) + 1);
    c.creada = new Date().toISOString(); c.estado = c.estado || "Por confirmar"; L.push(c); save(L); return c;
  }
  function update(id, patch) { var L = list(), c = L.find(function (x) { return x.id === id; }); if (!c) return null; Object.assign(c, patch); save(L); return c; }
  window.CITAS = { K: K, AG: AG, list: list, save: save, slots: slots, add: add, update: update, toMin: toMin, fmt: fmt, h12: h12, dkey: dkey, abierto: abierto, ACT: ACT };
})();
