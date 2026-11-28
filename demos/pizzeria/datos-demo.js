/* JB NOVA · Demo Pizzería "Forno Nero"
   Datos INVENTADOS para la demo pública. Los usan la Web Pro (index.html)
   y el panel (panel/index.html). Ambos guardan en el mismo localStorage,
   así los pedidos hechos en la web aparecen en el panel. */
(function () {
  "use strict";
  var LSK = "jbnova_demo_pizzeria_v1";
  var SZ = [["Personal", "25 cm"], ["Mediana", "33 cm"], ["Familiar", "40 cm"]];
  var P = [], id = 0;
  var r2 = function (n) { return Math.round(n * 100) / 100; };
  function add(o) { id++; P.push(Object.assign({ id: id, imagenes: "", marca: "", especificaciones: "", activo: true, proximo: false, codigo: "P-" + String(id).padStart(3, "0"), mayor: 0 }, o, { bcv: o.bcv || r2(Math.ceil(o.precio * 1.1 * 2) / 2) })); }

  /* Pizzas: cada tamaño es una variante (módulo "sabores / variantes") */
  var PIZZAS = [
    ["Margarita", "Pizzas clásicas", "Salsa de tomate de la casa, mozzarella fresca, albahaca y aceite de oliva.", [6, 10, 14], "margarita", [44, 60, 38]],
    ["Pepperoni", "Pizzas clásicas", "Doble pepperoni crujiente sobre mozzarella derretida.", [7, 12, 16], "pepperoni", [40, 52, 35]],
    ["Cuatro Quesos", "Pizzas clásicas", "Mozzarella, gouda, parmesano y queso azul. Para los que aman el queso.", [8, 13, 18], "quesos", [26, 30, 22]],
    ["Criolla", "De la casa", "Carne mechada, plátano maduro y queso de año. Venezuela en una pizza.", [8, 13, 18], "criolla", [30, 34, 4]],
    ["Prosciutto y Rúcula", "De la casa", "Jamón serrano, rúcula fresca, parmesano y un toque de miel.", [9, 15, 20], "prosciutto", [18, 22, 16]],
    ["Vegetariana", "Pizzas clásicas", "Champiñones, pimentón, cebolla morada, aceitunas negras y maíz.", [7, 11, 15], "vegetariana", [24, 28, 20]],
    ["Arma la tuya", "Arma la tuya", "Masa madre, salsa de tomate y mozzarella. Tú eliges los ingredientes.", [5, 8, 11], "base", [50, 60, 45]]
  ];
  PIZZAS.forEach(function (z) {
    SZ.forEach(function (s, i) {
      add({ nombre: "Pizza " + z[0], sabor: s[0], categoria: z[1], emoji: "🍕", descripcion: z[2], especificaciones: "Tamaño: " + s[0] + " (" + s[1] + ")\nMasa: madre, 48 h de fermentación\nHorno: de leña", costo: r2(z[3][i] * 0.38), precio: z[3][i], stock: z[5][i], minimo: 5, receta: z[4] });
    });
  });

  /* Ingredientes extra (se venden por porción y descuentan inventario) */
  var EXTRAS = [
    ["Mozzarella extra", 1.5, "mozzarella", 60], ["Pepperoni", 1.5, "pepperoni", 45], ["Jamón", 1.5, "jamon", 40],
    ["Tocineta", 2, "tocineta", 30], ["Carne mechada", 2, "mechada", 25], ["Plátano maduro", 1.2, "maduro", 3],
    ["Champiñones", 1, "champinon", 35], ["Pimentón", 0.8, "pimenton", 50], ["Cebolla morada", 0.8, "cebolla", 50],
    ["Aceitunas negras", 1, "aceituna", 40], ["Maíz dulce", 0.8, "maiz", 45], ["Rúcula", 1, "rucula", 20],
    ["Jamón serrano", 2.5, "prosciutto", 18], ["Albahaca fresca", 0.5, "albahaca", 30]
  ];
  EXTRAS.forEach(function (x) { add({ nombre: "Extra " + x[0], categoria: "Ingredientes extra", emoji: "🧀", descripcion: "Porción extra para cualquier pizza.", costo: r2(x[1] * 0.4), precio: x[1], bcv: r2(x[1] * 1.1), stock: x[3], minimo: 8, topping: x[2] }); });

  var OTROS = [
    ["Refresco 1,5 L", "Bebidas", "🥤", 2.5, 1.3, 48, 10], ["Malta 355 ml", "Bebidas", "🍺", 1.2, 0.6, 60, 12], ["Cerveza nacional", "Bebidas", "🍺", 1.5, 0.8, 72, 24],
    ["Limonada frappé", "Bebidas", "🍋", 2, 0.5, 40, 5], ["Agua 600 ml", "Bebidas", "💧", 1, 0.4, 36, 10],
    ["Pizza dulce de chocolate y fresas", "Postres", "🍓", 6, 2.2, 12, 3], ["Quesillo", "Postres", "🍮", 3, 1, 10, 3], ["Tiramisú", "Postres", "🍰", 4, 1.6, 2, 3],
    ["Combo Pareja", "Combos", "❤️", 14, 5.5, 30, 5], ["Combo Familiar", "Combos", "👨‍👩‍👧", 22, 8.8, 25, 5], ["Combo Fiesta", "Combos", "🎉", 40, 16, 15, 3]
  ];
  var DESC = { "Combo Pareja": "Pizza mediana a elección + 2 maltas + quesillo.", "Combo Familiar": "Pizza familiar a elección + refresco 1,5 L + pizza dulce personal.", "Combo Fiesta": "2 pizzas familiares + 2 refrescos 1,5 L. Ideal para cumpleaños." };
  OTROS.forEach(function (x) { add({ nombre: x[0], categoria: x[1], emoji: x[2], descripcion: DESC[x[0]] || "", costo: x[4], precio: x[3], stock: x[5], minimo: x[6] }); });
  add({ nombre: "Pizza Navideña (pernil y queso de mano)", categoria: "De la casa", emoji: "🎄", descripcion: "Edición de diciembre. Próximamente.", costo: 0, precio: 0, bcv: 0, stock: 0, minimo: 0, proximo: true });

  function seed() {
    var ps = P.map(function (p) { return Object.assign({}, p); });
    var pad = function (n) { return String(n).padStart(2, "0"); };
    var dkey = function (v) { var d = new Date(v); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
    var d = function (n, h) { return new Date(Date.now() - n * 864e5 - (h || 0) * 36e5).toISOString(); };
    var byName = function (n, s) { return ps.find(function (p) { return p.nombre === n && (!s || p.sabor === s); }); };
    var it = function (n, s, q, bs) { var p = byName(n, s); return { id: p.id, n: p.nombre + (p.sabor ? " – " + p.sabor : ""), q: q, p: bs ? p.bcv : p.precio, c: p.costo, m: "" }; };
    var T = function (a) { return r2(a.reduce(function (x, i) { return x + i.p * i.q; }, 0)); };
    var O = function (oid, dias, hor, cli, tel, ent, dir, pago, items, est) {
      var bs = /Pago Móvil|Transferencia/.test(pago);
      items = items.map(function (i) { return it(i[0], i[1], i[2], bs); });
      return { id: oid, fecha: d(dias, hor), cliente: cli, telefono: tel, entrega: ent, direccion: dir, pago: pago, tipo: bs ? "Detal · Bs (BCV)" : "Detal · Divisas", items: items, total: T(items), estado: est, fecha_pago: (est === "Pagado" || est === "Entregado") ? d(dias, hor) : "" };
    };
    return {
      pin: "1234", codigos: [],
      config: { negocio: "Forno Nero", titulo: "Pizza de horno de leña", intro: "Masa madre con 48 horas de fermentación, horneada a 450 °C en 90 segundos. Delivery, para retirar o para comer aquí.", tasa: 60, whatsapp: "584240000000",
        entregas: ["Delivery", "Retiro en el local", "Comer en el local"], pagos: ["Efectivo $", "Pago Móvil", "Zelle", "Binance USDT", "Transferencia"],
        rif: "J-40123456-7", correo: "pedidos@fornonero.com", instagram: "fornonero.vlc", tiktok: "fornonero", legal: "Inversiones Forno Nero C.A.", ciudad: "Valencia, Carabobo", lema: "HORNO DE LEÑA", color: "#ff4b1f", logo_url: "",
        mod_tienda: "SI", mod_mayorista: "NO", mod_credito: "NO", mod_sabores: "SI", min_mayor: 5, notas_publicas: "SI" },
      products: ps,
      cierres: [
        { fecha: dkey(d(1)), ventas: 186, gastos: 22, efectivo_esperado: 118, efectivo_contado: 118, diferencia: 0, notas: "Sin novedad", fondo: 20, cobros_efectivo: 120, gastos_efectivo: 22 },
        { fecha: dkey(d(2)), ventas: 154, gastos: 15, efectivo_esperado: 97, efectivo_contado: 95, diferencia: -2, notas: "Faltaron $2 de vuelto", fondo: 20, cobros_efectivo: 92, gastos_efectivo: 15 }
      ],
      expenses: [
        { id: 1, fecha: dkey(d(8)), categoria: "Mercadería", descripcion: "Harina, tomate y mozzarella", monto: 210, pago: "Transferencia" },
        { id: 2, fecha: dkey(d(6)), categoria: "Local / servicios", descripcion: "Leña para el horno", monto: 35, pago: "Efectivo" },
        { id: 3, fecha: dkey(d(4)), categoria: "Publicidad", descripcion: "Anuncios en Instagram", monto: 20, pago: "Zelle" },
        { id: 4, fecha: dkey(d(2)), categoria: "Delivery / envíos", descripcion: "Motorizado (fin de semana)", monto: 15, pago: "Efectivo" },
        { id: 5, fecha: dkey(d(1)), categoria: "Sueldos", descripcion: "Ayudante de cocina", monto: 22, pago: "Efectivo" },
        { id: 6, fecha: dkey(d(0)), categoria: "Otros", descripcion: "Cajas para pizza", monto: 12, pago: "Efectivo" }
      ],
      clientes: [
        { id: 1, nombre: "Andrea Gómez", telefono: "04141234567", direccion: "Prebo, Res. Los Mangos, Torre B", notas: "Pide sin cebolla", fecha: d(30) },
        { id: 2, nombre: "Luis Hernández", telefono: "04122345678", direccion: "El Viñedo, calle 140", notas: "Cliente frecuente, los viernes", fecha: d(26) },
        { id: 3, nombre: "Carla Rivas", telefono: "04243456789", direccion: "Naguanagua, La Granja", notas: "Paga por Pago Móvil", fecha: d(21) },
        { id: 4, nombre: "José Gregorio Mora", telefono: "04125678901", direccion: "San Diego, Urb. La Esmeralda", notas: "Combos para la oficina", fecha: d(15) },
        { id: 5, nombre: "Daniela Torres", telefono: "04146789012", direccion: "Av. Bolívar Norte", notas: "Vegetariana", fecha: d(9) },
        { id: 6, nombre: "Pedro Linares", telefono: "04247890123", direccion: "Trigal Norte", notas: "", fecha: d(4) }
      ],
      orders: [
        O("PED-1001", 9, 3, "Luis Hernández", "04122345678", "Delivery", "El Viñedo, calle 140", "Zelle", [["Pizza Pepperoni", "Familiar", 1], ["Refresco 1,5 L", 0, 1]], "Entregado"),
        O("PED-1002", 8, 5, "Carla Rivas", "04243456789", "Retiro en el local", "", "Pago Móvil", [["Pizza Margarita", "Mediana", 2], ["Malta 355 ml", 0, 2]], "Entregado"),
        O("PED-1003", 7, 2, "José Gregorio Mora", "04125678901", "Delivery", "San Diego, Urb. La Esmeralda", "Efectivo $", [["Combo Fiesta", 0, 2]], "Entregado"),
        O("PED-1004", 6, 4, "Andrea Gómez", "04141234567", "Comer en el local", "", "Binance USDT", [["Pizza Criolla", "Familiar", 1], ["Cerveza nacional", 0, 4]], "Entregado"),
        O("PED-1005", 5, 1, "Daniela Torres", "04146789012", "Delivery", "Av. Bolívar Norte", "Zelle", [["Pizza Vegetariana", "Mediana", 1], ["Limonada frappé", 0, 1], ["Quesillo", 0, 1]], "Entregado"),
        O("PED-1006", 4, 6, "Pedro Linares", "04247890123", "Retiro en el local", "", "Efectivo $", [["Pizza Cuatro Quesos", "Familiar", 1], ["Pizza Pepperoni", "Personal", 2]], "Entregado"),
        O("PED-1007", 3, 2, "Luis Hernández", "04122345678", "Delivery", "El Viñedo, calle 140", "Zelle", [["Combo Familiar", 0, 1], ["Extra Tocineta", 0, 1]], "Entregado"),
        O("PED-1008", 2, 3, "Carla Rivas", "04243456789", "Delivery", "Naguanagua, La Granja", "Pago Móvil", [["Pizza Prosciutto y Rúcula", "Mediana", 1], ["Tiramisú", 0, 1]], "Entregado"),
        O("PED-1009", 1, 5, "Andrea Gómez", "04141234567", "Comer en el local", "", "Efectivo $", [["Pizza Margarita", "Familiar", 1], ["Pizza Criolla", "Mediana", 1], ["Refresco 1,5 L", 0, 1]], "Pagado"),
        O("PED-1010", 1, 2, "José Gregorio Mora", "04125678901", "Delivery", "San Diego, Urb. La Esmeralda", "Transferencia", [["Combo Pareja", 0, 3]], "Entregado"),
        O("PED-1011", 0, 3, "Daniela Torres", "04146789012", "Retiro en el local", "", "Zelle", [["Pizza Arma la tuya", "Mediana", 1], ["Extra Champiñones", 0, 1], ["Extra Aceitunas negras", 0, 1], ["Extra Rúcula", 0, 1]], "Pagado"),
        O("PED-1012", 0, 1, "Pedro Linares", "04247890123", "Delivery", "Trigal Norte, calle Los Mangos", "Efectivo $", [["Pizza Pepperoni", "Familiar", 2], ["Cerveza nacional", 0, 6]], "Pendiente")
      ]
    };
  }

  /* Lectura y guardado compartidos (misma clave que el panel) */
  function load() { var D = null; try { D = JSON.parse(localStorage.getItem(LSK)); } catch (e) {} if (!D || !D.products) { D = seed(); save(D); } return D; }
  function save(D) { try { localStorage.setItem(LSK, JSON.stringify(D)); } catch (e) {} }
  window.FORNO = { LSK: LSK, PRODS: P, seed: seed, load: load, save: save };
})();
