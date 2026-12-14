import { BaseStreamingPresenter } from '@/lib/sdk/presenter';
import { GetRSEUsageError, GetRSEUsageResponse } from '@/lib/core/usecase-models/get-rse-usage-usecase-models';
import { GetRSEUsageOutputPort } from '@/lib/core/port/primary/get-rse-usage-ports';
import { getEmptyRSEUsageViewModel, RSEUsageViewModel } from '@/lib/infrastructure/data/view-model/rse-usage';

export default class GetRSEUsagePresenter
    extends BaseStreamingPresenter<GetRSEUsageResponse, GetRSEUsageError, RSEUsageViewModel>
    implements GetRSEUsageOutputPort
{
    streamResponseModelToViewModel(responseModel: GetRSEUsageResponse): RSEUsageViewModel {
        const viewModel: RSEUsageViewModel = {
            ...responseModel,
        };
        return viewModel;
    }

    streamErrorModelToViewModel(error: GetRSEUsageError): RSEUsageViewModel {
        const errorViewModel: RSEUsageViewModel = getEmptyRSEUsageViewModel();
        errorViewModel.message = `${error.name}: ${error.message}`;
        return errorViewModel;
    }

    convertErrorModelToViewModel(errorModel: GetRSEUsageError): { viewModel: RSEUsageViewModel; status: number } {
        const viewModel: RSEUsageViewModel = getEmptyRSEUsageViewModel();

        // gateway errors
        const message = errorModel.message || errorModel.name;
        viewModel.message = message;
        const errorCode = errorModel.code || 500;
        return {
            status: errorCode,
            viewModel: viewModel,
        };
    }
}
