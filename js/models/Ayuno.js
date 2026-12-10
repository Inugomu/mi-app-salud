export class Ayuno {
    constructor(data = {}) {
        this.activo = Boolean(data.activo);
        this.metaHoras = Number(data.metaHoras) || 16;
        this.inicioTimestamp = data.inicioTimestamp ? Number(data.inicioTimestamp) : null;
        if (this.inicioTimestamp && isNaN(this.inicioTimestamp)) {
            this.inicioTimestamp = null;
            this.activo = false;
        }
        this.horaInicioPreferida = data.horaInicioPreferida || this.obtenerHoraActual24();
        this.historial = Array.isArray(data.historial) ? data.historial : [];
    }

    obtenerHoraActual24() {
        const ahora = new Date();
        const hh = String(ahora.getHours()).padStart(2, '0');
        const mm = String(ahora.getMinutes()).padStart(2, '0');
        return `${hh}:${mm}`;
    }

    parsearHora24ATimestamp(hora24) {
        if (!hora24 || !hora24.includes(':')) return Date.now();
        const [hh, mm] = hora24.split(':').map(Number);
        const ahora = new Date();
        const candidato = new Date(
            ahora.getFullYear(),
            ahora.getMonth(),
            ahora.getDate(),
            hh || 0,
            mm || 0,
            0,
            0
        );
        // Si la hora elegida es más de 10 minutos en el futuro, asumimos que empezó ayer
        if (candidato.getTime() - ahora.getTime() > 10 * 60 * 1000) {
            candidato.setDate(candidato.getDate() - 1);
        }
        return candidato.getTime();
    }

    iniciar(horaInput24 = null) {
        if (horaInput24) {
            this.horaInicioPreferida = horaInput24;
            this.inicioTimestamp = this.parsearHora24ATimestamp(horaInput24);
        } else {
            this.horaInicioPreferida = this.obtenerHoraActual24();
            this.inicioTimestamp = Date.now();
        }
        this.activo = true;
    }

    terminar() {
        if (!this.activo || !this.inicioTimestamp) {
            this.activo = false;
            return;
        }
        const ahora = Date.now();
        const diffMs = Math.max(0, ahora - this.inicioTimestamp);
        const horasReales = Number((diffMs / (1000 * 60 * 60)).toFixed(2));
        const inicioDate = new Date(this.inicioTimestamp);

        const y = inicioDate.getFullYear();
        const m = String(inicioDate.getMonth() + 1).padStart(2, '0');
        const d = String(inicioDate.getDate()).padStart(2, '0');

        const hrs = Math.floor(diffMs / 3600000);
        const mins = Math.floor((diffMs % 3600000) / 60000);

        this.historial.unshift({
            id: 'ayuno_' + ahora,
            fechaISO: `${y}-${m}-${d}`,
            protocolo: `${this.metaHoras}:${24 - this.metaHoras}`,
            inicioTexto: inicioDate.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' }),
            duracionTexto: `${hrs}h ${mins}m`,
            horasReales,
            completado: horasReales >= this.metaHoras
        });

        this.activo = false;
        this.inicioTimestamp = null;
    }

    cambiarMetaHoras(nuevaMeta) {
        this.metaHoras = Number(nuevaMeta) || 16;
    }

    establecerHoraInicio(hora24) {
        if (!hora24) return;
        this.horaInicioPreferida = hora24;
        if (this.activo) {
            this.inicioTimestamp = this.parsearHora24ATimestamp(hora24);
        }
    }

    establecerHoraFin(horaFin24) {
        if (!horaFin24 || !horaFin24.includes(':')) return;
        const [hhFin, mmFin] = horaFin24.split(':').map(Number);
        const finDate = new Date();
        finDate.setHours(hhFin || 0, mmFin || 0, 0, 0);
        const inicioDate = new Date(finDate.getTime() - this.metaHoras * 3600000);
        const hhIni = String(inicioDate.getHours()).padStart(2, '0');
        const mmIni = String(inicioDate.getMinutes()).padStart(2, '0');
        this.establecerHoraInicio(`${hhIni}:${mmIni}`);
    }

    formatearAMPM(dateObj) {
        return dateObj.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    }

    obtenerEtapaMetabolica(horasTranscurridas) {
        if (horasTranscurridas < 4) return 'Digestión y glucosa estable';
        if (horasTranscurridas < 12) return 'Bajando insulina · Quema inicial';
        if (horasTranscurridas < 16) return 'Cetosis ligera · Quema de grasa 🔥';
        return 'Autofagia y renovación celular ✨';
    }

    obtenerProgreso() {
        const metaMs = this.metaHoras * 3600000;
        let baseInicioMs;

        if (this.activo && this.inicioTimestamp) {
            baseInicioMs = this.inicioTimestamp;
        } else {
            const [hh, mm] = (this.horaInicioPreferida || '20:00').split(':').map(Number);
            const d = new Date();
            d.setHours(hh || 20, mm || 0, 0, 0);
            baseInicioMs = d.getTime();
        }

        const finMs = baseInicioMs + metaMs;
        const inicioDate = new Date(baseInicioMs);
        const finDate = new Date(finMs);

        const inicioInput24 = `${String(inicioDate.getHours()).padStart(2, '0')}:${String(inicioDate.getMinutes()).padStart(2, '0')}`;
        const finInput24 = `${String(finDate.getHours()).padStart(2, '0')}:${String(finDate.getMinutes()).padStart(2, '0')}`;
        const esMananaFin = finDate.getDate() !== inicioDate.getDate();

        const horasMarcas = [0, 0.25, 0.5, 0.75, 1].map(frac =>
            this.formatearAMPM(new Date(baseInicioMs + metaMs * frac))
        );

        if (!this.activo || !this.inicioTimestamp) {
            return {
                activo: false,
                porcentaje: 0,
                textoPrincipal: 'Listo',
                textoSubtitulo: 'Toca iniciar para comenzar',
                etapa: `Plan: ${this.metaHoras}h de ayuno`,
                inicioInput24,
                finInput24,
                esMananaFin,
                horasMarcas
            };
        }

        const ahora = Date.now();
        const transcurridoMs = Math.max(0, ahora - this.inicioTimestamp);
        const horasDecimales = transcurridoMs / 3600000;
        const porcentaje = Math.min(100, Math.round((transcurridoMs / metaMs) * 100));

        const hrs = Math.floor(transcurridoMs / 3600000);
        const mins = Math.floor((transcurridoMs % 3600000) / 60000);
        const segs = Math.floor((transcurridoMs % 60000) / 1000);

        const textoPrincipal = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(segs).padStart(2, '0')}`;
        const restanteMs = Math.max(0, metaMs - transcurridoMs);
        const remHrs = Math.floor(restanteMs / 3600000);
        const remMins = Math.floor((restanteMs % 3600000) / 60000);

        const textoSubtitulo = restanteMs > 0
            ? `${porcentaje}% · Faltan ${remHrs}h ${remMins}m`
            : `¡Meta de ${this.metaHoras}h cumplida! (${porcentaje}%)`;

        return {
            activo: true,
            porcentaje,
            textoPrincipal,
            textoSubtitulo,
            etapa: this.obtenerEtapaMetabolica(horasDecimales),
            inicioInput24,
            finInput24,
            esMananaFin,
            horasMarcas
        };
    }

    obtenerAyunosPorFecha(fechaISO) {
        const lista = this.historial
            .filter(a => a.fechaISO === fechaISO)
            .map(a => ({ ...a, enCurso: false }));

        if (this.activo && this.inicioTimestamp) {
            const d = new Date(this.inicioTimestamp);
            const hoyISO = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            if (hoyISO === fechaISO) {
                const prog = this.obtenerProgreso();
                lista.unshift({
                    protocolo: `${this.metaHoras}:${24 - this.metaHoras}`,
                    inicioTexto: d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' }),
                    duracionTexto: prog.textoPrincipal,
                    completado: prog.porcentaje >= 100,
                    enCurso: true
                });
            }
        }
        return lista;
    }

    static desdeJSON(data) {
        return new Ayuno(data || {});
    }
}