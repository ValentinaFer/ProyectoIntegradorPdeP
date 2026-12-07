import { TaskDifficulty } from "../constants/TaskDifficulty.js";
import { TaskStatus } from "../constants/TaskStatus.js";
import { ValidationResult } from "../constants/ValidationResult.js";

/**
 * Validates a Task title.
 * 
 * @param title - The title to validate.
 * @returns The {@link ValidationResult | Validation Result} indicating whether the title is valid. ({@link ValidationResult.VALID} | {@link ValidationResult.TOO_LONG} | {@link ValidationResult.EMPTY})
 */
export function validateTitle(title:string): ValidationResult{
    if (title == null || title.trim() === ""){
        return ValidationResult.EMPTY;
    } else if (title.length > 100){
        return ValidationResult.TOO_LONG;
    }
    return ValidationResult.VALID;
}

/**
 * Validates a Task description.
 * 
 * @param description - The description to validate.
 * @returns The {@link ValidationResult | Validation Result} indicating whether the description is valid. ({@link ValidationResult.VALID} | {@link ValidationResult.TOO_LONG})
 */
export function validateDescription(description:string): ValidationResult{
    if (description.trim() !== "" && description.length > 500){
        return ValidationResult.TOO_LONG;
    }
    return ValidationResult.VALID;
}

/**
 * Validates a date in string format.
 * 
 * @param date - The date to validate, following the YYYY-MM-DD format, year must be greater than 1900.
 * @returns Boolean - True if the date is valid, false otherwise.
 */
export function isValidDateString(date:string): boolean{
    const parts = date.split("-");
    if (parts.length !== 3 || (parts[0] == undefined || parts[1] == undefined || parts[2] == undefined)){
        return false;
    }

    const yearNum = Number.parseInt(parts[0]);
    const monthNum = Number.parseInt(parts[1]);
    const dayNum = Number.parseInt(parts[2]);

    if (Number.isNaN(yearNum) || Number.isNaN(monthNum) || Number.isNaN(dayNum)) return false;

    if (!isValidYear(yearNum) || !isValidMonth(monthNum)){
        return false;
    }

    return isValidDay(yearNum, monthNum, dayNum);
}

export function isValidYear(year:number):boolean{
    return year > 1900;
}

export function isValidMonth(month:number):boolean{
    return month >= 1 && month <= 12;
}

export function isValidDay(year:number, month:number, day:number){
    const months = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    
    if (year % 400 === 0 || (year % 100 !== 0 && year % 4 === 0)){
        months[1] = 29;
    }

    return day > 0 && day <= months[month-1]!;
}

/**
 * Validates a date in Date type. Using GetTime().
 * @param date - The date to validate.
 */
export function isValidDate(date:Date): boolean{
    return !Number.isNaN(date.getTime());
}

/**
 * validates a status, based on whether it's a valid value included in {@link TaskStatus}.
 * 
 * @param status - the status to validate.
 * @return Boolean - True if the status is part of the valid values, false otherwise.
 */
export function isValidStatus(status:TaskStatus):boolean{
    const validValues = Object.values(TaskStatus);
    return validValues.includes(status);
}

/**
 * validates a status, based on whether it's a valid value included in {@link TaskDifficulty}.
 * 
 * @param difficulty - the difficulty to validate.
 * @return Boolean - True if the difficulty is part of the valid values, false otherwise.
 */
export function isValidDifficulty(difficulty:TaskDifficulty):boolean{
    const validValues = Object.values(TaskDifficulty);
    return validValues.includes(difficulty);
}

/**
 * Validates the structure of an ID, UUID-based.
 * 
 * Uses a regular expression valid for UUID Version 4.
 * 
 * @param id - The String of the ID to validate.
 * @returns Boolean - True if the id has a valid format, false otherwise.
 */
export function isValidUUID(id:string):boolean{
    const uuidV4Pattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidV4Pattern.test(id);
}