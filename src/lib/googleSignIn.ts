import type { Auth } from 'firebase/auth';
import { GoogleAuthProvider, signInWithPopup, signInWithRedirect } from 'firebase/auth';

/** يُضبط قبل تسجيل دخول المسافر بجوجل؛ يُقرأ بعد getRedirectResult في App */
export const PENDING_TRAVELER_GOOGLE_KEY = 'buto_pending_traveler_google';

/** رسالة عربية مناسبة لرمز خطأ Firebase Auth */
export function firebaseAuthErrorMessage(err: unknown): string {
  const code =
    err && typeof err === 'object' && 'code' in err ? String((err as { code?: string }).code) : '';
  const map: Record<string, string> = {
    'auth/popup-closed-by-user': 'تم إغلاق نافذة جوجل قبل إكمال الدخول.',
    'auth/popup-blocked': 'جاري فتح صفحة جوجل في نفس النافذة…',
    'auth/cancelled-popup-request': 'تم إلغاء النافذة المنبثقة. حاول مرة أخرى.',
    'auth/unauthorized-domain':
      'هذا العنوان (الدومين) غير مضاف في Firebase. من الكونسول: Authentication → Settings → Authorized domains وأضف localhost أو دومين Vercel.',
    'auth/operation-not-allowed': 'تسجيل الدخول بجوجل غير مفعّل. فعّل Google من Authentication → Sign-in method.',
    'auth/network-request-failed': 'فشل الاتصال بالشبكة. تحقق من الإنترنت أو منع الإعلانات/الـ VPN.',
    'auth/internal-error': 'خطأ من خادم Firebase. جرّب لاحقاً أو تحقق من صحة مفاتيح التطبيق في .env.local.',
    'auth/invalid-api-key': 'مفتاح Firebase غير صالح. راجع VITE_FIREBASE_API_KEY في .env.local أو متغيرات Vercel.',
  };
  return map[code] || 'تعذر تسجيل الدخول بجوجل. افتح أدوات المطوّر (Console) لرؤية التفاصيل.';
}

export type GoogleSignInOutcome = 'signed-in' | 'redirect';

/**
 * يحاول Popup أولاً؛ عند حظر النافذة المنبثقة يستخدم Redirect.
 * بعد Redirect لا يُكمّل الدخول هنا — استدعِ getRedirectResult عند تحميل التطبيق.
 */
export async function signInWithGoogle(auth: Auth): Promise<GoogleSignInOutcome> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  try {
    await signInWithPopup(auth, provider);
    return 'signed-in';
  } catch (e: unknown) {
    const code =
      e && typeof e === 'object' && 'code' in e ? String((e as { code?: string }).code) : '';
    if (code === 'auth/popup-blocked') {
      await signInWithRedirect(auth, provider);
      return 'redirect';
    }
    throw e;
  }
}
