import { TaskDifficulty } from "../constants/TaskDifficulty.js";
import { TaskStatus } from "../constants/TaskStatus.js";
import { ValidationResult } from "../constants/ValidationResult.js";
import { InvalidTaskDataError } from "../exceptions/InvalidTaskDataError.js";
import { MultipleTaskErrors } from "../exceptions/MultipleTaskErrors.js";
import { isValidDate, isValidDateString, isValidDifficulty, isValidStatus, isValidUUID, validateDescription, validateTitle } from "../validations/TaskValidation.js";

//The public represensation of a task
export type Task = {
    readonly id: string;
    title: string;
    description: string;
    status: TaskStatus;
    difficulty: TaskDifficulty;
    readonly creationDate: Date;
    dueDate: string | null;
    readonly lastEditedDate: Date | null;
}

//The internal representation for a new Task
type TaskData = {
    id: string;
    title: string;
    description: string;
    status: TaskStatus;
    difficulty: TaskDifficulty;
    creationDate: Date;
    dueDate: string | null;
    lastEditedDate: Date | null;
}

//The representation for creating an existing Task
export type ExistingTaskData = {
    id: string;
    title: string;
    description: string;
    status: TaskStatus;
    difficulty: TaskDifficulty;
    creationDate: Date; //represents a specific moment, hence why Date type
    dueDate: string | null; //represents a calendar day, hence why not a Date type
    lastEditedDate: Date | null; //represents a specific moment
}

//associates each task object with its private data without putting them directly on the task. allows for runtime encapsulation and more!
const taskData = new WeakMap<object, TaskData>();

/**
 * Retrieves the data associated with a Task Object
 * @param task - The object to retrieve the data from.
 * @return the {@link TaskData} with the internal data it was associated with.
 */
function getTaskData(task: object): TaskData {
    const data = taskData.get(task);
    if (!data) {
        throw new Error("Task instance is not initialized");
    }
    return data;
}

/**
 * The prototype for shared behavior for Tasks
 */
const taskPrototype = {
    get id(): string {
        return getTaskData(this).id;
    },
    get title(): string {
        return getTaskData(this).title;
    },
    get description(): string {
        return getTaskData(this).description;
    },
    get status(): TaskStatus {
        return getTaskData(this).status;
    },
    get statusString(): string {
        switch (getTaskData(this).status) {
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
    },
    get difficulty(): TaskDifficulty {
        return getTaskData(this).difficulty;
    },
    get creationDate(): Date {
        return getTaskData(this).creationDate;
    },
    get dueDate(): string | null {
        return getTaskData(this).dueDate;
    },
    get lastEditedDate(): Date | null {
        return getTaskData(this).lastEditedDate;
    },
    /**
     * Changes the title of the task after validating. Updates the lastEditedDate if changes applied.
     * 
     * @param newTitle - the new title to update
     * @throws a {@link InvalidTaskDataError} if title is not valid.
     */
    changeTitle: function (newTitle: string) {
        const validation: ValidationResult = validateTitle(newTitle);
        if (validation !== ValidationResult.VALID) {
            throw new InvalidTaskDataError(`Titulo`, validation);
        }
        const data = getTaskData(this);
        data.title = newTitle;
        data.lastEditedDate = new Date();
    },
    /**
     * Changes the description of the task after validating. Updates the lastEditedDate if changes applied.
     * 
     * @param newDescription - the new description to update
     * @throws a {@link InvalidTaskDataError} if description is not valid.
     */
    changeDescription: function (newDescription: string) {
        const validation: ValidationResult = validateDescription(newDescription);
        if (validation != ValidationResult.VALID) {
            throw new InvalidTaskDataError(`Descripcion`, validation);
        }
        const data = getTaskData(this);
        data.description = (newDescription.trim() === "") ? "" : newDescription;
        data.lastEditedDate = new Date();
    },
    /**
     * Changes the status of the task after validating. Updates the lastEditedDate if changes applied.
     * 
     * @param newStatus - the new status to update, represented by {@link TaskStatus}
     * @throws a {@link InvalidTaskDataError} if status is not valid.
     */
    changeStatus: function (newStatus: TaskStatus) {
        const validValues = Object.values(TaskStatus);
        if (!isValidStatus(newStatus)) {
            throw new InvalidTaskDataError(`Estado`, ValidationResult.NON_VALID);
        }
        const data = getTaskData(this);
        data.status = newStatus;
        data.lastEditedDate = new Date();
    },
    /**
     * Changes the difficulty of the task after validating. Updates the lastEditedDate if changes applied.
     * 
     * @param newDifficulty - the new difficulty to update, represented by {@link TaskDifficulty}
     * @throws a {@link InvalidTaskDataError} if difficulty is not valid.
     */
    changeDifficulty: function (newDifficulty: TaskDifficulty) {
        if (!isValidDifficulty(newDifficulty)) {
            throw new InvalidTaskDataError(`Dificultad`, ValidationResult.NON_VALID);
        }
        const data = getTaskData(this);
        data.difficulty = newDifficulty;
        data.lastEditedDate = new Date();
    },
    /**
     * Changes the due date of the task after validating. Updates the lastEditedDate if changes applied.
     * 
     * @param newDueDate - the new date to update(YYYY-MM-DD string format), or null to remove it.
     * @throws a {@link InvalidTaskDataError} if date is not valid.
     */
    changeDueDate: function (newDueDate: string | null) {
        if (newDueDate && !isValidDateString(newDueDate)) {
            throw new InvalidTaskDataError(`Fecha de Vencimiento`, ValidationResult.NON_VALID);
        }
        const data = getTaskData(this);
        data.dueDate = newDueDate;
        data.lastEditedDate = new Date();
    }
}

/**
 * The task used to pass data, it has only the fields that can be edited by the user.
 */
export type TaskDraft = {
    title:string,
    description:string | null,
    status:TaskStatus | null,
    difficulty:TaskDifficulty | null,
    dueDate:string | null
}

/**
 * creates a task from the data passed based on {@link TaskDraft}
 * @param the {@link TaskDraft} with the attributes of the Task to create
 * @return the newly created and properly initialized {@link Task} with an ID, creationDate and default values if necessary.
 * @throws a {@link MultipleTaskErrors} with the errors found for each field
 */
export function createTask(taskDraft:TaskDraft): Task {

    const errors:InvalidTaskDataError[] = [];

    const validationTitle = validateTitle(taskDraft.title);
    if (validationTitle != ValidationResult.VALID){
        errors.push(new InvalidTaskDataError("Titulo", validationTitle));
    }
    if (taskDraft.description){
        const validationDesc = validateDescription(taskDraft.description);
        if (validationDesc != ValidationResult.VALID){
            errors.push(new InvalidTaskDataError("Descripcion", validationDesc));
        }
    }
    if (taskDraft.status){
        const isValid = isValidStatus(taskDraft.status);
        if (!isValid) {
            errors.push(new InvalidTaskDataError("Estado", ValidationResult.NON_VALID));
        }
    }
    if (taskDraft.difficulty){
        const isValid = isValidDifficulty(taskDraft.difficulty);
        if (!isValid) {
            errors.push(new InvalidTaskDataError("Dificultad", ValidationResult.NON_VALID));
        }
    }
    if (taskDraft.dueDate){
        const isValid = isValidDateString(taskDraft.dueDate);
        if (!isValid){
            errors.push(new InvalidTaskDataError("Fecha de Vencimiento", ValidationResult.NON_VALID));
        } 
    }

    if (errors.length > 0){
        throw new MultipleTaskErrors(errors);
    }

    const task = Object.create(taskPrototype) as Task;
    taskData.set(task, {
        id: crypto.randomUUID(),
        title: taskDraft.title,
        description: (taskDraft.description!=null)? taskDraft.description:"",
        status: (taskDraft.status != null)? taskDraft.status : TaskStatus.PENDING,
        difficulty: (taskDraft.difficulty!= null)? taskDraft.difficulty:TaskDifficulty.EASY,
        creationDate: new Date(),
        dueDate: (taskDraft.dueDate != null)? taskDraft.dueDate:null,
        lastEditedDate: null
    });

    return task;
}

/**
 * Creates a Task from existing data of a Task(from a JSON, for example), validating data.
 * @param task in {@link ExistingTaskData} format.
 * @returns the {@link Task} with the proper structure and the data passed.
 * @throws a {@link MultipleTaskErrors} with the errors found for each field, if any.
 */
export function createExistingTask(data: ExistingTaskData): Task {

    const errors : InvalidTaskDataError[] = [];

    if (!isValidUUID(data.id)){
        errors.push(new InvalidTaskDataError("Identificador", ValidationResult.NON_VALID));
    }
    const validationTitle = validateTitle(data.title);
    if (validationTitle !== ValidationResult.VALID){
        errors.push(new InvalidTaskDataError("Titulo", validationTitle));
    }
    if (data.description == null){
        errors.push(new InvalidTaskDataError("Descripcion", ValidationResult.NON_VALID));
    } else {
        const validationDesc = validateDescription(data.description);
        if (validationDesc !== ValidationResult.VALID){
            errors.push(new InvalidTaskDataError("Descripcion", validationDesc));
        }
    }
    if (!isValidStatus(data.status)){
        errors.push(new InvalidTaskDataError("Estado", ValidationResult.NON_VALID));
    }
    if (!isValidDifficulty(data.difficulty)){
        errors.push(new InvalidTaskDataError("Dificultad", ValidationResult.NON_VALID));
    }
    if (data.creationDate == null || !isValidDate(data.creationDate)){
        errors.push(new InvalidTaskDataError("Fecha de creacion", ValidationResult.NON_VALID));
    }
    if (data.dueDate){
        if (!isValidDateString(data.dueDate)){
            errors.push(new InvalidTaskDataError("Fecha de vencimiento", ValidationResult.NON_VALID));
        }
    }
    if (data.lastEditedDate){
        if (!isValidDate(data.lastEditedDate)){
            errors.push(new InvalidTaskDataError("Fecha de Ultima edicion", ValidationResult.NON_VALID));
        }
    }

    if (errors.length > 0){
        throw new MultipleTaskErrors(errors);
    }

    const task = Object.create(taskPrototype) as Task;
    taskData.set(task, { ...data });
    return task;
}