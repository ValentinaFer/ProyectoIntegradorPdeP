export enum TaskDifficulty {
    EASY = 1,
    MEDIUM = 2,
    HARD = 3
}

export function getDifficultyString(difficulty: TaskDifficulty){
    switch (difficulty) {
        case TaskDifficulty.EASY:
            return "Facil";
        case TaskDifficulty.MEDIUM:
            return "Medio";
        case TaskDifficulty.HARD:
            return "Dificil";
        default:
            return "Fuera de rango!"
    }
}