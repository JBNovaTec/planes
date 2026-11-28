/* JB NOVA · Módulo "Miembros" para el panel base (gimnasios). Extensión: no toca la lógica del panel.
   Pestaña 🏋️ Miembros: quién está activo, por vencer o vencido; renovar y cobrar (crea un pedido pagado,
   así suma a ventas y caja); recordatorio por WhatsApp; inscripciones que llegan por la web; marcar entrada.
   Requiere membresias-core.js y DB_DEMO.{MIEMBROS, ASISTENCIA, PLANES}. */
(function () {
  "use strict";
  var DB = window.DB_DEMO, M = window.MEMB, TX = Object.assign({ cliente: "Miembro", lugar: "En el gym" }, DB.TXT || {});
  var filt = "urg", q = "", form = false, NF = {}, sig = "";
  var E = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var $ = function (id) { return document.getElementById(id); };
  var money = function (n) { return "$" + (Math.round(n * 100) % 100 ? (+n).toFixed(2) : (+n).toFixed(0)); };
  var planes = function () { return (P || []).filter(function (p) { return p.activo && !p.proximo && (DB.PLANES || []).indexOf(p.categoria) >= 0; }); };
  var planOf = function (m) { return (P || []).find(function (p) { return p.id === +m.plan_id; }) || planes().find(function (p) { return p.nombre === m.plan; }); };
  var ORD = { pendiente: 0, vencido: 1, porvencer: 2, activo: 3 };
  var BAD = { pendiente: "wr", vencido: "er2", porvencer: "pg", activo: "ok" };
  var tel58 = function (t) { return String(t || "").replace(/\D/g, "").replace(/^0/, "58"); };
  var alertN = function () { return M.list().filter(function (m) { var k = M.estado(m).k; return k === "pendiente" || k === "porvencer"; }).length; };

  if (!TABS.some(function (t) { return t[0] === "mem"; })) TABS.splice(1, 0, ["mem", "Miembros", "🏋️"]);
  var css = document.createElement("style");
  css.textContent = ".mmrow{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) minmax(0,1.6fr);gap:12px;align-items:center;border:1px solid var(--bd);border-left:5px solid var(--c);border-radius:12px;padding:10px 12px;margin-bottom:8px;background:var(--sf)}" +
    ".mmrow .nm b{display:block}.mmrow .bar{height:6px;border-radius:9px;background:var(--bd);overflow:hidden;margin-top:6px}.mmrow .bar i{display:block;height:100%;background:var(--c)}.mmrow .ac{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}" +
    ".mmrow select,.mmf input,.mmf select,.mmci input{padding:7px 9px;border-radius:9px;border:1px solid var(--bd);background:var(--sf);color:var(--tx)}.mmf{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px}.mmf input,.mmf select{padding:10px 12px;width:100%}" +
    ".mmci{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.mmci input{flex:1;min-width:200px;padding:11px 12px}.mmres{margin-top:8px;display:grid;gap:6px}.mmres button{text-align:left;border:1px solid var(--bd);background:var(--sf);color:var(--tx);border-radius:10px;padding:9px 12px;display:flex;justify-content:space-between;gap:10px}" +
    ".mmbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px}.mmhint{border:1px dashed var(--wr);border-radius:12px;padding:10px 12px;margin-bottom:14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}" +
    "@media(max-width:820px){.mmrow{grid-template-columns:1fr}.mmrow .ac{justify-content:flex-start}}";
  document.head.appendChild(css);

  var orig = panel;
  panel = async function () {
    if (tab !== "mem") { await orig.apply(this, arguments); badge(); return; }
    tab = "res"; await orig.apply(this, arguments); tab = "mem";
    var nav = document.querySelector(".pnav"); if (!nav) return;
    nav.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.v === "mem"); });
    badge(); view();
  };
  function badge() { var b = document.querySelector('.pnav button[data-v="mem"]'); if (!b) return; var n = alertN(), i = b.querySelector("i"); if (n && !i) { i = document.createElement("i"); b.appendChild(i); } if (i) { if (n) i.textContent = n; else i.remove(); } }

  function view() {
    var sec = $("sec"); if (!sec) return;
    var L = M.list().map(function (m) { return { m: m, e: M.estado(m) }; }), cnt = { pendiente: 0, vencido: 0, porvencer: 0, activo: 0 };
    L.forEach(function (x) { cnt[x.e.k]++; });
    var hoyA = M.hoyN(), mes = M.hoy().slice(0, 7), nuevos = L.filter(function (x) { return String(x.m.creado).slice(0, 7) === mes; }).length;
    var wk = L.filter(function (x) { return x.e.k === "porvencer"; }), tq = q.toLowerCase();
    var F = L.filter(function (x) { return (filt === "urg" || filt === "todos" ? true : x.e.k === filt) && (!tq || (x.m.nombre + " " + x.m.telefono + " " + x.m.id).toLowerCase().indexOf(tq) >= 0); })
      .sort(function (a, b) { return filt === "todos" ? a.m.nombre.localeCompare(b.m.nombre) : (ORD[a.e.k] - ORD[b.e.k]) || ((a.e.dias == null ? -999 : a.e.dias) - (b.e.dias == null ? -999 : b.e.dias)) * (a.e.k === "vencido" ? -1 : 1); });
    var ch = function (k, t, n) { return '<button class="chip' + (filt === k ? " on" : "") + '" data-mm="f" data-v="' + k + '">' + t + (n != null ? " · " + n : "") + '</button>'; };
    sec.innerHTML = '<div class="kpis"><div class="kpi"><span>Activos</span><b class="pos">' + (cnt.activo + cnt.porvencer) + '</b><small>' + nuevos + ' nuevos este mes</small></div>' +
      '<div class="kpi"><span>Por vencer (' + M.AV + ' días)</span><b class="' + (cnt.porvencer ? "neg" : "") + '">' + cnt.porvencer + '</b><small>Mándales el recordatorio</small></div>' +
      '<div class="kpi"><span>Vencidos</span><b class="' + (cnt.vencido ? "neg" : "") + '">' + cnt.vencido + '</b><small>Para recuperar</small></div>' +
      '<div class="kpi"><span>Entradas hoy</span><b>' + hoyA.length + '</b><small>' + cnt.pendiente + ' inscripción(es) web por cobrar</small></div></div>' +
      '<div class="box" style="margin-bottom:14px"><h3 style="margin-top:0">✅ Marcar entrada</h3><div class="mmci"><input id="mmq" placeholder="Nombre, teléfono o código (M-001)" autocomplete="off" value="' + E(NF.ci || "") + '"></div><div class="mmres" id="mmres"></div></div>' +
      (wk.length ? '<div class="mmhint">⏰ <b>' + wk.length + ' membresía(s) vencen esta semana.</b> <span class="small">Un recordatorio a tiempo es una renovación segura.</span><span style="flex:1"></span><button class="btn sm" data-mm="f" data-v="porvencer">Ver y recordar</button></div>' : "") +
      '<div class="mmbar">' + ch("urg", "Urgentes primero") + ch("pendiente", "Por cobrar", cnt.pendiente) + ch("porvencer", "Por vencer", cnt.porvencer) + ch("vencido", "Vencidos", cnt.vencido) + ch("activo", "Al día", cnt.activo) + ch("todos", "A–Z") +
      '<span style="flex:1"></span><input id="mmf" placeholder="Buscar…" value="' + E(q) + '" style="padding:9px 11px;border-radius:10px;border:1px solid var(--bd);background:var(--sf);color:var(--tx)"><button class="btn hi" data-mm="form">+ Nuevo miembro</button></div>' +
      (form ? formHtml() : "") + '<div>' + (F.length ? F.map(row).join("") : '<div class="box">No hay miembros en este filtro.</div>') + '</div>';
    ciRes();
  }
  function selPlan(id, cur) { return '<select id="pl_' + id + '">' + planes().map(function (p) { return '<option value="' + p.id + '"' + (p.id === cur ? " selected" : "") + '>' + E(p.nombre) + ' · ' + money(p.precio) + '</option>'; }).join("") + '</select>'; }
  function selPago(id) { return '<select id="pg_' + id + '">' + (C.pagos || []).map(function (p) { return '<option>' + E(p) + '</option>'; }).join("") + '</select>'; }
  function row(x) {
    var m = x.m, e = x.e, p = planOf(m), col = { pendiente: "var(--wr)", vencido: "var(--er,#e5383b)", porvencer: "#f5a524", activo: "var(--ok)" }[e.k];
    var tot = p ? p.dias : 30, pct = e.dias == null ? 0 : Math.max(0, Math.min(100, e.dias / tot * 100));
    var msg = e.k === "vencido" ? "Hola " + m.nombre.split(" ")[0] + " 💪 te extrañamos en " + C.negocio + ". Tu plan " + m.plan + " venció el " + M.fmt(m.vence) + ". ¿Te lo renovamos para que vuelvas esta semana?"
      : e.k === "pendiente" ? "Hola " + m.nombre.split(" ")[0] + ", recibimos tu inscripción al plan " + m.plan + " en " + C.negocio + ". Cuando pases por recepción activamos tu membresía 💪"
      : "Hola " + m.nombre.split(" ")[0] + " 💪 te recordamos que tu plan " + m.plan + " en " + C.negocio + " " + (e.dias === 0 ? "vence hoy" : "vence el " + M.fmt(m.vence)) + ". Renuévalo en recepción y no pierdas el ritmo.";
    var wa = '<a class="btn gh sm" style="text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/' + tel58(m.telefono) + '?text=' + encodeURIComponent(msg) + '">📲 ' + (e.k === "activo" ? "WhatsApp" : "Recordar") + '</a>';
    var ac = e.k === "pendiente" ? selPago(m.id) + '<button class="btn sm" style="background:var(--ok)" data-mm="activar" data-id="' + m.id + '">💵 Cobrar y activar</button>' + wa
      : (e.k !== "vencido" ? '<button class="btn sm" data-mm="in" data-id="' + m.id + '">✓ Entrada</button>' : "") + selPlan(m.id, +m.plan_id) + selPago(m.id) + '<button class="btn sm' + (e.k === "activo" ? " gh" : "") + '" ' + (e.k !== "activo" ? 'style="background:var(--ok)" ' : "") + 'data-mm="renovar" data-id="' + m.id + '">🔄 Renovar</button>' + (e.k !== "activo" ? wa : "");
    return '<div class="mmrow" style="--c:' + col + '"><div class="nm"><b>' + E(m.nombre) + (m.origen === "Web" ? ' <span class="small">🌐 Web</span>' : "") + '</b><span class="small">' + E(m.id) + ' · ' + E(m.telefono) + (m.objetivo ? ' · ' + E(m.objetivo) : "") + '</span>' + (m.nota ? '<div class="small">📝 ' + E(m.nota) + '</div>' : "") + '</div>' +
      '<div><span class="badge ' + BAD[e.k] + '">' + E(e.t) + '</span><div class="small" style="margin-top:4px">' + E(m.plan) + (m.vence ? ' · vence ' + M.fmt(m.vence) : "") + '</div><div class="bar"><i style="width:' + pct + '%"></i></div><div class="small">Última visita: ' + (m.ultima ? (m.ultima === M.hoy() ? "hoy" : M.fmt(m.ultima)) : "—") + ' · ' + (m.visitas || 0) + ' visitas</div></div>' +
      '<div class="ac">' + ac + '</div></div>';
  }
  function formHtml() {
    return '<div class="box" style="margin-bottom:14px"><h3 style="margin-top:0">Nuevo miembro</h3><div class="mmf"><input id="nm_n" placeholder="Nombre y apellido"><input id="nm_t" placeholder="Teléfono (WhatsApp)" inputmode="tel">' +
      '<select id="nm_p">' + planes().map(function (p) { return '<option value="' + p.id + '"' + (p.nombre === "Mensual" ? " selected" : "") + '>' + E(p.nombre) + ' · ' + money(p.precio) + '</option>'; }).join("") + '</select>' +
      '<select id="nm_g">' + (C.pagos || []).map(function (p) { return '<option>' + E(p) + '</option>'; }).join("") + '</select><input id="nm_o" placeholder="Objetivo (opcional)"></div>' +
      '<div style="display:flex;gap:8px;margin-top:10px"><button class="btn" data-mm="crear">Inscribir y cobrar</button><button class="btn gh" data-mm="form">Cerrar</button></div></div>';
  }
  function ciRes() { var box = $("mmres"), inp = $("mmq"); if (!box || !inp) return; var R = M.buscar(inp.value).slice(0, 5);
    box.innerHTML = R.map(function (m) { var e = M.estado(m), ok = e.k === "activo" || e.k === "porvencer"; return '<button data-mm="in" data-id="' + m.id + '"><span><b>' + E(m.nombre) + '</b> <span class="small">' + E(m.id) + ' · ' + E(m.plan) + '</span></span><span class="badge ' + BAD[e.k] + '">' + (ok ? "✓ Marcar entrada · " : "⛔ ") + E(e.t) + '</span></button>'; }).join("") || (inp.value.trim() ? '<span class="small">No encontré a nadie con eso.</span>' : '<span class="small">Escribe para buscar. Entradas de hoy: ' + M.hoyN().length + '</span>'); }

  async function cobrar(m, p, pago) {
    var j = await run("order", { items: [{ id: p.id, q: 1 }], cliente: m.nombre, telefono: m.telefono || "", entrega: TX.lugar, direccion: "", pago: pago });
    if (!j) return null; await run("order_status", { id: j.id, estado: "Entregado" }); return j;
  }
  document.addEventListener("click", async function (e) {
    var el = e.target.closest("[data-mm]"); if (!el) return; var a = el.dataset.mm, v = el.dataset.v, id = el.dataset.id;
    if (a === "f") { filt = v; return view(); }
    if (a === "form") { form = !form; return view(); }
    if (a === "in") { try { var es = M.checkin(id), m0 = M.list().find(function (x) { return x.id === id; }); toast("✅ Entrada: " + m0.nombre.split(" ")[0] + (es.k === "porvencer" ? " · ⚠️ " + es.t.toLowerCase() : "")); NF.ci = ""; } catch (err) { toast("⛔ " + err.message); try { beep(); } catch (x) {} } return view(); }
    if (a === "crear") { var n = ($("nm_n").value || "").trim(), t = ($("nm_t").value || "").trim(), p = planes().find(function (x) { return x.id === +$("nm_p").value; }), g = $("nm_g").value, o = ($("nm_o").value || "").trim();
      if (n.length < 3) return toast("Escribe el nombre"); if (!p) return toast("Elige el plan"); el.disabled = true;
      var j = await cobrar({ nombre: n, telefono: t }, p, g); if (!j) { el.disabled = false; return; }
      var nm = M.add({ nombre: n.slice(0, 80), telefono: t.slice(0, 30), plan: p.nombre, plan_id: p.id, objetivo: o.slice(0, 60), pendiente: true, pedido: j.id }); M.renovar(nm.id, p);
      toast(nm.id + " inscrito · " + money(j.total) + " · " + j.id); form = false; filt = "urg"; badge(); return view(); }
    if (a === "activar") { var m1 = M.list().find(function (x) { return x.id === id; }); if (!m1) return; var p1 = planOf(m1); if (!p1) return toast("Ese plan ya no existe"); var g1 = ($("pg_" + id) || {}).value; el.disabled = true;
      var o1 = (O || []).find(function (x) { return x.id === m1.pedido && x.estado === "Pendiente"; }), ped = m1.pedido, total = p1.precio;
      if (o1) { var r = await run("order_status", { id: o1.id, estado: "Entregado" }); if (!r) { el.disabled = false; return; } total = o1.total; }
      else { var j1 = await cobrar(m1, p1, g1); if (!j1) { el.disabled = false; return; } ped = j1.id; total = j1.total; }
      M.renovar(id, p1, { pedido: ped }); toast("Activado " + m1.nombre.split(" ")[0] + " · " + money(total) + " · " + ped); badge(); return view(); }
    if (a === "renovar") { var m2 = M.list().find(function (x) { return x.id === id; }); if (!m2) return; var p2 = planes().find(function (x) { return x.id === +($("pl_" + id) || {}).value; }), g2 = ($("pg_" + id) || {}).value; if (!p2) return;
      if (!confirm("¿Renovar a " + m2.nombre + " con el plan " + p2.nombre + " (" + money(p2.precio) + ")?")) return; el.disabled = true;
      var j2 = await cobrar(m2, p2, g2); if (!j2) { el.disabled = false; return; }
      var r2 = M.renovar(id, p2, { pedido: j2.id }); toast("Renovado hasta " + M.fmt(r2.vence) + " · " + j2.id); badge(); return view(); }
  });
  document.addEventListener("input", function (e) { if (e.target.id === "mmq") { NF.ci = e.target.value; ciRes(); } else if (e.target.id === "mmf") { q = e.target.value; var pos = e.target.selectionStart; view(); var f = $("mmf"); if (f) { f.focus(); f.setSelectionRange(pos, pos); } } });
  document.addEventListener("keydown", function (e) { if (e.target.id === "mmq" && e.key === "Enter") { var b = document.querySelector("#mmres [data-mm=in]"); if (b) b.click(); } });

  sig = JSON.stringify(M.list().map(function (m) { return m.id; }));
  setInterval(function () { var L = M.list(), s = JSON.stringify(L.map(function (m) { return m.id; })); if (s !== sig) { var old = sig; sig = s;
      var nuevos = L.filter(function (m) { return m.origen === "Web" && old.indexOf('"' + m.id + '"') < 0; }); if (nuevos.length) { toast("🏋️ Nueva inscripción web: " + nuevos[0].nombre + " · " + nuevos[0].plan); try { beep(); } catch (x) {} }
      if (tab === "mem" && !form && document.activeElement && !/mmq|mmf/.test(document.activeElement.id)) view(); } badge(); }, 4000);
  var tries = 0, fix = setInterval(function () { var nav = document.querySelector(".pnav"); if (nav && !nav.querySelector('[data-v="mem"]')) { clearInterval(fix); panel(); } else if (nav || ++tries > 40) { clearInterval(fix); badge(); } }, 150);
})();
