import { AccountType, type KnownAccountType } from '@/lib/core/entity/rucio';
import * as navigation from '@/lib/infrastructure/utils/navigation';

type AccountListFilters = { account?: string; type?: KnownAccountType };

// Load the navigation module on the base revision so the missing export fails an assertion.
const { buildAccountsListUrl } = navigation as typeof navigation & {
    buildAccountsListUrl: (filters: AccountListFilters) => string;
};

describe('buildAccountsListUrl', () => {
    it('adds autoSearch when an account pattern or type is supplied', () => {
        expect(buildAccountsListUrl).toEqual(expect.any(Function));
        expect(buildAccountsListUrl({})).toBe('/accounts');

        const filters: AccountListFilters[] = [{ account: 'svc*' }, { type: AccountType.USER }, { account: 'svc*', type: AccountType.SERVICE }];
        for (const filter of filters) {
            const [path, query] = buildAccountsListUrl(filter).split('?');
            expect(path).toBe('/accounts');
            expect(Object.fromEntries(new URLSearchParams(query))).toEqual({ ...filter, autoSearch: 'true' });
        }
    });
});
