import type { TaskDifficulty } from "../constants/TaskDifficulty.js";
import { TaskStatus } from "../constants/TaskStatus.js";
import type { Task } from "../model/Task.js";

/**
 * returns a new list of tasks where the title includes the string passed to query with.
 * @param tasks - The list of Tasks from which to filter.
 * @param query - The title to filter by.
 * @returns a new array of tasks with the matching tasks.
 */
export function searchTasksByTitle(tasks:Task[], query:string): Task[]{
    const queryNorm = query.toLowerCase();
    return tasks.filter(task => task.title.toLowerCase().includes(queryNorm));
}

/**
 * returns a new list of tasks where the Status matches the one passed to query with.
 * @param tasks - The list of Tasks from which to filter.
 * @param query - The status to filter by.
 * @returns a new array of tasks with the matching tasks.
 */
export function searchTasksByStatus(tasks:Task[], query:TaskStatus): Task[]{
    return tasks.filter(task => task.status === query);
}

/**
 * returns a new list of tasks where the Difficulty matches the one passed to query with.
 * @param tasks - The list of Tasks from which to filter.
 * @param query - The Difficulty to filter by.
 * @returns a new array of tasks with the matching tasks.
 */
export function searchTasksByDifficulty(tasks:Task[], query:TaskDifficulty): Task[]{
    return tasks.filter(task => task.difficulty === query);;
}

/**
 * returns a new list of tasks where each Task is past the passed date to compare with.
 * @param tasks - The list of Tasks from which to filter.
 * @param date - The date to compare with.
 * @returns a new List of Tasks overdue based on the passed date.
 */
export function searchTasksbyOverDue(tasks:Task[], date:Date):Task[]{
    const dateString = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
    return tasks.filter(task => task.dueDate != null && task.dueDate < dateString);
}

/**
 * returns a list of tasks where each Task is part the passed date to compare with, and are Pending or In progress.
 * @param tasks - The list of Tasks from which to filter.
 * @param date - The date to compare with.
 * @returns a new List of Tasks overdue based on the passed date and status.
 */
export function getPendingOverDueTasks(tasks:Task[], date:Date){
    return searchTasksbyOverDue(tasks, date).filter(task => task.status === TaskStatus.PENDING || task.status === TaskStatus.IN_PROGRESS);
};

//SORTING

/**
 * returns a new list of the passed tasks sorted by title in A-Z order
 * @param tasks - The list of Tasks from which to sort from.
 * @returns a new array which the tasks sorted accordingly.
 */
export function sortTasksByTitle(tasks:Task[]):Task[]{
    return [...tasks].sort((a,b) => a.title.toLowerCase().localeCompare(b.title.toLowerCase()));
}

/**
 * returns a new list of the passed tasks sorted by DueDate in ascending order
 * @param tasks - The list of Tasks from which to sort from.
 * @returns a new array which the tasks sorted accordingly.
 */
export function sortTasksByDueDate(tasks:Task[]):Task[]{
    return [...tasks].sort(compareDueDate);
}

function compareDueDate(a:Task,b:Task){
    if (!a.dueDate && !b.dueDate){
        return 0;
    } else if (!a.dueDate && b.dueDate){
        return 1;
    } else if (a.dueDate && !b.dueDate){
        return -1;
    } else {
        return new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime();
    }
}

/**
 * returns a new list of the passed tasks sorted by CreationDate in newer-older order
 * @param tasks - The list of Tasks from which to sort from.
 * @returns a new array which the tasks sorted accordingly.
 */
export function sortTasksByCreationDate(tasks:Task[]):Task[]{
    return [...tasks].sort((a,b) => b.creationDate.getTime() - a.creationDate.getTime());
}

/**
 * returns a new list of the passed tasks sorted by Difficulty in easy-hard order
 * @param tasks - The list of Tasks from which to sort from.
 * @returns a new array which the tasks sorted accordingly.
 */
export function sortTasksByDifficulty(tasks:Task[]):Task[]{
    return [...tasks].sort((a,b) => a.difficulty - b.difficulty);
}

/**
 * returns a new list of the passed tasks sorted by status in Pending to Cancelada order
 * @param tasks - The list of Tasks from which to sort from.
 * @returns a new array which the tasks sorted accordingly.
 */
export function sortTasksByStatus(tasks:Task[]):Task[]{
    return [...tasks].sort((a,b) => a.status - b.status);
}