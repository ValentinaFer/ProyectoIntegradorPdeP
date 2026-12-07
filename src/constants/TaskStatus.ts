export enum TaskStatus {
    PENDING = 1,
    IN_PROGRESS = 2,
    DONE = 3,
    CANCELLED = 4
}

export function getStatusString(status: TaskStatus) {
    switch (status) {
        case TaskStatus.PENDING:
            return "Pendiente";
        case TaskStatus.IN_PROGRESS:
            return "En Progreso";
        case TaskStatus.DONE:
            return "Finalizada";
        case TaskStatus.CANCELLED:
            return "Cancelada";
        default:
            return "Fuera de rango!"
    }
}