import { Readable } from 'stream';
import { NextApiResponse } from 'next';
import appContainer from '@/lib/infrastructure/ioc/container-config';
import CONTROLLERS from '@/lib/infrastructure/ioc/ioc-symbols-controllers';
import { BaseController } from '@/lib/sdk/controller';
import { MockHttpStreamableResponseFactory } from 'test/fixtures/http-fixtures';
import MockRucioServerFactory, { MockEndpoint } from 'test/fixtures/rucio-server';
import { GetRSEUsageControllerParameters } from '@/lib/infrastructure/controller/get-rse-usage-controller';
import { GetRSEUsageRequest } from '@/lib/core/usecase-models/get-rse-usage-usecase-models';
import { RSEUsageViewModel } from '@/lib/infrastructure/data/view-model/rse-usage';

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

const executeController = async (rseName: string) => {
    const res = MockHttpStreamableResponseFactory.getMockResponse();
    const controller = appContainer.get<BaseController<GetRSEUsageControllerParameters, GetRSEUsageRequest>>(CONTROLLERS.GET_RSE_USAGE);
    const params: GetRSEUsageControllerParameters = {
        rucioAuthToken: MockRucioServerFactory.VALID_RUCIO_TOKEN,
        response: res as unknown as NextApiResponse,
        rseName: rseName,
    };
    await controller.execute(params);
    return res;
};

const collectViewModels = async (res: ReturnType<typeof MockHttpStreamableResponseFactory.getMockResponse>) => {
    const receivedData: RSEUsageViewModel[] = [];
    const onData = (data: any) => {
        receivedData.push(JSON.parse(data));
    };
    await new Promise<void>((resolve, reject) => {
        res.on('data', onData);
        res.on('end', () => {
            res.off('data', onData);
            resolve();
        });
        res.on('error', (err: Error) => {
            res.off('data', onData);
            reject(err);
        });
    });
    return receivedData;
};

describe('GET RSE Usage API Test', () => {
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
                body: Readable.from([JSON.stringify(rucioUsage), JSON.stringify(storageUsage)].join('\n') + '\n'),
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

    test('It should stream one usage view model per source for an RSE with several sources', async () => {
        const res = await executeController('XRD3');
        const receivedData = await collectViewModels(res);
        expect(receivedData).toEqual([
            { status: 'success', ...rucioUsage },
            { status: 'success', ...storageUsage },
        ]);
    });

    test('It should stream a single usage view model for an RSE with one source', async () => {
        const res = await executeController('XRD1');
        const receivedData = await collectViewModels(res);
        expect(receivedData).toEqual([{ status: 'success', ...singleSourceUsage }]);
    });

    test('It should return a 404 error view model if the RSE does not exist', async () => {
        const res = await executeController('MOCK');
        expect(res._getStatusCode()).toEqual(404);
        const data: RSEUsageViewModel = await res._getJSONData();
        expect(data.status).toEqual('error');
    });
});
