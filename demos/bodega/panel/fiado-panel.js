/* JB NOVA · Módulo "Fiado" para el panel base (bodegas, abastos). Extensión: no toca la lógica del panel.
   Pestaña 📒 Fiado: el cuaderno del fiado por cliente. Cuánto debe cada uno, desde cuándo, su cupo,
   abonos (se reparten del fiado más viejo al más nuevo con la acción credit_pay del panel), recordatorio por WhatsApp
   y fiados que piden por la web para aprobar o rechazar. Requiere fiado-core.js y DB_DEMO.CUPOS. */
(function () {
  "use strict";
  var DB = window.DB_DEMO, F = window.FIADO;
  var filt = "todos", q = "", open = {}, sig = "";
  var E = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var $ = function (id) { return document.getElementById(id); };
  var r2 = function (n) { return Math.round(n * 100) / 100; };
  var money = function (n) { return "$" + (+n).toFixed(2); };
  var tel58 = function (t) { return String(t || "").replace(/\D/g, "").replace(/^0/, "58"); };
  var fd = function (v) { return v ? new Date(String(v).length === 10 ? v + "T12:00:00" : v).toLocaleDateString("es-VE", { day: "numeric", month: "short" }) : "—"; };
  var cuentas = function () { return F.todos(O || [], CL || []); };
  var pendWeb = function () { return (O || []).filter(function (o) { return o.estado === "Pendiente" && /fiado/i.test(o.pago); }); };
  var alertN = function () { return pendWeb().length + cuentas().filter(function (c) { return c.vencido && c.saldo > 0; }).length; };
  var stOf = function (c) { return c.bloqueado ? ["Pausado", "ca"] : c.vencido && c.saldo > 0 ? ["Atrasado", "er2"] : c.saldo > 0 && c.disp <= c.cupo * .15 ? ["Casi sin cupo", "wr"] : c.saldo > 0 ? ["Debe", "pg"] : ["Al día", "ok"]; };

  if (!TABS.some(function (t) { return t[0] === "fia"; })) TABS.splice(1, 0, ["fia", "Fiado", "📒"]);
  var css = document.createElement("style");
  css.textContent = ".fcard{border:1px solid var(--bd);border-left:5px solid var(--c);border-radius:14px;padding:12px 14px;margin-bottom:10px;background:var(--sf)}.fcard .top{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) minmax(0,1.5fr);gap:12px;align-items:center}" +
    ".fcard .sal{font:800 26px var(--hd)}.fbar{height:8px;border-radius:9px;background:var(--bd);overflow:hidden;margin:6px 0 2px}.fbar i{display:block;height:100%;background:var(--c)}.fcard .ac{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;align-items:center}" +
    ".fcard input,.fcard select,.ftool input{padding:7px 9px;border-radius:9px;border:1px solid var(--bd);background:var(--sf);color:var(--tx)}.fcard input.m{width:86px}.fdet{margin-top:10px;border-top:1px dashed var(--bd);padding-top:10px;display:grid;grid-template-columns:1fr 1fr;gap:14px}" +
    ".fdet .ln{display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px solid var(--bd);font-size:13px}.fwait{border:2px dashed #8e5cf7;border-radius:14px;padding:12px 14px;margin-bottom:14px}.fwait .ln{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:8px 0;border-bottom:1px solid var(--bd)}" +
    ".ftool{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px}@media(max-width:820px){.fcard .top,.fdet{grid-template-columns:1fr}.fcard .ac{justify-content:flex-start}}";
  document.head.appendChild(css);

  var orig = panel;
  panel = async function () {
    if (tab !== "fia") { await orig.apply(this, arguments); badge(); return; }
    tab = "res"; await orig.apply(this, arguments); tab = "fia";
    var nav = document.querySelector(".pnav"); if (!nav) return;
    nav.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.v === "fia"); });
    badge(); view();
  };
  function badge() { var b = document.querySelector('.pnav button[data-v="fia"]'); if (!b) return; var n = alertN(), i = b.querySelector("i"); if (n && !i) { i = document.createElement("i"); b.appendChild(i); } if (i) { if (n) i.textContent = n; else i.remove(); } }

  function view() {
    var sec = $("sec"); if (!sec) return;
    var L = cuentas(), tot = r2(L.reduce(function (a, c) { return a + c.saldo; }, 0)), deben = L.filter(function (c) { return c.saldo > 0; }), atr = L.filter(function (c) { return c.vencido && c.saldo > 0; });
    var mes = F.dkey(Date.now()).slice(0, 7), ab = r2((O || []).filter(function (o) { return o.credito; }).reduce(function (a, o) { return a + (o.pagos || []).filter(function (p) { return String(p.f).slice(0, 7) === mes; }).reduce(function (x, p) { return x + +p.m; }, 0); }, 0));
    var PW = pendWeb(), tq = q.toLowerCase();
    var V = L.filter(function (c) { var s = stOf(c)[0]; return (filt === "todos" || (filt === "deben" && c.saldo > 0) || (filt === "atr" && s === "Atrasado") || (filt === "cupo" && s === "Casi sin cupo") || (filt === "pausa" && c.bloqueado)) && (!tq || (c.cliente + " " + c.telefono).toLowerCase().indexOf(tq) >= 0); })
      .sort(function (a, b) { return (b.vencido && b.saldo > 0) - (a.vencido && a.saldo > 0) || b.saldo - a.saldo; });
    var ch = function (k, t, n) { return '<button class="chip' + (filt === k ? " on" : "") + '" data-fi="f" data-v="' + k + '">' + t + (n != null ? " · " + n : "") + '</button>'; };
    sec.innerHTML = '<div class="kpis"><div class="kpi"><span>Te deben (fiado)</span><b class="neg">' + money(tot) + '</b><small>' + bs(tot) + '</small></div>' +
      '<div class="kpi"><span>Clientes que deben</span><b>' + deben.length + '</b><small>de ' + L.length + ' con cuenta</small></div>' +
      '<div class="kpi"><span>Atrasados (+' + F.DIAS + ' días)</span><b class="' + (atr.length ? "neg" : "") + '">' + atr.length + '</b><small>' + money(r2(atr.reduce(function (a, c) { return a + c.saldo; }, 0))) + ' por cobrar</small></div>' +
      '<div class="kpi"><span>Abonos del mes</span><b class="pos">' + money(ab) + '</b><small>Suman a caja el día que entran</small></div></div>' +
      (PW.length ? '<div class="fwait"><h3 style="margin:0 0 4px">🌐 Fiados pedidos por la web (' + PW.length + ')</h3><p class="small" style="margin:0">Revisa el cupo antes de aprobar. Al aprobar queda anotado en su cuenta con ' + F.DIAS + ' días para pagar.</p>' + PW.map(function (o) { var c = F.cuenta(O, o.telefono, CL) || { saldo: 0, cupo: 0, habilitado: false }; var ok = c.habilitado && !c.bloqueado && c.saldo + o.total <= c.cupo + .005;
        return '<div class="ln"><b>' + E(o.id) + '</b><span>' + E(o.cliente) + ' · ' + E(o.entrega) + '</span><span class="small">' + o.items.map(function (i) { return i.q + "× " + E(i.n); }).join(", ") + '</span><span style="flex:1"></span><b>' + money(o.total) + '</b><span class="badge ' + (ok ? "ok" : "er2") + '">' + (c.habilitado ? "Debe " + money(c.saldo) + " · cupo " + money(c.cupo) : "Sin cuenta de fiado") + '</span><button class="btn sm" style="background:var(--ok)" data-fi="ok" data-id="' + E(o.id) + '">✓ Aprobar fiado</button><button class="btn gh sm" data-fi="no" data-id="' + E(o.id) + '">✗ Rechazar</button></div>'; }).join("") + '</div>' : "") +
      '<div class="ftool">' + ch("todos", "Todos", L.length) + ch("deben", "Deben", deben.length) + ch("atr", "Atrasados", atr.length) + ch("cupo", "Casi sin cupo") + ch("pausa", "En pausa") + '<span style="flex:1"></span><input id="fiq" placeholder="Buscar cliente…" value="' + E(q) + '"><button class="btn hi" data-fi="new">+ Abrir cuenta de fiado</button></div>' +
      '<div id="finew"></div>' + (V.length ? V.map(card).join("") : '<div class="box">No hay cuentas en este filtro.</div>');
  }
  function card(c) {
    var st = stOf(c), col = { "Atrasado": "var(--er,#e5383b)", "Casi sin cupo": "#f5a524", "Debe": "#8e5cf7", "Al día": "var(--ok)", "Pausado": "#888" }[st[0]], pct = c.cupo ? Math.min(100, (c.saldo + c.porAprobar) / c.cupo * 100) : 0, k = c.tel;
    var msg = c.saldo > 0 ? "Hola " + c.cliente.split(" ")[0] + ", ¿cómo estás? Te escribimos de " + C.negocio + " 🙂 Te recordamos que en tu cuenta de fiado quedan " + money(c.saldo) + " (Bs. " + (c.saldo * C.tasa).toLocaleString("es-VE", { minimumFractionDigits: 2 }) + " a tasa BCV)." + (c.vencido ? " Ya pasaron los " + F.DIAS + " días acordados." : "") + " Puedes abonar por Pago Móvil o en la bodega. ¡Gracias por tu confianza!" : "Hola " + c.cliente.split(" ")[0] + ", tu cuenta en " + C.negocio + " está al día. ¡Gracias! 🙌";
    var det = open[k] ? '<div class="fdet"><div><b>Lo que debe</b>' + (c.abiertos.length ? c.abiertos.map(function (o) { var v = (o.venc || [])[0]; return '<div class="ln"><span>' + E(o.id) + ' · ' + fd(o.fecha) + '<br><span class="small">' + o.items.map(function (i) { return i.q + "× " + E(i.n); }).join(", ") + '</span></span><span style="text-align:right"><b>' + money(F.saldo(o)) + '</b><br><span class="small">de ' + money(o.total) + (v ? ' · vence ' + fd(v.f) : "") + '</span></span></div>'; }).join("") : '<p class="small">Nada pendiente 🙌</p>') + '</div>' +
      '<div><b>Abonos</b>' + (c.pagos.length ? c.pagos.slice(0, 8).map(function (p) { return '<div class="ln"><span>' + fd(p.f) + ' · ' + E(p.mt || "") + ' · ' + E(p.o) + '</span><b class="pos">' + money(p.m) + '</b></div>'; }).join("") : '<p class="small">Sin abonos todavía.</p>') +
      '<div style="display:flex;gap:6px;align-items:center;margin-top:10px;flex-wrap:wrap"><span class="small">Cupo $</span><input class="m" id="cu_' + k + '" type="number" min="0" step="5" value="' + c.cupo + '"><button class="btn gh sm" data-fi="cupo" data-k="' + k + '">Guardar cupo</button><button class="btn gh sm" data-fi="pausa" data-k="' + k + '">' + (c.bloqueado ? "▶ Reactivar fiado" : "⏸ Pausar fiado") + '</button></div>' + (c.nota ? '<p class="small">📝 ' + E(c.nota) + '</p>' : "") + '</div></div>' : "";
    return '<div class="fcard" style="--c:' + col + '"><div class="top"><div><b>' + E(c.cliente) + '</b> <span class="badge ' + st[1] + '">' + st[0] + '</span><div class="small">' + E(c.telefono) + (c.saldo > 0 ? ' · debe desde hace ' + c.desde + (c.desde === 1 ? " día" : " días") : "") + (c.porAprobar ? ' · 🌐 ' + money(c.porAprobar) + ' por aprobar' : "") + '</div></div>' +
      '<div><span class="sal ' + (c.saldo > 0 ? "neg" : "pos") + '">' + money(c.saldo) + '</span><div class="fbar"><i style="width:' + pct + '%"></i></div><div class="small">Cupo ' + money(c.cupo) + ' · disponible ' + money(c.disp) + '<br>Último abono: ' + (c.ultimo ? money(c.ultimo.m) + " el " + fd(c.ultimo.f) : "—") + '</div></div>' +
      '<div class="ac">' + (c.saldo > 0 ? '<input class="m" id="ab_' + k + '" type="number" min="0" step="0.5" placeholder="Monto $"><select id="mp_' + k + '">' + (C.pagos || []).map(function (p) { return '<option>' + E(p) + '</option>'; }).join("") + '</select><button class="btn sm" style="background:var(--ok)" data-fi="abonar" data-k="' + k + '">💵 Abonar</button><button class="btn gh sm" data-fi="todo" data-k="' + k + '" data-v="' + c.saldo + '">Saldar ' + money(c.saldo) + '</button>' : "") +
      '<a class="btn gh sm" style="text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/' + tel58(c.telefono) + '?text=' + encodeURIComponent(msg) + '">📲 ' + (c.saldo > 0 ? "Cobrar" : "WhatsApp") + '</a><button class="btn gh sm" data-fi="det" data-k="' + k + '">' + (open[k] ? "Ocultar" : "Ver cuenta") + '</button></div></div>' + det + '</div>';
  }
  async function abonar(c, monto, pago) {
    var resto = r2(monto); if (!(resto > 0)) return toast("Escribe el monto del abono"); if (resto > c.saldo + .005) return toast("El abono es mayor a lo que debe (" + money(c.saldo) + ")");
    for (var i = 0; i < c.abiertos.length && resto > .004; i++) { var o = c.abiertos[i], s = F.saldo(o), m = r2(Math.min(s, resto)); if (m <= 0) continue;
      var j = await run("credit_pay", { id: o.id, monto: m, pago: pago, fecha: F.dkey(Date.now()), nota: "Abono" }); if (!j) return; resto = r2(resto - m); }
    toast("Abono de " + money(monto) + " registrado · " + c.cliente.split(" ")[0]); try { beep(); } catch (x) {}
  }
  document.addEventListener("click", async function (e) {
    var el = e.target.closest("[data-fi]"); if (!el) return; var a = el.dataset.fi, k = el.dataset.k, v = el.dataset.v;
    var cOf = function () { return cuentas().find(function (c) { return c.tel === k; }); };
    if (a === "f") { filt = v; return view(); }
    if (a === "det") { open[k] = !open[k]; return view(); }
    if (a === "todo") { var inp = $("ab_" + k); if (inp) { inp.value = v; inp.focus(); } return; }
    if (a === "abonar") { var c = cOf(); if (!c) return; el.disabled = true; await abonar(c, +($("ab_" + k) || {}).value, ($("mp_" + k) || {}).value); badge(); return view(); }
    if (a === "cupo") { var n = +($("cu_" + k) || {}).value; if (!(n >= 0)) return toast("Cupo inválido"); F.setCupo(k, { cupo: n }); toast("Cupo actualizado: " + money(n)); return view(); }
    if (a === "pausa") { var c2 = cOf(); F.setCupo(k, { bloqueado: !c2.bloqueado }); toast(c2.bloqueado ? "Fiado reactivado" : "Fiado en pausa: no podrá pedir fiado por la web"); badge(); return view(); }
    if (a === "ok") { var o = (O || []).find(function (x) { return x.id === el.dataset.id; }); if (!o) return; var cc = F.cuenta(O, o.telefono, CL);
      if (cc && cc.habilitado && cc.saldo + o.total > cc.cupo + .005 && !confirm("Con este fiado se pasa del cupo (" + money(cc.cupo) + "). ¿Aprobar igual?")) return;
      if (!cc || !cc.habilitado) F.setCupo(o.telefono, { cupo: Math.max(DB.CUPO_BASE || 20, Math.ceil(o.total / 5) * 5) });
      el.disabled = true; var f = new Date(); f.setDate(f.getDate() + F.DIAS);
      var r = await run("credit_set", { id: o.id, cuotas: 1, venc: [{ f: F.dkey(f) }] }); if (!r) { el.disabled = false; return; }
      toast("Fiado aprobado: " + o.cliente.split(" ")[0] + " · " + money(o.total)); badge(); return view(); }
    if (a === "no") { if (!confirm("¿Rechazar este fiado? Se cancela el pedido y vuelve el stock.")) return; var r2b = await run("order_status", { id: el.dataset.id, estado: "Cancelado" }); if (r2b) toast("Fiado rechazado"); badge(); return view(); }
    if (a === "new") { var box = $("finew"); if (box.innerHTML) { box.innerHTML = ""; return; }
      box.innerHTML = '<div class="box" style="margin-bottom:14px"><h3 style="margin-top:0">Abrir cuenta de fiado</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px"><input id="fn_n" list="fn_cl" placeholder="Nombre" style="padding:10px 12px;border-radius:10px;border:1px solid var(--bd);background:var(--sf);color:var(--tx)"><datalist id="fn_cl">' + (CL || []).map(function (c) { return '<option value="' + E(c.nombre) + '">'; }).join("") + '</datalist><input id="fn_t" placeholder="Teléfono" inputmode="tel" style="padding:10px 12px;border-radius:10px;border:1px solid var(--bd);background:var(--sf);color:var(--tx)"><input id="fn_c" type="number" min="5" step="5" value="' + (DB.CUPO_BASE || 20) + '" placeholder="Cupo $" style="padding:10px 12px;border-radius:10px;border:1px solid var(--bd);background:var(--sf);color:var(--tx)"><input id="fn_o" placeholder="Nota (ej. paga los viernes)" style="padding:10px 12px;border-radius:10px;border:1px solid var(--bd);background:var(--sf);color:var(--tx)"></div><p class="small">Para anotarle un fiado: crea el pedido en Pedidos (o que lo pida por la web con «Fiado») y usa «Pasar a crédito».</p><button class="btn" data-fi="crear">Abrir cuenta</button></div>'; return; }
    if (a === "crear") { var nm = ($("fn_n").value || "").trim(), tl = ($("fn_t").value || "").trim(); if (nm.length < 3) return toast("Escribe el nombre"); if (F.telK(tl).length < 7) return toast("Escribe el teléfono");
      var cl = (CL || []).find(function (c) { return F.telK(c.telefono) === F.telK(tl); }); if (!cl) await run("cust_save", { cliente: { nombre: nm, telefono: tl, direccion: "", notas: "Cuenta de fiado" } });
      F.setCupo(tl, { cupo: +$("fn_c").value || DB.CUPO_BASE || 20, nota: ($("fn_o").value || "").trim().slice(0, 80), bloqueado: false }); toast("Cuenta de fiado abierta para " + nm.split(" ")[0]); return view(); }
  });
  document.addEventListener("input", function (e) { if (e.target.id === "fiq") { q = e.target.value; var pos = e.target.selectionStart; view(); var f = $("fiq"); if (f) { f.focus(); f.setSelectionRange(pos, pos); } } });
  sig = JSON.stringify(pendWeb().map(function (o) { return o.id; }));
  setInterval(function () { var s = JSON.stringify(pendWeb().map(function (o) { return o.id; })); if (s !== sig) { var old = sig; sig = s; var n = pendWeb().filter(function (o) { return old.indexOf('"' + o.id + '"') < 0; }); if (n.length) { toast("📒 Fiado pedido por la web: " + n[0].cliente + " · " + money(n[0].total)); try { beep(); } catch (x) {} } if (tab === "fia" && document.activeElement && !/^(ab_|cu_|fn_|fiq)/.test(document.activeElement.id || "")) view(); } badge(); }, 4000);
  var tries = 0, fix = setInterval(function () { var nav = document.querySelector(".pnav"); if (nav && !nav.querySelector('[data-v="fia"]')) { clearInterval(fix); panel(); } else if (nav || ++tries > 40) { clearInterval(fix); badge(); } }, 150);
})();
