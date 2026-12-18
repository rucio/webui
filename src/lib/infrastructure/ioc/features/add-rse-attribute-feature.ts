import { BaseFeature, IOCSymbols } from '@/lib/sdk/ioc-helpers';
import AddRSEAttributeController, { AddRSEAttributeControllerParameters } from '@/lib/infrastructure/controller/add-rse-attribute-controller';
import { AddRSEAttributeError, AddRSEAttributeRequest, AddRSEAttributeResponse } from '@/lib/core/usecase-models/add-rse-attribute-usecase-models';
import { AddRSEAttributeViewModel } from '@/lib/infrastructure/data/view-model/rse';
import { FeatureKey } from '@/lib/core/entity/feature-config';
import { Container } from 'inversify';
import GATEWAYS from '@/lib/infrastructure/ioc/ioc-symbols-gateway';
import RSEGatewayOutputPort from '@/lib/core/port/secondary/rse-gateway-output-port';
import CONTROLLERS from '@/lib/infrastructure/ioc/ioc-symbols-controllers';
import USECASE_FACTORY from '@/lib/infrastructure/ioc/ioc-symbols-usecase-factory';
import INPUT_PORT from '@/lib/infrastructure/ioc/ioc-symbols-input-port';
import { AddRSEAttributeUseCase } from '@/lib/core/use-case/add-rse-attribute-usecase';
import AddRSEAttributePresenter from '@/lib/infrastructure/presenter/add-rse-attribute-presenter';

export default class AddRSEAttributeFeature extends BaseFeature<
    AddRSEAttributeControllerParameters,
    AddRSEAttributeRequest,
    AddRSEAttributeResponse,
    AddRSEAttributeError,
    AddRSEAttributeViewModel,
    FeatureKey
> {
    constructor(appContainer: Container) {
        const rseGateway = appContainer.get<RSEGatewayOutputPort>(GATEWAYS.RSE);

        const symbols: IOCSymbols = {
            CONTROLLER: CONTROLLERS.ADD_RSE_ATTRIBUTE,
            USECASE_FACTORY: USECASE_FACTORY.ADD_RSE_ATTRIBUTE,
            INPUT_PORT: INPUT_PORT.ADD_RSE_ATTRIBUTE,
        };
        const useCaseConstructorArgs = [rseGateway];

        super(
            'AddRSEAttribute',
            AddRSEAttributeController,
            AddRSEAttributeUseCase,
            useCaseConstructorArgs,
            AddRSEAttributePresenter,
            false,
            symbols,
            undefined,
        );
    }
}
