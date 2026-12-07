import { useMemo } from 'react';
import { format } from 'date-fns';
import { IconMessage, IconPlus, IconUsers, IconCalendarEvent, IconMessageCircle } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import type { EnrichedAbstimmungUndFragebogen } from '@/types/enriched';
import { DashboardGrid } from '@/components/DashboardGrid';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { WorkList } from '@/components/WorkList';
import { ChartWidget, type ChartRow } from '@/components/widgets/ChartWidget';
import { EntwuerfeAbstimmungQr, ZwischenstandQr } from '@/components/widgets/JoinQr';
import { useClock, gruss } from '@/lib/polish';
import { formatDate } from '@/lib/formatters';
import { tx, appLabel } from '@/i18n';

type VoteRow = { rec: EnrichedAbstimmungUndFragebogen; entwurf: string; rang: 'erster' | 'zweiter' };

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const { entwuerfeStadtpark } = data;
  const crud = useEntityCrud(data);
  const votes = crud.enriched.abstimmungUndFragebogen;
  const clock = useClock();

  // One row per cast favourite (first + second) → "Stimmen je Entwurf"
  const voteRows = useMemo<ChartRow<VoteRow>[]>(() => {
    const out: ChartRow<VoteRow>[] = [];
    for (const v of votes) {
      if (v.erster_favoritName) out.push({ id: `abstimmung:${v.record_id}:1`, data: { rec: v, entwurf: v.erster_favoritName, rang: 'erster' } });
      if (v.zweiter_favoritName) out.push({ id: `abstimmung:${v.record_id}:2`, data: { rec: v, entwurf: v.zweiter_favoritName, rang: 'zweiter' } });
    }
    return out;
  }, [votes]);

  const rows = useMemo<ChartRow<EnrichedAbstimmungUndFragebogen>[]>(
    () => votes.map(v => ({ id: `abstimmung:${v.record_id}`, data: v })),
    [votes],
  );

  const texte = useMemo(
    () => votes
      .filter(v => (v.fields.wuensche ?? '').trim() !== '')
      .sort((a, b) => (b.createdat ?? '').localeCompare(a.createdat ?? '')),
    [votes],
  );

  // Participation window: 1.–28. Februar
  const month = clock.getMonth();
  const phase = month === 1 ? 'open' : month === 0 ? 'before' : 'closed';
  const phaseLabel = phase === 'open' ? tx('Läuft bis 28. Februar') : phase === 'before' ? tx('Startet am 1. Februar') : tx('Geschlossen (1.–28. Februar)');

  const contextLine = votes.length === 0
    ? tx('Noch keine Stimmen abgegeben — teile den Link zur Abstimmung.')
    : texte.length > 0
      ? tx`${votes.length} Stimmen sind eingegangen, ${texte.length} Beiträge mit Wünschen warten auf dich.`
      : tx`${votes.length} Stimmen sind eingegangen.`;

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{gruss(clock)}</h1>
          <p className="text-sm text-muted-foreground">{contextLine}</p>
        </div>
        {crud.entwuerfeStadtpark.canWrite && (
          <button
            type="button"
            onClick={() => crud.entwuerfeStadtpark.openCreate({})}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground max-sm:min-h-11"
          >
            <IconPlus size={16} className="shrink-0" />
            {tx('Neuer Entwurf')}
          </button>
        )}
      </header>

      <DashboardGrid
        variant="wide"
        kpis={
          <StatStrip>
            <StatStripItem title={tx('Abgegebene Stimmen')} value={votes.length} icon={<IconUsers size={18} className="text-muted-foreground" />} />
            <StatStripItem
              title={tx('Beteiligung')}
              value={phaseLabel}
              tone={phase === 'open' ? 'success' : 'default'}
              icon={<IconCalendarEvent size={18} className="text-muted-foreground" />}
            />
            <StatStripItem title={tx('Wünsche zum Lesen')} value={texte.length} icon={<IconMessageCircle size={18} className="text-muted-foreground" />} />
          </StatStrip>
        }
        primary={
          <ChartWidget<VoteRow>
            title={tx('Stimmen je Entwurf')}
            rows={voteRows}
            dimension={{ kind: 'category', accessor: r => r.data.entwurf, label: tx('Entwurf') }}
            footer={<>{tx`Erster und zweiter Favorit zusammen · Stand ${format(clock, 'dd.MM.yyyy HH:mm')}`}</>}
          />
        }
        aside={
          <>
            <WorkList
              title={tx('Neueste Wünsche')}
              icon={<IconMessage size={14} />}
              items={texte.map(v => ({
                id: v.record_id,
                title: (v.fields.wuensche ?? '').trim().slice(0, 90),
                secondLine: (
                  <span className="text-muted-foreground">
                    {formatDate(v.createdat)}{v.erster_favoritName ? ` · ${v.erster_favoritName}` : ''}
                  </span>
                ),
              }))}
              onItemClick={id => {
                const r = votes.find(v => v.record_id === id);
                if (r) crud.abstimmungUndFragebogen.openDetail(r);
              }}
              empty={{ text: tx('Noch keine Freitexte eingegangen.') }}
            />
            <ChartWidget<EnrichedAbstimmungUndFragebogen>
              title={tx('Parknutzung')}
              rows={rows}
              dimension={{ kind: 'category', accessor: r => r.data.fields.nutzungshaeufigkeit, label: tx('Nutzung') }}
            />
            <ChartWidget<EnrichedAbstimmungUndFragebogen>
              title={tx('Altersgruppen')}
              rows={rows}
              dimension={{ kind: 'category', accessor: r => r.data.fields.eigene_altersgruppe, label: tx('Altersgruppe') }}
            />
          </>
        }
      />

      <section className="grid gap-4 overflow-hidden rounded-2xl bg-card p-5 shadow-sm sm:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{tx('Abstimmung teilen')}</h2>
          <p className="text-sm text-muted-foreground">{tx('Bürgerinnen und Bürger stimmen anonym ab — ohne Namen und E-Mail.')}</p>
          <EntwuerfeAbstimmungQr size={140} />
        </div>
        <div className="min-w-0 space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{tx('Zwischenstand öffentlich')}</h2>
          <p className="text-sm text-muted-foreground">{tx('Balken je Entwurf, ohne Freitexte.')}</p>
          <ZwischenstandQr size={140} />
        </div>
      </section>

      <p className="text-xs text-muted-foreground">
        {appLabel('entwuerfe_stadtpark')}: {entwuerfeStadtpark.length}
      </p>
      {crud.surfaces}
    </div>
  );
}
