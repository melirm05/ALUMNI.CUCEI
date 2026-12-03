-- ALUMNI.CUCEI: disparadores de integridad y seguimiento.
BEGIN;

-- 1. La sede y el reclutador deben pertenecer a la empresa de la vacante.
CREATE OR REPLACE FUNCTION public.fn_validar_empresa_vacante()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM public.sedes_empresa
        WHERE id_sede = NEW.id_sede AND id_empresa = NEW.id_empresa
    ) THEN
        RAISE EXCEPTION 'La sede no pertenece a la empresa de la vacante.'
            USING ERRCODE = '23514';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM public.reclutadores
        WHERE id_reclutador = NEW.id_reclutador AND id_empresa = NEW.id_empresa
    ) THEN
        RAISE EXCEPTION 'El reclutador no pertenece a la empresa de la vacante.'
            USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validar_empresa_vacante ON public.vacantes;
CREATE TRIGGER trg_validar_empresa_vacante
BEFORE INSERT OR UPDATE OF id_empresa, id_sede, id_reclutador
ON public.vacantes
FOR EACH ROW EXECUTE FUNCTION public.fn_validar_empresa_vacante();

-- 2. Registrar automaticamente cuando cambia el estado de una postulacion.
CREATE OR REPLACE FUNCTION public.fn_actualizar_fecha_postulacion()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    NEW.fecha_actualizacion := clock_timestamp();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_actualizar_fecha_postulacion ON public.postulaciones;
CREATE TRIGGER trg_actualizar_fecha_postulacion
BEFORE UPDATE OF id_estado ON public.postulaciones
FOR EACH ROW
WHEN (OLD.id_estado IS DISTINCT FROM NEW.id_estado)
EXECUTE FUNCTION public.fn_actualizar_fecha_postulacion();

COMMIT;
