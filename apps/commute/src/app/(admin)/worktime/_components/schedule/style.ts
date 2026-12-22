const CELL_CLASS_NAME = {
  DEFAULT: 'flex min-h-[8.4rem] flex-col gap-[0.6rem] rounded-[1.2rem] border p-[1rem]',
  UNAVAILABLE:
    'border border-gray-400/30 bg-gray-50 bg-[repeating-linear-gradient(135deg,color-mix(in_srgb,var(--color-gray-400)_30%,transparent)_0_0.1rem,transparent_0.1rem_0.6rem)]',
  // 찾은 학생이 있는 칸
  FOCUSED: 'border-blue bg-blue/5',
} as const;

export default CELL_CLASS_NAME;
