import { RSE_ATTRIBUTE_REGEX, RSE_NAME_REGEX } from '@/lib/core/utils/rse-validation';
import { executeAuthenticatedController, parseRequestBody } from '@/lib/infrastructure/adapters/app-router-controller-adapter';
import { withAdmin } from '@/lib/infrastructure/adapters/with-admin';
import { withFeature } from '@/lib/infrastructure/adapters/with-feature';
import { DeleteRSEAttributeControllerParameters } from '@/lib/infrastructure/controller/delete-rse-attribute-controller';
import appContainer from '@/lib/infrastructure/ioc/container-config';
import CONTROLLERS from '@/lib/infrastructure/ioc/ioc-symbols-controllers';
import { BaseController } from '@/lib/sdk/controller';
import { NextRequest, NextResponse } from 'next/server';
import z from 'zod';

const BodySchema = z
    .object({
        rseName: z.string().regex(RSE_NAME_REGEX, 'Invalid RSE name'),
        key: z.string().regex(RSE_ATTRIBUTE_REGEX, 'Invalid attribute key'),
    })
    .strict();

async function handler(request: NextRequest) {
    const body = await parseRequestBody(request);
    const params = BodySchema.safeParse(body);

    if (!params.success) {
        return NextResponse.json(
            { status: 'error', errorType: 'validation_error', message: params.error.issues[0]?.message ?? 'Invalid request' },
            { status: 400 },
        );
    }

    const controller = appContainer.get<BaseController<DeleteRSEAttributeControllerParameters, void>>(CONTROLLERS.DELETE_RSE_ATTRIBUTE);
    return executeAuthenticatedController(controller, params.data);
}

export const DELETE = withFeature(CONTROLLERS.DELETE_RSE_ATTRIBUTE, withAdmin(handler));
