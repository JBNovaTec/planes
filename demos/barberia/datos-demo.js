/* JB NOVA · Demo Barbería "Navaja Club"
   Datos INVENTADOS. La Web Pro (index.html) y el panel (panel/index.html) comparten el localStorage:
   las citas y compras que entran por la web llegan al panel. */
(function () {
  "use strict";
  var LSK = "jbnova_demo_barberia_v1", CK = "jbnova_bb_citas";
  var P = [], id = 0, r2 = function (n) { return Math.round(n * 100) / 100; };
  function add(o) { id++; P.push(Object.assign({ id: id, imagenes: "", marca: "", especificaciones: "", activo: true, proximo: false, codigo: "P-" + String(id).padStart(3, "0"), mayor: 0, sabor: "" }, o, { bcv: o.bcv != null ? o.bcv : r2(Math.ceil(o.precio * 1.1 * 2) / 2) })); }
  /* Servicios: se agendan (duración en minutos). Stock alto porque no se acaban. */
  [["Corte clásico", 8, 30, "Tijera y máquina, lavado y peinado.", "clasico", "✂️"],
   ["Fade / degradado", 10, 30, "Low, mid o high fade con navaja en los bordes.", "fade", "💈"],
   ["Corte + barba", 14, 60, "Corte a tu gusto y perfilado de barba con toalla caliente.", "combo", "🧔"],
   ["Arreglo de barba", 6, 30, "Perfilado, rebajado y aceite hidratante.", "barba", "🧔"],
   ["Afeitado clásico", 9, 30, "Navaja, toalla caliente, espuma de brocha y bálsamo.", "afeitado", "🪒"],
   ["Diseño / rayitas", 3, 30, "Líneas o diseño a mano alzada. Se suma a tu corte.", "diseno", "⚡"],
   ["Corte niño (hasta 12 años)", 6, 30, "Con paciencia y caramelo incluido.", "nino", "👦"],
   ["Paquete Novio", 35, 90, "Corte, barba, afeitado, mascarilla y bebida. Para el gran día.", "novio", "🤵"]
  ].forEach(function (x) { add({ nombre: x[0], categoria: "Servicios", emoji: x[5], descripcion: x[3], arte: x[4], precio: x[1], costo: r2(x[1] * 0.12), stock: 999, minimo: 0, duracion: x[2] }); });
  [["Pomada mate", 14, "Fijación fuerte, acabado natural. 100 g.", "pomada", 12, 4], ["Cera de brillo", 12, "Fijación media, brillo de barbería clásica. 100 g.", "cera", 9, 4],
   ["Aceite para barba", 15, "Argán y sándalo. Suaviza y da brillo. 30 ml.", "aceite", 3, 4], ["Shampoo de barba", 11, "Limpia sin resecar. 200 ml.", "shampoo", 10, 3],
   ["Peine de madera", 5, "Peine de sándalo antiestático.", "peine", 20, 5]
  ].forEach(function (x) { add({ nombre: x[0], categoria: "Productos", emoji: "🧴", descripcion: x[2], arte: x[3], precio: x[1], costo: r2(x[1] * 0.5), stock: x[4], minimo: x[5], marca: "Navaja Club" }); });
  add({ nombre: "Kit regalo Navaja", categoria: "Productos", emoji: "🎁", descripcion: "Pomada + aceite + peine en caja de madera. Llega en diciembre.", arte: "kit", precio: 0, bcv: 0, costo: 0, stock: 0, minimo: 0, proximo: true });

  var PROS = [{ n: "Kelvin", rol: "Fades y diseños", color: "#3ad6ff", ig: "kelvin.fades" }, { n: "Jesús", rol: "Clásicos y barbas", color: "#ff2e4d", ig: "jesus.barber" }, { n: "Andrés", rol: "Afeitado y novios", color: "#f5c542", ig: "andres.navaja" }];
  function dkey(v) { var d = new Date(v), p = function (n) { return String(n).padStart(2, "0"); }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
  function seedCitas() {
    var now = new Date(), base = function (n) { var d = new Date(now.getTime() + n * 864e5); while (d.getDay() === 0) d = new Date(d.getTime() + 864e5); return dkey(d); };
    var hoy = base(0), man = base(1), pas = base(2), sv = function (n) { return P.find(function (p) { return p.nombre === n; }); };
    var C = function (i, f, h, cli, tel, s, pro, est, org, nota) { var p = sv(s); return { id: "CIT-" + i, fecha: f, hora: h, cliente: cli, telefono: tel, servicio: p.nombre, servicio_id: p.id, duracion: p.duracion, profesional: pro, estado: est, origen: org, nota: nota || "", creada: new Date().toISOString() }; };
    return [
      C(101, hoy, "09:00", "Luis Mendoza", "04141230001", "Fade / degradado", "Kelvin", "Atendida", "Web", ""),
      C(102, hoy, "10:00", "Carlos Rangel", "04121230002", "Corte + barba", "Jesús", "Confirmada", "Panel", "Barba corta"),
      C(103, hoy, "11:00", "Daniel Pérez", "04241230003", "Fade / degradado", "Kelvin", "Confirmada", "Web", "Mid fade con rayita"),
      C(104, hoy, "16:00", "Ricardo Silva", "04161230004", "Afeitado clásico", "Andrés", "Por confirmar", "Web", ""),
      C(105, hoy, "17:30", "Josué Martínez", "04141230005", "Corte clásico", "Jesús", "Por confirmar", "Web", ""),
      C(106, man, "10:00", "Alejandro Torres", "04121230006", "Paquete Novio", "Andrés", "Confirmada", "Panel", "Se casa el sábado"),
      C(107, man, "15:00", "Samuel Rojas", "04241230007", "Corte niño (hasta 12 años)", "Kelvin", "Por confirmar", "Web", "Va con su papá"),
      C(108, pas, "12:00", "Luis Mendoza", "04141230001", "Arreglo de barba", "Jesús", "Confirmada", "Web", "")];
  }
  function seed() {
    var ps = P.map(function (p) { return Object.assign({}, p); });
    var d = function (n, h) { return new Date(Date.now() - n * 864e5 - (h || 0) * 36e5).toISOString(); };
    var it = function (n, q, bs) { var p = ps.find(function (x) { return x.nombre === n; }); return { id: p.id, n: p.nombre, q: q, p: bs ? p.bcv : p.precio, c: p.costo, m: "" }; };
    var T = function (a) { return r2(a.reduce(function (x, i) { return x + i.p * i.q; }, 0)); };
    var O = function (oid, dias, hor, cli, tel, ent, pago, items, est) { var bs = /Pago Móvil|Transferencia/.test(pago); items = items.map(function (i) { return it(i[0], i[1], bs); });
      if (est !== "Cancelado") items.forEach(function (i) { var p = ps.find(function (x) { return x.id === i.id; }); if (p.categoria === "Productos") p.stock = Math.max(0, p.stock); });
      return { id: oid, fecha: d(dias, hor), cliente: cli, telefono: tel, entrega: ent, direccion: "", pago: pago, tipo: bs ? "Detal · Bs (BCV)" : "Detal · Divisas", items: items, total: T(items), estado: est, fecha_pago: (est === "Pagado" || est === "Entregado") ? d(dias, hor) : "" }; };
    return {
      pin: "1234", codigos: [],
      config: { negocio: "Navaja Club", titulo: "Barbería de la vieja escuela", intro: "Cortes, fades, barba y afeitado clásico con navaja. Reserva tu turno en línea.", tasa: 60, whatsapp: "584240000000",
        entregas: ["En la barbería", "Retiro en la barbería", "Delivery"], pagos: ["Efectivo $", "Pago Móvil", "Zelle", "Punto de venta", "Binance USDT"],
        rif: "J-50987654-3", correo: "turnos@navajaclub.com", instagram: "navajaclub.vzla", tiktok: "navajaclub", legal: "Navaja Club Barber Shop C.A.", ciudad: "Valencia, Carabobo", lema: "FRESH CUTS", color: "#3ad6ff", logo_url: "",
        mod_tienda: "SI", mod_mayorista: "NO", mod_credito: "NO", mod_sabores: "NO", min_mayor: 5, notas_publicas: "SI" },
      products: ps,
      cierres: [{ fecha: dkey(d(1)), ventas: 118, gastos: 10, efectivo_esperado: 70, efectivo_contado: 70, diferencia: 0, notas: "Sin novedad", fondo: 20, cobros_efectivo: 60, gastos_efectivo: 10 }],
      gastos: [
        { id: 1, fecha: dkey(d(9)), categoria: "Mercadería", descripcion: "Hojillas, espuma y talco", monto: 18, pago: "Efectivo" },
        { id: 2, fecha: dkey(d(6)), categoria: "Local / servicios", descripcion: "Luz y agua", monto: 15, pago: "Pago Móvil" },
        { id: 3, fecha: dkey(d(4)), categoria: "Mantenimiento", descripcion: "Afilado y aceite de máquinas", monto: 8, pago: "Efectivo" },
        { id: 4, fecha: dkey(d(1)), categoria: "Publicidad", descripcion: "Promo en Instagram", monto: 10, pago: "Zelle" }],
      clientes: [
        { id: 1, nombre: "Luis Mendoza", telefono: "04141230001", direccion: "", notas: "Fade cada 15 días con Kelvin", fecha: d(60) },
        { id: 2, nombre: "Carlos Rangel", telefono: "04121230002", direccion: "", notas: "Barba corta, sin rayita", fecha: d(40) },
        { id: 3, nombre: "Daniel Pérez", telefono: "04241230003", direccion: "", notas: "", fecha: d(20) },
        { id: 4, nombre: "Alejandro Torres", telefono: "04121230006", direccion: "", notas: "Paquete Novio", fecha: d(10) }],
      orders: [
        O("PED-1001", 6, 3, "Luis Mendoza", "04141230001", "En la barbería", "Zelle", [["Fade / degradado", 1], ["Diseño / rayitas", 1]], "Entregado"),
        O("PED-1002", 5, 5, "Carlos Rangel", "04121230002", "En la barbería", "Efectivo $", [["Corte + barba", 1], ["Pomada mate", 1]], "Entregado"),
        O("PED-1003", 4, 2, "Daniel Pérez", "04241230003", "En la barbería", "Pago Móvil", [["Corte clásico", 1]], "Entregado"),
        O("PED-1004", 3, 6, "Ricardo Silva", "04161230004", "En la barbería", "Punto de venta", [["Afeitado clásico", 1], ["Aceite para barba", 1]], "Entregado"),
        O("PED-1005", 2, 4, "Samuel Rojas", "04241230007", "En la barbería", "Efectivo $", [["Corte niño (hasta 12 años)", 2]], "Entregado"),
        O("PED-1006", 1, 3, "Josué Martínez", "04141230005", "En la barbería", "Zelle", [["Fade / degradado", 1], ["Arreglo de barba", 1]], "Entregado"),
        O("PED-1007", 0, 5, "Luis Mendoza", "04141230001", "En la barbería", "Zelle", [["Fade / degradado", 1]], "Entregado"),
        O("PED-1008", 0, 1, "Andrea Gil", "04147770000", "Retiro en la barbería", "Pago Móvil", [["Pomada mate", 2]], "Pendiente")]
    };
  }
  function load() { var D = null; try { D = JSON.parse(localStorage.getItem(LSK)); } catch (e) {} if (!D || !D.products) { D = seed(); save(D); } try { if (!localStorage.getItem(CK)) localStorage.setItem(CK, JSON.stringify(seedCitas())); } catch (e) {} return D; }
  function save(D) { try { localStorage.setItem(LSK, JSON.stringify(D)); } catch (e) {} }
  window.DB_DEMO = { LSK: LSK, PRODS: P, seed: function () { try { localStorage.setItem(CK, JSON.stringify(seedCitas())); } catch (e) {} return seed(); }, load: load, save: save,
    RUBRO: "barberia", RESERVAS: "", CITAS: CK, PROFESIONALES: PROS, SERVICIOS: ["Servicios"],
    AGENDA: { inicio: "09:00", fin: "19:00", paso: 30, cerrado: [0], descanso: ["13:00", "14:00"] },
    TXT: { cliente: "Cliente", pro: "Barbero", pros: "Barberos", cita: "cita", lugar: "En la barbería" } };
})();
