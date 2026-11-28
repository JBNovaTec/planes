/* JB NOVA · Novi en el panel (fase 1: solo lectura)
   Responde con datos del negocio: ventas, pedidos, inventario, gastos y reservas.
   Toma el color del panel (Ajustes → color) y el accesorio del rubro.
   En la demo lee el localStorage; en un cliente real usará la acción "load" del Apps Script. */
(function () {
  "use strict";
  var DB = window.DB_DEMO || window.FORNO, RUBRO = DB.RUBRO || "pizzeria", RK = DB.RESERVAS !== undefined ? DB.RESERVAS : "jbnova_pz_reservas", CK = DB.CITAS || "", MK = DB.MIEMBROS || "";
  var SALUDO = { pizzeria: "👨‍🍳", comidarapida: "🍔", restaurante: "🍽", barberia: "💈", medico: "🩺", gym: "🏋️" }[RUBRO] || "🤖";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var r2 = function (n) { return Math.round(n * 100) / 100; };
  var usd = function (n) { return "$" + Number(n || 0).toFixed(2); };
  var pad = function (n) { return String(n).padStart(2, "0"); };
  var dk = function (v) { var d = new Date(v); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  var norm = function (s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(); };
  function data() { try { return JSON.parse(localStorage.getItem(DB.LSK)); } catch (e) { return null; } }
  var color = function (D) { return (D && D.config && /^#[0-9a-f]{6}$/i.test(D.config.color || "")) ? D.config.color : "#2b6fd6"; };
  var vale = function (o) { return o.estado === "Pagado" || o.estado === "Entregado"; };
  var pn = function (p) { return p.nombre + (p.sabor ? " " + p.sabor : ""); };

  function ventas(D, desde) { var L = D.orders.filter(function (o) { return vale(o) && Date.parse(o.fecha_pago || o.fecha) >= desde; }); var t = r2(L.reduce(function (a, o) { return a + o.total; }, 0)), g = r2(L.reduce(function (a, o) { return a + o.items.reduce(function (x, i) { return x + (i.p - (i.c || 0)) * i.q; }, 0); }, 0)); return { n: L.length, t: t, g: g, prom: L.length ? r2(t / L.length) : 0, L: L }; }
  function hoy0() { var d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); }
  var A = {
    hoy: function (D) { var v = ventas(D, hoy0()), a = ventas(D, hoy0() - 864e5); a.t = r2(a.t - v.t);
      var pm = {}; v.L.forEach(function (o) { pm[o.pago] = r2((pm[o.pago] || 0) + o.total); });
      return "📊 <b>Ventas de hoy: " + usd(v.t) + "</b> en " + v.n + " pedidos\nTicket promedio: " + usd(v.prom) + "\nGanancia estimada: " + usd(v.g) + (Object.keys(pm).length ? "\n\nPor forma de pago:\n" + Object.keys(pm).map(function (k) { return "• " + k + ": " + usd(pm[k]); }).join("\n") : "") + "\n\n(Cuenta los pedidos Pagados y Entregados.)"; },
    semana: function (D) { var v = ventas(D, hoy0() - 6 * 864e5), dias = {}; v.L.forEach(function (o) { var k = dk(o.fecha_pago || o.fecha); dias[k] = r2((dias[k] || 0) + o.total); });
      return "📈 <b>Últimos 7 días: " + usd(v.t) + "</b>\n" + v.n + " pedidos · ganancia estimada " + usd(v.g) + "\n\n" + Object.keys(dias).sort().map(function (k) { return "• " + k.slice(8) + "/" + k.slice(5, 7) + ": " + usd(dias[k]); }).join("\n"); },
    pendientes: function (D) { var L = D.orders.filter(function (o) { return o.estado === "Pendiente"; });
      return L.length ? "🕒 <b>" + L.length + " pedido(s) por atender</b>\n" + L.map(function (o) { return "• " + o.id + " · " + esc(o.cliente) + " · " + usd(o.total) + "\n  " + esc(o.entrega) + " · " + esc(o.pago) + (/Web/.test(o.tipo) ? " · 🌐 web" : ""); }).join("\n") + "\n\nMárcalos como Pagado cuando confirmes el pago." : "✅ No hay pedidos pendientes. ¡Todo al día!"; },
    top: function (D) { var t = {}; D.orders.filter(vale).forEach(function (o) { o.items.forEach(function (i) { var n = i.n.replace(/ \(pizza #\d+\)/, ""); t[n] = (t[n] || 0) + i.q; }); });
      return "🏆 <b>Lo más vendido</b>\n" + Object.entries(t).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 8).map(function (x, i) { return (i + 1) + ". " + esc(x[0]) + " · " + x[1] + " und."; }).join("\n"); },
    stock: function (D) { var L = D.products.filter(function (p) { return p.activo && !p.proximo && p.stock <= (p.minimo || 0); }).sort(function (a, b) { return a.stock - b.stock; });
      return L.length ? "⚠️ <b>" + L.length + " producto(s) bajo el mínimo</b>\n" + L.map(function (p) { return "• " + esc(pn(p)) + ": " + (p.stock <= 0 ? "AGOTADO" : "quedan " + p.stock) + " (mín. " + p.minimo + ")"; }).join("\n") : "✅ Todo el inventario está sobre el mínimo."; },
    compra: function (D) { var L = D.products.filter(function (p) { return p.activo && !p.proximo && p.stock <= (p.minimo || 0); });
      return L.length ? "🛒 <b>Lista de compra sugerida</b> (para llegar al doble del mínimo)\n" + L.map(function (p) { var q = Math.max(1, p.minimo * 2 - p.stock); return "• " + esc(pn(p)) + ": " + q + " und. · " + usd(q * (p.costo || 0)); }).join("\n") + "\n\nCosto aproximado: " + usd(L.reduce(function (a, p) { return a + Math.max(1, p.minimo * 2 - p.stock) * (p.costo || 0); }, 0)) : "No hace falta comprar nada por ahora 👌"; },
    inventario: function (D) { var L = D.products.filter(function (p) { return p.activo && !p.proximo; }); return "📦 <b>Valor del inventario</b>\nA costo: " + usd(L.reduce(function (a, p) { return a + p.stock * (p.costo || 0); }, 0)) + "\nA precio de venta: " + usd(L.reduce(function (a, p) { return a + p.stock * p.precio; }, 0)) + "\nProductos activos: " + L.length; },
    gastos: function (D) { var m = dk(new Date()).slice(0, 7), L = D.expenses.filter(function (e) { return String(e.fecha).slice(0, 7) === m; }), c = {}; L.forEach(function (e) { c[e.categoria] = r2((c[e.categoria] || 0) + e.monto); });
      var v = ventas(D, new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime()), tg = r2(L.reduce(function (a, e) { return a + e.monto; }, 0));
      return "💸 <b>Gastos del mes: " + usd(tg) + "</b>\n" + Object.keys(c).map(function (k) { return "• " + k + ": " + usd(c[k]); }).join("\n") + "\n\nVentas del mes: " + usd(v.t) + "\nGanancia después de gastos: <b>" + usd(v.g - tg) + "</b>"; },
    reservas: function () { if (!RK) return A.citas(); var L = []; try { L = JSON.parse(localStorage.getItem(RK)) || []; } catch (e) {} var h = dk(new Date()); L = L.filter(function (r) { return r.fecha >= h; }).sort(function (a, b) { return (a.fecha + a.hora).localeCompare(b.fecha + b.hora); });
      return L.length ? "📅 <b>Próximas reservas</b>\n" + L.slice(0, 10).map(function (r) { return "• " + r.fecha.slice(8) + "/" + r.fecha.slice(5, 7) + " " + r.hora + " · " + r.personas + " pers. · " + esc(r.nombre) + " (" + esc(r.telefono) + ")"; }).join("\n") : "📅 No hay reservas próximas. Las que hagan desde la web aparecen aquí."; },
    citas: function () { var L = []; try { L = JSON.parse(localStorage.getItem(CK)) || []; } catch (e) {} var h = dk(new Date());
      var hoy = L.filter(function (c) { return c.fecha === h && c.estado !== "Cancelada"; }).sort(function (a, b) { return a.hora.localeCompare(b.hora); }), prox = L.filter(function (c) { return c.fecha > h && c.estado !== "Cancelada"; }).length;
      return (hoy.length ? "📅 <b>Citas de hoy (" + hoy.length + ")</b>\n" + hoy.map(function (c) { return "• " + c.hora + " · " + esc(c.cliente) + " · " + esc(c.servicio) + (c.profesional ? " con " + esc(c.profesional) : "") + " · " + esc(c.estado); }).join("\n") : "📅 Hoy no hay citas.") + "\n\nPróximas citas: " + prox + ". Las ves completas en la pestaña Citas."; },
    miembros: function () { if (!window.MEMB) return "Este negocio no maneja membresías."; var L = MEMB.list().map(function (m) { return { m: m, e: MEMB.estado(m) }; }), c = { activo: 0, porvencer: 0, vencido: 0, pendiente: 0 }; L.forEach(function (x) { c[x.e.k]++; });
      return "🏋️ <b>Miembros activos: " + (c.activo + c.porvencer) + "</b>\n• Por vencer (" + MEMB.AV + " días): " + c.porvencer + "\n• Vencidos: " + c.vencido + "\n• Inscripciones web por cobrar: " + c.pendiente + "\n• Entradas hoy: " + MEMB.hoyN().length + "\n\nPregúntame «quién vence» o «quién está vencido»."; },
    vencen: function () { if (!window.MEMB) return A.miembros(); var L = MEMB.list().map(function (m) { return { m: m, e: MEMB.estado(m) }; }).filter(function (x) { return x.e.k === "porvencer"; }).sort(function (a, b) { return a.e.dias - b.e.dias; });
      return L.length ? "⏰ <b>Vencen esta semana (" + L.length + ")</b>\n" + L.map(function (x) { return "• " + esc(x.m.nombre) + " · " + esc(x.m.plan) + " · " + x.e.t.toLowerCase() + " · " + esc(x.m.telefono); }).join("\n") + "\n\nEn la pestaña Miembros tienes el botón 📲 Recordar con el mensaje listo." : "✅ Nadie vence en los próximos " + MEMB.AV + " días."; },
    vencidos: function () { if (!window.MEMB) return A.miembros(); var L = MEMB.list().map(function (m) { return { m: m, e: MEMB.estado(m) }; }).filter(function (x) { return x.e.k === "vencido"; }).sort(function (a, b) { return b.e.dias - a.e.dias; });
      return L.length ? "🔴 <b>Membresías vencidas (" + L.length + ")</b>\n" + L.map(function (x) { return "• " + esc(x.m.nombre) + " · " + x.e.t.toLowerCase(); }).join("\n") + "\n\nLos que vencieron hace poco son los más fáciles de recuperar: escríbeles hoy." : "✅ No hay membresías vencidas."; },
    tasa: function (D) { return "💱 La tasa cargada es <b>Bs. " + Number(D.config.tasa).toLocaleString("es-VE", { minimumFractionDigits: 2 }) + "</b> por dólar.\nNo la cambio solo: revisa la del BCV de hoy y, si cambió, actualízala en Ajustes → Tasa del día."; },
    ayuda: function () { return "Puedo responderte cosas como:\n• ¿Cuánto vendí hoy?\n• ¿Qué pedidos tengo pendientes?\n• ¿Qué es lo más vendido?\n• ¿Qué se está acabando?\n• ¿Qué tengo que comprar?\n• ¿Cuánto gasté este mes?\n• ¿Qué reservas tengo?"; }
  };
  var INT = [["hoy", ["hoy", "vendi", "ventas", "venta", "cuanto llevo", "caja"]], ["semana", ["semana", "7 dias", "ultimos dias"]], ["pendientes", ["pendiente", "pendientes", "por atender", "nuevos", "pedidos"]], ["top", ["mas vendido", "mas vende", "top", "mejor", "favorita", "mas pedida"]],
    ["stock", ["stock", "agotado", "acabando", "bajo", "queda", "quedan", "falta"]], ["compra", ["comprar", "compra", "reponer", "proveedor", "pedir mercancia"]], ["inventario", ["inventario", "valor", "mercancia"]], ["gastos", ["gasto", "gastos", "gaste", "ganancia", "utilidad", "mes"]],
    ["reservas", ["reserva", "reservas", "mesa", "mesas"]], ["citas", ["cita", "citas", "agenda", "turno", "turnos", "pacientes", "clientes de hoy"]], ["vencen", ["quien vence", "quienes vencen", "vence esta semana", "vence", "vencen", "por vencer", "renovar", "renuevan", "recordatorio"]], ["vencidos", ["vencido", "vencidos", "vencida", "vencidas", "morosos", "no han pagado", "recuperar"]], ["miembros", ["miembro", "miembros", "socios", "membresia", "membresias", "inscritos", "activos", "entradas", "asistencia"]], ["tasa", ["tasa", "bcv", "dolar", "cambio"]], ["ayuda", ["ayuda", "que puedes", "que sabes", "hola", "buenas"]]];
  function intent(t) { var best = null, sc = 0; INT.forEach(function (x) { var s = 0; x[1].forEach(function (w) { if ((" " + t + " ").indexOf(" " + w) >= 0) s += w.split(" ").length + 1; }); if (s > sc) { sc = s; best = x[0]; } }); return best; }
  var BTNS0 = [["📊 Ventas de hoy", "hoy"], ["🕒 Pendientes", "pendientes"], ["⚠️ Stock bajo", "stock"], ["🛒 Qué comprar", "compra"], ["🏆 Lo más vendido", "top"], ["📅 Reservas", "reservas"], ["💸 Gastos del mes", "gastos"], ["📈 Semana", "semana"]];
  var BTNS = BTNS0.filter(function (b) { return b[1] !== "reservas" || RK; });
  if (CK) BTNS.unshift(["📅 Citas de hoy", "citas"]);
  if (MK) { BTNS.unshift(["🏋️ Miembros", "miembros"], ["⏰ Quién vence", "vencen"], ["🔴 Vencidos", "vencidos"]); }

  var css = "#nvp{position:fixed;right:14px;bottom:calc(76px + env(safe-area-inset-bottom,0));z-index:35}#nvp .fab{width:58px;height:58px;border-radius:50%;border:0;padding:0;background:#10141c;display:grid;place-items:center;box-shadow:0 0 0 2px var(--nvp),0 8px 24px #0006;position:relative}#nvp .fab i{position:absolute;top:-3px;right:-3px;background:#e5383b;color:#fff;border-radius:99px;font:700 11px sans-serif;padding:2px 6px;font-style:normal}" +
    "#nvp .bx{position:absolute;right:0;bottom:70px;width:min(370px,calc(100vw - 20px));height:min(520px,calc(100vh - 170px));background:var(--sf);color:var(--tx);border:1px solid var(--bd);border-radius:18px;display:none;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px #0007}#nvp.open .bx{display:flex}" +
    "#nvp .hd{display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--nvp);color:#fff}#nvp .hd b{display:block}#nvp .hd small{opacity:.85;font-size:12px}#nvp .hd button{margin-left:auto;background:#fff3;border:0;color:#fff;border-radius:8px;width:32px;height:32px}" +
    "#nvp .ms{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px}#nvp .m{max-width:90%;padding:9px 12px;border-radius:14px;white-space:pre-line;font-size:14px;line-height:1.45}#nvp .m.n{background:var(--sf2);align-self:flex-start}#nvp .m.u{background:var(--nvp);color:#fff;align-self:flex-end}" +
    "#nvp .q{display:flex;flex-wrap:wrap;gap:6px}#nvp .q button{border:1px solid var(--nvp);background:transparent;color:var(--tx);border-radius:99px;padding:6px 11px;font-size:13px}#nvp form{display:flex;gap:6px;padding:8px;border-top:1px solid var(--bd)}#nvp input{flex:1;padding:10px 12px;border-radius:99px;border:1px solid var(--bd);background:var(--bg);color:var(--tx)}#nvp form button{border:0;border-radius:99px;background:var(--nvp);color:#fff;width:42px}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  var root = document.createElement("div"); root.id = "nvp"; document.body.appendChild(root);
  var last = 0;
  function msg(c, h) { var m = document.createElement("div"); m.className = "m " + c; m.innerHTML = h; $("nvpm").appendChild(m); $("nvpm").scrollTop = 1e6; }
  function btns() { [].forEach.call($("nvpm").querySelectorAll(".q"), function (x) { x.remove(); }); var q = document.createElement("div"); q.className = "q"; q.innerHTML = BTNS.map(function (b) { return '<button data-nvp="' + b[1] + '">' + b[0] + "</button>"; }).join(""); $("nvpm").appendChild(q); $("nvpm").scrollTop = 1e6; }
  function answer(k) { var D = data(); if (!D) return; last = Date.now(); msg("n", (A[k] || function () { return "Eso todavía no lo sé responder 🤔\n" + A.ayuda(); })(D)); btns(); }
  function badge(D) { var n = D ? D.orders.filter(function (o) { return o.estado === "Pendiente"; }).length : 0; return n ? "<i>" + n + "</i>" : ""; }
  function draw() {
    var D = data(), c = color(D), show = location.hash === "#panel";
    document.documentElement.style.setProperty("--nvp", c); root.style.display = show ? "" : "none";
    if (!root.innerHTML) {
      root.innerHTML = '<button class="fab" id="nvpf" aria-label="Abrir a Novi">' + NoviAvatar.svg({ color: c, rubro: RUBRO, size: 50 }) + '<span id="nvpb">' + badge(D) + '</span></button><div class="bx"><div class="hd">' + NoviAvatar.svg({ color: "#ffffff", rubro: RUBRO, size: 40 }) + '<div><b>Novi</b><small>Tu asistente del negocio · solo lectura</small></div><button id="nvpx" aria-label="Cerrar">✕</button></div><div class="ms" id="nvpm"></div><form id="nvpfm"><input id="nvpi" placeholder="Pregúntame, ej. ¿cuánto vendí hoy?" autocomplete="off"><button aria-label="Enviar">➤</button></form></div>';
      $("nvpf").onclick = function () { root.classList.toggle("open"); if (root.classList.contains("open") && (Date.now() - last > 5 * 60e3 || !$("nvpm").children.length)) { $("nvpm").innerHTML = ""; var D2 = data(), p = D2 ? D2.orders.filter(function (o) { return o.estado === "Pendiente"; }).length : 0, s = D2 ? D2.products.filter(function (x) { return x.activo && !x.proximo && x.stock <= (x.minimo || 0); }).length : 0; msg("n", "¡Hola! Soy Novi " + SALUDO + " ¿En qué te puedo ayudar?" + (p || s ? "\n\nOjo: tienes " + (p ? p + " pedido(s) pendiente(s)" : "") + (p && s ? " y " : "") + (s ? s + " producto(s) bajo el mínimo" : "") + "." : "")); btns(); last = Date.now(); } };
      $("nvpx").onclick = function () { root.classList.remove("open"); };
      root.addEventListener("click", function (e) { var b = e.target.closest("[data-nvp]"); if (!b) return; msg("u", esc(b.textContent)); answer(b.dataset.nvp); });
      $("nvpfm").onsubmit = function (e) { e.preventDefault(); var v = $("nvpi").value.trim(); if (!v) return; msg("u", esc(v)); $("nvpi").value = ""; answer(intent(norm(v)) || "x"); };
    } else { $("nvpb").innerHTML = badge(D); }
  }
  addEventListener("hashchange", draw); setInterval(draw, 5000); window.addEventListener("storage", draw);
  var s = document.createElement("script"); s.src = "../novi-avatar.js"; s.onload = draw; document.head.appendChild(s);
})();
