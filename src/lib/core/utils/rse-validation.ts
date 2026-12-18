export const RSE_NAME_REGEX = /^[A-Z]+(-[A-Z]+)*$/;
export const RSE_ATTRIBUTE_REGEX = /^[a-zA-Z0-9\-_\\/.]{1,30}$/;

export const isValidRSEName = (s: string) => RSE_NAME_REGEX.test(s);
export const isValidRSEAttribute = (s: string) => RSE_ATTRIBUTE_REGEX.test(s);

export const checkRSEName = (rseName: string) => (typeof rseName === 'string' && isValidRSEName(rseName) ? undefined : `Invalid RSE name`);

export const checkRSEAttribute = (part: 'key' | 'value', s: string): string | undefined =>
    typeof s === 'string' && isValidRSEAttribute(s) ? undefined : `Invalid attribute ${part}`;
