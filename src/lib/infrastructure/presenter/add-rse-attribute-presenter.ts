import { AddRSEAttributeError, AddRSEAttributeResponse } from '@/lib/core/usecase-models/add-rse-attribute-usecase-models';
import { BasePresenter } from '@/lib/sdk/presenter';
import { AddRSEAttributeViewModel, generateEmptyRSEMutationViewModel } from '@/lib/infrastructure/data/view-model/rse';

export default class AddRSEAttributePresenter extends BasePresenter<AddRSEAttributeResponse, AddRSEAttributeError, AddRSEAttributeViewModel> {
    convertResponseModelToViewModel(responseModel: AddRSEAttributeResponse): { viewModel: AddRSEAttributeViewModel; status: number } {
        return { status: 200, viewModel: { status: 'success' } };
    }

    convertErrorModelToViewModel(errorModel: AddRSEAttributeError): { viewModel: AddRSEAttributeViewModel; status: number } {
        const viewModel: AddRSEAttributeViewModel = generateEmptyRSEMutationViewModel();
        viewModel.message = errorModel.message;
        return {
            status: errorModel.code,
            viewModel: viewModel,
        };
    }
}
