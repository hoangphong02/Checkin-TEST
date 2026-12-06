import {
  useCallback,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type RefObject,
} from 'react';
import { toast } from 'sonner';
import {
  BYTES_PER_KB,
  BYTES_PER_MB,
  MAX_UPLOAD_FILE_SIZE_MB,
} from '@/constants';
import { getApiErrorMessage, optimizeUploadFiles } from '@/utils';
import { useTranslation } from './useTranslation';

export interface UseFileUploadOptions {
  /**
   * Thư mục đích trên server (ví dụ: 'avatars', 'tickets', 'knowledge', 'uploads')
   * Mặc định: 'uploads'
   */
  directory?: string;

  /**
   * Cho phép chọn nhiều file hay không (mặc định: false)
   */
  multiple?: boolean;

  /**
   * Kích thước tối đa cho mỗi file tính bằng MB. Mặc định từ MAX_UPLOAD_FILE_SIZE_MB (5MB)
   */
  maxSizeMb?: number;

  /**
   * Kích thước tối đa riêng cho file ảnh tính bằng MB (ví dụ: 1MB cho ticket).
   * Nếu được cấu hình và file là ảnh, sẽ áp dụng giới hạn này.
   */
  maxImageSizeMb?: number;

  /**
   * Namespace dùng cho i18n thông báo lỗi. Mặc định: 'support'.
   */
  translationNamespace?: string;

  /**
   * Định dạng file cho phép (ví dụ: 'image/*', '.pdf,.docx', ['.png', '.jpg'])
   */
  accept?: string | string[];

  /**
   * Số lượng file tối đa cho phép chọn khi multiple = true
   */
  maxFiles?: number;

  /**
   * Tự động đọc file thành Data URL (Base64), hữu ích cho ảnh/avatar preview
   */
  generateDataUrl?: boolean;

  /**
   * Tự động upload lên server ngay khi chọn file hợp lệ (mặc định: false)
   */
  autoUpload?: boolean;

  /**
   * Tự động hiển thị toast thông báo lỗi (mặc định: true)
   */
  showToast?: boolean;

  /**
   * Callback khi upload file lên server thành công (nhận mảng URLs)
   */
  onSuccess?: (urls: string[]) => void | Promise<void>;

  /**
   * Callback khi các file hợp lệ được chọn tại local
   */
  onFilesSelected?: (
    files: File[],
    dataUrls?: string[],
  ) => void | Promise<void>;

  /**
   * Callback tùy chọn khi có lỗi validation hoặc upload xảy ra
   */
  onError?: (error: string) => void;

  /**
   * Hàm upload tùy chỉnh (nếu có endpoint đặc thù ngoại lệ)
   */
  customUploadFn?: (files: File[]) => Promise<string[]>;

  /**
   * Nén/resize ảnh (WebP) trước khi upload. PDF/GIF/SVG giữ nguyên.
   */
  optimizeImages?: boolean;
}

export interface UseFileUploadReturn {
  /**
   * Danh sách các file đang được chọn ở local
   */
  files: File[];

  /**
   * File đầu tiên (tiện lợi khi sử dụng single-file mode)
   */
  file: File | null;

  /**
   * Mảng Data URL tương ứng nếu bật generateDataUrl
   */
  dataUrls: string[];

  /**
   * Data URL của file đầu tiên nếu bật generateDataUrl
   */
  dataUrl: string | null;

  /**
   * Danh sách URL đã upload thành công lên server
   */
  uploadedUrls: string[];

  /**
   * URL đầu tiên đã upload thành công lên server
   */
  uploadedUrl: string | null;

  /**
   * Ref gán cho thẻ input file
   */
  inputRef: RefObject<HTMLInputElement | null>;

  /**
   * Trạng thái kéo thả trên Dropzone
   */
  isDragging: boolean;

  /**
   * Trạng thái đang xử lý/đọc file tại local
   */
  isLoading: boolean;

  /**
   * Trạng thái đang tải file lên server qua API
   */
  isUploading: boolean;

  /**
   * Mở file dialog
   */
  openFileDialog: () => void;

  /**
   * Hàm upload toàn bộ file đang chọn lên server, trả về mảng URLs (hoặc mảng rỗng nếu lỗi)
   * Sử dụng khi submit form: const urls = await uploadFiles();
   */
  uploadFiles: (filesToUpload?: File[]) => Promise<string[]>;

  /**
   * Alias tương đương của uploadFiles
   */
  upload: (filesToUpload?: File[]) => Promise<string[]>;

  /**
   * Handler onChange cho input file
   */
  handleFileChange: (e: ChangeEvent<HTMLInputElement>) => Promise<void>;

  /**
   * Handlers hỗ trợ kéo thả Dropzone
   */
  dragProps: {
    onDragOver: (e: DragEvent) => void;
    onDragEnter: (e: DragEvent) => void;
    onDragLeave: (e: DragEvent) => void;
    onDrop: (e: DragEvent) => Promise<void>;
  };

  /**
   * Xử lý danh sách File/FileList thủ công
   */
  handleFiles: (fileList: FileList | File[]) => Promise<boolean>;

  /**
   * Xóa 1 file theo index
   */
  removeFile: (index: number) => void;

  /**
   * Xóa toàn bộ file đã chọn và reset thẻ input
   */
  clearFiles: () => void;

  /**
   * Props tiện ích bind trực tiếp vào <input type="file" />
   */
  getInputProps: () => {
    ref: RefObject<HTMLInputElement | null>;
    type: 'file';
    multiple?: boolean;
    accept?: string;
    onChange: (e: ChangeEvent<HTMLInputElement>) => void;
    className: string;
  };
}

/**
 * Định dạng dung lượng byte sang dạng chuỗi dễ đọc (B, KB, MB, GB)
 */
export const formatFileSize = (bytes: number): string => {
  if (!bytes || Number.isNaN(bytes) || bytes <= 0) return '0 B';
  if (bytes < BYTES_PER_KB) return `${bytes} B`;
  if (bytes < BYTES_PER_MB) return `${Math.round(bytes / BYTES_PER_KB)} KB`;
  return `${(bytes / BYTES_PER_MB).toFixed(1)} MB`;
};

/**
 * Đọc file thành Data URL (Base64)
 */
export const readFileAsDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => resolve((event.target?.result as string) || '');
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

/**
 * Kiểm tra file có phù hợp với cấu hình `accept` hay không
 */
export const isFileTypeAccepted = (
  file: File,
  accept?: string | string[],
): boolean => {
  if (!accept) return true;

  const acceptList = Array.isArray(accept)
    ? accept
    : accept
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

  if (acceptList.length === 0) return true;

  const fileName = file.name.toLowerCase();
  const fileType = file.type.toLowerCase();

  return acceptList.some((rule) => {
    const r = rule.toLowerCase().trim();
    if (!r) return false;

    // MIME wildcard, vd: image/*, audio/*, video/*
    if (r.endsWith('/*')) {
      const category = r.replace('/*', '');
      return fileType.startsWith(`${category}/`);
    }

    // Extension dạng .png, .jpg, .pdf
    if (r.startsWith('.')) {
      return fileName.endsWith(r);
    }

    // Full MIME type, vd: application/pdf
    return fileType === r;
  });
};

/**
 * Kiểm tra file có phải là định dạng hình ảnh hay không (MIME image/* hoặc extension ảnh phổ biến)
 */
export const isImageFile = (file: File): boolean => {
  if (file.type && file.type.toLowerCase().startsWith('image/')) {
    return true;
  }
  return /\.(png|jpe?g|webp|gif|svg|bmp)$/i.test(file.name);
};

/**
 * Custom hook quản lý toàn diện nghiệp vụ upload file với Default Upload API & Auto-Toast
 */
export const useFileUpload = (
  options: UseFileUploadOptions = {},
): UseFileUploadReturn => {
  const {
    multiple = false,
    maxSizeMb = MAX_UPLOAD_FILE_SIZE_MB,
    maxImageSizeMb,
    translationNamespace,
    accept,
    maxFiles,
    generateDataUrl = false,
    autoUpload = false,
    showToast = true,
    onSuccess,
    onFilesSelected,
    onError,
    customUploadFn,
    optimizeImages = false,
  } = options;

  const { trans } = useTranslation(translationNamespace);

  const [files, setFiles] = useState<File[]>([]);
  const [dataUrls, setDataUrls] = useState<string[]>([]);
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const notifyError = useCallback(
    (message: string) => {
      if (showToast) {
        toast.error(message);
      }
      onError?.(message);
    },
    [onError, showToast],
  );

  const clearFiles = useCallback(() => {
    setFiles([]);
    setDataUrls([]);
    setUploadedUrls([]);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  }, []);

  const removeFile = useCallback((index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setDataUrls((prev) => prev.filter((_, i) => i !== index));
    setUploadedUrls((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const openFileDialog = useCallback(() => {
    inputRef.current?.click();
  }, []);

  /**
   * Upload toàn bộ files lên server theo schema: { directory, files: File[] }
   * Tự động hiển thị toast lỗi và trả về mảng rỗng nếu thất bại.
   */
  const upload = useCallback(
    async (filesToUpload?: File[]): Promise<string[]> => {
      const targetFiles = filesToUpload || files;
      if (targetFiles.length === 0) return [];

      setIsUploading(true);
      try {
        const preparedFiles = optimizeImages
          ? await optimizeUploadFiles(targetFiles)
          : targetFiles;

        if (customUploadFn) {
          const urls = await customUploadFn(preparedFiles);
          setUploadedUrls((prev) => (multiple ? [...prev, ...urls] : urls));
          if (onSuccess) {
            await onSuccess(urls);
          }
          return urls;
        }

        return [];
      } catch (err) {
        const errorMsg =
          getApiErrorMessage(
            err,
            'Đã xảy ra lỗi khi tải tệp tin lên máy chủ.',
          ) || 'Đã xảy ra lỗi khi tải tệp tin lên máy chủ.';
        notifyError(errorMsg);
        return [];
      } finally {
        setIsUploading(false);
      }
    },
    [customUploadFn, files, multiple, notifyError, onSuccess, optimizeImages],
  );

  const handleFiles = useCallback(
    async (fileList: FileList | File[]): Promise<boolean> => {
      const incomingFiles = Array.from(fileList);
      if (incomingFiles.length === 0) return false;

      // 1. Kiểm tra số lượng file
      if (!multiple && incomingFiles.length > 1) {
        notifyError('Chỉ được chọn 1 tệp tin.');
        return false;
      }

      if (maxFiles) {
        const currentCount = multiple ? files.length : 0;
        if (currentCount + incomingFiles.length > maxFiles) {
          notifyError(`Chỉ được chọn tối đa ${maxFiles} tệp tin.`);
          return false;
        }
      }

      // 2. Validate từng file
      const validFiles: File[] = [];

      for (const f of incomingFiles) {
        // Kiểm tra định dạng
        if (!isFileTypeAccepted(f, accept)) {
          notifyError(
            `Tệp "${f.name}" không đúng định dạng cho phép (${Array.isArray(accept) ? accept.join(', ') : accept}).`,
          );
          return false;
        }

        const isImage = isImageFile(f);

        // Kiểm tra dung lượng file ảnh (Tối đa maxImageSizeMb, ví dụ 1MB cho ticket)
        if (isImage && maxImageSizeMb !== undefined) {
          if (f.size > maxImageSizeMb * BYTES_PER_MB) {
            const errorMsg =
              maxImageSizeMb === 1
                ? trans('Attached image cannot exceed 1MB')
                : trans('Attached image cannot exceed {{size}}MB', {
                    size: maxImageSizeMb,
                  });
            notifyError(errorMsg);
            return false;
          }
        } else if (maxSizeMb && f.size > maxSizeMb * BYTES_PER_MB) {
          // File khác (như PDF) hoặc file ảnh khi không cấu hình maxImageSizeMb riêng: theo maxSizeMb
          notifyError(
            `Tệp "${f.name}" vượt quá dung lượng tối đa cho phép (${maxSizeMb} MB).`,
          );
          return false;
        }

        validFiles.push(f);
      }

      setIsLoading(true);

      try {
        let loadedUrls: string[] = [];
        if (generateDataUrl) {
          loadedUrls = await Promise.all(
            validFiles.map((f) => readFileAsDataUrl(f)),
          );
        }

        const nextFiles = multiple ? [...files, ...validFiles] : validFiles;
        const nextDataUrls = multiple
          ? [...dataUrls, ...loadedUrls]
          : loadedUrls;

        setFiles(nextFiles);
        setDataUrls(nextDataUrls);

        if (onFilesSelected) {
          await onFilesSelected(validFiles, loadedUrls);
        }
      } catch (err) {
        const errorMsg =
          getApiErrorMessage(err, 'Lỗi khi xử lý tệp tin.') ||
          'Lỗi khi xử lý tệp tin.';
        notifyError(errorMsg);
        return false;
      } finally {
        setIsLoading(false);
        if (inputRef.current) {
          inputRef.current.value = '';
        }
      }

      // Tự động upload nếu bật autoUpload
      if (autoUpload) {
        const uploaded = await upload(validFiles);
        if (uploaded.length === 0) {
          return false;
        }
      }

      return true;
    },
    [
      accept,
      autoUpload,
      dataUrls,
      files,
      generateDataUrl,
      maxFiles,
      maxImageSizeMb,
      maxSizeMb,
      multiple,
      notifyError,
      onFilesSelected,
      trans,
      upload,
    ],
  );

  const handleFileChange = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        await handleFiles(e.target.files);
      }
    },
    [handleFiles],
  );

  const dragProps = {
    onDragOver: useCallback((e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(true);
    }, []),
    onDragEnter: useCallback((e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(true);
    }, []),
    onDragLeave: useCallback((e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
    }, []),
    onDrop: useCallback(
      async (e: DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
          await handleFiles(e.dataTransfer.files);
        }
      },
      [handleFiles],
    ),
  };

  const acceptString = Array.isArray(accept) ? accept.join(',') : accept;

  const getInputProps = useCallback(() => {
    return {
      ref: inputRef,
      type: 'file' as const,
      multiple,
      accept: acceptString,
      onChange: handleFileChange,
      className: 'hidden',
    };
  }, [acceptString, handleFileChange, multiple]);

  return {
    files,
    file: files[0] || null,
    dataUrls,
    dataUrl: dataUrls[0] || null,
    uploadedUrls,
    uploadedUrl: uploadedUrls[0] || null,
    inputRef,
    isDragging,
    isLoading,
    isUploading,
    openFileDialog,
    uploadFiles: upload,
    upload,
    handleFileChange,
    dragProps,
    handleFiles,
    removeFile,
    clearFiles,
    getInputProps,
  };
};
