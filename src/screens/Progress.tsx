import { useEffect, useState } from 'react';
import { READING_NOTES, formatSounding } from '../domain/music/notes';
import { loadProgress, resetProgress, type ProgressSummary } from '../db/db';
import { Footer, Page } from '../components/Chrome';
import { Acc, Button } from '../ui';

const MODE_LABEL = { leitura: 'Leitura', dedilhado: 'Dedilhado', ouvido: 'Ouvido' } as const;

export default function Progress() {
  const [data, setData] = useState<ProgressSummary | null>(null);

  const refresh = () => void loadProgress().then(setData);
  useEffect(refresh, []);

  const total = data?.sessions.reduce((a, s) => a + s.total, 0) ?? 0;
  const hits = data?.sessions.reduce((a, s) => a + s.correct, 0) ?? 0;

  return (
    <>
      <Page>
        <section className="flex flex-col gap-3 pb-8 pt-10 lg:pt-12">
          <p className="eyebrow m-0">SEU PROGRESSO · SALVO NESTE APARELHO</p>
          <h1 className="wonk m-0 font-display text-[40px] font-normal leading-[1.1] tracking-[-0.02em] sm:text-[60px] sm:leading-[66px]">
            Evolução por nota
          </h1>
          <p className="m-0 max-w-[620px] text-[17px] leading-[25px] text-mute">
            {data === null
              ? 'Carregando…'
              : data.sessions.length === 0
                ? 'Ainda não há sessões. Faça uma prática de leitura para ver suas estatísticas aqui.'
                : `${data.sessions.length} sessões recentes · ${hits} acertos em ${total} notas (${total ? Math.round((hits / total) * 100) : 0}%).`}
          </p>
        </section>

        <section className="grid gap-6 pb-14 lg:grid-cols-2">
          <div className="rounded-[20px] border-2 border-black p-7">
            <p className="eyebrow m-0 mb-4">PRECISÃO POR NOTA (SOM REAL)</p>
            <table className="w-full border-collapse text-left text-[14px]">
              <thead>
                <tr className="font-mono text-[11px] tracking-[0.06em] text-mute">
                  <th className="pb-2 font-medium">NOTA</th>
                  <th className="pb-2 font-medium">ACERTOS</th>
                  <th className="pb-2 text-right font-medium">PRECISÃO</th>
                </tr>
              </thead>
              <tbody>
                {READING_NOTES.map((n) => {
                  const rows = data?.stats.filter((s) => s.sounding === n.sounding) ?? [];
                  const ok = rows.reduce((a, r) => a + r.correct, 0);
                  const all = ok + rows.reduce((a, r) => a + r.wrong, 0);
                  return (
                    <tr key={n.sounding} className="border-t border-black/15">
                      <td className="py-2">
                        <span className="wonk font-display text-[16px] font-semibold">{n.band}</span>{' '}
                        <span className="font-mono text-[11px] text-mute">
                          <Acc>{`soa ${formatSounding(n.sounding)}`}</Acc>
                        </span>
                      </td>
                      <td className="py-2 font-mono text-[12px]">{all === 0 ? '—' : `${ok}/${all}`}</td>
                      <td className="py-2 text-right font-mono text-[12px]">{all === 0 ? '—' : `${Math.round((ok / all) * 100)}%`}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="rounded-[20px] border-2 border-black p-7">
            <p className="eyebrow m-0 mb-4">ÚLTIMAS SESSÕES</p>
            {data && data.sessions.length > 0 ? (
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {data.sessions.map((s) => (
                  <li key={s.id} className="flex items-center justify-between border-t border-black/15 pt-2 text-[14px]">
                    <span>
                      {new Date(s.finishedAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })} ·{' '}
                      {MODE_LABEL[s.mode]}
                    </span>
                    <span className="font-mono text-[12px]">
                      {s.correct}/{s.total} · {Math.round(s.durationMs / 1000)}s
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="m-0 text-[14px] text-mute">Nenhuma sessão concluída ainda.</p>
            )}
            <div className="mt-6">
              <Button
                variant="secondary"
                onClick={() => {
                  if (window.confirm('Apagar todo o progresso salvo neste aparelho?')) void resetProgress().then(refresh);
                }}
              >
                Apagar progresso
              </Button>
            </div>
          </div>
        </section>
      </Page>
      <Footer version="TUBA·LAB — v0.1">Os dados ficam só neste aparelho (IndexedDB) e funcionam sem internet.</Footer>
    </>
  );
}
