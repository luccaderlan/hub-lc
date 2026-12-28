const reflections = [
  'Uma boa pergunta já é um começo.',
  'O que você entende hoje começou com algo que ontem parecia confuso.',
  'Voltar a uma ideia com outros olhos também é avançar.',
  'Deixe uma pequena pista para quando quiser retomar.',
  'Se tudo parece grande, escolha uma parte que desperte curiosidade.',
  'Há dias para aprender algo novo e dias para deixar o que aprendeu fazer sentido.',
  'Pouco tempo também dá espaço para uma descoberta.',
  'Explicar com suas palavras ajuda a ouvir o que você ainda quer entender.',
  'Você pode mudar de caminho quando uma pergunta melhor aparecer.',
  'Uma pausa pode dar espaço à próxima ideia.',
  'O ritmo de hoje pode ser diferente do de ontem.',
  'Começar pelo que chama atenção costuma tornar o resto mais claro.',
  'Guarde a dúvida que vale a pena revisitar.',
  'Um rascunho já dá à ideia um lugar onde crescer.',
  'Uma conexão entre dois assuntos pode mudar como você vê os dois.',
  'Fazer devagar dá tempo de perceber detalhes que antes passavam despercebidos.',
  'Você pode encerrar por hoje e deixar a curiosidade para amanhã.',
  'O que faz sentido agora pode ser um bom ponto de partida.',
  'Uma anotação breve pode poupar um longo caminho na volta.',
  'Dê um pouco de atenção à pergunta que ficou por responder.',
  'Às vezes, reler uma página é encontrar uma primeira leitura diferente.',
  'Entender um exemplo pode abrir espaço para entender o todo.',
  'Escolha um pequeno trecho e veja aonde ele leva.',
  'O estudo também acontece quando você liga uma ideia ao que vive.',
  'Uma tarefa concluída pode abrir espaço para uma ideia nova.',
  'Quando uma explicação emperrar, experimente procurar outro exemplo.',
  'O que você descobriu merece um lugar para ser encontrado de novo.',
  'Você pode explorar um assunto antes de decidir onde ele se encaixa.',
  'Cada tentativa deixa alguma coisa que pode orientar a próxima.',
  'Volte ao assunto que ainda faz você querer perguntar mais.',
  'Às vezes, uma conversa com suas próprias anotações é o melhor próximo passo.'
];

export function dailyReflection(day) {
  // The caller supplies the local calendar date. UTC arithmetic keeps the rotation
  // independent of daylight saving changes within that calendar.
  const ordinal = Date.parse(day) / 86_400_000;
  const offset = Number.isInteger(ordinal) ? ordinal % reflections.length : 0;
  return reflections[(offset + reflections.length) % reflections.length];
}
