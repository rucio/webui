import { DeleteRSEAttributeRequest } from '@/lib/core/usecase-models/delete-rse-attributes-usecase-models';
import { BaseController, TAuthenticatedControllerParameters } from '@/lib/sdk/controller';
import { AuthenticatedRequestModel } from '@/lib/sdk/usecase-models';
import { inject, injectable } from 'inversify';
import USECASE_FACTORY from '@/lib/infrastructure/ioc/ioc-symbols-usecase-factory';
import { DeleteRSEAttributeInputPort } from '@/lib/core/port/primary/delete-rse-attribute-ports';
import { Signal } from '@/lib/sdk/web';

export type DeleteRSEAttributeControllerParameters = TAuthenticatedControllerParameters & {
    rseName: string;
    key: string;
};

@injectable()
class DeleteRSEAttributeController extends BaseController<
    DeleteRSEAttributeControllerParameters,
    AuthenticatedRequestModel<DeleteRSEAttributeRequest>
> {
    constructor(@inject(USECASE_FACTORY.DELETE_RSE_ATTRIBUTE) useCaseFactory: (response: Signal) => DeleteRSEAttributeInputPort) {
        super(useCaseFactory);
    }
    prepareRequestModel(parameters: DeleteRSEAttributeControllerParameters): AuthenticatedRequestModel<DeleteRSEAttributeRequest> {
        return {
            rucioAuthToken: parameters.rucioAuthToken,
            rseName: parameters.rseName,
            key: parameters.key,
        };
    }
}

export default DeleteRSEAttributeController;
