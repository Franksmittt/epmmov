import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ActDefinition } from '../engine/timeline';
import { ProjectMeta } from '../engine/projects';

interface BreakdownMonographProps {
  project: ProjectMeta;
  activeActId: string;
  onJumpToTime: (timeSeconds: number) => void;
}

export const BreakdownMonograph: React.FC<BreakdownMonographProps> = ({
  project,
  activeActId,
  onJumpToTime,
}) => {
  return (
    <section id="breakdown" className="pt-14 pb-20 border-t border-zinc-900">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <div className="text-xs text-zinc-500 mb-2 font-mono tabular-nums">
            Study {project.index} · {project.acts.length} Acts · {project.totalFrames} Frames · 60 fps · {project.duration.toFixed(2)}s
          </div>
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-zinc-100 [text-wrap:balance]">
            {project.title}: Every Camera Move, Shader Pass & Keyframe
          </h2>
        </div>
        <p className="text-sm text-zinc-400 max-w-md leading-relaxed">
          {project.description}
        </p>
      </div>

      {/* Editorial Breakdown Rows */}
      <div className="divide-y divide-zinc-900 border-y border-zinc-900">
        {project.acts.map((act: ActDefinition) => {
          const isCurrent = act.id === activeActId;
          const jumpTime = project.heroJumpTimes[act.id] ?? act.start + 0.25;

          return (
            <article
              key={act.id}
              className={`py-8 transition-colors ${
                isCurrent ? 'bg-zinc-950/80' : 'bg-transparent'
              }`}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                {/* Col 1: Index + Title + Jump CTA */}
                <div className="lg:col-span-4 flex flex-col gap-3">
                  <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-zinc-500">
                    <span className={isCurrent ? 'text-blue-400 font-medium' : 'text-zinc-400'}>
                      Act {act.number}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {act.start.toFixed(2)}s – {act.end.toFixed(2)}s
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-zinc-100 tracking-tight">
                    {act.title}
                  </h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">{act.summary}</p>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => onJumpToTime(jumpTime)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Inspect hero frame at {jumpTime.toFixed(2)}s
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Col 2: Engineering Specs */}
                <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <div className="text-xs font-medium text-zinc-300 mb-1">Camera Movement</div>
                    <p className="text-xs text-zinc-500 leading-relaxed">{act.cameraSpec}</p>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-zinc-300 mb-1">Motion Curves</div>
                    <p className="text-xs text-zinc-500 leading-relaxed">{act.easingSpec}</p>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-zinc-300 mb-1">Vector Geometry</div>
                    <p className="text-xs text-zinc-500 leading-relaxed">{act.shapeSpec}</p>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-zinc-300 mb-1">Audio Design</div>
                    <p className="text-xs text-zinc-500 leading-relaxed">{act.audioSpec}</p>
                  </div>
                </div>

                {/* Col 3: Measured Color Palette */}
                <div className="lg:col-span-3 flex flex-col gap-2.5">
                  <div className="text-xs font-medium text-zinc-300">Measured Palette</div>
                  <div className="flex flex-col gap-2">
                    {act.swatches.map((swatch) => (
                      <div key={swatch.name} className="flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-4 h-4 rounded-sm border border-white/15 shrink-0"
                            style={{ backgroundColor: swatch.hex }}
                          />
                          <span className="text-zinc-400 truncate">{swatch.name}</span>
                        </div>
                        <span className="font-mono tabular-nums text-[11px] text-zinc-500 shrink-0">
                          {swatch.hex}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
