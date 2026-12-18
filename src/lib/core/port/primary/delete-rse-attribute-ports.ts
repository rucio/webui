import { BaseInputPort, BaseOutputPort } from '@/lib/sdk/primary-ports';
import {
    DeleteRSEAttributeError,
    DeleteRSEAttributeRequest,
    DeleteRSEAttributeResponse,
} from '@/lib/core/usecase-models/delete-rse-attributes-usecase-models';

export interface DeleteRSEAttributeInputPort extends BaseInputPort<DeleteRSEAttributeRequest> {}

export interface DeleteRSEAttributeOutputPort extends BaseOutputPort<DeleteRSEAttributeResponse, DeleteRSEAttributeError> {}
