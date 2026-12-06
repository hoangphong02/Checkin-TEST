import { locales } from '@/locales';
import { useAppSelector } from '@/store/hooks';
import { selectCurrentLanguage } from '@/store/selectors';

export const useTranslation = (defaultNamespace = 'default') => {
  const currentLanguage = useAppSelector(selectCurrentLanguage);

  const trans = (
    key: string,
    params?: Record<string, string | number>,
    name = defaultNamespace,
  ): string => {
    const locale = locales[currentLanguage];
    // LOGIC: 2-Tier Fallback: Scoped Namespace -> Default Namespace -> Raw English Key
    let result = locale[name]?.[key] ?? locale['default']?.[key] ?? key;

    if (params) {
      Object.entries(params).forEach(([paramKey, paramVal]) => {
        result = result.replace(
          new RegExp(`{{${paramKey}}}`, 'g'),
          String(paramVal),
        );
      });
    }

    return result;
  };

  return { trans };
};
