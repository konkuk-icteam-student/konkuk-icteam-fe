import { Input } from '@konkuk-icteam-fe/design-system/ui';

// 숫자만 남겨 4자리까지 받고, 두 자리 뒤에 콜론을 넣는다 (예: '1700' → '17:00')
const formatTimeInput = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 4);

  return digits.length > 2 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : digits;
};

type TimeInputProps = Omit<
  React.ComponentProps<typeof Input>,
  'type' | 'inputMode' | 'maxLength' | 'value' | 'onChange'
> & {
  value: string;
  // 숫자만 쳐도 'HH:mm' 모양으로 바꿔서 넘긴다
  onChange: (value: string) => void;
};

// 시각(HH:mm) 입력칸
export default function TimeInput({ value, onChange, ...props }: TimeInputProps) {
  return (
    <Input
      {...props}
      type='text'
      inputMode='numeric'
      maxLength={5}
      value={value}
      onChange={(event) => onChange(formatTimeInput(event.target.value))}
    />
  );
}
