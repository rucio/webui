import { parseAtlasDIDScope } from '@/lib/core/utils/atlas-did-name';

export const SCOPE_DELIMITER = ':';

export const parseDIDPattern = (
    pattern: string | null | undefined,
    userName: string | undefined = undefined,
    forAtlas: boolean = false,
): { scope: string | null; name: string | null } => {
    const patternParts = pattern?.split(SCOPE_DELIMITER);
    if (patternParts && patternParts.length >= 2) {
        return {
            scope: patternParts[0] || null,
            name: patternParts.slice(1).join(SCOPE_DELIMITER) || null,
        };
    }
    if (forAtlas && pattern) {
        return {
            scope: parseAtlasDIDScope(pattern, userName),
            name: pattern,
        };
    }
    return { scope: null, name: null };
};
