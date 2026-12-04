import { TaskStatus } from "./constants/TaskStatus.js";
import { MultipleTaskErrors } from "./exceptions/MultipleTaskErrors.js";
import { createExistingTask, createTask, type ExistingTaskData, type TaskDraft } from "./model/Task.js";
const draftA = {} as TaskDraft;
const existingData = {} as ExistingTaskData;
existingData.id = crypto.randomUUID();
existingData.description = "";
existingData.difficulty = 1;
existingData.status = 1;
existingData.title = "asdf"
existingData.lastEditedDate = new Date("2026-12-31");
existingData.dueDate = "2026-12-31";
existingData.creationDate = new Date();
console.log(existingData.lastEditedDate);

draftA.title = "asdf";
draftA.description = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
draftA.status = 3 as TaskStatus;
try {
    const taskB = createExistingTask(existingData);
} catch(error){
    if (error instanceof MultipleTaskErrors){
        error.errors.forEach(validationError => {
            console.log(validationError.field, validationError.reason);
        });
    } else {
        console.log(error);
        
    }
}

