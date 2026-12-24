"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { obtenerSesionActual } from "@/features/autenticacion/api/authApi";
import type { UsuarioSesion } from "@/features/autenticacion/types";
import { listarClientes } from "@/features/clientes/api/clientesApi";
import type { Cliente } from "@/features/clientes/types";
import { listarOrdenes } from "@/features/ordenes/api/ordenesApi";
import type { Orden } from "@/features/ordenes/types";
import { ErrorNoAutorizado } from "@/shared/api/clienteHttp";

export type EstadoSse = "conectando" | "conectado" | "reconectando";

/** Hook que sincroniza sesión, clientes, órdenes y eventos SSE en vivo. */
export function usePanelTiempoReal(alError: (mensaje: string) => void) {
  const router = useRouter();
  const [usuario, setUsuario] = useState<UsuarioSesion | null>(null);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [cargando, setCargando] = useState(true);
  const [estadoSse, setEstadoSse] = useState<EstadoSse>("conectando");

  const manejarError = useCallback(
    (error: unknown) => {
      if (error instanceof ErrorNoAutorizado) {
        router.push("/acceso");
        return;
      }
      alError(
        error instanceof Error
          ? error.message
          : "No se pudieron sincronizar los datos."
      );
    },
    [alError, router]
  );

  const recargarTodo = useCallback(async () => {
    const [resClientes, resOrdenes] = await Promise.all([
      listarClientes(),
      listarOrdenes(),
    ]);
    setClientes(resClientes.clientes || []);
    setOrdenes(resOrdenes.ordenes || []);
  }, []);

  useEffect(() => {
    let activo = true;

    Promise.all([obtenerSesionActual(), listarClientes(), listarOrdenes()])
      .then(([resSesion, resClientes, resOrdenes]) => {
        if (!activo) return;
        setUsuario(resSesion.usuario || null);
        setClientes(resClientes.clientes || []);
        setOrdenes(resOrdenes.ordenes || []);
      })
      .catch((error) => {
        if (!activo) return;
        manejarError(error);
      })
      .finally(() => {
        if (!activo) return;
        setCargando(false);
      });

    const fuente = new EventSource("/api/eventos");

    fuente.addEventListener("conectado", () => {
      setEstadoSse("conectado");
    });

    fuente.addEventListener("actualizacion", () => {
      void recargarTodo().catch(manejarError);
    });

    fuente.onerror = () => {
      setEstadoSse("reconectando");
    };

    return () => {
      activo = false;
      fuente.close();
    };
  }, [manejarError, recargarTodo]);

  return {
    usuario,
    clientes,
    ordenes,
    cargando,
    estadoSse,
    recargarTodo,
    manejarError,
  };
}
