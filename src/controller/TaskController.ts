import { TaskDifficulty } from "../constants/TaskDifficulty.js";
import { TaskStatus } from "../constants/TaskStatus.js";
import { ValidationResult } from "../constants/ValidationResult.js";
import { MultipleTaskErrors } from "../exceptions/MultipleTaskErrors.js";
import { askDescription, askDifficulty, askFieldToModify, askNewDueDate, askStatus, askTitle, confirmAction, showMainMenu, showMessage, showTask } from "../interface/TaskInterface.js";
import type { Task, TaskDraft } from "../model/Task.js";
import { addNewTask } from "../services/taskService.js";
import { validateTitle } from "../validations/TaskValidation.js";

export function startApp() {
    while (true) {
        const option: string = showMainMenu();
        switch (option) {
            case "1":
                const taskDraft = collectTaskDraft();
                if (taskDraft){
                    try {
                        const newTask = addNewTask(taskDraft)
                        if (newTask){
                            showMessage("[Exito!]. La Nueva Tarea fue creada con exito!", "success");
                        }
                    } catch(exception){
                        if (exception instanceof MultipleTaskErrors){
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
            case "2":

                break;
            case "3":

                break;
            case "4":

                break;
            case "0":
                if (confirmAction("Salir de el programa.")) return;
                break;
            default:
                showMessage("[UY!]. Debe ingresar una opcion valida del menu.", "warning");
                break;
        }
    }
}

function askSearchingCriteria(){
    
}

function collectTaskDraft(task?:Task): TaskDraft | null{
    let option:string;
    let taskDraft:TaskDraft;
    if (!task){
        task = {description:"", status:TaskStatus.PENDING, difficulty:TaskDifficulty.EASY} as Task;
    }
    taskDraft = {...task};
    while (true){
        showTask(taskDraft);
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
                if (validateTitle(taskDraft.title) !== ValidationResult.VALID){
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

