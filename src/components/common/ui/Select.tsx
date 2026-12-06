import { useTranslation } from '@/hooks';
import type { TOption } from '@/types';
import { cn } from '@/utils';
import { type ReactNode, useEffect, useMemo, useState } from 'react';
import ReactSelect, { type GroupBase, type StylesConfig } from 'react-select';
import CreatableSelect from 'react-select/creatable';

type SingleSelectProps = {
  isMulti?: false;
  value?: TOption | null;
  onChange?: (option: TOption | null) => void;
};

type MultiSelectProps = {
  isMulti: true;
  value?: TOption[] | readonly TOption[] | null;
  onChange?: (options: readonly TOption[]) => void;
};

export type TSelectBase = {
  'aria-label'?: string;
  options?: TOption[];
  placeholder?: ReactNode;
  className?: string;
  isDisabled?: boolean;
  isClearable?: boolean;
  isSearchable?: boolean;
  isCreatable?: boolean;
  size?: 'default' | 'sm';
  formatOptionLabel?: (option: TOption) => ReactNode;
  formatCreateLabel?: (inputValue: string) => ReactNode;
  getOptionLabel?: (option: TOption) => string;
  messageNoOptions?: string;
  hideMultiValueRemove?: boolean;
  multiValueWhite?: boolean;
  menuPlacement?: 'auto' | 'bottom' | 'top';
  menuPosition?: 'absolute' | 'fixed';
  menuPortalTarget?: HTMLElement | null;
  classNamePrefix?: string;
  hideBorder?: boolean;
  autoFocus?: boolean;
  defaultMenuIsOpen?: boolean;
};

export type TSelect = TSelectBase & (SingleSelectProps | MultiSelectProps);

export const Select = (props: TSelect) => {
  const {
    'aria-label': ariaLabel,
    options,
    value,
    onChange,
    placeholder,
    className,
    isDisabled = false,
    isClearable = false,
    isSearchable = true,
    isCreatable = false,
    isMulti = false,
    size = 'default',
    formatOptionLabel,
    formatCreateLabel,
    getOptionLabel,
    messageNoOptions,
    hideMultiValueRemove = false,
    multiValueWhite = false,
    menuPlacement = 'auto',
    menuPosition,
    menuPortalTarget,
    classNamePrefix,
    hideBorder = false,
    autoFocus = false,
    defaultMenuIsOpen = false,
  } = props;
  const [mounted, setMounted] = useState(false);
  const { trans } = useTranslation();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // Bypass Radix UI scroll lock which intercepts wheel events on the document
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
    TOption,
    boolean,
    GroupBase<TOption>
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
      multiValue: (base) => ({
        ...base,
        backgroundColor: '#f1f5f9',
        borderRadius: '6px',
        margin: '2px 3px',
        ...(multiValueWhite
          ? {
              backgroundColor: '#ffffff',
              border: 'none',
            }
          : {}),
      }),
      multiValueLabel: (base) => ({
        ...base,
        color: '#1e293b',
        fontSize: size === 'sm' ? '0.7rem' : '0.75rem',
        fontWeight: 600,
        padding: '2px 4px',
      }),
      multiValueRemove: (base) => ({
        ...base,
        borderRadius: '0 5px 5px 0',
        color: '#64748b',
        cursor: 'pointer',
        ':hover': {
          backgroundColor: '#fee2e2',
          color: '#ef4444',
        },
        ...(hideMultiValueRemove ? { display: 'none' } : {}),
      }),
      indicatorSeparator: () => ({
        display: 'none',
      }),
      dropdownIndicator: (base) => ({
        ...base,
        padding: size === 'sm' ? '2px 4px' : '4px 8px',
      }),
    }),
    [multiValueWhite, hideMultiValueRemove, size],
  );

  const heightClass = isMulti
    ? size === 'sm'
      ? '!min-h-7.5 h-auto !text-[11px]'
      : '!min-h-10 h-auto !text-xs'
    : size === 'sm'
      ? '!min-h-7.5 !h-7.5 !text-[11px]'
      : '!min-h-10 !h-10 !text-xs';

  const SelectComponent = isCreatable ? CreatableSelect : ReactSelect;

  return (
    <SelectComponent<TOption, boolean>
      aria-label={ariaLabel}
      isMulti={isMulti}
      options={options}
      value={value || null}
      onChange={(newValue) => {
        if (isMulti) {
          const multiOnChange = onChange as
            ((options: readonly TOption[]) => void) | undefined;
          multiOnChange?.((newValue as readonly TOption[]) || []);
        } else {
          const singleOnChange = onChange as
            ((option: TOption | null) => void) | undefined;
          singleOnChange?.((newValue as TOption | null) || null);
        }
      }}
      placeholder={placeholder ?? trans('Select')}
      className={className ? className : ''}
      menuPortalTarget={portalTarget}
      isDisabled={isDisabled}
      isClearable={isClearable}
      isSearchable={isSearchable}
      autoFocus={autoFocus}
      defaultMenuIsOpen={defaultMenuIsOpen}
      menuPosition={effectiveMenuPosition}
      menuPlacement={menuPlacement}
      formatOptionLabel={formatOptionLabel}
      formatCreateLabel={
        formatCreateLabel
          ? formatCreateLabel
          : (inputValue) => trans('Create "{{value}}"', { value: inputValue })
      }
      getOptionLabel={getOptionLabel}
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
        valueContainer: () =>
          size === 'sm'
            ? isMulti
              ? '!px-1.5 !py-1'
              : '!px-2 !py-0'
            : isMulti
              ? '!px-2 !py-1'
              : '!px-3 !py-0',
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
};
