import { initializeApp } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-firestore.js";
import { generarCalendario } from "./calendario.js";

window.reservas = [];

const firebaseConfig = {
  apiKey: "AIzaSyBRSXrkJSL6H3uB3-cHSMTtM8dG5_tHD-s",
  authDomain: "quinta-reservas.firebaseapp.com",
  projectId: "quinta-reservas",
  storageBucket: "quinta-reservas.firebasestorage.app",
  messagingSenderId: "851228964363",
  appId: "1:851228964363:web:feb3bfc1597fbd823f390e"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("reservaForm");
  const mensaje = document.getElementById("mensaje");

  const botonesHorario = document.querySelectorAll(".horarioBtn");
  const horarioInputs = document.getElementById("horarioInputs");

  // Selección de botones de Horario
  botonesHorario.forEach(btn => {
    btn.addEventListener("click", () => {
      botonesHorario.forEach(b => b.classList.remove("activo"));
      btn.classList.add("activo");

      document.getElementById("horarioSeleccionado").value = btn.dataset.horario;
      horarioInputs.style.display = "block";

      if (btn.dataset.horario === "dia") {
        horarioInputs.dataset.inicio = "09:00";
        horarioInputs.dataset.fin = "19:00";
      }

      if (btn.dataset.horario === "noche") {
        horarioInputs.dataset.inicio = "19:00";
        horarioInputs.dataset.fin = "07:00";
      }
    });
  });

  function guardarHorario() {
    const inicio = document.getElementById("horaInicio").value;
    const fin = document.getElementById("horaFin").value;
    const divInputs = document.getElementById("horarioInputs");
    const horarioSeleccionado = document.getElementById("horarioSeleccionado");

    if (!inicio || !fin) {
      alert("Por favor ingresá hora de inicio y fin.");
      return false;
    }

    horarioSeleccionado.value = `${inicio} - ${fin}`;
    return true;
  }

  // Cargar Reservas desde Firebase
  async function cargarReservas() {
    try {
      const q = query(collection(db, "reservas"), orderBy("fecha"));
      const querySnapshot = await getDocs(q);

      window.reservas = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        window.reservas.push({
          fecha: data.fecha,
          horario: data.horario
        });
      });

      // Refrescar el calendario una vez obtenidas las reservas
      generarCalendario();
    } catch (error) {
      console.warn("No se pudieron cargar las reservas previas, cargando calendario por defecto:", error);
      generarCalendario();
    }
  }

  // Enviar Reserva a Firebase
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!guardarHorario()) return;

    const evento = document.getElementById("evento").value;
    const fecha = document.getElementById("fechaSeleccionada").value;
    const horario = document.getElementById("horarioSeleccionado").value;
    let personas = parseInt(document.getElementById("personas").value) || 20;
    const nombre = document.getElementById("nombre").value;
    const telefono = document.getElementById("telefono").value;

    if (!fecha) {
      alert("Seleccioná una fecha en el calendario");
      return;
    }

    const precio = personas * 15000;
    const sena = precio * 0.20;

    try {
      await addDoc(collection(db, "reservas"), {
        evento,
        fecha,
        horario,
        personas,
        nombre,
        telefono,
        precio,
        sena,
        fechaReserva: new Date()
      });

      mensaje.innerHTML = `
        <h3>✅ Reserva enviada con éxito</h3>
        💰 Total del evento: <b>$${precio.toLocaleString('es-AR')}</b><br>
        💵 Seña (20%): <b>$${sena.toLocaleString('es-AR')}</b><br><br>
        Para confirmar la reserva enviá la seña a través de:
        <div class="pagos" style="margin-top:15px;">
          <a href="https://link.mercadopago.com.ar/quintamis4amores" target="_blank" class="btnPago">
            💳 Pagar seña con Mercado Pago
          </a>
        </div>
      `;

      form.reset();
      cargarReservas(); // Recargar el calendario con la nueva fecha reservada

    } catch (error) {
      console.error(error);
      mensaje.innerText = "❌ Hubo un error al enviar la reserva.";
    }
  });

  cargarReservas();
});
