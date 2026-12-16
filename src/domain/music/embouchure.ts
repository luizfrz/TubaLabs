/** Parâmetros do simulador de boca: valores didáticos/visuais, não físicos. */
export interface MouthShape {
  /** Largura da abertura (px, base 120). */
  width: number;
  /** Altura da abertura (px, base 24). */
  height: number;
  /** Pressão dos lábios (px). */
  pressure: number;
  /** Ciclos de vibração por nota. */
  cycles: number;
  /** Amplitude da vibração (px). */
  amplitude: number;
  /** Velocidade do ar, 0–1. */
  air: number;
}

/** Uma entrada por nota da escala guiada (índice 0 = nota 1). */
export const MOUTH_SHAPES: readonly MouthShape[] = [
  { width: 120, height: 24, pressure: 0, cycles: 4, amplitude: 3, air: 0.3 },
  { width: 106, height: 20, pressure: 2, cycles: 5, amplitude: 2.6, air: 0.4 },
  { width: 96, height: 18, pressure: 3, cycles: 5, amplitude: 2.4, air: 0.45 },
  { width: 88, height: 16, pressure: 4, cycles: 6, amplitude: 2.2, air: 0.5 },
  { width: 74, height: 13, pressure: 6, cycles: 7, amplitude: 1.8, air: 0.6 },
  { width: 64, height: 11, pressure: 7, cycles: 8, amplitude: 1.6, air: 0.7 },
  { width: 50, height: 8, pressure: 9, cycles: 9, amplitude: 1.3, air: 0.8 },
  { width: 38, height: 6, pressure: 11, cycles: 11, amplitude: 1, air: 1 },
];

/**
 * Como montar a embocadura, para o aluno imitar no espelho. Fontes: bandworld.org
 * (Taming the Tuba), theinstrumentalist.com (fev/2020) e norlanbewley.com/tuba-tips.
 * PROVISÓRIO: confirmar os textos com o professor.
 */
export const EMBOUCHURE_STEPS = [
  { title: 'Diga “OH”', text: 'Deixe o queixo cair, afaste os dentes e mantenha a língua baixa.' },
  { title: 'Diga “OO”', text: 'Feche os lábios em “OO” sem juntar os dentes. Cantos firmes, sem sorrir; queixo liso.' },
  { title: 'Sopre e vibre', text: 'Sopre ar quente: só o centro dos lábios vibra. Bochechas sem inflar. Depois encoste o bocal no centro, sem apertar.' },
  { title: 'Não faça', text: 'Esmagar os lábios e enrugar o queixo trava a vibração.', avoid: true },
] as const;

/** O que o aluno ajusta por fora em cada faixa de lábio: quase nada muda no rosto. */
export function outsideCue(lip: number): string {
  return lip <= 2
    ? 'Cantos firmes e queixo liso. Nas notas graves, deixe o queixo descer mais.'
    : 'A mesma boca, com cantos firmes. Para subir, acelere o ar: não sorria nem esmague o centro.';
}
