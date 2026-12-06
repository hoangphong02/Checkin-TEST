import { type FC, type ReactNode } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

interface ErrorFallbackProps {
  error: unknown;
  resetErrorBoundary: () => void;
}

const ErrorFallback: FC<ErrorFallbackProps> = ({
  error,
  resetErrorBoundary,
}) => {
  const errorMessage = error instanceof Error ? error.message : String(error);
  return (
    <div className="flex min-h-100 flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md rounded-card bg-rose-50 p-8 border border-rose-200">
        <h2 className="mb-2 text-lg font-bold text-rose-700">
          Đã xảy ra lỗi hệ thống
        </h2>
        <p className="mb-6 text-xs text-slate-600">
          Ứng dụng gặp sự cố không mong muốn. Vui lòng bấm nút tải lại để làm
          mới phiên làm việc.
        </p>
        <pre className="mb-6 max-h-36 overflow-auto rounded-field bg-slate-100 p-3 text-left text-xs text-slate-700">
          {errorMessage}
        </pre>
        <button
          type="button"
          onClick={() => {
            resetErrorBoundary();
            window.location.reload();
          }}
          className="cursor-pointer rounded-field bg-rose-600 px-5 py-2.5 text-xs font-bold text-white shadow-md transition-colors hover:bg-rose-700"
        >
          Tải lại trang
        </button>
      </div>
    </div>
  );
};

export interface AppErrorBoundaryProps {
  children: ReactNode;
}

export const AppErrorBoundary: FC<AppErrorBoundaryProps> = ({ children }) => {
  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>{children}</ErrorBoundary>
  );
};
