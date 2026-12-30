// What each approved pull request brought to the game, newest first, for historico.html. Pure data, written for who plays.
export const AREAS = { aventura: 'Aventura', lutas: 'Lutas', visual: 'Visual', jogar: 'Jeito de jogar' } as const;
export type Area = keyof typeof AREAS;
/** pull: number of the pull request on GitHub. day: when it was approved, in Brazil. news: what got better, one thing in each line. from: a surprise, kept out of the page until that day. */
export interface Version { pull: number; day: string; area: Area; title: string; news: string[]; from?: string }

export const VERSIONS: Version[] = [
  { pull: 99, day: '2027-12-28', area: 'aventura', title: 'Treze Batidas na Porta: capítulo 4, O Fundo do Saco', news: [
    'A mãe dos treze desceu a montanha, com o saco nas costas e uma lista que não acaba mais. Todo mundo está nela.',
    'Grýla, a Dona da Lista: chifres com guizos, óculos na ponta do nariz e um saco onde cabe tudo.',
    'Olhe para o céu de Asgard: tem uma estrela em cima de Valhalla, e ela cresce a cada capítulo. Do que é feita? De perto dá para ver.',
    'Quem completar os quatro capítulos até 9 de janeiro pega A Estrela de Colheres na loja, de graça.',
  ] },
  { pull: 98, day: '2027-12-21', area: 'aventura', title: 'Treze Batidas na Porta: capítulo 3, A Noite Mais Comprida', news: [
    'É a noite mais comprida do ano, e Asgard inteira resolveu tricotar. Com pressa.',
    'O Gato do Natal: preto, macio, do tamanho de uma casa e com neve no focinho. Ele não está caçando. Está reparando no seu casaco.',
    'Tem meia nova para entregar, uma fogueira para guardar e um fio de lã que dá a volta na cidade.',
  ] },
  { pull: 97, day: '2027-12-14', area: 'aventura', title: 'Treze Batidas na Porta: capítulo 2, O Pai no Sofá', news: [
    'O mapa a lápis leva a uma montanha, e a montanha leva a um sofá. Nele mora o pai dos treze irmãos.',
    'Leppalúði, o Pai no Sofá: trezentos invernos sem se levantar, um saco de batatas e pantufas de coelho. E o sofá tem esquis.',
    'Tem batata no sapato de todo mundo, um trenó que é uma sopeira e colheres que voltam mais brilhantes do que sumiram.',
  ] },
  { pull: 96, day: '2027-12-07', area: 'aventura', title: 'Treze Batidas na Porta: capítulo 1, Um Homem Muito Comum', news: [
    'Sumiram todas as colheres de Asgard. O Ratatosk tomou sopa de garfo e abriu uma investigação, com caderno e lupa.',
    'Senhor Treze, um Homem Muito Comum: altíssimo, de casaco até o chão e bigode torto. Os narizes entre os botões não são da sua conta.',
    'Temporada nova, medalha nova: quem completar os quatro capítulos até 9 de janeiro pega A Estrela de Colheres na loja, de graça.',
  ] },
  { pull: 95, day: '2027-11-23', area: 'aventura', title: 'O Navio sem Ninguém: capítulo 4, Subam a Bordo', news: [
    'A Dona Marola conta, ao vivo, o causo que guardou por sessenta anos. Proteja a antena, entregue as passagens e alcance o navio antes que ele desapareça.',
    'Cobra Grande, a Anfitriã: um navio branco todo aceso que, visto de perto, tem escamas, olhos dourados e muito bons modos. O casco dela aguenta tudo.',
    'É o fim da temporada: quem completar os quatro capítulos até 5 de dezembro pega a insígnia A Passagem na loja, de graça. E, em Asgard, alguém está batendo de porta em porta.',
  ] },
  { pull: 94, day: '2027-11-16', area: 'aventura', title: 'O Navio sem Ninguém: capítulo 3, Quem Virou o Barco?', news: [
    'Os barcos amanheceram de cabeça para baixo, em fila e por ordem de tamanho. Desvire todos, defenda o navio e leve um pedido de desculpas a cada dono.',
    'Maria Caninana, a Irmã Divertida: moça até a cintura, cobra dali para baixo, de tranças e com um quepe que não é dela. Ela tem uma porta para cada ocasião.',
    'A Nina anotou três coisas estranhas sobre o navio. E a Dona Marola resolveu, enfim, contar um causo que nunca contou.',
  ] },
  { pull: 93, day: '2027-11-09', area: 'aventura', title: 'O Navio sem Ninguém: capítulo 2, Três Idades', news: [
    'O navio amanheceu do outro lado da ilha, e a âncora ficou onde estava. Vá lá conferir. Na rua, apareceu uma poça que não seca.',
    'Barba Ruiva, o das Três Idades: menino de manhã, homem ao meio-dia, velho de noite. Enorme em todas elas, sempre pingando, e louco por um abraço.',
    'A lista de passageiros do navio está em branco. Quase: alguém escreveu nela a lápis, com letra de criança.',
  ] },
  { pull: 92, day: '2027-11-02', area: 'aventura', title: 'O Navio sem Ninguém: capítulo 1, Todo Aceso', news: [
    'Uma temporada nova em Porto Áureo: um navio todo aceso encostou no cais. Mesa posta, sopa quente, música tocando e ninguém dentro. Ele está mesmo lá, do lado oeste: dá para pousar nele.',
    'Alamoa, a Moça de Luz: ela ilumina a cidade inteira, apresenta o próprio espetáculo e pede silêncio na plateia.',
    'Uma voz educada apareceu no rádio, e só fala de noite. Quem terminar os quatro capítulos até 5 de dezembro pega a insígnia “A Passagem” de graça na loja.',
  ] },
  { pull: 90, day: '2027-10-26', area: 'aventura', title: 'A Vez do Vigia: capítulo 4, A Outra Ponta', news: [
    'O Heimdall finalmente dormiu. Leve cobertores sem barulho, fique de vigia no lugar dele e corra atrás da última brasa vermelha.',
    'Surt, o Vigia do Fogo: um gigante de carvão, muito cansado e muito educado, que nunca saiu do posto.',
    'O fim da temporada: a ponte recebe de volta a cor que faltava. Quem terminar os quatro capítulos até 7 de novembro pega a insígnia “A Faixa Vermelha” de graça na loja.',
  ] },
  { pull: 89, day: '2027-10-19', area: 'aventura', title: 'A Vez do Vigia: capítulo 3, A Senhora de Preto', news: [
    'A noite chegou cedo e não quer ir embora. Acenda os faróis, espante quem só voa no escuro e siga o rastro de orvalho na grama.',
    'Nótt, a Senhora de Preto: a própria Noite, de manto estrelado e lua no cabelo. O cavalo dela, o Hrímfaxi, vem junto.',
    'No fim, o Heimdall faz uma coisa que ninguém nunca o viu fazer.',
  ] },
  { pull: 88, day: '2027-10-12', area: 'aventura', title: 'A Vez do Vigia: capítulo 2, O Peito Vermelho', news: [
    'Um capítulo para o Dia das Crianças: leve petiscos a quem ficou do lado de fora, alcance um pote de tinta fujão e tome conta do posto do Heimdall enquanto ele… pisca.',
    'Garm, o Cão da Porta: o maior cachorro do mundo, caramelo, gordo e orelhudo. Está com o peito todo vermelho e cara de culpado.',
    'As falas de abertura de alguns vilões apareciam com aspas a mais. Não aparecem mais.',
  ] },
  { pull: 87, day: '2027-10-05', area: 'aventura', title: 'A Vez do Vigia: capítulo 1, Cai na Rede', news: [
    'Uma temporada nova em Asgard: falta uma cor na ponte do arco-íris, e o Heimdall, que vê tudo, não viu nada. Conte as cores da ponte, siga as nove ondas e solte o que a rede pescou.',
    'Rán, a Dona da Rede: elegante, organizada e avó. Guarda com etiqueta tudo o que cai no mar.',
    'Repare na ponte: a faixa vermelha está mesmo apagada, e só volta quando a história terminar.',
    'Quem completar os quatro capítulos até 7 de novembro pega a insígnia “A Faixa Vermelha” na loja, de graça.',
  ] },
  { pull: 86, day: '2027-09-28', area: 'aventura', title: 'O Saci sem Gorro: capítulo 4, A Aposta', news: [
    'O fim da temporada: devolva o que saiu do lugar, atravesse os redemoinhos tortos e proteja o Saci, que resolveu falar no rádio sem gorro e sem piada pronta.',
    'Romãozinho: um menino que não cresce nunca, conhece todas as travessuras do mundo e quer que alguém saiba o nome dele.',
    'O Saci aparece em pessoa pela primeira vez, e vai com você. Devagar.',
    'Quem completar os quatro capítulos até 10 de outubro pega a insígnia “O Gorro Vermelho” na loja, de graça.',
  ] },
  { pull: 85, day: '2027-09-21', area: 'aventura', title: 'O Saci sem Gorro: capítulo 3, Em Cima do Telhado', news: [
    'Ninguém dorme no Porto. Acorde a cidade com jeito, livre o melhor telhado do bairro e siga um redemoinho pequeno que tropeça em todas as antenas.',
    'Pisadeira: de pijama listrado, bobes no cabelo e os tamancos mais barulhentos da cidade. Ela não aceita ninguém pisando mais forte do que ela.',
    'E o Saci, enfim, conta o que aconteceu com o gorro.',
  ] },
  { pull: 83, day: '2027-09-14', area: 'aventura', title: 'O Saci sem Gorro: capítulo 2, O Nó que Ninguém Desfaz', news: [
    'Todos os fios do Porto viraram uma trança só. Siga a ponta, proteja uma conversa de vizinhos e tire da mata quem entrou sem licença.',
    'Comadre Fulozinha: a dona da mata, com o cabelo até o chão, que se mexe sozinho e segura qualquer golpe.',
    'O Curupira volta, e jura que não está perdido.',
  ] },
  { pull: 82, day: '2027-09-07', area: 'aventura', title: 'O Saci sem Gorro: capítulo 1, Uma Perna Só', news: [
    'Começa uma temporada nova em Porto Áureo. O Saci perdeu o gorro e não ri de mais nada. Procure pela cidade, entregue os gorros tortos da Dona Marola e alcance um ladrão de sapato.',
    'Perna Cabeluda: uma perna enorme, de sapato de baile, que anda aos pulos e passa rasteira em quem estiver distraído.',
    'Quem completar os quatro capítulos até 10 de outubro pega a insígnia “O Gorro Vermelho” na loja, de graça.',
  ] },
  { pull: 81, day: '2027-08-24', area: 'aventura', title: 'O Mel das Palavras: capítulo 4, A Folha em Branco', news: [
    'O fim da temporada. Proteja a conversa da Iduna no rádio, alcance uma folha que fugiu com o vento e recolha cem anos de rascunhos.',
    'Bragi, o Poeta sem Ideia, com um manto de folhas em branco e uma harpa de uma corda só. Ele já ouviu de tudo.',
    'Quem completar os quatro capítulos até 5 de setembro pega a insígnia “O Pote de Mel” na loja, de graça.',
  ] },
  { pull: 80, day: '2027-08-17', area: 'aventura', title: 'O Mel das Palavras: capítulo 3, A Guardiã dos Três Potes', news: [
    'Dentro da montanha oca mora uma giganta que nunca quebrou uma promessa. Leve notícias para ela, espante os ferrões e devolva o eco à montanha.',
    'Gunnlöð, a Guardiã, com tranças até os joelhos e três potes que flutuam e cantam em volta dela.',
  ] },
  { pull: 79, day: '2027-08-10', area: 'aventura', title: 'O Mel das Palavras: capítulo 2, O Gigante da Broca', news: [
    'Os potes grandes foram parar dentro de uma montanha. Siga o túnel pelos respiros, desligue a máquina que fura sozinha e dê silêncio ao Heimdall.',
    'Baugi, o Furador: um gigante de macacão, com uma broca no lugar do chapéu. Mede tudo duas vezes e erra as duas.',
  ] },
  { pull: 78, day: '2027-08-03', area: 'aventura', title: 'O Mel das Palavras: capítulo 1, Frase pela Metade', news: [
    'Começa a quinta temporada de Asgard. A cidade quer mandar um poema ao Porto, mas todas as palavras bonitas somem no meio da frase.',
    'Fjalar e Galar, os irmãos que vendem palavras em vidrinhos. São dois ao mesmo tempo, e um sempre termina o que o outro começa.',
    'Quem completar os quatro capítulos até 5 de setembro pega a insígnia “O Pote de Mel” na loja, de graça.',
  ] },
  { pull: 77, day: '2027-07-27', area: 'aventura', title: 'O Boi que Não Queria Cair: capítulo 4, O Fim da Festa', news: [
    'É a noite da festa: fogueiras acesas, transmissão ao vivo e a cidade inteira esperando a estrela.',
    'O Boi, de veludo preto, estrelas bordadas, saia de toda cor e chifre de lata. Ele luta dançando.',
    'O fim da temporada, com todo mundo no terreiro. Quem completar os quatro capítulos até 8 de agosto pega a insígnia “O Boi de Fitas” na loja, de graça.',
  ] },
  { pull: 76, day: '2027-07-20', area: 'aventura', title: 'O Boi que Não Queria Cair: capítulo 3, A Dona do Ouro', news: [
    'Tudo o que brilha na cidade está sumindo, e uma bola de fogo passeia pelos telhados.',
    'Uma vilã nova, a Mãe do Ouro, de cabelo aceso, vestido de ouro e joia demais. Ela gosta de dar presentes.',
    'O Boi apareceu, e está ensaiando sozinho. Falta só um capítulo para a festa.',
  ] },
  { pull: 75, day: '2027-07-13', area: 'aventura', title: 'O Boi que Não Queria Cair: capítulo 2, O Laço do Vaqueiro', news: [
    'Tem vaquejada por cima dos telhados, e o recorde é de um homem que ninguém conhece.',
    'Um vilão novo, o Vaqueiro Misterioso, de gibão de couro, num cavalo malhado que parece velho. O laço dele pega de verdade.',
    'Uma pista do Boi: o chocalho não foi arrancado. Foi desamarrado, com um lacinho.',
  ] },
  { pull: 74, day: '2027-07-06', area: 'aventura', title: 'O Boi que Não Queria Cair: capítulo 1, Quem Bate?', news: [
    'Começa a temporada 5 de Porto Áureo. A maior festa do ano está pronta, mas o Boi de fitas sumiu.',
    'Uma vilã nova, a Cabra Cabriola, de avental xadrez e barba penteada. Ela fala no rádio com a voz dos outros.',
    'Uma insígnia nova, “O Boi de Fitas”, de graça na loja para quem completar os quatro capítulos até 8 de agosto.',
  ] },
  { pull: 73, day: '2027-06-22', area: 'aventura', title: 'Os Jogos de Utgard: capítulo 4, O Rei que Trapaceava', news: [
    'A final é no castelo do rei, que muda de lugar cada vez que se pisca. As regras também.',
    'Um vilão novo, o Utgarda-Loki, de coroa torta e cortina de teatro. Seus golpes o atravessam.',
    'O fim dos jogos, e a volta do trovão. Quem completar a temporada até 4 de julho pega a insígnia “A Luva do Gigante” na loja, de graça.',
  ] },
  { pull: 72, day: '2027-06-15', area: 'aventura', title: 'Os Jogos de Utgard: capítulo 3, A Avó Invencível', news: [
    'A segunda prova é a luta. A campeã tem óculos, bengala e um cinturão maior do que ela.',
    'Uma vilã nova, a Elli, que nunca perdeu e nunca teve raiva de ninguém.',
  ] },
  { pull: 71, day: '2027-06-08', area: 'aventura', title: 'Os Jogos de Utgard: capítulo 2, Mais Rápido que a Ideia', news: [
    'A primeira prova é a corrida, e um rapazinho já está bocejando na linha de chegada.',
    'Um vilão novo, o Hugi, feito de luz azul, com asas no tênis. Ele sai do lugar antes de o golpe sair da sua mão.',
  ] },
  { pull: 70, day: '2027-06-01', area: 'aventura', title: 'Os Jogos de Utgard: capítulo 1, A Montanha que Roncava', news: [
    'Uma temporada nova em Asgard: chegou um convite para uns jogos impossíveis de ganhar, e alguém apostou o trovão.',
    'Um vilão novo, o Skrymir, de pijama e gorro. Ele luta dormindo.',
    'Uma insígnia nova, “A Luva do Gigante”, de graça para quem completar os quatro capítulos até 4 de julho.',
  ] },
  { pull: 69, day: '2027-05-25', area: 'aventura', title: 'A Mata Veio Buscar: capítulo 4, As Pegadas ao Contrário', news: [
    'A mata chegou ao centro da cidade, e há pegadas por toda parte. Quem as segue volta sempre ao mesmo lugar.',
    'Um vilão novo, o Curupira, de cabelo de fogo e pés virados para trás. Ele não está perdido. Está passeando.',
    'O fim da história da mata. Quem completar a temporada até 6 de junho pega a insígnia “A Pegada Certa” na loja, de graça.',
  ] },
  { pull: 68, day: '2027-05-18', area: 'aventura', title: 'A Mata Veio Buscar: capítulo 3, Não Olhe para o Rio', news: [
    'Uma voz sobe do rio todo fim de tarde, e o porto inteiro para. A Dona Marola tem um palpite, e tampões de ouvido.',
    'Uma vilã nova, a Iara, de cabelo verde até a cauda, que anda pela cidade em cima de uma onda.',
  ] },
  { pull: 67, day: '2027-05-11', area: 'aventura', title: 'A Mata Veio Buscar: capítulo 2, Fogo no Pescoço', news: [
    'Uma fogueira galopa pelas avenidas do Porto, e o rastro de faíscas vai direto para o mercado.',
    'Uma vilã nova, a Mula sem Cabeça, que só fala relincho. O Saci jura que sabe traduzir.',
  ] },
  { pull: 66, day: '2027-05-04', area: 'aventura', title: 'A Mata Veio Buscar: capítulo 1, O Lobo de Gravata', news: [
    'Começa a temporada 4 de Porto Áureo. A lua cheia não vai embora, e toda noite a mata engole mais uma rua.',
    'Um vilão novo, o Lobisomem: contador, educadíssimo e de gravata, até a lua encher.',
    'Uma insígnia nova na loja, “A Pegada Certa”, de graça para quem completar os quatro capítulos até 6 de junho.',
  ] },
  { pull: 65, day: '2027-04-27', area: 'aventura', title: 'Uma Mordida no Sol: capítulo 4, O Bosque de Ferro', news: [
    'A leste de tudo há um bosque onde as folhas fazem barulho de talher e nunca bateu sol. É para lá que foi a lanterna.',
    'Uma vilã nova, a Velha do Bosque de Ferro, com um xale de malha de ferro e agulhas de tricô do tamanho de postes.',
    'O fim da história do sol mordido. Quem completar a temporada até 9 de maio pega a insígnia “A Flor de Ferro” na loja, de graça.',
  ] },
  { pull: 64, day: '2027-04-20', area: 'aventura', title: 'Uma Mordida no Sol: capítulo 3, O Anão que Sabia Tudo', news: [
    'O pedaço de sol foi parar numa lanterna de chumbo, e o dia em Asgard ficou da cor de uma tarde de chuva.',
    'Um vilão novo, o Alvíss, o Sabe-Tudo: um anão com uma biblioteca inteira nas costas e um guarda-chuva de pedra.',
    'Os livros da biblioteca estão atrasados há duzentos anos. Alguém precisa devolver.',
  ] },
  { pull: 63, day: '2027-04-13', area: 'aventura', title: 'Uma Mordida no Sol: capítulo 2, O Fogo que Come Tudo', news: [
    'A pilha de lenha de Asgard levantou, pôs um guardanapo e saiu provando as chaminés, uma por uma.',
    'Um vilão novo, o Logi, o Fogo Comilão: uma fogueira redonda e alegre, de garfo e colher na mão.',
    'O Loki quer a revanche de um concurso de comida muito antigo. Ele até montou uma máquina para isso.',
  ] },
  { pull: 62, day: '2027-04-06', area: 'aventura', title: 'Uma Mordida no Sol: capítulo 1, O Lobo que Alcançou', news: [
    'Começa a terceira temporada de Asgard, com um capítulo novo por semana. O sol nasceu atrasado, e com um pedaço faltando. Olhe para o céu e veja.',
    'Uma voz nova no rádio: a Sól, a motorista do sol, que nunca para e fala mais depressa que o Ratatosk.',
    'Um vilão novo, o Sköll, um lobo que passou a vida correndo atrás do sol e agora está com soluço e a barriga acesa.',
    'Uma insígnia nova, A Flor de Ferro, para quem terminar os quatro capítulos até 9 de maio.',
  ] },
  { pull: 61, day: '2027-03-23', area: 'aventura', title: 'O Dia que Não Acabava: capítulo 4, Nana, Cuca', news: [
    'O final da temporada: a cidade inteira ensaia uma cantiga de ninar pelo rádio, inclusive a Dona Marola.',
    'Uma vilã nova, a Cuca, a que Não Consegue Dormir: uma senhora de touca, numa cama que flutua numa nuvem.',
    'Uma cena especial no fim. Depois de um mês inteiro de tarde, chega a hora que o Porto estava esperando.',
    'Com os quatro capítulos completos, a insígnia O Último Minuto já pode ser sua, até 4 de abril.',
  ] },
  { pull: 60, day: '2027-03-16', area: 'aventura', title: 'O Dia que Não Acabava: capítulo 3, A Barriga que Fazia Tique-Taque', news: [
    'Todos os relógios do Porto sumiram, e o tique-taque deles está andando pela ilha.',
    'Um vilão novo, o Mapinguari, o Guardador de Horas: um olho só, a boca na barriga e uma bromélia no ombro.',
    'O Saci tem um plano com despertadores. E, para surpresa de todo mundo, é um plano bom.',
  ] },
  { pull: 59, day: '2027-03-09', area: 'aventura', title: 'O Dia que Não Acabava: capítulo 2, Embaixo da Cama', news: [
    'Sem noite, ninguém vai para a cama. E sombras compridas correm pelos telhados do Porto, sem ninguém na frente delas.',
    'Um vilão novo, o Bicho-Papão, de chinelos trocados e ursinho na mão, que saiu para trabalhar na rua.',
    'A Nina conta uma história pelo rádio para a cidade inteira, e alguém que ela não esperava está ouvindo.',
  ] },
  { pull: 58, day: '2027-03-02', area: 'aventura', title: 'O Dia que Não Acabava: capítulo 1, Cinco e Quarenta e Sete', news: [
    'Começa a terceira temporada de Porto Áureo, com um capítulo novo por semana. Todos os relógios pararam na mesma hora, e o sol não se põe.',
    'Uma voz nova no rádio: o Saci, que entra em todas as estações e jura que desta vez não foi ele.',
    'Uma vilã nova, a Matinta Perera, uma velhinha de xale de penas que vira uma coruja enorme quando se irrita.',
    'Uma insígnia nova, O Último Minuto, para quem terminar os quatro capítulos até 4 de abril.',
  ] },
  { pull: 49, day: '2027-02-23', area: 'aventura', title: 'O Convite da Hel: capítulo 4, Uma Cadeira Vazia', news: [
    'O final da temporada: o herói chega ao portão do mundo de baixo e encontra uma mesa posta para cem pessoas, sem ninguém sentado.',
    'Uma vilã nova, a Hel, a Senhora do Mundo de Baixo: metade gente, metade gelo.',
    'Com os quatro capítulos completos, a insígnia A Cadeira da Hel já pode ser sua, até 7 de março.',
  ] },
  { pull: 46, day: '2027-02-16', area: 'aventura', title: 'O Convite da Hel: capítulo 3, O Navio de Unhas', news: [
    'Um navio enorme, feito de unhas cortadas, subiu o rio congelado até Asgard.',
    'Uma batalha contra um navio inteiro: o Naglfar, com o Hrym, o capitão de barba de gelo, no leme.',
    'A lista do capitão tem muitos nomes. O do herói também está nela.',
  ] },
  { pull: 41, day: '2027-02-09', area: 'aventura', title: 'O Convite da Hel: capítulo 2, O Coração de Pedra', news: [
    'O caminho para o mundo de baixo passa pelo campo dos gigantes, e o dono do campo exige um duelo.',
    'Um vilão novo, o Hrungnir, o Gigante de Pedra, que usa a porta de casa como escudo e jura que não sente nada.',
    'O primeiro bilhete de quem está com a luz do Balder.',
  ] },
  { pull: 40, day: '2027-02-02', area: 'aventura', title: 'O Convite da Hel: capítulo 1, O Dragão na Raiz', news: [
    'Começa a segunda temporada de Asgard, com um capítulo novo por semana. As folhas da Yggdrasil caem, e o Balder não acorda.',
    'Uma voz nova no rádio: o Hermod, o mensageiro dos deuses, educadíssimo e sempre atrasado.',
    'Um vilão novo, o Nidhogg, o dragão que rói a raiz da árvore do mundo e some por baixo do chão.',
    'Uma insígnia nova, A Cadeira da Hel, para quem terminar os quatro capítulos até 7 de março.',
  ] },
  { pull: 37, day: '2027-01-26', area: 'aventura', title: 'O Mar Acordou: capítulo 4, A Volta do Mundo', news: [
    'O final da temporada: a água se abre dos dois lados da ilha, e os vencidos dos outros capítulos vêm ajudar.',
    'A maior vilã do jogo: a Jörmungandr, a Serpente do Mundo, com corais, navios presos nas escamas e um corpo que dobra a esquina atrás dela.',
    'Quem terminar os quatro capítulos até 7 de fevereiro pega de graça a insígnia da temporada, na loja.',
  ] },
  { pull: 35, day: '2027-01-19', area: 'aventura', title: "O Mar Acordou: capítulo 3, O Fogo Debaixo d'Água", news: [
    'Uma linha de fogo apareceu no mar em volta da ilha, e a Nina escuta o que se mexe lá embaixo.',
    'Um vilão novo, saído das lendas do Brasil: o Boitatá, a cobra de fogo, com o corpo inteiro serpenteando pelo céu.',
  ] },
  { pull: 33, day: '2027-01-12', area: 'aventura', title: 'O Mar Acordou: capítulo 2, O Baile do Boto', news: [
    'A luz do farol sumiu, e uma música tomou conta de todos os rádios do Porto.',
    'Um vilão novo, saído das lendas do rio: o Boto, que luta no ritmo da dança.',
  ] },
  { pull: 29, day: '2027-01-05', area: 'aventura', title: 'O Mar Acordou: capítulo 1, Maré Alta', news: [
    'Começa a segunda temporada de Porto Áureo, com um capítulo novo por semana. A maré subiu, e os contêineres somem do cais.',
    'Uma voz nova no rádio: a Dona Marola, a pescadora mais velha do porto.',
    'Um vilão novo, o Mestre Tenaz, o Eremita.',
    'Uma insígnia nova, a Olho do Mar, para quem terminar os quatro capítulos até 7 de fevereiro.',
  ] },
  { pull: 84, day: '2026-12-29', area: 'visual', title: 'Falas e avisos de cara nova', news: [
    'Durante o jogo, as falas da campanha, os avisos e o painel da missão aparecem em cartões de cantos redondos, mais fáceis de ler sobre a cidade.',
    'Um ponto azul ao lado do nome mostra quem está falando.',
  ] },
  { pull: 57, day: '2026-12-28', area: 'visual', title: 'Vilões de Porto Áureo mais caprichados', news: [
    'O Ferrugem mostra melhor o que é aço e o que é ferrugem, e a Vespeira tem a casca dourada e as asas cor de âmbar mais vivas.',
    'O Miragem ganhou uma faixa de losangos prateados na túnica, e a capa do Barão Eclipse, dois filetes de ouro.',
    'A roupa do Noel Malandro parece mais de veludo, com as botas de couro e a corrente de latão mais gastas.',
  ] },
  { pull: 56, day: '2026-12-28', area: 'visual', title: 'Vilões de Asgard mais caprichados', news: [
    'O Loki ganhou cabelo mais cheio e um casaco bordado em losangos de cobre.',
    'O Thrym está com a barba mais volumosa e o gelo em camadas, e a águia Thjazi tem penas mais largas, com brilho azulado.',
    'O Fenrir ficou com as orelhas mais fortes e o pelo cinza-azulado, com a gola prateada bem separada.',
  ] },
  { pull: 55, day: '2026-12-28', area: 'visual', title: 'Estrondo com acabamento novo', news: [
    'A armadura do Estrondo ficou com cara de mais usada: aço azul-petróleo riscado e cobre envelhecido.',
    'A pele do ombro ficou mais curta e cheia, e o raio do peito agora desce pela couraça.',
    'As skins da loja continuam pintando as mesmas placas.',
  ] },
  { pull: 54, day: '2026-12-28', area: 'visual', title: 'Carcará com acabamento novo', news: [
    'A armadura do Carcará ficou mais parecida com o desenho original: vermelho mais fechado, preto mais escuro e luzes de um azul mais forte.',
    'Os propulsores das costas ganharam reforços com aletas e luz, e as botas ganharam travas na sola.',
    'As skins da loja continuam pintando as mesmas placas.',
  ] },
  { pull: 53, day: '2026-12-28', area: 'jogar', title: 'Página do jogo mais leve', news: [
    'A página do jogo abre sem travar: os personagens e a insígnia em 3D só são buscados quando você rola até perto deles.',
    'Quem só quer ler o começo da página gasta bem menos internet.',
  ] },
  { pull: 51, day: '2026-12-28', area: 'visual', title: 'Personagens sem cápsula cinza', news: [
    'Na página dos personagens, com a internet lenta, aparecia uma cápsula cinza no lugar do vilão. Agora a página avisa que está carregando e só mostra o personagem certo.',
    'Se a internet falhar no meio, o jogo e a página tentam buscar o vilão de novo sozinhos.',
  ] },
  { pull: 50, day: '2026-12-28', area: 'aventura', title: 'O livro do Carcará', news: [
    'O herói ganhou o livro dele, na página dos personagens, com ilustrações no estilo dos folhetos de cordel do Nordeste.',
    'A primeira parte conta o dia em que as naves chegaram. A segunda apresenta a ave de verdade, o carcará do sertão brasileiro.',
    'Quem abre um livro uma vez com internet pode reler depois sem ela. Os outros livros não ocupam espaço no aparelho.',
  ] },
  { pull: 48, day: '2026-12-28', area: 'jogar', title: 'Sempre na versão mais nova', news: [
    'O jogo e as páginas se atualizam sozinhos quando sai uma versão nova, sem precisar fechar e abrir de novo.',
    'Se você estiver jogando, nada é interrompido: um botão no menu avisa que a versão nova está pronta.',
  ] },
  { pull: 47, day: '2026-12-28', area: 'jogar', title: 'Pipas longe das paredes', news: [
    'No Festival de Pipas, as pipas soltas agora voam só por caminhos abertos, sem encostar nos prédios.',
  ] },
  { pull: 45, day: '2026-12-28', area: 'jogar', title: 'Imagem mais nítida em aparelhos simples', news: [
    'Em tablets e celulares mais simples, o jogo borrava a imagem para tentar ganhar velocidade, mesmo quando isso não adiantava. Agora ele confere: se não ficou mais rápido, devolve a nitidez.',
    'Rodar a 50 quadros por segundo já conta como rápido: o jogo não mexe mais na imagem por tão pouco.',
    'O minimapa só é desenhado de novo quando algo nele muda de lugar. O mapa continua igual.',
  ] },
  { pull: 43, day: '2026-12-28', area: 'aventura', title: 'Calendário de eventos', news: [
    'Uma página nova mostra quando cada evento especial acontece, com a contagem para o próximo.',
    'De 16 a 24 de janeiro tem Festival de Pipas: o céu fica colorido nos dois mundos.',
    'O festival traz uma missão só dele, Pipas ao Vento, e uma insígnia para quem vencer.',
  ] },
  { pull: 42, day: '2026-12-28', area: 'aventura', title: 'O livro do Fenrir', news: [
    'O primeiro livro ilustrado de um personagem, na página dele: vire as folhas com o dedo, o teclado ou o controle.',
    'A primeira parte conta a história do Fenrir no jogo. A segunda conta o mito nórdico de onde ele veio, e o que mudamos.',
    'As ilustrações são gravuras feitas com os próprios personagens do jogo.',
  ] },
  { pull: 39, day: '2026-12-28', area: 'jogar', title: 'Jogo mais leve, com a mesma imagem', news: [
    'O jogo agora desenha só o que aparece na tela: árvores, postes, pessoas, carros e drones atrás da câmera ficam de fora.',
    'Nada muda na imagem, nem nas sombras. Em aparelhos mais simples, o jogo roda mais solto.',
  ] },
  { pull: 38, day: '2026-12-28', area: 'visual', title: 'Uma página para os personagens', news: [
    'Todos os heróis e vilões agora têm uma página só deles, com a história de cada um.',
    'O modelo em 3D fica ao lado e troca sozinho conforme você lê.',
    'O jogo “Ache o Miragem” mudou para lá.',
  ] },
  { pull: 36, day: '2026-12-28', area: 'visual', title: 'Loja de cara nova e lembranças em 3D', news: [
    'Cada skin tem o seu acabamento: metal escovado, fosco, geada, neon que brilha e ouro polido.',
    'Os emblemas agora são de esmalte, com borda dourada.',
    'Cada rastro risca o céu de um jeito: cometa, aurora, pôr do sol, poeira de ouro e arco-íris.',
    'Os companheiros foram repintados e voam sobre um anel de luz.',
    'Comprou um item? Abra a lembrança dele em 3D no seu aparelho: no celular, ela aparece pela câmera, em cima da mesa.',
  ] },
  { pull: 34, day: '2026-12-28', area: 'jogar', title: 'Loja arrumada no celular deitado', news: [
    'Com o celular deitado, a medalha grande escondia a lista de insígnias da loja. Agora a lista aparece inteira.',
  ] },
  { pull: 31, day: '2026-12-28', area: 'visual', title: 'Insígnias em 3D e dois vilões de cara nova', news: [
    'A medalha da temporada ficou mais bonita: borda em degraus, esmalte gravado e uma fita na cor da temporada.',
    'No Perfil, “Ver de perto” abre a medalha na tela inteira: gire para qualquer lado e aproxime até ver o relevo.',
    'A loja mostra a medalha em 3D na prateleira Insígnias.',
    'O Ferrugem e a Vespeira ganharam um corpo novo, com muito mais detalhe.',
  ] },
  { pull: 32, day: '2026-12-28', from: '2026-12-31', area: 'aventura', title: 'Festa da Virada', news: [
    'Em 31 de dezembro o especial de Natal se despede, e a festa toma o lugar dele até 1 de janeiro.',
    'Anoitece em Porto Áureo e em Asgard, com janelas acesas, lua, estrelas e fogos no céu.',
    'Missão só da festa: desça em cada feixe dourado e acenda os fogos antes do tempo acabar.',
    'Quem vence a missão durante a festa ganha a insígnia Virada 2027, que depois não volta.',
    'Contagem regressiva até a meia-noite, com um grande show quando o ano começa.',
  ] },
  { pull: 20, day: '2026-12-28', area: 'visual', title: 'Capa mais nítida', news: [
    'As artes da abertura agora são em Full HD, e em 4K nas telas grandes.',
  ] },
  { pull: 30, day: '2026-12-28', area: 'lutas', title: 'Vigília: a antena precisa mesmo de você', news: [
    'Às vezes as naves ficavam paradas atrás de um prédio, e a antena quase não corria perigo. Agora elas passam por cima e atacam.',
  ] },
  { pull: 28, day: '2026-12-28', area: 'lutas', title: 'Prédios não seguram mais os vilões que voam', news: [
    'Com um prédio no caminho, o Thjazi e a Vespeira podiam ficar parados do outro lado. Agora eles passam por cima e vão atrás de você.',
  ] },
  { pull: 27, day: '2026-12-28', area: 'lutas', title: 'Vilões que voam não ficam mais presos', news: [
    'O Thjazi e a Vespeira às vezes paravam no ar, encostados numa parede, até o fim do duelo. Agora eles se soltam e voltam para a luta.',
  ] },
  { pull: 25, day: '2026-12-28', area: 'visual', title: 'Página de release nova', news: [
    'Cartões que reagem ao toque: o mapa da ilha, o rádio da Nina, os olhos do Miragem e quanto cada missão paga.',
    'Tema claro e escuro.',
    'O especial de Natal fica logo no começo, com neve caindo.',
    'Este histórico de versões.',
  ] },
  { pull: 26, day: '2026-12-28', area: 'aventura', title: 'Insígnias de temporada e perfil do herói', news: [
    'Quem termina os quatro capítulos de uma temporada no prazo ganha a medalha dela, sem gastar moedas.',
    'A medalha pode ser presa no peito da armadura dos dois heróis.',
    'O Perfil mostra o seu nome de herói, os seus números e um cartão em imagem para guardar.',
  ] },
  { pull: 24, day: '2026-12-27', area: 'aventura', title: 'Asgard completa a primeira temporada', news: [
    'Capítulos 2, 3 e 4: As Maçãs de Iduna, O Homem de Mil Caras e A Fita Impossível.',
    'Três vilões novos, cada um com um jeito próprio de lutar: Thjazi, Loki e Fenrir.',
    'Os vilões agora falam por charadas: descobrir como vencer faz parte do duelo.',
  ] },
  { pull: 23, day: '2026-12-27', area: 'visual', title: 'Ícone novo, em 3D', news: [
    'O ícone do jogo agora é o próprio Carcará em 3D, com o pôr do sol atrás e reflexos no visor.',
  ] },
  { pull: 22, day: '2026-12-27', area: 'aventura', title: 'Começa a campanha de Asgard', news: [
    'Capítulo 1, O Ladrão da Trombeta, contado por Ratatosk, o esquilo mensageiro.',
    'Um vilão que só aparece em Asgard: Thrym, o Rei do Gelo.',
  ] },
  { pull: 21, day: '2026-12-27', area: 'aventura', title: 'A primeira campanha e o jogo sem internet', news: [
    'Porto Áureo ganhou uma história em quatro capítulos, A Voz no Rádio, contada pela Nina entre as missões.',
    'Cada capítulo completo paga 300 moedas.',
    'Depois da primeira visita, o jogo abre sem internet e pode ser instalado como aplicativo.',
    'O marcador do mapa pode seguir a campanha ou a missão mais próxima.',
  ] },
  { pull: 16, day: '2026-12-25', area: 'jogar', title: 'Capa animada e tutorial', news: [
    'O jogo abre com uma capa em movimento, com raios, brasas e cinco artes para cada herói.',
    'Um tutorial de quatro páginas ensina a mover, voar, lutar e fazer missões, no teclado, no controle e no toque.',
  ] },
  { pull: 17, day: '2026-12-25', area: 'aventura', title: 'A história de cada personagem', news: [
    'Heróis e vilões ganharam uma mini história na página de release.',
    'A página não escapa mais para o lado em telas estreitas.',
  ] },
  { pull: 15, day: '2026-12-25', area: 'lutas', title: 'Duelos mais longos', news: [
    'Os vilões aguentam bem mais: um ou dois golpes fortes não acabam mais com a luta.',
  ] },
  { pull: 14, day: '2026-12-25', area: 'aventura', title: 'Moedas e loja', news: [
    'Moedas nas ruas, nos telhados e no ar. Missões, drones e vilões também pagam.',
    'Uma loja com skins, emblemas, rastros e objetos, tudo comprado só com as moedas do jogo.',
    'O herói experimenta o item antes da compra.',
  ] },
  { pull: 13, day: '2026-12-25', area: 'visual', title: 'A primeira página de release', news: [
    'Uma página para conhecer o jogo, com os heróis e os vilões em 3D para girar.',
  ] },
  { pull: 12, day: '2026-12-24', area: 'visual', title: 'Vilões com os pés no chão', news: [
    'Os vilões não atravessam mais o chão, em nenhum golpe ou queda.',
    'O Estrondo ganhou uma armadura mais escura e um pelo mais cheio no ombro.',
  ] },
  { pull: 10, day: '2026-12-24', area: 'jogar', title: 'Mais fluidez em aparelhos simples', news: [
    'Três níveis de gráficos: alto, médio e baixo.',
    'Quando o jogo fica lento, ele baixa os gráficos sozinho.',
  ] },
  { pull: 11, day: '2026-12-24', area: 'visual', title: 'Propulsores apagados na água', news: [
    'A armadura não acende mais os propulsores enquanto o herói nada.',
  ] },
  { pull: 9, day: '2026-12-24', area: 'lutas', title: 'Fácil, Médio e Difícil', news: [
    'Três níveis de dificuldade, que mudam os inimigos e o controle do herói.',
    'No Fácil, a mira ajuda e a esquiva protege de tudo. No Difícil, a mira treme ao atirar.',
  ] },
  { pull: 7, day: '2026-12-23', area: 'jogar', title: 'Jogo no celular e no tablet', news: [
    'Controles de toque translúcidos: o joystick aparece onde o polegar encosta.',
    'Os botões das armas se enchem de cor enquanto recarregam.',
  ] },
  { pull: 8, day: '2026-12-23', area: 'visual', title: 'Água de verdade', news: [
    'Dá para entrar, nadar e mergulhar no lago do parque e no rio em volta da ilha.',
    'Respingos, ondas e espuma em tudo o que toca a água.',
    'Debaixo d’água, a vista fica turva e o painel mostra a profundidade.',
  ] },
  { pull: 6, day: '2026-12-23', area: 'visual', title: 'Árvores com folhas de verdade', news: [
    'As árvores de Porto Áureo têm folhas e casca feitas com fotos, e copas mais cheias.',
  ] },
  { pull: 5, day: '2026-12-23', area: 'visual', title: 'Fim de tarde em Porto Áureo', news: [
    'Sol baixo no fim da avenida, sombras compridas, névoa dourada e mais janelas acesas.',
    'Raios de luz e a sensação de velocidade no voo rápido.',
  ] },
  { pull: 4, day: '2026-12-23', area: 'jogar', title: 'Um botão só para a Tempestade', news: [
    'No controle, a Tempestade do Estrondo fica só no L3, e a seta para baixo volta a cuidar do marcador de missões.',
  ] },
  { pull: 3, day: '2026-12-23', area: 'jogar', title: 'Ajuda para achar problemas no controle', news: [
    'O jogo passa a mostrar os botões que recebe do controle, para descobrir por que um deles falha.',
  ] },
  { pull: 2, day: '2026-12-23', area: 'jogar', title: 'Tempestade com um toque', news: [
    'No controle, um toque começa a carregar a Tempestade e outro solta, sem precisar segurar o botão.',
  ] },
  { pull: 1, day: '2026-12-23', area: 'lutas', title: 'A Tempestade do Estrondo', news: [
    'Um golpe novo: o Estrondo junta forças por 7 segundos e faz cair um raio em cada inimigo em volta.',
  ] },
];
