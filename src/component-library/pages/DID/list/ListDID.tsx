'use client';

import { DIDMetaViewModel, DIDViewModel } from '@/lib/infrastructure/data/view-model/did';
import { DIDType } from '@/lib/core/entity/rucio';
import React, { useContext, useEffect, useRef, useState } from 'react';
import { StreamingStatus } from '@/lib/infrastructure/hooks/useStreamReader';
import { SelectionChangedEvent } from 'ag-grid-community';
import { useToast } from '@/lib/infrastructure/hooks/useToast';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ListDIDTable } from '@/component-library/pages/DID/list/ListDIDTable';
import { BaseViewModelValidator } from '@/component-library/features/utils/BaseViewModelValidator';
import { ListDIDMeta } from '@/component-library/pages/DID/list/meta/ListDIDMeta';
import useTableStreaming from '@/lib/infrastructure/hooks/useTableStreaming';
import { DIDSearchPanel, DIDSearchParams } from '@/component-library/features/search/DIDSearchPanel';
import { NOTICE_COPY } from '@/component-library/features/search/DIDSearchOverlay';
import { ListDIDsViewModel } from '@/lib/infrastructure/data/view-model/list-did';
import { parseDIDPattern, SCOPE_DELIMITER } from '@/component-library/features/utils/parsers';
import { UserNameTheme } from '@/app/(rucio)/dids/ListDIDClient';

export interface ListDIDProps {
    firstPattern?: string;
    initialData?: DIDViewModel[];
    autoSearch?: boolean;
    initialType?: DIDType;
    isAtlasNamingConvention?: boolean;
    onSearchStart?: (params: DIDSearchParams) => void;
}

export const ListDID = (props: ListDIDProps) => {
    const { toast } = useToast();
    // A shared validator
    const validator = new BaseViewModelValidator(toast);

    // Search progress trail, fed by the non-row records the All cascade emits
    const [metaRecords, setMetaRecords] = useState<ListDIDsViewModel[]>([]);

    // The type the current results were searched with. All can return any type,
    // so that is the only case where a type column tells the user something.
    const [searchedType, setSearchedType] = useState<DIDType>(props.initialType ?? DIDType.ALL);

    // List handling
    const { onGridReady, streamingHook, startStreaming, stopStreaming, gridApi } = useTableStreaming<DIDViewModel>(props.initialData, {
        onMetaRecord: record => {
            const model = record as unknown as ListDIDsViewModel;
            setMetaRecords(prev => [...prev, model]);

            // Wildcard notices are advice the user has to act on rather than a
            // description of the results, so they get a toast. 'files-skipped' in
            // particular arrives alongside rows, where the empty state never shows.
            const code = model.kind === 'notice' ? model.notice?.code : undefined;
            if (code === 'refine-wildcard' || code === 'files-skipped') {
                toast({
                    variant: 'warning',
                    title: NOTICE_COPY[code].primary,
                    description: NOTICE_COPY[code].secondary,
                });
            }
        },
    });

    // Track if auto-search has already been performed
    const hasAutoSearched = useRef(false);

    const userName = useContext(UserNameTheme);

    // Auto-search logic - trigger search when autoSearch=true and grid is ready (only once)
    useEffect(() => {
        if (!hasAutoSearched.current && props.autoSearch && gridApi && props.firstPattern) {
            hasAutoSearched.current = true;
            // let query: string | undefined;
            const parsed = parseDIDPattern(props.firstPattern, userName, props.isAtlasNamingConvention);
            if (parsed.scope && parsed.name) {
                const query = parsed.scope + SCOPE_DELIMITER + parsed.name;
                const params = new URLSearchParams({
                    query: query,
                    type: props.initialType ?? DIDType.ALL,
                });
                const url = '/api/feature/list-dids?' + params;
                startStreaming(url);
            }
        }
    }, [gridApi]); // Only depend on gridApi

    // Meta handling

    const [selectedItem, setSelectedItem] = useState<DIDViewModel | null>(null);

    // A function passed to the table
    const onSelectionChanged = (event: SelectionChangedEvent) => {
        const selectedRows = event.api.getSelectedRows();
        if (selectedRows.length === 1) {
            setSelectedItem(selectedRows[0] as DIDViewModel);
        } else {
            setSelectedItem(null);
        }
    };

    const queryMeta = async () => {
        if (selectedItem !== null) {
            const params = new URLSearchParams({ scope: selectedItem.scope, name: selectedItem.name });
            const url = '/api/feature/get-did-meta?' + params;

            const res = await fetch(url);
            if (!res.ok) throw new Error(res.statusText);

            const json = await res.json();
            if (validator.isValid(json)) return json;
        }
        return null;
    };

    const metaQueryKey = ['meta'];
    const {
        data: meta,
        error: metaError,
        isFetching: isMetaFetching,
        refetch: refetchMeta,
    } = useQuery<DIDMetaViewModel>({
        queryKey: metaQueryKey,
        queryFn: queryMeta,
        enabled: false,
        retry: false,
    });
    const queryClient = useQueryClient();

    // When an item in the table is selected, update the meta
    useEffect(() => {
        const refetch = async () => {
            // Make sure the result is always fresh
            await queryClient.cancelQueries({ queryKey: metaQueryKey });
            refetchMeta();
        };

        refetch();
    }, [selectedItem]);

    // Handle errors with loading the meta
    useEffect(() => {
        if (metaError === null) return;
        toast({
            variant: 'error',
            title: 'Fatal error',
            description: 'Cannot retrieve metadata.',
        });
    }, [metaError]);

    return (
        <div className="flex flex-col space-y-6 w-full">
            {/* Search Panel */}
            <div className="rounded-lg bg-neutral-0 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 shadow-xs p-6">
                <DIDSearchPanel
                    isRunning={streamingHook.status === StreamingStatus.RUNNING}
                    startStreaming={startStreaming}
                    stopStreaming={stopStreaming}
                    initialPattern={props.firstPattern}
                    autoSearch={props.autoSearch}
                    initialType={props.initialType}
                    isAtlasNamingConvention={props.isAtlasNamingConvention}
                    onSearchStart={params => {
                        setMetaRecords([]);
                        setSearchedType(params.type);
                        props.onSearchStart?.(params);
                    }}
                />
            </div>

            {/* Results Section */}
            <div className="flex flex-col lg:flex-row gap-6 lg:h-[calc(100vh-20rem)]">
                {/* Table */}
                <div className="lg:flex-1 rounded-lg bg-neutral-0 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 shadow-xs overflow-hidden h-[60vh] lg:h-full">
                    <ListDIDTable
                        streamingHook={streamingHook}
                        onSelectionChanged={onSelectionChanged}
                        onGridReady={onGridReady}
                        showTypeColumn={searchedType === DIDType.ALL}
                        searchRecords={metaRecords}
                    />
                </div>

                {/* Metadata Panel */}
                <div className="w-full lg:w-96 shrink-0 lg:h-full">
                    <ListDIDMeta meta={meta} isLoading={isMetaFetching} hasError={metaError !== null} />
                </div>
            </div>
        </div>
    );
};
