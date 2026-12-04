import type { InvalidTaskDataError } from "./InvalidTaskDataError.js";

export class MultipleTaskErrors extends Error{
    constructor(public readonly errors: InvalidTaskDataError[]){
        super("Multiples errores ocurrieron durante la validacion de los datos de la Tarea,");
        this.name = "MultipleTaskErrors";
    }
}