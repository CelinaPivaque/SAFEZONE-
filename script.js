

let reportes = JSON.parse(
    localStorage.getItem("safezone_rectorado")
) || [];

const formulario = document.getElementById("formReporte");

// Colocar la fecha actual automáticamente
document.getElementById("fecha").value =
    new Date().toISOString().split("T")[0];

// Registrar un nuevo reporte
formulario.addEventListener("submit", function(evento) {
    evento.preventDefault();

    const nuevoReporte = {
        codigo: "SZ-" + Date.now().toString().slice(-8),
        responsable: document.getElementById("responsable").value.trim(),
        curso: document.getElementById("curso").value,
        area: document.getElementById("area").value,
        tipo: document.getElementById("tipo").value,
        ubicacion: document.getElementById("ubicacion").value.trim(),
        fecha: document.getElementById("fecha").value,
        prioridad: document.getElementById("prioridad").value,
        descripcion: document.getElementById("descripcion").value.trim(),
        fotografia: document.getElementById("fotografia").files[0]?.name || "No adjuntada",
        estado: "Pendiente"
    };

    reportes.push(nuevoReporte);

    guardarReportes();
    actualizarPagina();

    document.getElementById("mensaje").style.color = "#16835e";
    document.getElementById("mensaje").textContent =
        "Reporte registrado correctamente. Código: " + nuevoReporte.codigo;

    formulario.reset();

    document.getElementById("fecha").value =
        new Date().toISOString().split("T")[0];
});

// Guardar los reportes en el navegador
function guardarReportes() {
    localStorage.setItem(
        "safezone_rectorado",
        JSON.stringify(reportes)
    );
}

// Evitar que los datos ingresados afecten el código HTML
function escapar(texto) {
    return String(texto).replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caracter]);
}

// Actualizar contadores y tabla
function actualizarPagina() {
    const total = reportes.length;

    const pendientes = reportes.filter(
        r => r.estado === "Pendiente"
    ).length;

    const revision = reportes.filter(
        r => r.estado === "En revisión"
    ).length;

    const solucionados = reportes.filter(
        r => r.estado === "Solucionado"
    ).length;

    document.getElementById("total").textContent = total;
    document.getElementById("pendientes").textContent = pendientes;
    document.getElementById("revision").textContent = revision;
    document.getElementById("solucionados").textContent = solucionados;

    const tabla = document.getElementById("tablaReportes");

    if (total === 0) {
        tabla.innerHTML = `
            <tr>
                <td colspan="7">No existen reportes registrados.</td>
            </tr>
        `;
    } else {
        tabla.innerHTML = reportes.map((r, i) => {
            let clase = "estado-pendiente";

            if (r.estado === "En revisión") {
                clase = "estado-revision";
            }

            if (r.estado === "Solucionado") {
                clase = "estado-solucionado";
            }

            return `
                <tr>
                    <td>${escapar(r.codigo)}</td>
                    <td>${escapar(r.responsable)}</td>
                    <td>${escapar(r.curso || "No especificado")}</td>
                    <td>${escapar(r.area)}</td>
                    <td>${escapar(r.tipo)}</td>
                    <td>${escapar(r.prioridad)}</td>
                    <td>
                        <span class="estado ${clase}">
                            ${escapar(r.estado)}
                        </span>
                    </td>
                    <td>
                        <select onchange="cambiarEstado(${i}, this.value)">
                            <option ${r.estado === "Pendiente" ? "selected" : ""}>Pendiente</option>
                            <option ${r.estado === "En revisión" ? "selected" : ""}>En revisión</option>
                            <option ${r.estado === "Solucionado" ? "selected" : ""}>Solucionado</option>
                        </select>
                    </td>
                </tr>
            `;
        }).join("");
    }

    actualizarGrafico(total, pendientes, revision, solucionados);
}

// Cambiar el estado de un reporte
function cambiarEstado(indice, nuevoEstado) {
    reportes[indice].estado = nuevoEstado;

    guardarReportes();
    actualizarPagina();
}

// Actualizar estadísticas
function actualizarGrafico(total, pendientes, revision, solucionados) {
    const porcentaje = cantidad =>
        total === 0 ? 0 : Math.round((cantidad / total) * 100);

    const p1 = porcentaje(pendientes);
    const p2 = porcentaje(revision);
    const p3 = porcentaje(solucionados);

    document.getElementById("barraPendiente").style.width = p1 + "%";
    document.getElementById("barraRevision").style.width = p2 + "%";
    document.getElementById("barraSolucionado").style.width = p3 + "%";

    document.getElementById("porcentajePendiente").textContent = p1 + "%";
    document.getElementById("porcentajeRevision").textContent = p2 + "%";
    document.getElementById("porcentajeSolucionado").textContent = p3 + "%";
}

// Mostrar los reportes guardados al abrir la página
actualizarPagina();
