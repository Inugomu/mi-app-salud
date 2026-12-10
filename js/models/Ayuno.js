export class Ayuno {
    constructor(metaHoras = 16, inicioTimestamp = null, activo = false, historial = []) {
        this.metaHoras = Number(metaHoras);
        this.inicioTimestamp = inicioTimestamp;
        this.activo = activo;
        this.historial = Array.isArray(historial) ? historial : [];
    }

    obtenerFechaISO(timestamp = Date.now()) {
        const d = new Date(timestamp);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    formatearHora12(timestamp) {
        return new Date(timestamp).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    }

    formatearInput24(timestamp) {
        const d = new Date(timestamp);
        const hh = String(d.getHours()).padStart(2, '0');
        const mm = String(d.getMinutes()).padStart(2, '0');
        return `${hh}:${mm}`;
    }

    formatearDuracion(ms) {
        const totalSegundos = Math.max(0, Math.floor(ms / 1000));
        const horas = Math.floor(totalSegundos / 3600);
        const minutos = Math.floor((totalSegundos % 3600) / 60);
        const segundos = totalSegundos % 60;
        return `${String(horas).padStart(2, '0')}:${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`;
    }

    iniciar(horaInicioStr = null) {
        if (horaInicioStr) {
            this.establecerHoraInicio(horaInicioStr, false);
        } else if (!this.inicioTimestamp) {
            this.inicioTimestamp = Date.now();
        }
        this.activo = true;
    }

    establecerHoraInicio(horaStr24, mantenerActivo = true) {
        if (!horaStr24) return;
        const [hh, mm] = horaStr24.split(':').map(Number);
        const ahora = new Date();
        const candidato = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate(), hh, mm, 0);

        // Si la hora elegida es mayor a la hora actual y está activo, asumimos que empezó ayer
        if (mantenerActivo && this.activo && candidato.getTime() > Date.now()) {
            candidato.setDate(candidato.getDate() - 1);
        }
        this.inicioTimestamp = candidato.getTime();
    }

    establecerHoraFin(horaStr24) {
        if (!horaStr24) return;
        const baseInicio = this.inicioTimestamp || Date.now();
        const [hh, mm] = horaStr24.split(':').map(Number);
        const dInicio = new Date(baseInicio);
        const fin = new Date(dInicio.getFullYear(), dInicio.getMonth(), dInicio.getDate(), hh, mm, 0);

        if (fin.getTime() <= baseInicio) {
            fin.setDate(fin.getDate() + 1);
        }
        const nuevasHoras = (fin.getTime() - baseInicio) / 3600000;
        if (nuevasHoras >= 1 && nuevasHoras <= 72) {
            this.metaHoras = Number(nuevasHoras.toFixed(1));
        }
    }

    cambiarMetaHoras(nuevasHoras) {
        this.metaHoras = Number(nuevasHoras) || 16;
    }

    terminar() {
        if (!this.activo || !this.inicioTimestamp) {
            this.activo = false;
            return null;
        }

        const finTimestamp = Date.now();
        const duracionMs = Math.max(0, finTimestamp - this.inicioTimestamp);
        const metaMs = this.metaHoras * 3600 * 1000;

        const registro = {
            id: crypto.randomUUID(),
            fechaISO: this.obtenerFechaISO(this.inicioTimestamp),
            protocolo: `${this.metaHoras}h`,
            inicioTimestamp: this.inicioTimestamp,
            finTimestamp,
            inicioTexto: this.formatearHora12(this.inicioTimestamp),
            duracionTexto: this.formatearDuracion(duracionMs),
            completado: duracionMs >= metaMs * 0.9
        };

        this.historial.unshift(registro);
        this.activo = false;
        this.inicioTimestamp = null;
        return registro;
    }

    obtenerProgreso() {
        const ahora = Date.now();
        const inicio = this.inicioTimestamp || ahora;
        const metaMs = this.metaHoras * 3600 * 1000;
        const fin = inicio + metaMs;

        const transcurridoMs = this.activo ? Math.max(0, ahora - inicio) : 0;
        const porcentaje = this.activo
            ? Math.min(100, Math.round((transcurridoMs / metaMs) * 100))
            : 0;

        const horasTranscurridas = transcurridoMs / 3600000;
        let etapa = `Plan: ${this.metaHoras}h de ayuno`;
        if (this.activo) {
            if (horasTranscurridas < 4) etapa = "Fase 1 · Digestión";
            else if (horasTranscurridas < 12) etapa = "Fase 2 · Bajando insulina";
            else if (horasTranscurridas < 16) etapa = "Fase 3 · Quema de grasa";
            else etapa = "Fase 4 · Autofagia 🔥";
        }

        // Las 5 marcas alrededor del anillo (inicio, 25%, 50%, 75%, fin)
        const horasMarcas = [0, 0.25, 0.5, 0.75, 1].map(factor =>
            this.formatearHora12(inicio + metaMs * factor)
        );

        const dInicio = new Date(inicio);
        const dFin = new Date(fin);
        const esMananaFin = dFin.getDate() !== dInicio.getDate();

        return {
            activo: this.activo,
            porcentaje,
            etapa,
            textoPrincipal: this.activo ? this.formatearDuracion(transcurridoMs) : "Listo",
            textoSubtitulo: this.activo
                ? `${porcentaje}% de ${this.metaHoras}h`
                : "Toca iniciar para comenzar",
            inicioInput24: this.formatearInput24(inicio),
            finInput24: this.formatearInput24(fin),
            esMananaFin,
            horasMarcas
        };
    }

    obtenerAyunosPorFecha(fechaISO) {
        const lista = this.historial
            .filter(item => item.fechaISO === fechaISO)
            .map(item => ({ ...item, enCurso: false }));

        if (this.activo && this.inicioTimestamp && this.obtenerFechaISO(this.inicioTimestamp) === fechaISO) {
            const duracionMs = Math.max(0, Date.now() - this.inicioTimestamp);
            lista.unshift({
                protocolo: `${this.metaHoras}h`,
                inicioTexto: this.formatearHora12(this.inicioTimestamp),
                duracionTexto: this.formatearDuracion(duracionMs),
                completado: false,
                enCurso: true
            });
        }
        return lista;
    }

    static desdeJSON(data) {
        if (!data) return new Ayuno();
        return new Ayuno(
            data.metaHoras || 16,
            data.inicioTimestamp || null,
            Boolean(data.activo),
            Array.isArray(data.historial) ? data.historial : []
        );
    }
}