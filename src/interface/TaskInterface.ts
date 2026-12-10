import PromptSync from "prompt-sync";
import type { Task, TaskDisplayData, TaskDraft } from "../model/Task.js";
import { getStatusString, TaskStatus } from "../constants/TaskStatus.js";
import { getDifficultyString, TaskDifficulty } from "../constants/TaskDifficulty.js";
import { isValidDay, isValidDifficulty, isValidMonth, isValidStatus, isValidYear, validateDescription, validateTitle } from "../validations/TaskValidation.js";
import { ValidationResult } from "../constants/ValidationResult.js";
const prompt = PromptSync({ sigint: true });

/**
 * Shows the main menu options and returns the user's input. Does not validate input.
 * 
 * Options in the menu:
 * 
 * 0. Salir 
 * 1. Crear una nueva Tarea;
 * 2. Editar una Tarea;
 * 3. Eliminar una Tarea;
 * 4. Listar las Tareas;
 * 5. Ver estadisticas;
 */
export function showMainMenu() {
    console.log("================================");
    console.log("=[SISTEMA DE GESTION DE TAREAS]=");
    console.log("    ===[MENU PRINCIPAL]===");
    console.log("[1]. Crear una nueva Tarea;");
    console.log("[2]. Editar una Tarea;");
    console.log("[3]. Eliminar una Tarea;");
    console.log("[4]. Listar las Tarea;");
    console.log("[5]. Ver estadisticas;");
    console.log("[0]. Salir");
    console.log("===============================");
    return prompt("Seleccione una opcion: >").trim();
}

/**
 * Asks the user if they are sure they want to continue with the action specified.
 * 
 * The message shown to the user will look like: "Esta seguro que desea continuar con: {action}?".
 * @param action - The string message to specify the action to ask confirmation about.
 * @return boolean - True if the user confirms they are sure, false otherwise. 
 */
export function confirmAction(action: string): boolean {
    let ans: string;
    while (true) {
        console.log(`Esta seguro que desea continuar con: ${action}?`);
        ans = prompt("S/N >").trim().toLowerCase();
        if (ans === "s" || ans === "si") {
            return true;
        } else if (ans === "n" || ans === "no") {
            return false;
        } else {
            showMessage("[UY!]. Debe ingresar una opcion valida.", "warning");
        }
    }
}

/**
 * Shows the message received in a specific color depending on the kind of message.
 * @param msg - The string message to log out.
 * @param type - The string specifying the type of message, which will change the color of it(Green for "success" | Red for "error" | Yellow for "warning" | Cyan for "info" and default value).
 */
export function showMessage(msg: string, type?: "success" | "error" | "warning" | "info"): void {
    let color: string;
    switch (type) {
        case "success":
            color = "\x1b[32m";
            break;
        case "error":
            color = "\x1b[31m";
            break;
        case "warning":
            color = "\x1b[33m";
            break;
        default:
            color = "\x1b[36m"
    }
    console.log(`${color}${msg}\x1b[0m`);
}

/**
 * Shows the user the possible fields to modify of a tasks and returns the user's input. Does not validate input.
 * 
 * Options in the menu:
 * 
 * 1. Titulo;
 * 2. Descripcion;
 * 3. Estado;
 * 4. Dificultad;
 * 5. Fecha de vencimiento;
 * G. GUARDAR;
 * C. CANCELAR.
 * 
 * @returns string - User's input.
 */
export function askFieldToModify(): string {
    
    console.log("=====================");
    console.log("===[MENU EDICION DE TAREA]===");
    console.log("[1]. titulo;");
    console.log("[2]. Descripcion;");
    console.log("[3]. Estado;");
    console.log("[4]. Dificultad;");
    console.log("[5]. Fecha de vencimiento;");
    console.log("[G]. GUARDAR;");
    console.log("[C]. CANCELAR.");
    return prompt("Ingrese una opcion>").trim();
}

/**
 * Displays the Task's data, if a field is missing it will simply say "Sin ...".
 */
export function showTask(task: TaskDisplayData) {
    
    console.log("=====================");
    console.log("  DATOS DE LA TAREA  ");
    console.log("=====================");
    console.log(`ID: ${task.id ? task.id : "Sin ID"};`);
    console.log(`Titulo: ${task.title ? task.title : "Sin Titulo"};`);
    console.log(`Descripcion: ${task.description ? task.description : "Sin Descripcion"};`);
    console.log(`Estado: ${getStatusString(task.status)};`);
    console.log(`Dificil: ${getDifficultyString(task.difficulty)};`);
    console.log(`Fecha de Vencimiento: ${task.dueDate ? task.dueDate : "Sin fecha de Vencimiento"};`);

    console.log(`Fecha de Creacion: ${task.creationDate ? task.creationDate : "Sin fecha de Creacion"};`);

    console.log(`Fecha de Ultima edicion: ${task.lastEditedDate ? task.lastEditedDate : "Sin fecha de Ultima edicion"};`);
}

/**
 * Asks the user for the new title and validates it before returning it. Based on the corresponding {@link TaskValidation} methods.
 * @returns the String with the new title, already validated.
 */
export function askTitle(): string {
    let title, titleState;
    while (true) {
        title = prompt("Ingrese el nuevo titulo de la tarea: >");
        titleState = validateTitle(title);
        if (titleState === ValidationResult.TOO_LONG) {
            showMessage("[UY!] El titulo no puede superar los 100 caracteres de maximo.", "warning");
        } else if (titleState === ValidationResult.EMPTY) {
            showMessage("[UY!] El titulo no puede estar vacio.", "warning");
        } else {
            return title;
        }
    }
}

/**
 * Asks the user for the new description and validates it before returning it. Based on the corresponding {@link TaskValidation} methods.
 * @returns the String with the new description, already validated.
 */
export function askDescription(): string {
    let description, descState;
    while (true) {
        description = prompt("Ingrese la nueva descripcion de la tarea: >");
        descState = validateDescription(description);
        if (descState === ValidationResult.TOO_LONG) {
            showMessage("[UY!] La descripcion no puede superar los 500 caracteres de maximo.", "warning");
        } else {
            return (description.trim() === "") ? "" : description;
        }
    }
}

/**
 * Asks the user for the new status and validates it before returning it. Based on the corresponding {@link TaskStatus} enum.
 * @returns the Number with the new status selected, already validated.
 */
export function askStatus(): TaskStatus {
    let status, statusNum;
    while (true) {
        console.log("[1]. Pendiente;");
        console.log("[2]. En proceso;");
        console.log("[3]. Finalizada;");
        console.log("[4]. Cancelada;");
        status = prompt("Ingrese Estado: >").trim();
        statusNum = Number.parseInt(status);
        if (isValidStatus(statusNum)) {
            return statusNum;
        } else {
            showMessage("[UY!] El estado debe ser uno de los disponibles en la lista.", "warning");
        }
    }
}

/**
 * Asks the user for the new difficulty and validates it before returning it. Based on the corresponding {@link TaskDifficulty} enum.
 * @returns the Number with the new difficulty selected, already validated.
 */
export function askDifficulty(): TaskDifficulty {
    let dif, difNum;
    while (true) {
        console.log("[1]. Facil;");
        console.log("[2]. Medio;");
        console.log("[3]. Dificil;");
        dif = prompt("Ingrese la nueva dificultad de la tarea: >").trim();
        difNum = Number.parseInt(dif);
        if (isValidDifficulty(difNum)) {
            return difNum;
        } else {
            showMessage("[UY!] La dificultad debe ser una de las disponibles en la lista.", "warning");
        }
    }
}

/**
 * Shows a menu to modify an existing date received or to add a new one, as well as the option to delete one when available. Allows to cancel, which will return the previous date received, if one is available.
 * @returns the new Date in String format, or null if it was eliminated(or if it was cancelled and the previous value for the date was null)
 */
export function askNewDueDate(currectDueDate?: string | null): string | null {

    let option: string = "", newDate: string | null = currectDueDate ?? null;
    while (true) {
        console.log("=====================");
        console.log(" Fecha de vencimiento");
        console.log("=====================");
        if (newDate) {
            console.log(`Fecha actual: ${newDate}.`);
            console.log("------------------------");
            console.log("[1]. Cambiar la fecha;");
            console.log("[2]. Eliminar la fecha;");

        } else {
            console.log(`Sin Fecha.`);
            console.log("[1]. Agregar una fecha;");
        }
        console.log("[G]. GUARDAR;");
        console.log("[C]. CANCELAR;");
        option = prompt("Ingrese una opcion: >").toLowerCase().trim();
        switch (option) {
            case "g":
                return newDate; //returns the new Date(whether is null or an actual new date)
            case "c":
                return currectDueDate ?? null; //returns the previous dueDate(or null if undefined), no modifications applied.
            case "1":
                newDate = getNewDate();
                break;
            case "2":
                if (newDate) {
                    newDate = null;
                    break;
                }
            default:
                showMessage("[UY!] Debe seleccionar una de las opciones del menu.", "warning");
                break;
        }
    };
}

/**
 * Returns the new date entered by the user.
 * @returns a date in String with the following format: YYYY-MM-DD.
 */
function getNewDate(): string {
    const year = getYear();
    const month = getMonth();
    const day = getDay(year, month);
    return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2,"0")}`;
}

/**
 * Asks the user for a proper day and returns the validated value for it. based from corresponding method from {@link TaskValidation} along with the year and month.
 * 
 * @param year - The year to evaluate the month with;
 * @param month - The month to evaluate the day with;
 * @returns the validated value for the day in Number format.
 */
function getDay(year: number, month: number) {
    let input, day;
    while (true) {
        input = prompt("Ingrese el dia: >");
        day = Number(input);
        if (!Number.isInteger(day)) {
            showMessage("[UY!] Debe ingresar un dia valido.", "warning");
        } else if (!isValidDay(year, month, day)) {
            showMessage("[UY!] Debe ingresar un dia valido para el mes seleccionado.", "warning");
        } else {
            return day
        }
    }
}

/**
 * Asks the user for a proper year and returns the validated value for it. based from corresponding method from {@link TaskValidation}.
 * @returns the validated value for the year in Number format.
 */
function getYear(): number {
    let input: string, year: number;
    while (true) {
        input = prompt("Ingrese el año: >");
        year = Number(input);
        if (!Number.isInteger(year)) {
            showMessage("[UY!] Debe ingresar un año valido.", "warning");
        } else if (!isValidYear(year)) {
            showMessage("[UY!] Debe ingresar un año valido mayor a 1900.", "warning");
        } else {
            return year
        }
    }
}

/**
 * Asks the user for a proper month and returns the validated value for it. based from corresponding method from {@link TaskValidation}.
 * @returns the validated value for the month in Number format.
 */
function getMonth(): number {
    let input: string, month: number;
    while (true) {
        input = prompt("Ingrese el mes: >");
        month = Number(input);
        if (!Number.isInteger(month)) {
            showMessage("[UY!] Debe ingresar un mes valido.", "warning");
        } else if (!isValidMonth(month)) {
            showMessage("[UY!] Debe ingresar un mes valido entre 1 y 12(incluidos).", "warning");
        } else {
            return month;
        }
    }
}

/**
 * Asks the user for the title of a task to search and returns it, or returns null if choosing to go back instead.
 * @returns string with the title to search with, or null if choosing to go back.
 */
export function askTitleForSearching(): string | null {
    const option = prompt("Ingrese el titulo de la tarea que esta buscando(o deje vacio para volver): >");
    if (option.trim() === "") {
        return null;
    } else {
        return option;
    }
}

/**
 * Returns the Task selected from the array of Tasks passed, or null if they choosed to go back.
 * @param tasks - The tasks to show as available for the user to show.
 * @returns the Task selected, or null if the user choosed to go back.
 */
export function showAndSelectTask(tasks: Task[]): Task | null {
    while (true) {
        console.log("=====================");
        tasks.forEach((task, index) => console.log(`[${index + 1}]. ${task.title}, ${getStatusString(task.status)}, ${getDifficultyString(task.difficulty)}, Vencimiento: ${task.dueDate ?? "Sin fecha"}.`)
        );
        const option = prompt("Ingrese una de las opciones de la lista de tareas(o 0 para volver): >").trim();
        if (option === "0") {
            return null;
        } else {
            const index = Number.parseInt(option);
            if (Number.isNaN(index) || index <= 0 || index > tasks.length) {
                showMessage("[UY!]. Debe ingresar un valor numerico valido.", "warning");
            } else {
                const task = tasks.at(index - 1);
                if (!task) {
                    showMessage("[UY!]. Debe seleccionar una de las opciones de la lista.", "warning");
                } else {
                    return task;
                }
            }
        }
    }
}

/**
 * Shows a menu for browsing the list of tasks, and returns the user's input. Does not validate input.
 * 
 * Opciones del menu: 
 * 
 * 0. Volver al menu principal 
 * 1. Ver todas mis tareas;
 * 2. Filtrar tareas;
 * 3. Ordenar tareas;
 * 4. Buscar tareas;
 * 
 * @return user's input.
 */
export function getListingTasksMenuOption(){
    
    console.log("=====================");
    console.log("    LISTAR TAREAS    ");
    console.log("=====================");
    console.log("[1]. Ver todas mis tareas;");
    console.log("[2]. Filtrar tareas;");
    console.log("[3]. Ordenar tareas;");
    console.log("[4]. Buscar tareas;");
    console.log("[0]. Volver al menu principal;");
    console.log("=====================");
    return prompt("Seleccione una opcion: >").trim();
}

/**
 * Shows a menu for filtering the list of tasks, and returns the user's input. Does not validate input.
 * 
 * Opciones del menu: 
 * 
 * 0. Volver
 * 1. Estado de las tareas;
 * 2. Dificultad de las tareas;
 * 3. Tareas vencidas;
 * 
 * @return user's input.
 */
export function getFilteringCriteria(){
    console.log("=====================");
    console.log("Opciones de filtrado");
    console.log("=====================");
    console.log("[1]. Estado de las tareas;");
    console.log("[2]. Dificultad de las tareas;");
    console.log("[3]. Tareas vencidas(Excluye tareas Finalizadas o Canceladas);");
    console.log("[0]. Volver;");
    console.log("=====================");
    return prompt("Seleccione una opcion: >").trim();
}

/**
 * Shows a menu for filtering the list of tasks, and returns the user's input. Does not validate input.
 * 
 * Opciones del menu: 
 * 
 * 0. Volver
 * 1. Titulo de las tareas(De A a Z);
 * 2. Fecha de Vencimiento de las tareas(Tareas vencidas primero, luego a futuro, y con las tareas sin fecha al final)
 * 3. Fecha de Creacion de las tareas(Las mas recientes primero);
 * 4. Dificultad de las tareas(De Facil a Dificil);
 * 5. Estado de las tareas(De Pendiente a Canceladas)
 * 
 * @return user's input.
 */
export function getSortingCriteria(){
    
    console.log("=====================");
    console.log("Opciones de ordenado");
    console.log("=====================");
    console.log("[1]. Titulo de las tareas(De A a Z);");
    console.log("[2]. Fecha de Vencimiento de las tareas(Tareas vencidas primero, luego a futuro, y con las tareas sin fecha al final);");
    console.log("[3]. Fecha de Creacion de las tareas(Las mas recientes primero);");
    console.log("[4]. Dificultad de las tareas(De Facil a Dificil);");
    console.log("[5]. Estado de las tareas(De Pendiente a Canceladas);");
    console.log("[0]. Volver;");
    console.log("=====================");
    return prompt("Seleccione una opcion: >").trim();
}

export function showStatistics(statistics: {total:number, byStatus:{pending:{count:number, percentage:number}, in_progress:{count:number, percentage:number}, done:{count:number, percentage:number}, cancelled:{count:number, percentage:number}}, byDifficulty:{easy:{count:number, percentage:number}, medium:{count:number, percentage:number}, hard:{count:number, percentage:number}}}){
    console.log("=====================");
    console.log("     Estadisticas    ");
    console.log("=====================");
    console.log(`Total tareas: ${statistics.total}`);
    if (statistics.total === 0){
        console.log("No hay tareas para mostrar estadisticas...");
    } else {
        console.log("-------------------");
        console.log("    Por Estado    ");
        console.log("-------------------");
        console.log(`Pendiente:   ${statistics.byStatus.pending.count} (${statistics.byStatus.pending.percentage.toFixed(2)} %)`);
        console.log(`En Progreso: ${statistics.byStatus.in_progress.count}  (${statistics.byStatus.in_progress.percentage.toFixed(2)} %)`);
        console.log(`Finalizadas: ${statistics.byStatus.done.count} (${statistics.byStatus.done.percentage.toFixed(2)} %)`);
        console.log(`Canceladas:  ${statistics.byStatus.cancelled.count} (${statistics.byStatus.cancelled.percentage.toFixed(2)} %)`);
        
        console.log("-------------------");
        console.log("  Por Dificultad   ");
        console.log("-------------------");
        console.log(`Facil:   ${statistics.byDifficulty.easy.count} (${statistics.byDifficulty.easy.percentage.toFixed(2)} %)`);
        console.log(`Medio:   ${statistics.byDifficulty.medium.count} (${statistics.byDifficulty.medium.percentage.toFixed(2)} %)`);
        console.log(`Dificil: ${statistics.byDifficulty.hard.count} (${statistics.byDifficulty.hard.percentage.toFixed(2)} %)`);
        console.log("=====================");
    }
}