import { createTask, type Task, type TaskDraft } from "../model/Task.js";

const tasks:Task[] = [];

/**
 * Creates the new Task with the data received and adds it to the collection if possible.
 * @param task - The draft with the data of the new Task.
 * @returns the Task created with it's appropiate ID and creationDate.
 * @throws a {@link MultipleTaskErrors} containing the different errors if some occurred.
 */
export function addNewTask(task:TaskDraft):Task{
    const newTask = createTask(task);
    tasks.push(newTask);
    return newTask;
}
/**
 * returns a shallow copy of the array of Tasks.
 */
export function getAllTasks(){
    return [...tasks];
}