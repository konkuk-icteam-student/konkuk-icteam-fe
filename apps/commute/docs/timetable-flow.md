# 근로학생 시간표 데이터 흐름

시간표 조회·수정 요청·신청 화면이 칸 데이터를 다루는 방식. 칸 목록은 한 번만 만들고, 화면은 그 목록을 거르기만 한다.

## ① API 계층 (`(student)/_apis/timeTable.ts`) ── 화면에 들어올 때 딱 한 번

서버 구간 → 30분 칸 `slots: TimeTableSlot[]`. 하는 일은 **쪼개기**뿐이다.

```ts
{
  (date, start, status, workers);
} // workers: 이 칸 인원 (나 포함)
```

칸 상태(`SLOT_STATUS`)는 서버 상태와 이름이 같아 그대로 쓴다: `MY_SCHEDULE`(내 근무), `EMPTY`(빈 칸), `UNAVAILABLE`(신청 불가), `PENDING_ADD`·`PENDING_DELETE`(추가·삭제 예정).
서버에서 온 `PENDING_*` 칸은 승인을 기다리는 요청이라 누를 수 없다. 근무시간은 요청이 승인된 뒤 모습으로 센다(추가 예정은 넣고 삭제 예정은 뺀다).
서버가 하루 전체 구간을 빠짐없이 보낸다고 본다.

## ② 상태 (`timetable/_hooks/useTimeTable.ts`) ── 낙관적 업데이트

`currentSlots` — `data.slots`를 복사한 칸 목록. 칸을 누르면 서버가 받아 줬다고 보고 바로 바꾼다.

- 누르면 빈 칸 → `PENDING_ADD`, 내 근무 → `PENDING_DELETE`로 바꾼다 (요청을 보내면 서버가 돌려줄 상태와 같다)
- 다시 누르면 처음 상태(`data.slots`)로 되돌린다
- 근무가 되면 `workers`에 나를 넣고(+1), 빠지면 뺀다(−1)
- 처음에 빈 칸이나 내 근무가 아닌 칸(신청 불가·서버 승인 대기)은 누를 수 없다
- 초기화는 `data.slots`로 되돌리면 끝

## ③ 매 렌더마다 한 번 계산

```ts
slots = currentSlots.map((slot, index) => {
  key            = createSlotKey(date, start)
  originalStatus = data.slots[index].status
  isEdited       = slot.status !== originalStatus
})

근무 칸 = status가 내 근무·추가인 칸 (checkWorkingStatus)
막힌 칸 = 다른 달 날짜·공휴일 (checkBlockedDate) || (지난 칸 && 안 바꾼 칸) || 서버에서 승인 대기 중인 칸 → 표에서 신청 불가로 보여 준다
```

## ④ 나머지는 모두 `slots`를 거르기만 한다

| 구하는 것  | 방법                                                                 |
| ---------- | -------------------------------------------------------------------- |
| 주 칸      | `slots.filter(이번 주 날짜)`                                         |
| 주·달 시간 | `countWorkingHours`: 근무 칸 중 (이번 주 날짜 \|\| 그 달) 개수 × 0.5 |
| 칸 인원    | `workers` (누를 때 이미 반영됨)                                      |
| 바뀐 칸    | `slots.filter(isEdited)`                                             |
| 추가·삭제  | `toRanges(바뀐 칸 중 추가)` / `toRanges(바뀐 칸 중 삭제)`            |
| 짧은 근무  | `toRanges(바뀐 날짜의 근무 칸)` 중 최소 시간보다 짧은 구간의 날짜    |

`toRanges`는 정렬된 칸을 앞에서부터 보며, 같은 날이고 앞 구간이 끝나는 시각에 시작하면 앞 구간을 30분 늘린다. reduce 한 번이면 끝난다.

조회 화면(`timetable/page.client.tsx`)은 바꾸는 칸이 없으므로 `data.slots`를 그대로 쓴다 (`createReadTimeTable`). 다른 달·공휴일 칸은 여기서도 신청 불가로 보여 준다.
