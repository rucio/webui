import { BaseStreamableEndpoint } from '@/lib/sdk/gateway-endpoints';
import { HTTPRequest } from '@/lib/sdk/http';
import { ListRSEUsageDTO, RSEUsageDTO } from '@/lib/core/dto/rse-dto';

/**
 * Streams the usage of an RSE. Rucio returns one JSON object per line, one per usage source (e.g. rucio, storage, expired).
 */
export default class GetRSEUsageEndpoint extends BaseStreamableEndpoint<ListRSEUsageDTO, RSEUsageDTO> {
    constructor(private readonly rucioAuthToken: string, private readonly rseName: string) {
        super(true);
    }

    /**
     * @override
     */
    async initialize(): Promise<void> {
        await super.initialize();
        const request: HTTPRequest = {
            method: 'GET',
            url: `${this.rucioHost}/rses/${this.rseName}/usage`,
            headers: {
                'X-Rucio-Auth-Token': this.rucioAuthToken,
                'Content-Type': 'application/x-json-stream',
            },
            body: null,
            params: undefined,
        };
        this.request = request;
        this.initialized = true;
    }

    /**
     * @implements
     */
    async reportErrors(statusCode: number, response: Response): Promise<ListRSEUsageDTO | undefined> {
        const dto: ListRSEUsageDTO = {
            status: 'error',
            errorCode: statusCode,
            errorType: 'gateway_endpoint_error',
            stream: null,
        };

        switch (statusCode) {
            case 404:
                const error = await response.json();
                dto.errorMessage = error;
                break;
            default:
                dto.errorMessage = 'Unknown Error';
                break;
        }
        return dto;
    }

    /**
     * Converts one streamed usage record (one source) into an RSEUsageDTO
     * @param response The individual usage object streamed from Rucio
     */
    createDTO(response: Buffer): RSEUsageDTO {
        const data = JSON.parse(JSON.parse(response.toString())) as {
            rse_id: string;
            rse: string;
            source: string;
            used: number;
            free: number | null;
            total: number;
            files: number;
            updated_at: string;
        };

        return {
            status: 'success',
            ...data,
        };
    }
}
