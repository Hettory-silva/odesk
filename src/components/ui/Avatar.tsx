import { getInitials } from '../../utils/format';

interface AvatarProps {
  nome: string;
  sobrenome: string;
  avatar?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASS: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-7 h-7 text-[11px]',
  md: 'w-9 h-9 text-xs',
  lg: 'w-14 h-14 text-base',
};

export function Avatar({ nome, sobrenome, avatar, size = 'md' }: AvatarProps) {
  if (avatar) {
    return (
      <img
        src={avatar}
        alt={`${nome} ${sobrenome}`}
        className={`${SIZE_CLASS[size]} rounded-lg object-cover border border-black/[0.08] shrink-0`}
      />
    );
  }
  return (
    <span
      className={`${SIZE_CLASS[size]} rounded-lg bg-[#F4F4F5] border border-black/[0.08] text-[#171717] font-mono font-medium inline-flex items-center justify-center shrink-0 select-none`}
      aria-label={`${nome} ${sobrenome}`}
    >
      {getInitials(nome, sobrenome)}
    </span>
  );
}
