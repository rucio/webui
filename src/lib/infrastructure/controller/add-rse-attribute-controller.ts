import { AddRSEAttributeRequest } from '@/lib/core/usecase-models/add-rse-attribute-usecase-models';
import { BaseController, TAuthenticatedControllerParameters } from '@/lib/sdk/controller';
import { AuthenticatedRequestModel } from '@/lib/sdk/usecase-models';
import { inject, injectable } from 'inversify';
import USECASE_FACTORY from '@/lib/infrastructure/ioc/ioc-symbols-usecase-factory';
import { Signal } from '@/lib/sdk/web';
import { AddRSEAttributeInputPort } from '@/lib/core/port/primary/add-rse-attribute-ports';

export type AddRSEAttributeControllerParameters = TAuthenticatedControllerParameters & {
    rseName: string;
    key: string;
    value: string;
};

@injectable()
class AddRSEAttributeController extends BaseController<AddRSEAttributeControllerParameters, AuthenticatedRequestModel<AddRSEAttributeRequest>> {
    constructor(@inject(USECASE_FACTORY.ADD_RSE_ATTRIBUTE) addRSEAttributeUseCase: (response: Signal) => AddRSEAttributeInputPort) {
        super(addRSEAttributeUseCase);
    }
    prepareRequestModel(parameters: AddRSEAttributeControllerParameters): AuthenticatedRequestModel<AddRSEAttributeRequest> {
        return {
            rucioAuthToken: parameters.rucioAuthToken,
            rseName: parameters.rseName,
            key: parameters.key,
            value: parameters.value,
        };
    }
}

export default AddRSEAttributeController;
