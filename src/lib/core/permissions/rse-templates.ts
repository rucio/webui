import { PermissionRules } from './permission-schema';

/**
 * Admin template: full access to all RSE actions.
 */
export const adminRSETemplate = (): Pick<PermissionRules, 'rse'> => ({
    rse: {
        add_attribute: true,
        delete_attribute: true,
    },
});

/**
 * User template: zero access to RSE actions.
 */
export const userRSETemplate = (): Pick<PermissionRules, 'rse'> => ({
    rse: {
        add_attribute: false,
        delete_attribute: false,
    },
});
