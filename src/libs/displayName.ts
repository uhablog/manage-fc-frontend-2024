export function displayNameError(value: string) {
  if (/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/u.test(value)) return '改行・制御文字は使用できません。';
  const length = Array.from(value.trim()).length;
  return length < 1 || length > 30 ? '表示名は1〜30文字で入力してください。' : '';
}
