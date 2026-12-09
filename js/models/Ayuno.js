export class Ayuno {
    constructor(metaHoras = 16, inicioTimestamp = null, activo = false) {
        this.metaHoras = metaHoras;
        this.inicioTimestamp = inicioTimestamp;
        this.activo = activo;
    }

    iniciar(fechaPersonalizada = null) {
        this.inicioTimestamp = fechaPersonalizada ? new Date(fechaPersonalizada).getTime() : Date.now();
        this.activo = true;
    }

    terminar() {
        const resumen = this.obtenerProgreso();
        this.activo = false;
        this.inicioTimestamp = null;
        return resumen; // Devuelve cuánto duró para guardarlo en historial luego
    }

    editarInicio(nuevaFechaISO) {
        if (!this.activo) return;
        this.inicioTimestamp = new Date(nuevaFechaISO).getTime();
    }

    obtenerProgreso() {
        if (!this.activo || !this.inicioTimestamp) {
            return {
                segundosTranscurridos: 0,
                porcentaje: 0,
                metaCumplida: false,
                textoTiempo: "00:00:00"
            };
        }

        const ahora = Date.now();
        const diffMs = Math.max(0, ahora - this.inicioTimestamp);
        const segundosTotales = Math.floor(diffMs / 1000);
        const metaSegundos = this.metaHoras * 3600;

        const horas = Math.floor(segundosTotales / 3600);
        const minutos = Math.floor((segundosTotales % 3600) / 60);
        const segundos = segundosTotales % 60;

        const formato = (num) => String(num).padStart(2, '0');
        const porcentaje = Math.min(100, Math.round((segundosTotales / metaSegundos) * 100));

        return {
            segundosTranscurridos: segundosTotales,
            porcentaje,
            metaCumplida: segundosTotales >= metaSegundos,
            textoTiempo: `${formato(horas)}:${formato(minutos)}:${formato(segundos)}`
        };
    }

    // Reconstruye una instancia de Ayuno desde un objeto plano guardado en JSON
    static desdeJSON(data) {
        if (!data) return new Ayuno();
        return new Ayuno(data.metaHoras, data.inicioTimestamp, data.activo);
    }
}