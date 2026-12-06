import { useTranslation } from '@/hooks';
import type { AuthMode } from '@/types';
import { useState, type FC } from 'react';
import { ForgotPasswordForm, LoginForm, RegisterForm } from '../forms';
import { AuthWindowCard } from '../shared';

export const AuthPage: FC = () => {
  const { trans } = useTranslation();
  const [mode, setMode] = useState<AuthMode>('login');

  return (
    <AuthWindowCard routeLabel="SATEK.VN / AUTH.LOGIN">
      {/* Header Title Section */}
      <div className="flex flex-col min-h-21.5 justify-start">
        <span className="text-amber-500 font-medium text-xs tracking-wide mb-3">
          —{' '}
          {mode === 'register'
            ? 'create account'
            : mode === 'forgot_password'
              ? 'forgot'
              : 'sign in'}
        </span>

        <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
          {mode === 'login' && trans('Chào mừng trở lại.')}
          {mode === 'register' && trans('Tạo tài khoản Satek.')}
          {mode === 'forgot_password' && trans('Quên mật khẩu')}
        </h1>

        <p className="text-xs sm:text-sm text-neutral-500 mt-1.5">
          {mode === 'login' &&
            trans('Đăng nhập để quản lý dịch vụ & đơn hàng.')}
          {mode === 'register' &&
            trans('Quản lý domain, hosting, đơn hàng tập trung.')}
          {mode === 'forgot_password' && trans('Nhập email để quên mật khẩu')}
        </p>
      </div>

      {/* Segmented Control Tab Switcher with Animated Sliding Pill */}
      {mode !== 'forgot_password' && (
        <div className="relative grid grid-cols-2 p-0.5 bg-bg-muted rounded-lg border border-neutral-200/90 select-none">
          {/* Animated Sliding Pill */}
          <div
            className={`absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-[4px] bg-white shadow-xs transition-transform duration-200 ease-out pointer-events-none ${
              mode === 'register' ? 'translate-x-full' : 'translate-x-0'
            }`}
          />

          <button
            type="button"
            onClick={() => setMode('login')}
            className={`relative z-10 flex items-center justify-center py-2 text-sm transition-colors duration-150 cursor-pointer ${
              mode === 'login'
                ? 'text-neutral-900 font-bold'
                : 'text-neutral-500 hover:text-neutral-800 font-semibold'
            }`}
          >
            <span>{trans('Đăng nhập')}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`relative z-10 flex items-center justify-center py-2 text-sm transition-colors duration-150 cursor-pointer ${
              mode === 'register'
                ? 'text-neutral-900 font-bold'
                : 'text-neutral-500 hover:text-neutral-800 font-semibold'
            }`}
          >
            <span>{trans('Đăng ký')}</span>
          </button>
        </div>
      )}

      {/* Form Content with Smooth Fade-in */}
      <div
        key={mode}
        className={`flex flex-col animate-fade-in ${
          mode !== 'forgot_password' ? 'min-h-55' : ''
        }`}
      >
        {mode === 'login' && <LoginForm onSwitchMode={setMode} />}

        {mode === 'register' && <RegisterForm onSwitchMode={setMode} />}

        {mode === 'forgot_password' && (
          <ForgotPasswordForm onSwitchMode={setMode} />
        )}
      </div>
    </AuthWindowCard>
  );
};
