'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { MutationDialog } from '@/component-library/features/mutations/MutationDialog';
import { Input } from '@/component-library/atoms/form/input';
import { describedBy, FormField } from './FormField';

export interface AddRSEAttributeDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    rseName: string;
    existingKeys?: string[];
    onConfirm: (key: string, value: string) => void;
    /** Return an error message for an invalid key, or undefined when valid. Runs on non-empty input. */
    validateKey?: (key: string) => string | undefined;
    /** Return an error message for an invalid value, or undefined when valid. Runs on non-empty input. */
    validateValue?: (value: string) => string | undefined;
    loading?: boolean;
}

/**
 * Dialog for adding a new attribute to an RSE.
 * Validates that the key is non-empty and not a duplicate.
 *
 * @example
 * ```tsx
 * <AddRSEAttributeDialog
 *     open={isOpen}
 *     onOpenChange={setIsOpen}
 *     rseName="CERN-DISK"
 *     existingKeys={['fts', 'site']}
 *     onConfirm={(key, value) => handleAdd(key, value)}
 * />
 * ```
 */
export const AddRSEAttributeDialog: React.FC<AddRSEAttributeDialogProps> = ({
    open,
    onOpenChange,
    rseName,
    existingKeys = [],
    onConfirm,
    validateKey,
    validateValue,
    loading = false,
}) => {
    const [key, setKey] = useState('');
    const [value, setValue] = useState('');

    const trimmedKey = key.trim();
    const trimmedValue = value.trim();

    const keyError = trimmedKey ? (existingKeys.includes(trimmedKey) ? 'This attribute key already exists' : validateKey?.(trimmedKey)) : undefined;
    const valueError = trimmedValue ? validateValue?.(trimmedValue) : undefined;
    const invalid = !trimmedKey || !trimmedValue || !!keyError || !!valueError;

    useEffect(() => {
        if (open) {
            setKey('');
            setValue('');
        }
    }, [open]);

    const handleSubmit = () => {
        if (invalid) return;
        onConfirm(trimmedKey, trimmedValue);
    };

    return (
        <MutationDialog
            open={open}
            onOpenChange={onOpenChange}
            title="Add RSE Attribute"
            description={`Add a new attribute to ${rseName}.`}
            onSubmit={handleSubmit}
            submitLabel="Add Attribute"
            submitVariant="default"
            loading={loading}
            disabled={invalid}
        >
            <div className="space-y-4">
                <FormField id="attr-key" label="Key" required error={keyError}>
                    <Input
                        id="attr-key"
                        value={key}
                        onChange={e => setKey(e.target.value)}
                        placeholder="e.g., fts"
                        error={!!keyError}
                        aria-describedby={describedBy('attr-key-error', { error: keyError })}
                    />
                </FormField>
                <FormField id="attr-value" label="Value" required error={valueError}>
                    <Input
                        id="attr-value"
                        value={value}
                        onChange={e => setValue(e.target.value)}
                        placeholder="e.g., https://fts3.cern.ch:8446"
                        error={!!valueError}
                        aria-describedby={describedBy('attr-value-error', { error: valueError })}
                    />
                </FormField>
            </div>
        </MutationDialog>
    );
};
