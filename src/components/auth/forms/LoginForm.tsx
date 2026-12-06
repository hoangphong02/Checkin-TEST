import { ROUTE } from '@/constants';
import { Button, Spinner } from '@/components/common';
import { useTranslation } from '@/hooks';
import { useLoginMutation } from '@/store/api';
import type { AuthMode, LoginFormValues } from '@/types';
import { getApiErrorMessage } from '@/utils';
import { useNavigate } from '@tanstack/react-router';
import { Field, Form, Formik } from 'formik';
import { ArrowRight, Check, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useState, type FC } from 'react';
import { toast } from 'sonner';
import * as Yup from 'yup';

export interface LoginFormProps {
  onSwitchMode?: (mode: AuthMode) => void;
  onSuccess?: () => void;
}

const loginValidationSchema = Yup.object().shape({
  email: Yup.string()
    .email('Email không đúng định dạng')
    .required('Vui lòng nhập địa chỉ email'),
  password: Yup.string()
    .min(5, 'Mật khẩu phải có ít nhất 5 ký tự')
    .required('Vui lòng nhập mật khẩu'),
  rememberMe: Yup.boolean().optional(),
});

export const LoginForm: FC<LoginFormProps> = ({ onSwitchMode, onSuccess }) => {
  const { trans } = useTranslation();
  const navigate = useNavigate();
  const [loginMutation, { isLoading }] = useLoginMutation();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const initialValues: LoginFormValues = {
    email: '',
    password: '',
    rememberMe: true,
  };

  const handleSubmit = async (values: LoginFormValues) => {
    try {
      await loginMutation(values).unwrap();
      toast.success(trans('Login successful'));
      if (onSuccess) {
        onSuccess();
      } else {
        navigate({ to: ROUTE.HOME });
      }
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          trans('Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.'),
        ),
      );
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={loginValidationSchema}
      validateOnBlur={false}
      onSubmit={handleSubmit}
    >
      {({ errors, submitCount, setFieldValue, values }) => (
        <Form className="min-h-55 flex flex-col justify-between" noValidate>
          <div className="space-y-3">
            {/* Email Field */}
            <div>
              <div className="group relative flex items-center">
                <div className="pointer-events-none absolute left-3.5 flex items-center text-neutral-400 group-focus-within:text-neutral-800 transition-colors duration-150">
                  <Mail className="size-4" />
                </div>
                <Field
                  id="email"
                  name="email"
                  type="email"
                  placeholder="name@example.com"
                  className={`w-full h-11 rounded-xl border bg-white pl-10 pr-4 text-sm text-neutral-800 placeholder:text-neutral-400 transition-all duration-150 focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/5 focus:outline-none ${
                    submitCount > 0 && errors.email
                      ? 'border-red-400'
                      : 'border-neutral-200 focus:border-neutral-900'
                  }`}
                />
              </div>
              {submitCount > 0 && errors.email && (
                <p className="text-xs text-red-500 mt-1 pl-1">{errors.email}</p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <div className="group relative flex items-center">
                <div className="pointer-events-none absolute left-3.5 flex items-center text-neutral-400 group-focus-within:text-neutral-800 transition-colors duration-150">
                  <Lock className="size-4" />
                </div>
                <Field
                  id="password"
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

            {/* Options Row: Remember Me & Forgot Password */}
            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center gap-2 cursor-pointer select-none group">
                <span
                  className={`size-[18px] rounded-[5px] border flex items-center justify-center transition-all duration-150 ${
                    values.rememberMe
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-400 bg-white group-hover:border-neutral-600'
                  }`}
                >
                  {values.rememberMe && (
                    <Check className="size-3 stroke-[3] animate-pop-in" />
                  )}
                </span>
                <input
                  type="checkbox"
                  checked={values.rememberMe}
                  onChange={(e) =>
                    setFieldValue('rememberMe', e.target.checked)
                  }
                  className="sr-only"
                />
                <span className="text-xs text-neutral-600 group-hover:text-neutral-900 transition-colors">
                  {trans('Ghi nhớ')}
                </span>
              </label>

              <button
                type="button"
                onClick={() => onSwitchMode?.('forgot_password')}
                className="text-xs font-normal text-amber-500 hover:text-amber-600 transition-colors uppercase tracking-wider cursor-pointer"
              >
                {trans('QUÊN MẬT KHẨU?')}
              </button>
            </div>
          </div>

          {/* Submit Button (Height = 44px) */}
          <div className="pt-2">
            <Button
              type="submit"
              disabled={isLoading}
              variant="dark"
              className="w-full group"
            >
              {isLoading ? (
                <>
                  <Spinner size={16} className="text-white" />
                  <span>{trans('Loading')}</span>
                </>
              ) : (
                <>
                  <span>{trans('Login')}</span>
                  <ArrowRight className="size-4 group-hover:translate-x-0.5 transition-transform duration-150" />
                </>
              )}
            </Button>
          </div>
        </Form>
      )}
    </Formik>
  );
};
