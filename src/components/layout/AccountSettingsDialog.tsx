import { useMemo, useState, type FC } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import moment from 'moment';
import { Pencil } from 'lucide-react';
import { toast } from 'sonner';

import {
  Button,
  DateBox,
  DialogWrapper,
  Input,
  Select,
} from '@/components/common';
import { DATE_FORMAT_API, PHONE_REGEX } from '@/constants';
import { useTranslation } from '@/hooks';
import { useUpdateUserMutation } from '@/store/api';
import type { Profile, UpdateUserParams } from '@/types';
import { cn, getApiErrorMessage } from '@/utils';

export interface AccountSettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: Profile | null;
}

interface AccountFormValues {
  name: string;
  email: string;
  phone: string;
  gender: 'male' | 'female' | 'unspecified';
  birthday: string;
}

const accountValidationSchema = Yup.object({
  name: Yup.string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(200, 'Name must not exceed 200 characters')
    .required('Please enter your full name'),
  email: Yup.string()
    .trim()
    .email('Invalid email address')
    .max(200, 'Email must not exceed 200 characters')
    .required('Please enter your email'),
  phone: Yup.string().trim().matches(PHONE_REGEX, {
    message: 'Invalid phone number',
    excludeEmptyString: true,
  }),
  gender: Yup.string().oneOf(['male', 'female', 'unspecified']).required(),
  birthday: Yup.string(),
});

const getFieldClassName = (hasError: boolean) =>
  cn(
    'text-xs',
    hasError && 'border-red-400 focus:border-red-500 focus:ring-red-500/20',
  );

export const AccountSettingsDialog: FC<AccountSettingsDialogProps> = ({
  isOpen,
  onClose,
  currentUser,
}) => {
  const { trans } = useTranslation('account');
  const [updateUser, { isLoading: isUpdatingUser }] = useUpdateUserMutation();
  const [isEditing, setIsEditing] = useState(false);

  const accountInitialValues = useMemo<AccountFormValues>(
    () => ({
      name: currentUser?.name || '',
      email: currentUser?.email || '',
      phone: currentUser?.phone || '',
      gender:
        currentUser?.gender === 'male' || currentUser?.gender === 'female'
          ? currentUser.gender
          : 'unspecified',
      birthday: currentUser?.birthday || '',
    }),
    [currentUser],
  );

  const genderOptions = useMemo(
    () => [
      { value: 'male', label: trans('Male') },
      { value: 'female', label: trans('Female') },
      { value: 'unspecified', label: trans('Unspecified') },
    ],
    [trans],
  );

  const accountFormik = useFormik<AccountFormValues>({
    initialValues: accountInitialValues,
    validationSchema: accountValidationSchema,
    enableReinitialize: true,
    validateOnBlur: true,
    validateOnChange: true,
    onSubmit: async (values, { setFieldError, resetForm, setSubmitting }) => {
      if (!currentUser) return;

      const body: UpdateUserParams['body'] = {};
      if (values.name !== accountInitialValues.name) body.name = values.name;
      if (values.email !== accountInitialValues.email) {
        body.email = values.email;
      }
      if (values.phone !== accountInitialValues.phone) {
        body.phone = values.phone;
      }
      if (values.gender !== accountInitialValues.gender) {
        body.gender = values.gender;
      }
      if (values.birthday !== accountInitialValues.birthday) {
        body.birthday = values.birthday;
      }

      try {
        await updateUser({ id: currentUser.id, body }).unwrap();
        resetForm({ values });
        toast.success(trans('Account information updated successfully'));
        setIsEditing(false);
      } catch (error: unknown) {
        const errorMessage =
          getApiErrorMessage(
            error,
            trans('Failed to update account information. Please try again.'),
          ) || trans('Failed to update account information. Please try again.');
        const apiErrors =
          typeof error === 'object' && error !== null && 'data' in error
            ? (error as { data?: { errors?: Record<string, string[]> } }).data
                ?.errors
            : undefined;

        if (apiErrors) {
          Object.entries(apiErrors).forEach(([field, messages]) => {
            const formField = field as keyof AccountFormValues;
            const message = Array.isArray(messages) ? messages[0] : undefined;
            if (message && formField in accountInitialValues) {
              setFieldError(formField, message);
            }
          });
        } else {
          setFieldError('email', errorMessage);
        }
        toast.error(errorMessage);
      } finally {
        setSubmitting(false);
      }
    },
  });

  const handleClose = () => {
    accountFormik.resetForm();
    setIsEditing(false);
    onClose();
  };

  const handleCancel = () => {
    accountFormik.resetForm();
    setIsEditing(false);
  };

  if (!currentUser) return null;

  const accountSubmitting = isUpdatingUser || accountFormik.isSubmitting;
  const accountSaveDisabled =
    accountSubmitting || !accountFormik.isValid || !accountFormik.dirty;

  return (
    <DialogWrapper
      isOpen={isOpen}
      onClose={handleClose}
      title={trans('Account settings')}
      maxWidth="lg"
      bodyClassName="p-5"
      footer={
        isEditing ? (
          <div className="flex justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCancel}
              disabled={accountSubmitting}
            >
              {trans('Cancel')}
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => accountFormik.handleSubmit()}
              disabled={accountSaveDisabled}
            >
              {accountSubmitting ? trans('Saving...') : trans('Save Changes')}
            </Button>
          </div>
        ) : (
          <div className="flex justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClose}
            >
              {trans('Close')}
            </Button>
          </div>
        )
      }
    >
      {/* User Header Summary Card */}
      <div className="mb-5 flex items-center gap-3 rounded-field border border-slate-200 bg-slate-50 p-3">
        {currentUser.avatar ? (
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="size-11 rounded-full object-cover"
          />
        ) : (
          <div className="flex size-11 items-center justify-center rounded-full bg-rose-400 text-sm font-bold text-white">
            {currentUser.name.slice(0, 2).toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-slate-900">
            {currentUser.name}
          </p>
          <p className="truncate text-xs text-slate-500">{currentUser.email}</p>
        </div>
      </div>

      {/* Account Info Form */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            {trans('Account information')}
          </h2>
          {!isEditing && (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary/80 transition-colors cursor-pointer"
            >
              <Pencil className="size-3.5" />
              <span>{trans('Edit')}</span>
            </button>
          )}
        </div>
        <form
          onSubmit={accountFormik.handleSubmit}
          className="flex flex-col gap-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="account-name"
                className="text-xs font-bold text-slate-700"
              >
                {trans('Name')} <span className="ml-0.5 text-red-500">*</span>
              </label>
              <Input
                id="account-name"
                disabled={!isEditing}
                placeholder={trans('Enter your full name')}
                {...accountFormik.getFieldProps('name')}
                className={getFieldClassName(
                  Boolean(
                    accountFormik.touched.name && accountFormik.errors.name,
                  ),
                )}
              />
              {accountFormik.touched.name && accountFormik.errors.name && (
                <p className="mt-0.5 text-xs text-red-500">
                  {trans(accountFormik.errors.name)}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="account-email"
                className="text-xs font-bold text-slate-700"
              >
                {trans('Email')} <span className="ml-0.5 text-red-500">*</span>
              </label>
              <Input
                id="account-email"
                type="email"
                disabled={!isEditing}
                placeholder={trans('Enter your email')}
                {...accountFormik.getFieldProps('email')}
                className={getFieldClassName(
                  Boolean(
                    accountFormik.touched.email && accountFormik.errors.email,
                  ),
                )}
              />
              {accountFormik.touched.email && accountFormik.errors.email && (
                <p className="mt-0.5 text-xs text-red-500">
                  {trans(accountFormik.errors.email)}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="account-phone"
                className="text-xs font-bold text-slate-700"
              >
                {trans('Phone')}
              </label>
              <Input
                id="account-phone"
                type="tel"
                disabled={!isEditing}
                placeholder={trans('Enter phone number')}
                {...accountFormik.getFieldProps('phone')}
                className={getFieldClassName(
                  Boolean(
                    accountFormik.touched.phone && accountFormik.errors.phone,
                  ),
                )}
              />
              {accountFormik.touched.phone && accountFormik.errors.phone && (
                <p className="mt-0.5 text-xs text-red-500">
                  {trans(accountFormik.errors.phone)}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-700">
                {trans('Gender')}
              </label>
              <Select
                options={genderOptions}
                isDisabled={!isEditing}
                value={genderOptions.find(
                  (option) => option.value === accountFormik.values.gender,
                )}
                onChange={(option) => {
                  accountFormik.setFieldTouched('gender', true, false);
                  accountFormik.setFieldValue(
                    'gender',
                    option?.value || 'unspecified',
                    true,
                  );
                }}
                placeholder={trans('Select gender')}
              />
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-xs font-bold text-slate-700">
                {trans('Birthday')}
              </label>
              <DateBox
                value={
                  accountFormik.values.birthday
                    ? new Date(accountFormik.values.birthday)
                    : undefined
                }
                onChange={(date: Date | undefined) => {
                  accountFormik.setFieldTouched('birthday', true, false);
                  accountFormik.setFieldValue(
                    'birthday',
                    date ? moment(date).format(DATE_FORMAT_API) : '',
                    true,
                  );
                }}
                disabled={!isEditing}
                clearable
                placeholder={trans('Select date')}
              />
            </div>
          </div>
        </form>
      </section>
    </DialogWrapper>
  );
};
