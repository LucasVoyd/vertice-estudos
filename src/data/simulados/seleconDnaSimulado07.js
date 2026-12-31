// ============================================================================
// SIMULADO INÉDITO #07 — DNA FIEL SELECON (ANTI-DEDUÇÃO • 70 QUESTÕES = 100 PTS)
// Edital Nº 001/2026-CMC Retificado • Cargo: Técnico Legislativo (Nível Médio)
// Calibração Psicométrica Real (espelhada na Prova CMC 2021 e Câmara VG):
// - Enunciados diretos de completamento (terminando em ":") sem meta-banca
// - Alternativas curtas e simétricas do mesmo campo semântico (lenRatio ~ 1.00)
// - Matrizes combinatórias 2×2 ("respectivamente:"), trocas cirúrgicas e I/II/III
// - Zero termos absolutos caricatos nos distratores e zero gabarito em escadinha
// ============================================================================

const TEXTO_BASE_DNA07 = `Texto — O tempo lento da escuta pública

Nos guichês de atendimento de qualquer repartição municipal, há um ruído quase invisível que precede o carimbo e o número de protocolo: a ansiedade de quem espera. Quando o cidadão traz uma pasta de papéis dobrados, ele raramente busca uma aula de direito administrativo; deseja apenas saber se sua demanda será ouvida com seriedade e respondida em prazo compreensível.

Nas últimas décadas, a digitalização acelerou consultas, certidões e encaminhamentos. Isso reduziu filas físicas e ampliou o acesso à informação. Contudo, a velocidade da tela não substitui o cuidado na leitura do pedido. Um sistema pode registrar um requerimento em segundos, mas não repara o constrangimento de uma resposta automática que ignora a dúvida concreta do usuário.

Atender bem no serviço público exige, portanto, duas competências que se completam: domínio técnico da norma e clareza na comunicação. A norma evita privilégios e garante tratamento igual a todos; a clareza impede que a lei se transforme em barreira incompreensível. Quando ambas caminham juntas, o processo deixa de parecer labirinto burocrático e cumpre sua função republicana.

(Texto autoral elaborado para fins didáticos)`;

export const TEMA_DISCURSIVO_05 = {
  id: 'disc_05',
  title: 'Tema Discursivo #05: Atendimento ao Cidadão, Ouvidoria Legislativa (Lei nº 13.460/2017), Prioridade (Lei nº 10.048/2000) e Clareza na Redação Oficial da Câmara de Cuiabá',
  minLines: 20,
  maxLines: 30,
  maxPoints: 100,
  minPointsToPass: 50,
  contextText: `A Constituição Federal e a Lei nº 13.460/2017 (Código de Defesa dos Usuários de Serviços Públicos) exigem que os órgãos públicos ofereçam atendimento pautado por urbanidade, respeito, acessibilidade, clareza informacional e prazos objetivos de resposta às manifestações encaminhadas às Ouvidorias. Paralelamente, a Lei nº 10.048/2000 assegura prioridade legal a segmentos específicos, e o Manual de Redação da Presidência da República (3ª edição) consagra a clareza, a precisão e a concisão como atributos essenciais das comunicações oficiais.`,
  promptCommand: `Redija um texto dissertativo-argumentativo, em norma-padrão da língua portuguesa, de 20 (vinte) a 30 (trinta) linhas, abordando obrigatoriamente os seguintes tópicos:
1. O papel da Ouvidoria Legislativa e do Técnico Legislativo na efetivação dos direitos do usuário previstos na Lei nº 13.460/2017 (incluindo o prazo legal de resposta conclusiva);
2. A garantia de atendimento prioritário e acessível (Lei nº 10.048/2000 e legislação correlata) na rotina presencial e digital da Câmara Municipal de Cuiabá;
3. A relação entre clareza, objetividade e impessoalidade na Redação Oficial e a ampliação da confiança da sociedade cuiabana no Poder Legislativo.`,
  rubricCriteria: [
    { id: 'c1', label: 'Domínio da Lei nº 13.460/2017 (direitos do usuário, ouvidoria e prazo de 30+30 dias)', maxPts: 30 },
    { id: 'c2', label: 'Abordagem prática do atendimento prioritário e inclusivo (Lei nº 10.048/2000)', maxPts: 25 },
    { id: 'c3', label: 'Articulação com os atributos da Redação Oficial (clareza, precisão, concisão e impessoalidade)', maxPts: 25 },
    { id: 'c4', label: 'Correção gramatical, coesão, coerência e cumprimento do limite de 20 a 30 linhas', maxPts: 20 }
  ],
  modelGuide: `Parágrafo 1 (Introdução - linhas 1 a 7): Apresentar o atendimento público de qualidade como expressão do princípio da eficiência (art. 37 da CF/88) e da cidadania no Parlamento Municipal de Cuiabá.
Parágrafo 2 (Desenvolvimento I - linhas 8 a 15): Tratar da Lei nº 13.460/2017 (presunção de boa-fé, linguagem simples, vedação de exigências redundantes e prazo de 30 dias prorrogável uma vez por igual período para resposta conclusiva da Ouvidoria).
Parágrafo 3 (Desenvolvimento II - linhas 16 a 23): Relacionar o atendimento prioritário (pessoas com deficiência, TEA, idosos 60+, gestantes, lactantes, pessoas com criança de colo, obesos, mobilidade reduzida e doadores de sangue) com a redação oficial clara e impessoal nas respostas institucionais.
Parágrafo 4 (Conclusão - linhas 24 a 30): Sintetizar como a integração entre acolhimento inclusivo, escuta ativa e comunicação oficial precisa fortalece o controle social e a legitimidade da Câmara Municipal de Cuiabá.`
};

function q(id, subjectId, topicId, area, points, topicLabel, enunciado, options, answer, explanation) {
  return {
    id,
    simuladoIndex: 7,
    subjectId,
    topicId,
    area,
    points,
    topicLabel,
    banca: 'Instituto Selecon',
    year: 2026,
    cargo: 'Técnico Legislativo — Câmara de Cuiabá',
    sourceType: 'Inédita DNA Fiel Selecon (Anti-Dedução • CMC 2026)',
    isDnaFielSelecon: true,
    enunciado,
    options,
    answer,
    explanation
  };
}

export const QUESTS_SELECON_DNA_SIM_07 = [
  // ==========================================================================
  // BLOCO I — CONHECIMENTOS BÁSICOS (15 questões × 1,00 pt = 15,00 pts)
  // ==========================================================================
  // Língua Portuguesa (5q)
  q(
    'dna07_q01', 'sub_cmc_pt', 'cmc_pt_1', 'Conhecimentos Básicos', 1.0,
    '1. Interpretação de texto: tese central (Texto-base)',
    `${TEXTO_BASE_DNA07}\n\nNo terceiro parágrafo, ao articular "domínio técnico da norma" e "clareza na comunicação", o autor defende que o atendimento público eficaz deve:`,
    [
      "conciliar o rigor normativo com a linguagem acessível",
      "priorizar a celeridade digital sobre a leitura do pedido",
      "restringir o uso de protocolos físicos nas repartições",
      "substituir os prazos regimentais pela escuta informal"
    ],
    0,
    "Gabarito: A. O 3º parágrafo sustenta explicitamente que domínio técnico da norma (evita privilégios) e clareza na comunicação (evita barreira incompreensível) são competências complementares."
  ),
  q(
    'dna07_q02', 'sub_cmc_pt', 'cmc_pt_2', 'Conhecimentos Básicos', 1.0,
    '2. Gêneros e sequências textuais: predominância dissertativa',
    `${TEXTO_BASE_DNA07}\n\nConsiderando o propósito comunicativo e as marcas composicionais predominantes, o texto classifica-se como predominantemente:`,
    [
      'injuntivo',
      'narrativo',
      'argumentativo',
      'descritivo'
    ],
    2,
    'Gabarito: C. O texto defende um ponto de vista sobre o atendimento público, articulando premissas e conclusão ("exige, portanto...") — traço típico da sequência argumentativa.'
  ),
  q(
    'dna07_q03', 'sub_cmc_pt', 'cmc_pt_4_2', 'Conhecimentos Básicos', 1.0,
    '4.2. Morfologia: formação de palavras (derivação prefixal e sufixal)',
    'No trecho "o constrangimento de uma resposta automática que ignora a dúvida concreta", os vocábulos "invisível" e "digitalização", presentes no texto, são formados, respectivamente, por:',
    [
      'derivação prefixal e derivação sufixal',
      'derivação parassintética e composição',
      'derivação sufixal e derivação prefixal',
      'derivação regressiva e derivação imprópria'
    ],
    0,
    'Gabarito: A. "Invisível" acrescenta o prefixo negativo "in-" a "visível" (derivação prefixal); "digitalização" acrescenta sufixos a "digital" (derivação sufixal: digital + -izar + -ção).'
  ),
  q(
    'dna07_q04', 'sub_cmc_pt', 'cmc_pt_4_3', 'Conhecimentos Básicos', 1.0,
    '4.3. Sintaxe: colocação pronominal e regência (norma-padrão)',
    'Assinale a reescrita de trecho relacionado ao atendimento que respeita integralmente a norma-padrão de concordância e colocação pronominal:',
    [
      "Não entregou-se a certidão ao cidadão no prazo.",
      "Não se entregaram a certidão ao cidadão no prazo.",
      "Não se entregou a certidão ao cidadão no prazo.",
      "Não entregaram-se as certidões ao cidadão no prazo."
    ],
    2,
    "Gabarito: C. O advérbio negativo \"Não\" atrai o pronome oblíquo \"se\" (próclise obrigatória), e o verbo concorda no singular com o sujeito paciente \"a certidão\" (voz passiva sintética)."
  ),
  q(
    'dna07_q05', 'sub_cmc_pt', 'cmc_pt_6', 'Conhecimentos Básicos', 1.0,
    '6. Pontuação: emprego da vírgula em oração subordinada e adjunto',
    'Na frase "Quando ambas caminham juntas, o processo deixa de parecer labirinto burocrático.", a vírgula foi empregada para:',
    [
      "separar oração adverbial temporal anteposta",
      "separar sujeito simples de predicado verbal",
      "marcar elipse de verbo na oração principal",
      "isolar aposto explicativo referente ao processo"
    ],
    0,
    "Gabarito: A. A oração \"Quando ambas caminham juntas\" é subordinada adverbial temporal deslocada (anteposta à principal), exigindo vírgula obrigatória."
  ),

  // Raciocínio Lógico e Matemático (4q)
  q(
    'dna07_q06', 'sub_cmc_rlm', 'cmc_rlm_1', 'Conhecimentos Básicos', 1.0,
    '1. Operações com conjuntos: contagem em dois grupos',
    'Em um mutirão de treinamento da Câmara Municipal com 60 servidores, 38 concluíram o módulo de Redação Oficial, 29 concluíram o módulo de Arquivologia e 9 não concluíram nenhum dos dois módulos. O número de servidores que concluíram ambos os módulos é:',
    [
      "16",
      "14",
      "18",
      "20"
    ],
    0,
    "Gabarito: A. Concluíram pelo menos um módulo: 60 − 9 = 51 servidores. Pela inclusão-exclusão: 38 + 29 − x = 51 ⇒ 67 − x = 51 ⇒ x = 16."
  ),
  q(
    'dna07_q07', 'sub_cmc_rlm', 'cmc_rlm_2', 'Conhecimentos Básicos', 1.0,
    '2. Raciocínio lógico numérico: sequência cíclica',
    'Um protocolo eletrônico atribui códigos na ordem cíclica repetitiva A – B – C – D – C – B – A – B – C – D – C – B – ... . O 50º código gerado por esse sistema será a letra:',
    [
      "A",
      "D",
      "C",
      "B"
    ],
    3,
    "Gabarito: D. O ciclo tem período 6: (1:A, 2:B, 3:C, 4:D, 5:C, 6:B). Dividindo 50 por 6, obtém-se quociente 8 e resto 2. A 2ª posição do ciclo corresponde à letra B."
  ),
  q(
    'dna07_q08', 'sub_cmc_rlm', 'cmc_rlm_3_2', 'Conhecimentos Básicos', 1.0,
    '3.2. Negação lógica: condicional (Se p, então q)',
    'A negação lógica da proposição "Se o processo foi autuado, então o servidor numerou as folhas." é equivalente a:',
    [
      "O processo não foi autuado e o servidor numerou as folhas.",
      "O processo foi autuado e o servidor não numerou as folhas.",
      "Se o processo não foi autuado, então o servidor não numerou as folhas.",
      "O processo não foi autuado ou o servidor não numerou as folhas."
    ],
    1,
    "Gabarito: B. Pela regra do MANÉ, nega-se (p → q) mantendo a primeira parte e negando a segunda com conectivo \"e\": (p ∧ ~q)."
  ),
  q(
    'dna07_q09', 'sub_cmc_rlm', 'cmc_rlm_7', 'Conhecimentos Básicos', 1.0,
    '7. Princípio multiplicativo: formação de senhas sem repetição',
    'Para acessar uma pasta restrita de arquivo digital, define-se uma senha de 3 caracteres distintos: o primeiro é uma vogal escolhida entre {A, E, I} e os dois últimos são algarismos distintos escolhidos entre {1, 2, 3, 4, 5}. O total de senhas diferentes possíveis é:',
    [
      "45",
      "75",
      "60",
      "120"
    ],
    2,
    "Gabarito: C. Vogal: 3 opções. Primeiro algarismo: 5 opções. Segundo algarismo distinto: 4 opções. Total = 3 × 5 × 4 = 60 senhas."
  ),

  // Informática (3q)
  q(
    'dna07_q10', 'sub_cmc_info', 'cmc_inf_2', 'Conhecimentos Básicos', 1.0,
    '2. Windows 10/11 BR: atalhos de teclado nativos',
    'Em uma estação de trabalho com Windows 11 BR, para bloquear imediatamente a tela ao se ausentar e abrir o Explorador de Arquivos ao retornar, o servidor aciona, respectivamente, os atalhos:',
    [
      "Win + L e Win + R",
      "Win + D e Win + E",
      "Win + L e Win + E",
      "Win + D e Win + R"
    ],
    2,
    "Gabarito: C. Win + L bloqueia a sessão do usuário (Lock); Win + E abre o Explorador de Arquivos. Win + D minimiza/mostra a Área de Trabalho e Win + R abre a janela Executar."
  ),
  q(
    'dna07_q11', 'sub_cmc_info', 'cmc_inf_3_2', 'Conhecimentos Básicos', 1.0,
    '3.2. Excel / Calc BR: funções CONT.SE e SOMA',
    'Em uma planilha do Excel BR contendo em A1:A5 os valores 10, 20, 15, 25 e 30, os resultados retornados pelas fórmulas =CONT.SE(A1:A5;">=20") e =MÉDIA(A1:A5) são, respectivamente:',
    [
      "2 e 20",
      "3 e 20",
      "2 e 22",
      "3 e 22"
    ],
    1,
    "Gabarito: B. Os valores >= 20 no intervalo são 20, 25 e 30 (contagem = 3). A média aritmética é (10 + 20 + 15 + 25 + 30) / 5 = 100 / 5 = 20."
  ),
  q(
    'dna07_q12', 'sub_cmc_info', 'cmc_inf_5', 'Conhecimentos Básicos', 1.0,
    '5. Segurança da informação: phishing e ransomware',
    'O golpe baseado em engenharia social que induz a vítima a informar credenciais em página falsa e o código malicioso que criptografa arquivos exigindo resgate denominam-se, respectivamente:',
    [
      "spyware e worm",
      "phishing e spyware",
      "phishing e ransomware",
      "worm e ransomware"
    ],
    2,
    "Gabarito: C. Phishing utiliza iscas fraudulentas para capturar credenciais/dados; ransomware torna os dados inacessíveis por criptografia e exige pagamento de resgate."
  ),

  // Legislação Básica Municipal (3q)
  q(
    'dna07_q13', 'sub_cmc_leg', 'cmc_leg_1_2', 'Conhecimentos Básicos', 1.0,
    '1.2. Lei Orgânica de Cuiabá: quórum de Emenda à LOM',
    'Conforme a Lei Orgânica do Município de Cuiabá e o art. 29 da Constituição Federal, uma proposta de Emenda à Lei Orgânica Municipal é votada e aprovada mediante:',
    [
      'um turno e maioria absoluta dos membros',
      'dois turnos e maioria absoluta dos membros',
      'um turno e dois terços dos membros',
      'dois turnos e dois terços dos membros'
    ],
    3,
    'Gabarito: D. A Emenda à Lei Orgânica é votada em dois turnos, com interstício mínimo de 10 dias, exigindo aprovação de dois terços dos membros da Câmara.'
  ),
  q(
    'dna07_q14', 'sub_cmc_leg', 'cmc_leg_2_2', 'Conhecimentos Básicos', 1.0,
    '2.2. Regimento Interno (Res. 008/2016): Colégio de Líderes',
    'Nos termos da Resolução nº 008/2016 (Regimento Interno da Câmara Municipal de Cuiabá), o Colégio de Líderes reúne-se ordinariamente para confeccionar a pauta da Ordem das Sessões Ordinárias todas as:',
    [
      "segundas-feiras, às 14 horas",
      "segundas-feiras, às 9 horas",
      "terças-feiras, às 9 horas",
      "quartas-feiras, às 14 horas"
    ],
    1,
    "Gabarito: B. Segundo a Resolução nº 008/2016, o Colégio de Líderes reúne-se às segundas-feiras, às 9 horas, para elaborar a pauta da Ordem do Dia das Sessões Ordinárias."
  ),
  q(
    'dna07_q15', 'sub_cmc_leg', 'cmc_leg_3_5', 'Conhecimentos Básicos', 1.0,
    '3.5. Estatuto dos Servidores (LC 093/2003): prazos prescricionais',
    'À luz da Lei Complementar Municipal nº 093/2003 (Estatuto dos Servidores de Cuiabá), a ação disciplinar prescreverá, em relação às infrações puníveis com demissão e advertência, respectivamente, em:',
    [
      "3 anos e 180 dias",
      "5 anos e 2 anos",
      "2 anos e 180 dias",
      "5 anos e 180 dias"
    ],
    3,
    "Gabarito: D. Na disciplina estatutária (simetria com o regime jurídico municipal da LC 093/2003): demissão/cassação prescreve em 5 anos, suspensão em 2 anos e advertência em 180 dias."
  ),

  // ==========================================================================
  // BLOCO II — CONHECIMENTOS GERAIS (15 questões × 1,00 pt = 15,00 pts)
  // ==========================================================================
  // História e Geografia de MT (6q)
  q(
    'dna07_q16', 'sub_cmc_hgmt', 'cmc_hg_1_2', 'Conhecimentos Gerais', 1.0,
    '1.2. Fundação de Cuiabá: papel de Pascoal Moreira Cabral',
    'No contexto das bandeiras paulistas que descobriram ouro às margens do Rio Coxipó em 1719, a aclamação de Pascoal Moreira Cabral como Guarda-Mor das minas ocorreu no arraial de:',
    [
      "São Gonçalo Velho",
      "Vila Bela da Santíssima Trindade",
      "Arraial do Rosário Oeste",
      "Vila Maria do Paraguai"
    ],
    0,
    "Gabarito: A. Em abril de 1719, no arraial de São Gonçalo Velho (às margens do Rio Coxipó-Mirim), os bandeirantes lavraram a Ata da Fundação de Cuiabá e aclamaram Pascoal Moreira Cabral Guarda-Mor."
  ),
  q(
    'dna07_q17', 'sub_cmc_hgmt', 'cmc_hg_2_2', 'Conhecimentos Gerais', 1.0,
    '2.2. Período Imperial: a Revolta da Rusga (1834)',
    'A Revolta da Rusga, ocorrida em Cuiabá em 30 de maio de 1834 durante o Período Regencial, teve como principal motivação política e social:',
    [
      'o separatismo republicano liderado por fazendeiros do sul',
      'o conflito nativista entre cuiabanos e comerciantes portugueses',
      'a resistência contra a criação da Capitania de Mato Grosso',
      'a reação militar à ocupação do Forte de Coimbra por tropas externas'
    ],
    1,
    'Gabarito: B. A Rusga opôs os nativistas cuiabanos (sociedade dos Zelosos da Independência) aos portugueses/bicudos que dominavam o comércio e cargos locais.'
  ),
  q(
    'dna07_q18', 'sub_cmc_hgmt', 'cmc_hg_2_3', 'Conhecimentos Gerais', 1.0,
    '2.3. Quilombos em Mato Grosso: Quariterê e Teresa de Benguela',
    'Situado no Vale do Guaporé durante o século XVIII, o maior quilombo de Mato Grosso, liderado por Teresa de Benguela e estruturado em torno de uma forma própria de parlamento, foi o:',
    [
      "Quilombo de Mata Cavalo em Chapada",
      "Quilombo dos Palmares do Araguaia",
      "Quilombo do Piolho (ou Quariterê)",
      "Quilombo do Forte Príncipe da Beira"
    ],
    2,
    "Gabarito: C. O Quilombo do Quariterê (também chamado Quilombo do Piolho), próximo a Vila Bela da Santíssima Trindade, destacou-se pela resistência negra e liderança de Teresa de Benguela."
  ),
  q(
    'dna07_q19', 'sub_cmc_hgmt', 'cmc_hg_3_2', 'Conhecimentos Gerais', 1.0,
    '3.2. Primeira República em MT: Usina Itaici e economia',
    'Na Primeira República, a consolidação da agroindústria açucareira ao longo do Rio Cuiabá teve como empreendimento emblemático a Usina Itaici, associada à liderança política de:',
    [
      "Generoso Ponce",
      "Antônio Paes de Barros (Totó Paes)",
      "Mário Correia da Costa",
      "Pedro Celestino Corrêa da Costa"
    ],
    1,
    "Gabarito: B. Totó Paes (Antônio Paes de Barros) fundou a Usina Itaici, símbolo da modernização açucareira ribeirinha e foco de tensões oligárquicas no início do século XX."
  ),
  q(
    'dna07_q20', 'sub_cmc_hgmt', 'cmc_hg_4_2', 'Conhecimentos Gerais', 1.0,
    '4.2. Geopolítica de MT: fronteira internacional e posição',
    'No tocante à posição geopolítica no continente sul-americano, o Estado de Mato Grosso apresenta fronteira internacional direta com o seguinte país:',
    [
      "Paraguai, na porção sudeste do estado",
      "Bolívia, na porção sudoeste do estado",
      "Peru, na faixa noroeste junto ao Juruena",
      "Argentina, no extremo sul pantaneiro"
    ],
    1,
    "Gabarito: B. Mato Grosso faz fronteira internacional a sudoeste com a Bolívia (a fronteira com o Paraguai pertence a Mato Grosso do Sul após a divisão de 1977)."
  ),
  q(
    'dna07_q21', 'sub_cmc_hgmt', 'cmc_hg_4_8', 'Conhecimentos Gerais', 1.0,
    '4.8. Fronteira agrícola e programas governamentais',
    'Durante a década de 1970, a expansão da fronteira agrícola e a ocupação planejada do cerrado mato-grossense receberam impulso federal direto por meio do programa:',
    [
      'SUDENE e Zona Franca do Centro-Oeste',
      'POLOCENTRO e eixos rodoviários federais',
      'Ciclo da Borracha e Ferrovia Madeira-Mamoré',
      'Tratado de Tordesilhas e Sesmarias Coloniais'
    ],
    1,
    'Gabarito: B. Programas federais como POLOCENTRO e POLAMAZÔNIA, associados à abertura de rodovias (BR-163 e BR-158), viabilizaram a expansão agrícola moderna no estado.'
  ),

  // Ética e Filosofia (5q)
  q(
    'dna07_q22', 'sub_cmc_etica', 'cmc_et_1', 'Conhecimentos Gerais', 1.0,
    '1. Fundamentos da Filosofia: passagem do mito ao logos',
    'Na gênese da Filosofia ocidental na Grécia Antiga, a transição da explicação mítica para a explicação filosófica caracteriza-se pela substituição de:',
    [
      "observação empírica pela autoridade religiosa",
      "argumentação lógica pela narrativa poética",
      "métodos dialéticos pelo dogmatismo tradicional",
      "narrativas sobrenaturais pelo discurso racional"
    ],
    3,
    "Gabarito: D. A passagem do mythos ao logos substitui relatos sobrenaturais inquestionáveis pela investigação crítica e justificada racionalmente."
  ),
  q(
    'dna07_q23', 'sub_cmc_etica', 'cmc_et_2', 'Conhecimentos Gerais', 1.0,
    '2. Filosofia moral: distinção entre Ética e Moral',
    'Na tradição filosófica, o conjunto de costumes e normas históricas de uma comunidade e a reflexão teórica e crítica sobre essas normas designam, respectivamente:',
    [
      "Ética e Moral",
      "Moral e Dogma",
      "Moral e Ética",
      "Ética e Legalidade"
    ],
    2,
    "Gabarito: C. Moral é o plano histórico-prático das normas e costumes vigentes; Ética (ou Filosofia Moral) é a reflexão crítica sobre os fundamentos da conduta."
  ),
  q(
    'dna07_q24', 'sub_cmc_etica', 'cmc_et_3', 'Conhecimentos Gerais', 1.0,
    '3. Consciência crítica e atitude filosófica',
    'O servidor que questiona rotinas ineficientes, confronta dados com evidências e evita juízos apressados demonstra o exercício da:',
    [
      "atitude dogmática",
      "consciência crítica",
      "consciência mítica",
      "conduta heterônoma"
    ],
    1,
    "Gabarito: B. A consciência crítica opõe-se ao dogmatismo e ao senso comum acrítico, fundamentando decisões em análise racional e evidências."
  ),
  q(
    'dna07_q25', 'sub_cmc_etica', 'cmc_et_5', 'Conhecimentos Gerais', 1.0,
    '5. Juízo de fato e juízo de valor',
    'Compare as afirmações: (I) "A sessão ordinária começou às 9 horas." e (II) "A sessão ordinária foi mais produtiva que a anterior." Essas afirmações expressam, respectivamente:',
    [
      "dois juízos de fato verificáveis",
      "juízo de valor e juízo de fato",
      "juízo de fato e juízo de valor",
      "dois juízos de valor subjetivos"
    ],
    2,
    "Gabarito: C. A afirmação I descreve dado objetivo verificável (juízo de fato); a II expressa avaliação qualitativa dependente de critérios (juízo de valor)."
  ),
  q(
    'dna07_q26', 'sub_cmc_etica', 'cmc_et_7', 'Conhecimentos Gerais', 1.0,
    '7. Racionalismo ético: autonomia em Kant',
    'Na ética racionalista de Immanuel Kant, a conduta verdadeiramente moral ocorre quando a vontade do agente submete-se à lei formulada por sua própria razão, conceito denominado:',
    [
      "autonomia",
      "utilitarismo",
      "relativismo",
      "heteronomia"
    ],
    0,
    "Gabarito: A. Para Kant, autonomia moral é a autolegislação racional segundo o imperativo categórico; heteronomia é submissão passiva a imposições externas."
  ),

  // Relações Interpessoais (4q)
  q(
    'dna07_q27', 'sub_cmc_rel', 'cmc_rel_1', 'Conhecimentos Gerais', 1.0,
    '1. Relações interpessoais: feedback construtivo',
    'Durante uma reunião de alinhamento setorial, a prática de comunicação que qualifica como feedback construtivo entre colegas é aquela que se mostra:',
    [
      "indireta, vaga e adiada para o fim do semestre",
      "avaliativa, tardia e centrada na personalidade",
      "pública, genérica e centrada em suposições",
      "descritiva, oportuna e centrada no comportamento"
    ],
    3,
    "Gabarito: D. O feedback construtivo foca em comportamentos observáveis, é dado de forma tempestiva (oportuna) e propõe caminhos objetivos de melhoria."
  ),
  q(
    'dna07_q28', 'sub_cmc_rel', 'cmc_rel_3', 'Conhecimentos Gerais', 1.0,
    '3. Atendimento ao público: cortesia e objetividade',
    'Ao receber um munícipe com dúvida técnica sobre tramitação de projeto de lei, o servidor adota postura compatível com o bom atendimento quando:',
    [
      "explica as etapas em linguagem clara e confirma o entendimento",
      "encaminha o cidadão sem triagem para o gabinete vizinho",
      "reproduz artigos regimentais sem esclarecer o significado prático",
      "solicita retorno presencial em outra semana sem registrar o pedido"
    ],
    0,
    "Gabarito: A. Clareza comunicacional, acolhimento respeitoso e confirmação da compreensão garantem atendimento efetivo ao usuário."
  ),
  q(
    'dna07_q29', 'sub_cmc_rel', 'cmc_rel_4', 'Conhecimentos Gerais', 1.0,
    '4. Postura profissional: assertividade versus agressividade',
    'Defender uma regra institucional com firmeza, respeito mútuo e clareza verbal, sem ofender o interlocutor nem omitir limites técnicos, caracteriza comunicação:',
    [
      "assertiva",
      "agressiva",
      "passiva",
      "evasiva"
    ],
    0,
    "Gabarito: A. A assertividade equilibra respeito ao outro e firmeza técnica na defesa de normas e direitos, distinguindo-se de passividade e agressividade."
  ),
  q(
    'dna07_q30', 'sub_cmc_rel', 'cmc_rel_5', 'Conhecimentos Gerais', 1.0,
    '5. Integração de equipe: colaboração intersetorial',
    'Em uma equipe legislativa integrada (protocolo, comissões e arquivo), o fator que sustenta a cooperação contínua diante de picos de trabalho é:',
    [
      "a separação rígida de dados entre os departamentos",
      "o compartilhamento de objetivos e fluxos de informação",
      "a competição individual por volume bruto de protocolos",
      "a substituição de reuniões breves por avisos isolados"
    ],
    1,
    "Gabarito: B. A integração pressupõe metas comuns, comunicação transparente e compreensão da interdependência entre os setores."
  ),

  // ==========================================================================
  // BLOCO III — CONHECIMENTOS ESPECÍFICOS (40 questões × 1,75 pt = 70,00 pts)
  // ==========================================================================
  // Item 1: Estado, Governo e Administração (2q)
  q(
    'dna07_q31', 'sub_cmc_esp', 'cmc_esp_1', 'Conhecimentos Específicos', 1.75,
    '1. Administração Pública: sentido subjetivo vs. objetivo',
    'Na doutrina administrativista, o conjunto de órgãos e agentes que exercem a função estatal e a própria atividade concreta de atendimento ao interesse público correspondem, respectivamente, aos sentidos:',
    [
      "subjetivo e objetivo",
      "objetivo e subjetivo",
      "material e formal",
      "funcional e orgânico"
    ],
    0,
    "Gabarito: A. Sentido subjetivo/formal/orgânico = quem executa (órgãos, entidades e agentes). Sentido objetivo/material/funcional = o que é feito (a atividade administrativa)."
  ),
  q(
    'dna07_q32', 'sub_cmc_esp', 'cmc_esp_1', 'Conhecimentos Específicos', 1.75,
    '1. Estado e Governo: independência vs. transitoriedade',
    'Diferenciando Estado de Governo no âmbito da Ciência Política e do Direito Público, assinale a afirmativa correta:',
    [
      "O Estado é permanente; o Governo é transitório e diretivo.",
      "O Governo confunde-se com o território físico da federação.",
      "O Estado é transitório e altera sua soberania a cada eleição.",
      "O Governo detém soberania internacional própria distinta do Estado."
    ],
    0,
    "Gabarito: A. O Estado é pessoa jurídica permanente dotada de povo, território e governo soberano; o Governo é o núcleo político transitório que conduz o Estado em determinado mandato."
  ),

  // Item 2.1: Organização Administrativa (3q)
  q(
    'dna07_q33', 'sub_cmc_esp', 'cmc_esp_2_1', 'Conhecimentos Específicos', 1.75,
    '2.1. Desconcentração vs. descentralização administrativa',
    'A criação de secretarias internas dentro de um Município e a instituição de uma autarquia municipal por lei específica exemplificam, respectivamente:',
    [
      "desconcentração e descentralização",
      "descentralização e desconcentração",
      "tutela administrativa e hierarquia",
      "outorga legal e delegação negocial"
    ],
    0,
    "Gabarito: A. Criar órgãos internos na mesma pessoa jurídica é desconcentração (com hierarquia); criar nova entidade com personalidade própria (autarquia) é descentralização por outorga."
  ),
  q(
    'dna07_q34', 'sub_cmc_esp', 'cmc_esp_2_1', 'Conhecimentos Específicos', 1.75,
    '2.1. Administração Indireta: criação vs. autorização legal',
    'Nos termos do art. 37, XIX, da Constituição Federal, a lei específica cria diretamente e autoriza a instituição, respectivamente, das seguintes entidades:',
    [
      "empresa pública e autarquia",
      "empresa pública e sociedade de economia mista",
      "sociedade de economia mista e autarquia",
      "autarquia e fundação de direito privado"
    ],
    3,
    "Gabarito: D. A autarquia é criada diretamente por lei específica; empresas públicas, sociedades de economia mista e fundações públicas de direito privado têm sua criação autorizada por lei."
  ),
  q(
    'dna07_q35', 'sub_cmc_esp', 'cmc_esp_2_1', 'Conhecimentos Específicos', 1.75,
    '2.1. Órgãos públicos: classificação quanto à atuação',
    'A Câmara Municipal (Plenário) e o cargo de Presidente da República classificam-se, quanto à atuação funcional, respectivamente, como órgãos:',
    [
      "subalterno e independente",
      "singular e colegiado",
      "colegiado e singular",
      "simples e composto"
    ],
    2,
    "Gabarito: C. Órgãos colegiados decidem por manifestação conjunta (Plenário da Câmara, Comissões); órgãos singulares ou unipessoais decidem por um único agente (Presidente, Prefeito)."
  ),

  // Item 2.2: Agentes Públicos (3q)
  q(
    'dna07_q36', 'sub_cmc_esp', 'cmc_esp_2_2', 'Conhecimentos Específicos', 1.75,
    '2.2. Cargo, emprego e função pública: regimes jurídicos',
    'Nas entidades da Administração Direta e nas empresas públicas, os lugares ocupados por agentes sob regime estatutário e sob regime celetista denominam-se, respectivamente:',
    [
      "emprego público e cargo público",
      "cargo em comissão e função pública",
      "função de confiança e cargo efetivo",
      "cargo público e emprego público"
    ],
    3,
    "Gabarito: D. Cargo público vincula-se ao regime estatutário (Administração Direta, autarquias e fundações públicas); emprego público submete-se à CLT (empresas estatais)."
  ),
  q(
    'dna07_q37', 'sub_cmc_esp', 'cmc_esp_2_2', 'Conhecimentos Específicos', 1.75,
    '2.2. Agentes honoríficos: mesários e jurados',
    'Os cidadãos convocados para prestar serviço transitório ao Estado, como mesários eleitorais e jurados do Tribunal do Júri, classificam-se como agentes:',
    [
      "políticos",
      "delegados",
      "honoríficos",
      "credenciados"
    ],
    2,
    "Gabarito: C. Agentes honoríficos são particulares chamados em razão de honra, civismo ou requisição legal para colaboração transitória, sem vínculo profissional permanente."
  ),
  q(
    'dna07_q38', 'sub_cmc_esp', 'cmc_esp_2_2', 'Conhecimentos Específicos', 1.75,
    '2.2. Funções de confiança e cargos em comissão (art. 37, V)',
    'De acordo com o art. 37, V, da Constituição Federal, as funções de confiança e os cargos em comissão destinam-se às atribuições de:',
    [
      'apoio operacional, execução e fiscalização',
      'direção, chefia e assessoramento',
      'execução técnica, arquivo e protocolo',
      'perícia contábil, auditoria e controle'
    ],
    1,
    'Gabarito: B. Art. 37, V, CF/88: tanto as funções de confiança (exclusivas de efetivos) quanto os cargos em comissão destinam-se a direção, chefia e assessoramento.'
  ),

  // Item 3.1: Princípios Administrativos (3q)
  q(
    'dna07_q39', 'sub_cmc_esp', 'cmc_esp_3_1', 'Conhecimentos Específicos', 1.75,
    '3.1. Princípio da impessoalidade: proibição de autopromoção',
    'O art. 37, § 1º, da Constituição Federal proíbe constar nomes, símbolos ou imagens que caracterizem promoção pessoal em publicidade oficial, concretizando diretamente o princípio da:',
    [
      "eficiência",
      "legalidade",
      "autotutela",
      "impessoalidade"
    ],
    3,
    "Gabarito: D. A vedação à promoção pessoal de autoridades na publicidade institucional é desdobramento direto do princípio da impessoalidade (caráter educativo, informativo ou de orientação social)."
  ),
  q(
    'dna07_q40', 'sub_cmc_esp', 'cmc_esp_3_1', 'Conhecimentos Específicos', 1.75,
    '3.1. Legalidade administrativa vs. legalidade privada',
    'Enquanto ao particular é lícito fazer tudo o que a lei não proíbe, à Administração Pública cabe agir segundo o que a lei autoriza, traço que distingue a:',
    [
      "autotutela administrativa da tutela judicial",
      "moralidade comum da eficiência gerencial",
      "publicidade ativa da transparência passiva",
      "autonomia privada da legalidade estrita"
    ],
    3,
    "Gabarito: D. No âmbito privado vige a autonomia da vontade (art. 5º, II); na Administração Pública, a legalidade estrita exige autorização legal prévia."
  ),
  q(
    'dna07_q41', 'sub_cmc_esp', 'cmc_esp_3_1', 'Conhecimentos Específicos', 1.75,
    '3.1. Princípios implícitos: autotutela (Súmula 473 STF)',
    'A prerrogativa de a própria Administração rever seus atos, anulando os ilegais e revogando os inconvenientes ou inoportunos, denomina-se princípio da:',
    [
      'continuidade',
      'autotutela',
      'razoabilidade',
      'hierarquia'
    ],
    1,
    'Gabarito: B. A autotutela (Súmula 473 do STF e art. 53 da Lei nº 9.784/99) permite a revisão de ofício dos próprios atos por ilegalidade (anulação) ou mérito (revogação).'
  ),

  // Item 3.2: Poderes Administrativos (3q)
  q(
    'dna07_q42', 'sub_cmc_esp', 'cmc_esp_3_2', 'Conhecimentos Específicos', 1.75,
    '3.2. Poder disciplinar vs. poder de polícia',
    'A aplicação de suspensão a servidor efetivo após PAD e a interdição de estabelecimento privado sem alvará decorrem, respectivamente, dos poderes:',
    [
      "de polícia e disciplinar",
      "hierárquico e regulamentar",
      "regulamentar e hierárquico",
      "disciplinar e de polícia"
    ],
    3,
    "Gabarito: D. Punir agentes sujeitos a vínculo funcional/interno é poder disciplinar; restringir direitos de particulares em geral pelo interesse coletivo é poder de polícia."
  ),
  q(
    'dna07_q43', 'sub_cmc_esp', 'cmc_esp_3_2', 'Conhecimentos Específicos', 1.75,
    '3.2. Delegação de competência: vedações (Lei 9.784/99)',
    'Na disciplina clássica da delegação administrativa (art. 13 da Lei nº 9.784/99), NÃO pode ser objeto de delegação:',
    [
      "a decisão de recursos administrativos",
      "a prática de atos ordinatórios internos",
      "a fiscalização de rotinas operacionais",
      "a conferência de documentos em protocolo"
    ],
    0,
    "Gabarito: A. O art. 13 da Lei nº 9.784/99 (mnemônico CE-NO-RA) veda a delegação de atos normativos, decisão de recursos administrativos e matérias de competência exclusiva."
  ),
  q(
    'dna07_q44', 'sub_cmc_esp', 'cmc_esp_3_2', 'Conhecimentos Específicos', 1.75,
    '3.2. Abuso de poder: excesso vs. desvio de finalidade',
    'A atuação de servidor fora dos limites de sua competência legal e a remoção de subordinado como punição velada configuram, respectivamente:',
    [
      "desvio de finalidade e excesso de poder",
      "imperatividade e erro escusável de forma",
      "autoexecutoriedade e abuso discricionário",
      "excesso de poder e desvio de finalidade"
    ],
    3,
    "Gabarito: D. Excesso de poder atinge o elemento competência (extrapolar limites); desvio de finalidade atinge a finalidade (usar ato legal para fim pessoal ou diverso)."
  ),

  // Item 3.3: Atos Administrativos (3q)
  q(
    'dna07_q45', 'sub_cmc_esp', 'cmc_esp_3_3', 'Conhecimentos Específicos', 1.75,
    '3.3. Elementos dos atos administrativos: mérito administrativo',
    'Entre os cinco elementos de validade do ato administrativo (competência, finalidade, forma, motivo e objeto), o mérito administrativo nos atos discricionários reside em:',
    [
      "competência e forma",
      "finalidade e competência",
      "forma e finalidade",
      "motivo e objeto"
    ],
    3,
    "Gabarito: D. Competência, finalidade e forma são em regra vinculados; motivo e objeto abrigam a valoração de conveniência e oportunidade (mérito administrativo)."
  ),
  q(
    'dna07_q46', 'sub_cmc_esp', 'cmc_esp_3_3', 'Conhecimentos Específicos', 1.75,
    '3.3. Anulação vs. revogação: competência e efeitos',
    'Quanto à extinção dos atos administrativos, a revogação recai sobre atos:',
    [
      "ilegais, com efeitos ex tunc, cabendo ao Judiciário",
      "nulos, com efeitos ex nunc, cabendo à Administração",
      "válidos, com efeitos ex nunc, cabendo à Administração",
      "vinculados, com efeitos ex tunc, cabendo ao Legislativo"
    ],
    2,
    "Gabarito: C. A revogação alcança atos válidos e discricionários por conveniência/oportunidade, com efeitos prospectivos (ex nunc), e cabe apenas à própria Administração."
  ),
  q(
    'dna07_q47', 'sub_cmc_esp', 'cmc_esp_3_3', 'Conhecimentos Específicos', 1.75,
    '3.3. Atributos dos atos administrativos: tipicidade',
    'O atributo segundo o qual o ato administrativo deve corresponder a figuras definidas previamente pela lei para produzir efeitos válidos denomina-se:',
    [
      "imperatividade",
      "tipicidade",
      "autoexecutoriedade",
      "legitimidade"
    ],
    1,
    "Gabarito: B. Tipicidade (presente no mnemônico PATI) vincula o ato a tipos previamente previstos em lei, impedindo a criação de atos unilaterais inominados."
  ),

  // Item 4.1 e 4.2: Controle e Responsabilidade Civil (4q)
  q(
    'dna07_q48', 'sub_cmc_esp', 'cmc_esp_4_1', 'Conhecimentos Específicos', 1.75,
    '4.1. Controle externo municipal: parecer do TCE-MT',
    'Nos termos do art. 31, § 2º, da Constituição Federal, o parecer prévio emitido pelo Tribunal de Contas sobre as contas anuais do Prefeito só deixará de prevalecer por decisão de:',
    [
      "maioria simples dos membros da Câmara",
      "maioria absoluta dos membros da Câmara",
      "dois terços dos membros da Câmara",
      "três quintos dos membros da Câmara"
    ],
    2,
    "Gabarito: C. O art. 31, § 2º, CF/88 exige quórum qualificado de 2/3 dos vereadores para rejeitar o parecer prévio emitido pelo Tribunal de Contas competente."
  ),
  q(
    'dna07_q49', 'sub_cmc_esp', 'cmc_esp_4_1', 'Conhecimentos Específicos', 1.75,
    '4.1. Controle judicial vs. administrativo: mérito',
    'Analise as afirmativas sobre o controle da Administração Pública:\nI. O controle administrativo pode incidir sobre legalidade e mérito.\nII. O controle judicial, provocado por ação, examina legalidade e legitimidade.\nIII. O controle judicial revoga ato discricionário válido por mera conveniência.\n\nEstá correto o que se afirma em:',
    [
      "I, II e III",
      "I e III",
      "II e III",
      "I e II"
    ],
    3,
    "Gabarito: D. A Administração controla legalidade e mérito (I); o Judiciário controla apenas legalidade/legitimidade (II), sendo-lhe vedado revogar ato válido por conveniência (III falsa)."
  ),
  q(
    'dna07_q50', 'sub_cmc_esp', 'cmc_esp_4_2', 'Conhecimentos Específicos', 1.75,
    '4.2. Responsabilidade civil do Estado: risco administrativo',
    'À luz do art. 37, § 6º, da Constituição Federal, a responsabilidade do Estado perante terceiros e a ação regressiva contra o agente causador exigem, respectivamente:',
    [
      'dolo/culpa e responsabilidade objetiva',
      'responsabilidade objetiva e dolo ou culpa',
      'risco integral e responsabilidade objetiva',
      'culpa anônima e responsabilidade objetiva'
    ],
    1,
    'Gabarito: B. Para a vítima, vigora a responsabilidade objetiva estatal (dispensa prova de culpa); na ação regressiva contra o servidor, exige-se prova de dolo ou culpa.'
  ),
  q(
    'dna07_q51', 'sub_cmc_esp', 'cmc_esp_4_2', 'Conhecimentos Específicos', 1.75,
    '4.2. Excludentes de responsabilidade na teoria do risco administrativo',
    'Adotada no Brasil como regra para danos comissivos estatais, a teoria do risco administrativo admite afastamento total da indenização estatal quando ficar comprovada:',
    [
      "culpa concorrente da vítima",
      "culpa exclusiva da vítima",
      "culpa leve do servidor público",
      "falta de dotação orçamentária"
    ],
    1,
    "Gabarito: B. Culpa exclusiva da vítima, caso fortuito/força maior e fato exclusivo de terceiro rompem o nexo causal; culpa concorrente apenas reduz proporcionalmente a indenização."
  ),

  // Item 5.1 e 5.2: Direitos Fundamentais e CF arts. 37-41 (4q)
  q(
    'dna07_q52', 'sub_cmc_esp', 'cmc_esp_5_1', 'Conhecimentos Específicos', 1.75,
    '5.1. Remédios constitucionais: mandado de segurança vs. habeas data',
    'Para proteger direito líquido e certo não amparado por habeas corpus ou habeas data e para retificar dados pessoais em registro governamental cabem, respectivamente:',
    [
      "habeas data e ação popular",
      "ação popular e mandado de injunção",
      "mandado de segurança e habeas data",
      "mandado de injunção e mandado de segurança"
    ],
    2,
    "Gabarito: C. Art. 5º, LXIX (Mandado de Segurança) protege direito líquido e certo residual; art. 5º, LXXII (Habeas Data) assegura conhecimento ou retificação de dados pessoais."
  ),
  q(
    'dna07_q53', 'sub_cmc_esp', 'cmc_esp_5_1', 'Conhecimentos Específicos', 1.75,
    '5.1. Direitos fundamentais (art. 5º): inviolabilidade domiciliar',
    'Nos termos do art. 5º, XI, da Constituição Federal, a entrada na casa alheia sem consentimento do morador mediante determinação judicial é admitida:',
    [
      "durante o dia ou durante a noite",
      "somente com autorização policial",
      "apenas durante o dia",
      "mediante despacho administrativo"
    ],
    2,
    "Gabarito: C. Durante a noite só se entra sem consentimento em flagrante delito, desastre ou para prestar socorro; por ordem judicial, somente durante o dia."
  ),
  q(
    'dna07_q54', 'sub_cmc_esp', 'cmc_esp_5_2', 'Conhecimentos Específicos', 1.75,
    '5.2. Art. 37 da CF: prazo de validade de concurso público',
    'Segundo o art. 37, III, da Constituição Federal, o prazo de validade de concurso público será de:',
    [
      "até 1 ano, prorrogável uma vez por igual período",
      "até 4 anos, prorrogável uma vez por 2 anos",
      "exatamente 2 anos, vedada prorrogação posterior",
      "até 2 anos, prorrogável uma vez por igual período"
    ],
    3,
    "Gabarito: D. O art. 37, III, fixa prazo de validade de até dois anos, prorrogável uma única vez por igual período (podendo, assim, somar até quatro anos)."
  ),
  q(
    'dna07_q55', 'sub_cmc_esp', 'cmc_esp_5_2', 'Conhecimentos Específicos', 1.75,
    '5.2. Art. 41 da CF: aquisição de estabilidade',
    'Para o servidor nomeado para cargo de provimento efetivo em virtude de concurso público, são requisitos cumulativos para adquirir estabilidade:',
    [
      "2 anos de exercício e prova de títulos",
      "2 anos de exercício e avaliação especial",
      "3 anos de exercício e avaliação especial",
      "3 anos de exercício e parecer do TCE"
    ],
    2,
    "Gabarito: C. Conforme o art. 41, caput e § 4º, da CF/88: 3 anos de efetivo exercício e avaliação especial de desempenho por comissão instituída para essa finalidade."
  ),

  // Item 6.1, 6.2 e 7: Poder Legislativo Municipal e Processo Legislativo (6q)
  q(
    'dna07_q56', 'sub_cmc_esp', 'cmc_esp_6_1', 'Conhecimentos Específicos', 1.75,
    '6.1. Câmara Municipal: mandato da Mesa e teto de folha (art. 29-A)',
    'Segundo a Constituição Federal e o Regimento Interno da CMC (Res. 008/2016), o limite máximo de gasto da Câmara com folha de pagamento (incluído subsídio dos vereadores) e o mandato da Mesa Diretora são, respectivamente:',
    [
      '60% da receita e 2 anos',
      '70% da receita e 2 anos',
      '70% da receita e 4 anos',
      '60% da receita e 4 anos'
    ],
    1,
    'Gabarito: B. Art. 29-A, § 1º, CF/88: limite de 70% com folha de pagamento (incluído subsídio dos vereadores). Art. 21 da Res. 008/2016: mandato bienal (2 anos) para a Mesa.'
  ),
  q(
    'dna07_q57', 'sub_cmc_esp', 'cmc_esp_6_1', 'Conhecimentos Específicos', 1.75,
    '6.1. Art. 29, VIII CF: inviolabilidade dos vereadores',
    'A inviolabilidade dos vereadores por suas opiniões, palavras e votos alcança condutas praticadas:',
    [
      "no exercício do mandato e nos limites do Município",
      "em todo o território estadual durante o mandato",
      "em todo o país, quando ligadas à filiação partidária",
      "na sede da Câmara, vedadas opiniões externas ao plenário"
    ],
    0,
    "Gabarito: A. Art. 29, VIII, CF/88: vereadores gozam de imunidade material estritamente no exercício do mandato e na circunscrição do respectivo Município."
  ),
  q(
    'dna07_q58', 'sub_cmc_esp', 'cmc_esp_6_2', 'Conhecimentos Específicos', 1.75,
    '6.2. Comissões Parlamentares de Inquérito: requisitos constitucionais',
    'Para instauração válida de uma Comissão Parlamentar de Inquérito (CPI) municipal, exigem-se cumulativamente:',
    [
      "maioria absoluta, fato determinado e prazo indeterminado",
      "um terço dos membros, fato genérico e prazo indeterminado",
      "dois terços dos membros, matéria genérica e prazo certo",
      "um terço dos membros, fato determinado e prazo certo"
    ],
    3,
    "Gabarito: D. Art. 58, § 3º, CF/88 (por simetria): requerimento de 1/3 dos membros da Casa, apuração de fato determinado e funcionamento por prazo certo."
  ),
  q(
    'dna07_q59', 'sub_cmc_esp', 'cmc_esp_6_2', 'Conhecimentos Específicos', 1.75,
    '6.2. Comissões permanentes vs. temporárias',
    'A Comissão de Constituição, Justiça e Redação (CCJR) e uma Comissão Especial criada para analisar tema específico extinguem-se, respectivamente:',
    [
      "com o fim da legislatura e após 30 dias",
      "subsiste na estrutura e com nova Mesa Diretora",
      "subsiste na estrutura e ao concluir o objeto",
      "ao fim da sessão legislativa e após parecer"
    ],
    2,
    "Gabarito: C. Comissões permanentes integram a estrutura permanente da Casa; comissões temporárias (especiais, de inquérito, representação) extinguem-se ao término da finalidade ou prazo."
  ),
  q(
    'dna07_q60', 'sub_cmc_esp', 'cmc_esp_7', 'Conhecimentos Específicos', 1.75,
    '7. Processo Legislativo: sanção e veto (prazo constitucional)',
    'Recebido o projeto de lei aprovado pela Câmara, o Prefeito dispõe para sancioná-lo ou vetá-lo do prazo de:',
    [
      "15 dias úteis",
      "15 dias corridos",
      "10 dias úteis",
      "10 dias corridos"
    ],
    0,
    "Gabarito: A. Por simetria com o art. 66, § 1º, CF/88, o prazo para sanção ou veto do Chefe do Executivo é de 15 dias úteis, findos os quais ocorre sanção tácita."
  ),
  q(
    'dna07_q61', 'sub_cmc_esp', 'cmc_esp_7', 'Conhecimentos Específicos', 1.75,
    '7. Técnica legislativa (LC 95/1998): numeração de artigos',
    'De acordo com o art. 10, I, da Lei Complementar nº 95/1998, a numeração dos artigos de uma lei utiliza algarismos:',
    [
      'ordinais até o nono e cardinais a partir do décimo',
      'ordinais até o décimo e cardinais a partir do décimo primeiro',
      'cardinais em todos os artigos, sem exceção',
      'romanos até o nono e cardinais a partir do décimo'
    ],
    0,
    'Gabarito: A. LC nº 95/1998, art. 10, I: numeração ordinal até o 9º (Art. 1º a Art. 9º) e cardinal a partir do 10 (Art. 10, Art. 11...).'
  ),

  // Item 8: Redação Oficial (3q)
  q(
    'dna07_q62', 'sub_cmc_esp', 'cmc_esp_8_1', 'Conhecimentos Específicos', 1.75,
    '8.1. Padrão Ofício (MRPR 3ª ed.): unificação das comunicações',
    'Na 3ª edição do Manual de Redação da Presidência da República, as antigas modalidades ofício, aviso e memorando passaram a ser unificadas sob o formato denominado:',
    [
      "padrão ofício",
      "exposição de motivos",
      "despacho normativo",
      "nota técnica"
    ],
    0,
    "Gabarito: A. A 3ª edição do MRPR unificou ofício, aviso e memorando no Padrão Ofício, diferenciando-os apenas pela finalidade e pelo destinatário."
  ),
  q(
    'dna07_q63', 'sub_cmc_esp', 'cmc_esp_8_2', 'Conhecimentos Específicos', 1.75,
    '8.2. Pronomes de tratamento: concordância verbal e pronominal',
    'Em ofício dirigido ao Presidente da Câmara Municipal, utilizando-se "Vossa Excelência", a concordância verbal e o pronome possessivo devem ficar na:',
    [
      "3ª pessoa do singular e gênero da autoridade",
      "2ª pessoa do singular e gênero masculino",
      "2ª pessoa do plural e gênero neutro",
      "3ª pessoa do plural e gênero da autoridade"
    ],
    0,
    "Gabarito: A. Apesar da palavra \"Vossa\", os pronomes de tratamento levam verbo e possessivo à 3ª pessoa (\"Vossa Excelência enviou seu parecer\") e concordam com o sexo/gênero da autoridade."
  ),
  q(
    'dna07_q64', 'sub_cmc_esp', 'cmc_esp_8_3', 'Conhecimentos Específicos', 1.75,
    '8.3. Fechos oficiais e certidão vs. atestado',
    'O fecho de correspondência enviada a autoridade superior e o documento que reproduz registro permanente de arquivo denominam-se, respectivamente:',
    [
      'Atenciosamente e atestado',
      'Respeitosamente e certidão',
      'Atenciosamente e certidão',
      'Respeitosamente e atestado'
    ],
    1,
    'Gabarito: B. "Respeitosamente," dirige-se a autoridades superiores ("Atenciosamente," para igual ou inferior hierarquia); certidão copia registro permanente e atestado declara fato transitório.'
  ),

  // Item 9: Arquivologia e Protocolo (3q)
  q(
    'dna07_q65', 'sub_cmc_esp', 'cmc_esp_9_1', 'Conhecimentos Específicos', 1.75,
    '9.1. Teoria das Três Idades: valor secundário e recolhimento',
    'A passagem de documentos do arquivo corrente ao intermediário e a destinação final ao arquivo permanente (valor secundário) denominam-se, respectivamente:',
    [
      "transferência e recolhimento",
      "eliminação e recolhimento",
      "recolhimento e transferência",
      "empréstimo e transferência"
    ],
    0,
    "Gabarito: A. Corrente → Intermediário = Transferência. Corrente/Intermediário → Permanente = Recolhimento (valor histórico/secundário, inalienável e imprescritível)."
  ),
  q(
    'dna07_q66', 'sub_cmc_esp', 'cmc_esp_9_2', 'Conhecimentos Específicos', 1.75,
    '9.2. Método de arquivamento dígito-terminal',
    'No método numérico dígito-terminal, o número de protocolo 148.209 é dividido em grupos lidos, da direita para a esquerda, na seguinte ordem:',
    [
      '14 – 82 – 09',
      '09 – 82 – 14',
      '09 – 14 – 82',
      '82 – 09 – 14'
    ],
    1,
    'Gabarito: B. No dígito-terminal, separam-se pares da direita para a esquerda: 1º grupo (primário) = 09, 2º grupo (secundário) = 82, 3º grupo (terciário) = 14.'
  ),
  q(
    'dna07_q67', 'sub_cmc_esp', 'cmc_esp_9_3', 'Conhecimentos Específicos', 1.75,
    '9.3. Rotinas de protocolo: anexação vs. apensação',
    'A união definitiva e irreversível de um processo a outro e a união provisória mantendo numeração autônoma denominam-se, respectivamente:',
    [
      "apensação e anexação",
      "autuação e desentranhamento",
      "anexação e apensação",
      "juntada e arquivamento"
    ],
    2,
    "Gabarito: C. Anexação = definitiva/irreversível (um passa a integrar o outro). Apensação = provisória/temporária (processos seguem com numeração própria)."
  ),

  // Item 10: Atendimento ao Público (1q)
  q(
    'dna07_q68', 'sub_cmc_esp', 'cmc_esp_10', 'Conhecimentos Específicos', 1.75,
    '10. Ouvidoria Pública (Lei 13.460/2017): prazo de resposta',
    'Conforme o art. 16 da Lei nº 13.460/2017, a Ouvidoria deve elaborar resposta conclusiva à manifestação do usuário no prazo de:',
    [
      '20 dias, prorrogável por 10 dias',
      '30 dias, prorrogável por 30 dias',
      '15 dias, prorrogável por 15 dias',
      '30 dias, vedada prorrogação'
    ],
    1,
    'Gabarito: B. Na Ouvidoria (Lei 13.460/2017, art. 16): 30 dias prorrogáveis de forma justificada uma única vez por igual período (+30). Não confundir com a LAI (20+10 dias).'
  ),

  // Item 11: Contabilidade e Orçamento Público (1q)
  q(
    'dna07_q69', 'sub_cmc_esp', 'cmc_esp_11', 'Conhecimentos Específicos', 1.75,
    '11. Lei nº 4.320/1964: estágios da despesa pública',
    'Segundo a Lei nº 4.320/1964, o estágio em que se verifica o direito adquirido pelo credor mediante documentos comprobatórios da entrega do bem ou serviço denomina-se:',
    [
      "fixação",
      "empenho",
      "pagamento",
      "liquidação"
    ],
    3,
    "Gabarito: D. Os estágios de execução da despesa são Empenho (reserva/obrigação), Liquidação (verificação documental do direito do credor) e Pagamento (quitação)."
  ),

  // Item 12: Higiene e Segurança do Trabalho (1q)
  q(
    'dna07_q70', 'sub_cmc_esp', 'cmc_esp_12', 'Conhecimentos Específicos', 1.75,
    '12. Classes de incêndio e agente extintor adequado',
    'Um incêndio em quadro elétrico energizado e outro em resíduos de papel/madeira enquadram-se, respectivamente, nas classes:',
    [
      "Classe B e Classe A",
      "Classe C e Classe B",
      "Classe A e Classe C",
      "Classe C e Classe A"
    ],
    3,
    "Gabarito: D. Classe C = equipamentos elétricos energizados (CO₂ ou PQS; sem água). Classe A = sólidos fibrosos que deixam cinzas (papel, madeira — água)."
  )
];
