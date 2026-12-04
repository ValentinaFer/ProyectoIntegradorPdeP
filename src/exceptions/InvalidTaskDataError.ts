import type { ValidationResult } from "../constants/ValidationResult.js";

export class InvalidTaskDataError extends Error {
    constructor(
        public readonly field: string,
        public readonly reason: ValidationResult
    ) {
        super(`Dato de Tarea invalido: ${field}`);
        this.name = "InvalidTaskDataError";
    }
}