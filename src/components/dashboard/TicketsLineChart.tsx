import { useState } from 'react';
import type { TimelinePoint } from '../../types/odesk';

interface TicketsLineChartProps {
  series: TimelinePoint[];
}

const WIDTH = 640;
const HEIGHT = 236;
const PAD_LEFT = 36;
const PAD_RIGHT = 18;
const PAD_TOP = 16;
const PAD_BOTTOM = 34;
const PLOT_W = WIDTH - PAD_LEFT - PAD_RIGHT;
const PLOT_H = HEIGHT - PAD_TOP - PAD_BOTTOM;

function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

export function TicketsLineChart({ series }: TicketsLineChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (series.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-[#737373]">
        Sem dados suficientes para exibir a evolução.
      </div>
    );
  }

  const maxVal = Math.max(
    4,
    ...series.map((p) => Math.max(p.abertosAcumulados, p.concluidosAcumulados))
  );
  const yCeiling = Math.ceil(maxVal / 2) * 2;
  const yTicks = [0, Math.round(yCeiling / 2), yCeiling];

  const getX = (idx: number) =>
    series.length === 1
      ? PAD_LEFT + PLOT_W / 2
      : PAD_LEFT + (idx / (series.length - 1)) * PLOT_W;

  const getY = (val: number) => PAD_TOP + PLOT_H - (val / yCeiling) * PLOT_H;

  const abertosCoords = series.map((p, i) => ({
    x: getX(i),
    y: getY(p.abertosAcumulados),
  }));
  const concluidosCoords = series.map((p, i) => ({
    x: getX(i),
    y: getY(p.concluidosAcumulados),
  }));

  const abertosPath = buildSmoothPath(abertosCoords);
  const concluidosPath = buildSmoothPath(concluidosCoords);
  const areaPath =
    abertosCoords.length > 1
      ? `${abertosPath} L ${abertosCoords[abertosCoords.length - 1].x.toFixed(1)} ${(
          PAD_TOP + PLOT_H
        ).toFixed(1)} L ${abertosCoords[0].x.toFixed(1)} ${(PAD_TOP + PLOT_H).toFixed(1)} Z`
      : '';

  const shownIdx = activeIndex ?? series.length - 1;
  const focused = series[shownIdx];
  const focusedOpen = abertosCoords[shownIdx];
  const focusedDone = concluidosCoords[shownIdx];

  const labelStep = series.length > 7 ? Math.ceil(series.length / 6) : 1;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#FAFAFA] border border-black/[0.06] px-3.5 py-2 text-xs">
        <span className="font-mono tabular-nums text-[#171717] font-medium">
          {focused.label}
        </span>
        <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums">
          <span className="inline-flex items-center gap-1.5 text-[#171717]">
            <span className="w-2 h-2 rounded-full bg-[#1D35B3]" aria-hidden="true" />
            <span>
              {focused.abertosAcumulados} abertos
              {focused.abertosDia > 0 ? ` (+${focused.abertosDia} no dia)` : ''}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#525252]">
            <span className="w-2 h-2 rounded-full bg-[#16A34A]" aria-hidden="true" />
            <span>
              {focused.concluidosAcumulados} concluídos
              {focused.concluidosDia > 0 ? ` (+${focused.concluidosDia} no dia)` : ''}
            </span>
          </span>
        </div>
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label="Gráfico de evolução de chamados"
          className="w-full h-auto block select-none"
          onMouseLeave={() => setActiveIndex(null)}
        >
          {/* Horizontal hairline grid */}
          {yTicks.map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={PAD_LEFT}
                  x2={WIDTH - PAD_RIGHT}
                  y1={y}
                  y2={y}
                  stroke="rgba(23,23,23,0.08)"
                  strokeWidth="1"
                />
                <text
                  x={PAD_LEFT - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#737373"
                  fontSize="12"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Subtle single-hue area fill under primary series */}
          {areaPath ? <path d={areaPath} fill="rgba(29,53,179,0.06)" /> : null}

          {/* Active vertical hairline guide */}
          {focusedOpen ? (
            <line
              x1={focusedOpen.x}
              x2={focusedOpen.x}
              y1={PAD_TOP}
              y2={PAD_TOP + PLOT_H}
              stroke="rgba(23,23,23,0.14)"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          ) : null}

          {/* Primary line: Abertos */}
          <path
            d={abertosPath}
            fill="none"
            stroke="#1D35B3"
            strokeWidth="2.2"
            strokeLinecap="round"
            pathLength={1}
            className="odesk-line-draw"
          />

          {/* Secondary line: Concluídos */}
          <path
            d={concluidosPath}
            fill="none"
            stroke="#16A34A"
            strokeWidth="2"
            strokeLinecap="round"
            pathLength={1}
            className="odesk-line-draw"
          />

          {/* Data nodes + interactive hit columns */}
          {series.map((point, idx) => {
            const openPt = abertosCoords[idx];
            const donePt = concluidosCoords[idx];
            const isSelected = idx === shownIdx;
            const showXLabel = idx === 0 || idx === series.length - 1 || idx % labelStep === 0;
            const colWidth = series.length > 1 ? PLOT_W / (series.length - 1) : PLOT_W;

            return (
              <g key={point.dateKey}>
                <circle
                  cx={openPt.x}
                  cy={openPt.y}
                  r={isSelected ? 4.5 : 3}
                  fill="#FFFFFF"
                  stroke="#1D35B3"
                  strokeWidth={isSelected ? 2.2 : 1.75}
                />
                <circle
                  cx={donePt.x}
                  cy={donePt.y}
                  r={isSelected ? 4.5 : 3}
                  fill="#FFFFFF"
                  stroke="#16A34A"
                  strokeWidth={isSelected ? 2.2 : 1.75}
                />
                {showXLabel ? (
                  <text
                    x={openPt.x}
                    y={HEIGHT - 10}
                    textAnchor="middle"
                    fill={isSelected ? '#171717' : '#737373'}
                    fontSize="12"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {point.label}
                  </text>
                ) : null}
                <rect
                  x={openPt.x - colWidth / 2}
                  y={PAD_TOP}
                  width={Math.max(colWidth, 24)}
                  height={PLOT_H + PAD_BOTTOM}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                />
              </g>
            );
          })}

          {/* Keep node emphasis crisp on focused point */}
          {focusedOpen && focusedDone ? (
            <g pointerEvents="none">
              <circle cx={focusedOpen.x} cy={focusedOpen.y} r="4.5" fill="#1D35B3" />
              <circle cx={focusedDone.x} cy={focusedDone.y} r="4.5" fill="#16A34A" />
            </g>
          ) : null}
        </svg>
      </div>
    </div>
  );
}
