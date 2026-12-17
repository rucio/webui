import { RSEMutationDTO } from '@/lib/core/dto/rse-dto';
import { BaseEndpoint } from '@/lib/sdk/gateway-endpoints';
import { HTTPRequest } from '@/lib/sdk/http';

export default class AddRSEAttributeEndpoint extends BaseEndpoint<RSEMutationDTO> {
    constructor(
        private readonly rucioAuthToken: string,
        private readonly rseName: string,
        private readonly key: string,
        private readonly value: string,
    ) {
        super(true);
    }

    async initialize(): Promise<void> {
        await super.initialize();
        const request: HTTPRequest = {
            method: 'POST',
            url: `${this.rucioHost}/rses/${this.rseName}/attr/${this.key}`,
            headers: { 'X-Rucio-Auth-Token': this.rucioAuthToken, 'Content-Type': 'application/json' },
            body: { value: this.value },
        };
        this.request = request;
        this.initialized = true;
    }

    /**
     * If this method is called, it means that the response from Rucio was not in any of the error types in {@link handleCommonGatewayEndpointErrors}.
     * @param statusCode the status code returned from Rucio.
     * @param response the response containing error data.
     * @returns
     */
    async reportErrors(statusCode: number, response: Response): Promise<RSEMutationDTO | undefined> {
        const data = await response.json();
        const errorDTO: RSEMutationDTO = {
            status: 'error',
            errorMessage: data,
            errorCode: statusCode,
            errorName: statusCode === 409 ? 'Conflict' : 'Unknown Error',
            errorType: 'gateway-endpoint-error',
        };
        return Promise.resolve(errorDTO);
    }

    createDTO(data: object | string): RSEMutationDTO {
        return {
            status: 'success',
        };
    }
}
