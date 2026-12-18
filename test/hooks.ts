
import en from '../src/translations/en.json';
import fr from '../src/translations/fr.json';
import { setLang } from '../src/utils/localize.utils';

/*!
 * Flatten the translation files like it is done by esbuild
 */

function flatten(
    value: object,
    prefix: string = '',
    result: Record<string, string> = {},
): object {
    for (const [key, child] of Object.entries(value)) {
        const path = prefix ? `${prefix}.${key}` : key;
        if (typeof child === 'string') {
            result[path] = child;
        } else if (child && typeof child === 'object' && !Array.isArray(child)) {
            flatten(child, path, result);
        }
    }
    return result;
}

function flattenTranslations(translations: object) {
    Object.assign(translations, flatten(translations));
}

export const mochaHooks = {
    beforeAll() {
        setLang('en');
        flattenTranslations(en);
        flattenTranslations(fr);
    }
};
