import type { StatusId } from '../../types/odesk';
import { formatProtocol, STATUS_META } from '../../utils/format';

export function ProtocolCode({ id, statusId }: { id: number; statusId?: StatusId }) {
  return (
    <span className="inline-flex items-center gap-2 font-mono text-xs tabular-nums text-[#525252]">
      {statusId ? (
        <span
          className="w-1.5 h-1.5 rounded-full shrink-0"
          style={{ backgroundColor: STATUS_META[statusId].dotColor }}
          aria-hidden="true"
        />
      ) : null}
      <span>{formatProtocol(id)}</span>
    </span>
  );
}
