/* JB NOVA · Demo Gimnasio "Forja Fitness Club"
   Datos INVENTADOS. La Web Pro (index.html) y el panel (panel/index.html) comparten el localStorage:
   las inscripciones y compras que entran por la web llegan al panel. */
(function () {
  "use strict";
  var LSK = "jbnova_demo_gym_v1", MK = "jbnova_fg_miembros", AK = "jbnova_fg_asist";
  var P = [], id = 0, r2 = function (n) { return Math.round(n * 100) / 100; };
  function add(o) { id++; P.push(Object.assign({ id: id, imagenes: "", marca: "", especificaciones: "", activo: true, proximo: false, codigo: "P-" + String(id).padStart(3, "0"), mayor: 0, sabor: "" }, o, { bcv: o.bcv != null ? o.bcv : r2(Math.ceil(o.precio * 1.1 * 2) / 2) })); }
  /* Membresías: "dias" es lo que dura el plan. Stock alto porque no se acaban. */
  [["Pase diario", 3, 1, "Un día completo: sala de pesas, cardio y clases.", "dia", 0],
   ["Semana", 10, 7, "7 días seguidos. Ideal si estás de visita.", "semana", 0],
   ["Mensual", 25, 30, "Acceso libre todo el mes + todas las clases grupales.", "mensual", 1],
   ["Trimestral", 65, 90, "3 meses. Ahorras $10 y te llevas una evaluación física.", "trimestral", 0],
   ["Semestral", 120, 180, "6 meses. Ahorras $30, evaluación y camiseta Forja.", "semestral", 0],
   ["Anual", 210, 365, "12 meses. Ahorras $90, 2 evaluaciones y congelas hasta 30 días.", "anual", 0],
   ["Pareja mensual", 42, 30, "Dos personas, un mes. Entrenen juntos y ahorren $8.", "pareja", 0],
   ["Estudiante mensual", 18, 30, "Con carnet estudiantil vigente. Lunes a viernes.", "estudiante", 0]
  ].forEach(function (x) { add({ nombre: x[0], categoria: "Membresías", emoji: "🏋️", descripcion: x[3], arte: x[4], precio: x[1], costo: 0, stock: 999, minimo: 0, dias: x[2], popular: !!x[5] }); });
  [["Proteína whey 2 lb", 38, "Chocolate o vainilla. 28 servicios.", "whey", 9, 3, "Suplementos"], ["Creatina 300 g", 25, "Monohidratada, sin sabor. 60 servicios.", "creatina", 6, 3, "Suplementos"],
   ["Pre-entreno", 28, "Ponche de frutas. 30 servicios.", "pre", 2, 3, "Suplementos"], ["Bebida isotónica", 1.5, "Fría, 500 ml.", "iso", 40, 12, "Bebidas"],
   ["Agua 600 ml", 1, "Bien fría.", "agua", 55, 20, "Bebidas"], ["Shaker Forja", 6, "700 ml con compartimiento.", "shaker", 14, 5, "Accesorios"],
   ["Guantes de entrenamiento", 12, "Con muñequera. Tallas S a XL.", "guantes", 7, 3, "Accesorios"], ["Toalla Forja", 8, "Microfibra, secado rápido.", "toalla", 10, 4, "Accesorios"]
  ].forEach(function (x) { add({ nombre: x[0], categoria: x[6], emoji: "🥤", descripcion: x[2], arte: x[3], precio: x[1], costo: r2(x[1] * 0.55), stock: x[4], minimo: x[5], marca: "Forja" }); });
  add({ nombre: "Entrenador personal (12 sesiones)", categoria: "Membresías", emoji: "💪", descripcion: "Plan 1 a 1 con rutina y nutrición. Llega en enero.", arte: "pt", precio: 0, bcv: 0, costo: 0, stock: 0, minimo: 0, dias: 30, proximo: true });

  var COACHES = [{ n: "Rafa", rol: "Fuerza y powerlifting", color: "#d4ff3a" }, { n: "Mariana", rol: "Funcional y HIIT", color: "#ff5b24" }, { n: "Kevin", rol: "Spinning y cardio", color: "#3af0ff" }, { n: "Gaby", rol: "Yoga y movilidad", color: "#c48bff" }];
  /* día (1 lunes … 6 sábado), hora, clase, coach, minutos */
  var CLASES = [[1, "06:00", "Funcional", "Mariana", 50], [1, "07:00", "Spinning", "Kevin", 45], [1, "18:00", "HIIT", "Mariana", 45], [1, "19:00", "Fuerza básica", "Rafa", 60],
    [2, "06:00", "Spinning", "Kevin", 45], [2, "08:00", "Yoga", "Gaby", 60], [2, "18:00", "Glúteo y pierna", "Mariana", 50], [2, "19:00", "Spinning", "Kevin", 45],
    [3, "06:00", "Funcional", "Mariana", 50], [3, "07:00", "Spinning", "Kevin", 45], [3, "18:00", "Powerlifting", "Rafa", 75], [3, "19:30", "Movilidad", "Gaby", 45],
    [4, "06:00", "Spinning", "Kevin", 45], [4, "08:00", "Yoga", "Gaby", 60], [4, "18:00", "HIIT", "Mariana", 45], [4, "19:00", "Fuerza básica", "Rafa", 60],
    [5, "06:00", "Funcional", "Mariana", 50], [5, "18:00", "Spinning rumbero", "Kevin", 50], [5, "19:00", "Core", "Mariana", 30],
    [6, "08:00", "Bootcamp", "Rafa", 60], [6, "09:30", "Yoga", "Gaby", 60], [6, "10:30", "Spinning", "Kevin", 45]];
  function dkey(v) { var d = new Date(v), p = function (n) { return String(n).padStart(2, "0"); }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
  var dd = function (n) { return dkey(Date.now() + n * 864e5); };
  function seedMiembros() {
    var pl = function (n) { return P.find(function (p) { return p.nombre === n; }); };
    var M = function (i, nom, tel, plan, venceEn, obj, visita, extra) { var p = pl(plan); return Object.assign({ id: "M-" + String(i).padStart(3, "0"), nombre: nom, telefono: tel, plan: p.nombre, plan_id: p.id,
      inicio: dd(venceEn - p.dias), vence: dd(venceEn), objetivo: obj, origen: "Panel", pendiente: false, pedido: "", ultima: visita == null ? "" : dd(-visita), visitas: Math.max(1, Math.round((p.dias - Math.max(0, venceEn)) / 2.3)), nota: "", creado: new Date(Date.now() - (p.dias - venceEn) * 864e5).toISOString() }, extra || {}); };
    return [
      M(1, "José Gregorio Fuenmayor", "04146120001", "Anual", 210, "Ganar masa muscular", 0),
      M(2, "Andreína Urdaneta", "04246120002", "Mensual", 18, "Bajar de peso", 0),
      M(3, "Carlos Villalobos", "04166120003", "Trimestral", 44, "Fuerza", 1),
      M(4, "María Fernanda Paz", "04146120004", "Mensual", 3, "Tonificar", 0),
      M(5, "Luis Ángel Soto", "04126120005", "Mensual", 1, "Ganar masa muscular", 2),
      M(6, "Valentina Ríos", "04246120006", "Estudiante mensual", 6, "Salud y energía", 1),
      M(7, "Daniel Chourio", "04146120007", "Mensual", 0, "Bajar de peso", 3, { nota: "Pidió recordatorio por WhatsApp" }),
      M(8, "Paola Morillo", "04166120008", "Pareja mensual", -2, "Entrenar en pareja", 4, { nota: "Con su esposo Ricardo" }),
      M(9, "Ricardo Añez", "04146120009", "Mensual", -6, "Fuerza", 8),
      M(10, "Génesis Bracho", "04246120010", "Semana", -12, "Probar el gym", 13),
      M(11, "Eduardo Prieto", "04126120011", "Mensual", -25, "Bajar de peso", 27),
      M(12, "Sofía Montiel", "04146120012", "Semestral", 96, "Tonificar", 0),
      M(13, "Alejandro Rincón", "04166120013", "Mensual", 24, "Powerlifting", 0),
      M(14, "Karla Ferrer", "04246120014", "Mensual", 12, "Salud y energía", 2),
      M(15, "Miguel Ángel Leal", "04146120015", "Trimestral", 5, "Ganar masa muscular", 1),
      M(16, "Daniela Quintero", "04146120016", "Mensual", 30, "Bajar de peso", null, { pendiente: true, origen: "Web", inicio: dd(0), vence: "", visitas: 0, pedido: "PED-1012", nota: "Inscripción por la web" })];
  }
  /* Entradas de ejemplo: últimas 2 semanas + hoy hasta ahora (miembros y pases diarios) */
  function seedAsist() { var L = [], now = new Date(), r = 7, rnd = function () { r = (r * 9301 + 49297) % 233280; return r / 233280; };
    var CW = {5:8, 6:20, 7:24, 8:15, 9:9, 10:7, 11:6, 12:8, 13:8, 14:6, 15:7, 16:11, 17:21, 18:31, 19:29, 20:20, 21:9}, CF = {7:10, 8:20, 9:24, 10:21, 11:15, 12:9, 13:5}, CD = {8:9, 9:12, 10:10, 11:6};
    for (var back = 14; back >= 0; back--) { var d = new Date(now); d.setDate(d.getDate() - back); var dw = d.getDay(), cv = dw === 0 ? CD : dw === 6 ? CF : CW, fk = dkey(d), n = 0;
      Object.keys(cv).forEach(function (h) { var q = Math.max(0, Math.round(cv[h] * (0.8 + rnd() * 0.4)));
        for (var i = 0; i < q; i++) { var t = new Date(d); t.setHours(+h, Math.floor(rnd() * 60), 0, 0); if (t > now) continue; n++;
          L.push({ m: n <= 16 ? "M-" + String(n).padStart(3, "0") : "V-" + fk.slice(5).replace("-", "") + "-" + n, fecha: fk, t: t.toISOString() }); } }); }
    return L; }
  function seed() {
    var ps = P.map(function (p) { return Object.assign({}, p); });
    var d = function (n, h) { return new Date(Date.now() - n * 864e5 - (h || 0) * 36e5).toISOString(); };
    var it = function (n, q, bs) { var p = ps.find(function (x) { return x.nombre === n; }); return { id: p.id, n: p.nombre, q: q, p: bs ? p.bcv : p.precio, c: p.costo, m: p.marca || "" }; };
    var T = function (a) { return r2(a.reduce(function (x, i) { return x + i.p * i.q; }, 0)); };
    var O = function (oid, dias, hor, cli, tel, pago, items, est) { var bs = /Pago Móvil|Transferencia/.test(pago); items = items.map(function (i) { return it(i[0], i[1], bs); });
      return { id: oid, fecha: d(dias, hor), cliente: cli, telefono: tel, entrega: "En el gym", direccion: "", pago: pago, tipo: (bs ? "Detal · Bs (BCV)" : "Detal · Divisas") + (est === "Pendiente" ? " · Web" : ""), items: items, total: T(items), estado: est, fecha_pago: (est === "Pagado" || est === "Entregado") ? d(dias, hor) : "" }; };
    return {
      pin: "1234", codigos: [],
      config: { negocio: "Forja Fitness Club", titulo: "Gimnasio en Maracaibo", intro: "Pesas, cardio y clases grupales. Inscríbete en línea y empieza hoy.", tasa: 60, whatsapp: "584240000000",
        entregas: ["En el gym", "Retiro en recepción"], pagos: ["Efectivo $", "Pago Móvil", "Zelle", "Punto de venta", "Binance USDT"],
        rif: "J-50123987-1", correo: "hola@forjafitness.com", instagram: "forjafitness.mcbo", tiktok: "forjafitness", legal: "Forja Fitness Club C.A.", ciudad: "Maracaibo, Zulia", lema: "SIN EXCUSAS", color: "#5c8a00", logo_url: "",
        mod_tienda: "SI", mod_mayorista: "NO", mod_credito: "NO", mod_sabores: "NO", min_mayor: 5, notas_publicas: "SI" },
      products: ps,
      cierres: [{ fecha: dkey(d(1)), ventas: 96, gastos: 12, efectivo_esperado: 60, efectivo_contado: 60, diferencia: 0, notas: "Sin novedad", fondo: 20, cobros_efectivo: 52, gastos_efectivo: 12 }],
      gastos: [
        { id: 1, fecha: dkey(d(12)), categoria: "Local / servicios", descripcion: "Luz y aire acondicionado", monto: 60, pago: "Pago Móvil" },
        { id: 2, fecha: dkey(d(8)), categoria: "Mantenimiento", descripcion: "Cables y poleas de máquinas", monto: 25, pago: "Efectivo" },
        { id: 3, fecha: dkey(d(5)), categoria: "Limpieza", descripcion: "Desinfectante y toallas", monto: 12, pago: "Efectivo" },
        { id: 4, fecha: dkey(d(2)), categoria: "Publicidad", descripcion: "Promo en Instagram", monto: 15, pago: "Zelle" }],
      clientes: [
        { id: 1, nombre: "José Gregorio Fuenmayor", telefono: "04146120001", direccion: "", notas: "Plan anual", fecha: d(155) },
        { id: 2, nombre: "Andreína Urdaneta", telefono: "04246120002", direccion: "", notas: "", fecha: d(70) },
        { id: 3, nombre: "Carlos Villalobos", telefono: "04166120003", direccion: "", notas: "Compra proteína cada mes", fecha: d(46) }],
      orders: [
        O("PED-1001", 12, 3, "Andreína Urdaneta", "04246120002", "Zelle", [["Mensual", 1]], "Entregado"),
        O("PED-1002", 10, 2, "Carlos Villalobos", "04166120003", "Efectivo $", [["Proteína whey 2 lb", 1], ["Shaker Forja", 1]], "Entregado"),
        O("PED-1003", 8, 5, "Alejandro Rincón", "04166120013", "Pago Móvil", [["Mensual", 1]], "Entregado"),
        O("PED-1004", 6, 4, "Karla Ferrer", "04246120014", "Punto de venta", [["Mensual", 1], ["Toalla Forja", 1]], "Entregado"),
        O("PED-1005", 5, 1, "Génesis Bracho", "04246120010", "Efectivo $", [["Pase diario", 2], ["Agua 600 ml", 2]], "Entregado"),
        O("PED-1006", 4, 3, "Valentina Ríos", "04246120006", "Pago Móvil", [["Estudiante mensual", 1]], "Entregado"),
        O("PED-1007", 3, 2, "Miguel Ángel Leal", "04146120015", "Zelle", [["Creatina 300 g", 1]], "Entregado"),
        O("PED-1008", 2, 6, "María Fernanda Paz", "04146120004", "Efectivo $", [["Bebida isotónica", 3]], "Entregado"),
        O("PED-1009", 1, 3, "Sofía Montiel", "04146120012", "Zelle", [["Guantes de entrenamiento", 1]], "Entregado"),
        O("PED-1010", 0, 4, "Luis Ángel Soto", "04126120005", "Efectivo $", [["Agua 600 ml", 1], ["Bebida isotónica", 1]], "Entregado"),
        O("PED-1011", 0, 2, "Alejandro Rincón", "04166120013", "Binance USDT", [["Pre-entreno", 1]], "Entregado"),
        O("PED-1012", 0, 1, "Daniela Quintero", "04146120016", "Pago Móvil", [["Mensual", 1]], "Pendiente")]
    };
  }
  function seedAux() { try { localStorage.setItem(MK, JSON.stringify(seedMiembros())); localStorage.setItem(AK, JSON.stringify(seedAsist())); } catch (e) {} }
  function load() { var D = null; try { D = JSON.parse(localStorage.getItem(LSK)); } catch (e) {} if (!D || !D.products) { D = seed(); save(D); } try { if (!localStorage.getItem(MK)) seedAux(); } catch (e) {} return D; }
  function save(D) { try { localStorage.setItem(LSK, JSON.stringify(D)); } catch (e) {} }
  window.DB_DEMO = { LSK: LSK, PRODS: P, seed: function () { seedAux(); return seed(); }, load: load, save: save,
    RUBRO: "gym", RESERVAS: "", CITAS: "", MIEMBROS: MK, ASISTENCIA: AK, COACHES: COACHES, CLASES: CLASES, PLANES: ["Membresías"], AVISO_DIAS: 7,
    TXT: { cliente: "Miembro", lugar: "En el gym" } };
})();
