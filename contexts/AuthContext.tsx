import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { auth, database } from '../services/firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updatePassword,
  sendPasswordResetEmail,
  EmailAuthProvider,
  reauthenticateWithCredential,
  fetchSignInMethodsForEmail,
  User
} from 'firebase/auth';
import { ref, set, get, update } from 'firebase/database';

export interface UserProfile {
  uid: string;
  username: string;
  fullName: string;
  className: string;
  school: string;
  ward: string;
  role: 'student' | 'teacher';
  createdAt: number;
  teacherUid?: string; // Dùng để liên kết học sinh với giáo viên quản lý
  activationCode?: string; // Mã kích hoạt đã dùng để đăng ký (chỉ giáo viên)
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
  dbError: boolean;
  retrying: boolean;
  signUp: (username: string, password: string, fullName: string, className: string, school: string, ward: string, teacherUid: string) => Promise<void>;
  signIn: (username: string, password: string) => Promise<void>;
  signInTeacher: (email: string, password: string) => Promise<void>;
  signUpTeacher: (email: string, password: string, fullName: string, activationCode: string) => Promise<void>;
  signOut: () => Promise<void>;
  changeTeacherPassword: (oldPassword: string, newPassword: string) => Promise<void>;
  deleteStudent: (uid: string) => Promise<void>;
  resetTeacherPassword: (email: string) => Promise<void>;
  reRegisterStudent: (fullName: string, className: string, school: string, ward: string) => Promise<void>;
  retryLoadProfile: () => Promise<void>;
  clearError: () => void;
  setError: (message: string | null) => void;
  isTeacher: boolean;
  isAdmin: boolean;
  teacherExists: boolean;
  profileMissing: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};

// Username → email giả (Firebase Auth yêu cầu email)
const toEmail = (username: string) => `${username.toLowerCase().trim()}@engtutor.app`;
// Email quản trị viên gốc — phải khớp với database.rules.json
const MASTER_ADMIN_EMAIL = 'hoangnhancva86@gmail.com';
const DEFAULT_TEACHER_EMAIL = MASTER_ADMIN_EMAIL;

// Validate profile data shape — đảm bảo có đủ fields bắt buộc
const isValidProfile = (data: any): boolean => {
  return (
    data &&
    typeof data === 'object' &&
    typeof data.role === 'string' &&
    (data.role === 'student' || data.role === 'teacher') &&
    typeof data.username === 'string' &&
    typeof data.fullName === 'string'
  );
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [teacherExists, setTeacherExists] = useState(false);
  const [profileMissing, setProfileMissing] = useState(false);
  const [dbError, setDbError] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // Tải profile từ Database với retry
  const loadProfile = useCallback(async (firebaseUser: User, isRetry = false): Promise<void> => {
    if (isRetry) setRetrying(true);
    
    try {
      const snapshot = await get(ref(database, `users/${firebaseUser.uid}`));
      if (snapshot.exists()) {
        const data = snapshot.val();
        if (isValidProfile(data)) {
          const userProfile = { uid: firebaseUser.uid, ...data } as UserProfile;
          setProfile(userProfile);
          setProfileMissing(false);
          setDbError(false);

          // Nếu user hiện tại là Giáo viên, xác định quyền admin và đảm bảo có trong publicTeachers
          if (userProfile.role === 'teacher') {
            let admin = (firebaseUser.email || '').toLowerCase() === MASTER_ADMIN_EMAIL;
            if (!admin) {
              try {
                const adminSnap = await get(ref(database, `admins/${firebaseUser.uid}`));
                admin = adminSnap.exists() && adminSnap.val() === true;
              } catch {
                admin = false;
              }
            }
            setIsAdmin(admin);
            try {
              await set(ref(database, `publicTeachers/${firebaseUser.uid}`), {
                fullName: userProfile.fullName,
                email: firebaseUser.email || DEFAULT_TEACHER_EMAIL
              });
            } catch (pubErr) {
              console.warn('[Auth] Không thể cập nhật publicTeachers (có thể do Database rules chưa được publish):', pubErr);
            }
          } else {
            setIsAdmin(false);
          }
        } else {
          // Profile tồn tại nhưng data corrupt
          console.warn('[Auth] Profile data bị lỗi cấu trúc:', data);
          setProfile(null);
          setProfileMissing(true);
          setDbError(false);
        }
      } else {
        // Profile thực sự không tồn tại trong DB
        setProfile(null);
        setProfileMissing(true);
        setDbError(false);
      }
    } catch (err: any) {
      console.error('[Auth] Lỗi đọc profile từ Database:', err?.code, err?.message);
      
      if (!isRetry) {
        // Retry 1 lần sau 2 giây
        console.log('[Auth] Thử lại sau 2 giây...');
        await new Promise(resolve => setTimeout(resolve, 2000));
        return loadProfile(firebaseUser, true);
      }
      
      // Đã retry mà vẫn lỗi → đánh dấu dbError
      setProfile(null);
      setProfileMissing(false);
      setDbError(true);
    } finally {
      if (isRetry) setRetrying(false);
    }
  }, []);

  // Retry thủ công (khi user bấm nút "Thử lại")
  const retryLoadProfile = useCallback(async () => {
    if (!user) return;
    setDbError(false);
    setRetrying(true);
    try {
      await loadProfile(user, false);
    } finally {
      setRetrying(false);
      setLoading(false);
    }
  }, [user, loadProfile]);

  // Kiểm tra đã có giáo viên nào chưa (publicTeachers đọc được công khai)
  const checkTeacherExists = async () => {
    try {
      const snapshot = await get(ref(database, 'publicTeachers'));
      setTeacherExists(snapshot.exists());
    } catch {
      // Fallback — kiểm tra tài khoản GV mặc định có tồn tại không
      try {
        const methods = await fetchSignInMethodsForEmail(auth, DEFAULT_TEACHER_EMAIL);
        setTeacherExists(methods.length > 0);
      } catch (authErr: any) {
        console.warn('[Auth] Fallback check teacher thất bại:', authErr?.code);
        setTeacherExists(true);
      }
    }
  };

  useEffect(() => {
    checkTeacherExists();
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await loadProfile(firebaseUser);
      } else {
        setProfile(null);
        setIsAdmin(false);
        setProfileMissing(false);
        setDbError(false);
      }
      setLoading(false);
    });
    return unsubscribe;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signUp = async (username: string, password: string, fullName: string, className: string, school: string, ward: string, teacherUid: string) => {
    setError(null);
    try {
      const email = toEmail(username);
      console.log('[SignUp] Đang tạo tài khoản với email:', email);
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      console.log('[SignUp] Tạo Auth thành công, UID:', cred.user.uid);
      
      const profileData: Omit<UserProfile, 'uid'> = {
        username: username.toLowerCase().trim(),
        fullName: fullName.trim(),
        className: className.trim().toUpperCase(),
        school: school.trim(),
        ward: ward.trim(),
        role: 'student',
        teacherUid: teacherUid, // Gán giáo viên hướng dẫn
        createdAt: Date.now()
      };
      
      try {
        await set(ref(database, `users/${cred.user.uid}`), profileData);
        console.log('[SignUp] Lưu profile thành công');
      } catch (dbErr: any) {
        console.error('[SignUp] Lỗi lưu profile vào Database:', dbErr);
        setError('Tạo tài khoản thành công nhưng lưu thông tin thất bại. Hãy đăng xuất và đăng nhập lại, hoặc liên hệ giáo viên.');
        setProfile({ uid: cred.user.uid, ...profileData });
        return; // Không throw — Auth đã thành công
      }
      
      setProfile({ uid: cred.user.uid, ...profileData });
      setProfileMissing(false);
      setDbError(false);
    } catch (err: any) {
      console.error('[SignUp] Lỗi đăng ký:', err.code, err.message);
      if (err.code === 'auth/email-already-in-use') {
        setError('Tên đăng nhập đã được sử dụng. Vui lòng chọn tên khác.');
      } else if (err.code === 'auth/weak-password') {
        setError('Mật khẩu phải có ít nhất 6 ký tự.');
      } else if (err.code === 'auth/network-request-failed') {
        setError('Lỗi mạng. Vui lòng kiểm tra kết nối internet và thử lại.');
      } else if (err.code === 'auth/too-many-requests') {
        setError('Quá nhiều lần thử. Vui lòng đợi vài phút rồi thử lại.');
      } else if (err.code === 'auth/operation-not-allowed') {
        setError('Đăng ký bị tắt trên hệ thống. Vui lòng liên hệ giáo viên.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Tên đăng nhập không hợp lệ. Chỉ dùng chữ thường và số, không dấu.');
      } else if (err.code === 'auth/admin-restricted-operation') {
        setError('Chức năng đăng ký đang bị hạn chế. Vui lòng liên hệ giáo viên.');
      } else {
        setError(`Đăng ký thất bại (${err.code || 'unknown'}). Vui lòng thử lại hoặc liên hệ giáo viên.`);
      }
      throw err;
    }
  };

  const signIn = async (username: string, password: string) => {
    setError(null);
    try {
      const email = toEmail(username);
      console.log('[SignIn] Đang đăng nhập với email:', email);
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      console.error('[SignIn] Lỗi đăng nhập:', err.code, err.message);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError('Tên đăng nhập hoặc mật khẩu không đúng.');
      } else if (err.code === 'auth/network-request-failed') {
        setError('Lỗi mạng. Vui lòng kiểm tra kết nối internet và thử lại.');
      } else if (err.code === 'auth/too-many-requests') {
        setError('Quá nhiều lần thử. Vui lòng đợi vài phút rồi thử lại.');
      } else if (err.code === 'auth/user-disabled') {
        setError('Tài khoản đã bị vô hiệu hóa. Vui lòng liên hệ giáo viên.');
      } else {
        setError(`Đăng nhập thất bại (${err.code || 'unknown'}). Vui lòng thử lại.`);
      }
      throw err;
    }
  };

  const signInTeacher = async (email: string, password: string) => {
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err: any) {
      console.error('[SignIn Teacher] Lỗi:', err.code, err.message);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        setError('Email hoặc mật khẩu giáo viên không đúng.');
      } else if (err.code === 'auth/network-request-failed') {
        setError('Lỗi mạng. Vui lòng kiểm tra kết nối internet và thử lại.');
      } else if (err.code === 'auth/too-many-requests') {
        setError('Quá nhiều lần thử đăng nhập. Vui lòng đợi vài phút rồi thử lại.');
      } else if (err.code === 'auth/user-disabled') {
        setError('Tài khoản giáo viên đã bị vô hiệu hóa. Vui lòng kiểm tra trên Firebase Console.');
      } else {
        setError(`Đăng nhập giáo viên thất bại (${err.code || 'unknown'}). Vui lòng thử lại.`);
      }
      throw err;
    }
  };

  // Đăng ký tài khoản giáo viên mới bằng mã kích hoạt DÙNG MỘT LẦN
  const signUpTeacher = async (email: string, password: string, fullName: string, activationCode: string) => {
    setError(null);
    const code = activationCode.trim();
    let createdUser: User | null = null;
    try {
      if (!/^[A-Za-z0-9_-]{6,64}$/.test(code)) {
        setError('Mã kích hoạt không hợp lệ. Vui lòng kiểm tra lại mã được cấp.');
        throw new Error('INVALID_CODE');
      }

      // 1. Tạo tài khoản Auth (cần đăng nhập mới đọc được mã theo Security Rules)
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      createdUser = cred.user;

      // 2. Kiểm tra mã còn hiệu lực
      const codeSnap = await get(ref(database, `teacherCodes/${code}`));
      if (!codeSnap.exists() || codeSnap.val()?.used !== false) {
        await cred.user.delete().catch(() => {});
        createdUser = null;
        setError(codeSnap.exists()
          ? 'Mã kích hoạt này đã được sử dụng. Vui lòng liên hệ Admin để được cấp mã mới.'
          : 'Mã kích hoạt Giáo viên không đúng. Vui lòng liên hệ Admin.');
        throw new Error('INVALID_CODE');
      }

      // 3. Ghi hồ sơ + đánh dấu mã đã dùng trong CÙNG MỘT thao tác (atomic)
      const now = Date.now();
      const profileData: Omit<UserProfile, 'uid'> = {
        username: email.split('@')[0].toLowerCase().trim(),
        fullName: fullName.trim(),
        className: '',
        school: '',
        ward: '',
        role: 'teacher',
        createdAt: now,
        activationCode: code
      };

      await update(ref(database), {
        [`users/${cred.user.uid}`]: profileData,
        [`publicTeachers/${cred.user.uid}`]: { fullName: fullName.trim(), email: email.trim() },
        [`teacherCodes/${code}/used`]: true,
        [`teacherCodes/${code}/usedBy`]: cred.user.uid,
        [`teacherCodes/${code}/usedAt`]: now
      });
      createdUser = null; // thành công

      setIsAdmin(false);
      setProfile({ uid: cred.user.uid, ...profileData });
      setTeacherExists(true);
      setProfileMissing(false);
      setDbError(false);
      // Đồng bộ lại từ DB để tránh xung đột với onAuthStateChanged (chạy ngay khi tạo Auth)
      await loadProfile(cred.user);
    } catch (err: any) {
      // Dọn tài khoản Auth mồ côi nếu ghi DB thất bại
      if (createdUser) {
        await createdUser.delete().catch(() => {});
      }
      console.error('[SignUp Teacher] Error:', err);
      if (err.message === 'INVALID_CODE') {
        // đã set error ở trên
      } else if (err.code === 'PERMISSION_DENIED' || /permission_denied/i.test(err.message || '')) {
        setError('Mã kích hoạt không hợp lệ hoặc đã được sử dụng.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('Email này đã được sử dụng cho tài khoản khác.');
      } else if (err.code === 'auth/weak-password') {
        setError('Mật khẩu giáo viên phải có ít nhất 6 ký tự.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Địa chỉ email không hợp lệ.');
      } else if (err.code === 'auth/network-request-failed') {
        setError('Lỗi kết nối mạng. Vui lòng kiểm tra internet và thử lại.');
      } else if (err.message !== 'Mã kích hoạt sai') {
        setError('Đăng ký giáo viên thất bại: ' + (err.message || err.code));
      }
      throw err;
    }
  };

  const signOutUser = async () => {
    await firebaseSignOut(auth);
    setProfile(null);
    setProfileMissing(false);
    setDbError(false);
  };

  // Đổi mật khẩu GV
  const changeTeacherPassword = async (oldPassword: string, newPassword: string) => {
    setError(null);
    try {
      if (!user || !user.email) throw new Error('Chưa đăng nhập.');
      const credential = EmailAuthProvider.credential(user.email, oldPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
    } catch (err: any) {
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('Mật khẩu cũ không đúng.');
      } else if (err.code === 'auth/weak-password') {
        setError('Mật khẩu mới phải có ít nhất 6 ký tự.');
      } else {
        setError('Đổi mật khẩu thất bại: ' + (err.message || ''));
      }
      throw err;
    }
  };

  // Reset mật khẩu GV qua Email
  const resetTeacherPassword = async (email: string) => {
    setError(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err: any) {
      if (err.code === 'auth/user-not-found') {
        setError('Không tìm thấy tài khoản giáo viên với email này.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Địa chỉ email không hợp lệ.');
      } else {
        setError('Gửi email đặt lại mật khẩu thất bại: ' + (err.message || ''));
      }
      throw err;
    }
  };

  // Xóa tài khoản HS (chỉ xóa data khỏi Database, không xóa Auth account)
  // Dùng một thao tác atomic: Security Rules kiểm tra quyền sở hữu dựa trên trạng thái trước khi xóa
  const deleteStudent = async (uid: string) => {
    try {
      await update(ref(database), {
        [`progress/${uid}`]: null,
        [`quizHistory/${uid}`]: null,
        [`users/${uid}`]: null
      });
    } catch (err: any) {
      setError('Xóa học sinh thất bại: ' + err.message);
      throw err;
    }
  };

  // HS bị xóa profile → tạo lại profile mới trong DB (dùng Auth account hiện tại)
  const reRegisterStudent = async (fullName: string, className: string, school: string, ward: string) => {
    setError(null);
    if (!user) {
      setError('Bạn chưa đăng nhập. Vui lòng đăng nhập lại.');
      throw new Error('Not authenticated');
    }
    
    try {
      const emailParts = user.email?.split('@') || [];
      const username = emailParts[0] || 'user_' + user.uid.substring(0, 6);
      
      const profileData: Omit<UserProfile, 'uid'> = {
        username,
        fullName: fullName.trim(),
        className: className.trim().toUpperCase(),
        school: school.trim(),
        ward: ward.trim(),
        role: 'student',
        createdAt: Date.now()
      };
      
      await set(ref(database, `users/${user.uid}`), profileData);
      setProfile({ uid: user.uid, ...profileData });
      setProfileMissing(false);
      setDbError(false);
      console.log('[ReRegister] Tạo lại profile thành công cho UID:', user.uid);
    } catch (err: any) {
      console.error('[ReRegister] Lỗi tạo lại profile:', err);
      setError('Tạo lại hồ sơ thất bại. Vui lòng kiểm tra kết nối mạng và thử lại.');
      throw err;
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider value={{
      user, profile, loading, error, dbError, retrying,
      signUp, signIn, signInTeacher, signUpTeacher, signOut: signOutUser,
      changeTeacherPassword, deleteStudent, resetTeacherPassword,
      reRegisterStudent, retryLoadProfile, clearError, setError,
      isTeacher: profile?.role === 'teacher',
      isAdmin,
      teacherExists,
      profileMissing
    }}>
      {children}
    </AuthContext.Provider>
  );
};
