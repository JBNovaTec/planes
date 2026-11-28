/* JB NOVA · Demo Bodega "Bodega La Bendición"
   Datos INVENTADOS (sin marcas reales). La Web Pro (index.html) y el panel (panel/index.html) comparten el localStorage:
   los pedidos (y los fiados) que entran por la web llegan al panel. */
(function () {
  "use strict";
  var LSK = "jbnova_demo_bodega_v1", FK = "jbnova_bd_cupos";
  var P = [], id = 0, r2 = function (n) { return Math.round(n * 100) / 100; };
  function add(o) { id++; P.push(Object.assign({ id: id, imagenes: "", marca: "", especificaciones: "", activo: true, proximo: false, codigo: "P-" + String(id).padStart(3, "0"), mayor: 0, sabor: "" }, o, { bcv: o.bcv != null ? o.bcv : r2(Math.ceil(o.precio * 1.08 * 20) / 20) })); }
  /* nombre, precio, costo%, stock, mínimo, categoría, arte, unidad, palabras para la lista rápida */
  [["Harina de maíz precocida 1 kg", 1.20, .78, 48, 24, "Víveres", "harina", "paquete", "harina,harina pan,harina de maiz"],
   ["Arroz blanco 1 kg", 1.35, .78, 36, 20, "Víveres", "arroz", "paquete", "arroz"],
   ["Pasta corta 1 kg", 1.60, .75, 30, 12, "Víveres", "pasta", "paquete", "pasta,espagueti,macarrones,coditos"],
   ["Caraotas negras 1 kg", 2.10, .74, 18, 10, "Víveres", "caraotas", "paquete", "caraotas,frijoles"],
   ["Azúcar 1 kg", 1.40, .78, 26, 12, "Víveres", "azucar", "paquete", "azucar"],
   ["Café molido 500 g", 4.80, .72, 14, 8, "Víveres", "cafe", "paquete", "cafe"],
   ["Aceite vegetal 1 L", 3.20, .76, 20, 10, "Víveres", "aceite", "botella", "aceite"],
   ["Sal 1 kg", 0.60, .7, 22, 8, "Víveres", "sal", "paquete", "sal"],
   ["Leche en polvo 400 g", 5.50, .76, 9, 8, "Lácteos y huevos", "leche", "bolsa", "leche,leche en polvo"],
   ["Huevos (cartón de 30)", 6.50, .8, 7, 6, "Lácteos y huevos", "huevos", "cartón", "huevos,carton de huevos"],
   ["Queso blanco duro (½ kg)", 3.80, .74, 10, 5, "Lácteos y huevos", "queso", "½ kg", "queso,queso blanco,queso duro"],
   ["Mantequilla 500 g", 3.40, .75, 11, 6, "Lácteos y huevos", "mantequilla", "pote", "mantequilla,margarina"],
   ["Mortadela (½ kg)", 2.60, .72, 8, 4, "Charcutería", "mortadela", "½ kg", "mortadela"],
   ["Jamón de pierna (¼ kg)", 2.90, .72, 6, 4, "Charcutería", "jamon", "¼ kg", "jamon"],
   ["Pan campesino", 1.50, .6, 16, 8, "Panadería", "pan", "unidad", "pan,pan campesino"],
   ["Pan canilla", 0.80, .6, 30, 10, "Panadería", "canilla", "unidad", "canilla,pan canilla"],
   ["Refresco de cola 2 L", 2.20, .7, 24, 10, "Bebidas", "refresco", "botella", "refresco,cola,coca"],
   ["Malta 355 ml", 0.90, .7, 40, 18, "Bebidas", "malta", "botella", "malta,maltas"],
   ["Agua mineral 1,5 L", 0.90, .6, 30, 12, "Bebidas", "agua", "botella", "agua"],
   ["Jugo de naranja 1 L", 2.40, .72, 3, 6, "Bebidas", "jugo", "cartón", "jugo"],
   ["Jabón de panela", 1.10, .7, 25, 10, "Limpieza", "panela", "unidad", "jabon de panela,panela,jabon azul"],
   ["Detergente en polvo 1 kg", 3.60, .74, 12, 6, "Limpieza", "detergente", "bolsa", "detergente,jabon en polvo"],
   ["Cloro 1 L", 1.30, .7, 15, 6, "Limpieza", "cloro", "botella", "cloro,lejia"],
   ["Papel higiénico (4 rollos)", 2.80, .74, 0, 8, "Limpieza", "papel", "paquete", "papel,papel higienico,papel toilet"],
   ["Pasta dental 100 g", 1.90, .7, 14, 6, "Cuidado personal", "dental", "tubo", "crema dental,pasta dental,crema de dientes"],
   ["Jabón de baño (3 und.)", 2.30, .72, 16, 6, "Cuidado personal", "jabon", "paquete", "jabon de baño,jabon"],
   ["Galletas de soda", 1.20, .7, 20, 8, "Chucherías", "galletas", "paquete", "galletas,galleta de soda"],
   ["Chocolate en barra", 1.00, .65, 26, 10, "Chucherías", "chocolate", "unidad", "chocolate,chocolatico"],
   ["Tostones de plátano", 1.30, .65, 14, 6, "Chucherías", "tostones", "bolsa", "tostones,platanitos"]
  ].forEach(function (x) { add({ nombre: x[0], categoria: x[5], emoji: "🛒", descripcion: x[7], arte: x[6], precio: x[1], costo: r2(x[1] * x[2]), stock: x[3], minimo: x[4], unidad: x[7], claves: x[8], mayor: r2(x[1] * .9) }); });
  add({ nombre: "Cesta navideña", categoria: "Víveres", emoji: "🎁", descripcion: "Pan de jamón, hallacas y más. Por encargo en diciembre.", arte: "cesta", precio: 0, bcv: 0, costo: 0, stock: 0, minimo: 0, proximo: true });

  function dkey(v) { var d = new Date(v), p = function (n) { return String(n).padStart(2, "0"); }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
  function seedCupos() { return { "45510001": { cupo: 40, nota: "Vecina de toda la vida" }, "45510002": { cupo: 25, nota: "" }, "65510003": { cupo: 30, nota: "Paga los viernes" }, "45510004": { cupo: 15, nota: "" }, "25510005": { cupo: 20, nota: "", bloqueado: true }, "45510006": { cupo: 35, nota: "Familia de 5" } }; }
  function seed() {
    var ps = P.map(function (p) { return Object.assign({}, p); });
    var d = function (n, h) { return new Date(Date.now() - n * 864e5 - (h || 0) * 36e5).toISOString(); };
    var dd = function (n) { return dkey(Date.now() + n * 864e5); };
    var it = function (n, q, bs) { var p = ps.find(function (x) { return x.nombre === n; }); return { id: p.id, n: p.nombre, q: q, p: bs ? p.bcv : p.precio, c: p.costo, m: "" }; };
    var T = function (a) { return r2(a.reduce(function (x, i) { return x + i.p * i.q; }, 0)); };
    var O = function (oid, dias, hor, cli, tel, ent, pago, items, est, extra) { var bs = /Pago Móvil|Transferencia|Efectivo Bs|Biopago|Punto/.test(pago); items = items.map(function (i) { return it(i[0], i[1], bs); });
      var o = { id: oid, fecha: d(dias, hor), cliente: cli, telefono: tel, entrega: ent, direccion: ent === "Delivery" ? "Calle 3, casa 14" : "", pago: pago, tipo: bs ? "Detal · Bs (BCV)" : "Detal · Divisas", items: items, total: T(items), estado: est, fecha_pago: (est === "Pagado" || est === "Entregado") ? d(dias, hor) : "" };
      if (extra) { var e = extra(o); Object.assign(o, e); } return o; };
    /* crédito (fiado): 1 cuota que vence a los 15 días; pagos = abonos */
    var F = function (dias, ab) { return function (o) { var pg = (ab || []).map(function (a) { return { f: dkey(Date.now() - a[0] * 864e5), m: a[1], mt: a[2], n: "Abono" }; }), s = r2(pg.reduce(function (x, p) { return x + p.m; }, 0));
      return { credito: true, cuotas: 1, abonado: s, pagos: pg, venc: [{ f: dkey(Date.now() + (15 - dias) * 864e5), m: o.total }], estado: s >= o.total - .005 ? "Pagado" : "Crédito", fecha_pago: s >= o.total - .005 ? pg[pg.length - 1].f : "", pago: "Fiado", tipo: "Fiado" }; }; };
    return {
      pin: "1234", codigos: [],
      config: { negocio: "Bodega La Bendición", titulo: "Tu bodega de confianza", intro: "Víveres, charcutería, bebidas y limpieza. Pide por la web y te lo llevamos.", tasa: 60, whatsapp: "584240000000",
        entregas: ["Retiro en la bodega", "Delivery"], pagos: ["Efectivo $", "Efectivo Bs", "Pago Móvil", "Punto de venta", "Zelle", "Biopago"],
        rif: "J-50456123-8", correo: "pedidos@labendicion.com", instagram: "bodegalabendicion", tiktok: "", legal: "Inversiones La Bendición C.A.", ciudad: "Puerto Ordaz, Bolívar", lema: "COMO EN CASA", color: "#7b4dff", logo_url: "",
        mod_tienda: "SI", mod_mayorista: "NO", mod_credito: "SI", mod_sabores: "NO", min_mayor: 6, notas_publicas: "SI" },
      products: ps,
      cierres: [{ fecha: dkey(d(1)), ventas: 142, gastos: 20, efectivo_esperado: 85, efectivo_contado: 84, diferencia: -1, notas: "Faltó $1 de vuelto", fondo: 20, cobros_efectivo: 85, gastos_efectivo: 20 }],
      gastos: [
        { id: 1, fecha: dkey(d(10)), categoria: "Mercadería", descripcion: "Compra al distribuidor de víveres", monto: 220, pago: "Zelle" },
        { id: 2, fecha: dkey(d(7)), categoria: "Mercadería", descripcion: "Charcutería y quesos", monto: 85, pago: "Efectivo" },
        { id: 3, fecha: dkey(d(5)), categoria: "Local / servicios", descripcion: "Luz y nevera", monto: 30, pago: "Pago Móvil" },
        { id: 4, fecha: dkey(d(3)), categoria: "Transporte", descripcion: "Flete del pedido", monto: 12, pago: "Efectivo" }],
      clientes: [
        { id: 1, nombre: "Carmen Rosales", telefono: "04145510001", direccion: "Calle 3, casa 14", notas: "Fía. Paga los sábados.", fecha: d(300) },
        { id: 2, nombre: "José Luis Marcano", telefono: "04245510002", direccion: "Calle 5, casa 2", notas: "Fía. Obrero, cobra quincenal.", fecha: d(200) },
        { id: 3, nombre: "Yelitza Guzmán", telefono: "04165510003", direccion: "Vereda 7", notas: "Fía. Paga los viernes.", fecha: d(180) },
        { id: 4, nombre: "Pedro Salazar", telefono: "04145510004", direccion: "", notas: "", fecha: d(90) },
        { id: 5, nombre: "Ramón Figueroa", telefono: "04125510005", direccion: "", notas: "Fiado suspendido hasta que pague", fecha: d(120) },
        { id: 6, nombre: "Familia Bastidas", telefono: "04245510006", direccion: "Calle 1, casa 30", notas: "Fía. Paga a fin de mes.", fecha: d(250) }],
      orders: [
        O("PED-1001", 6, 2, "Ana Méndez", "04147770001", "Retiro en la bodega", "Efectivo $", [["Harina de maíz precocida 1 kg", 3], ["Queso blanco duro (½ kg)", 1], ["Mantequilla 500 g", 1]], "Entregado"),
        O("PED-1002", 5, 4, "Luis Parra", "04247770002", "Delivery", "Pago Móvil", [["Arroz blanco 1 kg", 2], ["Pasta corta 1 kg", 2], ["Aceite vegetal 1 L", 1], ["Refresco de cola 2 L", 1]], "Entregado"),
        O("PED-1003", 4, 3, "María Gil", "04167770003", "Retiro en la bodega", "Punto de venta", [["Café molido 500 g", 1], ["Azúcar 1 kg", 1], ["Leche en polvo 400 g", 1]], "Entregado"),
        O("PED-1004", 3, 5, "Ana Méndez", "04147770001", "Retiro en la bodega", "Efectivo $", [["Pan canilla", 4], ["Mortadela (½ kg)", 1], ["Malta 355 ml", 4]], "Entregado"),
        O("PED-1005", 2, 2, "Óscar Ramírez", "04127770005", "Delivery", "Zelle", [["Detergente en polvo 1 kg", 1], ["Cloro 1 L", 2], ["Jabón de panela", 2]], "Entregado"),
        O("PED-1006", 1, 6, "María Gil", "04167770003", "Retiro en la bodega", "Biopago", [["Huevos (cartón de 30)", 1], ["Pan campesino", 2]], "Entregado"),
        O("PED-1007", 0, 3, "Luis Parra", "04247770002", "Retiro en la bodega", "Efectivo Bs", [["Galletas de soda", 2], ["Chocolate en barra", 3], ["Malta 355 ml", 2]], "Entregado"),
        /* fiados */
        O("PED-1008", 22, 3, "Carmen Rosales", "04145510001", "Retiro en la bodega", "Fiado", [["Harina de maíz precocida 1 kg", 4], ["Arroz blanco 1 kg", 2], ["Queso blanco duro (½ kg)", 1], ["Café molido 500 g", 1]], "", F(22, [[15, 5, "Efectivo $"], [8, 4, "Pago Móvil"]])),
        O("PED-1009", 9, 2, "Carmen Rosales", "04145510001", "Retiro en la bodega", "Fiado", [["Huevos (cartón de 30)", 1], ["Mantequilla 500 g", 1], ["Pan campesino", 2]], "", F(9)),
        O("PED-1010", 12, 5, "José Luis Marcano", "04245510002", "Retiro en la bodega", "Fiado", [["Pasta corta 1 kg", 2], ["Aceite vegetal 1 L", 1], ["Mortadela (½ kg)", 1], ["Malta 355 ml", 6]], "", F(12, [[4, 3, "Efectivo $"]])),
        O("PED-1011", 4, 4, "Yelitza Guzmán", "04165510003", "Delivery", "Fiado", [["Leche en polvo 400 g", 1], ["Azúcar 1 kg", 2], ["Café molido 500 g", 1], ["Pan canilla", 3]], "", F(4)),
        O("PED-1012", 27, 2, "Ramón Figueroa", "04125510005", "Retiro en la bodega", "Fiado", [["Refresco de cola 2 L", 2], ["Tostones de plátano", 3], ["Malta 355 ml", 6], ["Jamón de pierna (¼ kg)", 1]], "", F(27, [[20, 2, "Efectivo Bs"]])),
        O("PED-1013", 16, 3, "Familia Bastidas", "04245510006", "Delivery", "Fiado", [["Harina de maíz precocida 1 kg", 6], ["Caraotas negras 1 kg", 2], ["Arroz blanco 1 kg", 3], ["Detergente en polvo 1 kg", 1]], "", F(16, [[10, 10, "Zelle"], [2, 5.9, "Pago Móvil"]])),
        O("PED-1014", 6, 1, "Pedro Salazar", "04145510004", "Retiro en la bodega", "Fiado", [["Jabón de baño (3 und.)", 1], ["Pasta dental 100 g", 1]], "", F(6, [[3, 4.2, "Efectivo $"]])),
        O("PED-1015", 0, 1, "Yelitza Guzmán", "04165510003", "Retiro en la bodega", "Fiado", [["Harina de maíz precocida 1 kg", 2], ["Queso blanco duro (½ kg)", 1]], "Pendiente", function () { return { tipo: "Fiado · Web", pago: "Fiado" }; }),
        O("PED-1016", 0, 0.5, "Rosa Tovar", "04247770009", "Delivery", "Pago Móvil", [["Refresco de cola 2 L", 1], ["Pan campesino", 1], ["Mortadela (½ kg)", 1]], "Pendiente", function (o) { return { tipo: o.tipo + " · Web" }; })]
    };
  }
  function load() { var D = null; try { D = JSON.parse(localStorage.getItem(LSK)); } catch (e) {} if (!D || !D.products) { D = seed(); save(D); } try { if (!localStorage.getItem(FK)) localStorage.setItem(FK, JSON.stringify(seedCupos())); } catch (e) {} return D; }
  function save(D) { try { localStorage.setItem(LSK, JSON.stringify(D)); } catch (e) {} }
  window.DB_DEMO = { LSK: LSK, PRODS: P, seed: function () { try { localStorage.setItem(FK, JSON.stringify(seedCupos())); } catch (e) {} return seed(); }, load: load, save: save,
    RUBRO: "bodega", RESERVAS: "", CITAS: "", CUPOS: FK, FIADO_DIAS: 15, CUPO_BASE: 20, TXT: { cliente: "Cliente", lugar: "Retiro en la bodega" } };
})();
