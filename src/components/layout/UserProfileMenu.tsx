import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/common';
import { ROUTE } from '@/constants';
import { useDisclosure, useTranslation } from '@/hooks';
import { AccountSettingsDialog } from './AccountSettingsDialog';
import { ChangePasswordDialog } from './ChangePasswordDialog';
import { useLogoutMutation } from '@/store/api';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectCurrentUser } from '@/store/selectors';
import { logout as logoutAction } from '@/store/slices';
import { getInitials } from '@/utils';
import { useNavigate } from '@tanstack/react-router';
import { KeyRound, LogOut, UserCog } from 'lucide-react';
import { useMemo, type FC } from 'react';

export const UserProfileMenu: FC = () => {
  const navigate = useNavigate();
  const accountSettings = useDisclosure();
  const changePassword = useDisclosure();
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector(selectCurrentUser);
  const { trans } = useTranslation('account');
  const [logoutApi, { isLoading: isLoggingOut }] = useLogoutMutation();

  const initials = useMemo(
    () => getInitials(currentUser?.name),
    [currentUser?.name],
  );

  const handleLogout = async () => {
    try {
      await logoutApi().unwrap();
    } catch {
      dispatch(logoutAction());
    } finally {
      navigate({ to: ROUTE.AUTH });
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="flex items-center gap-2.5 bg-transparent p-1.5 sm:px-2 cursor-pointer group focus-visible:outline-hidden"
            title={currentUser?.name || trans('Account')}
          >
            {/* Avatar / Fallback Initials */}
            {currentUser?.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="size-8 shrink-0 rounded-full object-cover shadow-xs"
              />
            ) : (
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-rose-400 text-white font-bold text-xs shadow-xs">
                {initials}
              </div>
            )}

            {/* User Details (Tên & Email - ẩn trên mobile nhỏ để tránh vỡ layout) */}
            <div className="hidden sm:flex flex-col text-left leading-tight min-w-0">
              <span className="truncate text-xs font-bold text-slate-800 group-hover:text-primary transition-colors max-w-[120px] lg:max-w-[150px]">
                {currentUser?.name || trans('Account')}
              </span>
              <span className="truncate text-[10px] font-normal text-slate-500 max-w-[120px] lg:max-w-[150px]">
                {currentUser?.email || currentUser?.phone || trans('Customer')}
              </span>
            </div>
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          side="bottom"
          align="end"
          sideOffset={8}
          className="w-56 p-1.5 shadow-lg border-slate-200"
        >
          {/* User Info Header */}
          <div className="px-2.5 py-2 text-xs border-b border-slate-100 mb-1">
            <p className="font-bold text-slate-800 truncate">
              {currentUser?.name || trans('Account')}
            </p>
            <p className="text-[11px] truncate text-slate-500">
              {currentUser?.email || ''}
            </p>
          </div>

          {/* Account Settings Action */}
          <DropdownMenuItem
            onClick={accountSettings.onOpen}
            className="flex items-center gap-2 rounded-field px-2.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus:bg-slate-50 focus:text-slate-900"
          >
            <UserCog className="size-4" />
            <span>{trans('Account settings')}</span>
          </DropdownMenuItem>

          {/* Change Password Action */}
          <DropdownMenuItem
            onClick={changePassword.onOpen}
            className="flex items-center gap-2 rounded-field px-2.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus:bg-slate-50 focus:text-slate-900"
          >
            <KeyRound className="size-4" />
            <span>{trans('Change password')}</span>
          </DropdownMenuItem>

          {/* Logout Action */}
          <DropdownMenuItem
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex items-center gap-2 px-2.5 py-2 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 focus:bg-rose-50 focus:text-rose-700 cursor-pointer rounded-field transition-colors"
          >
            <LogOut className="size-4" />
            <span>
              {isLoggingOut ? trans('Logging out...') : trans('Logout')}
            </span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AccountSettingsDialog
        isOpen={accountSettings.isOpen}
        onClose={accountSettings.onClose}
        currentUser={currentUser}
      />

      <ChangePasswordDialog
        isOpen={changePassword.isOpen}
        onClose={changePassword.onClose}
        currentUser={currentUser}
      />
    </>
  );
};
