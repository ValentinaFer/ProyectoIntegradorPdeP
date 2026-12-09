import { ValidationResult } from "../constants/ValidationResult.js";
import { InvalidTaskDataError } from "../exceptions/InvalidTaskDataError.js";
import { MultipleTaskErrors } from "../exceptions/MultipleTaskErrors.js";
import { createTask, type Task, type TaskDraft } from "../model/Task.js";
import { isValidDateString, isValidDifficulty, isValidStatus, validateDescription, validateTitle } from "../validations/TaskValidation.js";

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
 * returns a shallow copy of the array of Tasks.
 */
export function getAllTasks() {
    return [...tasks];
}

/**
 * Looks for the task by the id and applies the changes from the draft. Validates the draft fields before applying the changes to the task with the matching ID. 
 * @param taskChanges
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