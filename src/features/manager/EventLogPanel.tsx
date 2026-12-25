import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { DualToneRibbon } from '../../components/DualToneRibbon';
import { formatTime } from '../../engine/format';
import type { EventLogEntry } from '../../engine/types';

interface EventLogPanelProps {
  entries: EventLogEntry[];
}

function getLogDotClass(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('complete')) {
    return 'bg-status-complete-border';
  }
  if (lower.includes('cancel') || lower.includes('reject') || lower.includes('removed')) {
    return 'bg-brand-red';
  }
  if (lower.includes('vip') || lower.includes('cooking') || lower.includes('started')) {
    return 'bg-brand-gold-accent';
  }
  return 'bg-tier-normal-border';
}

export function EventLogPanel({ entries }: EventLogPanelProps) {
  const [expanded, setExpanded] = useState(true);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const stickToBottomRef = useRef(true);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) {
      return;
    }
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    stickToBottomRef.current = distanceFromBottom < 36;
  };

  const latestEntryId = entries[entries.length - 1]?.id;

  useEffect(() => {
    if (!expanded || !stickToBottomRef.current) {
      return;
    }
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [latestEntryId, expanded]);

  return (
    <section aria-label="Kitchen event log">
      <DualToneRibbon
        title="Event Log"
        count={entries.length}
        rightSlot={
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls="event-log-body"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-full border border-border-strong bg-surface-canvas px-3 py-1 text-xs font-bold text-ink-primary transition-colors hover:bg-surface-warm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-1"
          >
            <span>{expanded ? 'Collapse' : 'Expand'}</span>
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        }
        className="mb-3"
      />

      {expanded && (
        <div
          id="event-log-body"
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="max-h-56 overflow-y-auto rounded-2xl border border-border-subtle bg-surface-muted/80 p-4 font-mono text-xs sm:text-sm card-elevated"
        >
          {entries.length === 0 ? (
            <p className="text-ink-secondary">Waiting for kitchen activity...</p>
          ) : (
            <ul className="space-y-2">
              {entries.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-start gap-2.5 leading-relaxed text-ink-primary break-words"
                >
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${getLogDotClass(entry.message)}`}
                    aria-hidden="true"
                  />
                  <span>
                    <span className="font-bold text-ink-secondary tabular-nums mr-2">
                      [{formatTime(entry.timestamp)}]
                    </span>
                    <span>{entry.message}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
