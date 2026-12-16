document.addEventListener("DOMContentLoaded", () => {

    // =========================================================================
    // UTILIDAD: RENDERIZADO DE BOTONES DE PAGINACIÓN
    // =========================================================================
    function renderizarPaginacion(contenedor, totalItems, porPagina, paginaActual, alCambiarPagina) {
        if (!contenedor) return;
        contenedor.innerHTML = "";

        const totalPaginas = Math.ceil(totalItems / porPagina);
        if (totalPaginas <= 1) return;

        for (let i = 1; i <= totalPaginas; i++) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.innerText = i;
            btn.className = i === paginaActual
                ? "btn btn-sm btn-dark px-3 rounded-1"
                : "btn btn-sm btn-light px-3 rounded-1 text-secondary border";

            btn.addEventListener("click", () => alCambiarPagina(i));
            contenedor.appendChild(btn);
        }
    }


    // =========================================================================
    // 1. FILTROS Y ORDENAMIENTO PARA: sesion.html
    // =========================================================================
    const tbodySesion = document.getElementById("tbodySesion");

    if (tbodySesion) {
        const filtroEstadoSesion = document.getElementById("filtroEstadoSesion");
        const paginacionSesion = document.getElementById("paginacionSesion");
        const headersSesion = document.querySelectorAll("#tablaSesion th.sortable");

        // Toma datos reales de data.js + localStorage si existen; si no, usa datos de ejemplo
        let datosSesion = [];
        if (typeof locales !== "undefined") {
            const sellosVistos = JSON.parse(localStorage.getItem("pasaporte_sellos_vistos") || "[]");
            datosSesion = Object.keys(locales)
                .filter(id => locales[id].pagado === true)
                .map(id => ({
                    nombre: locales[id].titulo,
                    sellado: sellosVistos.includes(id)
                }));
        } 
        /* else {
            datosSesion = [
                { nombre: "Walmart", sellado: true },
                { nombre: "Bodega Aurrera", sellado: true },
                { nombre: "Sam's Club", sellado: true },
                { nombre: "Marca 4", sellado: true },
                { nombre: "Marca 5", sellado: false },
                { nombre: "Marca 6", sellado: false },
                { nombre: "Marca 7", sellado: true },
                { nombre: "Marca 8", sellado: false },
                { nombre: "Marca 9", sellado: false },
                { nombre: "Marca 10", sellado: true },
                { nombre: "Marca 11", sellado: false },
                { nombre: "Marca 12", sellado: false }
            ];
        } */

        let estadoSesion = {
            filtro: "todos",    // 'todos' | 'llenas' | 'vacias'
            columna: "sellado", // 'nombre' | 'sellado'
            direccion: "desc",  // 'asc' | 'desc'
            pagina: 1,
            porPagina: 15
        };


        // =====================================================================
        // ACTUALIZACIÓN DINÁMICA DE LA GRÁFICA CIRCULAR (SELLOS / TOTAL)
        // =====================================================================
        // function actualizarGraficaCircular() {
        //     const chartCirculo = document.getElementById("chartProgresoSesion");
        //     const textoCirculo = document.getElementById("textoProgresoSesion");
        //     const cardCompleto = document.getElementById("cardPasaporteCompleto");
        //     const textoCompleto = document.getElementById("textoProgresoCompleto");

        //     const totalMarcas = datosSesion.length;
        //     const sellosObtenidos = datosSesion.filter(item => item.sellado === true).length;
        //     const porcentaje = totalMarcas > 0 ? Math.round((sellosObtenidos / totalMarcas) * 100) : 0;

        //     // 1. Actualizar el anillo amarillo (conic-gradient) y los números
        //     if (chartCirculo && textoCirculo) {
        //         chartCirculo.style.background = `conic-gradient(#FFC220 ${porcentaje}%, rgba(255, 255, 255, 0.9) 0)`;
        //         textoCirculo.innerHTML = `${sellosObtenidos}<span>/${totalMarcas}</span>`;
        //     }

        //     // 2. Mostrar la tarjeta de "Felicidades" únicamente cuando se junten todos los sellos
        //     if (cardCompleto && textoCompleto) {
        //         if (totalMarcas > 0 && sellosObtenidos >= totalMarcas) {
        //             textoCompleto.innerHTML = `${sellosObtenidos}<span>/${totalMarcas}</span>`;
        //             cardCompleto.style.display = "flex";
        //         } else {
        //             cardCompleto.style.display = "none";
        //         }
        //     }
        // }
        function actualizarGraficaCircular() {
            const chartCirculo = document.getElementById("chartProgresoSesion");
            const textoCirculo = document.getElementById("textoProgresoSesion");
            const cardNormal = document.getElementById("cardProgresoNormal");
            const cardCompleto = document.getElementById("cardPasaporteCompleto");
            const textoCompleto = document.getElementById("textoProgresoCompleto");

            const totalMarcas = datosSesion.length;
            const sellosObtenidos = datosSesion.filter(item => item.sellado === true).length;
            const porcentaje = totalMarcas > 0 ? Math.round((sellosObtenidos / totalMarcas) * 100) : 0;

            // 1. Actualizar el anillo amarillo y los números de la tarjeta normal
            if (chartCirculo && textoCirculo) {
                chartCirculo.style.background = `conic-gradient(#ffc107 ${porcentaje}%, rgba(255, 255, 255, 0.2) 0)`;
                textoCirculo.innerHTML = `<span class="text-yellow">${sellosObtenidos}</span><span>/${totalMarcas}</span>`;
            }

            // 2. Alternar tarjetas: ocultar la normal y mostrar la de "Felicidades" al llegar al 100%
            if (cardNormal && cardCompleto) {
                if (totalMarcas > 0 && sellosObtenidos >= totalMarcas) {
                    if (textoCompleto) {
                        textoCompleto.innerHTML = `<span class="text-yellow">${sellosObtenidos}</span><span>/${totalMarcas}</span>`;
                    }
                    cardNormal.style.display = "none";
                    cardCompleto.style.display = "flex";
                } else {
                    cardNormal.style.display = "flex";
                    cardCompleto.style.display = "none";
                }
            }
        }

        // Ejecutar al iniciar la vista
        actualizarGraficaCircular();
        actualizarTablaSesion();


        function actualizarTablaSesion() {
            // 1. Filtrar por estado (Llenas / Vacías / Todas)
            const filtrados = datosSesion.filter(item => {
                if (estadoSesion.filtro === "llenas") return item.sellado === true;
                if (estadoSesion.filtro === "vacias") return item.sellado === false;
                return true;
            });

            // 2. Ordenar datos filtrados
            const ordenados = [...filtrados].sort((a, b) => {
                let valA = a[estadoSesion.columna];
                let valB = b[estadoSesion.columna];

                if (typeof valA === "string") {
                    return estadoSesion.direccion === "asc"
                        ? valA.localeCompare(valB)
                        : valB.localeCompare(valA);
                } else {
                    return estadoSesion.direccion === "asc"
                        ? Number(valA) - Number(valB)
                        : Number(valB) - Number(valA);
                }
            });

            // 3. Paginar
            const inicio = (estadoSesion.pagina - 1) * estadoSesion.porPagina;
            const paginados = ordenados.slice(inicio, inicio + estadoSesion.porPagina);

            // 4. Pintar filas
            tbodySesion.innerHTML = "";

            if (paginados.length === 0) {
                tbodySesion.innerHTML = `
                    <tr>
                        <td colspan="2" class="text-center text-muted py-4">
                            No hay marcas en esta categoría.
                        </td>
                    </tr>
                `;
            } else {
                paginados.forEach(item => {
                    const tr = document.createElement("tr");
                    tr.innerHTML = `
                        <td>${item.nombre}</td>
                        <td class="text-end">
                            ${item.sellado ? '<i class="fa-solid fa-check text-yellow fs-5"></i>' : ''}
                        </td>
                    `;
                    tbodySesion.appendChild(tr);
                });
            }

            // 5. Actualizar botones de página
            renderizarPaginacion(
                paginacionSesion,
                ordenados.length,
                estadoSesion.porPagina,
                estadoSesion.pagina,
                (nuevaPagina) => {
                    estadoSesion.pagina = nuevaPagina;
                    actualizarTablaSesion();
                }
            );
        }

        // Evento al cambiar el filtro (Todas / Llenas / Vacías)
        if (filtroEstadoSesion) {
            filtroEstadoSesion.addEventListener("change", (e) => {
                estadoSesion.filtro = e.target.value;
                estadoSesion.pagina = 1;
                actualizarTablaSesion();
            });
        }

        // Eventos en encabezados ordenables (Marcas / Marcas ↑↓)
        headersSesion.forEach(th => {
            th.addEventListener("click", () => {
                const col = th.dataset.sort;
                if (estadoSesion.columna === col) {
                    estadoSesion.direccion = estadoSesion.direccion === "asc" ? "desc" : "asc";
                } else {
                    estadoSesion.columna = col;
                    estadoSesion.direccion = col === "sellado" ? "desc" : "asc";
                }

                headersSesion.forEach(h => h.classList.remove("asc", "desc"));
                th.classList.add(estadoSesion.direccion);

                estadoSesion.pagina = 1;
                actualizarTablaSesion();
            });
        });

        actualizarTablaSesion();
    }

    
    // =========================================================================
    // 2. BUSCADOR, FILTROS Y ORDENAMIENTO PARA: administrador.html
    // =========================================================================
    const tbodyAdmin = document.getElementById("tbodyAdmin");

    if (tbodyAdmin) {
        const inputBuscarAdmin = document.getElementById("buscarAdmin");
        const filtroEstatusAdmin = document.getElementById("filtroEstatusAdmin");
        const paginacionAdmin = document.getElementById("paginacionAdmin");
        const headersAdmin = document.querySelectorAll("#tablaAdmin th.sortable");

        // Datos de ejemplo (puedes reemplazarlos por una petición fetch/JSON)
        const datosAdmin = [
            { id: "ID-0000001", nipName: "Carlos Mendoza", progreso: 100, estatus: "Completado" },
            { id: "ID-0000002", nipName: "Ana Sofía Ruiz", progreso: 65, estatus: "Progreso" },
            { id: "ID-0000003", nipName: "Luis Fernando", progreso: 0, estatus: "Progreso" },
            { id: "ID-0000004", nipName: "Mariana Torres", progreso: 100, estatus: "Completado" },
            { id: "ID-0000005", nipName: "Jorge Ramírez", progreso: 40, estatus: "Progreso" },
            { id: "ID-0000006", nipName: "Valeria Gómez", progreso: 100, estatus: "Completado" },
            { id: "ID-0000007", nipName: "Ricardo Díaz", progreso: 80, estatus: "Progreso" },
            { id: "ID-0000008", nipName: "Paola Herrera", progreso: 20, estatus: "Progreso" },
            { id: "ID-0000009", nipName: "Héctor Castro", progreso: 100, estatus: "Completado" },
            { id: "ID-0000010", nipName: "Fernanda Silva", progreso: 0, estatus: "Progreso" },
            { id: "ID-0000011", nipName: "Diego Morales", progreso: 100, estatus: "Completado" },
            { id: "ID-0000012", nipName: "Camila Ortiz", progreso: 50, estatus: "Progreso" }
        ];

        let estadoAdmin = {
            busqueda: "",
            estatus: "todos", // 'todos' | 'Completado' | 'Progreso'
            columna: "id",
            direccion: "asc",
            pagina: 1,
            porPagina: 10
        };

        function actualizarTablaAdmin() {
            // 1. Filtrar por buscador y por estatus
            const filtrados = datosAdmin.filter(item => {
                const texto = estadoAdmin.busqueda.toLowerCase();
                const coincideTexto =
                    item.id.toLowerCase().includes(texto) ||
                    item.nipName.toLowerCase().includes(texto) ||
                    item.estatus.toLowerCase().includes(texto);

                const coincideEstatus =
                    estadoAdmin.estatus === "todos" || item.estatus === estadoAdmin.estatus;

                return coincideTexto && coincideEstatus;
            });

            // 2. Ordenar por columna seleccionada
            filtrados.sort((a, b) => {
                const valA = a[estadoAdmin.columna];
                const valB = b[estadoAdmin.columna];

                if (typeof valA === "number") {
                    return estadoAdmin.direccion === "asc" ? valA - valB : valB - valA;
                } else {
                    return estadoAdmin.direccion === "asc"
                        ? String(valA).localeCompare(String(valB))
                        : String(valB).localeCompare(String(valA));
                }
            });

            // 3. Paginar
            const inicio = (estadoAdmin.pagina - 1) * estadoAdmin.porPagina;
            const paginados = filtrados.slice(inicio, inicio + estadoAdmin.porPagina);

            // 4. Pintar filas
            tbodyAdmin.innerHTML = "";

            if (paginados.length === 0) {
                tbodyAdmin.innerHTML = `
                    <tr>
                        <td colspan="4" class="text-center text-muted py-4">
                            No se encontraron registros con ese filtro.
                        </td>
                    </tr>
                `;
            } else {
                paginados.forEach(item => {
                    let barraColor = "bg-warning";
                    let badgeHtml = `<span class="badge-progreso">Progreso</span>`;

                    if (item.progreso === 100 || item.estatus === "Completado") {
                        barraColor = "bg-info";
                        badgeHtml = `<span class="badge-completado">Completado</span>`;
                    } else if (item.progreso === 0) {
                        badgeHtml = `<span class="badge-progreso bg-light text-muted border">Progreso</span>`;
                    }

                    const tr = document.createElement("tr");
                    tr.innerHTML = `
                        <td class="text-muted">${item.id}</td>
                        <td>${item.nipName}</td>
                        <td>
                            <div class="progress progress-custom">
                                <div class="progress-bar ${barraColor}" style="width: ${item.progreso}%"></div>
                            </div>
                        </td>
                        <td class="text-end">${badgeHtml}</td>
                    `;
                    tbodyAdmin.appendChild(tr);
                });
            }

            // 5. Actualizar paginación
            renderizarPaginacion(
                paginacionAdmin,
                filtrados.length,
                estadoAdmin.porPagina,
                estadoAdmin.pagina,
                (nuevaPagina) => {
                    estadoAdmin.pagina = nuevaPagina;
                    actualizarTablaAdmin();
                }
            );
        }

        // Evento de búsqueda en vivo
        if (inputBuscarAdmin) {
            inputBuscarAdmin.addEventListener("input", (e) => {
                estadoAdmin.busqueda = e.target.value.trim();
                estadoAdmin.pagina = 1;
                actualizarTablaAdmin();
            });
        }

        // Evento de filtro rápido por Estatus
        if (filtroEstatusAdmin) {
            filtroEstatusAdmin.addEventListener("change", (e) => {
                estadoAdmin.estatus = e.target.value;
                estadoAdmin.pagina = 1;
                actualizarTablaAdmin();
            });
        }

        // Eventos en los encabezados de columna (ID, NIP NAME, PROGRESO, ESTATUS)
        headersAdmin.forEach(th => {
            th.addEventListener("click", () => {
                const col = th.dataset.sort;
                if (estadoAdmin.columna === col) {
                    estadoAdmin.direccion = estadoAdmin.direccion === "asc" ? "desc" : "asc";
                } else {
                    estadoAdmin.columna = col;
                    estadoAdmin.direccion = "asc";
                }

                headersAdmin.forEach(h => h.classList.remove("asc", "desc"));
                th.classList.add(estadoAdmin.direccion);

                estadoAdmin.pagina = 1;
                actualizarTablaAdmin();
            });
        });

        actualizarTablaAdmin();
    }
});