export enum TaskDifficulty {
    EASY = 1,
    MEDIUM = 2,
    HARD = 3
}

/**
 * Displays the difficulty in stars emoji format, or ASCII format if told otherwise.
 * @param difficulty - The Diffficulty to display.
 * @param stars - True for displaying in stars format(default), false for ASCII characters instead.
 */
export function getDifficultyString(difficulty: TaskDifficulty, stars:boolean = true){
    switch (difficulty) {
        case TaskDifficulty.EASY:
            return stars?"⭐":"*";
        case TaskDifficulty.MEDIUM:
            return stars?"⭐⭐":"**";
        case TaskDifficulty.HARD:
            return stars?"⭐⭐⭐":"***";
        default:
            return "Fuera de rango!"
    }
}