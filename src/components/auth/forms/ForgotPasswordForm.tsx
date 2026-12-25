import { APP_BASE_PATH, ROUTE } from '@/constants';
import { Button, Spinner } from '@/components/common';
import { useTranslation } from '@/hooks';
import { useForgotPasswordMutation } from '@/store/api';
import type { AuthMode, ForgotPasswordFormValues } from '@/types';
import { getApiErrorMessage } from '@/utils';
import { Field, Form, Formik } from 'formik';
import { ArrowRight, Mail } from 'lucide-react';
import { type FC } from 'react';
import { toast } from 'sonner';
import * as Yup from 'yup';

export interface ForgotPasswordFormProps {
  onSwitchMode?: (mode: AuthMode) => void;
  onSuccess?: () => void;
}

const forgotPasswordSchema = Yup.object().shape({
  email: Yup.string()
    .email('Email không đúng định dạng')
    .required('Vui lòng nhập địa chỉ email'),
});

export const ForgotPasswordForm: FC<ForgotPasswordFormProps> = ({
  onSwitchMode,
  onSuccess,
}) => {
  const { trans } = useTranslation();
  const [forgotPasswordMutation, { isLoading }] = useForgotPasswordMutation();

  const initialValues: ForgotPasswordFormValues = {
    email: '',
  };

  const handleSubmit = async (values: ForgotPasswordFormValues) => {
    try {
      await forgotPasswordMutation({
        email: values.email,
        reseturl: `${window.location.origin}${APP_BASE_PATH}${ROUTE.AUTH_RESET}`,
      }).unwrap();
      toast.success(
        trans('Liên kết đặt lại mật khẩu đã được gửi đến email của bạn.'),
      );
      if (onSuccess) {
        onSuccess();
      } else {
        onSwitchMode?.('login');
      }
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          trans('Không thể gửi liên kết đặt lại mật khẩu. Vui lòng thử lại.'),
        ),
      );
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={forgotPasswordSchema}
      validateOnBlur={false}
      onSubmit={handleSubmit}
    >
      {({ errors, submitCount }) => (
        <Form className="space-y-3" noValidate>
          {/* Email Field */}
          <div>
            <div className="group relative flex items-center">
              <div className="pointer-events-none absolute left-3.5 flex items-center text-neutral-400 group-focus-within:text-neutral-800 transition-colors duration-150">
                <Mail className="size-4" />
              </div>
              <Field
                id="forgot-email"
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
                  <span>{trans('Loading')}</span>
                </>
              ) : (
                <>
                  <span>{trans('Xác nhận')}</span>
                  <ArrowRight className="size-4 group-hover:translate-x-0.5 transition-transform duration-150" />
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => onSwitchMode?.('login')}
              className="w-full"
            >
              <span>{trans('Quay lại')}</span>
            </Button>
          </div>
        </Form>
      )}
    </Formik>
  );
};
