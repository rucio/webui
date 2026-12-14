import { BaseViewModel } from '@/lib/sdk/view-models';
import useStreamReader, { StreamingStatus } from '@/lib/infrastructure/hooks/useStreamReader';
import { useEffect, useState } from 'react';
import { GridApi, GridReadyEvent } from 'ag-grid-community';
import { useToast } from '@/lib/infrastructure/hooks/useToast';
import { BaseViewModelValidator } from '@/component-library/features/utils/BaseViewModelValidator';
import { alreadyStreamingToast, noApiToast } from '@/component-library/features/utils/list-toasts';

/**
 * Whether a streamed view model represents a table row. Records tagged with any
 * other kind (search progress, notices) are routed to onMetaRecord instead.
 */
export function isRowRecord(model: BaseViewModel): boolean {
    return ((model as any).kind ?? 'did') === 'did';
}

/**
 * Custom hook to handle streaming data into an AG Grid table.
 *
 * @template T - The type of data model to be used in the grid, extending {@link BaseViewModel}.
 * @param {T[]} [initialData] - Optional initial data to populate the grid with.
 * @param options.replaceRunning - Whether starting a search should replace an active stream.
 * @returns {Object} An object containing the following properties:
 * - `streamingHook` - The hook used for streaming data.
 * - `onGridReady` - Callback function to be used as an event handler for when the grid is ready.
 * - `startStreaming` - Function to start streaming data from a specified URL.
 * - `stopStreaming` - Function to stop the streaming of data.
 */
export default function useTableStreaming<T extends BaseViewModel>(
    initialData?: T[],
    options?: { onMetaRecord?: (record: T) => void; replaceRunning?: boolean },
) {
    const streamingHook = useStreamReader<T>();
    const [gridApi, setGridApi] = useState<GridApi<T> | null>(null);

    const { toast, dismiss } = useToast();
    const validator = new BaseViewModelValidator(toast);

    const onGridReady = (event: GridReadyEvent) => {
        setGridApi(event.api);
    };

    useEffect(() => {
        if (gridApi && initialData) {
            const validData = initialData.filter(element => validator.isValid(element));
            gridApi.setGridOption('rowData', validData);
        }
    }, [gridApi]);

    const onData = (data: T[]) => {
        const rows: T[] = [];
        data.forEach(element => {
            if (!isRowRecord(element)) {
                options?.onMetaRecord?.(element);
                return;
            }
            if (validator.isValid(element)) rows.push(element);
        });
        if (rows.length > 0) gridApi?.applyTransactionAsync({ add: rows });
    };

    const isRunning = streamingHook.status === StreamingStatus.RUNNING;

    const startStreaming = (url: string, fetchOptions?: RequestInit) => {
        if (isRunning && !options?.replaceRunning) {
            toast(alreadyStreamingToast);
            return;
        }

        if (gridApi) {
            if (isRunning) streamingHook.stop();

            // Hide active toasts
            dismiss();

            // Make sure there are no pending transactions
            gridApi.flushAsyncTransactions();

            // Empty the grid
            gridApi.setGridOption('rowData', []);

            // Reset the validator
            validator.reset();

            streamingHook.start({ url, onData, fetchOptions });
        } else {
            toast(noApiToast);
        }
    };

    const stopStreaming = () => {
        if (isRunning) {
            streamingHook.stop();
        }
    };

    return { streamingHook, onGridReady, startStreaming, stopStreaming, gridApi };
}
