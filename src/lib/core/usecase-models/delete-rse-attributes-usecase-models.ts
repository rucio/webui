import { BaseErrorResponseModel, BaseResponseModel } from '@/lib/sdk/usecase-models';

export interface DeleteRSEAttributeRequest {
    rseName: string;
    key: string;
}

export interface DeleteRSEAttributeResponse extends BaseResponseModel {}

export interface DeleteRSEAttributeError extends BaseErrorResponseModel {}
