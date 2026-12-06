import { useMemo, useState, type FC } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

import { Button, DialogWrapper, Input } from '@/components/common';
import { useTranslation } from '@/hooks';
import { useUpdatePasswordUserMutation } from '@/store/api';
import type { Profile } from '@/types';
import { cn, getApiErrorMessage } from '@/utils';

export interface ChangePasswordDialogProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: Profile | null;
}

interface PasswordFormValues {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const passwordValidationSchema = Yup.object({
  currentPassword: Yup.string().required('Please enter your current password'),
  newPassword: Yup.string()
    .min(5, 'Password must be at least 5 characters')
    .matches(
      /[a-z]/,
      'Password must contain lowercase, uppercase, number and special character',
    )
    .matches(
      /[A-Z]/,
      'Password must contain lowercase, uppercase, number and special character',
    )
    .matches(
      /[0-9]/,
      'Password must contain lowercase, uppercase, number and special character',
    )
    .matches(
      /[^A-Za-z0-9]/,
      'Password must contain lowercase, uppercase, number and special character',
    )
    .required('Please enter a new password'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('newPassword')], 'Passwords must match')
    .required('Please confirm your new password'),
});

const getFieldClassName = (hasError: boolean) =>
  cn(
    'text-xs',
    hasError && 'border-red-400 focus:border-red-500 focus:ring-red-500/20',
  );

export const ChangePasswordDialog: FC<ChangePasswordDialogProps> = ({
  isOpen,
  onClose,
  currentUser,
}) => {
  const { trans } = useTranslation('account');
  const [updatePassword, { isLoading: isUpdatingPassword }] =
    useUpdatePasswordUserMutation();

  const [isCurrentPasswordVisible, setIsCurrentPasswordVisible] =
    useState(false);
  const [isNewPasswordVisible, setIsNewPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    useState(false);

  const initialValues = useMemo<PasswordFormValues>(
    () => ({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    }),
    [],
  );

  const formik = useFormik<PasswordFormValues>({
    initialValues,
    validationSchema: passwordValidationSchema,
    enableReinitialize: true,
    validateOnBlur: true,
    validateOnChange: true,
    onSubmit: async (values, { resetForm, setFieldError, setSubmitting }) => {
      if (!currentUser) return;

      try {
        await updatePassword({
          id: currentUser.id,
          body: {
            current_password: values.currentPassword,
            new_password: values.newPassword,
          },
        }).unwrap();
        resetForm();
        setIsCurrentPasswordVisible(false);
        setIsNewPasswordVisible(false);
        setIsConfirmPasswordVisible(false);
        toast.success(trans('Password changed successfully'));
        onClose();
      } catch (error: unknown) {
        const errorMessage =
          getApiErrorMessage(
            error,
            trans('Failed to change password. Please try again.'),
          ) || trans('Failed to change password. Please try again.');
        setFieldError('currentPassword', errorMessage);
        toast.error(errorMessage);
      } finally {
        setSubmitting(false);
      }
    },
  });

  const handleClose = () => {
    formik.resetForm();
    setIsCurrentPasswordVisible(false);
    setIsNewPasswordVisible(false);
    setIsConfirmPasswordVisible(false);
    onClose();
  };

  if (!currentUser) return null;

  const isSubmitting = isUpdatingPassword || formik.isSubmitting;
  const isSaveDisabled = isSubmitting || !formik.isValid || !formik.dirty;

  const renderPasswordField = (
    field: keyof PasswordFormValues,
    label: string,
    placeholder: string,
    visible: boolean,
    setVisible: (visible: boolean) => void,
  ) => {
    const fieldError = formik.errors[field];
    const isTouched = formik.touched[field];

    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={field} className="text-xs font-bold text-slate-700">
          {label} <span className="ml-0.5 text-red-500">*</span>
        </label>
        <div className="relative">
          <Input
            id={field}
            type={visible ? 'text' : 'password'}
            placeholder={placeholder}
            {...formik.getFieldProps(field)}
            className={cn(
              'pr-9 text-xs',
              getFieldClassName(Boolean(isTouched && fieldError)),
            )}
          />
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={trans(visible ? 'Hide password' : 'Show password')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
          >
            {visible ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>
        {isTouched && fieldError && (
          <p className="mt-0.5 text-xs text-red-500">{trans(fieldError)}</p>
        )}
      </div>
    );
  };

  return (
    <DialogWrapper
      isOpen={isOpen}
      onClose={handleClose}
      title={trans('Change password')}
      maxWidth="md"
      bodyClassName="p-5"
      footer={
        <div className="flex justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            {trans('Cancel')}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => formik.handleSubmit()}
            disabled={isSaveDisabled}
          >
            {isSubmitting ? trans('Updating...') : trans('Update password')}
          </Button>
        </div>
      }
    >
      <form onSubmit={formik.handleSubmit} className="flex flex-col gap-4">
        {renderPasswordField(
          'currentPassword',
          trans('Current Password'),
          trans('Enter current password'),
          isCurrentPasswordVisible,
          setIsCurrentPasswordVisible,
        )}
        {renderPasswordField(
          'newPassword',
          trans('New Password'),
          trans('Enter new password'),
          isNewPasswordVisible,
          setIsNewPasswordVisible,
        )}
        {renderPasswordField(
          'confirmPassword',
          trans('Confirm New Password'),
          trans('Re-enter new password'),
          isConfirmPasswordVisible,
          setIsConfirmPasswordVisible,
        )}
      </form>
    </DialogWrapper>
  );
};
