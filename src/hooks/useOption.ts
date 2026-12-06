import { useTranslation } from '@/hooks';

export const useOption = () => {
  const { trans } = useTranslation();

  const STATUS_ACTIONS_EMAIL = [
    { value: 'active', label: trans('Available'), variant: 'success' },
    { value: 'inactive', label: trans('Unavailable'), variant: 'neutral' },
  ];
  const STATUS_MAILSERVER = [
    {
      key: 'active',
      label: trans('Active'),
      variant: 'success',
    },
    {
      key: 'inactive',
      label: trans('Inactive'),
      variant: 'neutral',
    },
    {
      key: 'pending',
      label: trans('Pending'),
      variant: 'warning',
    },
  ];

  const STATUS_SUPPORT = [
    {
      key: 'new',
      label: trans('New'),
      variant: 'info',
    },
    {
      key: 'open',
      label: trans('Request Received'),
      variant: 'success',
    },
    {
      key: 'complete',
      label: trans('Completed'),
      variant: 'success',
    },
    {
      key: 'closed',
      label: trans('Closed'),
      variant: 'neutral',
    },
  ];

  const PAYMENT_METHOD = [
    { value: 'transfer', label: trans('Bank Transfer') },
    { value: 'vnpay', label: trans('VNPay') },
    { value: 'balance', label: trans('Satek Wallet') },
  ];

  const STATUS_TRANSACTION = [
    { value: 'pending', label: trans('Pending') },
    { value: 'approved', label: trans('Approved') },
    { value: 'rejected', label: trans('Rejected') },
    { value: 'cancelled', label: trans('Cancelled') },
  ];

  const TYPE_TRANSACTION = [
    { value: 'in', label: trans('Topup') },
    { value: 'out', label: trans('Payment / Out') },
  ];
  return {
    STATUS_ACTIONS_EMAIL,
    STATUS_MAILSERVER,
    STATUS_SUPPORT,
    PAYMENT_METHOD,
    STATUS_TRANSACTION,
    TYPE_TRANSACTION,
  };
};
