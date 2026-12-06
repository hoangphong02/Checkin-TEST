import type { LocaleData } from '@/types';

const account: LocaleData = {
  'Account settings': 'Thông tin tài khoản',
  'Account information': 'Thông tin cá nhân',
  'Manage your personal information and login password.':
    'Quản lý thông tin cá nhân và mật khẩu đăng nhập của bạn.',
  Edit: 'Chỉnh sửa',
  Close: 'Đóng',
  'Saving...': 'Đang lưu...',
  'Updating...': 'Đang cập nhật...',
  'Read only': 'Chỉ xem',
  Name: 'Họ và tên',
  Email: 'Địa chỉ Email',
  Phone: 'Số điện thoại',
  Gender: 'Giới tính',
  Birthday: 'Ngày sinh',
  'Select date': 'Chọn ngày',
  'Enter your full name': 'Nhập họ và tên',
  'Enter your email': 'Nhập địa chỉ email',
  'Enter phone number': 'Nhập số điện thoại',
  'Select gender': 'Chọn giới tính',
  Male: 'Nam',
  Female: 'Nữ',
  Unspecified: 'Không xác định',

  // Validation - account information
  'Please enter your full name': 'Vui lòng nhập họ và tên',
  'Name must be at least 2 characters': 'Họ và tên phải có ít nhất 2 ký tự',
  'Name must not exceed 200 characters':
    'Họ và tên không được vượt quá 200 ký tự',
  'Please enter your email': 'Vui lòng nhập địa chỉ email',
  'Invalid email address': 'Địa chỉ email không hợp lệ',
  'Email must not exceed 200 characters': 'Email không được vượt quá 200 ký tự',
  'Invalid phone number': 'Số điện thoại không đúng định dạng (VD: 0901234567)',

  // Change password
  'Change password': 'Đổi mật khẩu',
  'Current Password': 'Mật khẩu hiện tại',
  'New Password': 'Mật khẩu mới',
  'Confirm New Password': 'Xác nhận mật khẩu mới',
  'Enter current password': 'Nhập mật khẩu hiện tại',
  'Enter new password': 'Nhập mật khẩu mới',
  'Re-enter new password': 'Nhập lại mật khẩu mới',
  'Update password': 'Cập nhật mật khẩu',
  'Show password': 'Hiện mật khẩu',
  'Hide password': 'Ẩn mật khẩu',

  // Validation - password
  'Please enter your current password': 'Vui lòng nhập mật khẩu hiện tại',
  'Please enter a new password': 'Vui lòng nhập mật khẩu mới',
  'Password must be at least 5 characters': 'Mật khẩu phải có ít nhất 5 ký tự',
  'Password must contain lowercase, uppercase, number and special character':
    'Mật khẩu phải gồm chữ thường, chữ hoa, số và ký tự đặc biệt',
  'Please confirm your new password': 'Vui lòng xác nhận mật khẩu mới',
  'Passwords must match': 'Mật khẩu xác nhận không khớp',

  // Result messages
  'Account information updated successfully':
    'Cập nhật thông tin tài khoản thành công',
  'Failed to update account information. Please try again.':
    'Cập nhật thông tin tài khoản thất bại. Vui lòng thử lại.',
  'Password changed successfully': 'Đổi mật khẩu thành công',
  'Failed to change password. Please try again.':
    'Đổi mật khẩu thất bại. Vui lòng thử lại.',
};

export default account;
