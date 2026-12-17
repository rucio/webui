import { BaseSingleEndpointUseCase } from '@/lib/sdk/usecase';
import { injectable } from 'inversify';
import { AddRSEAttributeInputPort, type AddRSEAttributeOutputPort } from '@/lib/core/port/primary/add-rse-attribute-ports';
import { AddRSEAttributeError, AddRSEAttributeRequest, AddRSEAttributeResponse } from '@/lib/core/usecase-models/add-rse-attribute-usecase-models';
import { RSEMutationDTO } from '@/lib/core/dto/rse-dto';
import { AuthenticatedRequestModel } from '@/lib/sdk/usecase-models';
import type RSEGatewayOutputPort from '@/lib/core/port/secondary/rse-gateway-output-port';
import { checkRSEAttribute, checkRSEName } from '@/lib/core/utils/rse-validation';
import { toValidationError } from '@/lib/core/utils/validation';

@injectable()
export class AddRSEAttributeUseCase
    extends BaseSingleEndpointUseCase<
        AuthenticatedRequestModel<AddRSEAttributeRequest>,
        AddRSEAttributeResponse,
        AddRSEAttributeError,
        RSEMutationDTO
    >
    implements AddRSEAttributeInputPort
{
    constructor(protected readonly presenter: AddRSEAttributeOutputPort, private readonly gateway: RSEGatewayOutputPort) {
        super(presenter);
    }

    validateRequestModel(requestModel: AuthenticatedRequestModel<AddRSEAttributeRequest>): AddRSEAttributeError | undefined {
        const { rseName, key, value } = requestModel;
        return toValidationError<AddRSEAttributeError>(checkRSEName(rseName), checkRSEAttribute('key', key), checkRSEAttribute('value', value));
    }

    async makeGatewayRequest(requestModel: AuthenticatedRequestModel<AddRSEAttributeRequest>): Promise<RSEMutationDTO> {
        const { rucioAuthToken, rseName, key, value } = requestModel;
        console.log('REQUEST MODEL: ', requestModel);
        return this.gateway.addRSEAttribute(rucioAuthToken, rseName, key, value);
    }

    handleGatewayError(error: RSEMutationDTO): AddRSEAttributeError {
        return {
            status: 'error',
            message: error.errorMessage ?? 'Gateway error',
            name: error.errorClass ?? error.errorName,
            code: error.errorCode ?? 500,
        } as AddRSEAttributeError;
    }

    processDTO(dto: RSEMutationDTO): { data: AddRSEAttributeResponse | AddRSEAttributeError; status: 'success' | 'error' } {
        const responseModel: AddRSEAttributeResponse = { status: 'success' };
        return { data: responseModel, status: 'success' };
    }
}
