import 'reflect-metadata';
import { NextRequest, NextResponse } from 'next/server';
import appContainer from '@/lib/infrastructure/ioc/container-config';
import CONTROLLERS from '@/lib/infrastructure/ioc/ioc-symbols-controllers';
import { BaseController } from '@/lib/sdk/controller';
import { GetRSEUsageControllerParameters } from '@/lib/infrastructure/controller/get-rse-usage-controller';
import { executeAuthenticatedController, parseQueryParams } from '@/lib/infrastructure/adapters/app-router-controller-adapter';
import { withFeature } from '@/lib/infrastructure/adapters/with-feature';

/**
 * GET /api/feature/get-rse-usage
 * Query params: rse (or rseName)
 * Streams storage usage information for a specific RSE as NDJSON, one record per usage source
 */
async function getHandler(request: NextRequest) {
    try {
        const params = parseQueryParams(request);
        const rseName = (params.rse as string) || (params.rseName as string);

        if (!rseName) {
            return NextResponse.json({ error: 'Missing required parameter: rse or rseName' }, { status: 400 });
        }

        const controller = appContainer.get<BaseController<GetRSEUsageControllerParameters, void>>(CONTROLLERS.GET_RSE_USAGE);

        return executeAuthenticatedController(controller, { rseName }, true);
    } catch (error) {
        console.error('Error in get-rse-usage:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export const GET = withFeature(CONTROLLERS.GET_RSE_USAGE, getHandler);
