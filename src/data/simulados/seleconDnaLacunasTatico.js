// ============================================================================
// BATERIA TÁTICA ANTI-DEDUÇÃO #08 — DNA FIEL SELECON (42 QUESTÕES = 54,00 PTS)
// Foco: Fechar lacunas de subtópicos do Edital Retificado CMC 2026 (HGMT, PT,
// RLM, Legislação, Relações) + 16 questões cirúrgicas de Específicos (1,75 pt)
// Zero termos caricatos, zero parênteses assimétricos, lenRatio ~ 1.00
// ============================================================================

function q(id, subjectId, topicId, area, points, topicLabel, enunciado, options, answer, explanation) {
  return {
    id,
    simuladoIndex: 8,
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

export const QUESTS_SELECON_DNA_LACUNAS = [
  // ==========================================================================
  // HISTÓRIA E GEOGRAFIA DE MATO GROSSO — 20 QUESTÕES (1,00 pt cada)
  // ==========================================================================
  q(
    'dnalac_q01', 'sub_cmc_hgmt', 'cmc_hg_1_1', 'Conhecimentos Gerais', 1.0,
    '1.1. Bandeirantes: transição do apresamento indígena ao ouro',
    'Na entrada de bandeirantes paulistas no atual território de Mato Grosso no início do século XVIII, a expedição de Pascoal Moreira Cabral dirigiu-se ao Rio Coxipó inicialmente com o objetivo de:',
    [
      'estabelecer missões agrícolas jesuítas',
      'capturar indígenas para trabalho compulsório',
      'implantar engenhos de açúcar no Pantanal',
      'abrir navegação regular até o Rio da Prata'
    ],
    1,
    'Gabarito: B. As bandeiras paulistas que alcançaram o Coxipó em 1718-1719 buscavam inicialmente o apresamento de indígenas (como os Coxiponé), descobrindo ouro acidentalmente.'
  ),
  q(
    'dnalac_q02', 'sub_cmc_hgmt', 'cmc_hg_1_2', 'Conhecimentos Gerais', 1.0,
    '1.2. Fundação de Cuiabá: descoberta de Miguel Sutil (1722)',
    'Enquanto os primeiros achados auríferos ocorreram às margens do Rio Coxipó, as lavras que originaram o núcleo urbano central de Cuiabá em 1722 foram descobertas por indígenas a serviço de:',
    [
      "Bartolomeu Bueno da Silva",
      "Antônio Pires de Campos",
      "Miguel Sutil",
      "Rodrigo César de Meneses"
    ],
    2,
    "Gabarito: C. As Lavras do Sutil, descobertas em 1722 no local onde hoje fica o centro de Cuiabá (Igreja do Rosário e São Benedito), impulsionaram o crescimento da vila."
  ),
  q(
    'dnalac_q03', 'sub_cmc_hgmt', 'cmc_hg_1_3', 'Conhecimentos Gerais', 1.0,
    '1.3. Criação da Capitania de MT e Vila Bela (1748-1752)',
    'O desmembramento da Capitania de Mato Grosso de São Paulo e a escolha de Vila Bela da Santíssima Trindade como primeira capital ocorreram durante o governo colonial de:',
    [
      "Luís de Albuquerque de Melo Pereira",
      "Antônio Rolim de Moura",
      "João Carlos Augusto d’Oyenhausen",
      "Francisco de Paula Magessi"
    ],
    1,
    "Gabarito: B. Antônio Rolim de Moura (Conde de Azambuja), primeiro governador e capitão-general da Capitania de Mato Grosso, fundou Vila Bela da Santíssima Trindade em 1752."
  ),
  q(
    'dnalac_q04', 'sub_cmc_hgmt', 'cmc_hg_1_4', 'Conhecimentos Gerais', 1.0,
    '1.4. Escravidão negra em Mato Grosso: economia mineradora',
    'Na sociedade colonial mato-grossense do século XVIII, a mão de obra africana escravizada foi empregada de forma intensa sobretudo:',
    [
      "nas lavras auríferas, agricultura de subsistência e vila",
      "nas charqueadas litorâneas e na indústria têxtil",
      "na colheita cafeeira voltada aos portos do Atlântico",
      "nas usinas sucroalcooleiras mecanizadas do norte"
    ],
    0,
    "Gabarito: A. Em Cuiabá e Vila Bela, os escravizados africanos atuaram fortemente na mineração, nas roças de mantimentos, nos serviços domésticos e nos ofícios urbanos."
  ),
  q(
    'dnalac_q05', 'sub_cmc_hgmt', 'cmc_hg_2_1', 'Conhecimentos Gerais', 1.0,
    '2.1. Crise da mineração: alternativas econômicas provinciais',
    'Com o esgotamento progressivo das jazidas superficiais de ouro entre fins do século XVIII e o Período Imperial, a economia de Mato Grosso passou a apoiar-se crescentemente na:',
    [
      "pecuária extensiva e cultivo de cana-de-açúcar",
      "mineração de carvão e siderurgia pesada",
      "exportação de soja por ferrovia até Santos",
      "extração mecanizada de petróleo no Cerrado"
    ],
    0,
    "Gabarito: A. Com o declínio aurífero, Mato Grosso voltou-se à pecuária extensiva, engenhos de cana-de-açúcar e atividades extrativas como poaia, borracha e erva-mate."
  ),
  q(
    'dnalac_q06', 'sub_cmc_hgmt', 'cmc_hg_2_2', 'Conhecimentos Gerais', 1.0,
    '2.2. A Rusga: sociedade secreta envolvida',
    'O episódio da Rusga, deflagrado em Cuiabá em 1834, esteve diretamente ligado à atuação política da sociedade nativista denominada:',
    [
      "Clube Militar da Fronteira",
      "Aliança Liberal Mato-Grossense",
      "Sociedade dos Zelosos da Independência",
      "Liga Constitucionalista de Vila Bela"
    ],
    2,
    "Gabarito: C. Os Zelosos da Independência mobilizaram insatisfações locais contra portugueses (\"bicudos\"), culminando nos conflitos violentos de 30 de maio de 1834."
  ),
  q(
    'dnalac_q07', 'sub_cmc_hgmt', 'cmc_hg_2_2', 'Conhecimentos Gerais', 1.0,
    '2.2. A Rusga: contexto político nacional',
    'No plano da história política brasileira, a Revolta da Rusga em Cuiabá inseriu-se no contexto conturbado do seguinte período:',
    [
      "Primeiro Reinado",
      "República da Espada",
      "Segundo Reinado",
      "Período Regencial"
    ],
    3,
    "Gabarito: D. Ocorrida em maio de 1834, a Rusga integrou o ciclo de revoltas provinciais do Período Regencial (1831-1840), ao lado da Cabanagem, Sabinada e Farroupilha."
  ),
  q(
    'dnalac_q08', 'sub_cmc_hgmt', 'cmc_hg_2_3', 'Conhecimentos Gerais', 1.0,
    '2.3. Quilombos em Mato Grosso: economia diversificada',
    'Sobre a organização social e econômica do Quilombo do Quariterê no Vale do Guaporé, é INCORRETO afirmar que:',
    [
      'desenvolveu produção agrícola e tecelagem próprias',
      'organizou instâncias coletivas de deliberação interna',
      'abrigou população africana e também indígenas locais',
      'foi instalado por decreto da Coroa para defesa militar'
    ],
    3,
    'Gabarito: D. O Quariterê foi um núcleo autônomo de resistência à escravidão, combatido pela administração colonial, e não uma fortaleza criada pela Coroa portuguesa.'
  ),
  q(
    'dnalac_q09', 'sub_cmc_hgmt', 'cmc_hg_2_3', 'Conhecimentos Gerais', 1.0,
    '2.3. Quilombos em Mato Grosso: expedições repressoras',
    'No final do século XVIII, a expedição militar que destruiu a estrutura principal do Quilombo do Quariterê foi ordenada durante a administração colonial de:',
    [
      'Luís Pinto de Sousa Coutinho',
      'Pascoal Moreira Cabral Leme',
      'Augusto Leverger',
      'Pedro Celestino Corrêa da Costa'
    ],
    0,
    'Gabarito: A. Em 1770, sob o governo de Luís Pinto de Sousa Coutinho, expedição enviada de Vila Bela atacou o Quariterê e prendeu parte de seus habitantes.'
  ),
  q(
    'dnalac_q10', 'sub_cmc_hgmt', 'cmc_hg_2_4', 'Conhecimentos Gerais', 1.0,
    '2.4. Presidentes de Província: Augusto Leverger (Barão de Melgaço)',
    'Reconhecido por sua atuação militar na defesa fluvial da província e por presidir Mato Grosso em diversos mandatos no Império, o Barão de Melgaço foi:',
    [
      'Antônio João Ribeiro',
      'Augusto Leverger',
      'Antônio Pedro de Alencastro',
      'José Maria da Silva Paranhos'
    ],
    1,
    'Gabarito: B. O almirante francês naturalizado brasileiro Augusto Leverger recebeu o título de Barão de Melgaço e presidiu a Província de Mato Grosso diversas vezes.'
  ),
  q(
    'dnalac_q11', 'sub_cmc_hgmt', 'cmc_hg_2_5', 'Conhecimentos Gerais', 1.0,
    '2.5. Guerra da Tríplice Aliança: Retomada de Corumbá (1867)',
    'A retomada de Corumbá pelas forças brasileiras em 1867, durante a Guerra da Tríplice Aliança, trouxe como grave consequência sanitária para Cuiabá:',
    [
      'a epidemia de varíola trazida pelas tropas',
      'o fechamento definitivo do Porto de Cuiabá',
      'a migração imediata da capital para Cáceres',
      'a abolição imediata do comércio fluvial'
    ],
    0,
    'Gabarito: A. O retorno de soldados e prisioneiros infectados após a retomada de Corumbá (1867) desencadeou devastadora epidemia de varíola na capital mato-grossense.'
  ),
  q(
    'dnalac_q12', 'sub_cmc_hgmt', 'cmc_hg_2_5', 'Conhecimentos Gerais', 1.0,
    '2.5. Guerra da Tríplice Aliança: invasão pelo Rio Paraguai',
    'Na ofensiva paraguaia contra Mato Grosso em dezembro de 1864, o ponto fortificado às margens do Rio Paraguai que resistiu ao ataque antes da evacuação noturna foi o:',
    [
      "Forte Príncipe da Beira",
      "Arsenal de Guerra de Cuiabá",
      "Forte de Coimbra",
      "Forte de São Gonçalo Velho"
    ],
    2,
    "Gabarito: C. Situado no Rio Paraguai, o Forte de Coimbra resistiu em dezembro de 1864 sob o comando do tenente-coronel Hermenegildo Portocarrero."
  ),
  q(
    'dnalac_q13', 'sub_cmc_hgmt', 'cmc_hg_3_2', 'Conhecimentos Gerais', 1.0,
    '3.2. Primeira República: erva-mate e Companhia Matte Larangeira',
    'Durante a Primeira República, no extremo sul do então Estado uno de Mato Grosso, o principal produto extrativista monopolizado pela Companhia Matte Larangeira foi:',
    [
      "a borracha nativa do Rio Guaporé",
      "o algodão herbáceo do Vale do Juruena",
      "a erva-mate da região de fronteira",
      "a poaia exportada pelo Rio Teles Pires"
    ],
    2,
    "Gabarito: C. A Companhia Matte Larangeira controlou extensos ervais no sul do antigo Mato Grosso (área que hoje pertence a Mato Grosso do Sul)."
  ),
  q(
    'dnalac_q14', 'sub_cmc_hgmt', 'cmc_hg_3_2', 'Conhecimentos Gerais', 1.0,
    '3.2. Primeira República: exportação e via fluvial',
    'Após a Guerra da Tríplice Aliança e durante a Primeira República, a reabertura da navegação na bacia do Prata favoreceu a integração comercial de Mato Grosso sobretudo via:',
    [
      "Rio Araguaia e porto de Belém",
      "Rio Paraguai e porto de Corumbá",
      "Rio Teles Pires e porto de Manaus",
      "Rio Juruena e ferrovia do Madeira"
    ],
    1,
    "Gabarito: B. A livre navegação do Rio Paraguai ligou Corumbá e Cuiabá ao estuário platino (Buenos Aires e Montevidéu), reaquecendo o comércio estadual."
  ),
  q(
    'dnalac_q15', 'sub_cmc_hgmt', 'cmc_hg_3_4', 'Conhecimentos Gerais', 1.0,
    '3.4. Era Vargas em MT: política de ocupação',
    'A iniciativa do Estado Novo (1937-1945) voltada à integração econômica e ao povoamento do Centro-Oeste brasileiro, com reflexos diretos em Mato Grosso, ficou conhecida como:',
    [
      "Plano de Metas do Cerrado",
      "Marcha para o Oeste",
      "Operação Amazônia Legal",
      "Programa de Colonização Agrária"
    ],
    1,
    "Gabarito: B. Lançada por Getúlio Vargas no Estado Novo, a Marcha para o Oeste estimulou a criação de colônias agrícolas e a Expedição Roncador-Xingu."
  ),
  q(
    'dnalac_q16', 'sub_cmc_hgmt', 'cmc_hg_3_5', 'Conhecimentos Gerais', 1.0,
    '3.5. Política fundiária e conflitos agrários',
    'No processo recente de expansão da fronteira agrícola mato-grossense após 1970, os conflitos fundiários intensificaram-se sobretudo devido à disputa entre:',
    [
      "indústrias pesadas e cooperativas urbanas",
      "mineradoras estatais e companhias ferroviárias",
      "estâncias turísticas e usinas hidrelétricas federais",
      "grandes projetos agropecuários, posseiros e indígenas"
    ],
    3,
    "Gabarito: D. A alienação de terras devolutas e incentivos fiscais atraíram grandes empreendimentos, gerando choques fundiários com posseiros e territórios indígenas."
  ),
  q(
    'dnalac_q17', 'sub_cmc_hgmt', 'cmc_hg_3_7', 'Conhecimentos Gerais', 1.0,
    '3.7. Atualidades e infraestrutura logística em MT',
    'Na logística de escoamento de grãos do norte e médio-norte de Mato Grosso, a rodovia federal que conecta Sinop e Sorriso aos portos fluviais do Pará (Arco Norte) é a:',
    [
      "BR-163",
      "BR-158",
      "BR-070",
      "BR-364"
    ],
    0,
    "Gabarito: A. A BR-163 (Cuiabá-Santarém) é o principal eixo do corredor logístico do Arco Norte para o escoamento de soja e milho do médio-norte mato-grossense."
  ),
  q(
    'dnalac_q18', 'sub_cmc_hgmt', 'cmc_hg_4_1', 'Conhecimentos Gerais', 1.0,
    '4.1. Mato Grosso e a Região Centro-Oeste',
    'Entre os estados que compõem atualmente a Região Centro-Oeste do Brasil, Mato Grosso destaca-se em relação a área territorial por ser o:',
    [
      "segundo em extensão territorial",
      "primeiro em extensão territorial",
      "terceiro em extensão territorial",
      "quarto em extensão territorial"
    ],
    1,
    "Gabarito: B. Mato Grosso ocupa o 1º lugar em área no Centro-Oeste (e o 3º lugar no Brasil, atrás apenas de Amazonas e Pará), com cerca de 903 mil km²."
  ),
  q(
    'dnalac_q19', 'sub_cmc_hgmt', 'cmc_hg_4_5', 'Conhecimentos Gerais', 1.0,
    '4.5. Aspectos político-administrativos: divisão de 1977',
    'A criação do Estado de Mato Grosso do Sul, desmembrado do sul do antigo Estado de Mato Grosso, foi instituída formalmente pela Lei Complementar nº 31/1977 e instalada em:',
    [
      "1º de janeiro de 1979",
      "11 de outubro de 1977",
      "5 de outubro de 1988",
      "1º de janeiro de 1980"
    ],
    0,
    "Gabarito: A. A LC nº 31 foi sancionada em 11/10/1977, mas a instalação oficial do Estado de Mato Grosso do Sul ocorreu em 1º de janeiro de 1979."
  ),
  q(
    'dnalac_q20', 'sub_cmc_hgmt', 'cmc_hg_4_7', 'Conhecimentos Gerais', 1.0,
    '4.7. Formação étnica e fluxos migratórios recentes',
    'Na segunda metade do século XX, o crescimento demográfico e a abertura de novos municípios no norte e médio-norte de Mato Grosso foram fortemente impulsionados por migrantes oriundos sobretudo das regiões:',
    [
      "Sul e Sudeste",
      "Norte e Nordeste oriental",
      "Nordeste e litoral fluminense",
      "Norte e planalto nordestino"
    ],
    0,
    "Gabarito: A. As ondas de colonização privada e estatal das décadas de 1970 e 1980 trouxeram grande contingente de migrantes sulistas (PR, RS, SC) e sudestinos."
  ),

  // ==========================================================================
  // BÁSICOS E GERAIS DE REFORÇO — 6 QUESTÕES (1,00 pt cada)
  // ==========================================================================
  q(
    'dnalac_q21', 'sub_cmc_pt', 'cmc_pt_6', 'Conhecimentos Básicos', 1.0,
    '6. Pontuação: oração adjetiva explicativa vs. restritiva',
    'Compare: (1) "Os vereadores, que compareceram à sessão, votaram." e (2) "Os vereadores que compareceram à sessão votaram." A presença das vírgulas em (1) produz o seguinte sentido:',
    [
      "generaliza o comparecimento a todos eles",
      "restringe o voto apenas aos presentes",
      "indica oposição entre presença e votação",
      "separa o sujeito composto do predicado"
    ],
    0,
    "Gabarito: A. Em (1), trata-se de oração adjetiva explicativa (todos compareceram e votaram). Em (2), sem vírgulas, é restritiva (apenas os que compareceram votaram)."
  ),
  q(
    'dnalac_q22', 'sub_cmc_pt', 'cmc_pt_6', 'Conhecimentos Básicos', 1.0,
    '6. Pontuação: emprego do ponto e vírgula em orações adversativas',
    'Assinale a frase em que a pontuação está integralmente de acordo com a norma-padrão da língua portuguesa:',
    [
      "Os servidores do arquivo, revisaram as caixas com cautela.",
      "O parecer técnico, foi enviado ontem à comissão permanente.",
      "O parecer técnico foi enviado; porém, o relator pediu vista.",
      "Informamos que, o prazo de entrega vence na próxima sexta."
    ],
    2,
    "Gabarito: C. Antes de conjunção adversativa deslocada ou enfática (\"porém\"), admite-se ponto e vírgula com vírgula após a conjunção; as demais separam sujeito/verbo ou conjunção integrante."
  ),
  q(
    'dnalac_q23', 'sub_cmc_pt', 'cmc_pt_7', 'Conhecimentos Básicos', 1.0,
    '7. Tipos de discurso: transposição do direto ao indireto',
    'Ao transpor para o discurso indireto a fala: O diretor disse: "Protocolarei o ofício amanhã.", mantendo a norma-padrão, obtém-se:',
    [
      "O diretor disse que protocolará o ofício amanhã.",
      "O diretor disse que protocolava o ofício no dia anterior.",
      "O diretor disse que protocolaria o ofício no dia seguinte.",
      "O diretor disse que protocolou o ofício naquele dia."
    ],
    2,
    "Gabarito: C. Na passagem do discurso direto ao indireto com verbo dicendi no passado (\"disse\"), o futuro do presente (\"protocolarei\") passa a futuro do pretérito (\"protocolaria\") e \"amanhã\" passa a \"no dia seguinte\"."
  ),
  q(
    'dnalac_q24', 'sub_cmc_rlm', 'cmc_rlm_6', 'Conhecimentos Básicos', 1.0,
    '6. Quantificadores: negação de "Todo A é B"',
    'A negação lógica da proposição "Todo técnico legislativo domina o regimento." é corretamente expressa por:',
    [
      'Nenhum técnico legislativo domina o regimento.',
      'Todo técnico legislativo não domina o regimento.',
      'Algum técnico legislativo não domina o regimento.',
      'Algum técnico legislativo domina o regimento.'
    ],
    2,
    'Gabarito: C. Nega-se o quantificador universal "Todo A é B" com o existencial negativo "Algum/Existe/Pelo menos um A que não é B".'
  ),
  q(
    'dnalac_q25', 'sub_cmc_rel', 'cmc_rel_5', 'Conhecimentos Gerais', 1.0,
    '5. Integração: coesão e cooperação intersetorial',
    'Quando dois setores da mesma repartição compartilham cronogramas comuns, padronizam registros e eliminam retrabalho entre etapas, consolida-se a prática de:',
    [
      "integração organizacional",
      "fragmentação setorial",
      "centralização autocrática",
      "isolamento hierárquico"
    ],
    0,
    "Gabarito: A. A integração organizacional alinha esforços e fluxos entre equipes distintas em prol dos objetivos comuns da instituição."
  ),
  q(
    'dnalac_q26', 'sub_cmc_leg', 'cmc_leg_4', 'Conhecimentos Básicos', 1.0,
    '4. Plano de Cargos (LC 235/2011 c/c LC 609/2026): vedação constitucional',
    'A luz da Constituição Federal (Súmula Vinculante 43) e do plano de carreiras da Câmara Municipal (LC 235/2011), a obtenção de diploma de nível superior por Técnico Legislativo permite:',
    [
      "transposição automática ao cargo de Analista",
      "ascensão direta à carreira de Procurador",
      "nomeação efetiva sem novo concurso público",
      "qualificação dentro da própria carreira efetiva"
    ],
    3,
    "Gabarito: D. Pela Súmula Vinculante 43 do STF, é vedado provimento derivado em carreira diversa sem concurso; a titulação serve à progressão/qualificação na própria carreira."
  ),

  // ==========================================================================
  // CONHECIMENTOS ESPECÍFICOS CIRÚRGICOS — 16 QUESTÕES (1,75 pt = 28,00 pts)
  // ==========================================================================
  q(
    'dnalac_q27', 'sub_cmc_esp', 'cmc_esp_1', 'Conhecimentos Específicos', 1.75,
    '1. Deveres do administrador: eficiência e probidade',
    'A obrigação de o gestor público atuar com transparência, prestar informações ao cidadão e zelar pelos recursos da coletividade corresponde aos deveres de:',
    [
      'prestar contas e probidade',
      'discricionariedade e sigilo',
      'inércia e conveniência',
      'hierarquia e irretroatividade'
    ],
    0,
    'Gabarito: A. Na doutrina clássica (Hely Lopes Meirelles), figuram entre os deveres do administrador público: poder-dever de agir, eficiência, probidade e prestação de contas.'
  ),
  q(
    'dnalac_q28', 'sub_cmc_esp', 'cmc_esp_2_1', 'Conhecimentos Específicos', 1.75,
    '2.1. Administração Indireta: personalidade jurídica das estatais',
    'Quanto à personalidade jurídica, uma autarquia municipal e uma sociedade de economia mista possuem, respectivamente, personalidade de direito:',
    [
      "privado e público",
      "privado e privado",
      "público e público",
      "público e privado"
    ],
    3,
    "Gabarito: D. Autarquias são pessoas jurídicas de direito público; empresas públicas e sociedades de economia mista têm personalidade jurídica de direito privado."
  ),
  q(
    'dnalac_q29', 'sub_cmc_esp', 'cmc_esp_2_2', 'Conhecimentos Específicos', 1.75,
    '2.2. Formas de provimento derivado: reintegração vs. recondução',
    'O retorno do servidor estável ao cargo de origem por invalidação de sua demissão e o retorno por inabilitação em estágio probatório de outro cargo denominam-se, respectivamente:',
    [
      "reversão e reintegração",
      "reintegração e recondução",
      "recondução e readaptação",
      "reaproveitamento e reversão"
    ],
    1,
    "Gabarito: B. Reintegração ocorre quando a demissão do estável é invalidada judicial ou administrativamente; recondução decorre de inabilitação em outro estágio probatório ou reintegração do anterior ocupante."
  ),
  q(
    'dnalac_q30', 'sub_cmc_esp', 'cmc_esp_3_1', 'Conhecimentos Específicos', 1.75,
    '3.1. Princípios expressos (art. 37 CF): LIMPE',
    'Assinale a alternativa que apresenta um princípio administrativo EXPRESSO no caput do art. 37 da Constituição Federal:',
    [
      "razoabilidade",
      "proporcionalidade",
      "autotutela",
      "impessoalidade"
    ],
    3,
    "Gabarito: D. Os princípios expressos no caput do art. 37 são Legalidade, Impessoalidade, Moralidade, Publicidade e Eficiência (LIMPE); os demais são implícitos/reconhecidos."
  ),
  q(
    'dnalac_q31', 'sub_cmc_esp', 'cmc_esp_3_2', 'Conhecimentos Específicos', 1.75,
    '3.2. Poder regulamentar: alcance do decreto executivo',
    'Ao editar decreto regulamentar para assegurar a fiel execução de uma lei municipal, o Chefe do Executivo exerce o poder regulamentar e:',
    [
      'pode criar obrigações novas ausentes da lei',
      'não pode inovar na ordem jurídica primária',
      'pode revogar dispositivos de lei ordinária',
      'não se submete ao controle legislativo'
    ],
    1,
    'Gabarito: B. O decreto regulamentar (art. 84, IV, CF/88) é ato normativo secundário: detalha a fiel execução da lei, sem criar direitos ou obrigações novas.'
  ),
  q(
    'dnalac_q32', 'sub_cmc_esp', 'cmc_esp_3_3', 'Conhecimentos Específicos', 1.75,
    '3.3. Atributos dos atos administrativos: presunção de legitimidade',
    'A qualidade que permite presumir, até prova em contrário (iuris tantum), que o ato administrativo foi editado conforme a lei denomina-se:',
    [
      "autoexecutoriedade",
      "presunção de legitimidade",
      "imperatividade",
      "tipicidade vinculada"
    ],
    1,
    "Gabarito: B. A presunção de legitimidade/veracidade é relativa (iuris tantum), invertendo o ônus da prova para quem alega a ilegalidade do ato."
  ),
  q(
    'dnalac_q33', 'sub_cmc_esp', 'cmc_esp_4_1', 'Conhecimentos Específicos', 1.75,
    '4.1. Controle interno (art. 74 CF): finalidade constitucional',
    'Conforme o art. 74 da Constituição Federal, os sistemas de controle interno dos Poderes Legislativo, Executivo e Judiciário atuam de forma:',
    [
      "isolada em cada repartição",
      "subordinada ao Poder Executivo",
      "integrada entre os Poderes",
      "vinculada ao Poder Judiciário"
    ],
    2,
    "Gabarito: C. O caput do art. 74 da CF/88 determina que os Poderes manterão, de forma integrada, sistema de controle interno com finalidades fiscalizatórias e de apoio ao controle externo."
  ),
  q(
    'dnalac_q34', 'sub_cmc_esp', 'cmc_esp_4_2', 'Conhecimentos Específicos', 1.75,
    '4.2. Omissão genérica do Estado: culpa do serviço',
    'Segundo a orientação clássica adotada em concursos de nível médio, a responsabilidade civil do Estado por omissão genérica fundamenta-se na teoria da:',
    [
      "culpa presumida absoluta",
      "risco integral",
      "irresponsabilidade estatal",
      "culpa do serviço"
    ],
    3,
    "Gabarito: D. Na omissão genérica estatal, aplica-se a responsabilidade subjetiva pela \"faute du service\" (culpa anônima do serviço: não funcionou, funcionou mal ou tardiamente)."
  ),
  q(
    'dnalac_q35', 'sub_cmc_esp', 'cmc_esp_5_1', 'Conhecimentos Específicos', 1.75,
    '5.1. Ação Popular (art. 5º, LXXIII): legitimidade ativa',
    'Nos termos do art. 5º, LXXIII, da Constituição Federal, possui legitimidade para propor Ação Popular visando anular ato lesivo ao patrimônio público:',
    [
      "qualquer estrangeiro",
      "qualquer cidadão",
      "qualquer empresa privada",
      "qualquer servidor menor"
    ],
    1,
    "Gabarito: B. A Ação Popular é privativa de cidadão (pessoa física no pleno gozo dos direitos políticos, comprovado pelo título de eleitor)."
  ),
  q(
    'dnalac_q36', 'sub_cmc_esp', 'cmc_esp_5_2', 'Conhecimentos Específicos', 1.75,
    '5.2. Art. 37, XVI: acumulação remunerada e requisito',
    'Nas hipóteses constitucionais excepcionais de acumulação remunerada de dois cargos públicos, exige-se sempre como requisito adicional:',
    [
      "lotação no mesmo prédio público",
      "aprovação no mesmo edital anual",
      "compatibilidade de horários",
      "autorização prévia do Legislativo"
    ],
    2,
    "Gabarito: C. Art. 37, XVI, CF/88: além de enquadrar-se nas alíneas a, b ou c, a acumulação depende sempre de compatibilidade de horários e respeito ao teto remuneratório."
  ),
  q(
    'dnalac_q37', 'sub_cmc_esp', 'cmc_esp_6_1', 'Conhecimentos Específicos', 1.75,
    '6.1. Funcionamento do Plenário: maioria simples vs. absoluta',
    'Em uma Câmara composta por 27 vereadores, estando 17 presentes na Ordem do Dia, o quórum mínimo de votos para aprovar projeto de lei ordinária é:',
    [
      "18 votos favoráveis",
      "14 votos favoráveis",
      "9 votos favoráveis",
      "11 votos favoráveis"
    ],
    2,
    "Gabarito: C. A maioria absoluta de 27 é 14 (presentes 17 ≥ 14, há quórum de deliberação). A maioria simples dos 17 presentes é o primeiro inteiro acima de 8,5: 9 votos."
  ),
  q(
    'dnalac_q38', 'sub_cmc_esp', 'cmc_esp_6_2', 'Conhecimentos Específicos', 1.75,
    '6.2. Poderes da CPI: o que pode vs. reserva de jurisdição',
    'Entre as medidas abaixo, constitui providência submetida à reserva de jurisdição e, portanto, vedada à CPI municipal:',
    [
      "ouvir testemunhas sob compromisso",
      "requisitar documentos públicos",
      "tomar depoimento de autoridades",
      "determinar busca e apreensão domiciliar"
    ],
    3,
    "Gabarito: D. Busca e apreensão domiciliar, interceptação telefônica e prisão preventiva (salvo flagrante) são cláusulas de reserva jurisdicional (STF)."
  ),
  q(
    'dnalac_q39', 'sub_cmc_esp', 'cmc_esp_7', 'Conhecimentos Específicos', 1.75,
    '7. Espécies normativas municipais: Decreto Legislativo vs. Resolução',
    'As matérias de competência exclusiva da Câmara que produzem efeitos externos (ex.: contas do Prefeito) e efeitos internos (ex.: regimento) veiculam-se, respectivamente, por:',
    [
      'resolução e decreto legislativo',
      'decreto legislativo e resolução',
      'lei ordinária e medida provisória',
      'emenda orgânica e decreto executivo'
    ],
    1,
    'Gabarito: B. Decreto Legislativo = efeitos predominantemente externos; Resolução = efeitos internos político-administrativos. Nenhum deles se submete a sanção ou veto do Prefeito.'
  ),
  q(
    'dnalac_q40', 'sub_cmc_esp', 'cmc_esp_8_2', 'Conhecimentos Específicos', 1.75,
    '8.2. Vocativo no Padrão Ofício (MRPR 3ª ed.)',
    'De acordo com a 3ª edição do Manual de Redação da Presidência da República, o vocativo adequado para comunicações dirigidas ao Presidente da República e a um Prefeito Municipal é, respectivamente:',
    [
      "Ilustríssimo Senhor e Digníssimo Senhor",
      "Excelentíssimo Senhor e Excelentíssimo Senhor",
      "Digníssimo Senhor e Senhor",
      "Excelentíssimo Senhor e Senhor"
    ],
    3,
    "Gabarito: D. Na 3ª ed. do MRPR, \"Excelentíssimo Senhor\" fica restrito aos Chefes de Poder (Presidente da República, do Congresso e do STF); para demais autoridades (incluindo Prefeito) usa-se \"Senhor + cargo\"."
  ),
  q(
    'dnalac_q41', 'sub_cmc_esp', 'cmc_esp_11', 'Conhecimentos Específicos', 1.75,
    '11. PPA, LDO e LOA: vigência e função constitucional',
    'O instrumento orçamentário que estabelece diretrizes, objetivos e metas para quatro anos e o que estima receitas e fixa despesas anuais são, respectivamente:',
    [
      "LDO e LOA",
      "PPA e LDO",
      "LOA e PPA",
      "PPA e LOA"
    ],
    3,
    "Gabarito: D. Art. 165 da CF/88: PPA (4 anos, diretrizes/objetivos/metas); LDO (metas/prioridades anuais e orientação da LOA); LOA (orçamento anual: prevê receitas e fixa despesas)."
  ),
  q(
    'dnalac_q42', 'sub_cmc_esp', 'cmc_esp_12', 'Conhecimentos Específicos', 1.75,
    '12. NR-06: responsabilidades sobre EPI',
    'Nos termos da Norma Regulamentadora nº 6 (NR-06), o fornecimento gratuito do EPI com Certificado de Aprovação válido e a guarda/conservação diária competem, respectivamente, a:',
    [
      "empregador e trabalhador",
      "trabalhador e empregador",
      "CIPA e sindicato laboral",
      "SESMT e órgão fiscalizador"
    ],
    0,
    "Gabarito: A. Cabe à organização fornecer gratuitamente o EPI adequado com CA válido e exigir seu uso; cabe ao trabalhador usá-lo para o fim previsto e cuidar de sua guarda e conservação."
  )
];
