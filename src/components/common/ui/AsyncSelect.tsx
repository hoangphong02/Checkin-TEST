import { useTranslation } from '@/hooks';
import type { TOption } from '@/types';
import { cn } from '@/utils';
import { type ReactNode, useEffect, useMemo, useState } from 'react';
import type { GroupBase, StylesConfig } from 'react-select';
import ReactAsyncSelect from 'react-select/async';

export type TAsyncSelect<OptionType = TOption> = {
  loadOptions: (
    inputValue: string,
    callback?: (options: readonly OptionType[]) => void,
  ) => Promise<readonly OptionType[]> | void;
  defaultOptions?: boolean | readonly OptionType[];
  cacheOptions?: boolean;
  value?: OptionType | null;
  onChange?: (option: OptionType | null) => void;
  placeholder?: ReactNode;
  className?: string;
  isDisabled?: boolean;
  isClearable?: boolean;
  size?: 'default' | 'sm';
  formatOptionLabel?: (option: OptionType) => ReactNode;
  getOptionLabel?: (option: OptionType) => string;
  getOptionValue?: (option: OptionType) => string;
  messageNoOptions?: string;
  menuPlacement?: 'auto' | 'bottom' | 'top';
  menuPosition?: 'absolute' | 'fixed';
  menuPortalTarget?: HTMLElement | null;
  classNamePrefix?: string;
  hideBorder?: boolean;
  autoFocus?: boolean;
  isLoading?: boolean;
};

export function AsyncSelect<OptionType extends TOption = TOption>(
  props: TAsyncSelect<OptionType>,
) {
  const {
    loadOptions,
    defaultOptions = true,
    cacheOptions = true,
    value,
    onChange,
    placeholder,
    className,
    isDisabled = false,
    isClearable = false,
    size = 'default',
    formatOptionLabel,
    getOptionLabel,
    getOptionValue,
    messageNoOptions,
    menuPlacement = 'auto',
    menuPosition,
    menuPortalTarget,
    classNamePrefix = 'react-select',
    hideBorder = false,
    autoFocus = false,
    isLoading = false,
  } = props;

  const [mounted, setMounted] = useState(false);
  const { trans } = useTranslation();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // LOGIC: Bypass Radix UI scroll lock which intercepts wheel events on the document
    const stopScrollLock = (e: WheelEvent | TouchEvent) => {
      const target = e.target as HTMLElement;
      if (
        target &&
        target.closest &&
        target.closest('.react-select-menu-container')
      ) {
        e.stopPropagation();
      }
    };

    window.addEventListener('wheel', stopScrollLock, { capture: true });
    window.addEventListener('touchmove', stopScrollLock, { capture: true });

    return () => {
      window.removeEventListener('wheel', stopScrollLock, { capture: true });
      window.removeEventListener('touchmove', stopScrollLock, {
        capture: true,
      });
    };
  }, []);

  const portalTarget =
    menuPortalTarget !== undefined
      ? menuPortalTarget
      : mounted && typeof document !== 'undefined'
        ? document.body
        : undefined;

  const effectiveMenuPosition =
    menuPosition !== undefined
      ? menuPosition
      : portalTarget
        ? 'fixed'
        : 'absolute';

  const customStyles: StylesConfig<
    OptionType,
    false,
    GroupBase<OptionType>
  > = useMemo(
    () => ({
      option: (base, state) => ({
        ...base,
        backgroundColor: state.isSelected
          ? '#ffebd6'
          : state.isFocused
            ? '#f8fafc'
            : '#ffffff',
        color: state.isSelected ? '#c25e00' : '#334155',
        fontWeight: state.isSelected ? 600 : 500,
        fontSize: size === 'sm' ? '0.7rem' : '0.75rem',
        cursor: 'pointer',
        ':active': {
          ...base[':active'],
          backgroundColor: '#ffebd6',
        },
      }),
      menu: (base) => ({
        ...base,
        zIndex: 10050,
        marginTop: '4px',
      }),
      menuPortal: (base) => ({
        ...base,
        zIndex: 10050,
      }),
      menuList: (base) => ({
        ...base,
        maxHeight: 200,
        overflowY: 'auto',
        padding: '4px',
      }),
      indicatorSeparator: () => ({
        display: 'none',
      }),
      dropdownIndicator: (base) => ({
        ...base,
        padding: size === 'sm' ? '2px 4px' : '4px 8px',
      }),
    }),
    [size],
  );

  const heightClass =
    size === 'sm'
      ? '!min-h-7.5 !h-7.5 !text-[11px]'
      : '!min-h-10 !h-10 !text-xs';

  return (
    <ReactAsyncSelect<OptionType, false>
      cacheOptions={cacheOptions}
      defaultOptions={defaultOptions}
      loadOptions={loadOptions}
      value={value || null}
      onChange={(newValue) => onChange?.(newValue as OptionType | null)}
      placeholder={placeholder ?? trans('Select')}
      className={className ?? ''}
      menuPortalTarget={portalTarget}
      isDisabled={isDisabled}
      isClearable={isClearable}
      autoFocus={autoFocus}
      isLoading={isLoading}
      menuPosition={effectiveMenuPosition}
      menuPlacement={menuPlacement}
      formatOptionLabel={formatOptionLabel}
      getOptionLabel={getOptionLabel}
      getOptionValue={getOptionValue}
      noOptionsMessage={() =>
        messageNoOptions ? messageNoOptions : trans('No options')
      }
      classNamePrefix={classNamePrefix}
      classNames={{
        control: ({ isFocused, isDisabled }) =>
          cn(
            '!rounded-field shadow-2xs font-medium transition-all',
            heightClass,
            isDisabled
              ? '!bg-slate-50 !border-slate-300 !cursor-not-allowed shadow-none'
              : '!bg-white cursor-pointer',
            !isDisabled &&
              (hideBorder
                ? '!border-transparent'
                : isFocused
                  ? '!border-primary-navy !ring-1 !ring-primary-navy'
                  : '!border-slate-200/90 hover:!border-slate-300'),
          ),
        valueContainer: () => (size === 'sm' ? '!px-2 !py-0' : '!px-3 !py-0'),
        singleValue: ({ isDisabled }) =>
          cn(isDisabled ? '!text-slate-400' : '!text-slate-900'),
        placeholder: () => '!text-slate-400',
        dropdownIndicator: ({ isDisabled }) =>
          cn(
            isDisabled
              ? '!text-slate-400 !cursor-not-allowed'
              : '!text-slate-400 hover:!text-slate-600',
          ),
        menu: () =>
          'react-select-menu-container !rounded-field text-xs !border !border-slate-200 !shadow-lg !bg-white overflow-hidden',
        menuPortal: () => 'react-select-menu-portal !z-10050',
        option: ({ isFocused }) =>
          cn(
            '!rounded-tile !transition-colors',
            size === 'sm' ? '!px-2.5 !py-1.5' : '!px-3 !py-2',
            isFocused && '!bg-slate-50',
          ),
      }}
      styles={customStyles}
    />
  );
}
