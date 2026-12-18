import { BaseSingleEndpointUseCase } from '@/lib/sdk/usecase';
import { injectable } from 'inversify';
import {
    DeleteRSEAttributeError,
    DeleteRSEAttributeRequest,
    DeleteRSEAttributeResponse,
} from '@/lib/core/usecase-models/delete-rse-attributes-usecase-models';
import { RSEMutationDTO } from '@/lib/core/dto/rse-dto';
import { AuthenticatedRequestModel } from '@/lib/sdk/usecase-models';
import { toValidationError } from '@/lib/core/utils/validation';
import { checkRSEAttribute, checkRSEName } from '@/lib/core/utils/rse-validation';
import { type DeleteRSEAttributeInputPort, type DeleteRSEAttributeOutputPort } from '@/lib/core/port/primary/delete-rse-attribute-ports';
import type RSEGatewayOutputPort from '@/lib/core/port/secondary/rse-gateway-output-port';

@injectable()
class DeleteRSEAttributeUseCase
    extends BaseSingleEndpointUseCase<
        AuthenticatedRequestModel<DeleteRSEAttributeRequest>,
        DeleteRSEAttributeResponse,
        DeleteRSEAttributeError,
        RSEMutationDTO
    >
    implements DeleteRSEAttributeInputPort
{
    constructor(protected readonly presenter: DeleteRSEAttributeOutputPort, private readonly gateway: RSEGatewayOutputPort) {
        super(presenter);
    }

    validateRequestModel(requestModel: AuthenticatedRequestModel<DeleteRSEAttributeRequest>): DeleteRSEAttributeError | undefined {
        const { rseName, key } = requestModel;
        return toValidationError<DeleteRSEAttributeError>(checkRSEName(rseName), checkRSEAttribute('key', key));
    }

    async makeGatewayRequest(requestModel: AuthenticatedRequestModel<DeleteRSEAttributeRequest>): Promise<RSEMutationDTO> {
        const { rucioAuthToken, rseName, key } = requestModel;
        return this.gateway.deleteRSEAttribute(rucioAuthToken, rseName, key);
    }

    handleGatewayError(error: RSEMutationDTO): DeleteRSEAttributeError {
        return {
            status: 'error',
            message: error.errorMessage ?? 'Gateway error',
            name: error.errorClass ?? error.errorName,
            code: error.errorCode ?? 500,
        } as DeleteRSEAttributeError;
    }

    processDTO(dto: RSEMutationDTO): { data: DeleteRSEAttributeResponse | DeleteRSEAttributeError; status: 'success' | 'error' } {
        const responseModel: DeleteRSEAttributeResponse = { status: 'success' };
        return { data: responseModel, status: 'success' };
    }
}

export default DeleteRSEAttributeUseCase;
