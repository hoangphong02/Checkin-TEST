import { ROUTE } from '@/constants';
import { Button, Spinner } from '@/components/common';
import { useTranslation } from '@/hooks';
import { useResetPasswordMutation } from '@/store/api';
import type { ResetPasswordFormValues } from '@/types';
import { getApiErrorMessage } from '@/utils';
import { Link, useNavigate } from '@tanstack/react-router';
import { Field, Form, Formik } from 'formik';
import { ArrowRight, Eye, EyeOff, Lock } from 'lucide-react';
import { useState, type FC } from 'react';
import { toast } from 'sonner';
import * as Yup from 'yup';

export interface ResetPasswordFormProps {
  token?: string;
  email?: string;
  onSuccess?: () => void;
}

const resetPasswordValidationSchema = Yup.object().shape({
  password: Yup.string()
    .min(5, 'Mật khẩu phải có ít nhất 5 ký tự')
    .required('Vui lòng nhập mật khẩu mới'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password')], 'Mật khẩu xác nhận không khớp')
    .required('Vui lòng xác nhận lại mật khẩu'),
});

export const ResetPasswordForm: FC<ResetPasswordFormProps> = ({
  token = '',
  email = '',
  onSuccess,
}) => {
  const { trans } = useTranslation();
  const navigate = useNavigate();
  const [resetPasswordMutation, { isLoading }] = useResetPasswordMutation();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    useState(false);

  const initialValues: ResetPasswordFormValues = {
    password: '',
    confirmPassword: '',
  };

  const handleSubmit = async (values: ResetPasswordFormValues) => {
    if (!token || !email) {
      toast.error(
        trans(
          'Đường dẫn không hợp lệ hoặc đã hết hạn. Vui lòng gửi lại yêu cầu quên mật khẩu.',
        ),
      );
      return;
    }

    try {
      await resetPasswordMutation({
        email,
        token,
        password: values.password,
      }).unwrap();

      toast.success(
        trans(
          'Đặt lại mật khẩu thành công! Vui lòng đăng nhập với mật khẩu mới.',
        ),
      );
      if (onSuccess) {
        onSuccess();
      } else {
        navigate({ to: ROUTE.AUTH });
      }
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          trans('Đặt lại mật khẩu thất bại. Vui lòng thử lại.'),
        ),
      );
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={resetPasswordValidationSchema}
      validateOnBlur={false}
      onSubmit={handleSubmit}
    >
      {({ errors, submitCount }) => (
        <Form className="space-y-4" noValidate>
          <div className="space-y-3">
            {/* New Password Field */}
            <div>
              <label
                htmlFor="reset-new-password"
                className="block text-xs font-medium text-neutral-700 mb-1"
              >
                {trans('Mật khẩu mới')}
              </label>
              <div className="group relative flex items-center">
                <div className="pointer-events-none absolute left-3.5 flex items-center text-neutral-400 group-focus-within:text-neutral-800 transition-colors duration-150">
                  <Lock className="size-4" />
                </div>
                <Field
                  id="reset-password"
                  name="password"
                  type={isPasswordVisible ? 'text' : 'password'}
                  placeholder="••••••••"
                  className={`w-full h-11 rounded-xl border bg-white pl-10 pr-10 text-sm text-neutral-800 placeholder:text-neutral-400 transition-all duration-150 focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/5 focus:outline-none ${
                    submitCount > 0 && errors.password
                      ? 'border-red-400'
                      : 'border-neutral-200 focus:border-neutral-900'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                  tabIndex={-1}
                  className="absolute right-3.5 flex items-center text-neutral-400 hover:text-neutral-700 transition-colors duration-150 cursor-pointer"
                  aria-label={
                    isPasswordVisible
                      ? trans('Ẩn mật khẩu')
                      : trans('Hiển thị mật khẩu')
                  }
                >
                  {isPasswordVisible ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              {submitCount > 0 && errors.password && (
                <p className="text-xs text-red-500 mt-1 pl-1">
                  {errors.password}
                </p>
              )}
            </div>

            {/* Confirm Password Field */}
            <div>
              <label
                htmlFor="reset-confirm-password"
                className="block text-xs font-medium text-neutral-700 mb-1"
              >
                {trans('Xác nhận mật khẩu')}
              </label>
              <div className="group relative flex items-center">
                <div className="pointer-events-none absolute left-3.5 flex items-center text-neutral-400 group-focus-within:text-neutral-800 transition-colors duration-150">
                  <Lock className="size-4" />
                </div>
                <Field
                  id="reset-confirm-password"
                  name="confirmPassword"
                  type={isConfirmPasswordVisible ? 'text' : 'password'}
                  placeholder="••••••••"
                  className={`w-full h-11 rounded-xl border bg-white pl-10 pr-10 text-sm text-neutral-800 placeholder:text-neutral-400 transition-all duration-150 focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/5 focus:outline-none ${
                    submitCount > 0 && errors.confirmPassword
                      ? 'border-red-400'
                      : 'border-neutral-200 focus:border-neutral-900'
                  }`}
                />
                <button
                  type="button"
                  onClick={() =>
                    setIsConfirmPasswordVisible(!isConfirmPasswordVisible)
                  }
                  tabIndex={-1}
                  className="absolute right-3.5 flex items-center text-neutral-400 hover:text-neutral-700 transition-colors duration-150 cursor-pointer"
                  aria-label={
                    isConfirmPasswordVisible
                      ? trans('Ẩn mật khẩu')
                      : trans('Hiển thị mật khẩu')
                  }
                >
                  {isConfirmPasswordVisible ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              {submitCount > 0 && errors.confirmPassword && (
                <p className="text-xs text-red-500 mt-1 pl-1">
                  {errors.confirmPassword}
                </p>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 pt-2">
            <Button
              type="submit"
              disabled={isLoading}
              variant="dark"
              className="w-full group"
            >
              {isLoading ? (
                <>
                  <Spinner size={16} className="text-white" />
                  <span>{trans('Đang xử lý...')}</span>
                </>
              ) : (
                <>
                  <span>{trans('Đặt lại mật khẩu')}</span>
                  <ArrowRight className="size-4 text-neutral-400 group-hover:translate-x-0.5 group-hover:text-white transition-all duration-150" />
                </>
              )}
            </Button>

            <Button
              asChild
              variant="link"
              className="w-full text-neutral-600 hover:text-neutral-900 font-normal text-xs"
            >
              <Link to={ROUTE.AUTH}>{trans('← Quay lại đăng nhập')}</Link>
            </Button>
          </div>
        </Form>
      )}
    </Formik>
  );
};
