import { BaseErrorResponseModel, BaseResponseModel } from '@/lib/sdk/usecase-models';

export interface AddRSEAttributeRequest {
    rseName: string;
    key: string;
    value: string;
}

export interface AddRSEAttributeResponse extends BaseResponseModel {}

export interface AddRSEAttributeError extends BaseErrorResponseModel {}
