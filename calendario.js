// Contenedores del DOM
const diasContainer = document.getElementById("dias");
const mesActual = document.getElementById("mesActual");

let fecha = new Date();

// Hacer 'reservas' accesible globalmente si no existe
if (!window.reservas) {
  window.reservas = [];
}

export function generarCalendario() {
  if (!diasContainer || !mesActual) return;

  diasContainer.innerHTML = "";

  const year = fecha.getFullYear();
  const month = fecha.getMonth();

  const primerDia = new Date(year, month, 1).getDay();
  const ultimoDia = new Date(year, month + 1, 0).getDate();

  const meses = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];

  mesActual.innerText = `${meses[month]} ${year}`;

  // Espacios vacíos antes del primer día de la semana
  for (let i = 0; i < primerDia; i++) {
    const empty = document.createElement("div");
    empty.classList.add("dia-vacio");
    diasContainer.appendChild(empty);
  }

  // Generar número de días
  for (let d = 1; d <= ultimoDia; d++) {
    const dia = document.createElement("div");
    dia.classList.add("dia");

    const fechaCompleta = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    dia.innerText = d;

    // Verificar si el día está ocupado
    const ocupado = window.reservas && window.reservas.some(r => r.fecha === fechaCompleta);

    if (ocupado) {
      dia.classList.add("ocupado");
      dia.title = "Día ocupado";
    } else {
      dia.onclick = () => {
        document.querySelectorAll(".dia").forEach(el => el.classList.remove("seleccionado"));
        dia.classList.add("seleccionado");
        document.getElementById("fechaSeleccionada").value = fechaCompleta;
      };
    }

    diasContainer.appendChild(dia);
  }
}

// Botones de navegación de mes
document.getElementById("prev")?.addEventListener("click", (e) => {
  e.preventDefault();
  fecha.setMonth(fecha.getMonth() - 1);
  generarCalendario();
});

document.getElementById("next")?.addEventListener("click", (e) => {
  e.preventDefault();
  fecha.setMonth(fecha.getMonth() + 1);
  generarCalendario();
});

// Generar el calendario apenas carga el script
document.addEventListener("DOMContentLoaded", () => {
  generarCalendario();
});