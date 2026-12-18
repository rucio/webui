import { DeleteRSEAttributeError, DeleteRSEAttributeResponse } from '@/lib/core/usecase-models/delete-rse-attributes-usecase-models';
import { BasePresenter } from '@/lib/sdk/presenter';
import { DeleteRSEAttributeViewModel, generateEmptyRSEMutationViewModel, RSEMutationViewModel } from '@/lib/infrastructure/data/view-model/rse';

export default class DeleteRSEAttributePresenter extends BasePresenter<
    DeleteRSEAttributeResponse,
    DeleteRSEAttributeError,
    DeleteRSEAttributeViewModel
> {
    convertResponseModelToViewModel(responseModel: DeleteRSEAttributeResponse): { viewModel: RSEMutationViewModel; status: number } {
        return { status: 200, viewModel: { status: 'success' } };
    }
    convertErrorModelToViewModel(errorModel: DeleteRSEAttributeError): { viewModel: RSEMutationViewModel; status: number } {
        const viewModel: DeleteRSEAttributeViewModel = generateEmptyRSEMutationViewModel();
        viewModel.message = errorModel.message;
        return {
            status: errorModel.code || 500,
            viewModel: viewModel,
        };
    }
}
