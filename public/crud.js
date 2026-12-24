(() => {
  const ESTADOS = [
    { valor: "pendiente", etiqueta: "Pendiente" },
    { valor: "en_proceso", etiqueta: "En proceso" },
    { valor: "completada", etiqueta: "Completada" },
    { valor: "cancelada", etiqueta: "Cancelada" },
  ];

  const estadoSseEl = document.getElementById("estado-sse");
  const usuarioActualEl = document.getElementById("usuario-actual");
  const btnCerrarSesion = document.getElementById("btn-cerrar-sesion");
  const tablaClientesEl = document.getElementById("tabla-clientes");
  const tablaOrdenesEl = document.getElementById("tabla-ordenes");
  const totalClientesEl = document.getElementById("total-clientes");
  const totalOrdenesEl = document.getElementById("total-ordenes");

  const modalAlerta = document.getElementById("modal-alerta");
  const modalAlertaTitulo = document.getElementById("modal-alerta-titulo");
  const modalAlertaMensaje = document.getElementById("modal-alerta-mensaje");
  const modalAlertaCerrar = document.getElementById("modal-alerta-cerrar");

  const modalConfirmacion = document.getElementById("modal-confirmacion");
  const modalConfirmacionTitulo = document.getElementById(
    "modal-confirmacion-titulo"
  );
  const modalConfirmacionMensaje = document.getElementById(
    "modal-confirmacion-mensaje"
  );
  const modalConfirmacionCancelar = document.getElementById(
    "modal-confirmacion-cancelar"
  );
  const modalConfirmacionAceptar = document.getElementById(
    "modal-confirmacion-aceptar"
  );

  const formCliente = document.getElementById("form-cliente");
  const tituloFormCliente = document.getElementById("titulo-form-cliente");
  const clienteIdInput = document.getElementById("cliente-id");
  const clienteNombreInput = document.getElementById("cliente-nombre");
  const clienteCorreoInput = document.getElementById("cliente-correo");
  const clienteTelefonoInput = document.getElementById("cliente-telefono");
  const btnGuardarCliente = document.getElementById("btn-guardar-cliente");
  const btnCancelarCliente = document.getElementById("btn-cancelar-cliente");

  const formOrden = document.getElementById("form-orden");
  const tituloFormOrden = document.getElementById("titulo-form-orden");
  const ordenIdInput = document.getElementById("orden-id");
  const ordenClienteSelect = document.getElementById("orden-cliente");
  const ordenDescripcionInput = document.getElementById("orden-descripcion");
  const ordenTotalInput = document.getElementById("orden-total");
  const ordenEstadoSelect = document.getElementById("orden-estado");
  const btnGuardarOrden = document.getElementById("btn-guardar-orden");
  const btnCancelarOrden = document.getElementById("btn-cancelar-orden");

  function mostrarModalAlerta(tipo, texto) {
    modalAlertaTitulo.textContent =
      tipo === "error" ? "Ocurrió un problema" : "Operación completada";
    modalAlertaMensaje.className = `modal-cuerpo ${tipo}`;
    modalAlertaMensaje.textContent = texto;
    modalAlerta.showModal();
  }

  modalAlertaCerrar.addEventListener("click", () => {
    modalAlerta.close();
  });

  function pedirConfirmacion(titulo, mensaje) {
    return new Promise((resolve) => {
      modalConfirmacionTitulo.textContent = titulo;
      modalConfirmacionMensaje.textContent = mensaje;

      const limpiar = (resultado) => {
        modalConfirmacionAceptar.removeEventListener("click", alAceptar);
        modalConfirmacionCancelar.removeEventListener("click", alCancelar);
        modalConfirmacion.removeEventListener("cancel", alCancelar);
        modalConfirmacion.close();
        resolve(resultado);
      };

      const alAceptar = () => limpiar(true);
      const alCancelar = () => limpiar(false);

      modalConfirmacionAceptar.addEventListener("click", alAceptar);
      modalConfirmacionCancelar.addEventListener("click", alCancelar);
      modalConfirmacion.addEventListener("cancel", alCancelar);
      modalConfirmacion.showModal();
    });
  }

  async function solicitarJson(url, opciones = {}) {
    const respuesta = await fetch(url, {
      ...opciones,
      headers: {
        "Content-Type": "application/json",
        ...(opciones.headers || {}),
      },
    });
    if (respuesta.status === 401) {
      window.location.assign("/acceso?volverA=/crud.html");
      throw new Error("Sesión expirada.");
    }
    const datos = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) {
      throw new Error(datos.error || "Error al comunicarse con el servidor.");
    }
    return datos;
  }

  function limpiarFormCliente() {
    clienteIdInput.value = "";
    clienteNombreInput.value = "";
    clienteCorreoInput.value = "";
    clienteTelefonoInput.value = "";
    tituloFormCliente.textContent = "Nuevo cliente";
    btnGuardarCliente.textContent = "Crear cliente";
    btnCancelarCliente.hidden = true;
  }

  function limpiarFormOrden() {
    ordenIdInput.value = "";
    ordenClienteSelect.value = "";
    ordenDescripcionInput.value = "";
    ordenTotalInput.value = "";
    ordenEstadoSelect.value = "pendiente";
    tituloFormOrden.textContent = "Nueva orden";
    btnGuardarOrden.textContent = "Crear orden";
    btnCancelarOrden.hidden = true;
  }

  function crearCelda(texto) {
    const td = document.createElement("td");
    td.textContent = texto;
    return td;
  }

  function renderizarTabla({
    tbody,
    totalEl,
    filas,
    columnasTotales,
    textoVacio,
    construirFila,
  }) {
    totalEl.textContent = String(filas.length);
    tbody.innerHTML = "";

    if (filas.length === 0) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = columnasTotales;
      td.textContent = textoVacio;
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }

    filas.forEach((fila) => {
      tbody.appendChild(construirFila(fila));
    });
  }

  function renderizarClientes(clientes) {
    const clienteSeleccionado = ordenClienteSelect.value;
    ordenClienteSelect.innerHTML = "";
    const opcionBase = document.createElement("option");
    opcionBase.value = "";
    opcionBase.textContent = "Selecciona un cliente...";
    ordenClienteSelect.appendChild(opcionBase);

    clientes.forEach((c) => {
      const opcion = document.createElement("option");
      opcion.value = String(c.id);
      opcion.textContent = `#${c.id} — ${c.nombre} (${c.correo})`;
      ordenClienteSelect.appendChild(opcion);
    });
    ordenClienteSelect.value = clienteSeleccionado;

    renderizarTabla({
      tbody: tablaClientesEl,
      totalEl: totalClientesEl,
      filas: clientes,
      columnasTotales: 6,
      textoVacio: "No hay clientes registrados.",
      construirFila: (c) => {
        const tr = document.createElement("tr");
        tr.appendChild(crearCelda(`#${c.id}`));
        tr.appendChild(crearCelda(c.nombre));
        tr.appendChild(crearCelda(c.correo));
        tr.appendChild(crearCelda(c.telefono || "—"));
        tr.appendChild(crearCelda(String(c._count?.ordenes ?? 0)));

        const tdAcciones = document.createElement("td");

        const btnEditar = document.createElement("button");
        btnEditar.type = "button";
        btnEditar.className = "secundario";
        btnEditar.style.marginTop = "0";
        btnEditar.style.marginRight = "6px";
        btnEditar.textContent = "Editar";
        btnEditar.addEventListener("click", () => {
          clienteIdInput.value = String(c.id);
          clienteNombreInput.value = c.nombre;
          clienteCorreoInput.value = c.correo;
          clienteTelefonoInput.value = c.telefono || "";
          tituloFormCliente.textContent = `Editar cliente #${c.id}`;
          btnGuardarCliente.textContent = "Actualizar cliente";
          btnCancelarCliente.hidden = false;
        });

        const btnEliminar = document.createElement("button");
        btnEliminar.type = "button";
        btnEliminar.className = "peligro";
        btnEliminar.style.marginTop = "0";
        btnEliminar.textContent = "Eliminar";
        btnEliminar.addEventListener("click", async () => {
          const ok = await pedirConfirmacion(
            "Eliminar cliente",
            `¿Seguro que deseas eliminar al cliente "${c.nombre}"? También se eliminarán sus órdenes asociadas.`
          );
          if (!ok) return;
          try {
            const res = await solicitarJson(`/api/clientes/${c.id}`, {
              method: "DELETE",
            });
            if (clienteIdInput.value === String(c.id)) limpiarFormCliente();
            mostrarModalAlerta("exito", res.mensaje);
            await cargarDatos();
          } catch (err) {
            mostrarModalAlerta("error", err.message);
          }
        });

        tdAcciones.appendChild(btnEditar);
        tdAcciones.appendChild(btnEliminar);
        tr.appendChild(tdAcciones);
        return tr;
      },
    });
  }

  function renderizarOrdenes(ordenes) {
    renderizarTabla({
      tbody: tablaOrdenesEl,
      totalEl: totalOrdenesEl,
      filas: ordenes,
      columnasTotales: 6,
      textoVacio: "No hay órdenes registradas.",
      construirFila: (o) => {
        const tr = document.createElement("tr");
        tr.appendChild(crearCelda(`#${o.id}`));
        tr.appendChild(crearCelda(o.cliente?.nombre || `#${o.clienteId}`));
        tr.appendChild(crearCelda(o.descripcion));
        tr.appendChild(crearCelda(`$${Number(o.total).toFixed(2)}`));

        const tdEstado = document.createElement("td");
        const selectEstado = document.createElement("select");
        ESTADOS.forEach((est) => {
          const opt = document.createElement("option");
          opt.value = est.valor;
          opt.textContent = est.etiqueta;
          selectEstado.appendChild(opt);
        });
        selectEstado.value = o.estado;
        selectEstado.addEventListener("change", async () => {
          try {
            const res = await solicitarJson(`/api/ordenes/${o.id}`, {
              method: "PATCH",
              body: JSON.stringify({ estado: selectEstado.value }),
            });
            mostrarModalAlerta("exito", res.mensaje);
            await cargarDatos();
          } catch (err) {
            mostrarModalAlerta("error", err.message);
          }
        });
        tdEstado.appendChild(selectEstado);
        tr.appendChild(tdEstado);

        const tdAcciones = document.createElement("td");

        const btnEditar = document.createElement("button");
        btnEditar.type = "button";
        btnEditar.className = "secundario";
        btnEditar.style.marginTop = "0";
        btnEditar.style.marginRight = "6px";
        btnEditar.textContent = "Editar";
        btnEditar.addEventListener("click", () => {
          ordenIdInput.value = String(o.id);
          ordenClienteSelect.value = String(o.clienteId);
          ordenDescripcionInput.value = o.descripcion;
          ordenTotalInput.value = String(Number(o.total));
          ordenEstadoSelect.value = o.estado;
          tituloFormOrden.textContent = `Editar orden #${o.id}`;
          btnGuardarOrden.textContent = "Actualizar orden";
          btnCancelarOrden.hidden = false;
        });

        const btnEliminar = document.createElement("button");
        btnEliminar.type = "button";
        btnEliminar.className = "peligro";
        btnEliminar.style.marginTop = "0";
        btnEliminar.textContent = "Eliminar";
        btnEliminar.addEventListener("click", async () => {
          const ok = await pedirConfirmacion(
            "Eliminar orden",
            `¿Seguro que deseas eliminar la orden #${o.id}?`
          );
          if (!ok) return;
          try {
            const res = await solicitarJson(`/api/ordenes/${o.id}`, {
              method: "DELETE",
            });
            if (ordenIdInput.value === String(o.id)) limpiarFormOrden();
            mostrarModalAlerta("exito", res.mensaje);
            await cargarDatos();
          } catch (err) {
            mostrarModalAlerta("error", err.message);
          }
        });

        tdAcciones.appendChild(btnEditar);
        tdAcciones.appendChild(btnEliminar);
        tr.appendChild(tdAcciones);
        return tr;
      },
    });
  }

  let proveedorActual = "local";

  async function cargarDatos() {
    try {
      const [resSesion, resClientes, resOrdenes] = await Promise.all([
        solicitarJson("/api/auth/sesion"),
        solicitarJson("/api/clientes"),
        solicitarJson("/api/ordenes"),
      ]);
      if (resSesion.usuario) {
        proveedorActual = resSesion.usuario.proveedor || "local";
        usuarioActualEl.textContent = `${resSesion.usuario.nombre} · ${resSesion.usuario.correo}`;
      }
      renderizarClientes(resClientes.clientes || []);
      renderizarOrdenes(resOrdenes.ordenes || []);
    } catch (err) {
      mostrarModalAlerta("error", err.message);
    }
  }

  btnCerrarSesion.addEventListener("click", async () => {
    try {
      const res = await fetch("/api/auth/cerrar-sesion", { method: "POST" });
      const datos = await res.json().catch(() => ({}));
      if (proveedorActual === "auth0" && datos.auth0LogoutUrl) {
        window.location.assign(datos.auth0LogoutUrl);
        return;
      }
    } finally {
      window.location.assign("/acceso");
    }
  });

  formCliente.addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = clienteIdInput.value;
    const carga = {
      nombre: clienteNombreInput.value,
      correo: clienteCorreoInput.value,
      telefono: clienteTelefonoInput.value,
    };

    try {
      const res = id
        ? await solicitarJson(`/api/clientes/${id}`, {
            method: "PATCH",
            body: JSON.stringify(carga),
          })
        : await solicitarJson("/api/clientes", {
            method: "POST",
            body: JSON.stringify(carga),
          });
      limpiarFormCliente();
      mostrarModalAlerta("exito", res.mensaje);
      await cargarDatos();
    } catch (err) {
      mostrarModalAlerta("error", err.message);
    }
  });

  btnCancelarCliente.addEventListener("click", limpiarFormCliente);

  formOrden.addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = ordenIdInput.value;
    const carga = {
      clienteId: Number(ordenClienteSelect.value),
      descripcion: ordenDescripcionInput.value,
      total: Number(ordenTotalInput.value),
      estado: ordenEstadoSelect.value,
    };

    try {
      const res = id
        ? await solicitarJson(`/api/ordenes/${id}`, {
            method: "PATCH",
            body: JSON.stringify(carga),
          })
        : await solicitarJson("/api/ordenes", {
            method: "POST",
            body: JSON.stringify(carga),
          });
      limpiarFormOrden();
      mostrarModalAlerta("exito", res.mensaje);
      await cargarDatos();
    } catch (err) {
      mostrarModalAlerta("error", err.message);
    }
  });

  btnCancelarOrden.addEventListener("click", limpiarFormOrden);

  function iniciarEventosTiempoReal() {
    const fuente = new EventSource("/api/eventos");

    fuente.addEventListener("conectado", () => {
      estadoSseEl.className = "punto conectado";
      estadoSseEl.title = "En línea";
      estadoSseEl.setAttribute("aria-label", "En línea");
    });

    fuente.addEventListener("actualizacion", () => {
      void cargarDatos();
    });

    fuente.onerror = () => {
      estadoSseEl.className = "punto";
      estadoSseEl.title = "Reconectando";
      estadoSseEl.setAttribute("aria-label", "Reconectando");
    };
  }

  void cargarDatos();
  iniciarEventosTiempoReal();
})();
