import { RSEMutationDTO } from '@/lib/core/dto/rse-dto';
import { BaseEndpoint } from '@/lib/sdk/gateway-endpoints';
import { HTTPRequest } from '@/lib/sdk/http';

export default class DeleteRSEAttributeEndpoint extends BaseEndpoint<RSEMutationDTO> {
    constructor(private readonly rucioAuthToken: string, private readonly rseName: string, private readonly key: string) {
        super(true);
    }

    async initialize(): Promise<void> {
        await super.initialize();
        const request: HTTPRequest = {
            url: `${this.rucioHost}/rses/${this.rseName}/attr/${this.key}`,
            method: 'DELETE',
            headers: { 'X-Rucio-Auth-Token': this.rucioAuthToken, 'Content-Type': 'application/json' },
        };
        this.request = request;
        this.initialized = true;

        console.log(this.request);
    }

    async reportErrors(statusCode: number, response: Response): Promise<RSEMutationDTO | undefined> {
        return undefined; // handled by handleCommonGatewayEndpointErrors
    }
    createDTO(data: object | string): RSEMutationDTO {
        return {
            status: 'success',
        };
    }
}
