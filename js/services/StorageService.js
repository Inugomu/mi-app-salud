export class StorageService {
    static guardar(clave, datos) {
        try {
            localStorage.setItem(clave, JSON.stringify(datos));
        } catch (error) {
            console.error("Error al guardar en localStorage:", error);
        }
    }

    static obtener(clave, valorPorDefecto = null) {
        try {
            const item = localStorage.getItem(clave);
            return item ? JSON.parse(item) : valorPorDefecto;
        } catch (error) {
            console.error("Error al leer localStorage:", error);
            return valorPorDefecto;
        }
    }
}