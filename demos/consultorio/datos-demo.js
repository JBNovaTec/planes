/* JB NOVA · Demo Consultorio médico "Centro Médico Aurora"
   Datos INVENTADOS (pacientes, doctores y citas ficticios). La Web Pro y el panel comparten el localStorage:
   las citas agendadas en la web llegan a la agenda del panel. */
(function () {
  "use strict";
  var LSK = "jbnova_demo_consultorio_v1", CK = "jbnova_cm_citas";
  var P = [], id = 0, r2 = function (n) { return Math.round(n * 100) / 100; };
  function add(o) { id++; P.push(Object.assign({ id: id, imagenes: "", marca: "", especificaciones: "", activo: true, proximo: false, codigo: "S-" + String(id).padStart(3, "0"), mayor: 0, sabor: "" }, o, { bcv: o.bcv != null ? o.bcv : r2(Math.ceil(o.precio * 1.1 * 2) / 2) })); }
  var PROS = [
    { n: "Dra. Valeria Mendoza", rol: "Medicina general", color: "#4fe3c1", años: 12 },
    { n: "Dr. Andrés Pacheco", rol: "Pediatría", color: "#7c8cff", años: 9 },
    { n: "Dra. Carolina Ruiz", rol: "Ginecología y obstetricia", color: "#ff8fb1", años: 15 },
    { n: "Dr. Luis Herrera", rol: "Cardiología", color: "#ffb454", años: 20 }];
  [["Consulta de medicina general", "Medicina general", 20, 30, "Evaluación, diagnóstico y tratamiento. Incluye récipe e indicaciones.", "general", ["Dra. Valeria Mendoza"]],
   ["Chequeo médico anual", "Medicina general", 45, 60, "Consulta completa, tensión, peso, glicemia capilar y orden de laboratorio.", "chequeo", ["Dra. Valeria Mendoza"]],
   ["Consulta pediátrica", "Pediatría", 25, 30, "Control de niño sano, vacunas y enfermedades de la infancia.", "pediatria", ["Dr. Andrés Pacheco"]],
   ["Consulta ginecológica", "Ginecología", 35, 30, "Control ginecológico, citología y planificación familiar.", "gine", ["Dra. Carolina Ruiz"]],
   ["Eco obstétrico", "Ginecología", 30, 30, "Control del embarazo con ecografía e informe.", "eco", ["Dra. Carolina Ruiz"]],
   ["Consulta cardiológica + ECG", "Cardiología", 45, 60, "Evaluación cardiovascular con electrocardiograma e informe.", "cardio", ["Dr. Luis Herrera"]],
   ["Revisión de exámenes", "Medicina general", 12, 30, "Lectura de resultados de laboratorio o imágenes y ajuste de tratamiento.", "examenes", ["Dra. Valeria Mendoza", "Dr. Luis Herrera"]],
   ["Telemedicina", "Medicina general", 15, 30, "Consulta por videollamada desde tu casa. Te enviamos el enlace por WhatsApp.", "tele", ["Dra. Valeria Mendoza", "Dr. Andrés Pacheco"]]
  ].forEach(function (x) { add({ nombre: x[0], categoria: "Consultas", marca: x[1], emoji: "🩺", descripcion: x[4], arte: x[5], precio: x[2], costo: r2(x[2] * 0.1), stock: 999, minimo: 0, duracion: x[3], pros: x[6] }); });
  add({ nombre: "Consulta de dermatología", categoria: "Consultas", marca: "Dermatología", emoji: "🩺", descripcion: "Nueva especialidad. Llega en enero.", arte: "derma", precio: 0, bcv: 0, costo: 0, stock: 0, minimo: 0, proximo: true, duracion: 30, pros: [] });

  function dkey(v) { var d = new Date(v), p = function (n) { return String(n).padStart(2, "0"); }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
  function seedCitas() {
    var base = function (n) { var d = new Date(Date.now() + n * 864e5); while (d.getDay() === 0 || d.getDay() === 6) d = new Date(d.getTime() + 864e5); return dkey(d); };
    var a = base(0), b = base(1), c = base(2), sv = function (n) { return P.find(function (p) { return p.nombre === n; }); };
    var C = function (i, f, h, cli, tel, s, pro, est, org, nota) { var p = sv(s); return { id: "CIT-" + i, fecha: f, hora: h, cliente: cli, telefono: tel, servicio: p.nombre, servicio_id: p.id, duracion: p.duracion, profesional: pro, estado: est, origen: org, nota: nota || "", creada: new Date().toISOString() }; };
    return [
      C(101, a, "08:00", "María Fernanda Colmenares", "04141110001", "Consulta de medicina general", "Dra. Valeria Mendoza", "Atendida", "Web", "Primera vez"),
      C(102, a, "09:00", "Santiago Rodríguez (6 años)", "04121110002", "Consulta pediátrica", "Dr. Andrés Pacheco", "Confirmada", "Panel", "Control de niño sano"),
      C(103, a, "10:00", "José Gregorio Sánchez", "04241110003", "Consulta cardiológica + ECG", "Dr. Luis Herrera", "Confirmada", "Web", "Control"),
      C(104, a, "10:30", "Daniela Briceño", "04161110004", "Consulta ginecológica", "Dra. Carolina Ruiz", "Por confirmar", "Web", "Primera vez"),
      C(105, a, "15:00", "Rosa Elena Pérez", "04141110005", "Revisión de exámenes", "Dra. Valeria Mendoza", "Por confirmar", "Web", "Trae resultados"),
      C(106, b, "08:30", "Gabriel Quintero", "04121110006", "Chequeo médico anual", "Dra. Valeria Mendoza", "Confirmada", "Panel", "Chequeo de la empresa"),
      C(107, b, "11:00", "Andreína Torres", "04241110007", "Eco obstétrico", "Dra. Carolina Ruiz", "Por confirmar", "Web", "Control"),
      C(108, c, "16:00", "Ana Lucía Gómez", "04161110008", "Telemedicina", "Dr. Andrés Pacheco", "Confirmada", "Web", "Seguimiento")];
  }
  function seed() {
    var ps = P.map(function (p) { return Object.assign({}, p); });
    var d = function (n, h) { return new Date(Date.now() - n * 864e5 - (h || 0) * 36e5).toISOString(); };
    var it = function (n, bs) { var p = ps.find(function (x) { return x.nombre === n; }); return { id: p.id, n: p.nombre, q: 1, p: bs ? p.bcv : p.precio, c: p.costo, m: "" }; };
    var O = function (oid, dias, cli, tel, pago, serv) { var bs = /Pago Móvil|Transferencia/.test(pago), items = [it(serv, bs)];
      return { id: oid, fecha: d(dias, 3), cliente: cli, telefono: tel, entrega: "En el consultorio", direccion: "", pago: pago, tipo: bs ? "Detal · Bs (BCV)" : "Detal · Divisas", items: items, total: items[0].p, estado: "Entregado", fecha_pago: d(dias, 3) }; };
    return {
      pin: "1234", codigos: [],
      config: { negocio: "Centro Médico Aurora", titulo: "Atención médica sin colas", intro: "Medicina general, pediatría, ginecología y cardiología. Agenda tu cita en línea.", tasa: 60, whatsapp: "584240000000",
        entregas: ["En el consultorio", "Telemedicina"], pagos: ["Efectivo $", "Pago Móvil", "Zelle", "Punto de venta", "Transferencia"],
        rif: "J-50456789-1", correo: "citas@centroaurora.com", instagram: "centromedicoaurora", tiktok: "", legal: "Centro Médico Aurora C.A.", ciudad: "Barquisimeto, Lara", lema: "TU SALUD PRIMERO", color: "#4fe3c1", logo_url: "",
        mod_tienda: "NO", mod_mayorista: "NO", mod_credito: "NO", mod_sabores: "NO", min_mayor: 5, notas_publicas: "NO" },
      products: ps,
      cierres: [{ fecha: dkey(d(1)), ventas: 210, gastos: 15, efectivo_esperado: 95, efectivo_contado: 95, diferencia: 0, notas: "Sin novedad", fondo: 20, cobros_efectivo: 90, gastos_efectivo: 15 }],
      gastos: [
        { id: 1, fecha: dkey(d(8)), categoria: "Insumos", descripcion: "Guantes, gasas y papel de camilla", monto: 25, pago: "Efectivo" },
        { id: 2, fecha: dkey(d(5)), categoria: "Local / servicios", descripcion: "Alquiler proporcional de la semana", monto: 40, pago: "Transferencia" },
        { id: 3, fecha: dkey(d(2)), categoria: "Personal", descripcion: "Recepcionista (semana)", monto: 30, pago: "Pago Móvil" }],
      clientes: [
        { id: 1, nombre: "María Fernanda Colmenares", telefono: "04141110001", direccion: "", notas: "Paciente nueva", fecha: d(2) },
        { id: 2, nombre: "José Gregorio Sánchez", telefono: "04241110003", direccion: "", notas: "Control cardiológico cada 3 meses", fecha: d(90) },
        { id: 3, nombre: "Rosa Elena Pérez", telefono: "04141110005", direccion: "", notas: "", fecha: d(30) },
        { id: 4, nombre: "Gabriel Quintero", telefono: "04121110006", direccion: "", notas: "Chequeo por la empresa", fecha: d(15) }],
      orders: [
        O("PED-1001", 6, "José Gregorio Sánchez", "04241110003", "Zelle", "Consulta cardiológica + ECG"),
        O("PED-1002", 5, "Lucía Hernández", "04141119999", "Pago Móvil", "Consulta pediátrica"),
        O("PED-1003", 5, "Rosa Elena Pérez", "04141110005", "Efectivo $", "Consulta de medicina general"),
        O("PED-1004", 4, "Daniela Briceño", "04161110004", "Punto de venta", "Eco obstétrico"),
        O("PED-1005", 3, "Carlos Peña", "04121118888", "Zelle", "Chequeo médico anual"),
        O("PED-1006", 2, "Ana Lucía Gómez", "04161110008", "Pago Móvil", "Telemedicina"),
        O("PED-1007", 1, "Pedro Linares", "04241117777", "Efectivo $", "Revisión de exámenes"),
        O("PED-1008", 0, "María Fernanda Colmenares", "04141110001", "Zelle", "Consulta de medicina general")]
    };
  }
  function load() { var D = null; try { D = JSON.parse(localStorage.getItem(LSK)); } catch (e) {} if (!D || !D.products) { D = seed(); save(D); } try { if (!localStorage.getItem(CK)) localStorage.setItem(CK, JSON.stringify(seedCitas())); } catch (e) {} return D; }
  function save(D) { try { localStorage.setItem(LSK, JSON.stringify(D)); } catch (e) {} }
  window.DB_DEMO = { LSK: LSK, PRODS: P, seed: function () { try { localStorage.setItem(CK, JSON.stringify(seedCitas())); } catch (e) {} return seed(); }, load: load, save: save,
    RUBRO: "medico", RESERVAS: "", CITAS: CK, PROFESIONALES: PROS, SERVICIOS: ["Consultas"],
    AGENDA: { inicio: "08:00", fin: "17:00", paso: 30, cerrado: [0, 6], descanso: ["12:00", "13:00"] },
    TXT: { cliente: "Paciente", pro: "Doctor", pros: "Doctores", cita: "cita", lugar: "En el consultorio" } };
})();
