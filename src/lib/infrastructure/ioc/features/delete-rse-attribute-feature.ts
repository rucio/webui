import { BaseFeature, IOCSymbols } from '@/lib/sdk/ioc-helpers';
import DeleteRSEAttributeController, {
    DeleteRSEAttributeControllerParameters,
} from '@/lib/infrastructure/controller/delete-rse-attribute-controller';
import {
    DeleteRSEAttributeError,
    DeleteRSEAttributeRequest,
    DeleteRSEAttributeResponse,
} from '@/lib/core/usecase-models/delete-rse-attributes-usecase-models';
import { DeleteRSEAttributeViewModel } from '@/lib/infrastructure/data/view-model/rse';
import { Container } from 'inversify';
import GATEWAYS from '@/lib/infrastructure/ioc/ioc-symbols-gateway';
import RSEGatewayOutputPort from '@/lib/core/port/secondary/rse-gateway-output-port';
import USECASE_FACTORY from '@/lib/infrastructure/ioc/ioc-symbols-usecase-factory';
import CONTROLLERS from '@/lib/infrastructure/ioc/ioc-symbols-controllers';
import INPUT_PORT from '@/lib/infrastructure/ioc/ioc-symbols-input-port';
import DeleteRSEAttributeUseCase from '@/lib/core/use-case/delete-rse-attribute-usecase';
import DeleteRSEAttributePresenter from '@/lib/infrastructure/presenter/delete-rse-attribute-presenter';

export default class DeleteRSEAttributeFeature extends BaseFeature<
    DeleteRSEAttributeControllerParameters,
    DeleteRSEAttributeRequest,
    DeleteRSEAttributeResponse,
    DeleteRSEAttributeError,
    DeleteRSEAttributeViewModel
> {
    constructor(appContainer: Container) {
        const rseGateway = appContainer.get<RSEGatewayOutputPort>(GATEWAYS.RSE);

        const symbols: IOCSymbols = {
            CONTROLLER: CONTROLLERS.DELETE_RSE_ATTRIBUTE,
            USECASE_FACTORY: USECASE_FACTORY.DELETE_RSE_ATTRIBUTE,
            INPUT_PORT: INPUT_PORT.DELETE_RSE_ATTRIBUTE,
        };

        const useCaseConstructorArgs = [rseGateway];

        super(
            'DeleteRSEAttribute',
            DeleteRSEAttributeController,
            DeleteRSEAttributeUseCase,
            useCaseConstructorArgs,
            DeleteRSEAttributePresenter,
            false,
            symbols,
            undefined,
        );
    }
}
