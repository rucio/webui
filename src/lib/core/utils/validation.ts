import { BaseErrorResponseModel } from "@/lib/sdk/usecase-models"

/** The error model a use case returns for a failed check; presenters map it to `validation_error`. */
export const toValidationError = <T extends BaseErrorResponseModel>(...checks: (string | undefined)[]): T | undefined => {
    const message = checks.find(check => check !== undefined);
    return message === undefined ? undefined : ({ status: 'error', message: message, name: 'ValidationError', code: 400 } as T);
}