import { Button, Spinner } from '@/components/common';
import { useTranslation } from '@/hooks';
import { useRegisterMutation } from '@/store/api';
import type { AuthMode, RegisterFormValues } from '@/types';
import { getApiErrorMessage } from '@/utils';
import { Field, Form, Formik } from 'formik';
import { ArrowRight, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { useState, type FC } from 'react';
import { toast } from 'sonner';
import * as Yup from 'yup';

export interface RegisterFormProps {
  onSwitchMode?: (mode: AuthMode) => void;
  onSuccess?: () => void;
}

const registerValidationSchema = Yup.object().shape({
  name: Yup.string()
    .min(2, 'Họ tên phải có ít nhất 2 ký tự')
    .max(200, 'Họ tên không được vượt quá 200 ký tự')
    .required('Vui lòng nhập họ và tên'),
  email: Yup.string()
    .email('Email không đúng định dạng')
    .max(200, 'Email không được vượt quá 200 ký tự')
    .required('Vui lòng nhập địa chỉ email'),
  password: Yup.string()
    .min(5, 'Mật khẩu phải có ít nhất 5 ký tự')
    .required('Vui lòng nhập mật khẩu'),
});

export const RegisterForm: FC<RegisterFormProps> = ({
  onSwitchMode,
  onSuccess,
}) => {
  const { trans } = useTranslation();
  const [registerMutation, { isLoading }] = useRegisterMutation();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const initialValues: RegisterFormValues = {
    name: '',
    email: '',
    password: '',
  };

  const handleSubmit = async (values: RegisterFormValues) => {
    try {
      await registerMutation({
        name: values.name,
        email: values.email,
        password: values.password,
      }).unwrap();
      toast.success(trans('Registration successful'));
      if (onSuccess) {
        onSuccess();
      } else {
        onSwitchMode?.('login');
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, trans('Registration failed')));
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={registerValidationSchema}
      validateOnBlur={false}
      onSubmit={handleSubmit}
    >
      {({ errors, submitCount }) => (
        <Form className="min-h-55 flex flex-col justify-between" noValidate>
          <div className="space-y-3">
            {/* Full Name Field */}
            <div>
              <div className="group relative flex items-center">
                <div className="pointer-events-none absolute left-3.5 flex items-center text-neutral-400 group-focus-within:text-neutral-800 transition-colors duration-150">
                  <User className="size-4" />
                </div>
                <Field
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Nguyễn Văn A"
                  className={`w-full h-11 rounded-xl border bg-white pl-10 pr-4 text-sm text-neutral-800 placeholder:text-neutral-400 transition-all duration-150 focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/5 focus:outline-none ${
                    submitCount > 0 && errors.name
                      ? 'border-red-400'
                      : 'border-neutral-200 focus:border-neutral-900'
                  }`}
                />
              </div>
              {submitCount > 0 && errors.name && (
                <p className="text-xs text-red-500 mt-1 pl-1">{errors.name}</p>
              )}
            </div>

            {/* Email Field */}
            <div>
              <div className="group relative flex items-center">
                <div className="pointer-events-none absolute left-3.5 flex items-center text-neutral-400 group-focus-within:text-neutral-800 transition-colors duration-150">
                  <Mail className="size-4" />
                </div>
                <Field
                  id="register-email"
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
                  id="register-password"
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
                  <span>{trans('Tạo tài khoản')}</span>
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
