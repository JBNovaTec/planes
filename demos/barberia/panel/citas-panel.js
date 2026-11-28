/* JB NOVA · Módulo "Citas" para el panel base (extensión, no toca la lógica del panel).
   Agrega la pestaña 📅 Citas: agenda del día por profesional, confirmar / cancelar / no asistió,
   "Atendida y cobrar" (crea un pedido pagado con el servicio, así suma a ventas y caja) y nueva cita manual.
   Requiere citas-core.js y DB_DEMO.{CITAS, PROFESIONALES, SERVICIOS, TXT}. */
(function () {
  "use strict";
  var DB = window.DB_DEMO, CT = window.CITAS, TX = Object.assign({ cliente: "Cliente", pro: "Profesional", pros: "Profesionales", cita: "cita", lugar: "En el local" }, DB.TXT || {});
  var COLS = {}; (DB.PROFESIONALES || []).forEach(function (p) { COLS[p.n] = p.color || "#0a86b8"; });
  var day = CT.dkey(new Date()), fPro = "", form = false, NF = {}, sig = "";
  var E = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var $ = function (id) { return document.getElementById(id); };
  var money = function (n) { return "$" + (Math.round(n * 100) % 100 ? (+n).toFixed(2) : (+n).toFixed(0)); };
  var servs = function () { return (P || []).filter(function (p) { return p.activo && (DB.SERVICIOS || []).indexOf(p.categoria) >= 0; }); };
  var servOf = function (c) { return (P || []).find(function (p) { return p.id === +c.servicio_id; }) || servs().find(function (p) { return p.nombre === c.servicio; }); };
  var pendN = function () { var h = CT.dkey(new Date()); return CT.list().filter(function (c) { return c.estado === "Por confirmar" && c.fecha >= h; }).length; };
  var BADGE = { "Por confirmar": "wr", "Confirmada": "pg", "Atendida": "ok", "No asistió": "er2", "Cancelada": "ca" };

  /* pestaña nueva */
  if (!TABS.some(function (t) { return t[0] === "cit"; })) TABS.splice(1, 0, ["cit", "Citas", "📅"]);
  var css = document.createElement("style");
  css.textContent = ".ctgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px}.ctcol h3{display:flex;align-items:center;gap:8px}.ctcol h3 i{width:12px;height:12px;border-radius:50%;display:inline-block}" +
    ".cit{border:1px solid var(--bd);border-left:5px solid var(--c,#0a86b8);border-radius:12px;padding:10px 12px;margin-bottom:10px;background:var(--sf)}.cit.x{opacity:.55}.cit .h{display:flex;justify-content:space-between;gap:8px;align-items:center}.cit .h b{font:800 22px var(--hd)}" +
    ".cit .ac{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.cit select{padding:6px 8px;border-radius:8px;border:1px solid var(--bd);background:var(--sf);color:var(--tx)}.ctbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:14px}" +
    ".ctbar input[type=date]{padding:9px 10px;border-radius:10px;border:1px solid var(--bd);background:var(--sf);color:var(--tx)}.free{font-size:12px;color:var(--mt);margin-top:4px}.ctf{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px}" +
    ".ctf input,.ctf select{padding:10px 12px;border-radius:10px;border:1px solid var(--bd);background:var(--sf);color:var(--tx);width:100%}.wk{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}.wk button{border:1px solid var(--bd);background:var(--sf);border-radius:10px;padding:8px 2px;font-size:12px;color:var(--tx)}.wk button b{display:block;font-size:18px}.wk button.on{background:var(--ac);color:#fff;border-color:var(--ac)}.wk button i{font-style:normal;color:var(--wr);font-weight:700}";
  document.head.appendChild(css);

  /* envuelve panel(): las otras pestañas siguen igual */
  var orig = panel;
  panel = async function () {
    if (tab !== "cit") { await orig.apply(this, arguments); badge(); return; }
    tab = "res"; await orig.apply(this, arguments); tab = "cit";
    var nav = document.querySelector(".pnav"); if (!nav) return;
    nav.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.v === "cit"); });
    badge(); view();
  };
  function badge() { var b = document.querySelector('.pnav button[data-v="cit"]'); if (!b) return; var n = pendN(), i = b.querySelector("i"); if (n && !i) { i = document.createElement("i"); b.appendChild(i); } if (i) { if (n) i.textContent = n; else i.remove(); } }

  function view() {
    var sec = $("sec"); if (!sec) return;
    var L = CT.list(), hoy = CT.dkey(new Date()), D0 = L.filter(function (c) { return c.fecha === day; }).sort(function (a, b) { return a.hora.localeCompare(b.hora); });
    var act = D0.filter(function (c) { return c.estado !== "Cancelada"; }), aten = D0.filter(function (c) { return c.estado === "Atendida"; });
    var cob = aten.reduce(function (a, c) { return a + (+c.cobrado || 0); }, 0), pend = pendN();
    var pros = (DB.PROFESIONALES || []).filter(function (p) { return !fPro || p.n === fPro; });
    var fd = new Date(day + "T12:00:00"), lbl = fd.toLocaleDateString("es-VE", { weekday: "long", day: "numeric", month: "long" });
    var wk = ""; for (var i = -1; i < 6; i++) { var d = new Date(); d.setDate(d.getDate() + i); var k = CT.dkey(d), n = L.filter(function (c) { return c.fecha === k && c.estado !== "Cancelada"; }).length, pc = L.filter(function (c) { return c.fecha === k && c.estado === "Por confirmar"; }).length;
      wk += '<button data-ct="day" data-v="' + k + '" class="' + (k === day ? "on" : "") + '">' + d.toLocaleDateString("es-VE", { weekday: "short" }) + '<b>' + d.getDate() + '</b>' + (CT.abierto(k) ? n + " " + TX.cita + (n === 1 ? "" : "s") + (pc ? ' <i>·' + pc + '</i>' : "") : "cerrado") + '</button>'; }
    sec.innerHTML = '<div class="kpis"><div class="kpi"><span>' + (day === hoy ? "Citas de hoy" : "Citas del día") + '</span><b>' + act.length + '</b><small>' + E(lbl) + '</small></div>' +
      '<div class="kpi"><span>Por confirmar</span><b class="' + (pend ? "neg" : "") + '">' + pend + '</b><small>Llegaron por la web</small></div>' +
      '<div class="kpi"><span>Atendidas</span><b>' + aten.length + '</b><small>de ' + act.length + ' agendadas</small></div>' +
      '<div class="kpi"><span>Cobrado en citas</span><b class="pos">' + money(cob) + '</b><small>Suma a ventas y caja</small></div></div>' +
      '<div class="box" style="margin-bottom:14px"><div class="wk">' + wk + '</div></div>' +
      '<div class="ctbar"><button class="btn gh sm" data-ct="mv" data-v="-1">←</button><input type="date" id="ctd" value="' + day + '"><button class="btn gh sm" data-ct="mv" data-v="1">→</button><button class="btn gh sm" data-ct="day" data-v="' + hoy + '">Hoy</button>' +
      '<span style="flex:1"></span><button class="chip' + (!fPro ? " on" : "") + '" data-ct="pro" data-v="">Todos</button>' + (DB.PROFESIONALES || []).map(function (p) { return '<button class="chip' + (fPro === p.n ? " on" : "") + '" data-ct="pro" data-v="' + E(p.n) + '" style="' + (fPro === p.n ? "background:" + p.color + ";color:#fff;border-color:" + p.color : "") + '">' + E(p.n) + '</button>'; }).join("") +
      '<button class="btn hi" data-ct="form">+ Nueva ' + TX.cita + '</button></div>' + (form ? formHtml() : "") +
      (!CT.abierto(day) ? '<div class="box">Ese día está cerrado.</div>' : '<div class="ctgrid">' + pros.map(function (p) {
        var mine = D0.filter(function (c) { return c.profesional === p.n; }), fr = CT.slots(day, p.n).length;
        return '<div class="box ctcol"><h3><i style="background:' + p.color + '"></i>' + E(p.n) + '<small class="small" style="margin-left:auto;font-family:inherit">' + E(p.rol || "") + '</small></h3>' + (mine.length ? mine.map(card).join("") : '<p class="small">Sin ' + TX.cita + 's este día.</p>') + '<div class="free">🟢 ' + fr + ' horas libres' + (fr ? ": " + CT.slots(day, p.n).slice(0, 6).map(function (s) { return s.h; }).join(", ") + (fr > 6 ? "…" : "") : "") + '</div></div>';
      }).join("") + '</div>');
  }
  function card(c) {
    var s = servOf(c), x = c.estado === "Cancelada" || c.estado === "No asistió", pagos = (C.pagos || []);
    var wa = "https://wa.me/" + String(c.telefono || "").replace(/\D/g, "").replace(/^0/, "58") + "?text=" + encodeURIComponent("Hola " + c.cliente + ", te escribimos de " + C.negocio + " para confirmar tu " + TX.cita + " del " + new Date(c.fecha + "T12:00:00").toLocaleDateString("es-VE", { weekday: "long", day: "numeric", month: "long" }) + " a las " + CT.h12(c.hora) + " (" + c.servicio + " con " + c.profesional + ").");
    var ac = "";
    if (c.estado === "Por confirmar") ac = '<button class="btn sm" data-ct="st" data-id="' + c.id + '" data-v="Confirmada">✓ Confirmar</button><a class="btn gh sm" style="text-decoration:none" target="_blank" rel="noopener" href="' + E(wa) + '">WhatsApp</a><button class="btn gh sm" data-ct="st" data-id="' + c.id + '" data-v="Cancelada">Cancelar</button>';
    else if (c.estado === "Confirmada") ac = '<select id="pg_' + c.id + '">' + pagos.map(function (p) { return '<option>' + E(p) + '</option>'; }).join("") + '</select><button class="btn sm" style="background:var(--ok)" data-ct="cobrar" data-id="' + c.id + '">💵 Atendida y cobrar</button><button class="btn gh sm" data-ct="st" data-id="' + c.id + '" data-v="No asistió">No vino</button><button class="btn gh sm" data-ct="st" data-id="' + c.id + '" data-v="Cancelada">Cancelar</button>';
    else if (c.estado === "Atendida") ac = '<span class="small">Cobrado ' + money(+c.cobrado || 0) + ' · ' + E(c.pago || "") + (c.pedido ? ' · ' + E(c.pedido) : "") + '</span>';
    return '<div class="cit' + (x ? " x" : "") + '" style="--c:' + (COLS[c.profesional] || "#0a86b8") + '"><div class="h"><b>' + CT.h12(c.hora) + '</b><span class="badge ' + (BADGE[c.estado] || "ca") + '">' + E(c.estado) + '</span></div>' +
      '<div><b>' + E(c.cliente) + '</b> <span class="small">' + E(c.telefono || "") + '</span></div><div class="small">' + E(c.servicio) + (s ? " · " + money(s.precio) : "") + " · " + (c.duracion || CT.AG.paso) + " min" + (c.origen === "Web" ? " · 🌐 Web" : "") + '</div>' + (c.nota ? '<div class="small">📝 ' + E(c.nota) + '</div>' : "") + '<div class="ac">' + ac + '</div></div>';
  }
  function formHtml() {
    var sv = servs(), s = sv.find(function (p) { return p.id === +NF.sid; }) || sv[0] || {}, f = NF.fecha || day, pro = NF.pro || ((DB.PROFESIONALES || [])[0] || {}).n, sl = CT.slots(f, pro, +s.duracion || CT.AG.paso);
    return '<div class="box" style="margin-bottom:14px"><h3>Nueva ' + TX.cita + '</h3><div class="ctf">' +
      '<input id="nf_c" list="nf_cl" placeholder="' + TX.cliente + '" value="' + E(NF.c || "") + '"><datalist id="nf_cl">' + (CL || []).map(function (c) { return '<option value="' + E(c.nombre) + '">'; }).join("") + '</datalist>' +
      '<input id="nf_t" placeholder="Teléfono" inputmode="tel" value="' + E(NF.t || "") + '">' +
      '<select id="nf_s" data-ctc="1">' + sv.map(function (p) { return '<option value="' + p.id + '"' + (p.id === s.id ? " selected" : "") + '>' + E(p.nombre) + ' · ' + money(p.precio) + '</option>'; }).join("") + '</select>' +
      '<select id="nf_p" data-ctc="1">' + (DB.PROFESIONALES || []).map(function (p) { return '<option' + (p.n === pro ? " selected" : "") + '>' + E(p.n) + '</option>'; }).join("") + '</select>' +
      '<input id="nf_f" type="date" data-ctc="1" value="' + f + '">' +
      '<select id="nf_h">' + (sl.length ? sl.map(function (x) { return '<option value="' + x.h + '"' + (x.h === NF.h ? " selected" : "") + '>' + CT.h12(x.h) + '</option>'; }).join("") : '<option value="">Sin horas libres</option>') + '</select>' +
      '<input id="nf_n" placeholder="Nota (opcional)" value="' + E(NF.n || "") + '"></div><div style="display:flex;gap:8px;margin-top:10px"><button class="btn" data-ct="crear">Agendar</button><button class="btn gh" data-ct="form">Cerrar</button></div></div>';
  }
  function keepNF() { [["c", "nf_c"], ["t", "nf_t"], ["sid", "nf_s"], ["pro", "nf_p"], ["fecha", "nf_f"], ["h", "nf_h"], ["n", "nf_n"]].forEach(function (x) { var e = $(x[1]); if (e) NF[x[0]] = e.value; }); }

  document.addEventListener("click", async function (e) {
    var el = e.target.closest("[data-ct]"); if (!el) return; var a = el.dataset.ct, v = el.dataset.v;
    if (a === "day") { day = v; return view(); }
    if (a === "mv") { var d = new Date(day + "T12:00:00"); d.setDate(d.getDate() + +v); day = CT.dkey(d); return view(); }
    if (a === "pro") { fPro = v; return view(); }
    if (a === "form") { form = !form; NF = { fecha: day, pro: fPro || undefined }; return view(); }
    if (a === "st") { if (v === "Cancelada" && !confirm("¿Cancelar esta " + TX.cita + "?")) return; CT.update(el.dataset.id, { estado: v }); toast(el.dataset.id + ": " + v); badge(); return view(); }
    if (a === "crear") { keepNF(); var sv = servs().find(function (p) { return p.id === +NF.sid; });
      if (!NF.c) return toast("Escribe el nombre del " + TX.cliente.toLowerCase()); if (!NF.h) return toast("Elige una hora libre"); if (!sv) return toast("Elige el servicio");
      try { var c = CT.add({ fecha: NF.fecha, hora: NF.h, cliente: NF.c.slice(0, 80), telefono: (NF.t || "").slice(0, 30), servicio: sv.nombre, servicio_id: sv.id, duracion: +sv.duracion || CT.AG.paso, profesional: NF.pro, nota: (NF.n || "").slice(0, 160), estado: "Confirmada", origen: "Panel" });
        toast(c.id + " agendada"); form = false; day = NF.fecha; view(); } catch (err) { toast(err.message); } return; }
    if (a === "cobrar") { var c2 = CT.list().find(function (x) { return x.id === el.dataset.id; }); if (!c2) return; var s2 = servOf(c2); if (!s2) return toast("Ese servicio ya no existe en el inventario");
      var pago = ($("pg_" + c2.id) || {}).value || (C.pagos || [])[0]; el.disabled = true;
      var j = await run("order", { items: [{ id: s2.id, q: 1 }], cliente: c2.cliente, telefono: c2.telefono || "", entrega: TX.lugar, direccion: "", pago: pago });
      if (!j) { el.disabled = false; return; }
      await run("order_status", { id: j.id, estado: "Entregado" });
      CT.update(c2.id, { estado: "Atendida", pedido: j.id, cobrado: j.total, pago: pago }); toast("Cobrado " + money(j.total) + " · " + j.id); badge(); return view(); }
  });
  document.addEventListener("change", function (e) { if (e.target.id === "ctd") { day = e.target.value || day; view(); } else if (e.target.dataset && e.target.dataset.ctc) { keepNF(); NF.h = ""; view(); } });

  /* aviso de citas nuevas que llegan por la web */
  sig = JSON.stringify(CT.list().map(function (c) { return c.id + c.estado; }));
  setInterval(function () { var L = CT.list(), s = JSON.stringify(L.map(function (c) { return c.id + c.estado; })); if (s === sig) return; var old = sig; sig = s;
    var nuevas = L.filter(function (c) { return c.origen === "Web" && old.indexOf(c.id) < 0; }); if (nuevas.length) { toast("📅 Nueva " + TX.cita + " por la web: " + nuevas[0].cliente + " · " + CT.h12(nuevas[0].hora)); try { beep(); } catch (x) {} }
    badge(); if (tab === "cit" && !form) view(); }, 4000);
  /* si el panel ya se dibujó antes de cargar este módulo, lo redibuja con la pestaña nueva */
  var tries = 0, fix = setInterval(function () { var nav = document.querySelector(".pnav"); if (nav && !nav.querySelector('[data-v="cit"]')) { clearInterval(fix); panel(); } else if (nav || ++tries > 40) { clearInterval(fix); badge(); } }, 150);
})();
