"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { cerrarSesionActual } from "@/features/autenticacion/api/authApi";
import {
  actualizarCliente,
  crearCliente,
  eliminarCliente,
} from "@/features/clientes/api/clientesApi";
import { FormularioCliente } from "@/features/clientes/components/FormularioCliente";
import { TablaClientes } from "@/features/clientes/components/TablaClientes";
import type { Cliente, DatosCliente } from "@/features/clientes/types";
import {
  actualizarOrden,
  crearOrden,
  eliminarOrden,
} from "@/features/ordenes/api/ordenesApi";
import { FormularioOrden } from "@/features/ordenes/components/FormularioOrden";
import { TablaOrdenes } from "@/features/ordenes/components/TablaOrdenes";
import type { DatosOrden, EstadoOrden, Orden } from "@/features/ordenes/types";
import {
  ModalAlerta,
  type VarianteAlerta,
} from "@/shared/components/ModalAlerta";
import { ModalConfirmacion } from "@/shared/components/ModalConfirmacion";
import { usePanelTiempoReal } from "../hooks/usePanelTiempoReal";

interface EstadoAlerta {
  titulo?: string;
  mensaje: string;
  variante: VarianteAlerta;
}

type AccionConfirmacion =
  | { tipo: "eliminar_cliente"; cliente: Cliente }
  | { tipo: "eliminar_orden"; orden: Orden };

/** Panel principal organizado por features con modales y tabla reutilizables. */
export function PanelPrincipal() {
  const router = useRouter();
  const [alerta, setAlerta] = useState<EstadoAlerta | null>(null);
  const [confirmacion, setConfirmacion] = useState<AccionConfirmacion | null>(
    null
  );
  const [procesandoConfirmacion, setProcesandoConfirmacion] = useState(false);

  const [clienteEditando, setClienteEditando] = useState<Cliente | null>(null);
  const [ordenEditando, setOrdenEditando] = useState<Orden | null>(null);

  const mostrarError = useCallback((mensaje: string) => {
    setAlerta({
      titulo: "No se pudo completar la acción",
      mensaje,
      variante: "error",
    });
  }, []);

  const {
    usuario,
    clientes,
    ordenes,
    cargando,
    estadoSse,
    recargarTodo,
    manejarError,
  } = usePanelTiempoReal(mostrarError);

  async function manejarGuardarCliente(
    datos: DatosCliente,
    clienteId: number | null
  ): Promise<boolean> {
    try {
      const res = clienteId
        ? await actualizarCliente(clienteId, datos)
        : await crearCliente(datos);
      setClienteEditando(null);
      await recargarTodo();
      setAlerta({
        titulo: clienteId ? "Cliente actualizado" : "Cliente creado",
        mensaje: res.mensaje,
        variante: "exito",
      });
      return true;
    } catch (error) {
      manejarError(error);
      return false;
    }
  }

  async function manejarGuardarOrden(
    datos: DatosOrden,
    ordenId: number | null
  ): Promise<boolean> {
    try {
      const res = ordenId
        ? await actualizarOrden(ordenId, datos)
        : await crearOrden(datos);
      setOrdenEditando(null);
      await recargarTodo();
      setAlerta({
        titulo: ordenId ? "Orden actualizada" : "Orden creada",
        mensaje: res.mensaje,
        variante: "exito",
      });
      return true;
    } catch (error) {
      manejarError(error);
      return false;
    }
  }

  async function manejarCambiarEstadoOrden(
    ordenId: number,
    nuevoEstado: EstadoOrden
  ) {
    try {
      const res = await actualizarOrden(ordenId, { estado: nuevoEstado });
      await recargarTodo();
      setAlerta({
        titulo: "Estado actualizado",
        mensaje: res.mensaje,
        variante: "exito",
      });
    } catch (error) {
      manejarError(error);
    }
  }

  async function ejecutarConfirmacion() {
    if (!confirmacion) return;
    setProcesandoConfirmacion(true);

    try {
      if (confirmacion.tipo === "eliminar_cliente") {
        const res = await eliminarCliente(confirmacion.cliente.id);
        if (clienteEditando?.id === confirmacion.cliente.id) {
          setClienteEditando(null);
        }
        await recargarTodo();
        setAlerta({
          titulo: "Cliente eliminado",
          mensaje: res.mensaje,
          variante: "exito",
        });
      } else {
        const res = await eliminarOrden(confirmacion.orden.id);
        if (ordenEditando?.id === confirmacion.orden.id) {
          setOrdenEditando(null);
        }
        await recargarTodo();
        setAlerta({
          titulo: "Orden eliminada",
          mensaje: res.mensaje,
          variante: "exito",
        });
      }
      setConfirmacion(null);
    } catch (error) {
      setConfirmacion(null);
      manejarError(error);
    } finally {
      setProcesandoConfirmacion(false);
    }
  }

  async function manejarCerrarSesion() {
    try {
      const datos = await cerrarSesionActual();
      if (usuario?.proveedor === "auth0" && datos.auth0LogoutUrl) {
        window.location.assign(datos.auth0LogoutUrl);
        return;
      }
    } finally {
      router.push("/acceso");
      router.refresh();
    }
  }

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-6 py-8 text-slate-900">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="flex items-center gap-3">
          <span
            role="status"
            aria-label={estadoSse === "conectado" ? "En línea" : "Reconectando"}
            title={estadoSse === "conectado" ? "En línea" : "Reconectando"}
            className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${
              estadoSse === "conectado"
                ? "bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.15)]"
                : "animate-pulse bg-amber-500 shadow-[0_0_0_4px_rgba(245,158,11,0.15)]"
            }`}
          />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Clientes y Órdenes
            </h1>
            <p className="text-sm text-slate-500">
              Gestión de registros en PostgreSQL con Prisma
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {usuario && (
            <span className="text-xs text-slate-600">
              {usuario.nombre} ·{" "}
              <span className="text-slate-400">{usuario.correo}</span>
            </span>
          )}
          <a
            href="/crud.html"
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
          >
            Versión HTML + JS
          </a>
          <button
            type="button"
            onClick={manejarCerrarSesion}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <FormularioCliente
          key={clienteEditando?.id ?? "nuevo-cliente"}
          clienteEditando={clienteEditando}
          alGuardar={manejarGuardarCliente}
          alCancelarEdicion={() => setClienteEditando(null)}
        />

        <FormularioOrden
          key={ordenEditando?.id ?? "nueva-orden"}
          clientes={clientes}
          ordenEditando={ordenEditando}
          alGuardar={manejarGuardarOrden}
          alCancelarEdicion={() => setOrdenEditando(null)}
        />
      </div>

      <TablaClientes
        clientes={clientes}
        cargando={cargando}
        alEditar={setClienteEditando}
        alSolicitarEliminar={(cliente) =>
          setConfirmacion({ tipo: "eliminar_cliente", cliente })
        }
      />

      <TablaOrdenes
        ordenes={ordenes}
        cargando={cargando}
        alCambiarEstado={manejarCambiarEstadoOrden}
        alEditar={setOrdenEditando}
        alSolicitarEliminar={(orden) =>
          setConfirmacion({ tipo: "eliminar_orden", orden })
        }
      />

      <ModalAlerta
        abierto={alerta !== null}
        titulo={alerta?.titulo}
        mensaje={alerta?.mensaje ?? ""}
        variante={alerta?.variante ?? "info"}
        alCerrar={() => setAlerta(null)}
      />

      <ModalConfirmacion
        abierto={confirmacion !== null}
        titulo={
          confirmacion?.tipo === "eliminar_cliente"
            ? "Eliminar cliente"
            : "Eliminar orden"
        }
        mensaje={
          confirmacion?.tipo === "eliminar_cliente"
            ? `¿Seguro que deseas eliminar al cliente "${confirmacion.cliente.nombre}"? También se eliminarán todas sus órdenes asociadas.`
            : confirmacion?.tipo === "eliminar_orden"
              ? `¿Seguro que deseas eliminar la orden #${confirmacion.orden.id}? Esta acción no se puede deshacer.`
              : ""
        }
        textoConfirmar="Eliminar"
        variante="peligro"
        cargando={procesandoConfirmacion}
        alConfirmar={ejecutarConfirmacion}
        alCancelar={() => setConfirmacion(null)}
      />
    </main>
  );
}
