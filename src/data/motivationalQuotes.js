// Frases motivacionais selecionadas para preparação de alto rendimento em concursos públicos.
// Rotacionam automaticamente uma vez por dia (no fuso local do usuário), com opção de troca manual.

export const MOTIVATIONAL_QUOTES = [
  { text: 'A distância entre seus sonhos e a realidade se chama ação.', author: '' },
  { text: 'Disciplina é fazer o que precisa ser feito mesmo quando a motivação não aparece.', author: '' },
  { text: 'A aprovação é construída no silêncio dos dias comuns em que você escolheu não desistir.', author: '' },
  { text: 'Não subestime o poder de uma hora bem estudada repetida todos os dias.', author: '' },
  { text: 'Quem erra nos simulados com atenção acerta na prova com tranquilidade.', author: '' },
  { text: 'Constância vence intensidade quando o assunto é memória de longo prazo.', author: '' },
  { text: 'Cada questão corrigida hoje é uma armadilha a menos no dia da prova.', author: '' },
  { text: 'Estude para entender o raciocínio da banca, não apenas para decorar o gabarito.', author: '' },
  { text: 'O cansaço passa depois de uma boa noite de sono; a conquista fica para a vida toda.', author: '' },
  { text: 'Você não precisa de um dia perfeito, precisa apenas cumprir a meta possível de hoje.', author: '' },
  { text: 'Comparar-se aos outros gera ansiedade; comparar-se ao seu eu de ontem gera evolução.', author: '' },
  { text: 'A sorte favorece a mente preparada que revisou a lei seca mais uma vez.', author: '' },
  { text: 'Grandes resultados nascem da soma paciente de pequenos avanços diários.', author: '' },
  { text: 'Se o caminho parece difícil, é sinal de que você está subindo de nível.', author: '' },
  { text: 'Treino difícil, prova fácil: agradeça cada questão que desafia sua leitura.', author: '' },
  { text: 'Motivação acende a faísca; o hábito mantém a fogueira acessa até a posse.', author: '' },
  { text: 'Foque no que está sob seu controle: seu cronograma, suas revisões e sua calma.', author: '' },
  { text: 'A dor da disciplina pesa gramas; a do arrependimento pesa toneladas.', author: '' },
  { text: 'Um passo firme por dia já coloca você à frente de quem espera o momento ideal.', author: '' },
  { text: 'Não tenha medo de errar agora: o simulado existe exatamente para lapidar suas falhas.', author: '' },
  { text: 'Revisar é o que transforma informação passageira em conhecimento que não te abandona.', author: '' },
  { text: 'Respeite seu ritmo, mas nunca negocie com a desculpa.', author: '' },
  { text: 'A excelência não é um ato isolado, mas um hábito cultivado no estudo diário.', author: '' },
  { text: 'Quando bater a dúvida, volte ao básico, respire fundo e resolva mais cinco questões.', author: '' },
  { text: 'Você já chegou mais longe do que imaginava quando começou. Continue.', author: '' },
  { text: 'Quem cuida bem dos fundamentos nunca depende do chute na hora decisiva.', author: '' },
  { text: 'Serviço público de excelência começa na seriedade com que você se prepara hoje.', author: '' },
  { text: 'Não conte apenas as horas sentado; conte a atenção que você colocou em cada página.', author: '' },
  { text: 'A calma na leitura do enunciado vale mais do que a pressa para marcar a alternativa.', author: '' },
  { text: 'Erros mapeados são atalhos diretos para os pontos que vão definir sua classificação.', author: '' },
  { text: 'A persistência é o caminho mais curto para transformar esforço em nome no Diário Oficial.', author: '' },
  { text: 'Pequenas melhorias consistentes superam qualquer maratona feita às pressas.', author: '' },
  { text: 'O futuro agradece cada distração que você teve coragem de deixar de lado hoje.', author: '' },
  { text: 'A confiança real nasce de evidências: cada revisão concluída é uma prova do seu preparo.', author: '' },
  { text: 'Seja teimoso com o seu objetivo e flexível com o método até encontrar o que funciona.', author: '' },
  { text: 'Dias lentos ainda contam. Manter a corrente ativa é a maior vitória da semana.', author: '' },
  { text: 'A diferença entre quem quase passa e quem entra está nos detalhes que ninguém quer revisar.', author: '' },
  { text: 'Estudo ativo — responder, explicar e errar — fixa muito mais do que apenas reler.', author: '' },
  { text: 'Seu único adversário de verdade é a vontade de deixar para amanhã o que cabe hoje.', author: '' },
  { text: 'A mente descansada e treinada enxerga a pegadinha onde o apressado enxerga certeza.', author: '' },
  { text: 'Transforme frustração em diagnóstico: pergunte por que errou e siga adiante.', author: '' },
  { text: 'Valorize cada bloco concluído no seu ciclo — é assim que se vence um edital inteiro.', author: '' },
  { text: 'Não espere sentir vontade para abrir o caderno; abra o caderno e a vontade vem.', author: '' },
  { text: 'A coragem de começar de novo depois de um dia difícil define quem chega até o fim.', author: '' },
  { text: 'Prepare-se com humildade para aprender, método para reter e serenidade para vencer.', author: '' }
];

/**
 * Retorna a frase motivacional correspondente à data local (YYYY-MM-DD),
 * somando um deslocamento manual opcional para quando o usuário clica em "Outra frase".
 */
export function getDailyMotivationalQuote(dateIso, manualOffset = 0) {
  const total = MOTIVATIONAL_QUOTES.length;
  if (total === 0) return { text: 'Continue firme no seu objetivo.', author: '', index: 0, total: 0 };

  let dayNumber = 0;
  if (typeof dateIso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateIso)) {
    const [y, m, d] = dateIso.split('-').map(Number);
    const utcCurrent = Date.UTC(y, m - 1, d);
    const utcEpoch = Date.UTC(2026, 0, 1);
    dayNumber = Math.floor((utcCurrent - utcEpoch) / 86400000);
  } else {
    dayNumber = Math.floor(Date.now() / 86400000);
  }

  const rawIndex = dayNumber + (Number(manualOffset) || 0);
  const index = ((rawIndex % total) + total) % total;
  return { ...MOTIVATIONAL_QUOTES[index], index, total };
}
