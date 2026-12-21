import { parseISO, toISO } from '@konkuk-icteam-fe/design-system/date';
import { convertDateToTime } from '@/shared/utils/time';

/*
 * API 공통 규칙 (관리자·근로학생 화면 공통)
 * - 학생·관리자 화면이 같은 서버를 쓰므로 API는 모두 여기(shared/apis)에 둔다
 *   관리자 API(admin/)는 /admin, 근로학생 API(student/)는 /me 로 시작하고, 목업은 mock/ 아래 같은 이름으로 둔다
 * - 파일 하나가 리소스 하나이고, 함수마다 위에 메서드·경로를 적는다
 * - 요청·응답 타입의 날짜는 Date다. JSON으로 주고받을 때는 아래 문자열로 보낸다
 *   - 날짜만: 'YYYY-MM-DD' (예: '2026-10-25')
 *   - 날짜와 시각: 'YYYY-MM-DDTHH:mm:ss' (한국 시간, 시간대 표기 없음)
 * - 날짜 없이 시각만 있는 값은 'HH:mm' 문자열이다 (예: '09:00'). 근무 칸은 30분 단위다
 * - 아직 서버가 없어서 함수는 mock 폴더의 JSON(서버가 보낼 모양 그대로)을 Date로 바꿔 돌려준다.
 *   서버를 붙이면 함수 안만 실제 요청으로 바꾸고, 그때 반환값이 Promise가 된다
 */

// 'HH:mm'
export type TimeString = string;

// 하루 안의 근무 구간. 30분 칸이 이어지면 한 구간으로 묶는다 (예: 2026-10-27 09:00 ~ 12:00)
export type WorkTimeRange = {
  date: Date;
  start: TimeString;
  end: TimeString;
};

// 서버가 실제로 보내는 JSON 모양. 타입의 Date 자리가 문자열이 된다
export type ApiJson<T> = T extends Date
  ? string
  : T extends (infer Item)[]
    ? ApiJson<Item>[]
    : T extends object
      ? { [Key in keyof T]: ApiJson<T[Key]> }
      : T;

/**
 * 날짜를 요청에 실을 문자열로 바꿉니다.
 * @param date 날짜
 * @returns YYYY-MM-DD
 * @example toApiDate(new Date(2026, 9, 25)); // '2026-10-25'
 */
export const toApiDate = (date: Date) => toISO(date);

/**
 * 응답의 날짜 문자열을 Date로 바꿉니다.
 * @param value YYYY-MM-DD
 * @returns 그날 0시 (한국 시간)
 * @example parseApiDate('2026-10-25').getDate(); // 25
 */
export const parseApiDate = (value: string) => parseISO(value);

/**
 * 날짜·시각을 요청에 실을 문자열로 바꿉니다. 초는 버립니다.
 * @param date 날짜·시각
 * @returns YYYY-MM-DDTHH:mm:00 (한국 시간)
 * @example toApiDateTime(new Date(2026, 9, 20, 9, 0)); // '2026-10-20T09:00:00'
 */
export const toApiDateTime = (date: Date) => `${toISO(date)}T${convertDateToTime(date)}:00`;

/**
 * 응답의 날짜·시각 문자열을 Date로 바꿉니다.
 * @param value YYYY-MM-DDTHH:mm:ss
 * @returns 그 시각 (한국 시간)
 * @example parseApiDateTime('2026-10-22T10:12:00').getHours(); // 10
 */
export const parseApiDateTime = (value: string) => new Date(value);

/**
 * 시각을 요청에 실을 문자열로 바꿉니다. 새 출근부 API는 시각을 초까지 주고받습니다.
 * @param time HH:mm
 * @returns HH:mm:00
 * @example toApiTime('09:30'); // '09:30:00'
 */
export const toApiTime = (time: TimeString) => `${time}:00`;

/**
 * 응답의 시각 문자열을 화면에서 쓰는 HH:mm으로 바꿉니다.
 * @param value HH:mm:ss
 * @returns HH:mm
 * @example parseApiTime('09:30:00'); // '09:30'
 */
export const parseApiTime = (value: string): TimeString => value.slice(0, 5);
