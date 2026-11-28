/* JB NOVA · Demo Comida rápida "Chamo Burger & Dogs"
   Datos INVENTADOS. Los usan la Web Pro (index.html) y el panel (panel/index.html),
   que guardan en el mismo localStorage: los pedidos de la web llegan al panel. */
(function () {
  "use strict";
  var LSK = "jbnova_demo_comida_rapida_v1";
  var P = [], id = 0, r2 = function (n) { return Math.round(n * 100) / 100; };
  function add(o) { id++; P.push(Object.assign({ id: id, imagenes: "", marca: "", especificaciones: "", activo: true, proximo: false, codigo: "P-" + String(id).padStart(3, "0"), mayor: 0, emoji: "🍔" }, o, { bcv: o.bcv != null ? o.bcv : r2(Math.ceil(o.precio * 1.1 * 2) / 2) })); }
  function vars(nombre, cat, desc, arte, list, emoji) { list.forEach(function (v) { add({ nombre: nombre, sabor: v[0], categoria: cat, descripcion: desc, arte: arte, precio: v[1], costo: r2(v[1] * 0.4), stock: v[2], minimo: v[3] || 5, emoji: emoji || "🍔" }); }); }

  /* Hamburguesas: Simple / Doble son variantes (módulo "sabores / variantes") */
  vars("Hamburguesa Clásica", "Hamburguesas", "Carne de res 150 g, queso cheddar, lechuga, tomate, cebolla y pepinillos.", "clasica", [["Simple", 5, 60], ["Doble", 7, 45]]);
  vars("Hamburguesa BBQ Bacon", "Hamburguesas", "Carne de res, doble cheddar, tocineta crujiente, cebolla caramelizada y salsa BBQ.", "bbq", [["Simple", 7, 40], ["Doble", 9.5, 30]]);
  vars("Hamburguesa Criolla", "Hamburguesas", "Carne de res, queso de mano, tajadas de plátano, huevo frito y salsa de ajo.", "criolla", [["Simple", 7.5, 30], ["Doble", 10, 4]]);
  vars("Hamburguesa Chamo Verde", "Hamburguesas", "Carne de res, aguacate, jalapeños, cheddar y salsa tártara picante.", "verde", [["Simple", 7, 25], ["Doble", 9.5, 20]]);
  vars("Hamburguesa Crispy Chicken", "Hamburguesas", "Pollo empanizado crujiente, lechuga, tomate y mayonesa de la casa.", "pollo", [["Simple", 6.5, 35], ["Doble", 8.5, 25]]);
  vars("Arma tu hamburguesa", "Arma la tuya", "Pan brioche y carne de res. Tú eliges todo lo demás.", "base", [["Simple", 4, 80], ["Doble", 6, 60], ["Triple", 8, 40]]);

  /* Perros calientes */
  [["Perro Clásico", 2, "Salchicha, ketchup, mostaza y mayonesa.", "clasico", 120, 20],
   ["Perro Especial", 3.5, "Salchicha, repollo, papitas ralladas, queso rallado y las 4 salsas.", "especial", 90, 15],
   ["Perro Jumbo con Tocineta", 4.5, "Salchicha jumbo envuelta en tocineta, cebolla crispy y cheddar.", "jumbo", 50, 10],
   ["Perro Chamo (con todo)", 5, "Jumbo, tocineta, huevo de codorniz, papitas, repollo, queso y salsas.", "chamo", 6, 10]
  ].forEach(function (x) { add({ nombre: x[0], categoria: "Perros calientes", emoji: "🌭", descripcion: x[2], arte: x[3], precio: x[1], costo: r2(x[1] * 0.38), stock: x[4], minimo: x[5] }); });

  vars("Papas fritas", "Papas y más", "Papas crujientes con sal de la casa.", "papas", [["Pequeñas", 2, 70, 10], ["Grandes", 3, 60, 10]], "🍟");
  add({ nombre: "Papas Chamo", categoria: "Papas y más", emoji: "🍟", descripcion: "Papas grandes con cheddar derretido y tocineta.", arte: "papas", precio: 5, costo: 1.8, stock: 30, minimo: 6 });
  add({ nombre: "Tequeños x6", categoria: "Papas y más", emoji: "🧀", descripcion: "Seis tequeños de queso blanco con salsa de ajo.", precio: 4, costo: 1.4, stock: 3, minimo: 8 });

  /* Ingredientes extra (descuentan inventario) */
  [["Carne extra", 2, "carne", 60], ["Queso cheddar", 0.8, "cheddar", 80], ["Tocineta", 1.2, "tocineta", 40], ["Huevo frito", 0.8, "huevo", 30], ["Cebolla caramelizada", 0.7, "cebollac", 30],
   ["Lechuga", 0.3, "lechuga", 50], ["Tomate", 0.3, "tomate", 50], ["Pepinillos", 0.5, "pepinillo", 40], ["Jalapeños", 0.6, "jalapeno", 30], ["Aguacate", 1.2, "aguacate", 4],
   ["Queso de mano", 1.2, "quesomano", 25], ["Tajadas", 1, "tajada", 30], ["Papitas ralladas", 0.5, "papitas", 60], ["Salsa BBQ", 0.4, "bbq", 60]
  ].forEach(function (x) { add({ nombre: "Extra " + x[0], categoria: "Ingredientes extra", emoji: "➕", descripcion: "Porción extra.", precio: x[1], bcv: r2(x[1] * 1.1), costo: r2(x[1] * 0.4), stock: x[3], minimo: 8, capa: x[2] }); });

  [["Refresco lata", "Bebidas", "🥤", 1.5, 0.7, 96, 24], ["Refresco 1,5 L", "Bebidas", "🥤", 2.5, 1.3, 40, 10], ["Agua 600 ml", "Bebidas", "💧", 1, 0.4, 48, 12], ["Papelón con limón", "Bebidas", "🍋", 1.5, 0.4, 30, 5]].forEach(function (x) { add({ nombre: x[0], categoria: x[1], emoji: x[2], precio: x[3], costo: x[4], stock: x[5], minimo: x[6] }); });
  vars("Malteada", "Bebidas", "Malteada cremosa de 16 oz.", "", [["Vainilla", 4, 20], ["Chocolate", 4, 22], ["Fresa", 4, 2]], "🥤");

  [["Combo Chamo", 8, "Hamburguesa Clásica simple + papas pequeñas + refresco lata.", 40], ["Combo Dúo", 15, "2 hamburguesas Clásicas + papas grandes + 2 refrescos lata.", 30],
   ["Combo Perrero", 11, "3 Perros Especiales + papas grandes + refresco 1,5 L.", 25], ["Combo Familia", 28, "4 hamburguesas Clásicas + 2 papas grandes + refresco 1,5 L.", 15]
  ].forEach(function (x) { add({ nombre: x[0], categoria: "Combos", emoji: "🎉", descripcion: x[2], precio: x[1], costo: r2(x[1] * 0.42), stock: x[3], minimo: 5 }); });
  add({ nombre: "Hamburguesa Navideña (pernil)", categoria: "Hamburguesas", emoji: "🎄", descripcion: "Pernil horneado, queso de mano y ensalada de gallina. Llega en diciembre.", precio: 0, bcv: 0, costo: 0, stock: 0, minimo: 0, proximo: true });

  function seed() {
    var ps = P.map(function (p) { return Object.assign({}, p); });
    var pad = function (n) { return String(n).padStart(2, "0"); };
    var dkey = function (v) { var d = new Date(v); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
    var d = function (n, h) { return new Date(Date.now() - n * 864e5 - (h || 0) * 36e5).toISOString(); };
    var it = function (n, s, q, bs) { var p = ps.find(function (x) { return x.nombre === n && (!s || x.sabor === s); }); return { id: p.id, n: p.nombre + (p.sabor ? " – " + p.sabor : ""), q: q, p: bs ? p.bcv : p.precio, c: p.costo, m: "" }; };
    var T = function (a) { return r2(a.reduce(function (x, i) { return x + i.p * i.q; }, 0)); };
    var O = function (oid, dias, hor, cli, tel, ent, dir, pago, items, est) { var bs = /Pago Móvil|Transferencia/.test(pago); items = items.map(function (i) { return it(i[0], i[1], i[2], bs); });
      return { id: oid, fecha: d(dias, hor), cliente: cli, telefono: tel, entrega: ent, direccion: dir, pago: pago, tipo: bs ? "Detal · Bs (BCV)" : "Detal · Divisas", items: items, total: T(items), estado: est, fecha_pago: (est === "Pagado" || est === "Entregado") ? d(dias, hor) : "" }; };
    return {
      pin: "1234", codigos: [],
      config: { negocio: "Chamo Burger & Dogs", titulo: "Hamburguesas y perros de verdad", intro: "Carne de res a la plancha, pan brioche y salsas de la casa. Delivery hasta la madrugada.", tasa: 60, whatsapp: "584240000000",
        entregas: ["Delivery", "Retiro en el local", "Comer en el local"], pagos: ["Efectivo $", "Pago Móvil", "Zelle", "Binance USDT", "Transferencia"],
        rif: "J-41234567-8", correo: "pedidos@chamoburger.com", instagram: "chamoburger.mcbo", tiktok: "chamoburger", legal: "Inversiones Chamo Food C.A.", ciudad: "Maracaibo, Zulia", lema: "A LA PLANCHA", color: "#ffc21a", logo_url: "",
        mod_tienda: "SI", mod_mayorista: "NO", mod_credito: "NO", mod_sabores: "SI", min_mayor: 5, notas_publicas: "SI" },
      products: ps,
      cierres: [{ fecha: dkey(d(1)), ventas: 214, gastos: 26, efectivo_esperado: 132, efectivo_contado: 132, diferencia: 0, notas: "Sin novedad", fondo: 20, cobros_efectivo: 138, gastos_efectivo: 26 }],
      expenses: [
        { id: 1, fecha: dkey(d(7)), categoria: "Mercadería", descripcion: "Carne molida y pan brioche", monto: 30, pago: "Transferencia" },
        { id: 2, fecha: dkey(d(5)), categoria: "Mercadería", descripcion: "Salchichas y quesos", monto: 18, pago: "Efectivo" },
        { id: 3, fecha: dkey(d(3)), categoria: "Local / servicios", descripcion: "Gas para la plancha", monto: 6, pago: "Efectivo" },
        { id: 4, fecha: dkey(d(2)), categoria: "Delivery / envíos", descripcion: "Motorizados fin de semana", monto: 10, pago: "Efectivo" },
        { id: 5, fecha: dkey(d(1)), categoria: "Publicidad", descripcion: "Anuncios en Instagram", monto: 8, pago: "Zelle" },
        { id: 6, fecha: dkey(d(0)), categoria: "Otros", descripcion: "Envases y bolsas", monto: 5, pago: "Efectivo" }],
      clientes: [
        { id: 1, nombre: "Ana Paredes", telefono: "04141234567", direccion: "Av. 5 de Julio, Edif. Lago", notas: "Sin cebolla", fecha: d(30) },
        { id: 2, nombre: "Kevin Urdaneta", telefono: "04122345678", direccion: "Tierra Negra, calle 70", notas: "Pide de madrugada", fecha: d(22) },
        { id: 3, nombre: "María José Fuenmayor", telefono: "04243456789", direccion: "La Lago, Res. Las Palmas", notas: "Paga por Pago Móvil", fecha: d(18) },
        { id: 4, nombre: "Luis Bracho", telefono: "04125678901", direccion: "Bella Vista, av. 4", notas: "Combos para la oficina", fecha: d(12) },
        { id: 5, nombre: "Daniela Rincón", telefono: "04146789012", direccion: "Los Olivos, calle 67", notas: "", fecha: d(6) }],
      orders: [
        O("PED-1001", 8, 3, "Kevin Urdaneta", "04122345678", "Delivery", "Tierra Negra, calle 70", "Zelle", [["Hamburguesa BBQ Bacon", "Doble", 2], ["Papas fritas", "Grandes", 1], ["Refresco 1,5 L", 0, 1]], "Entregado"),
        O("PED-1002", 7, 5, "Ana Paredes", "04141234567", "Retiro en el local", "", "Pago Móvil", [["Combo Chamo", 0, 2]], "Entregado"),
        O("PED-1003", 6, 2, "Luis Bracho", "04125678901", "Delivery", "Bella Vista, av. 4", "Efectivo $", [["Combo Familia", 0, 1], ["Tequeños x6", 0, 2]], "Entregado"),
        O("PED-1004", 5, 4, "María José Fuenmayor", "04243456789", "Comer en el local", "", "Transferencia", [["Perro Especial", 0, 4], ["Papelón con limón", 0, 2]], "Entregado"),
        O("PED-1005", 4, 1, "Daniela Rincón", "04146789012", "Delivery", "Los Olivos, calle 67", "Binance USDT", [["Hamburguesa Criolla", "Simple", 2], ["Malteada", "Chocolate", 2]], "Entregado"),
        O("PED-1006", 3, 6, "Kevin Urdaneta", "04122345678", "Delivery", "Tierra Negra, calle 70", "Zelle", [["Combo Perrero", 0, 1], ["Perro Chamo (con todo)", 0, 1]], "Entregado"),
        O("PED-1007", 2, 3, "Ana Paredes", "04141234567", "Comer en el local", "", "Efectivo $", [["Hamburguesa Clásica", "Doble", 2], ["Papas Chamo", 0, 1], ["Refresco lata", 0, 2]], "Entregado"),
        O("PED-1008", 1, 4, "Luis Bracho", "04125678901", "Delivery", "Bella Vista, av. 4", "Zelle", [["Combo Dúo", 0, 2]], "Pagado"),
        O("PED-1009", 0, 2, "María José Fuenmayor", "04243456789", "Retiro en el local", "", "Pago Móvil", [["Arma tu hamburguesa", "Doble", 1], ["Extra Tocineta", 0, 1], ["Extra Huevo frito", 0, 1], ["Extra Tajadas", 0, 1]], "Pagado"),
        O("PED-1010", 0, 1, "Daniela Rincón", "04146789012", "Delivery", "Los Olivos, calle 67", "Efectivo $", [["Hamburguesa Chamo Verde", "Simple", 2], ["Tequeños x6", 0, 1]], "Pendiente")]
    };
  }
  function load() { var D = null; try { D = JSON.parse(localStorage.getItem(LSK)); } catch (e) {} if (!D || !D.products) { D = seed(); save(D); } return D; }
  function save(D) { try { localStorage.setItem(LSK, JSON.stringify(D)); } catch (e) {} }
  window.DB_DEMO = { LSK: LSK, PRODS: P, seed: seed, load: load, save: save, RUBRO: "comidarapida", RESERVAS: "" };
})();
