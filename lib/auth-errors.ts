// turns Supabase error messages into Arabic messages for the user
export function authErrorMessage(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials"))
    return "البريد الإلكتروني أو كلمة المرور غير صحيحة";
  if (m.includes("email not confirmed"))
    return "يرجى تأكيد بريدك الإلكتروني أولا من الرسالة التي وصلتك";
  if (m.includes("already registered") || m.includes("already been registered"))
    return "هذا البريد الإلكتروني مسجل بالفعل";
  if (m.includes("only request this after"))
    return "يمكنك طلب رمز جديد بعد دقيقة";
  if (m.includes("rate limit") || m.includes("too many"))
    return "محاولات كثيرة، حاول مرة أخرى بعد قليل";
  if (m.includes("token") && (m.includes("expired") || m.includes("invalid")))
    return "الرمز غير صحيح أو انتهت صلاحيته";
  if (m.includes("different from the old password"))
    return "كلمة المرور الجديدة يجب أن تختلف عن القديمة";
  if (m.includes("sending") && m.includes("email"))
    return "تعذر إرسال الرمز إلى بريدك، حاول مرة أخرى بعد قليل";
  if (m.includes("password"))
    return "كلمة المرور غير مقبولة، اختر كلمة مرور أقوى";
  if (m.includes("database error"))
    return "تعذر إنشاء الحساب، تأكد من البيانات وحاول مرة أخرى";
  return "حدث خطأ غير متوقع، حاول مرة أخرى";
}
