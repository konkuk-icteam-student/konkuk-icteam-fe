// 직접 입력한 시각 모양 (24시간 HH:mm)
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

/**
 * 직접 입력한 시각이 24시간 HH:mm 모양인지 확인합니다.
 * @param value 입력한 글자
 * @returns HH:mm 모양이면 true
 * @example checkTimeFormat('09:00'); // true
 * @example checkTimeFormat('25:00'); // false
 */
export default function checkTimeFormat(value: string) {
  return TIME_PATTERN.test(value);
}
