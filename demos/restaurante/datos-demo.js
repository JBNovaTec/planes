/* JB NOVA · Demo Restaurante "Casa Ávila"
   Datos INVENTADOS. Los usan la Web Pro (index.html) y el panel (panel/index.html),
   que guardan en el mismo localStorage: los pedidos y reservas de la web llegan al panel. */
(function () {
  "use strict";
  var LSK = "jbnova_demo_restaurante_v1", RK = "jbnova_rs_reservas";
  var P = [], id = 0, r2 = function (n) { return Math.round(n * 100) / 100; };
  function add(o) { id++; P.push(Object.assign({ id: id, imagenes: "", marca: "", especificaciones: "", activo: true, proximo: false, codigo: "P-" + String(id).padStart(3, "0"), mayor: 0, emoji: "🍽️", sabor: "" }, o, { bcv: o.bcv != null ? o.bcv : r2(Math.ceil(o.precio * 1.1 * 2) / 2) })); }
  function dish(cat, emoji, list) { list.forEach(function (x) { add({ nombre: x[0], categoria: cat, emoji: emoji, descripcion: x[2], arte: x[3], precio: x[1], costo: r2(x[1] * 0.34), stock: x[4], minimo: x[5] || 5 }); }); }
  function vars(nombre, cat, desc, arte, list, emoji) { list.forEach(function (v) { add({ nombre: nombre, sabor: v[0], categoria: cat, descripcion: desc, arte: arte, precio: v[1], costo: r2(v[1] * 0.36), stock: v[2], minimo: v[3] || 5, emoji: emoji }); }); }

  dish("Entradas", "🥟", [
    ["Tequeños de queso llanero", 7, "Ocho tequeños de masa casera, queso llanero y miel de papelón con picante.", "tequenos", 60, 10],
    ["Arepitas con nata y chicharrón", 6.5, "Arepitas de maíz pilado, nata batida, chicharrón crocante y cilantro.", "arepitas", 40],
    ["Carpaccio de lomito", 10, "Lomito curado, alcaparras, queso de año rallado y aceite de onoto.", "carpaccio", 25],
    ["Ceviche de pargo y mango", 12, "Pargo del día, leche de tigre de parchita, mango y ají dulce.", "ceviche", 4, 6],
    ["Crema de auyama", 6, "Auyama asada, coco y semillas tostadas.", "crema", 30]]);
  dish("Principales", "🍛", [
    ["Asado negro con puré de plátano", 16, "Muchacho redondo en salsa de papelón, puré de plátano maduro y arroz blanco.", "asado", 30],
    ["Pabellón de autor", 15, "Carne mechada, caraotas refritas, arroz, tajadas y queso blanco rallado.", "pabellon", 35],
    ["Pargo frito con tostones", 18, "Pargo entero frito, tostones, ensalada rallada y limón.", "pargo", 3, 5],
    ["Pulpo a la parrilla", 22, "Pulpo glaseado en ají dulce, papas criollas y alioli de cilantro.", "pulpo", 12],
    ["Risotto de hongos y queso de año", 14, "Arroz cremoso, hongos salteados y queso de año.", "risotto", 20],
    ["Pasta corta al ragú de res", 13, "Rigatoni, ragú de res cocinado 6 horas y queso de año.", "pasta", 25]]);
  vars("Lomito a la parrilla", "Parrilla", "Lomito de res a la brasa, chimichurri criollo, yuca frita y ensalada.", "lomito", [["250 g", 20, 18], ["400 g", 28, 10]], "🥩");
  vars("Punta trasera", "Parrilla", "Punta trasera madurada, guasacaca y papas rústicas.", "punta", [["300 g", 19, 15], ["500 g", 29, 8]], "🥩");
  dish("Parrilla", "🔥", [["Parrilla Casa Ávila (para 2)", 38, "Lomito, punta trasera, chorizo carupanero, morcilla, yuca, bollitos y guasacaca.", "parrilla", 8, 3]]);
  dish("Postres", "🍮", [
    ["Quesillo", 5, "El de la abuela, con caramelo oscuro.", "quesillo", 20],
    ["Torta tres leches", 5.5, "Bizcocho húmedo, merengue tostado y canela.", "tresleches", 18],
    ["Marquesa de chocolate", 6, "Galletas María, chocolate 70 % y crema de café.", "marquesa", 15],
    ["Bienmesabe", 5.5, "Coco, bizcochuelo y un toque de canela.", "bienmesabe", 2, 4]]);
  vars("Jugo natural", "Bebidas", "Jugo del día, sin azúcar añadida si quieres.", "jugo", [["Parchita", 3, 40], ["Mora", 3, 30], ["Guanábana", 3.5, 3]], "🧃");
  vars("Vino tinto de la casa", "Bebidas", "Tempranillo, ideal para la parrilla.", "vino", [["Copa", 7, 60], ["Botella", 32, 14]], "🍷");
  dish("Bebidas", "🥤", [["Papelón con limón", 2.5, "Papelón, limón y hielo.", "papelon", 50], ["Cerveza nacional", 2.5, "Bien fría.", "cerveza", 96, 24], ["Café guayoyo o marrón", 1.5, "Café venezolano recién colado.", "cafe", 100, 20]]);
  dish("Menú del día", "🍽️", [["Menú ejecutivo", 12, "Crema del día + principal del día + jugo natural. De martes a viernes al mediodía.", "ejecutivo", 40, 10]]);
  add({ nombre: "Hallaca de autor", categoria: "Principales", emoji: "🎄", descripcion: "Hallaca caraqueña con guiso de tres carnes. Llega en diciembre.", precio: 0, bcv: 0, costo: 0, stock: 0, minimo: 0, proximo: true, arte: "hallaca" });

  function dkey(v) { var d = new Date(v), p = function (n) { return String(n).padStart(2, "0"); }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
  function seedReservas() {
    var f = function (n) { var d = new Date(Date.now() + n * 864e5); if (d.getDay() === 1) d = new Date(d.getTime() + 864e5); return dkey(d); };
    return [
      { id: "RES-101", fecha: f(0), hora: "20:00", personas: 4, nombre: "Gabriela Montilla", telefono: "04141239876", zona: "Terraza", ocasion: "Cumpleaños", nota: "Traen torta", creada: new Date().toISOString(), estado: "Confirmada" },
      { id: "RES-102", fecha: f(0), hora: "21:00", personas: 2, nombre: "Rafael Ochoa", telefono: "04125554433", zona: "Salón", ocasion: "Aniversario", nota: "Menú degustación", creada: new Date().toISOString(), estado: "Confirmada" },
      { id: "RES-103", fecha: f(1), hora: "13:00", personas: 6, nombre: "Grupo Altamira Consultores", telefono: "04241112233", zona: "Salón", ocasion: "Negocios", nota: "", creada: new Date().toISOString(), estado: "Por confirmar" },
      { id: "RES-104", fecha: f(2), hora: "19:30", personas: 3, nombre: "Andreína Salas", telefono: "04169876543", zona: "Barra", ocasion: "", nota: "", creada: new Date().toISOString(), estado: "Por confirmar" }];
  }

  function seed() {
    var ps = P.map(function (p) { return Object.assign({}, p); });
    var d = function (n, h) { return new Date(Date.now() - n * 864e5 - (h || 0) * 36e5).toISOString(); };
    var it = function (n, s, q, bs) { var p = ps.find(function (x) { return x.nombre === n && (!s || x.sabor === s); }); return { id: p.id, n: p.nombre + (p.sabor ? " – " + p.sabor : ""), q: q, p: bs ? p.bcv : p.precio, c: p.costo, m: "" }; };
    var T = function (a) { return r2(a.reduce(function (x, i) { return x + i.p * i.q; }, 0)); };
    var O = function (oid, dias, hor, cli, tel, ent, dir, pago, items, est) { var bs = /Pago Móvil|Transferencia/.test(pago); items = items.map(function (i) { return it(i[0], i[1], i[2], bs); });
      return { id: oid, fecha: d(dias, hor), cliente: cli, telefono: tel, entrega: ent, direccion: dir, pago: pago, tipo: bs ? "Detal · Bs (BCV)" : "Detal · Divisas", items: items, total: T(items), estado: est, fecha_pago: (est === "Pagado" || est === "Entregado") ? d(dias, hor - 1) : "" }; };
    return {
      pin: "1234", codigos: [],
      config: { negocio: "Casa Ávila", titulo: "Cocina venezolana de autor", intro: "Sabores de casa con técnica de restaurante. Almuerzo, cena, parrilla y menú degustación en Altamira.", tasa: 60, whatsapp: "584240000000",
        entregas: ["Delivery", "Retiro en el local", "En el restaurante"], pagos: ["Efectivo $", "Pago Móvil", "Zelle", "Punto de venta", "Transferencia"],
        rif: "J-50123456-7", correo: "reservas@casaavila.com", instagram: "casaavila.ccs", tiktok: "casaavila", legal: "Restaurant Casa Ávila C.A.", ciudad: "Caracas", lema: "COCINA DE AUTOR", color: "#e3b866", logo_url: "",
        mod_tienda: "SI", mod_mayorista: "NO", mod_credito: "NO", mod_sabores: "SI", min_mayor: 5, notas_publicas: "SI" },
      products: ps,
      cierres: [{ fecha: dkey(d(1)), ventas: 386, gastos: 40, efectivo_esperado: 160, efectivo_contado: 160, diferencia: 0, notas: "Sin novedad", fondo: 30, cobros_efectivo: 170, gastos_efectivo: 40 }],
      gastos: [
        { id: 1, fecha: dkey(d(7)), categoria: "Mercadería", descripcion: "Carnes y pescados (mercado)", monto: 60, pago: "Transferencia" },
        { id: 2, fecha: dkey(d(5)), categoria: "Mercadería", descripcion: "Verduras, frutas y quesos", monto: 22, pago: "Efectivo" },
        { id: 3, fecha: dkey(d(3)), categoria: "Local / servicios", descripcion: "Gas y carbón para la parrilla", monto: 12, pago: "Efectivo" },
        { id: 4, fecha: dkey(d(2)), categoria: "Personal", descripcion: "Extra mesoneros fin de semana", monto: 20, pago: "Efectivo" },
        { id: 5, fecha: dkey(d(0)), categoria: "Otros", descripcion: "Flores para las mesas", monto: 6, pago: "Efectivo" }],
      clientes: [
        { id: 1, nombre: "Gabriela Montilla", telefono: "04141239876", direccion: "Los Palos Grandes, 3ra transversal", notas: "Prefiere terraza", fecha: d(40) },
        { id: 2, nombre: "Rafael Ochoa", telefono: "04125554433", direccion: "La Castellana", notas: "Vino tinto siempre", fecha: d(25) },
        { id: 3, nombre: "Andreína Salas", telefono: "04169876543", direccion: "Altamira Sur", notas: "Alérgica al maní", fecha: d(14) },
        { id: 4, nombre: "Carlos Benítez", telefono: "04241237788", direccion: "Las Mercedes, calle París", notas: "Pide para la oficina", fecha: d(9) },
        { id: 5, nombre: "Valentina Rojas", telefono: "04147778899", direccion: "El Rosal", notas: "", fecha: d(4) }],
      orders: [
        O("PED-1001", 8, 4, "Rafael Ochoa", "04125554433", "En el restaurante", "Mesa 6", "Zelle", [["Parrilla Casa Ávila (para 2)", 0, 1], ["Vino tinto de la casa", "Botella", 1], ["Quesillo", 0, 2]], "Entregado"),
        O("PED-1002", 7, 6, "Carlos Benítez", "04241237788", "Delivery", "Las Mercedes, calle París", "Pago Móvil", [["Menú ejecutivo", 0, 4]], "Entregado"),
        O("PED-1003", 6, 3, "Gabriela Montilla", "04141239876", "En el restaurante", "Mesa 2 (terraza)", "Punto de venta", [["Tequeños de queso llanero", 0, 1], ["Asado negro con puré de plátano", 0, 2], ["Jugo natural", "Parchita", 2]], "Entregado"),
        O("PED-1004", 5, 5, "Valentina Rojas", "04147778899", "Retiro en el local", "", "Efectivo $", [["Pabellón de autor", 0, 2], ["Torta tres leches", 0, 1]], "Entregado"),
        O("PED-1005", 4, 2, "Andreína Salas", "04169876543", "En el restaurante", "Barra", "Zelle", [["Pulpo a la parrilla", 0, 1], ["Vino tinto de la casa", "Copa", 2]], "Entregado"),
        O("PED-1006", 3, 4, "Carlos Benítez", "04241237788", "Delivery", "Las Mercedes, calle París", "Transferencia", [["Menú ejecutivo", 0, 5], ["Papelón con limón", 0, 2]], "Entregado"),
        O("PED-1007", 2, 3, "Rafael Ochoa", "04125554433", "En el restaurante", "Mesa 6", "Zelle", [["Lomito a la parrilla", "250 g", 2], ["Marquesa de chocolate", 0, 2], ["Café guayoyo o marrón", 0, 2]], "Entregado"),
        O("PED-1008", 1, 2, "Gabriela Montilla", "04141239876", "Delivery", "Los Palos Grandes, 3ra transversal", "Zelle", [["Pabellón de autor", 0, 2], ["Arepitas con nata y chicharrón", 0, 1]], "Pagado"),
        O("PED-1009", 0, 3, "Valentina Rojas", "04147778899", "Retiro en el local", "", "Pago Móvil", [["Risotto de hongos y queso de año", 0, 1], ["Quesillo", 0, 1]], "Entregado"),
        O("PED-1010", 0, 1, "Carlos Benítez", "04241237788", "Delivery", "Las Mercedes, calle París", "Efectivo $", [["Asado negro con puré de plátano", 0, 2], ["Bienmesabe", 0, 1]], "Pendiente")]
    };
  }
  function load() { var D = null; try { D = JSON.parse(localStorage.getItem(LSK)); } catch (e) {} if (!D || !D.products) { D = seed(); save(D); } try { if (!localStorage.getItem(RK)) localStorage.setItem(RK, JSON.stringify(seedReservas())); } catch (e) {} return D; }
  function save(D) { try { localStorage.setItem(LSK, JSON.stringify(D)); } catch (e) {} }
  window.DB_DEMO = { LSK: LSK, PRODS: P, seed: function () { try { localStorage.setItem(RK, JSON.stringify(seedReservas())); } catch (e) {} return seed(); }, load: load, save: save, RUBRO: "restaurante", RESERVAS: RK };
})();
