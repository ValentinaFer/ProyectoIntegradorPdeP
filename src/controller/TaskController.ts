import { TaskDifficulty } from "../constants/TaskDifficulty.js";
import { TaskStatus } from "../constants/TaskStatus.js";
import { ValidationResult } from "../constants/ValidationResult.js";
import { MultipleTaskErrors } from "../exceptions/MultipleTaskErrors.js";
import { askDescription, askDifficulty, askFieldToModify, askNewDueDate, askStatus, askTitle, askTitleForSearching, confirmAction, getFilteringCriteria, getListingTasksMenuOption, getSortingCriteria, showAndSelectTask, showMainMenu, showMessage, showStatistics, showTask } from "../interface/TaskInterface.js";
import type { Task, TaskDisplayData, TaskDraft } from "../model/Task.js";
import { getPendingOverDueTasks, searchTasksByDifficulty, searchTasksByStatus, searchTasksByTitle, sortTasksByCreationDate, sortTasksByDifficulty, sortTasksByDueDate, sortTasksByStatus, sortTasksByTitle } from "../services/TaskQueries.js";
import { addNewTask, deleteTask, editTask, getAllTasks, getStatistics } from "../services/taskService.js";
import { validateTitle } from "../validations/TaskValidation.js";

export function startApp() {
    while (true) {
        const allTasks = getAllTasks();
        const option: string = showMainMenu();
        switch (option) {
            case "1": //Crear
                const taskDraft = collectTaskDraft();
                if (taskDraft) {
                    try {
                        addNewTask(taskDraft);
                        showMessage("[Exito!]. La Nueva Tarea fue creada con exito!", "success");
                    } catch (exception) {
                        if (exception instanceof MultipleTaskErrors) {
                            showMessage("[UY!]. Ocurrio algo mientras se intentaba crear la tarea;", "error");
                            exception.errors.forEach(validationError => {
                                showMessage(`Campo: ${validationError.field}, error: ${validationError.reason}`, "error");
                            })
                        } else {
                            showMessage("[UY!]. Ocurrio algo INESPERADO mientras se intentaba crear la tarea;", "error");
                        }
                    };
                }
                break;
            case "2": //Editar
                if (allTasks.length === 0) {
                    showMessage("[!]. No hay tareas aun!", "info");
                } else {
                    const taskSelected = searchAndSelectTaskByTitle(allTasks);
                    if (taskSelected !== null) {
                        const taskChanges = collectTaskDraft(taskSelected);
                        if (taskChanges) {
                            try {
                                if (editTask(taskChanges, taskSelected.id)) {
                                    showMessage("[Exito!]. La Tarea fue editada con exito!", "success");
                                } else {
                                    showMessage("[UY!]. La Tarea no fue encontrada!", "error");
                                }
                            } catch (exception) {
                                if (exception instanceof MultipleTaskErrors) {
                                    showMessage("[UY!]. Ocurrio algo mientras se intentaba editar la tarea;", "error");
                                    exception.errors.forEach(validationError => {
                                        showMessage(`Campo: ${validationError.field}, error: ${validationError.reason}`, "error");
                                    })
                                } else {
                                    showMessage("[UY!]. Ocurrio algo INESPERADO mientras se intentaba editar la tarea;", "error");
                                }
                            };
                        }
                    }
                }
                break;
            case "3": //Eliminar
                if (allTasks.length === 0) {
                    showMessage("[!]. No hay tareas aun!", "info");
                } else {
                    const taskSelected = searchAndSelectTaskByTitle(allTasks);
                    if (taskSelected !== null && confirmAction(`Eliminacion de Tarea con titulo: ${taskSelected.title}.`)) {
                        if (deleteTask(taskSelected.id)) {
                            showMessage("[Exito!]. Tarea eliminada con Exito!", "success");
                        } else {
                            showMessage("[Error]. La tarea no fue encontrada para eliminar!", "error");
                        }
                    }
                }
                break;
            case "4": //Listar
                if (allTasks.length === 0) {
                    showMessage("[!]. No hay tareas aun!", "info");
                } else {
                    openTasksListingMenu();
                }
                break;
            case "5":
                showStatistics(getStatistics());
                break;
            case "0": //Salir
                if (confirmAction("Salir de el programa.")) return;
                break;
            default:
                showMessage("[UY!]. Debe ingresar una opcion valida del menu.", "warning");
                break;
        }
    }
}

function openTasksListingMenu() {
    while (true) {
        let tasks = getAllTasks();
        const option = getListingTasksMenuOption();
        switch (option) {
            case "1": //All
                if (tasks.length === 0) {
                    showMessage("[!]. No hay tareas aun!", "info");
                } else {
                    const task = showAndSelectTask(tasks);
                    if (task) {
                        showTask(task);
                    }
                }
                break;
            case "2": //Filter
                if (tasks.length === 0) {
                    showMessage("[!]. No hay tareas aun!", "info");
                } else {
                    let tasksFiltered = filterTasks(tasks);
                    if (tasksFiltered) {
                        if (tasksFiltered.length === 0) {
                            showMessage("[!]. No hay coincidencias.", "info");
                        } else {
                            let task = showAndSelectTask(tasksFiltered);
                            if (task) {
                                showTask(task);
                            }
                        }
                    }
                }
                break;
            case "3": //Order
                if (tasks.length === 0) {
                    showMessage("[!]. No hay tareas aun!", "info");
                } else {
                    let tasksOrdered = sortTasks(tasks);
                    if (tasksOrdered) {
                        let task = showAndSelectTask(tasksOrdered);
                        if (task) {
                            showTask(task);
                        }
                    }
                }
                break;
            case "4":
                if (tasks.length === 0) {
                    showMessage("[!]. No hay tareas aun!", "info");
                } else {
                    let task = searchAndSelectTaskByTitle(tasks);
                    if (task) {
                        showTask(task);
                    }
                }
                break;
            case "0":
                return;
            default:
                showMessage("[UY!]. Debe ingresar una opcion valida del menu.", "warning");
                break;
        }
    }
}

function sortTasks(tasks: Task[]): Task[] | null {
    while (true) {
        const criteria = getSortingCriteria();
        switch (criteria) {
            case "1":
                return sortTasksByTitle(tasks);
            case "2":
                return sortTasksByDueDate(tasks);
            case "3":
                return sortTasksByCreationDate(tasks);
            case "4":
                return sortTasksByDifficulty(tasks);
            case "5":
                return sortTasksByStatus(tasks);
            case "0":
                return null;
            default:
                showMessage("[UY!]. Debe ingresar una opcion valida del menu.", "warning");
        }
    }
}

function filterTasks(tasks: Task[]): Task[] | null {
    while (true) {
        const criteria = getFilteringCriteria()
        switch (criteria) {
            case "1":
                return searchTasksByStatus(tasks, askStatus());
            case "2":
                return searchTasksByDifficulty(tasks, askDifficulty());
            case "3":
                return getPendingOverDueTasks(tasks, new Date());
            case "0":
                return null;
            default:
                showMessage("[UY!]. Debe ingresar una opcion valida del menu.", "warning");
        }
    }
}

/**
 * Returns a task selected from the filtered array of tasks passed by parameters, filtered by a title asked to the user.
 * @param tasks - The initial list of tasks from which to filter from and then select a task from.
 * @returns a Task selected, or null if choosing to cancel and go back.
 */
function searchAndSelectTaskByTitle(tasks: Task[]): Task | null {
    const title = askTitleForSearching();
    if (title === null) {
        return null;
    }
    const tasksFiltered = searchTasksByTitle(tasks, title);
    if (tasksFiltered.length <= 0) {
        showMessage("[!]. No hubieron coincidencias", "info");
        return null;
    }

    return showAndSelectTask(tasksFiltered);
}

/**
 * Returns changes applied into a "dummy" task(a draft) and returns it or returns null if choosing to cancel.
 * @param task - an Optional task with information of an existing task to modify from, if left empty it assumes it's a new task creation, otherwise editing an existing one.
 * @returns a {@link TaskDraft} with the changes the user wants to make on the Task, or {null} if wishing to cancel the operation.
 */
function collectTaskDraft(task?: Task): TaskDraft | null {
    let option: string;
    let taskDraft: TaskDraft = {title : "", description: "", dueDate: null, status: TaskStatus.PENDING, difficulty: TaskDifficulty.EASY};

    if (task){
        taskDraft = { title: task.title, description: task.description, status: task.status, difficulty: task.difficulty, dueDate: task.dueDate };
    }
    while (true) {
        const taskDisplayData: TaskDisplayData = {
            ...taskDraft,
            ...(task && {id:task.id, creationDate: task.creationDate, lastEditedDate: task.lastEditedDate}) //uses short-circuit evaluation(it will produce the {} and spread it only if task evaluates to true(otherwise undefined ofc))
        };
        showTask(taskDisplayData);
        option = askFieldToModify();
        switch (option.toLowerCase()) {
            case "1":
                taskDraft.title = askTitle();
                break;
            case "2":
                taskDraft.description = askDescription();
                break;
            case "3":
                taskDraft.status = askStatus();
                break;
            case "4":
                taskDraft.difficulty = askDifficulty();
                break;
            case "5":
                taskDraft.dueDate = askNewDueDate(taskDraft.dueDate);
                break;
            case "g":
                if (validateTitle(taskDraft.title) !== ValidationResult.VALID) {
                    showMessage("[UY!]. Debe ingresar un titulo.", "warning");
                } else {
                    return taskDraft;
                }
                break;
            case "c":
                return null;
            default:
                showMessage("[UY!]. Debe ingresar una opcion valida del menu.", "warning");
                break;
        }
    }
}


