import { z } from 'zod';
import {
    accountAttributeKeyField,
    accountAttributeShape,
    accountIdentityKeyShape,
    accountLimitKeyShape,
    accountNameField,
} from '@/lib/infrastructure/api-schemas/common';

describe('common account schema fragments', () => {
    it('accountNameField accepts valid names and reports the custom message', () => {
        expect(accountNameField.safeParse('jdoe').success).toBe(true);
        expect(accountNameField.safeParse('Bad Name').error?.issues[0]?.message).toBe('Invalid account name');
    });

    it('accountAttributeKeyField and accountAttributeShape validate key and value', () => {
        expect(accountAttributeKeyField.safeParse('admin').success).toBe(true);
        expect(accountAttributeKeyField.safeParse('bad key').error?.issues[0]?.message).toBe('Invalid attribute key');
        const schema = z.object(accountAttributeShape);
        expect(schema.safeParse({ account: 'jdoe', key: 'k', value: 'v' }).success).toBe(true);
        expect(schema.safeParse({ account: 'jdoe', key: 'k', value: 'bad value' }).error?.issues[0]?.message).toBe('Invalid attribute value');
    });

    it('accountIdentityKeyShape requires account, a non-blank identity and a known auth type', () => {
        const schema = z.object(accountIdentityKeyShape);
        expect(schema.safeParse({ account: 'jdoe', identity: 'me', authType: 'USERPASS' }).success).toBe(true);
        expect(schema.safeParse({ account: 'jdoe', identity: '  ', authType: 'USERPASS' }).error?.issues[0]?.message).toBe('Identity is required');
        expect(schema.safeParse({ account: 'jdoe', identity: 'me', authType: 'NOPE' }).success).toBe(false);
    });

    it('accountLimitKeyShape requires account, locality and an RSE expression', () => {
        const schema = z.object(accountLimitKeyShape);
        expect(schema.safeParse({ account: 'jdoe', locality: 'global', rseExpression: 'X' }).success).toBe(true);
        expect(schema.safeParse({ account: 'jdoe', locality: 'other', rseExpression: 'X' }).success).toBe(false);
        expect(schema.safeParse({ account: 'jdoe', locality: 'local', rseExpression: '' }).error?.issues[0]?.message).toBe(
            'RSE expression is required',
        );
    });
});
