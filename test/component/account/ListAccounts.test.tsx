import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StreamingErrorType, StreamingStatus } from '@/lib/infrastructure/hooks/useStreamReader';
import { ListAccounts, streamUrl, pageQuery } from '@/component-library/pages/Account/list/ListAccounts';

const replace = jest.fn();
const push = jest.fn();
let params = new URLSearchParams();
jest.mock('next/navigation', () => ({
    useRouter: () => ({ replace, push }),
    usePathname: () => '/accounts',
    useSearchParams: () => params,
}));

const updateSession = jest.fn();
jest.mock('next-auth/react', () => ({
    __esModule: true,
    useSession: () => ({ data: { user: { rucioAccount: 'root' } }, status: 'authenticated', update: updateSession }),
}));

const toast = jest.fn();
jest.mock('@/lib/infrastructure/hooks/useToast', () => ({ useToast: () => ({ toast, dismiss: jest.fn() }) }));

let canCreate = true;
let manage = true;
let permissionsReady = true;
// Like Permix, check must not be relied on before the permissions are set up: here it throws to catch early calls.
jest.mock('@/lib/infrastructure/hooks/usePermissions', () => ({
    usePermissions: () => ({
        check: () => {
            if (!permissionsReady) throw new Error("[Permix]: Rules wasn't provided");
            return canCreate;
        },
        isReady: permissionsReady,
    }),
}));
jest.mock('@/component-library/features/feature-flags/FeatureProvider', () => ({ useFeature: () => manage }));

const startStreaming = jest.fn();
const gridApi = { flushAsyncTransactions: jest.fn(), getDisplayedRowCount: jest.fn(() => 0) };
let hook: any;
jest.mock('@/lib/infrastructure/hooks/useTableStreaming', () => ({
    __esModule: true,
    default: () => ({ onGridReady: jest.fn(), streamingHook: hook, startStreaming, stopStreaming: jest.fn(), gridApi }),
}));
jest.mock('@/component-library/pages/Account/list/ListAccountsTable', () => ({
    ListAccountsTable: () => <div data-testid="table" />,
}));

const renderPage = () => {
    const client = new QueryClient();
    const page = () => (
        <QueryClientProvider client={client}>
            <ListAccounts />
        </QueryClientProvider>
    );
    const view = render(page());
    return { ...view, rerenderPage: () => view.rerender(page()) };
};

beforeEach(() => {
    jest.clearAllMocks();
    params = new URLSearchParams();
    canCreate = true;
    permissionsReady = true;
    manage = true;
    hook = { status: StreamingStatus.STOPPED, error: undefined, start: jest.fn(), stop: jest.fn() };
    gridApi.getDisplayedRowCount.mockReturnValue(0);
});

describe('url helpers', () => {
    it('omit empty filters and map type to accountType', () => {
        expect(streamUrl({ account: '', type: 'ALL', identity: '' })).toBe('/api/feature/list-accounts');
        expect(streamUrl({ account: 'j*', type: 'GROUP', identity: '' })).toBe('/api/feature/list-accounts?account=j*&accountType=GROUP');
        expect(pageQuery({ account: 'j*', type: 'GROUP', identity: '' })).toBe('account=j*&type=GROUP');
    });
});

describe('ListAccounts', () => {
    it('pre-fills the filters from the URL and streams with those params', () => {
        params = new URLSearchParams('account=j*&type=GROUP');
        renderPage();
        expect(screen.getByLabelText('Name')).toHaveValue('j*');
        expect(startStreaming).toHaveBeenCalledWith('/api/feature/list-accounts?account=j*&accountType=GROUP');
        expect(replace).not.toHaveBeenCalled();
    });

    it('clears the Type and requests all active accounts when client navigation removes the query', () => {
        params = new URLSearchParams('type=SERVICE');
        const { rerenderPage } = renderPage();
        expect(screen.getByRole('combobox', { name: 'Type' })).toHaveTextContent('Service');
        expect(startStreaming).toHaveBeenCalledWith('/api/feature/list-accounts?accountType=SERVICE');

        params = new URLSearchParams();
        rerenderPage();

        expect({
            type: screen.getByRole('combobox', { name: 'Type' }).textContent,
            requests: startStreaming.mock.calls.map(([url]) => url),
        }).toEqual({
            type: 'All',
            requests: ['/api/feature/list-accounts?accountType=SERVICE', '/api/feature/list-accounts'],
        });
        expect(replace).not.toHaveBeenCalled();
    });

    it('applies a filtered autoSearch deep link to the mounted page', () => {
        params = new URLSearchParams('identity=old');
        const { rerenderPage } = renderPage();
        expect(screen.getByLabelText('Identity')).toHaveValue('old');
        expect(startStreaming).toHaveBeenCalledWith('/api/feature/list-accounts?identity=old');

        params = new URLSearchParams('account=svc*&type=SERVICE&autoSearch=true');
        rerenderPage();

        expect(screen.getByLabelText('Name')).toHaveValue('svc*');
        expect(screen.getByRole('combobox', { name: 'Type' })).toHaveTextContent('Service');
        expect(screen.getByLabelText('Identity')).toHaveValue('');
        expect(startStreaming).toHaveBeenCalledTimes(2);
        expect(startStreaming).toHaveBeenLastCalledWith('/api/feature/list-accounts?account=svc*&accountType=SERVICE');
        expect(replace).not.toHaveBeenCalled();
    });

    it('mirrors a submitted search in the URL without starting it again when the router updates', () => {
        params = new URLSearchParams('type=GROUP');
        const { rerenderPage } = renderPage();
        fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'ab*' } });
        fireEvent.change(screen.getByLabelText('Identity'), { target: { value: 'CN=ab+org' } });
        expect(startStreaming).toHaveBeenCalledTimes(1);
        expect(replace).not.toHaveBeenCalled();

        fireEvent.click(screen.getByRole('button', { name: 'Search' }));
        expect(replace).toHaveBeenCalledTimes(1);
        expect(replace).toHaveBeenCalledWith(expect.stringMatching(/^\/accounts\?/), { scroll: false });
        params = new URL(replace.mock.calls[0][0], 'https://example.test').searchParams;
        expect(Object.fromEntries(params)).toMatchObject({ account: 'ab*', type: 'GROUP', identity: 'CN=ab+org' });
        rerenderPage();

        expect(screen.getByLabelText('Name')).toHaveValue('ab*');
        expect(screen.getByLabelText('Identity')).toHaveValue('CN=ab+org');
        expect(screen.getByRole('combobox', { name: 'Type' })).toHaveTextContent('Group');
        expect(startStreaming.mock.calls.map(([url]) => url)).toEqual([
            '/api/feature/list-accounts?accountType=GROUP',
            '/api/feature/list-accounts?account=ab*&accountType=GROUP&identity=CN%3Dab%2Borg',
        ]);
        expect(replace).toHaveBeenCalledTimes(1);
    });

    it('offers "Open <name> directly" only for an exact name with zero rows after the stream finished', () => {
        params = new URLSearchParams('account=suspended-user');
        hook = { ...hook, status: StreamingStatus.RUNNING };
        const { rerender } = renderPage();
        expect(screen.queryByText(/Open suspended-user directly/)).not.toBeInTheDocument();
        hook = { ...hook, status: StreamingStatus.STOPPED };
        rerender(
            <QueryClientProvider client={new QueryClient()}>
                <ListAccounts />
            </QueryClientProvider>,
        );
        expect(screen.getByRole('link', { name: 'Open suspended-user directly' })).toHaveAttribute('href', '/account/suspended-user');
    });

    it('does not offer it for a wildcard name or when rows exist', () => {
        params = new URLSearchParams('account=j*');
        hook = { ...hook, status: StreamingStatus.RUNNING };
        const { rerender } = renderPage();
        hook = { ...hook, status: StreamingStatus.STOPPED };
        rerender(
            <QueryClientProvider client={new QueryClient()}>
                <ListAccounts />
            </QueryClientProvider>,
        );
        expect(screen.queryByText(/directly/)).not.toBeInTheDocument();
    });

    const finish = (rerender: (ui: React.ReactElement) => void, error?: any) => {
        hook = { ...hook, status: StreamingStatus.STOPPED, error };
        rerender(
            <QueryClientProvider client={new QueryClient()}>
                <ListAccounts />
            </QueryClientProvider>,
        );
    };

    it('offers the hint when the stream ends with NOT_FOUND for an exact name', () => {
        params = new URLSearchParams('account=gone');
        hook = { ...hook, status: StreamingStatus.RUNNING };
        const { rerender } = renderPage();
        finish(rerender, { type: StreamingErrorType.NOT_FOUND, message: 'none' });
        expect(screen.getByRole('link', { name: 'Open gone directly' })).toBeInTheDocument();
    });

    it('does not offer the hint when rows exist', () => {
        params = new URLSearchParams('account=jdoe');
        gridApi.getDisplayedRowCount.mockReturnValue(1);
        hook = { ...hook, status: StreamingStatus.RUNNING };
        const { rerender } = renderPage();
        finish(rerender);
        expect(screen.queryByText(/directly/)).not.toBeInTheDocument();
    });

    it('does not offer the hint after a manual stop with zero rows', () => {
        params = new URLSearchParams('account=jdoe');
        hook = { ...hook, status: StreamingStatus.RUNNING };
        const { rerender } = renderPage();
        fireEvent.click(screen.getByRole('button', { name: 'Stop' }));
        finish(rerender);
        expect(screen.queryByText(/directly/)).not.toBeInTheDocument();
    });

    it('shows a warning with Retry when the stream fails', () => {
        hook = { ...hook, error: { type: StreamingErrorType.NETWORK_ERROR, message: 'Boom' } };
        renderPage();
        expect(screen.getByText('Boom')).toBeInTheDocument();
        startStreaming.mockClear();
        fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
        expect(startStreaming).toHaveBeenCalledTimes(1);
    });

    it('hides Create account without permission or without accounts.manage', () => {
        canCreate = false;
        const { unmount } = renderPage();
        expect(screen.queryByRole('button', { name: 'Create account' })).not.toBeInTheDocument();
        unmount();
        canCreate = true;
        manage = false;
        renderPage();
        expect(screen.queryByRole('button', { name: 'Create account' })).not.toBeInTheDocument();
    });

    it('hides Create account until the permissions are ready', () => {
        permissionsReady = false;
        renderPage();
        expect(screen.queryByRole('button', { name: 'Create account' })).not.toBeInTheDocument();
    });

    it('creates an account and navigates to its identities tab', async () => {
        (global.fetch as any) = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ status: 'success', account: 'newacc' }) });
        renderPage();
        fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
        fireEvent.change(screen.getByLabelText(/Name/, { selector: '#create-account-name' }), { target: { value: 'newacc' } });
        fireEvent.click(screen.getAllByRole('button', { name: 'Create account' }).pop()!);
        await waitFor(() => expect(push).toHaveBeenCalledWith('/account/newacc?tab=identities'));
        expect(toast).toHaveBeenCalledWith(expect.objectContaining({ variant: 'success' }));
        expect((global.fetch as jest.Mock).mock.calls[0][0]).toBe('/api/feature/create-account');
    });

    it('keeps the dialog open and shows the server message on failure', async () => {
        (global.fetch as any) = jest.fn().mockResolvedValue({ ok: false, json: async () => ({ status: 'error', message: 'Name taken' }) });
        renderPage();
        fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
        fireEvent.change(screen.getByLabelText(/Name/, { selector: '#create-account-name' }), { target: { value: 'dup' } });
        fireEvent.click(screen.getAllByRole('button', { name: 'Create account' }).pop()!);
        expect(await screen.findByText('Name taken')).toBeInTheDocument();
        expect(push).not.toHaveBeenCalled();
    });

    it('shows a readable error when the server answers with a non-JSON body', async () => {
        (global.fetch as any) = jest.fn().mockResolvedValue({
            ok: false,
            status: 500,
            statusText: 'Internal Server Error',
            json: async () => {
                throw new SyntaxError('Unexpected token < in JSON');
            },
        });
        renderPage();
        fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
        fireEvent.change(screen.getByLabelText(/Name/, { selector: '#create-account-name' }), { target: { value: 'newacc' } });
        fireEvent.click(screen.getAllByRole('button', { name: 'Create account' }).pop()!);
        expect(await screen.findByText('Internal Server Error')).toBeInTheDocument();
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        expect(push).not.toHaveBeenCalled();
    });

    it('refreshes the session on permission_denied', async () => {
        (global.fetch as any) = jest.fn().mockResolvedValue({
            ok: false,
            status: 401,
            json: async () => ({
                status: 'error',
                errorType: 'permission_denied',
                message: 'Only the root account can create or delete accounts on this Rucio server.',
            }),
        });
        renderPage();
        fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
        fireEvent.change(screen.getByLabelText(/Name/, { selector: '#create-account-name' }), { target: { value: 'newacc' } });
        fireEvent.click(screen.getAllByRole('button', { name: 'Create account' }).pop()!);
        expect(await screen.findByText(/Only the root account can create/)).toBeInTheDocument();
        expect(updateSession).toHaveBeenCalled();
    });
});
