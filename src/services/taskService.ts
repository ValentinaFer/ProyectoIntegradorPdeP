import { TaskDifficulty } from "../constants/TaskDifficulty.js";
import { TaskStatus } from "../constants/TaskStatus.js";
import { ValidationResult } from "../constants/ValidationResult.js";
import { InvalidTaskDataError } from "../exceptions/InvalidTaskDataError.js";
import { MultipleTaskErrors } from "../exceptions/MultipleTaskErrors.js";
import { createTask, type Task, type TaskDraft } from "../model/Task.js";
import { isValidDateString, isValidDifficulty, isValidStatus, validateDescription, validateTitle } from "../validations/TaskValidation.js";
import { searchTasksByDifficulty, searchTasksByStatus, sortTasksByTitle } from "./TaskQueries.js";

let tasks: Task[] = [];

/**
 * Creates the new Task with the data received and adds it to the collection if possible.
 * @param task - The draft with the data of the new Task.
 * @returns the Task created with it's appropiate ID and creationDate.
 * @throws a {@link MultipleTaskErrors} containing the different errors if some occurred.
 */
export function addNewTask(task: TaskDraft): Task {
    const newTask = createTask(task);
    tasks.push(newTask);
    return newTask;
}
/**
 * returns a shallow copy of the array of Tasks sorted by title.
 */
export function getAllTasks() {
    return sortTasksByTitle(tasks);
}

/**
 * Looks for the task by the id and applies the changes from the draft. Validates the draft fields before applying the changes to the task with the matching ID. 
 * @param taskChanges
 * @returns the Task edited, or null if it wasn't found.
 * @throws a {@link MultipleTaskErrors} with the errors found in the draft if it had some invalid values. 
 */
export function editTask(taskChanges: TaskDraft, id: string): Task | null{
    const task: Task | undefined = tasks.find(task => task.id === id);

    if (!task) return null;

    const multipleErrors = [];
    const titleValidation = validateTitle(taskChanges.title);
    if (titleValidation !== ValidationResult.VALID) {
        multipleErrors.push(new InvalidTaskDataError("Titulo", titleValidation));
    }
    const descValidation = validateDescription(taskChanges.description);
    if (descValidation !== ValidationResult.VALID) {
        multipleErrors.push(new InvalidTaskDataError("Descripcion", descValidation));
    }
    if (!isValidStatus(taskChanges.status)) {
        multipleErrors.push(new InvalidTaskDataError("Estado", ValidationResult.NON_VALID));
    }
    if (!isValidDifficulty(taskChanges.difficulty)) {
        multipleErrors.push(new InvalidTaskDataError("Dificultad", ValidationResult.NON_VALID));
    }
    if (taskChanges.dueDate) {
        if (!isValidDateString(taskChanges.dueDate)) {
            multipleErrors.push(new InvalidTaskDataError("Fecha de Vencimiento", ValidationResult.NON_VALID));
        }
    }

    if (multipleErrors.length !== 0) {
        throw new MultipleTaskErrors(multipleErrors);
    }

    if (task.title.toLowerCase().localeCompare(taskChanges.title.toLowerCase()) !== 0){
        task.changeTitle(taskChanges.title);
    }
    if (task.description.toLowerCase().localeCompare(taskChanges.description.toLowerCase()) !== 0){
        task.changeDescription(taskChanges.description);
    }
    if (task.status !== taskChanges.status){
        task.changeStatus(taskChanges.status);
    }
    if (task.difficulty !== taskChanges.difficulty){
        task.changeDifficulty(taskChanges.difficulty);
    }
    if (task.dueDate??"".localeCompare(taskChanges.dueDate??"") !== 0){
        task.changeDueDate(taskChanges.dueDate);
    }
    return task;
}

/**
 * deletes a task with the matching ID from the array.
 * @param taskId - The UUID id of the task to delete.
 * @returns the removed Task, or null if it wasn't found.
 */
export function deleteTask(taskId:string): Task | null{
    const index = tasks.findIndex(task => task.id === taskId);
    if (index === -1){
        return null;
    }
    return tasks.splice(index,1)[0] ?? null;
}

export function getStatistics(){
    const total = tasks.length;
    const totalPending = searchTasksByStatus(tasks, TaskStatus.PENDING).length;
    const totalInProgress = searchTasksByStatus(tasks, TaskStatus.IN_PROGRESS).length;
    const totalDone = searchTasksByStatus(tasks, TaskStatus.DONE).length;
    const totalCancelled = searchTasksByStatus(tasks, TaskStatus.CANCELLED).length;

    const totalEasy = searchTasksByDifficulty(tasks, TaskDifficulty.EASY).length;
    const totalMedium = searchTasksByDifficulty(tasks, TaskDifficulty.MEDIUM).length;
    const totalHard = searchTasksByDifficulty(tasks, TaskDifficulty.HARD).length;

    return {
        total: total,
        byStatus: {
            pending:{ count:totalPending, percentage: total ? (totalPending/total*100) : 0},
            in_progress:{ count: totalInProgress, percentage: total ? (totalInProgress/total*100) : 0},
            done:{ count: totalDone, percentage: total ? (totalDone/total*100) : 0},
            cancelled:{ count: totalCancelled, percentage: total ? (totalCancelled/total*100) : 0}
        },
        byDifficulty:{
            easy:{ count: totalEasy, percentage: total ? (totalEasy/total*100) : 0},
            medium:{ count: totalMedium, percentage: total ? (totalMedium/total*100) : 0},
            hard:{ count: totalHard, percentage: total ? (totalHard/total*100) : 0}
        }
    }
}