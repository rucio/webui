import { BaseInputPort, BaseOutputPort } from '@/lib/sdk/primary-ports';
import { AddRSEAttributeError, AddRSEAttributeRequest, AddRSEAttributeResponse } from '@/lib/core/usecase-models/add-rse-attribute-usecase-models';

export interface AddRSEAttributeInputPort extends BaseInputPort<AddRSEAttributeRequest> {}

export interface AddRSEAttributeOutputPort extends BaseOutputPort<AddRSEAttributeResponse, AddRSEAttributeError> {}
