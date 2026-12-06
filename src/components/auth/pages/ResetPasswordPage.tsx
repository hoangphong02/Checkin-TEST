import { useTranslation } from '@/hooks';
import { type FC } from 'react';
import { ResetPasswordForm } from '../forms';
import { AuthWindowCard } from '../shared';

export interface ResetPasswordPageProps {
  email?: string;
  token?: string;
}

export const ResetPasswordPage: FC<ResetPasswordPageProps> = ({
  email = '',
  token = '',
}) => {
  const { trans } = useTranslation();

  return (
    <AuthWindowCard routeLabel="SATEK.VN / PASSWORD.RESET">
      {/* Header Title Section */}
      <div className="flex flex-col justify-start">
        <span className="text-amber-500 font-medium text-xs tracking-wide mb-3">
          — reset password
        </span>

        <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
          {trans('Đặt lại mật khẩu.')}
        </h1>
        <p className="text-sm text-neutral-500 mt-1">
          {email
            ? `${trans('Nhập mật khẩu mới cho tài khoản')} ${email}`
            : trans('Nhập mật khẩu mới cho tài khoản của bạn')}
        </p>
      </div>

      {/* Reset Password Form */}
      <ResetPasswordForm token={token} email={email} />
    </AuthWindowCard>
  );
};
