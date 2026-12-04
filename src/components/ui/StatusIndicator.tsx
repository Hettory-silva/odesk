import type { StatusId } from '../../types/odesk';
import { STATUS_META } from '../../utils/format';

export function StatusIndicator({ statusId }: { statusId: StatusId }) {
  const meta = STATUS_META[statusId];
  return (
    <span className="inline-flex items-center gap-2 text-[13px] text-[#171717] whitespace-nowrap">
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: meta.dotColor }}
        aria-hidden="true"
      />
      <span>{meta.label}</span>
    </span>
  );
}
