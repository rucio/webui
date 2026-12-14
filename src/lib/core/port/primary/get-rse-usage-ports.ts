import { BaseAuthenticatedInputPort, BaseStreamingOutputPort } from '@/lib/sdk/primary-ports';
import { GetRSEUsageError, GetRSEUsageRequest, GetRSEUsageResponse } from '@/lib/core/usecase-models/get-rse-usage-usecase-models';
import { RSEUsageViewModel } from '@/lib/infrastructure/data/view-model/rse-usage';

/**
 * @interface GetRSEUsageInputPort representing the GetRSEUsage usecase.
 */
export interface GetRSEUsageInputPort extends BaseAuthenticatedInputPort<GetRSEUsageRequest> {}

/**
 * @interface GetRSEUsageOutputPort representing the GetRSEUsage presenter, which streams one usage record per source.
 */
export interface GetRSEUsageOutputPort extends BaseStreamingOutputPort<GetRSEUsageResponse, GetRSEUsageError, RSEUsageViewModel> {}
