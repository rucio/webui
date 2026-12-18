'use client';

import { CopyableHeading, Heading } from '@/component-library/atoms/misc/Heading';
import { AddRSEAttributeViewModel, DeleteRSEAttributeViewModel, RSEAttributeViewModel, RSEDetailsViewModel } from '@/lib/infrastructure/data/view-model/rse';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast, useToast } from '@/lib/infrastructure/hooks/useToast';
import { BaseViewModelValidator } from '@/component-library/features/utils/BaseViewModelValidator';
import { LoadingPage } from '@/component-library/pages/system/LoadingPage';
import { KeyValueWrapper } from '@/component-library/features/key-value/KeyValueWrapper';
import { KeyValueRow } from '@/component-library/features/key-value/KeyValueRow';
import { RSETypeBadge } from '@/component-library/features/badges/RSE/RSETypeBadge';
import { Checkbox } from '@/component-library/atoms/form/checkbox';
import { RSEAvailabilityBadge } from '@/component-library/features/badges/RSE/RSEAvailabilityBadge';
import { DetailsRSEProtocolsTable } from '@/component-library/pages/RSE/details/DetailsRSEProtocolsTable';
import { DetailsRSEAttributesTable } from '@/component-library/pages/RSE/details/DetailsRSEAttributesTable';
import { WarningField } from '@/component-library/features/fields/WarningField';
import { RSEDetailsProtocol } from '@/lib/core/entity/rucio';
import { InfoField } from '@/component-library/features/fields/InfoField';
import { Divider } from '@/component-library/atoms/misc/Divider';
import { Button } from '@/component-library/atoms/form/button';
import { HiPlus } from 'react-icons/hi';
import { AddRSEAttributeDialog, DeleteRSEAttributeDialog } from '@/component-library/features/mutations';
import { useState } from 'react';
import { usePermissions } from '@/lib/infrastructure/hooks/usePermissions';
import { invalidateForMutation, QUERY_KEYS } from '@/lib/infrastructure/query';
import { isValidRSEAttribute } from '@/lib/core/utils/rse-validation';

/**
 * A responsive divider component for RSE sections.
 *
 * Renders a horizontal divider on mobile/tablet and a vertical divider on lg+ screens.
 * Useful for visually separating sections across all screen sizes.
 *
 * @returns {React.ReactElement} The divider element.
 */
const RSESectionDivider = () => (
    <>
        {/* Horizontal divider for mobile/tablet */}
        <div className="w-full lg:hidden my-4">
            <Divider />
        </div>
        {/* Vertical divider for lg and above */}
        <div className="hidden lg:block h-auto mx-4">
            <Divider orientation="vertical" />
        </div>
    </>
);

const DetailsRSEKeyValues = ({ meta }: { meta: RSEDetailsViewModel }) => {
    return (
        <div className="rounded-lg bg-neutral-0 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 shadow-xs overflow-hidden">
            <KeyValueWrapper className="w-full p-6 flex flex-col gap-6">
                <div className="w-full flex flex-col lg:flex-row lg:gap-8">
                    <div className="flex flex-col flex-1">
                        <KeyValueRow name="Type">
                            <RSETypeBadge value={meta.rse_type} />
                        </KeyValueRow>
                        <KeyValueRow name="Availability">
                            <div className="flex flex-wrap gap-2">
                                {meta.availability_read && <RSEAvailabilityBadge operation="Read" />}
                                {meta.availability_write && <RSEAvailabilityBadge operation="Write" />}
                                {meta.availability_delete && <RSEAvailabilityBadge operation="Delete" />}
                            </div>
                        </KeyValueRow>
                        <KeyValueRow name="Volatile">
                            <Checkbox checked={meta.volatile} />
                        </KeyValueRow>
                    </div>
                    <RSESectionDivider />
                    <div className="flex flex-col flex-1">
                        <KeyValueRow name="Deterministic">
                            <Checkbox checked={meta.deterministic} />
                        </KeyValueRow>
                        <KeyValueRow name="Staging Area">
                            <Checkbox checked={meta.staging_area} />
                        </KeyValueRow>
                    </div>
                </div>
            </KeyValueWrapper>
        </div>
    );
};

const DetailsRSEAttributes = ({ attributes, rseName }: { attributes: RSEAttributeViewModel; rseName: string }) => {
    const { check, isReady } = usePermissions();
    const userCanAddRSEAttribute = isReady ? check('rse', 'add_attribute') : false;
    const userCanDeleteRSEAttribute = isReady ? check('rse', 'delete_attribute') : false;
    const queryClient = useQueryClient();

    const [isAddAttributeDialogOpen, setIsAddAttributeDialogOpen] = useState<boolean>(false);
    const openAddAttributeDialog = () => setIsAddAttributeDialogOpen(true);
    const closeAddAttributeDialog = () => setIsAddAttributeDialogOpen(false);

    const [attributeToDeleteKey, setAttributeToDeleteKey] = useState<string>('');
    const [isDeleteAttributeDialogOpen, setIsDeleteAttributeDialogOpen] = useState<boolean>(false);
    const openDeleteAttributeDialog = () => setIsDeleteAttributeDialogOpen(true);
    const closeDeleteAttributeDialog = () => setIsDeleteAttributeDialogOpen(false);

    const ATTRIBUTE_RULE = 'Use up to 30 letters, digits, and - _ \\ / . characters';
    const validateAttribute = (s: string) => (isValidRSEAttribute(s) ? undefined : ATTRIBUTE_RULE);

    const addAttributeMutation = useMutation({
        mutationFn: async ({ rseName, key, value }: { rseName: string; key: string; value: string }) => {
            const res = await fetch('/api/feature/add-rse-attribute', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ rseName: rseName, key: key, value: value }),
            });
            const viewModel: AddRSEAttributeViewModel = await res.json();
            if (!res.ok || viewModel.status !== 'success') throw viewModel;
            return viewModel;
        },
        onSuccess: () => {
            invalidateForMutation(queryClient, 'add-rse-attribute');
            closeAddAttributeDialog();
            toast({ variant: 'success', title: 'Attribute added' });
        },
        onError: (error: AddRSEAttributeViewModel) => {
            toast({ variant: 'error', title: 'Failed to add attribute', description: error.message || 'Failed to add attribute' });
        },
    });

    const deleteAttributeMutation = useMutation({
        mutationFn: async ({ rseName, key }: { rseName: string, key: string }) => {
            const res = await fetch(`/api/feature/delete-rse-attribute`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ rseName: rseName, key: key }),
            });
            const viewModel: DeleteRSEAttributeViewModel = await res.json();
            if (!res.ok || viewModel.status !== 'success') throw viewModel;
            return viewModel;
        },
        onSuccess: () => {
            invalidateForMutation(queryClient, 'delete-rse-attribute');
            closeDeleteAttributeDialog();
            toast({ variant: 'success', title: 'Attribute deleted' });
        },
        onError: () => {
            toast({ variant: 'error', title: 'Failed to delete attribute' });
        },
    })

    const busy = addAttributeMutation.isPending || deleteAttributeMutation.isPending;

    return (
        <div className="space-y-4">
            <div className="flex items-center">
                <Heading text="Attributes" size="md" />
                {attributes.attributes.length > 0 && (
                    <span className="ms-5 text-sm font-medium text-neutral-600 dark:text-neutral-400">{attributes.attributes.length}</span>
                )}
                {userCanAddRSEAttribute && (
                    <Button className="shrink-0 ms-auto" onClick={openAddAttributeDialog}>
                        <HiPlus className="mr-1 h-4 w-4" />
                        Add attribute
                    </Button>
                )}
            </div>
            {attributes.attributes.length !== 0 ? (
                <div className="rounded-lg bg-neutral-0 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 shadow-xs overflow-hidden h-[calc(100vh-20rem)]">
                    <DetailsRSEAttributesTable
                        attributes={attributes.attributes}
                        isAdmin={userCanDeleteRSEAttribute}
                        onDelete={(attribute) => {
                            openDeleteAttributeDialog();
                            setAttributeToDeleteKey(attribute.key)
                        }}
                        busy={busy}
                    />
                </div>
            ) : (
                <InfoField>
                    <span>No attributes found.</span>
                </InfoField>
            )}

            {userCanAddRSEAttribute && (
                <AddRSEAttributeDialog
                    open={isAddAttributeDialogOpen}
                    onOpenChange={setIsAddAttributeDialogOpen}
                    rseName={rseName}
                    validateKey={validateAttribute}
                    validateValue={validateAttribute}
                    onConfirm={(key, value) => addAttributeMutation.mutate({ rseName, key, value })}
                    existingKeys={attributes.attributes.map(a => a.key)}
                    loading={addAttributeMutation.isPending}
                />
            )}
            {userCanDeleteRSEAttribute && (
                <DeleteRSEAttributeDialog
                    open={isDeleteAttributeDialogOpen}
                    onOpenChange={setIsDeleteAttributeDialogOpen}
                    rseName={rseName}
                    attributeKey={attributeToDeleteKey}
                    onConfirm={() => deleteAttributeMutation.mutate({ rseName, key: attributeToDeleteKey })}
                    loading={deleteAttributeMutation.isPending}
                />
            )}
        </div>
    );
};

const DetailsRSEProtocols = ({ protocols }: { protocols: RSEDetailsProtocol[] }) => {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <Heading text="Protocols" size="md" />
                {protocols.length > 0 && <span className="text-sm font-medium text-neutral-600 dark:text-neutral-400">{protocols.length}</span>}
            </div>
            {protocols.length !== 0 ? (
                <div className="rounded-lg bg-neutral-0 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 shadow-xs overflow-hidden h-80">
                    <DetailsRSEProtocolsTable rowData={protocols} />
                </div>
            ) : (
                <InfoField>
                    <span>No protocols found.</span>
                </InfoField>
            )}
        </div>
    );
};

type DetailsRSEProps = {
    name: string;
    initialMeta?: RSEDetailsViewModel;
};

export const DetailsRSE = (props: DetailsRSEProps) => {
    const { toast } = useToast();
    const validator = new BaseViewModelValidator(toast);

    const queryMeta = async () => {
        const url = '/api/feature/get-rse?' + new URLSearchParams({ rseName: props.name });

        const res = await fetch(url);
        if (!res.ok) {
            try {
                const json = await res.json();
                toast({
                    title: 'Fatal error',
                    description: json.message,
                    variant: 'error',
                });
            } catch (e) {}
            throw new Error(res.statusText);
        }

        const json = await res.json();
        if (validator.isValid(json)) return json;

        return null;
    };

    const metaQueryKey = ['meta', props.name];
    const {
        data: meta,
        error: metaError,
        isFetching: isMetaFetching,
    } = useQuery<RSEDetailsViewModel>({
        queryKey: metaQueryKey,
        initialData: props.initialMeta,
        queryFn: queryMeta,
        enabled: !props.initialMeta,
        retry: false,
        refetchOnWindowFocus: false,
    });

    const queryAttributes = async () => {
        const url = '/api/feature/get-rse-attributes?' + new URLSearchParams({ rseName: props.name });

        const res = await fetch(url);
        if (!res.ok) throw new Error(res.statusText);

        const json = await res.json();
        if (validator.isValid(json)) return json;

        return null;
    };

    const {
        data: attributes,
        error: attributesError,
        isFetching: isAttributesFetching,
    } = useQuery<RSEAttributeViewModel>({
        queryKey: QUERY_KEYS.RSE_ATTRIBUTES,
        queryFn: queryAttributes,
        retry: false,
        refetchOnWindowFocus: false,
    });

    const hasError = metaError || attributesError;
    if (hasError) {
        return (
            <main className="min-h-screen bg-neutral-0 dark:bg-neutral-900 transition-colors duration-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
                    <WarningField>
                        <span>Could not load the RSE {props.name}.</span>
                    </WarningField>
                </div>
            </main>
        );
    }

    const isLoading = isMetaFetching || meta === undefined;
    if (isLoading) {
        return <LoadingPage message="Loading RSE details..." />;
    }

    return (
        <main className="min-h-screen bg-neutral-0 dark:bg-neutral-900 transition-colors duration-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
                <div className="flex flex-col space-y-6 w-full">
                    <header className="mb-2">
                        <CopyableHeading text={props.name} />
                    </header>
                    <DetailsRSEKeyValues meta={meta} />
                    <DetailsRSEProtocols protocols={meta.protocols} />
                    {attributes !== undefined && <DetailsRSEAttributes attributes={attributes} rseName={props.name} />}
                </div>
            </div>
        </main>
    );
};
