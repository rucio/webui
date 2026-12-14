import { Readable } from 'stream';
import { ListRSEUsageDTO, RSEUsageDTO } from '@/lib/core/dto/rse-dto';
import RSEGatewayOutputPort from '@/lib/core/port/secondary/rse-gateway-output-port';
import appContainer from '@/lib/infrastructure/ioc/container-config';
import GATEWAYS from '@/lib/infrastructure/ioc/ioc-symbols-gateway';
import MockRucioServerFactory, { MockEndpoint } from 'test/fixtures/rucio-server';
import { collectStreamedData } from 'test/fixtures/stream-test-utils';

const rucioUsage = {
    rse_id: '55a218820c3c4089a1eb74e299de40de',
    source: 'rucio',
    used: 41943040,
    free: null,
    total: 41943040,
    files: 4,
    updated_at: 'Wed, 21 Aug 2024 08:43:24 UTC',
    rse: 'XRD3',
};

const storageUsage = {
    rse_id: '55a218820c3c4089a1eb74e299de40de',
    source: 'storage',
    used: 30000000,
    free: 70000000,
    total: 100000000,
    files: null,
    updated_at: 'Wed, 21 Aug 2024 08:40:00 UTC',
    rse: 'XRD3',
};

const expiredUsage = {
    rse_id: '55a218820c3c4089a1eb74e299de40de',
    source: 'expired',
    used: 1048576,
    free: null,
    total: 1048576,
    files: 1,
    updated_at: 'Wed, 21 Aug 2024 08:41:00 UTC',
    rse: 'XRD3',
};

const singleSourceUsage = {
    rse_id: '72fb4137ba3c460090bbd3fd8d490f8b',
    source: 'rucio',
    used: 2048,
    free: null,
    total: 2048,
    files: 2,
    updated_at: 'Wed, 21 Aug 2024 08:43:24 UTC',
    rse: 'XRD1',
};

describe('RSEGateway GET RSE Usage Endpoint Tests', () => {
    beforeEach(() => {
        fetchMock.doMock();
        // Rucio answers GET /rses/<rse>/usage with application/x-json-stream: one JSON object per line, one per source
        const multiSourceEndpoint: MockEndpoint = {
            url: `${MockRucioServerFactory.RUCIO_HOST}/rses/XRD3/usage`,
            method: 'GET',
            response: {
                status: 200,
                headers: {
                    'Content-Type': 'application/x-json-stream',
                },
                body: Readable.from([JSON.stringify(rucioUsage), JSON.stringify(storageUsage), JSON.stringify(expiredUsage)].join('\n') + '\n'),
            },
        };
        const singleSourceEndpoint: MockEndpoint = {
            url: `${MockRucioServerFactory.RUCIO_HOST}/rses/XRD1/usage`,
            method: 'GET',
            response: {
                status: 200,
                headers: {
                    'Content-Type': 'application/x-json-stream',
                },
                body: Readable.from(JSON.stringify(singleSourceUsage) + '\n'),
            },
        };

        MockRucioServerFactory.createMockRucioServer(true, [multiSourceEndpoint, singleSourceEndpoint]);
    });

    afterEach(() => {
        fetchMock.dontMock();
    });

    test('It should stream one usage record per source for an RSE with several sources', async () => {
        const rseGateway: RSEGatewayOutputPort = appContainer.get<RSEGatewayOutputPort>(GATEWAYS.RSE);
        const listRSEUsageDTO: ListRSEUsageDTO = await rseGateway.getRSEUsage(MockRucioServerFactory.VALID_RUCIO_TOKEN, 'XRD3');
        expect(listRSEUsageDTO.status).toEqual('success');
        expect(listRSEUsageDTO.stream).toBeDefined();

        const usages: RSEUsageDTO[] = await collectStreamedData<RSEUsageDTO>(listRSEUsageDTO.stream);
        expect(usages).toEqual([
            { status: 'success', ...rucioUsage },
            { status: 'success', ...storageUsage },
            { status: 'success', ...expiredUsage },
        ]);
    });

    test('It should stream a single usage record for an RSE with one source', async () => {
        const rseGateway: RSEGatewayOutputPort = appContainer.get<RSEGatewayOutputPort>(GATEWAYS.RSE);
        const listRSEUsageDTO: ListRSEUsageDTO = await rseGateway.getRSEUsage(MockRucioServerFactory.VALID_RUCIO_TOKEN, 'XRD1');
        expect(listRSEUsageDTO.status).toEqual('success');

        const usages: RSEUsageDTO[] = await collectStreamedData<RSEUsageDTO>(listRSEUsageDTO.stream);
        expect(usages).toEqual([{ status: 'success', ...singleSourceUsage }]);
    });

    test('It should return a 404 error if an RSE does not exist', async () => {
        const rseGateway: RSEGatewayOutputPort = appContainer.get<RSEGatewayOutputPort>(GATEWAYS.RSE);
        const listRSEUsageDTO: ListRSEUsageDTO = await rseGateway.getRSEUsage(MockRucioServerFactory.VALID_RUCIO_TOKEN, 'MOCK');
        expect(listRSEUsageDTO.status).toEqual('error');
        expect(listRSEUsageDTO.errorCode).toEqual(404);
        expect(listRSEUsageDTO.stream).toBeFalsy();
    });
});
