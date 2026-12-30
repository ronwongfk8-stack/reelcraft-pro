import React from 'react';
import { PhoneCall } from 'lucide-react';
import { SubtitleConfig, CtaConfig, CtaType } from '../types';
import { CTA_TYPE_OPTIONS, DEFAULT_CTA } from '../data/ctaPresets';

interface CtaEditorProps {
  subtitleConfig: SubtitleConfig;
  onUpdateSubtitleConfig: (config: SubtitleConfig) => void;
}

export const CtaEditor: React.FC<CtaEditorProps> = ({ subtitleConfig, onUpdateSubtitleConfig }) => {
  const cta: CtaConfig = subtitleConfig.cta || DEFAULT_CTA;
  const typeInfo = CTA_TYPE_OPTIONS.find((o) => o.value === cta.type) || CTA_TYPE_OPTIONS[0];

  const update = (patch: Partial<CtaConfig>) =>
    onUpdateSubtitleConfig({ ...subtitleConfig, cta: { ...cta, ...patch } });

  // Picking a type pre-fills a sensible headline and supporting line, which
  // the user can still edit freely afterwards.
  const handleTypeChange = (value: CtaType) => {
    const next = CTA_TYPE_OPTIONS.find((o) => o.value === value);
    if (!next) return;
    update({ type: value, headline: next.headline, subline: next.subline });
  };

  const inputClass =
    'w-full bg-slate-900 text-xs text-slate-200 border border-slate-800 rounded-lg px-3 py-2 focus:outline-none focus:border-amber-500';
  const labelClass = 'text-[11px] font-semibold text-slate-400 block mb-1';
  const noContactYet = cta.enabled && cta.type !== 'custom' && !cta.contact.trim();

  return (
    <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <PhoneCall className="w-4 h-4 text-amber-400" />
          <div>
            <h3 className="text-sm font-bold text-slate-100">Call-to-Action End Card</h3>
            <p className="text-[11px] text-slate-500">
              Tell viewers how to reach you, shown over the last few seconds of the video.
            </p>
          </div>
        </div>
        <label className="flex items-center gap-2 cursor-pointer select-none shrink-0">
          <span className="text-[11px] font-semibold text-slate-300">{cta.enabled ? 'On' : 'Off'}</span>
          <input
            type="checkbox"
            checked={cta.enabled}
            onChange={(e) => update({ enabled: e.target.checked })}
            className="accent-amber-500 w-4 h-4"
          />
        </label>
      </div>

      {cta.enabled && (
        <div className="space-y-3">
          <div>
            <label className={labelClass}>What should viewers do?</label>
            <select value={cta.type} onChange={(e) => handleTypeChange(e.target.value as CtaType)} className={inputClass}>
              {CTA_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>{typeInfo.contactLabel}</label>
            <input
              type="text"
              value={cta.contact}
              onChange={(e) => update({ contact: e.target.value })}
              placeholder={typeInfo.contactPlaceholder}
              className={inputClass}
            />
            {noContactYet && (
              <p className="text-[11px] text-amber-400 mt-1">
                Add your {typeInfo.contactLabel.toLowerCase()} so viewers know how to reach you.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Headline</label>
              <input type="text" value={cta.headline} onChange={(e) => update({ headline: e.target.value })} placeholder="e.g. Call Us Today" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Supporting line (optional)</label>
              <input type="text" value={cta.subline} onChange={(e) => update({ subline: e.target.value })} placeholder="e.g. Book your private viewing" className={inputClass} />
            </div>
          </div>

          <div>
            <label className={labelClass}>Show for the last</label>
            <select value={cta.durationSeconds} onChange={(e) => update({ durationSeconds: parseFloat(e.target.value) })} className={inputClass}>
              {[2, 3, 4, 5, 6].map((s) => (
                <option key={s} value={s}>
                  {s} seconds
                </option>
              ))}
            </select>
          </div>

          <p className="text-[11px] text-slate-500">
            To see it, scrub the preview to the end of the video. Regular captions are hidden while the end card is showing.
          </p>
        </div>
      )}
    </div>
  );
};
