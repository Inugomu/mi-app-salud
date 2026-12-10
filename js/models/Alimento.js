export class Alimento {
    constructor(id, nombre, porcionTexto, calorias, proteina) {
        this.id = id || crypto.randomUUID();
        this.nombre = nombre;
        this.porcionTexto = porcionTexto; // Ej: "100g", "1 unidad", "130g cocido"
        this.calorias = Number(calorias);
        this.proteina = Number(proteina);
    }

    static desdeJSON(data) {
        return new Alimento(data.id, data.nombre, data.porcionTexto, data.calorias, data.proteina);
    }
}