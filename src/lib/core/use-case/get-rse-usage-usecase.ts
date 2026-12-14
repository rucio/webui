import { injectable } from 'inversify';
import { BaseSingleEndpointStreamingUseCase } from '@/lib/sdk/usecase';
import { AuthenticatedRequestModel } from '@/lib/sdk/usecase-models';

import { GetRSEUsageError, GetRSEUsageRequest, GetRSEUsageResponse } from '@/lib/core/usecase-models/get-rse-usage-usecase-models';
import { GetRSEUsageInputPort, type GetRSEUsageOutputPort } from '@/lib/core/port/primary/get-rse-usage-ports';
import { RSEUsageViewModel } from '@/lib/infrastructure/data/view-model/rse-usage';

import { ListRSEUsageDTO, RSEUsageDTO } from '@/lib/core/dto/rse-dto';
import type RSEGatewayOutputPort from '@/lib/core/port/secondary/rse-gateway-output-port';

@injectable()
export default class GetRSEUsageUseCase
    extends BaseSingleEndpointStreamingUseCase<
        AuthenticatedRequestModel<GetRSEUsageRequest>,
        GetRSEUsageResponse,
        GetRSEUsageError,
        ListRSEUsageDTO,
        RSEUsageDTO,
        RSEUsageViewModel
    >
    implements GetRSEUsageInputPort
{
    constructor(protected readonly presenter: GetRSEUsageOutputPort, private readonly gateway: RSEGatewayOutputPort) {
        super(presenter);
    }

    validateRequestModel(requestModel: AuthenticatedRequestModel<GetRSEUsageRequest>): GetRSEUsageError | undefined {
        return undefined;
    }

    intializeRequest(request: AuthenticatedRequestModel<AuthenticatedRequestModel<GetRSEUsageRequest>>): Promise<GetRSEUsageError | undefined> {
        return Promise.resolve(undefined);
    }

    async makeGatewayRequest(requestModel: AuthenticatedRequestModel<GetRSEUsageRequest>): Promise<ListRSEUsageDTO> {
        const { rucioAuthToken, rseName } = requestModel;
        const dto: ListRSEUsageDTO = await this.gateway.getRSEUsage(rucioAuthToken, rseName);
        return dto;
    }

    handleGatewayError(error: ListRSEUsageDTO): GetRSEUsageError {
        return {
            status: 'error',
            message: error.errorMessage ? error.errorMessage : 'Gateway Error',
            name: `Gateway Error`,
            code: error.errorCode,
        } as GetRSEUsageError;
    }

    processStreamedData(dto: RSEUsageDTO): { data: GetRSEUsageResponse | GetRSEUsageError; status: 'success' | 'error' } {
        if (dto.status === 'error') {
            const errorModel: GetRSEUsageError = {
                status: 'error',
                code: dto.errorCode || 500,
                message: dto.errorMessage || 'Could not fetch or process the fetched data',
                name: dto.errorName || 'Gateway Error',
            };
            return {
                status: 'error',
                data: errorModel,
            };
        }

        const responseModel: GetRSEUsageResponse = {
            ...dto,
            status: 'success',
        };
        return {
            status: 'success',
            data: responseModel,
        };
    }
}
