// The campaigns, one for each world: missions in an order, with a story told between them. Pure data and rules, no three.js or DOM.
import type { Kind } from './missions.ts';
import type { Villain } from './villain-body.ts';

/** What is heard on the radio: from the usual speaker of the world, or from somebody else. */
export type Line = string | { who: string; text: string };
/** kind: any mission of this kind counts. before: told when the step begins, and again when the game is reopened on it. */
export interface Step { kind: Kind; goal: string; before: Line[]; after: Line[] }
/** about: what the release page tells, without giving the end away. villain: who waits at the end. */
export interface Chapter { name: string; villain: Villain; about: string; steps: Step[] }
/** A month of the story, with a chapter a week. until: the last day to finish it and earn its insignia (see shop/badges.ts). */
export interface Season { name: string; until: string; chapters: Chapter[] }
export const SEASON_LENGTH = 4;

/** Not Nina: the question mark is the clue. */
const FAKE = 'Nina, da torre de rádio?', SACI = 'O Saci', LOBISOMEM = 'Lobisomem', IARA = 'Iara', CURUPIRA = 'Curupira', CABRA = 'Cabra Cabriola', VAQUEIRO = 'Vaqueiro Misterioso', MAE = 'Mãe do Ouro', BOI = 'O Boi', FULO = 'Comadre Fulozinha', PISA = 'Pisadeira', ROMAO = 'Romãozinho', ALAMOA = 'Alamoa, a moça de luz', BARBA = 'Barba Ruiva, em alguma idade', HONORATO = 'Honorato, uma voz da noite', CANINANA = 'Maria Caninana, a irmã divertida', COBRA = 'Cobra Grande, a anfitriã', MATINTA = 'Matinta Perera', PAPAO = 'Bicho-Papão', MAPINGUARI = 'Mapinguari', CUCA = 'A Cuca', RATATOSK = 'Ratatosk, de Asgard', BARON = 'Barão Eclipse', MAROLA = 'Dona Marola, a pescadora mais velha do porto', TENAZ = 'Mestre Tenaz', BOTO = 'O Boto', BOITATA = 'O Boitatá', SERPENT = 'Jörmungandr, a Serpente do Mundo', COLD = 'Uma voz gelada';

const HEIMDALL = 'Heimdall, o vigia da ponte', THRYM = 'Thrym, o Rei do Gelo', IDUNA = 'Iduna, das maçãs', LOKI = 'Loki', NINA = 'Nina, da torre de rádio', HERMOD = 'Hermod, o mensageiro', NIDHOGG = 'Nidhogg, o Dragão Roedor', HRUNGNIR = 'Hrungnir, o Gigante de Pedra', HRYM = 'Hrym, o Capitão do Naglfar', SOL = 'Sól, a motorista do sol', SKOLL = 'Sköll, o Lobo que Alcançou o Sol', LOGI = 'Logi, o Fogo Comilão', ALVISS = 'Alvíss, o Sabe-Tudo', VELHA = 'Velha do Bosque de Ferro', SKRYMIR = 'Skrymir, o Dorminhoco', HUGI = 'Hugi, o Veloz', ELLI = 'Elli, a Vovó Campeã', UTGARDA = 'Utgarda-Loki', BRAGI = 'Bragi, o poeta', ANOES = 'Fjalar e Galar', BAUGI = 'Baugi, o Furador', GUNNLOD = 'Gunnlöð, a guardiã', MAES = 'As nove mães do Heimdall', RAN = 'Rán, a dona da rede', GARM = 'Garm, o cão da porta', NOTT = 'Nótt, a senhora de preto', SURT = 'Surt, o vigia do fogo', TREZE = 'Um senhor muito comum', CACULA = 'Uma vozinha no rádio', NOEL = 'Noel Malandro', LEPPALUDI = 'Leppalúði, o pai no sofá', GATO = 'O Gato do Natal', GRYLA = 'Grýla, a mãe dos treze', FILHA = 'A filha da Sól', HEL_LADY = 'Hel, a Senhora do Mundo de Baixo', HEL = 'Um bilhete com letra bonita';

// The whole season is planned in historia-asgard.md.
const ASGARD: Season[] = [
  {
    name: 'O Lobo Acordou', until: '2027-01-31', // the insignias began when this season was already out, so it has a month more
    chapters: [
      {
        name: 'O Ladrão da Trombeta', villain: 'thrym',
        about: 'A trombeta que avisa Asgard do perigo sumiu. O ladrão só devolve se ganhar uma noiva, e o casamento já tem data.',
        steps: [
          {
            kind: 'tour', goal: 'Dê uma volta por Asgard',
            before: [{ who: NINA, text: 'Krrr… alô? Herói? Ouvi um trovão enorme, e ele veio daí, de Asgard! Procure o Ratatosk, ele sabe de tudo… krrr…' }, 'Sei mesmo! Ratatosk, o esquilo mais rápido da Yggdrasil, ao seu dispor. Levo recados. E fofocas. Mais fofocas.', 'Siga os feixes brancos e dê uma volta pela ilha comigo!'],
            after: ['Bonita, a minha casa, não é? Mas você reparou no silêncio?', 'Todo dia, a esta hora, o Heimdall toca a Gjallarhorn, a trombeta que avisa do perigo. Hoje, nada!'],
          },
          {
            kind: 'guard', goal: 'Proteja a antena do Heimdall',
            before: [{ who: HEIMDALL, text: 'Roubaram a minha trombeta. Sem ela, ninguém ouve o inimigo chegar.' }, 'A Nina mandou uma antena de Porto Áureo. Com ela, o Heimdall escuta a ilha inteira.', 'Só que os Ferrões vieram atrás, pela ponte do arco-íris! Defenda a antena até ele achar o ladrão.'],
            after: [{ who: HEIMDALL, text: 'Ouço gelo rachando. Passos muito pesados. E alguém ensaiando… uma valsa?' }, 'Uma valsa? Ih! Eu conheço um gigante que está doido para se casar.'],
          },
          {
            kind: 'chase', goal: 'Pegue o mensageiro do gigante',
            before: ['Tem um mensageiro saindo com uma carta, e não sou eu! Que ofensa!', 'Alcance o feixe verde e pegue a carta antes que ele escape.'],
            after: ['Deixa eu ler… “Devolvo a trombeta quando me trouxerem uma noiva. Assinado: Thrym, rei dos gigantes de gelo.”', 'Ele já pôs até a coroa de flores! Tive uma ideia: quem vai a esse casamento é você.'],
          },
          {
            kind: 'thrym', goal: 'Vença o Thrym',
            before: [{ who: THRYM, text: 'Que entre a noiva! Tem bolo, tem música e tem eu, que sou lindo!' }, 'Procure o X azul-claro no mapa. Dizem que nada quebra o gelo do Thrym.', 'Mas ele é tão bravo e bate com tanta força que ainda vai acabar se machucando sozinho!'],
            after: [{ who: HEIMDALL, text: 'A Gjallarhorn voltou. Asgard ouve de novo. Obrigado, herói.' }, { who: THRYM, text: 'Buá! Eu só guardei! Quem pegou a trombeta foi um amigo meu, muito simpático, muito sorridente…' }, 'Um amigo simpático? Não gostei disso. E, herói… aquele trovão da Nina? Aqui o céu estava limpo.'],
          },
        ],
      },
      {
        name: 'As Maçãs de Iduna', villain: 'thjazi',
        about: 'Os deuses amanheceram de cabelo branco e com dor nas costas. As maçãs da juventude sumiram, e a dona delas também.',
        steps: [
          {
            kind: 'delivery', goal: 'Entregue as últimas maçãs',
            before: ['Socorro! Os deuses acordaram velhinhos! O Heimdall está procurando os óculos, e eles estão na testa dele!', 'Sem as maçãs de Iduna, ninguém aqui fica jovem. Só sobraram cinco. Pegue-as no feixe amarelo e pouse em cada telhado marcado.'],
            after: [{ who: HEIMDALL, text: 'Obrigado. Minhas costas agradecem. Meus olhos também: vi asas muito grandes levando Iduna para longe.' }, 'Asas grandes? Ai, ai, ai. Espero que não seja quem eu estou pensando.'],
          },
          {
            kind: 'swarm', goal: 'Espante o bando do ladrão',
            before: ['Os Ferrões que vieram do Porto arranjaram um chefe novo, e ele tem penas.', 'Vá até o feixe rosa e derrube as três ondas, antes que virem um bando de verdade!'],
            after: ['Foram embora! E olhe só o que caiu no meio deles: uma pena do tamanho de um barco.'],
          },
          {
            kind: 'race', goal: 'Siga as penas até o ninho',
            before: ['Tem um rastro de penas no ar, e o vento vai levar tudo embora. Corra! Pelo feixe azul-claro!'],
            after: ['Achamos o ninho! Lá dentro só tem uma casca de noz e um bilhete: “Volto para o jantar.”', 'Que estranho… o ninho fica no lugar mais gelado da ilha. Ele deve detestar calor.'],
          },
          {
            kind: 'thjazi', goal: 'Vença o Thjazi',
            before: ['É o Thjazi, a águia gigante! Ele transformou Iduna em noz para caber na garra.', { who: HEIMDALL, text: 'Acendi fogueiras para iluminar a noite. Fique por perto delas, herói. Aqui, o fogo é nosso amigo.' }, 'Procure o X roxo no mapa. E cuidado com a cabeça quando ele mergulhar!'],
            after: [{ who: IDUNA, text: 'Ufa! Você não imagina como é apertado dentro de uma noz. Maçã para todo mundo!' }, 'Iduna, quem levou você para fora dos muros?', { who: IDUNA, text: 'Ora, foi você, Ratatosk! Você me chamou para ver uma árvore nova.' }, 'Eu? Mas eu estava com o herói o tempo todo! Alguém está usando a minha cara!'],
          },
        ],
      },
      {
        name: 'O Homem de Mil Caras', villain: 'loki',
        about: 'Alguém em Asgard muda de rosto. Os amigos desconfiam uns dos outros, e agora o suspeito é você.',
        steps: [
          {
            kind: 'guard', goal: 'Defenda a antena e o seu nome',
            before: [{ who: HEIMDALL, text: 'Pare aí, herói. Ontem à noite vi você atacar a ponte Bifröst.' }, 'Impossível! Ontem à noite ele estava comigo, comendo nozes!', { who: HEIMDALL, text: 'Então prove. Defenda a antena mais uma vez, e eu vou olhar bem de perto.' }],
            after: [{ who: HEIMDALL, text: 'Enquanto você lutava aqui, vi outro você correndo na praia. Peço desculpas. Fomos enganados.' }, 'Dois heróis! Um é de verdade e o outro é… escorregadio!'],
          },
          {
            kind: 'chase', goal: 'Pegue o salmão de prata',
            before: ['O falso herói pulou no rio e virou um salmão. Um salmão de prata. Que voa!', 'Eu sei como isso soa. Só siga o feixe verde e não deixe o peixe escapar!'],
            after: ['Escapuliu das suas mãos, mas deixou cair uma chave. Ela abre uma sala que ninguém visita há mil anos.'],
          },
          {
            kind: 'heavy', goal: 'Abra a sala trancada',
            before: ['Tem um Couraçado guardando a porta da sala. O que será que ele esconde? Vá até o feixe laranja!'],
            after: ['A sala está vazia. No chão, só uma corrente grossa como um tronco. Partida ao meio.', { who: HEIMDALL, text: 'Então não era trovão o que a Nina ouviu. Era isto se quebrando.' }],
          },
          {
            kind: 'loki', goal: 'Desmascare o Loki',
            before: [{ who: LOKI, text: 'Bravo, bravo! Você é bem mais esperto do que os meus amigos Thrym e Thjazi.' }, 'É o Loki! Foi ele o tempo todo! Procure o X verde no mapa.', 'Ele vai usar a cara dos outros. Mas quem copia tudo copia até os defeitos!'],
            after: [{ who: LOKI, text: 'Chega, chega… Você quer a verdade? Pegaram o meu filho quando ele era só um filhote, e prenderam no escuro.' }, { who: LOKI, text: 'A trombeta e as maçãs foram para ninguém notar. Aquele trovão era a corrente dele. O Fenrir está solto.' }, 'Fe-Fe-Fenrir? O lobo? Eu acabei de me lembrar de um compromisso no alto da árvore!'],
          },
        ],
      },
      {
        name: 'A Fita Impossível', villain: 'fenrir',
        about: 'O lobo Fenrir está solto, e não existe corrente que o segure. Só uma fita feita de seis coisas impossíveis.',
        steps: [
          {
            kind: 'delivery', goal: 'Junte as seis coisas impossíveis',
            before: [{ who: HEIMDALL, text: 'Ferro nenhum prende o Fenrir. Só a Gleipnir, uma fita tecida pelos anões com seis coisas que não existem.' }, 'Eu decorei a lista! O barulho dos passos de um gato, a barba de uma mulher, a raiz de uma montanha…', '…a força de um urso medroso, o fôlego de um peixe e o cuspe de um pássaro. Está tudo nos telhados. Vá pelo feixe amarelo!'],
            after: ['Não acredito, você achou até o cuspe! Eca. Agora é com os anões.'],
          },
          {
            kind: 'guard', goal: 'Proteja a forja dos anões',
            before: ['Os anões estão tecendo, e o barulho chama a atenção. Pus a nossa antena de guarda na forja.', 'Fique por perto até eles darem o último nó!'],
            after: ['Está pronta! É fina como um fio de cabelo e macia como seda. Tem certeza de que isso segura um lobo?'],
          },
          {
            kind: 'swarm', goal: 'Afaste quem atendeu ao uivo',
            before: ['Auuuuu! Ouviu isso? Não fui eu! O uivo do Fenrir está chamando tudo o que voa.', 'Limpe o céu no feixe rosa, para ele ficar sozinho.'],
            after: [{ who: LOKI, text: 'Herói, espere. Ele não é mau. Só passou a vida inteira com medo. Não o machuque mais do que precisa.' }],
          },
          {
            kind: 'fenrir', goal: 'Acalme o Fenrir',
            before: [{ who: HEIMDALL, text: 'É agora. Toque de trombeta em Asgard inteira! O lobo é o X cor-de-rosa no mapa.' }, 'Força só deixa ele cansado. E, quando ele cansar, a fita está com você. Dê muitas voltas, como eu faço na árvore!'],
            after: ['Ele está encolhendo! Olhe o tamanho da pata! Olhe a orelhinha! É um filhote!', { who: LOKI, text: 'Fenrir… Deixem que eu cuido dele. Desta vez, sem corrente e sem mentira.' }, { who: HEIMDALL, text: 'Está bem, Loki. Mas eu fico de olho nos dois. Eu fico sempre de olho.' }, 'Asgard está a salvo, e eu tenho fofoca para mil anos! Obrigado, herói!', { who: NINA, text: 'Krrr… herói? É a Nina. O mar daqui do Porto está subindo. E tem uma coisa muito comprida se mexendo lá embaixo… krrr…' }],
          },
        ],
      },
    ],
  },
  { // planned in historia-asgard-2.md
    name: 'O Convite da Hel', until: '2027-03-07',
    chapters: [
      {
        name: 'O Dragão na Raiz', villain: 'nidhogg',
        about: 'As folhas da Yggdrasil estão caindo, e o Balder não acordou para o café. Alguma coisa rói a árvore por baixo, e não gostou nada dos recados que recebeu.',
        steps: [
          {
            kind: 'tour', goal: 'Descubra onde a árvore está doente',
            before: ['Herói! Caiu uma folha na minha cabeça. E outra. E mais quarenta! A Yggdrasil não perde folha desde que o mundo é mundo!', { who: HEIMDALL, text: 'E o Balder não acordou para o café. O Balder, que acorda até o sol. Chamamos, cantamos, e ele nem se mexe.' }, 'Uma coisa de cada vez! Siga os feixes brancos e olhe bem para os galhos.'],
            after: ['Você viu? Lá em cima está tudo verde. Embaixo está seco. A doença sobe de baixo para cima!', { who: HERMOD, text: 'Bom dia! Hermod, mensageiro dos deuses, com sua licença. Vim avisar que as folhas vão começar a cair. Cheguei tarde, não é?' }],
          },
          {
            kind: 'delivery', goal: 'Leve água da fonte à árvore',
            before: [{ who: HERMOD, text: 'Peço mil desculpas pelo atraso, meu cavalo tem oito patas e tropeça em todas. Mas trouxe água da fonte de Urd, que cura qualquer raiz.' }, 'A árvore se apoia nos telhados. Vá até o feixe amarelo e regue um por um, antes que a água esquente!'],
            after: ['Olhe, um brotinho! E… murchou. Ué.', 'Espere. Encoste o ouvido no chão. Croc, croc, croc. Tem alguém mastigando!'],
          },
          {
            kind: 'swarm', goal: 'Acalme quem ficou sem casa',
            before: ['Tudo o que morava nas folhas ficou sem casa, e pôs a culpa em quem? No herói! Vá até o feixe rosa e se defenda.'],
            after: [{ who: HEIMDALL, text: 'Ouço melhor agora. Alguma coisa comprida vem subindo pela raiz. E vem reclamando. Ratatosk, ela disse o seu nome.' }, 'O meu? Que coincidência! Deve ser outro Ratatosk. Existem tantos por aí…'],
          },
          {
            kind: 'nidhogg', goal: 'Enfrente o Nidhogg',
            before: ['Está bem, eu conto! No pé da árvore mora um dragão, o Nidhogg. Eu levo uns recadinhos lá do alto para ele. Uns desaforos. Coisa pouca. Há mil anos.', { who: NIDHOGG, text: 'MINHOCA! Mil anos roendo quieto no meu canto, e me chamam de MINHOCA! Quem foi?' }, { who: HERMOD, text: 'Com todo o respeito, herói: ele está no X laranja do mapa, e me parece do tipo que morde primeiro e pergunta depois.' }],
            after: [{ who: NIDHOGG, text: 'Ai, os meus dentes… Eu só roía a casca, juro! A casca cresce de novo. A luz que descia pela raiz não era minha.' }, { who: HEIMDALL, text: 'Que luz?' }, { who: NIDHOGG, text: 'A do Balder. Quentinha, dourada. A moça lá de baixo me pediu para abrir caminho. Pediu por favor. Ninguém nunca me pede por favor.' }, 'A moça lá de baixo? Ih… E, senhor Nidhogg, sobre a minhoca: desculpe. Fui eu que aumentei um pouquinho.', { who: HERMOD, text: 'Então a luz do Balder está no mundo da Hel. Alguém precisa descer até lá. Eu iria agora mesmo, mas perdi o mapa.' }],
          },
        ],
      },
      {
        name: 'O Coração de Pedra', villain: 'hrungnir',
        about: 'O caminho para o mundo de baixo passa pelo campo dos gigantes. O dono do campo não deixa ninguém passar sem um duelo, e jura que não sente nada.',
        steps: [
          {
            kind: 'race', goal: 'Aceite a corrida do gigante',
            before: [{ who: HERMOD, text: 'Achei o mapa! Estava dentro da minha bota. Para descer até a Hel, é preciso atravessar o campo dos gigantes.' }, { who: HRUNGNIR, text: 'NINGUÉM passa. Só se for mais rápido do que eu. E ninguém é mais rápido do que eu. Nem Odin!' }, 'Odin ganhou dele, faz mil anos. Ele não aceita até hoje. Siga os anéis azuis!'],
            after: [{ who: HRUNGNIR, text: 'Não valeu! Eu pisei numa flor e parei para pedir desculpas!' }, 'Pedir desculpas para uma flor? Você ouviu isso?'],
          },
          {
            kind: 'guard', goal: 'Proteja o posto do Heimdall',
            before: [{ who: HEIMDALL, text: 'Ele perdeu e não gostou. Mandou todo mundo que voa atacar o meu posto.' }, 'Se o posto cair, o Heimdall fica sem ouvir a Hel, e nós ficamos sem saber do Balder. Defenda a antena no feixe anil!'],
            after: [{ who: HEIMDALL, text: 'Obrigado. Agora silêncio, que estou ouvindo o gigante. Ele diz que não sente nada. Repetiu nove vezes. Quem não sente nada diz uma vez só.' }],
          },
          {
            kind: 'heavy', goal: 'Derrube a cópia dos gigantes',
            before: ['Os gigantes viram um Couraçado voando no Porto e quiseram um igual. Montaram sem o manual!', { who: HERMOD, text: 'Com licença, sobraram onze parafusos. Isso não me parece bom sinal. Está no feixe laranja, herói.' }],
            after: ['Caiu! E o Hrungnir viu tudo do alto do muro. Ele marcou o duelo para agora.', 'Escute, eu posso ter espalhado uma fofoca sobre você lá no campo. Uma pequenininha. Ele acreditou em cada palavra e não para de olhar para o chão.'],
          },
          {
            kind: 'hrungnir', goal: 'Vença o duelo com o Hrungnir',
            before: [{ who: HRUNGNIR, text: 'Trouxe o meu escudo. Era a porta da minha casa. Agora entra vento, mas EU NÃO SINTO.' }, 'Ele está no X cor de areia do mapa. Bater de frente naquela porta não vai adiantar. Pense no que ele teme, herói!'],
            after: [{ who: HRUNGNIR, text: 'É só um cisco. Um cisco grande. Nos dois olhos.' }, { who: HRUNGNIR, text: 'O Balder passava aqui toda manhã e dizia bom-dia. Ele era o único. Tragam ele de volta, e podem passar quantas vezes quiserem.' }, 'Oh, grandão… Bom dia! Pronto, agora somos dois.', { who: HRUNGNIR, text: 'Uma moça deixou isto para vocês. Pediu para eu não amassar.' }, { who: HEL, text: '“Prezados: se quiserem a luz de volta, venham buscar. Todos. Atenciosamente, H.”' }, { who: HERMOD, text: 'Que letra linda. E que frio nas costas. Repararam que ela escreveu “todos” duas vezes maior?' }],
          },
        ],
      },
      {
        name: 'O Navio de Unhas', villain: 'hrym',
        about: 'O rio do mundo de baixo congelou, e um navio enorme subiu por ele até Asgard. É todo feito de unhas cortadas, e o capitão tem uma lista de nomes.',
        steps: [
          {
            kind: 'delivery', goal: 'Leve tesourinhas para os telhados',
            before: ['UM NAVIO! De UNHAS! Cada unha comprida vira mais um pedaço dele! Ninguém aqui corta as unhas desde o verão!', { who: HERMOD, text: 'Eu cortei as minhas. Ontem. Só as da mão esquerda.' }, 'Leve estas tesourinhas de telhado em telhado, antes que o navio fique maior do que a cidade! Siga o feixe amarelo!'],
            after: ['Tec, tec, tec! Asgard inteira cortando as unhas. Que barulho lindo.', { who: HEIMDALL, text: 'Ouço outra coisa. Remos. Já estão no nevoeiro.' }],
          },
          {
            kind: 'guard', goal: 'Proteja o farol do Heimdall',
            before: [{ who: HEIMDALL, text: 'O navio procura a Bifröst no meio do nevoeiro. Enquanto o meu farol estiver aceso, eu vejo por onde ele anda.' }, 'E ele mandou gente para apagar o farol! O feixe anil mostra onde é. Corra!'],
            after: [{ who: HEIMDALL, text: 'O farol ficou de pé. E vi uma coisa estranha: os bancos do navio têm almofadas. Uma para cada um.' }, 'Almofadas? Num navio de guerra?'],
          },
          {
            kind: 'chase', goal: 'Alcance o mensageiro do navio',
            before: ['Um mensageiro do navio passou voando com um rolo de papel. É uma lista! Tem nomes nela!', { who: HERMOD, text: 'Uma lista de prisioneiros, aposto. Alcance ele, herói, e não o perca de vista. Ele sai do feixe verde-limão.' }],
            after: [{ who: HERMOD, text: 'Vamos ver… Odin, Thor, Loki, Balder. Eu também. E o seu nome, herói! Do lado de cada um está escrito: “confirmar presença”.' }, 'Prisioneiro confirma presença?'],
          },
          {
            kind: 'hrym', goal: 'Pare o Naglfar',
            before: [{ who: HRYM, text: 'Atenção, senhores passageiros! Embarque imediato! Todos os lugares são na janela!' }, 'Ele está no X marrom do mapa. Lixar aquele casco não adianta, cresce tudo de novo. Mas ninguém empurra um navio desse tamanho sozinho…'],
            after: [{ who: HRYM, text: 'Encalhei. Vou chegar atrasado outra vez. Ela já pôs a mesa, sabiam?' }, 'Que mesa? Isto não é um navio de guerra?', { who: HRYM, text: 'Guerra? Isto é a condução da festa! A senhora Hel convidou todo mundo. Eu venho buscar, e todo mundo sai correndo.' }, { who: HERMOD, text: 'Então a luz do Balder… era o convite. E nós fugimos.' }, 'Acho que devemos uma visita a ela, herói. E desta vez vamos pela porta da frente.'],
          },
        ],
      },
      {
        name: 'Uma Cadeira Vazia', villain: 'hel',
        about: 'No fim do caminho há um portão, e atrás dele uma mesa posta para cem pessoas. A comida esfriou, e ninguém está sentado.',
        steps: [
          {
            kind: 'race', goal: 'Desça atrás do Hermod',
            before: [{ who: HERMOD, text: 'O caminho para baixo é fácil. À esquerda, depois à esquerda de novo. Ou seria à direita? Já errei duas vezes.' }, 'Ele sumiu na neblina! Siga os anéis azuis, herói, antes que a gente perca o mensageiro também.'],
            after: [{ who: HERMOD, text: 'Chegamos! Eu sabia o tempo todo. Olhem só: uma mesa enorme, cem pratos, cem guardanapos dobrados em forma de cisne.' }, 'E ninguém sentado. Nem um farelo no chão. Que tristeza de festa.'],
          },
          {
            kind: 'tour', goal: 'Junte as lágrimas de Asgard',
            before: [{ who: HEL_LADY, text: 'Boa noite. A luz do Balder está comigo. Devolvo se todos sentirem falta dele. Todos. Tragam uma lágrima de cada canto.' }, 'Uma lágrima de cada canto? Asgard inteira está chorando desde segunda-feira! Voe pelos feixes brancos e recolha tudo.'],
            after: ['O ferreiro chorou. O padeiro chorou. O Thrym chorou em cima do bolo. Até o Hrungnir mandou um baldinho!', { who: HERMOD, text: 'Contei duas vezes. Falta uma. Adivinhem de quem.' }],
          },
          {
            kind: 'guard', goal: 'Proteja o rádio do Loki',
            before: [{ who: LOKI, text: 'Não me olhem assim. Eu não choro. E ela não vai querer falar comigo. Faz muito tempo que eu… bom, que eu não ligo.' }, 'Ela é filha dele, herói! O Loki vai tentar pelo rádio. Proteja a antena, no feixe anil, até ele criar coragem.'],
            after: [{ who: LOKI, text: 'Filha? Sou eu. Eu ia contar uma piada, mas… esqueci a piada.' }, { who: HEL_LADY, text: 'Todo mundo sempre tem uma desculpa. Eu não acredito em lágrima nenhuma. Venham dizer na minha frente.' }],
          },
          {
            kind: 'hel', goal: 'Vença a Hel',
            before: ['Ela está no X verde-água do mapa. Vá com cuidado e com educação.', { who: HERMOD, text: 'Reparem no rosto dela. Metade está brava. A outra metade… acho que está com saudade.' }],
            after: ['Olhem quem veio correndo! O Fenrir! Pulou direto no colo da irmã!', { who: LOKI, text: 'Filha, desculpe. Eu devia ter vindo antes. Não tem piada nenhuma. Eu só devia ter vindo.' }, 'Ele está… O Loki está chorando! É a última! É a última lágrima!', { who: HEL_LADY, text: 'Fiquem para o jantar. Eu esquento a sopa.' }, { who: HEIMDALL, text: 'Ouço um bocejo. E uma barriga roncando. O Balder acordou, e está perguntando se tem pão.' }, 'A mesa encheu! Cem lugares, e ainda faltou cadeira. A da Hel, agora, fica guardada em Asgard, para quando ela quiser.', { who: NINA, text: 'Krrr… herói? Desculpe estragar a festa. Os relógios daqui pararam. Todos, na mesma hora… krrr…' }],
          },
        ],
      },
    ],
  },
  // Planned in historia-asgard-3.md.
  {
    name: 'Uma Mordida no Sol', until: '2027-05-09',
    chapters: [
      {
        name: 'O Lobo que Alcançou', villain: 'skoll',
        about: 'O sol nasceu atrasado, torto e com um pedaço faltando. E um lobo enorme corre pelos telhados de Asgard, com soluço e a barriga acesa.',
        steps: [
          {
            kind: 'tour', goal: 'Veja onde o dia ficou escuro',
            before: ['Herói! Estou de cachecol! Eu tenho PELO e estou de cachecol! Olhe para o sol. Devagar, com cuidado. Está vendo? Falta um pedaço!', { who: SOL, text: 'Aqui é a Sól, eu dirijo o sol, não posso parar, tenho horário! Alguém me mordeu na curva! Vejam aí embaixo onde ficou escuro, por favor, obrigada, já passei!' }, 'Ela fala mais depressa que eu! Siga os feixes brancos e olhe a cidade lá de cima.'],
            after: ['O norte está no escuro, e tem gelo na minha noz preferida.', { who: HEIMDALL, text: 'Ouço patas. Quatro. Correndo nos telhados, sempre para o mesmo lado. E, de vez em quando… hic.' }],
          },
          {
            kind: 'delivery', goal: 'Leve cobertores aos telhados frios',
            before: [{ who: HEIMDALL, text: 'As casas do norte estão congelando. Não vou deixar meus vizinhos no frio.' }, 'Cobertor, lenha e chocolate quente! Está tudo no feixe amarelo, herói. O chocolate eu já provei. Duas vezes.'],
            after: ['Todo mundo de cobertor! Até o Thrym pediu um. Ele é feito de gelo, mas achou bonito.', { who: SOL, text: 'Eu vi, passei por cima, muito gentil! Uma faísca minha caiu por aí, alguém pegue antes que ela aprenda a dirigir!' }],
          },
          {
            kind: 'chase', goal: 'Alcance a faísca do sol',
            before: ['Uma faísca do sol, solta, e com pressa! Puxou a mãe. Vá até o feixe verde e alcance a danada antes que ela suma no mar!'],
            after: ['Pegou! Está quentinha. Posso guardar no bolso? Não tenho bolso.', { who: HEIMDALL, text: 'Repare para onde ela aponta. Ela quer voltar para o resto do pedaço. E o resto do pedaço está correndo.' }],
          },
          {
            kind: 'skoll', goal: 'Pare o Sköll',
            before: ['É o Sköll! O lobo que corre atrás do sol desde que o mundo é mundo! Ele alcançou! Ninguém tinha combinado nada para se ele alcançasse!', { who: SKOLL, text: 'Eu também não sei o que… hic… o que se faz agora! Continuo correndo, por garantia!' }, 'Ele está no X dourado do mapa. Se é que ele está em algum lugar por mais de um segundo.'],
            after: [{ who: SKOLL, text: 'Hic… HIC! Saiu! Ai, que alívio. Desculpe, dona Sól. Eu abri a boca de susto. A senhora parou, e a senhora nunca para!' }, { who: SOL, text: 'Eu parei por causa de Porto Áureo, foi UM dia, desculpas aceitas, cadê o meu pedaço?' }, 'Caiu ali, na pilha de lenha. Bem no meio da… da lenha. Herói? A lenha está rindo.'],
          },
        ],
      },
      {
        name: 'O Fogo que Come Tudo', villain: 'logi',
        about: 'A lenha criou pernas, guardanapo e muito apetite. Já comeu a serraria, dois bancos e uma placa de “não alimente o fogo”.',
        steps: [
          {
            kind: 'race', goal: 'Siga as migalhas quentes',
            before: ['A lenha levantou, pôs um guardanapo e saiu andando! Está provando as chaminés, uma por uma!', { who: LOGI, text: 'Hummm! Esta aqui tem gosto de sopa! E esta… mais sopa! Que bairro bom!' }, 'Ele deixa migalhas pegando fogo no caminho. Siga os anéis azuis antes que esfriem!'],
            after: ['Ele comeu a placa. A placa dizia “não alimente o fogo”.', { who: LOKI, text: 'Conheço esse guardanapo. É o Logi. Nós já… jantamos juntos.' }],
          },
          {
            kind: 'guard', goal: 'Proteja a despensa',
            before: [{ who: HEIMDALL, text: 'Ele virou para o lado de Valhalla. A despensa. Tem queijo de trezentos anos lá dentro.' }, 'E as minhas nozes! Todas as minhas nozes, herói! Defenda a porta, no feixe anil. É pessoal!'],
            after: ['Nenhuma noz a menos. Contei duas vezes. Está bem, três.', { who: LOKI, text: 'Ele me ganhou num concurso, sabiam? Eu comi toda a carne. Ele comeu a carne, os ossos e a travessa. Travessa não conta!' }],
          },
          {
            kind: 'heavy', goal: 'Desligue a máquina do lanche',
            before: [{ who: LOKI, text: 'Quero a revanche! Montei uma máquina que come por mim. É genial. Ela só… está comendo o telhado do vizinho.' }, 'A máquina do Loki saiu do controle. Que surpresa. Ela está no feixe laranja!'],
            after: [{ who: LOKI, text: 'Perdi de novo. Para uma torradeira.' }, 'O Fenrir está rindo de você. Eu não sabia que lobo ria.', { who: HEIMDALL, text: 'O Logi parou na praça. Está sentado, batendo os talheres. Ele quer o prato principal.' }],
          },
          {
            kind: 'logi', goal: 'Encare o Logi',
            before: [{ who: LOGI, text: 'Boa noite! Mesa para um. O que tem hoje? Raio? Míssil? Aceito os dois, com molho!' }, 'Os vizinhos já estão levando água para a praça. É o que se faz com fogo, não é? Ele está no X laranja do mapa!'],
            after: [{ who: LOGI, text: 'Desculpem, hic! Faz mil anos que ninguém me convida para comer. Eu exagerei. Devolvo os bancos.' }, { who: SOL, text: 'E o meu pedaço? Cadê o meu pedaço? Estou atrasada, estou atrasadíssima!' }, { who: LOGI, text: 'Ah, a brasa brilhante? Troquei por sobremesa. Com um senhor baixinho, de guarda-chuva. Ele fala muito.' }, 'De guarda-chuva? Mas não está chovendo.'],
          },
        ],
      },
      {
        name: 'O Anão que Sabia Tudo', villain: 'alviss',
        about: 'Alguém trancou o pedaço de sol numa lanterna de chumbo. O dono da lanterna tem resposta para tudo e nunca pede licença para dar.',
        steps: [
          {
            kind: 'delivery', goal: 'Devolva os livros atrasados',
            before: ['Achei a porta do anão! Ela fica embaixo da cidade, e tem um bilhete: “Só abro para quem devolver os livros da biblioteca.”', { who: HEIMDALL, text: 'Os livros estão atrasados há duzentos anos. Um deles é meu. Não quero falar sobre isso.' }, 'Estão todos no feixe amarelo, herói. Leve de telhado em telhado, e não dobre a pontinha da página!'],
            after: ['A porta abriu! Só um pouquinho. Saiu um dedo lá de dentro.', { who: ALVISS, text: 'Na verdade, não é uma porta. É um portal. E faltou um marcador de página. Vou anotar.' }],
          },
          {
            kind: 'swarm', goal: 'Espante as traças',
            before: ['Ele abriu a biblioteca, e saíram as traças! São do tamanho de Ferrões!', { who: ALVISS, text: 'Tecnicamente, são Ferrões que comeram a letra F da minha enciclopédia. Agora se chamam “errões”.' }, 'Que piada horrível. Gostei! Estão no feixe rosa!'],
            after: ['Chega de traça. E eu vi a lanterna, herói! Está em cima da pilha de livros, nas costas dele!', { who: SOL, text: 'Nas costas?! O MEU pedaço, num engradado?! Peguem logo, que já são… que horas são? Ninguém sabe que horas são!' }],
          },
          {
            kind: 'chase', goal: 'Alcance o ajudante',
            before: ['O ajudante do anão fugiu com a chave da lanterna! Está no feixe verde, e corre muito para quem mora num porão!'],
            after: ['Pegamos a chave! O ajudante até agradeceu. Disse que não aguenta mais nota de rodapé.', { who: HEIMDALL, text: 'Curioso. O anão atravessou a praça inteira, e só andou onde havia sombra.' }],
          },
          {
            kind: 'alviss', goal: 'Encare o Alvíss',
            before: [{ who: ALVISS, text: 'Um duelo? Na verdade, chama-se “divergência acadêmica”. Trouxe quarenta e oito argumentos. Sete são de capa dura.' }, 'Está no X lilás do mapa, embaixo daquele guarda-chuva. É de pedra, herói! Quem carrega um guarda-chuva de PEDRA num dia de sol?'],
            after: [{ who: ALVISS, text: 'Eu… não sei. Olhe só. Eu disse, e não caiu nada. Que alívio! Sentem, sentem, alguém quer perguntar alguma coisa?' }, 'Eu quero! Cadê a lanterna? Estava aí nas suas costas agora mesmo!', { who: ALVISS, text: 'Era uma encomenda. Uma senhora do Bosque de Ferro já tinha pago, e levou enquanto nós discutíamos. Ela disse que é a mãe do lobo.' }, { who: ALVISS, text: 'Tecnicamente, dos lobos.' }],
          },
        ],
      },
      {
        name: 'O Bosque de Ferro', villain: 'velha',
        about: 'A leste de tudo há um bosque onde as folhas fazem barulho de talher. Ali nunca bateu sol. No meio, uma senhora rega um vaso vazio.',
        steps: [
          {
            kind: 'race', goal: 'Alcance os cavalos do sol',
            before: [{ who: SOL, text: 'Minha filha pegou o carro! O carro do SOL! E está sem freio, porque o freio ficou no meu bolso!' }, 'Os cavalos dispararam para leste, herói! Siga os anéis azuis e alcance a menina antes que ela vire amanhã!'],
            after: [{ who: FILHA, text: 'Oi! Eu estava indo muito bem, tirando a parte de parar. Sabe o que eu vi lá embaixo? Um bosque todo cinza, e uma velhinha regando nada.' }, { who: SOL, text: 'O Bosque de Ferro? Ninguém passa por lá. Nem eu. Não está no caminho.' }],
          },
          {
            kind: 'guard', goal: 'Esconda a lua do Hati',
            before: ['O Hati, irmão do Sköll, ouviu dizer que o céu está servindo almoço. Ele quer a LUA!', { who: HEIMDALL, text: 'Eu a escondi atrás da minha luz. Ela é uma boa vizinha, e não faz barulho. Guardem o feixe anil até ele desistir.' }],
            after: ['Ele desistiu! Deitou a cabeça nas patas e ficou olhando para leste.', { who: HEIMDALL, text: 'Eu ouvi o que ele estava uivando. Era “mãe”.' }],
          },
          {
            kind: 'swarm', goal: 'Tire os Ferrões do bosque',
            before: ['Achei o Bosque de Ferro! As árvores puxaram a minha fivela, o meu cadarço e DUZENTOS Ferrões! Estão todos no feixe rosa, e furiosos!'],
            after: [{ who: VELHA, text: 'Quem está derrubando os meus passarinhos? Eu tinha dado nome para cada um.' }, 'Herói… ela está com a lanterna. E está falando com um vaso.'],
          },
          {
            kind: 'velha', goal: 'Encare a Velha do Bosque de Ferro',
            before: [{ who: VELHA, text: 'Eu paguei por ela. Uma vida inteira de colheres. Só peço uma tarde. Uma tarde de sol, e depois podem levar.' }, { who: SOL, text: 'É o MEU sol! Eu tenho horário! …Uma tarde? Para quê?' }, 'Ela está no X cinza-azulado do mapa. Cuidado com as agulhas, herói. A minha fivela ainda não voltou.'],
            after: [
              { who: VELHA, text: 'Eu só queria ver nascer uma flor. Uma. Aqui nunca bateu sol.' },
              { who: SOL, text: 'Nunca? …Nunca. Eu passo correndo há mil anos e nunca olhei para este lado. Meninos, PAREM O CARRO.' },
              'Ela parou! O sol PAROU, herói! Um minutinho só, em cima do bosque! E no vaso… olhe o vaso!',
              { who: FILHA, text: 'Mãe, o caminho podia ter uma curva a mais. Eu faço essa parte. Um dia por semana?' },
              'O pedaço voltou para o lugar! E os lobos chegaram, os dois. Viram o Fenrir filhote e chamaram ele de “pai”. Ele abanou o rabo e caiu sentado.',
              { who: NINA, text: 'Alô, Asgard? Aqui é a Nina, de Porto Áureo. Vocês perderam algum lobo? É que tem um uivando aqui no porto. E ele usa gravata.' },
            ],
          },
        ],
      },
    ],
  },
  // Planned in historia-asgard-4.md.
  {
    name: 'Os Jogos de Utgard', until: '2027-07-04',
    chapters: [
      {
        name: 'A Montanha que Roncava', villain: 'skrymir',
        about: 'Chegou uma carta do tamanho de uma porta: Asgard está convidada para os Jogos de Utgard. O prêmio é o trovão. E tem um gigante dormindo no meio da pista.',
        steps: [
          {
            kind: 'tour', goal: 'Abra a cerimônia dos jogos',
            before: ['BEEEM-VINDOS aos Jogos de Utgard! Quem fala é o Ratatosk, a voz do esporte! Placar: Asgard cinco, Utgard… não, espera, ainda não começou.', { who: LOKI, text: 'Eu sou o técnico. Tenho apito. E talvez eu tenha apostado o trovão, que nem é meu. Detalhes!' }, 'Olhe o céu, herói: relampeja, e não faz barulho nenhum! Passe pelos feixes brancos e abra a cerimônia.'],
            after: ['Que voo! Nota dez! Ninguém aplaudiu porque está todo mundo esperando o trovão. E ele não vem.', { who: HEIMDALL, text: 'Eu sou o juiz. Ouço a grama crescer. Hoje, ouvi alguém roncar em cima da nossa pista.' }],
          },
          {
            kind: 'race', goal: 'Corra a prova de aquecimento',
            before: ['Prova de aquecimento! Os anéis azuis vão balançar um pouco. É o ronco. Quando ele puxa o ar, até as bandeiras vão junto!', { who: LOKI, text: 'PRIIII! Joelhos altos! Eu não sei o que isso quer dizer, mas todo técnico fala.' }],
            after: ['Asgard MARCA! Um a zero! Ou um a um. O placar é uma pedra, e eu perdi o giz.', { who: LOGI, text: 'Eu já joguei em Utgard. Eu avisei que não era só um concurso. Tem alguma coisa errada com esse povo. E a comida é de mentira!' }],
          },
          {
            kind: 'delivery', goal: 'Leve o lanche dos atletas',
            before: ['Pausa para o lanche! A cesta do gigante está amarrada com um nó impossível, então o Logi cozinhou para todo mundo.', 'Está tudo no feixe amarelo. Vá logo, antes que ele mesmo coma!'],
            after: ['Entregue! Ah, e um aviso: mudei de casa. Achei uma cabana vermelha, quentinha, com cinco quartos. Um deles é meio apertado, tem formato de dedão.', { who: HEIMDALL, text: 'Ratatosk. Isso é a luva dele.' }],
          },
          {
            kind: 'skrymir', goal: 'Acorde o porteiro dos jogos',
            before: ['Sem o porteiro acordado, ninguém carimba os ingressos, e os jogos não começam! Ele está no X azul-claro do mapa.', { who: LOKI, text: 'Já gritei, já apitei, já bati três vezes na testa dele. Ele disse “caiu uma folha” e me cobriu com um cobertor.' }, { who: SKRYMIR, text: 'Zzz… quem foi que… zzz… deixou a cama bamba… zzz…' }],
            after: [{ who: SKRYMIR, text: 'Bom dia! Dormi como uma pedra. As três folhas que caíram ontem fizeram um ventinho bom.' }, 'ACORDOU! Os ingressos estão carimbados! Que comecem os jogos! Placar: Asgard sete, Utgard terça-feira!', { who: SKRYMIR, text: 'Vou dar um conselho, porque você foi gentil. Cuidado com o rapazinho da corrida. Ele chega antes de sair.' }],
          },
        ],
      },
      {
        name: 'Mais Rápido que a Ideia', villain: 'hugi',
        about: 'Primeira prova: a corrida. Um rapazinho de tênis com asas acaba as frases dos outros e já está na linha de chegada, bocejando.',
        steps: [
          {
            kind: 'chase', goal: 'Recupere o bastão do revezamento',
            before: ['Começa a prova de revezamento! E começa mal! O bastão fugiu com um mensageiro! Ele está no feixe verde!', { who: LOKI, text: 'PRIIII! Falta! É falta? Heimdall, isso é falta?' }, { who: HEIMDALL, text: 'É furto.' }],
            after: ['Bastão recuperado! Placar: Asgard nove, Utgard… quem é aquele menino que já está no pódio?', { who: HUGI, text: 'Oi. Tchau. Parabéns pelo segundo lugar de amanhã.' }],
          },
          {
            kind: 'race', goal: 'Corra a classificatória',
            before: ['Classificatória! Os anéis azuis já estão no ar. O recorde da pista é do Hugi. O tempo dele é… zero. ZERO?!', { who: HUGI, text: 'Eu ia fazer menos, mas o relógio não deixa.' }],
            after: ['Classificado! Que tempo! O Hugi assistiu da linha de chegada. E da largada. Ao mesmo tempo!', { who: LOGI, text: 'Comigo foi igual. Eu comi tudo, até o osso, e o juiz de Utgard disse que o placar já estava pronto. Pronto ANTES!' }],
          },
          {
            kind: 'swarm', goal: 'Tire a torcida da pista',
            before: ['Invasão de campo! A torcida de Utgard entrou na pista, no feixe rosa. São uns drones de cachecol. Tire todos dali!'],
            after: ['Pista limpa! Asgard doze, torcida zero!', { who: HEIMDALL, text: 'Uma coisa me incomoda. Ouço tudo o que respira. Aquele menino não respira.' }],
          },
          {
            kind: 'hugi', goal: 'Vença a final com o Hugi',
            before: ['É A FINAL! Dos cem metros! E dos mil! E de ontem! O Hugi está no X azul do mapa. Já está em todos os lugares, mas ali também.', { who: HUGI, text: 'Você vai perguntar como se ganha de mim. Não se ganha. Próxima pergunta.' }, { who: LOKI, text: 'Conselho de técnico: se você não ganha dele correndo, então… não sei. Eu só tenho o apito.' }],
            after: [{ who: HUGI, text: 'Espera. Espera! Eu nunca… disse… “espera”… antes.' }, 'OURO PARA ASGARD! Ele está sem fôlego! O menino que não respira está sem fôlego!', { who: HUGI, text: 'Eu sou só uma ideia. E a ideia… não foi minha. Epa. Falei antes de pensar. Isso também é novo.' }, { who: HEIMDALL, text: 'Uma ideia. De quem?' }],
          },
        ],
      },
      {
        name: 'A Avó Invencível', villain: 'elli',
        about: 'Segunda prova: a luta. A campeã é uma senhora de óculos e bengala, que venceu todos os que já viveram, sem raiva de nenhum.',
        steps: [
          {
            kind: 'delivery', goal: 'Leve as almofadas para a plateia',
            before: ['Prova de luta! Lotação esgotada! Só que a campeã parou tudo, porque os bancos são duros e o público vai ficar com dor nas costas.', { who: ELLI, text: 'Levem umas almofadas para eles, meus queridos. Eu espero. Eu sempre espero.' }],
            after: ['Todo mundo sentado e confortável! Placar: Asgard treze, almofadas quarenta!', { who: LOKI, text: 'Uma velhinha? A lutadora é uma VELHINHA? PRIIII! Esta já está no papo.' }, { who: LOGI, text: 'Loki. Eu queimo florestas. E daquela senhora eu tenho medo.' }],
          },
          {
            kind: 'guard', goal: 'Proteja a escuta do Heimdall',
            before: [{ who: HEIMDALL, text: 'O rei de Utgard cochicha durante as provas. Quero ouvir o que é. Preciso que ninguém chegue perto da antena, no feixe anil.' }],
            after: [{ who: HEIMDALL, text: 'Ouvi. Ele disse: “Ainda bem que eles não perceberam.” E depois disse: “Miau.”' }, 'Miau?'],
          },
          {
            kind: 'heavy', goal: 'Passe pelo segurança dos jogos',
            before: ['Fui perguntar para a organização o que era aquele “miau”, e um Couraçado de crachá me expulsou! EU! A IMPRENSA! Ele está no feixe laranja!'],
            after: ['A imprensa é livre! E o crachá dele dizia “pergunte ao rei”. O rei de quem ninguém viu a cara, reparou?', { who: ELLI, text: 'Já terminaram, meus queridos? Eu trouxe chá.' }],
          },
          {
            kind: 'elli', goal: 'Lute com a Vovó Campeã',
            before: ['Ela está no X rosa do mapa. Um metro e meio de altura! Cinturão de campeã! Nove mil lutas, nove mil vitórias!', { who: ELLI, text: 'Não fique nervoso, meu bem. Todo mundo luta comigo. A maioria sai correndo, e eu vou atrás, sem pressa.' }, { who: HEIMDALL, text: 'Herói, uma coisa. Eu ouço o coração de quem luta com ela. Os que se cansam são os que fogem.' }],
            after: [{ who: ELLI, text: 'Ah, que luta gostosa! Fique com a medalha. Não porque você ganhou, viu? Porque você não teve pressa.' }, 'Placar: Asgard uma medalha, Utgard uma medalha, todo mundo um abraço! Eu estou chorando! É suor!', { who: LOKI, text: 'Ela me deu um cachecol. Tem o meu nome. Ela já tinha feito.' }, { who: ELLI, text: 'Quer um conselho de velha? Desconfie do gato.' }],
          },
        ],
      },
      {
        name: 'O Rei que Trapaceava', villain: 'utgarda',
        about: 'A final é no castelo do rei, que muda de lugar cada vez que se pisca. As regras também. Só um gato cinza parece entender tudo.',
        steps: [
          {
            kind: 'tour', goal: 'Encontre o castelo de Utgard',
            before: ['Última prova! É no castelo do rei! Que fica ali. Não, ali. Eu pisquei, e ele mudou de lugar!', { who: HEIMDALL, text: 'Não ouço passos dentro dele. Nem portas. Ouço uma lona batendo no vento. Vá pelos feixes brancos e olhe de perto.' }],
            after: ['Achou? É pintado? O castelo é PINTADO?!', { who: LOGI, text: 'A comida também era. Eu comi um frango de gesso inteiro. Achei meio seco.' }],
          },
          {
            kind: 'swarm', goal: 'Enfrente o exército de cartolina',
            before: ['O rei mandou o exército, no feixe rosa! Uma parte é de cartolina! A outra não! Eu não sei qual é qual!', { who: LOKI, text: 'Trapacear nos jogos, que coisa feia. Eu? Eu nunca. Quase nunca. Com ESSE nome, ainda por cima! Não somos parentes!' }],
            after: ['Exército vencido! Placar: Asgard mil, cartolina zero! E sabe quem assistia, sentadinho no meio da pista? Um gato. Lambendo a pata.', { who: ELLI, text: 'Ah, ele vai a todas as lutas, meu bem. Nunca pagou ingresso.' }],
          },
          {
            kind: 'guard', goal: 'Mantenha acesa a luz do Heimdall',
            before: [{ who: HEIMDALL, text: 'Vou acender a luz da ponte, no feixe anil. Ela desmancha disfarces. Preciso de um minuto sem que ninguém a apague.' }],
            after: [{ who: HEIMDALL, text: 'Vejo o Hugi: é um pensamento. Vejo a Elli: é a velhice. Vejo o fogo no Logi, isso eu já sabia. E no trono… não vejo ninguém.' }, 'NINGUÉM? Então com quem a gente está jogando?!'],
          },
          {
            kind: 'utgarda', goal: 'Vença a última prova',
            before: [{ who: UTGARDA, text: 'Bem-vindos à final! Regra um: eu ganho. Regra dois: leia a regra um.' }, 'Ele está no X vermelho do mapa! É ENORME! Tem uma coroa! Tem uma cortina! Tem um gato! Não, o gato é da plateia.', { who: ELLI, text: 'Lembra o que a vovó disse, meu bem?' }],
            after: [{ who: UTGARDA, text: 'Está bem. Era tudo de mentira. Sabem as três folhas do Skrymir? Vocês abriram três vales na minha terra. Eu tive medo. E quem tem medo inventa regra.' }, { who: LOKI, text: 'Eu aceito as desculpas em nome de todos, e gostaria de dizer, neste momento solene, que o trovão—' }, 'BRRRRRUUUMMM!!! O TROVÃO VOLTOU! Todo de uma vez! No meio do discurso! O castelo sumiu, e sobrou só um campo enorme!', { who: ELLI, text: 'Um campo? Então vamos jogar bola. Eu fico no gol.' }, 'Placar final: ninguém contou! Ninguém quis contar! E o rei está rindo, herói. Está perdendo de seis e está rindo.', { who: 'Dona Marola, de Porto Áureo', text: 'Um cartão-postal para vocês! Aqui, tudo pronto para a festa: bandeirinha, milho, fogueira. Só falta o Boi. Falta mesmo: ele sumiu.' }],
          },
        ],
      },
    ],
  },
  // Planned in historia-asgard-5.md.
  {
    name: 'O Mel das Palavras', until: '2027-09-05',
    chapters: [
      {
        name: 'Frase pela Metade', villain: 'anoes',
        about: 'Asgard quis responder ao Porto com um poema, e não saiu nenhum. As palavras bonitas sumiram no meio da frase. Dois irmãos vendem algumas, em vidrinhos.',
        steps: [
          {
            kind: 'tour', goal: 'Descubra onde ficou a última frase',
            before: [{ who: NINA, text: 'Asgard? Vocês ouviram? A Dona Marola esqueceu a fala, inventou outra, e o Porto inteiro aplaudiu! Agora é a vez de vocês. Mandem um poema!' }, 'Um poema! É comigo! “Ó, Porto, tão bonito, tão…” Tão… Ué. A palavra estava aqui agora mesmo. Alguém mexeu?', { who: BRAGI, text: 'Bom dia! Dormi como uma pedra. Eu sou o Bragi, o poeta de Asgard. Vou ajudar no que puder.' }, 'Que frase boa! Passe pelos feixes brancos, herói, e veja onde a cidade parou de falar.'],
            after: [{ who: HEIMDALL, text: 'Ouço a cidade inteira parar no meio da frase. Todos no mesmo instante. Alguém levou o mel das palavras.' }, 'O MEL! Só sobrou uma gota, no chão. Eu lambi. Não me olhe assim! Era só uma gota. Era a dos… maus poetas. E desde então, que aflição, eu falo assim: com… macarrão?'],
          },
          {
            kind: 'delivery', goal: 'Entregue vidrinhos de bom-dia',
            before: ['Tem telhado calado, tem vizinho emburrado! Leve um vidrinho de “bom dia” a cada… cada… quiabo!', { who: IDUNA, text: 'Estão no feixe amarelo. Comprei de dois irmãos muito esquisitos. “Obrigado” custa duas moedas. “Desculpe” está em falta.' }],
            after: ['Já dizem “bom dia”, já dizem “até mais”! Só não dizem “desculpe”: faltou no… no… cais!', { who: LOKI, text: 'Como crítico de poesia, dou nota dois. Um pelo esforço, outro pelo cais.' }],
          },
          {
            kind: 'chase', goal: 'Recupere a receita do mel',
            before: ['Um mensageiro fugiu com a receita! Siga o feixe verde, depressa, seja… seja… atleta!', { who: BRAGI, text: 'Cuidado com o rapazinho. Ele chega antes de sair.' }, 'Que lindo! Parece que eu já ouvi! Deve ser porque é bom, ou porque… porque… caqui.'],
            after: ['Aqui está! “Mel, um pote de lua, três de paciência.” E duas assinaturas, com muita… muita… fluência!', { who: HEIMDALL, text: 'Fjalar e Galar. São os donos da loja. E só vendem o que sobrou nas colheres.' }],
          },
          {
            kind: 'anoes', goal: 'Tenha uma conversa com os irmãos',
            before: ['Os irmãos estão no X amarelo-limão! Um começa a briga, o outro… vende o pão!', { who: ANOES, text: 'A gente nunca briga. —A gente sempre briga! —Só que nunca com… —…o outro!' }, { who: LOKI, text: 'Eu tentei conversar com eles. Fiquei bem no meio. Não recomendo. Ou recomendo muito, depende da pressa.' }],
            after: [{ who: ANOES, text: 'Os potes grandes? Um gigante… —…levou! —Pagou adiantado, com um… com um… —Bilhete! —Isso! Rimado!' }, { who: IDUNA, text: 'Rimado? Em Asgard só uma pessoa rima de verdade. E o Bragi não escreve nada desde o inverno.' }, { who: BRAGI, text: 'Eu… sei o nome de tudo, em todas as línguas. Só não me pergunte que horas são.' }, 'Que resposta profunda! Que resposta de artista! O gigante tem uma broca. Já temos uma… lagartixa!'],
          },
        ],
      },
      {
        name: 'O Gigante da Broca', villain: 'baugi',
        about: 'Os potes grandes foram parar dentro de uma montanha, e alguém precisou abrir o buraco. Ele tem uma broca no lugar do chapéu e mede tudo duas vezes.',
        steps: [
          {
            kind: 'race', goal: 'Siga o túnel pelos respiros',
            before: ['Um gigante com broca, que grande perigo! Ele levou o mel e deixou um… um… umbigo!', { who: HEIMDALL, text: 'É um respiro. Ele furou a cidade por baixo e deixou uma fila de buracos. Siga os anéis azuis, por cima.' }, { who: BRAGI, text: 'Parece fácil. Tudo parece fácil visto da torre.' }],
            after: ['O túnel vai reto, depois faz um laço, depois volta e passa debaixo do… do… palhaço!', { who: LOKI, text: 'Ele cavou em círculo. Duas vezes. Ou é um gênio, ou não sabe usar a régua.' }],
          },
          {
            kind: 'heavy', goal: 'Desligue a máquina que fura sozinha',
            before: ['A máquina dele ficou ligada e está furando a… a… salada!', { who: IDUNA, text: 'Está furando a praça, Ratatosk. É o Couraçado, no feixe laranja. Desliguem antes que chegue ao pomar!' }],
            after: [{ who: IDUNA, text: 'Obrigada. O Bragi nem levantou da cadeira com o barulho. Ele diz que está escrevendo. A folha está em branco desde o inverno.' }, { who: BRAGI, text: 'Já terminaram, meus queridos?' }, { who: LOKI, text: 'Engraçado. A vovó Elli falava igualzinho.' }],
          },
          {
            kind: 'guard', goal: 'Proteja a escuta do Heimdall',
            before: [{ who: HEIMDALL, text: 'Eu quase ouço onde o mel está. Preciso de silêncio no posto, no feixe anil. Afaste tudo o que zumbe.' }, 'Silêncio total! Boca fechada! Eu nem respiro! Eu não falo… goiabada!'],
            after: [{ who: HEIMDALL, text: 'Ouvi. Dentro da montanha, alguém canta. E mais perto, muito mais perto, alguém amassa papel. Vamos por partes.' }, { who: LOKI, text: 'Quando ele diz “por partes”, é porque não quer dizer uma das partes.' }],
          },
          {
            kind: 'baugi', goal: 'Pare a broca do Baugi',
            before: ['O dono da broca está no X azul-petróleo! Vá com cuidado, senão você vira… repolho!', { who: BAUGI, text: 'Não me atrapalhe! O serviço tem de sair redondo. Tudo meu sai redondo. Até quando era para sair reto.' }, { who: LOKI, text: 'Já montou um móvel, herói? Sempre sobra um parafuso. E sempre alguém vira para o lado errado.' }],
            after: [{ who: BAUGI, text: 'Eu só fiz o buraco. Quem guarda o mel lá dentro é a minha sobrinha. Ela canta. Bonito, até. Ninguém nunca respondeu.' }, { who: BAUGI, text: 'Quem encomendou? Um senhor de barba. Pagou com um bilhete. Rimava, mas era uma rima velha.' }, { who: BRAGI, text: 'Não me pergunte que horas são.' }, 'Ninguém perguntou! Mas que voz de veludo! Vamos à montanha, buscar o… canudo!'],
          },
        ],
      },
      {
        name: 'A Guardiã dos Três Potes', villain: 'gunnlod',
        about: 'Dentro da montanha oca mora uma giganta que nunca quebrou uma promessa. Os três potes flutuam em volta dela, e ela canta para eles todos os dias.',
        steps: [
          {
            kind: 'delivery', goal: 'Junte notícias para a guardiã',
            before: ['A guardiã só recebe quem traz novidade! Então vamos juntar, por toda a… a… metade!', { who: HEIMDALL, text: 'Uma notícia em cada telhado, no feixe amarelo. Ela não sai da montanha há muitos invernos. Vai querer saber de tudo.' }, { who: BRAGI, text: 'Diga a ela que a grama cresceu.' }],
            after: ['Nasceu um bezerro! Consertaram a ponte! E o Loki lavou a louça, que grande… rinoceronte!', { who: LOKI, text: 'Foi uma vez. Uma xícara.' }],
          },
          {
            kind: 'swarm', goal: 'Espante o que tem ferrão',
            before: ['O cheiro do mel atraiu cada zumbido! Tem ferrão, tem Ferrão, tem… tem… vestido!', { who: IDUNA, text: 'Estão no feixe rosa, em volta da montanha. O Bragi disse para ninguém ir lá. Ele nunca diz nada tão depressa.' }],
            after: [{ who: HEIMDALL, text: 'Espalharam-se. Engraçado. Tanto ferrão, tanto cheiro de mel, e nenhum pousou nos potes.' }, { who: LOKI, text: 'Abelha não perde tempo com pote vazio. Eu não disse nada. Só pensei alto.' }],
          },
          {
            kind: 'race', goal: 'Leve o eco de volta à montanha',
            before: ['O eco da montanha fugiu e se perdeu! Eu grito “olá” e quem responde… sou… pneu!', { who: HEIMDALL, text: 'Ele está preso nos anéis azuis. Passe por todos, sem parar, e ele vai atrás de você.' }],
            after: ['Olá! …Olá! …Olá! Voltou! Agora a montanha repete tudo, igualzinho, sem mudar um… um… camarão!', { who: IDUNA, text: 'Repete tudo, igualzinho… Conheço alguém assim.' }],
          },
          {
            kind: 'gunnlod', goal: 'Fale com a guardiã dos potes',
            before: ['A guardiã está no X cor de mel queimado! Seja gentil, seja… seja… telhado!', { who: GUNNLOD, text: 'Boa tarde. Ou bom dia? Aqui dentro não dá para saber. Eu canto e depois fico quieta. É para respirar.' }, { who: IDUNA, text: 'Herói, o meu marido também fala muito e escuta pouco. Não faça como ele.' }],
            after: [{ who: GUNNLOD, text: 'Pode levar, você mereceu… Estão vazios. Os três! Lambidos! E tem um bilhete rimado em cada um.' }, { who: GUNNLOD, text: 'Ele disse que ia devolver. Era um senhor de barba, muito educado. Com uma harpa.' }, { who: IDUNA, text: 'Com uma harpa. Bragi? …Bragi, você está ouvindo?' }, { who: HEIMDALL, text: 'Está. Ouço a respiração dele. É a primeira vez, desde o primeiro dia, que ele não diz nada.' }],
          },
        ],
      },
      {
        name: 'A Folha em Branco', villain: 'bragi',
        about: 'Um senhor de barba, muito educado, com uma harpa. A Iduna já entendeu. O Heimdall ouviu desde o começo. Falta alguém perguntar por quê.',
        steps: [
          {
            kind: 'guard', goal: 'Proteja a conversa da Iduna',
            before: [{ who: IDUNA, text: 'Vou falar com o meu marido pelo rádio, no feixe anil. Não deixe ninguém interromper. Bragi? Sou eu. Volte para casa.' }, { who: BRAGI, text: 'Já terminaram, meus queridos?' }, { who: IDUNA, text: 'Isso é da Elli. Quero ouvir uma frase sua.' }],
            after: [{ who: BRAGI, text: '…' }, { who: BRAGI, text: 'Eu não tenho.' }, { who: IDUNA, text: 'Essa era sua. Foi a primeira em cem anos.' }, { who: HEIMDALL, text: 'Eu ouvi tudo desde o começo. O papel amassado, a harpa parada. Devia ter contado. Fiquei com pena, e pena não ajuda ninguém.' }],
          },
          {
            kind: 'chase', goal: 'Alcance a folha em branco',
            before: ['A folha dele voou pela janela! Siga o feixe verde, depressa, seja… seja… canela!', { who: BRAGI, text: 'Caiu uma folha.' }, { who: LOKI, text: 'Essa é do Skrymir. Mas serve.' }],
            after: ['Peguei! Está em branco. Dos dois lados. Tem só uma mancha, bem no cantinho. Parece uma… lagriminha.', { who: LOKI, text: 'Rimou. Pela primeira vez rimou direito, e eu preferia que não tivesse.' }],
          },
          {
            kind: 'swarm', goal: 'Recolha os rascunhos',
            before: ['Os rascunhos amassados criaram asa e saíram voando! São cem anos de papel, tem até… até… morango!', { who: IDUNA, text: 'Estão no feixe rosa. Com jeito, herói. Cada um deles é uma história que ele não teve coragem de terminar.' }],
            after: [{ who: IDUNA, text: 'Li alguns. São horríveis. “Ó lua, que é redonda, e…” E para aí. Mas são dele!' }, { who: LOKI, text: 'Horríveis? Quão horríveis? Pergunto como crítico. Estou muito interessado.' }],
          },
          {
            kind: 'bragi', goal: 'Conte uma nova para o Bragi',
            before: [{ who: BRAGI, text: 'Eu sei o nome de tudo, em todas as línguas. Sei todas as histórias que já contaram. E não tenho nenhuma.' }, { who: GUNNLOD, text: 'Ele está no X cor de papel. Não estou zangada. Eu também achava que ninguém ia responder.' }, 'Herói, não leve a mesma piada duas vezes! Ele conhece todas! Ele conhece até… até… rabanetes!'],
            after: [{ who: LOKI, text: 'Bragi, quero a sua pior poesia. A pior de todas. Agora, sem pensar.' }, { who: BRAGI, text: '“Ó Asgard do meu coração… que saudade me dá… macarrão.”' }, 'É A COISA MAIS LINDA QUE EU JÁ OUVI! Eu não estou chorando! É… é… é choro mesmo.', { who: IDUNA, text: 'O mel volta para os potes, e os potes ficam na praça, abertos. Cada um serve o seu.' }, { who: GUNNLOD, text: 'Eu cantei hoje, na mesma hora. E a cidade inteira respondeu.' }, { who: NINA, text: 'Recebemos o poema! O Porto inteiro está recitando o macarrão. …Herói? O Saci passou aqui agora. Andando. Devagar. Sem fazer uma piada. Ele perdeu o gorro.' }],
          },
        ],
      },
    ],
  },
  // Planned in historia-asgard-6.md.
  {
    name: 'A Vez do Vigia', until: '2027-11-07',
    chapters: [
      {
        name: 'Cai na Rede', villain: 'ran',
        about: 'Falta uma cor na ponte do arco-íris, e o Heimdall não sabe dizer desde quando. No mar, uma senhora muito elegante guarda tudo o que cai na água.',
        steps: [
          {
            kind: 'tour', goal: 'Conte as cores da ponte',
            before: [{ who: HEIMDALL, text: 'Laranja, amarelo, verde… Contei três vezes, e agora sete. Falta o vermelho. Olhe a ponte de todos os lados, pelos feixes brancos. Eu estou ótimo. Só me sentei um pouquinho.' }, 'O vigia SENTOU? Eu nunca vi esse homem sentado! Vou começar já uma lista de suspeitos!'],
            after: ['De todos os lados a mesma coisa: no lugar do vermelho, um buraco escuro! A lista já tem duzentos nomes. O meu está riscado. Fui eu que risquei.', { who: HEIMDALL, text: 'Não vi ninguém passar. Eu, que vejo tudo. Deve ser cansaço. Quer dizer: deve ser neblina.' }],
          },
          {
            kind: 'race', goal: 'Siga as nove ondas',
            before: [{ who: MAES, text: '“Heimdall!” “Comeu?” “Dormiu?” “Levou casaco?” Somos nós, meu filho! As suas mães! Todas as nove!' }, { who: HEIMDALL, text: 'Mãe. Mães. Estou no rádio. Está todo mundo ouvindo.' }, 'NOVE mães! E são ondas do mar! Siga as ondas, herói, pelos anéis azuis. Elas sabem de uma coisa.'],
            after: [{ who: MAES, text: '“Tudo o que cai no mar…” “…fica com a nossa mãe.” “Pergunte a ela!” “E você, herói, está magrinho.”' }, { who: HEIMDALL, text: 'A minha avó. Não. Por favor. Ela vai perguntar por que eu não telefono.' }],
          },
          {
            kind: 'heavy', goal: 'Solte o Couraçado da rede',
            before: ['Tem um Couraçado se debatendo no feixe laranja! Está todo enrolado em corda e não gostou nem um pouco!', { who: MAES, text: '“É a rede da mamãe.” “Ela pesca de tudo.” “Uma vez pescou uma ilha.”' }],
            after: ['Soltou! E olhe a corda, herói: cada nó é perfeito, todos iguaizinhos! Tem até etiqueta: “Couraçado, um. Dono: não apareceu.”', { who: LOKI, text: 'Eu já pedi essa rede emprestada. Devolvi igualzinha. Quase.' }],
          },
          {
            kind: 'ran', goal: 'Fale com a dona da rede',
            before: [{ who: RAN, text: 'Vermelho? Meu bem, eu guardo o que cai. Entre na fila, atrás do guarda-chuva.' }, { who: HEIMDALL, text: 'Ela está no X cor de água do mapa. Seja educado. E não diga que fui eu que mandei.' }, 'Ela disse que NUNCA um peixe escapou! Se bem que, se tivesse escapado, ela não ia contar.'],
            after: [{ who: RAN, text: 'Vermelho eu não pesquei. Mas vi um peito todo vermelho, lá embaixo, na porta da Hel. Grande. Peludo. Com cara de culpado.' }, { who: RAN, text: 'E o meu neto? Está aí? Já dormiu?' }, { who: HEIMDALL, text: 'Oi, vó. Eu… durmo depois.' }, 'Peludo e culpado! Vou anotar! …Heimdall? Por que você está anotando na mesa? O papel está do outro lado.'],
          },
        ],
      },
      {
        name: 'O Peito Vermelho', villain: 'garm',
        about: 'Na porta da Hel mora o maior cachorro do mundo. Está com o peito todo vermelho e com cara de culpado. Ele diz que não foi ele. Quer dizer: ele diz “au”.',
        steps: [
          {
            kind: 'delivery', goal: 'Leve os petiscos às visitas',
            before: [{ who: HEL_LADY, text: 'O Garm não deixa mais ninguém entrar. Nem quem mora aqui. Leve estes petiscos às visitas que ele espantou, no feixe amarelo. Diga que é a casa que oferece.' }, 'Eu fui uma das visitas! Ele latiu, eu subi na árvore, e a árvore era o Yggdrasil. Subi MUITO.'],
            after: [{ who: HEL_LADY, text: 'Obrigada. Ele está agitado desde que sumiu um pote da despensa. Não vou acusar ninguém. Mas ele não me olha nos olhos.' }, 'Peito vermelho, pote sumido, olhar de culpa! Caso encerrado!'],
          },
          {
            kind: 'chase', goal: 'Alcance o pote de tinta',
            before: ['Alguém está fugindo com um pote de tinta VERMELHA! No feixe verde! É a faixa da ponte, dentro de um pote! Eu sabia!', { who: LOKI, text: 'Por que todo mundo olhou para mim?' }],
            after: [{ who: LOKI, text: 'Está bem, a tinta é minha. Eu ia pintar a faixa de volta antes que alguém notasse. Não fui eu que apaguei. Pela primeira vez na vida, não fui eu.' }, { who: HEIMDALL, text: 'Obrigado, Loki. …Ou é o Ratatosk? Desculpem. Está tudo um pouco embaçado.' }],
          },
          {
            kind: 'guard', goal: 'Proteja o posto do vigia',
            before: [{ who: GARM, text: 'AU. AU. AU. AU. AU. AU.' }, { who: HEIMDALL, text: 'Ele latiu a noite inteira. Eu, que ouço a grama crescer, não consigo ouvir mais nada. Fique no meu posto, no feixe anil? Só enquanto eu… como é que se diz. Pisco.' }],
            after: [{ who: HEIMDALL, text: 'Pronto. Pisquei. Quanto tempo foi?' }, 'Dois minutos! E você RONCOU! Vou contar para… …não. Essa eu não vou contar para ninguém.'],
          },
          {
            kind: 'garm', goal: 'Passe pelo cão da porta',
            before: [{ who: GARM, text: 'AU.' }, { who: HEL_LADY, text: 'Ele está no X cor de caramelo. É um bom cachorro. Só leva a porta a sério demais. Nunca aprendi do que ele gosta.' }],
            after: [{ who: HEL_LADY, text: 'Isso no peito dele… é geleia de morango. Eu sabia que o pote não tinha se aberto sozinho.' }, { who: GARM, text: 'Au. Au-au. Auuu. Au.' }, { who: HEL_LADY, text: 'Ele não dorme, mas repara. Diz que toda noite uma senhora de preto atravessa a ponte e para ao lado do Heimdall. E pergunta: ele, já dormiu?' }, 'Uma senhora de PRETO! Que some no ESCURO! Heimdall, você viu? …Heimdall? Ele está falando com um poste.'],
          },
        ],
      },
      {
        name: 'A Senhora de Preto', villain: 'nott',
        about: 'Toda noite, uma senhora de manto escuro atravessa a ponte e para ao lado do Heimdall. Cor que some, some no escuro. O Ratatosk já escreveu o nome dela na lista. Três vezes.',
        steps: [
          {
            kind: 'tour', goal: 'Acenda os faróis da ilha',
            before: ['A noite chegou CEDO! E não quer ir embora! Acenda os faróis, herói, pelos feixes brancos! Não é medo. É que eu enxergo melhor com luz. E abraçado em alguém.', { who: HEIMDALL, text: 'É ela. Vem toda noite e me faz sempre a mesma pergunta. Eu digo “amanhã”. Já faz… muitos amanhãs.' }],
            after: ['Acesos! Todos! …Apagou um. APAGOU UM! Quem é que apaga farol?!', { who: IDUNA, text: 'Quem quer que os outros descansem, talvez.' }],
          },
          {
            kind: 'swarm', goal: 'Espante os ferrões do escuro',
            before: [{ who: HEIMDALL, text: 'Zumbido, no feixe rosa. Antes eu contava as asas de longe. Agora… dez? Trinta? Uma mosca?' }, 'São Ferrões! Só voam no escuro, os covardes! Eu também sou um pouco covarde, mas de dia!'],
            after: ['Fugiram! E a noite nem se mexeu. Ficou parada, olhando. Parece que… achou graça?', { who: LOKI, text: 'Uma senhora elegante, que some sem fazer barulho e leva a culpa de tudo. Gostei dela.' }],
          },
          {
            kind: 'race', goal: 'Siga o rastro de orvalho',
            before: ['Tem gotinhas na grama, em fila! É o cavalo dela, o Hrímfaxi! Ele baba orvalho! Siga pelos anéis azuis, antes que o sol seque!', { who: BRAGI, text: 'O orvalho é a baba de um cavalo. Mil anos de poesia, e ninguém teve coragem de rimar isso.' }],
            after: ['O rastro para no posto do Heimdall. TODA noite. E tem uma marca na grama, do lado dele, de alguém que fica ali parado, esperando.', { who: HEIMDALL, text: 'Ela só me faz companhia. Eu devia ter contado antes. Deve ser cansaço.' }],
          },
          {
            kind: 'nott', goal: 'Pergunte à senhora de preto',
            before: [{ who: NOTT, text: 'Boa noite. Já vi essa cara antes: a de quem perdeu uma coisa e resolveu culpar o escuro.' }, 'Ela está no X lilás! É linda! Quer dizer: SUSPEITA! Lindamente suspeita!'],
            after: [{ who: NOTT, text: 'O vermelho não é meu. O vermelho é fogo, meu bem. Quem cuida do fogo mora na outra ponta. Também nunca dorme. E também me diz sempre: amanhã.' }, { who: NOTT, text: 'Heimdall. Eu trouxe um sono para você. Está dobrado há mil anos, mas é bom. Hoje?' }, 'Heimdall? Responda! Heimdall?! Alguém o PEGOU! Ele… ah. Ele está roncando.', { who: MAES, text: '“Shhh.” “SHHH.” “Ninguém fala.” “O menino dormiu.”' }],
          },
        ],
      },
      {
        name: 'A Outra Ponta', villain: 'surt',
        about: 'O Heimdall dormiu, e a cidade inteira anda na ponta dos pés. Na outra ponta da ponte mora quem cuida do vermelho. Também está de pé há muito, muito tempo.',
        steps: [
          {
            kind: 'delivery', goal: 'Leve os cobertores sem barulho',
            before: ['(Fale BAIXO. Eu estou falando baixo. Ouviu como eu falo baixo?) Leve um cobertor a cada telhado do feixe amarelo. Se a cidade ficar quentinha, ninguém grita. (EU NÃO GRITEI.)', { who: MAES, text: '“Um para os pés dele.” “E outro por cima.” “E tire as botas do menino!”' }],
            after: [{ who: IDUNA, text: 'Passei por lá. Ele está sorrindo. Eu nunca tinha visto os dentes do Heimdall.' }, '(São de OURO. Todo mundo sabe. Eu contei a todo mundo.)'],
          },
          {
            kind: 'guard', goal: 'Fique de vigia no lugar dele',
            before: [{ who: HERMOD, text: 'Alguém tem de ficar no posto enquanto ele dorme. Eu faço o primeiro turno, a Iduna faz o segundo… e você começa, no feixe anil. Agora.' }, { who: LOKI, text: 'Eu fico com o turno da madrugada. O que foi? Eu já estou acordado mesmo.' }],
            after: ['A cidade inteira se revezando, e não aconteceu NADA! Quer dizer que dava? O tempo todo dava?', { who: BRAGI, text: 'Dava. Só faltava alguém pedir. Vou escrever isso.' }],
          },
          {
            kind: 'chase', goal: 'Alcance a última brasa',
            before: ['Olhe, no feixe verde! Uma brasa VERMELHA, voando! É a última! Não deixe apagar!', { who: NOTT, text: 'Vá atrás dela, meu bem. Ela sabe o caminho de casa.' }],
            after: ['Está quentinha! Aponta para a outra ponta da ponte. Tem alguém lá, em pé, sozinho, no escuro. Que nem o… ah. AH.'],
          },
          {
            kind: 'surt', goal: 'Vá até a outra ponta',
            before: [{ who: SURT, text: 'Alto. Quem vem lá? Desculpe a demora. Faz tempo que ninguém vem.' }, 'É o SURT! Do mundo do fogo! No X vermelho! Os livros dizem que ele… ele está bocejando?', { who: NOTT, text: 'Ele também me diz: amanhã.' }],
            after: [
              { who: SURT, text: 'O vermelho da ponte sou eu que acendo, daqui. Uma noite eu pisquei, e o fogo apagou. Tive vergonha de contar.' },
              { who: HEIMDALL, text: 'Eu vi. Faz meses. Achei que era eu.' },
              { who: SURT, text: 'Você também não dorme? …E se um de nós dormisse enquanto o outro fica?' },
              { who: HEIMDALL, text: 'Você de dia, eu de noite. Trocamos aos domingos. Olhe a ponte, herói. Laranja, amarelo, verde… e VERMELHO. São sete.' },
              { who: MAES, text: '“Dorme, menino…” “…que a onda já vem…” “…o vigia da ponte…” “…tem mãe também.”' },
              'Que música linda. Eu não estou com sono. Eu só vou fechar um olh… zzz.',
              { who: HEIMDALL, text: 'Nina? Aqui é o Heimdall, de Asgard. Dormi oito horas. Agora escuto muito melhor. Por que tem um navio todo aceso chegando ao Porto, sem ninguém dentro?' },
            ],
          },
        ],
      },
    ],
  },
  // Planned in historia-asgard-7.md.
  {
    name: 'Treze Batidas na Porta', until: '2028-01-09',
    chapters: [
      {
        name: 'Um Homem Muito Comum', villain: 'treze',
        about: 'Sumiram todas as colheres de Asgard. Toda noite, três batidas na porta e um senhor altíssimo, de casaco até o chão, que se diz inspetor. Ele anda torto. E a barriga dele espirra.',
        steps: [
          {
            kind: 'delivery', goal: 'Entregue as conchas de feijão',
            before: ['Eu contei. TODAS as colheres. Sumiram! Tomei sopa de garfo, levei três horas, e isso é PESSOAL. A Hel emprestou conchas de feijão para os casos urgentes. Leve às torres, no feixe amarelo!', { who: HEL_LADY, text: 'Eu tenho uma colher só. Emprestei para uma visita muito alta. Gostaria dela de volta.' }],
            after: ['Todo mundo diz a mesma coisa: três batidas na porta, um senhor alto, muito educado, e pronto. Cadê a colher? Eu vou pegar o meu caderno. E a minha lupa. Isto agora é uma INVESTIGAÇÃO.'],
          },
          {
            kind: 'tour', goal: 'Conte as pegadas do visitante',
            before: ['Pegadas! O visitante deu a volta na cidade inteira. Siga pelos feixes brancos e conte. Eu anoto!', { who: NOEL, text: 'Ho, ho… é verdade que tem treze sujeitos batendo de porta em porta? DE GRAÇA? Isso é concorrência desleal! Vou reclamar com o sindicato!' }],
            after: ['Um par de botas. Um só. E treze assobios diferentes, todos desafinados. Achei também uma colher caída… Que estranho. Está mais brilhante do que quando sumiu.', { who: CACULA, text: 'Moço? Desculpa ligar. Sobrou alguma vela? …Ih, vem vindo gente.' }],
          },
          {
            kind: 'race', goal: 'Siga o inspetor',
            before: ['Lá vai ele! O senhor alto! Está correndo com um saco que faz TLIM TLIM TLIM! Passe pelos anéis azuis e não perca esse homem de vista!', { who: HEIMDALL, text: 'Eu estou vendo daqui. Ele corre com duas pernas e discute com umas vinte.' }],
            after: ['Ele parou para respirar. Treze vezes. Anotei: “fôlego suspeito”.'],
          },
          {
            kind: 'treze', goal: 'Desmascare o inspetor',
            before: [{ who: TREZE, text: 'Boa noite. Inspeção de colheres. Documentos? Tenho treze. Quer dizer, um. Atchim. Saúde. Obrigado. De nada.' }, 'Está no X cor de caramelo! Herói, repare bem: a barriga dele tem um NARIZ. E ele não para quieto, parece varal em dia de vento.'],
            after: ['TREZE IRMÃOS! Um em cima do outro! Eu sabia! Eu escrevi “uns doze”, mas eu sabia! Ei! Voltem aqui! Fugiram, e deixaram o casaco.', { who: CACULA, text: 'Não conta que eu liguei. A gente não é ladrão, moço. A gente só… é segredo.' }, 'No bolso tinha uma colher, polida que dá para se ver nela. E um mapa a lápis: uma montanha, uma seta e a palavra “PAI”. Com um desenho de um… sofá?'],
          },
        ],
      },
      {
        name: 'O Pai no Sofá', villain: 'leppa',
        about: 'O mapa do bolso leva a uma montanha, e a montanha leva a um sofá. Nele mora o pai dos treze, que não se levanta há trezentos invernos. Ele sabe das colheres. Só está com preguiça de contar.',
        steps: [
          {
            kind: 'chase', goal: 'Alcance o trenó da sopeira',
            before: ['Três dos irmãos passaram de trenó, e o trenó é uma SOPEIRA! Atrás deles, no feixe verde! Se a tampa cair, me avise, que eu estou sem tampa também.', { who: NOEL, text: 'Trenó sem rena, sem farol e sem licença! No meu tempo a gente respeitava a fila!' }],
            after: ['Escaparam morro acima, rindo em três tons. Um deles gritou “o pai vai ficar bravo!”. O outro gritou “o pai? Bravo dá trabalho!”.'],
          },
          {
            kind: 'delivery', goal: 'Troque as batatas dos sapatos',
            before: ['Todo mundo deixou o sapato na janela, esperando presente. Amanheceu com BATATA. No meu também, e o meu sapato é um dedal! Leve presentes de verdade às torres, no feixe amarelo.'],
            after: [{ who: CACULA, text: 'As batatas são do pai, moço. Ele joga tão longe que cai aí. Ele não faz por mal. Ele nem olha.' }, 'E olha só: tinha uma colher num dos sapatos. Brilhando como se fosse nova. Quem é que rouba, dá brilho e DEVOLVE?'],
          },
          {
            kind: 'swarm', goal: 'Proteja as colheres que sobraram',
            before: ['A Iduna juntou as últimas colheres da cidade num baú, e agora vem um enxame inteiro atrás delas! No feixe rosa, rápido!', { who: IDUNA, text: 'Eu troco qualquer coisa por elas. Maçã, não. Quer dizer… meia maçã.' }],
            after: ['Salvamos o baú! Eu contei as colheres. Contei de novo. Dormi abraçado com uma. Agora vamos à montanha do mapa.'],
          },
          {
            kind: 'leppa', goal: 'Tire o pai do sofá',
            before: [{ who: LEPPALUDI, text: 'Hum? Colher? Ah. Pergunte aos meninos. Eu até me levantava para receber você, mas você já entrou.' }, 'Está no X verde! Herói, eu li a respeito dele. O livro só tinha uma página, e dizia “continua depois”. Repare no que tem embaixo desse sofá.'],
            after: [{ who: LEPPALUDI, text: 'Trezentos invernos… e a vista daqui de pé é bonita, sabia? Os meninos estão fazendo uma coisa. É segredo. Eu ia ajudar, mas aí sentei. Ah: hoje eu esqueci de pôr o gato para dentro.' }, 'Que gato? QUE GATO? …Herói, por que é que a montanha está ronronando?'],
          },
        ],
      },
      {
        name: 'A Noite Mais Comprida', villain: 'gato',
        about: 'É a noite mais comprida do ano, e alguma coisa preta, macia e do tamanho de uma casa anda pelos telhados. Dizem que ela só olha para quem não ganhou roupa nova. Asgard inteira resolveu tricotar.',
        steps: [
          {
            kind: 'delivery', goal: 'Leve meias novas para todos',
            before: [{ who: HEIMDALL, text: 'Atenção: o Gato do Natal desceu a montanha. Ele repara em quem não tem roupa nova. Repito: ele REPARA.' }, 'Meias! Todo mundo precisa de meias novas! Eu fiz doze pares e uma luva que saiu meia. No feixe amarelo, antes que ele chegue!'],
            after: ['Todos de meia nova. Eu também: a minha é um dedal de crochê. Espera. Cadê o sol? Já era para ter… ah. Noite mais comprida. É hoje.'],
          },
          {
            kind: 'guard', goal: 'Guarde a fogueira da praça',
            before: ['As velas acabaram! TODAS! Só sobrou a fogueira da praça, e tem gente querendo levar até ela. Fique no feixe anil até eles desistirem.', { who: CACULA, text: 'A vela fui eu, moço. Foi UMA. Eu precisava de uma que durasse a noite toda. Eu devolvo, prometo.' }],
            after: ['A fogueira aguentou! E os treze passaram correndo, com uma coisa brilhante embaixo de um lençol. Uma coisa pontuda. Anotei: “pontuda”.'],
          },
          {
            kind: 'tour', goal: 'Siga o fio de lã',
            before: ['Alguém puxou um fio do meu cachecol, e ele dá a volta na cidade inteira! Siga pelos feixes brancos. No fim desse fio tem um gato. Eu sinto. Os meus pelos sentem.'],
            after: ['Achei a ponta do fio. Está embaixo de uma pata. A pata é maior que a minha árvore.'],
          },
          {
            kind: 'gato', goal: 'Encontre o Gato do Natal',
            before: [{ who: GATO, text: 'Miau. Não estou caçando. Estou reparando.' }, 'Está no X lilás! Herói, ele olhou para o seu casaco. Fez aquela cara. EU CONHEÇO AQUELA CARA. E não adianta mirar nele: gato só faz o que ele mesmo inventou de fazer.'],
            after: ['Um cachecol! Era só isso! Ninguém nunca tinha dado nada de lã para ELE! A rua inteira tricotou, e agora a rua inteira ronrona.', { who: CACULA, text: 'O gato gostou de você! Então eu posso contar. É uma surpresa para a mamãe. A gente ia devolver tudo. Só que ela descobriu… e está descendo a montanha. COM O SACO.' }],
          },
        ],
      },
      {
        name: 'O Fundo do Saco', villain: 'gryla',
        about: 'Do alto da montanha desce a mãe dos treze, furiosa, com vergonha e com uma lista que não acaba mais. Ela vai devolver tudo e pôr todo mundo de castigo. Asgard inteira, por via das dúvidas.',
        steps: [
          {
            kind: 'chase', goal: 'Pegue a lista que o vento levou',
            before: [{ who: GRYLA, text: 'QUEM ABRIU A JANELA? A minha lista! Trezentos anos em ordem alfabética!' }, 'O vento levou a lista dela! Atrás, no feixe verde! Não leia. Quer dizer: leia só o R. De Ratatosk. Por curiosidade.'],
            after: ['Peguei. Li o R. Está escrito: “fala demais, mas devolve as nozes”. Eu… preciso de um minuto.'],
          },
          {
            kind: 'race', goal: 'Mostre o caminho aos irmãos',
            before: [{ who: CACULA, text: 'Moço, é uma estrela. De colher. Para a mamãe. A gente poliu todas. Mas está de noite, ela é grande, e o que vai na frente está carregando de costas.' }, 'Uma ESTRELA! Era isso! Vá na frente pelos anéis azuis, que eles seguem a sua luz!'],
            after: ['Chegaram! Só bateram em quatro árvores, e pediram desculpa a todas. Uma era poste.'],
          },
          {
            kind: 'guard', goal: 'Dê tempo a quem faz a surpresa',
            before: ['Faltam doze colheres, e ela já está no portão! Segure o posto no feixe anil. Eu dou a minha colher. A MINHA. Escreva isso em algum lugar.', { who: HEL_LADY, text: 'Podem ficar com a minha também. Eu tomo na xícara.' }],
            after: [{ who: NOEL, text: 'Está bem, está bem, eu ajudei. Emprestei a escada. Mas não espalhem: eu tenho uma reputação de concorrente.' }, 'Pronto! Agora só falta ela NÃO olhar para cima antes da hora.'],
          },
          {
            kind: 'gryla', goal: 'Converse com a dona da lista',
            before: [{ who: GRYLA, text: 'Você se comportou este ano? Pense BEM antes de responder. Eu tenho saco para isso. Literalmente.' }, 'No X cor de uva! Herói, esse saco nunca diz não. E o remendo dele foi feito às pressas, dá para ver daqui. Boa sorte. Fique de costas retas.'],
            after: [{ who: GRYLA, text: 'O que é aquilo ali em cima? São… colheres? As mil? Mas vocês estão na lista!' }, { who: CACULA, text: 'Estamos. É presente, mãe. Não é prêmio.' }, { who: GRYLA, text: 'Eu… deixa eu anotar isso. Que caneta é essa que não… É um cisco. Nos dois olhos. Venham cá. Os treze. Você também, de armadura.' }, 'As colheres voltam amanhã. Hoje, não: hoje a noite está clara. Nina? Os treze vão embora um por um, mas a estrela dá para ver de MUITO longe. Tem três viajantes na estrada, cantando, de roupa colorida, perguntando para que lado ela fica. Eu disse que era para aí. Fiz mal?'],
          },
        ],
      },
    ],
  },
];

const PORTO: Season[] = [
  {
    name: 'A Voz no Rádio', until: '2027-01-31',
    chapters: [
      {
        name: 'Sucata no Céu', villain: 'ferrugem',
        about: 'Naves estranhas tomam o céu do porto, e uma voz no rádio pede ferro. O que ela quer acordar?',
        steps: [
          {
            kind: 'tour', goal: 'Dê uma volta pela ilha',
            before: ['Alô, herói! Aqui é a Nina, da torre de rádio de Porto Áureo.', 'Apareceram naves estranhas no céu. Voe de uma ponta da ilha à outra e me conte o que você vê.'],
            after: ['Você viu? São Ferrões, e estão sobrevoando o porto inteiro!'],
          },
          {
            kind: 'swarm', goal: 'Derrube o enxame de Ferrões',
            before: ['Um enxame está assustando o pessoal na rua. Vá até o feixe rosa e derrube as três ondas.'],
            after: ['Que limpeza! Mas alguém está dando ordens para eles. Ouvi uma voz no rádio.'],
          },
          {
            kind: 'guard', goal: 'Proteja a antena da Nina',
            before: ['Vou ligar minha antena para descobrir de onde vem essa voz.', 'Os Ferrões vão tentar me calar. Fique perto da antena até o sinal ser enviado!'],
            after: ['Consegui! A voz pede ferro, muito ferro. E um mensageiro acabou de sair com o mapa dos galpões.'],
          },
          {
            kind: 'chase', goal: 'Pegue o mensageiro',
            before: ['Siga o feixe verde e alcance o mensageiro antes que ele entregue o mapa.'],
            after: ['O mapa marca um galpão velho do porto. Ali dormia uma máquina de amassar sucata…', 'A fornalha dela nunca se apagou. Herói, o Ferrugem acordou!'],
          },
          {
            kind: 'ferrugem', goal: 'Vença o Ferrugem',
            before: ['O Ferrugem quer transformar a cidade em sucata. Procure o X laranja no mapa.', 'Máquina velha tem seus defeitos, herói. Dê uma boa volta em torno dele antes de atacar.'],
            after: ['Você conseguiu! Porto Áureo está a salvo, e o porto inteiro está gritando o seu nome.', 'Só uma coisa me preocupa: quem acordou o Ferrugem? No rádio, alguém riu e disse: “A rainha está a caminho.”'],
          },
        ],
      },
      {
        name: 'A Rainha do Enxame', villain: 'vespeira',
        about: 'Um zumbido derruba os rádios da cidade. O rastro dele leva a uma colmeia de metal, e a dona não gosta de visitas.',
        steps: [
          {
            kind: 'delivery', goal: 'Leve os abafadores aos telhados',
            before: ['Herói, é a Nina de novo! Os Ferrões voltaram, e agora zumbem todos juntos.', 'O zumbido está derrubando os rádios da cidade. Vá até o feixe amarelo, pegue meus abafadores e pouse em cada telhado marcado.'],
            after: ['Os rádios voltaram! E agora dá para ouvir de onde vem o zumbido.'],
          },
          {
            kind: 'race', goal: 'Siga o rastro do zumbido',
            before: ['O zumbido deixou anéis no ar, e eles somem depressa. Vá até o feixe azul-claro e atravesse todos!'],
            after: ['O rastro termina numa colmeia de metal. E tem um Couraçado de guarda na porta.'],
          },
          {
            kind: 'heavy', goal: 'Derrube o guarda da colmeia',
            before: ['Siga o feixe laranja até o Couraçado. Ele aguenta muito, então não pare de se mexer.', 'E cuidado com os dois Ferrões que voam com ele!'],
            after: ['A porta caiu! Mas a colmeia está vazia… A rainha saiu para procurar você.'],
          },
          {
            kind: 'vespeira', goal: 'Vença a Vespeira',
            before: ['A Vespeira acha que a cidade é a colmeia dela. Procure o X amarelo no mapa.', 'Ela é rápida demais para o próprio bem. Não tire os olhos dela!'],
            after: ['A rainha caiu, e o enxame ficou sem saber para onde voar!', 'Achei um bilhete na colmeia: “Se a rainha falhar, chamem o ilusionista.” É a mesma voz do rádio.', 'Fique de olho, herói. De agora em diante, nem tudo o que você vê é verdade.'],
          },
        ],
      },
      {
        name: 'Nada É o que Parece', villain: 'miragem',
        about: 'Uma voz igual à da Nina dá ordens erradas pelo rádio. Em quem acreditar quando até os amigos podem ser truque?',
        steps: [
          {
            kind: 'tour', goal: 'Dê uma volta bem longa',
            before: [{ who: FAKE, text: 'Alô, alô, herói! Está tudo calmo hoje. Que tal dar uma volta bem longa pela ilha?' }, { who: FAKE, text: 'Siga os feixes brancos. E não precisa passar perto da torre, viu?' }],
            after: ['Herói! Aqui é a Nina de verdade! Quem mandou você voar não fui eu!', 'Enquanto você estava longe, alguém entrou na torre e levou as minhas chaves.'],
          },
          {
            kind: 'guard', goal: 'Defenda a antena da torre',
            before: ['A voz falsa quer desligar a minha antena para falar sozinha com a cidade.', 'Vá até o feixe azul-escuro e não deixe os Ferrões chegarem perto dela!'],
            after: ['Antena salva! Vamos combinar uma senha: quando for eu de verdade, vou dizer “farofa”.'],
          },
          {
            kind: 'chase', goal: 'Recupere as chaves da torre',
            before: [{ who: FAKE, text: 'Herói, é a Nina! Pode ir para casa, já achei as chaves.' }, 'Farofa! Farofa! Não achei nada! Um mensageiro está fugindo com elas. Siga o feixe verde!'],
            after: ['As chaves voltaram! E olhe o que caiu junto: um ingresso de teatro.', 'Está escrito “O Grande Miragem, o maior ilusionista do porto”. Então é ele!'],
          },
          {
            kind: 'delivery', goal: 'Leve os refletores aos telhados',
            before: ['Farofa! O Miragem se esconde entre reflexos, e truque nenhum gosta de luz forte.', 'Pegue meus refletores no feixe amarelo e pouse em cada telhado marcado.'],
            after: ['Luzes acesas! Agora eu estou vendo… um Miragem. Não, dois. Não, um monte deles!'],
          },
          {
            kind: 'miragem', goal: 'Vença o Miragem',
            before: ['Farofa! Só um deles é de verdade. Procure o X verde-água no mapa.', 'Não tenha pressa: olhe bem nos olhos de cada um antes de atirar.'],
            after: ['Farofa, farofa, farofa! O espetáculo acabou!', 'O Miragem contou de quem é a voz no rádio: do Barão Eclipse, que não suporta a luz.', 'E contou o plano dele também. Herói… o Barão quer apagar o sol.'],
          },
        ],
      },
      {
        name: 'O Dia sem Sol', villain: 'eclipse',
        about: 'O dono da voz enfim aparece. O Barão Eclipse quer apagar o sol de Porto Áureo, e o tempo está acabando.',
        steps: [
          {
            kind: 'swarm', goal: 'Proteja as ruas do último enxame',
            before: [{ who: BARON, text: 'Porto Áureo, aqui fala o Barão Eclipse. Aproveitem o sol: é a última vez que vão vê-lo.' }, 'Ele soltou os Ferrões que sobraram em cima das pessoas! Corra até o feixe rosa!'],
            after: ['Todo mundo a salvo! Mas o enxame era só para distrair a gente.'],
          },
          {
            kind: 'tour', goal: 'Procure os núcleos pela ilha',
            before: ['O Barão escondeu alguma coisa que está puxando a luz do sol.', 'Siga os feixes brancos de uma ponta da ilha à outra e olhe tudo lá de cima.'],
            after: ['São três núcleos de energia! São eles que alimentam o escudo do Barão.'],
          },
          {
            kind: 'heavy', goal: 'Pare o Couraçado que leva energia',
            before: ['Um Couraçado está carregando energia para os núcleos. Ele está no feixe laranja.', 'Se ele não chegar, o escudo do Barão vai poder cair!'],
            after: [{ who: BARON, text: 'Você está começando a me irritar, herói.' }, 'Ouviu isso? Ele está com medo!'],
          },
          {
            kind: 'race', goal: 'Voe até o esconderijo do Barão',
            before: ['Marquei com anéis o caminho mais rápido até o esconderijo. Vá até o feixe azul-claro.', 'O sol está enfraquecendo. Voe como você nunca voou!'],
            after: ['Você chegou a tempo! Daqui da torre eu vejo a capa escura dele.'],
          },
          {
            kind: 'eclipse', goal: 'Vença o Barão Eclipse',
            before: ['É ele, o dono da voz. Procure o X vermelho no mapa.', 'O escudo dele aguenta tudo. Mas lembre-se do que você achou voando pela ilha: a força dele vem de algum lugar.', 'A cidade inteira está torcendo por você, herói.'],
            after: [{ who: BARON, text: 'Não… A luz… Tanta luz…' }, 'O sol voltou! Está todo mundo na rua, olhando para o céu e gritando o seu nome!', 'Obrigada, herói. A voz no rádio se calou, e Porto Áureo pode dormir em paz.', 'Espere. O rádio ligou sozinho. Isso é… um trovão? Parece vir de outro mundo. Parece vir de Asgard.'],
          },
        ],
      },
    ],
  },
  // Planned in historia-porto-2.md, a chapter a week.
  {
    name: 'O Mar Acordou', until: '2027-02-07', // the last chapter comes out on January 26: a week more to finish it
    chapters: [
      {
        name: 'Maré Alta', villain: 'tenaz',
        about: 'A maré subiu e não desceu mais. Toda noite some um contêiner do cais, e tem pegada do tamanho de um carro na areia.',
        steps: [
          {
            kind: 'tour', goal: 'Veja até onde a água subiu',
            before: ['Bom dia, herói! Sou eu mesma, a Nina, pode confiar. Aconteceu uma coisa esquisita: a maré subiu e esqueceu de descer.', 'Siga os feixes brancos e dê uma volta pela ilha. Quero saber até onde a água chegou.'],
            after: ['A água está em toda parte! Deve ser a lua. Ou o vento. Tem que ter uma explicação.', { who: MAROLA, text: 'Lua coisa nenhuma, minha filha. Eu pesco aqui há setenta anos. O mar está é com medo.' }, 'Dona Marola! A senhora entrou na minha frequência de novo? E medo de quê, gente?'],
          },
          {
            kind: 'delivery', goal: 'Leve boias e lanternas aos telhados',
            before: ['Com medo ou sem medo, a água não para de subir. Precisamos nos preparar.', 'Pegue as boias e as lanternas no feixe amarelo e pouse em cada telhado marcado.'],
            after: ['Agora, se a água subir mais, todo mundo tem luz e boia. Boa, herói!', { who: MAROLA, text: 'E alguém viu os meus vizinhos, os contêineres azuis do cais? Ontem eram doze. Hoje são sete.' }, 'Contêiner não anda sozinho, Dona Marola.', { who: MAROLA, text: 'Pois este andou. E de lado.' }],
          },
          {
            kind: 'heavy', goal: 'Destrua o Couraçado esquecido',
            before: ['Olha isso: o Barão esqueceu um Couraçado aqui, e a maré o empurrou até a cidade. Ele acordou de mau humor!', 'Vá até o feixe laranja e destrua a máquina antes que ela machuque alguém.'],
            after: ['Que estranho. A blindagem já estava cheia de mordidas antes de você chegar. Mordidas, não… beliscões.', { who: MAROLA, text: 'Beliscão desse tamanho só pode ser do Tenaz. Meu avô falava dele: nasceu pelado e morre de vergonha disso.' }],
          },
          {
            kind: 'tenaz', goal: 'Vença o Mestre Tenaz',
            before: [{ who: TENAZ, text: 'Que barulheira é essa na minha rua? Sim, minha! Já aluguei tudo!' }, 'É um caranguejo-eremita gigante, vestido de contêiner! Procure o X azul no mapa.', { who: MAROLA, text: 'Bicho assim só fica valente dentro de casa, meu filho. E casa velha estala antes de cair.' }],
            after: [{ who: TENAZ, text: 'Está bem, está bem! Eu devolvo os contêineres. Mas… posso ficar? Lá embaixo não dá mais para morar.' }, 'Lá embaixo? No fundo do mar? O que aconteceu lá?', { who: TENAZ, text: 'Alguma coisa se mexeu. Uma coisa comprida. Eu não fiquei para ver o fim dela.' }, { who: MAROLA, text: 'Eu não falei? Com medo.' }],
          },
        ],
      },
      {
        name: 'O Baile do Boto', villain: 'boto',
        about: 'Um moço elegante, de terno branco e chapéu, dança melhor do que todo mundo. Desde que ele chegou, a luz do farol sumiu, e ninguém consegue parar de dançar para procurar.',
        steps: [
          {
            kind: 'guard', goal: 'Proteja a antena até a música parar',
            before: ['Herói… um, dois, três… desculpa! Tem uma música em todos os rádios, e o meu pé não para sozinho!', 'Vou bloquear esse som com a antena do feixe azul. Fique de guarda até eu terminar. Um, dois, três…'],
            after: ['Silêncio! Ai, que alívio. Eu já tinha dançado até com a vassoura.', { who: MAROLA, text: 'Pois eu dancei com um moço muito do bonito. Terno branco, chapéu na cabeça. Chovia dentro do salão, e ele não tirou o chapéu.' }, 'Dentro do salão não chove, Dona Marola.', { who: MAROLA, text: 'Então por que o chão estava todo molhado?' }],
          },
          {
            kind: 'race', goal: 'Siga o rastro de espuma no céu',
            before: ['Olhe para cima: tem uma linha de espuma no céu, dando voltas entre os prédios. Quem deixa espuma no ar?', 'Siga os anéis do feixe azul-claro antes que o rastro se desfaça.'],
            after: ['O rastro termina no farol, e o farol está apagado! Levaram a lâmpada!', { who: MAROLA, text: 'Sem farol, barco nenhum acha o caminho de casa. Isso não é brincadeira de festa.' }],
          },
          {
            kind: 'chase', goal: 'Alcance quem levou a lâmpada',
            before: ['Achei! Um mensageiro está fugindo com uma coisa enorme e brilhante. É a lâmpada do farol!', 'Alcance-o no feixe verde, herói. E cuidado com a lâmpada: aquilo é vidro!'],
            after: ['Ele deixou cair um convite: "Baile hoje, até o sol raiar. Traje: elegante." E a lâmpada já foi entregue ao dono da festa.', { who: MAROLA, text: 'Meu avô contava de um moço assim. Só aparece em noite de festa, cheira a rio e não deixa ninguém chegar perto do chapéu.' }, 'Isso é lenda, Dona Marola.', { who: MAROLA, text: 'O caranguejo de contêiner também era.' }],
          },
          {
            kind: 'boto', goal: 'Vença o Boto',
            before: [{ who: BOTO, text: 'Boa noite, Porto Áureo! A pista é minha, e a próxima dança é com o herói.' }, 'É ele! Procure o X cor-de-rosa no mapa. E não vale dançar junto!', { who: MAROLA, text: 'Ele não erra um passo, meu filho. Mas repare no que ele faz quando o vento aperta.' }],
            after: [{ who: BOTO, text: 'Que vergonha… me ver assim, sem chapéu, na frente de todo mundo. Tome a lâmpada. Eu só queria apagar o farol.' }, 'Mas por quê? Os barcos precisam da luz!', { who: BOTO, text: 'Ela também, meu bem. A luz mostra para ela onde a gente está.' }, '"Ela"? Ela quem?', { who: MAROLA, text: 'A coisa comprida, minha filha. O caranguejo viu. O Boto viu. Só falta você acreditar.' }],
          },
        ],
      },
      {
        name: "O Fogo Debaixo d'Água", villain: 'boitata',
        about: 'À noite, uma linha de fogo comprida risca o mar em volta da ilha. A Nina acha que encontrou a coisa que se mexia lá embaixo. A Dona Marola diz que não: aquilo tem nome, e é bom.',
        steps: [
          {
            kind: 'swarm', goal: 'Limpe o céu em volta do fogo',
            before: ['Herói, olhe para o mar! Tem uma linha de fogo lá embaixo, e a água não apaga!', 'A luz está atraindo os últimos Ferrões da ilha, como mariposa em volta de lâmpada. Espante todos no feixe rosa.'],
            after: ['Céu limpo. Agora eu consigo medir aquilo: é comprido, é quente e se mexe. Achei a sua coisa comprida, Dona Marola!', { who: MAROLA, text: 'Achou nada. Fogo na água é o Boitatá, e o Boitatá é dos nossos.' }],
          },
          {
            kind: 'guard', goal: 'Proteja a antena enquanto a Nina escuta o fundo do mar',
            before: ['Lenda não aparece em gráfico. Vou apontar a antena do feixe azul para o fundo do mar e escutar.', 'Fique de guarda, e fale baixinho!'],
            after: ['Escutei duas coisas. Uma estala, feito fogueira. A outra… a outra só respira.', 'São duas cobras, herói. Não é uma. E a segunda não cabe na tela.', { who: MAROLA, text: 'Agora a menina ficou com cara de quem acredita.' }],
          },
          {
            kind: 'tour', goal: 'Siga as marcas de queimado em volta da cidade',
            before: ['Tem marca de queimado em todos os cantos da ilha. Voe pelos feixes brancos e veja até onde elas vão.'],
            after: ['Elas dão a volta inteira e se encontram! É um círculo fechado, como uma cerca. Ele está nos prendendo aqui dentro!', { who: MAROLA, text: 'Cerca serve para prender, minha filha. Mas também serve para outra coisa.' }],
          },
          {
            kind: 'boitata', goal: 'Encare o Boitatá',
            before: [{ who: BOITATA, text: 'Fogo contra fogo. Ninguém passa.' }, 'Ele não deixa barco nenhum sair! Procure o X verde-limão no mapa, herói.', { who: MAROLA, text: 'Minha avó encontrou o Boitatá uma vez e voltou para contar. Ela dizia que quem corre dele não volta.' }],
            after: [{ who: BOITATA, text: 'Você tem calma. Quem tem calma não põe fogo no campo. Então por que apagou o meu?' }, 'Espere… a cerca. Ele não estava prendendo a gente. Estava impedindo outra coisa de entrar!', { who: MAROLA, text: 'Eu falei que servia para outra coisa.' }, 'E nós acabamos de apagar o fogo.', { who: BOITATA, text: 'Ela já está dando a volta. Dos dois lados.' }],
          },
        ],
      },
      {
        name: 'A Volta do Mundo', villain: 'jormungandr',
        about: 'A água se abre dos dois lados da ilha ao mesmo tempo. De um lado sai uma cabeça. Do outro, uma cauda. E as duas são da mesma cobra.',
        steps: [
          {
            kind: 'delivery', goal: 'Junte a ajuda dos três vencidos',
            before: ['Herói, tem uma cabeça saindo do mar! Não, uma cauda! Não, espere… são as duas, uma de cada lado da ilha!', { who: TENAZ, text: 'Eu avisei que era comprida. Podem usar os meus contêineres. Emprestados! Empréstimo, ouviram?' }, { who: BOTO, text: 'E eu toco para acalmar a cidade, meu bem. O Boitatá cuida das fogueiras. Leve tudo aos telhados marcados, no feixe amarelo.' }],
            after: ['Contêiner, música e fogo em volta da cidade inteira. Eu nunca pensei que fosse dizer isto, mas obrigada, lendas!', { who: MAROLA, text: 'Anotou a data, minha filha? Eu quero isso por escrito.' }],
          },
          {
            kind: 'heavy', goal: 'Tire o último Couraçado do caminho',
            before: ['As ondas acordaram o último Couraçado do Barão, e ele está atirando no mar! Só vai deixar a cobra mais nervosa.', 'Procure o feixe laranja e pare essa máquina antes que ela acerte quem não deve.'],
            after: ['Silêncio de novo. Quer dizer… quase. Escute: ela não está rugindo. Ela está chamando alguém.', { who: SERPENT, text: 'Irmão… irmão…' }],
          },
          {
            kind: 'race', goal: 'Descubra onde a serpente termina',
            before: ['Preciso saber o tamanho dela. Voe pelos anéis do feixe azul-claro, em volta da serpente inteira.'],
            after: ['Eu medi três vezes. Ela dá a volta na ilha, no oceano e no resto do mundo, e termina… onde começa?', { who: MAROLA, text: 'Cobra assim dorme com o rabo na boca, minha filha, para não se perder. Se ela acordou, foi porque soltou.' }],
          },
          {
            kind: 'jormungandr', goal: 'Faça a Jörmungandr dormir de novo',
            before: [{ who: SERPENT, text: 'Eu ouvi um uivo. Onde está o meu irmão?' }, 'Irmão? Uivo? Herói, eu acho que ela não veio brigar. Mas também não vai parar! Procure o X roxo no mapa.', { who: MAROLA, text: 'Força não resolve com quem segura o mundo. E repare numa coisa: ela morde primeiro e olha depois.' }],
            after: [{ who: LOKI, text: 'Cheguei, cheguei! A ponte estava cheia. Filha, olhe só quem eu trouxe no colo.' }, { who: SERPENT, text: 'Fenrir… Você está tão pequeno. Eu dei a volta no mundo inteiro para achar você.' }, 'O mar está descendo! Ela dormiu em volta da ilha, com o focinho encostado nele. Eu não estou chorando, é maresia.', { who: MAROLA, text: 'Eu falei que o mar estava com medo. Me enganei, minha filha. Era saudade.' }, { who: COLD, text: 'Krrr… Que reunião bonita. Esqueceram de me chamar?' }, 'Quem disse isso? O rádio congelou! Herói… por que o Loki ficou branco?'],
          },
        ],
      },
    ],
  },
  // Planned in historia-porto-3.md.
  {
    name: 'O Dia que Não Acabava', until: '2027-04-04',
    chapters: [
      {
        name: 'Cinco e Quarenta e Sete', villain: 'matinta',
        about: 'O sol não se mexe, o pão não acaba de assar, e o sinal da escola não toca. As crianças adoraram. E um assobio fino passa de telhado em telhado, cada vez mais irritado.',
        steps: [
          {
            kind: 'tour', goal: 'Confira os relógios da cidade',
            before: ['Herói, que horas são aí? Aqui são cinco e quarenta e sete. E faz três horas que são cinco e quarenta e sete!', 'O sol também não sai do lugar. Voe pelos feixes brancos e leia todos os relógios que encontrar, de uma ponta da cidade à outra.'],
            after: ['Torre do porto, 17h47. Farol, 17h47. Padaria, 17h47, e o padeiro está há três horas esperando o mesmo pão.', { who: MAROLA, text: 'Eu bem que achei esta tarde comprida, minha filha. Já cochilei quatro vezes, e a novela não começa.' }, 'Não são os relógios que pararam, Dona Marola. É o dia!'],
          },
          {
            kind: 'chase', goal: 'Alcance quem levou os ponteiros',
            before: ['Krrr… fiiiu! Quem está assobiando na minha frequência?', { who: SACI, text: 'Hihihi! Aqui é o Saci, em todas as estações ao mesmo tempo! Sumiram os ponteiros? Desta vez não fui eu!' }, 'Sei. E esse mensageiro correndo com um saco que faz clinque-clinque? Alcance-o no feixe verde, herói!'],
            after: ['Ponteiros! O saco está cheio de ponteiros, grandes e pequenos, todos com etiqueta. "Guardar com carinho."', { who: SACI, text: 'Viu? Eu nunca ponho etiqueta. Quem levou é alguém muito organizado. Procure no mar! Ou no céu. Um dos dois é mentira, hihihi.' }],
          },
          {
            kind: 'delivery', goal: 'Leve café aos telhados',
            before: ['Está ouvindo? Fiiiiiu… Um assobio fino, lá em cima, pulando de telhado em telhado. Não é o Saci desta vez, eu conferi.', { who: MAROLA, text: 'Se é quem eu estou pensando, é bom ter café. Pegue as garrafas no feixe amarelo e deixe uma em cada telhado marcado. Com bolo, que eu não sou mal-educada.' }],
            after: ['Entregue! Mas para quem é esse café, Dona Marola?', { who: MAROLA, text: 'Para quem assobia, ora. A gente ouve, abre a janela e promete: "amanhã a senhora passa aqui para um cafezinho".' }, 'E alguém prometeu isso… ontem?', { who: MAROLA, text: 'Eu prometi hoje, minha filha. Para amanhã.' }, 'Mas o amanhã não chega! Ai, meu Deus.'],
          },
          {
            kind: 'matinta', goal: 'Encare a Matinta Perera',
            before: [{ who: MATINTA, text: 'Fiiiiiu! Prometeu, tem que cumprir! Eu estou com o avental passado desde as cinco e quarenta e sete!' }, 'É uma velhinha. Não, é uma coruja. Uma coruja enorme, de óculos! Procure o X cor de caramelo no mapa, herói.', { who: MAROLA, text: 'Brigar com ela não adianta, meu filho. Ela passou a vida inteira sendo mal recebida. Lembre-se dos bons modos que a sua mãe ensinou.' }],
            after: [{ who: MATINTA, text: 'Ah, que café bom. Coado no pano. Desculpe as penas, meu filho, é que ninguém gosta de esperar três horas por amanhã.' }, 'A senhora voa por toda a ilha. Viu quem levou os ponteiros?', { who: MATINTA, text: 'Os ponteiros não sumiram. Foram guardados. Por alguém com muito sono.' }, 'Com sono? Então por que não dorme?', { who: MATINTA, text: 'É o que eu também queria saber. Tem mais bolo?' }],
          },
        ],
      },
      {
        name: 'Embaixo da Cama', villain: 'papao',
        about: 'Sem noite, ninguém vai para a cama. As crianças do Porto já brincaram de tudo, estão cansadas e começaram a chorar sem saber por quê. E sombras compridas aparecem onde não deveria haver sombra.',
        steps: [
          {
            kind: 'race', goal: 'Siga a sombra pelos telhados',
            before: ['Herói, as crianças brincaram o dia inteiro. Só que o dia inteiro não acaba! Já tem gente dormindo em pé no escorregador.', 'E tem uma sombra correndo pelos telhados. Uma sombra enorme, sem ninguém na frente dela! Siga os anéis do feixe azul-claro antes que ela se esconda.'],
            after: ['Ela entrou debaixo de um banco da praça. Uma sombra do tamanho de um prédio… debaixo de um banco?', { who: SACI, text: 'Hihihi! Eu vi o dono dela! Tem três olhos e mora no poço! Ou tem dois olhos e mora embaixo da cama. Uma das duas, eu inventei.' }],
          },
          {
            kind: 'swarm', goal: 'Faça os Ferrões pararem de zumbir',
            before: ['Os Ferrões também não dormem, e estão de péssimo humor. Zumbem em cima do berçário, e quando um bebê chora, choram todos!', 'Tire-os de lá no feixe rosa. E sem fazer… tá, vai fazer barulho. Mas rápido!'],
            after: ['Ufa. Os bebês pararam. As mães também.', { who: MAROLA, text: 'No meu tempo, criança que não queria dormir ouvia: "olhe que o Bicho-Papão te pega". Ia todo mundo para a cama correndo.' }, 'E ele pegava alguém?', { who: MAROLA, text: 'Nunca. Mas fazia um barulhinho muito bem-feito.' }],
          },
          {
            kind: 'guard', goal: 'Proteja a antena até o "felizes para sempre"',
            before: ['Tive uma ideia. Vou contar uma história pelo rádio para a cidade inteira. A antena é a do feixe azul, e eu preciso chegar até o fim!', 'Era uma vez um dia tão bonito, mas tão bonito, que não quis ir embora…'],
            after: ['"…e viveram felizes para sempre." Pronto! Está quietinho lá fora. Acho que funcionou.', { who: PAPAO, text: 'Snif. E o dragão? Ele também foi feliz para sempre?' }, 'Quem… quem está na minha frequência?', { who: PAPAO, text: 'Ninguém! Quer dizer… BUU!' }],
          },
          {
            kind: 'papao', goal: 'Encare o Bicho-Papão',
            before: [{ who: PAPAO, text: 'Tremam! Eu sou o Bicho-Papão, e hoje eu atendo na rua!' }, 'Ele é do tamanho de um prédio! Procure o X roxo no mapa, herói. Daqui da torre, eu estou com medo. E olhe que eu estou longe!', { who: MAROLA, text: 'Medo é assim mesmo, meu filho. Muita gente foge dele a vida toda e nunca viu a cara que ele tem.' }],
            after: [{ who: PAPAO, text: 'Tá bom, eu conto. Eu tenho medo do claro. Aqui fora não tem cama nenhuma para eu ficar embaixo.' }, 'Ai, que dó! Mas quem não deixa a noite chegar, seu Papão?', { who: PAPAO, text: 'Não posso falar. Só sei que ouvi uma canção de ninar, sem criança nenhuma por perto. Era a minha chefe. Cantando para ela mesma.' }, 'O Bicho-Papão tem CHEFE?', { who: SACI, text: 'Hihi… hi. Olhe só a hora. Quer dizer, não tem hora. Tchau!' }],
          },
        ],
      },
      {
        name: 'A Barriga que Fazia Tique-Taque', villain: 'mapinguari',
        about: 'A Nina encontrou o som de todos os relógios do Porto num lugar só. O problema é que o lugar anda, é peludo e não toma banho faz tempo.',
        steps: [
          {
            kind: 'tour', goal: 'Siga o tique-taque pela ilha',
            before: ['Herói, os relógios não pararam: eles SUMIRAM! O da igreja, o da estação, até o meu despertador de galinha. Ficaram só os ponteiros pintados na parede.', 'Mas eu estou ouvindo todos eles pelo rádio, juntinhos. E o som está andando! Dê a volta na ilha pelos feixes brancos e ache esse tique-taque.'],
            after: ['Achei! Quer dizer, perdi. Ele passou por mim, tique-taque, tique-taque, e o cheiro ficou.', { who: MAROLA, text: 'Cheiro de quê, menina?' }, 'De cachorro molhado, com meia, com… floresta?', { who: MAROLA, text: 'Ih. Então eu sei quem é. E não adianta oferecer sabonete.' }],
          },
          {
            kind: 'heavy', goal: 'Desligue o Couraçado amassado',
            before: ['Tem um Couraçado todo amassado, parecendo uma latinha. Alguém passou por ali e nem percebeu que pisou nele!', 'Só que ele ficou furioso e está atirando em tudo. Desligue-o, no feixe laranja.'],
            after: ['Tem uma pegada em cima dele. É redonda. O pé é virado? Não sei nem para que lado ele foi!', { who: SACI, text: 'Desta vez não fui eu! Eu só tenho um pé, e é muito mais elegante.' }],
          },
          {
            kind: 'delivery', goal: 'Espalhe os despertadores do Saci',
            before: [{ who: SACI, text: 'Eu tenho um plano! Despertador nos telhados. Relógio chama relógio, todo mundo sabe. Ele vem atrás do barulho e, pronto, está achado.' }, 'Saci, essa é… uma ideia boa? Você está se sentindo bem?', { who: SACI, text: 'Não espalhe. Eu tenho uma reputação.' }, 'Pegue os despertadores no feixe amarelo, herói. Rápido, que eles já estão tocando!'],
            after: ['Funcionou! Ele vem vindo! Funcionou MESMO!', { who: MAPINGUARI, text: 'Com licença. Alguém perdeu estes também? Eu guardo. Eu sou muito bom em guardar.' }],
          },
          {
            kind: 'mapinguari', goal: 'Encare o Mapinguari',
            before: [{ who: MAPINGUARI, text: 'Uma senhora muito educada pediu para eu guardar os relógios. Ela disse "por favor". Ninguém nunca me diz "por favor".' }, 'Seu Mapinguari, a cidade precisa deles de volta! Por favor?', { who: MAPINGUARI, text: 'Ela pediu primeiro. Promessa é promessa.' }, 'Procure o X laranja no mapa, herói. Eu fico escutando a barriga dele daqui. Está um barulhão lá dentro!'],
            after: ['Os relógios voltaram! Estão um pouco babados. Mas… nenhum anda. Falta uma pecinha em todos eles!', { who: MAPINGUARI, text: 'O último minuto. Esse ela não me deu. Ficou segurando na mão, assim, bem apertado. E bocejava, coitada.' }, { who: MAROLA, text: 'Uma senhora educada, que canta de ninar e não consegue dormir… Ai, minha Nossa Senhora.' }, { who: SACI, text: 'Ih. Agora eu sei quem é. Nina, fale baixo. Fale bem baixinho.' }],
          },
        ],
      },
      {
        name: 'Nana, Cuca', villain: 'cuca',
        about: 'Uma cama enorme flutua sobre o Porto, com sete travesseiros. Nela, uma senhora de touca, com olheiras até o focinho, segura o último minuto do dia na mão.',
        steps: [
          {
            kind: 'swarm', goal: 'Tire os Ferrões do céu dela',
            before: [{ who: SACI, text: 'Shhh! É a Cuca. A chefe. Ela só dorme uma noite a cada sete anos, e era para ser ESTA.' }, 'Mas a cidade não para quieta, aí ela segurou a noite do lado de fora. Que nem eu com a mochila na porta!', 'O silêncio tem que começar por alguém. Tire os últimos Ferrões do céu, herói. No feixe rosa. E… baixinho.'],
            after: ['Pronto. Já dá para ouvir o mar.', { who: CUCA, text: 'Quem está aí? São só cinco para as seis, por favor. Só mais um minutinho.' }, 'Ela foi tão educada. Eu quase pedi desculpa.'],
          },
          {
            kind: 'race', goal: 'Siga o vento atrás dos travesseiros',
            before: ['O vento levou os travesseiros dela, os sete! Estão dando voltas por cima dos prédios.', { who: MAROLA, text: 'Sete travesseiros! E eu com um só, e de alga.' }, 'Vá até o feixe azul-claro, herói, e passe pelos anéis: é o caminho que o vento fez. Pegue todos antes que caiam no mar!'],
            after: [{ who: CUCA, text: 'Ah. O de penas. Obrigada, menino. Este é o do lado frio.' }, { who: SACI, text: 'Eu, hã… também devolvo este. Estava emprestado. Desta vez fui eu.' }, 'Saci! Você confessou!'],
          },
          {
            kind: 'guard', goal: 'Proteja a antena durante o ensaio',
            before: ['Tive uma ideia! Todo mundo dorme com a cantiga dela. Mas quem é que canta para a Cuca? Ninguém!', 'Então a cidade inteira vai cantar pelo rádio. Só falta ensaiar. Proteja a antena do feixe anil!', { who: MAROLA, text: 'Eu faço a voz principal! NAAAANAAAA…' }, 'Proteja… de todo mundo, herói.'],
            after: [{ who: TENAZ, text: 'O ensaio foi pinça a pinça. Digo, nota a nota. Eu chorei.' }, { who: BOTO, text: 'Afinadíssimos. Menos uma. Mas um cavalheiro não comenta.' }, 'Está tudo pronto. Mas com esse barulho em volta da cama dela, ninguém vai ouvir cantiga nenhuma.'],
          },
          {
            kind: 'cuca', goal: 'Encontre a Cuca',
            before: [{ who: CUCA, text: 'Silêncio… por favor. É só uma noite. Uma. Eu ponho todos vocês para dormir há séculos.' }, 'Ela está lá em cima, na cama, no X lilás do mapa. Eu não sei como se luta com alguém que só quer dormir, herói.', { who: MAROLA, text: 'Do mesmo jeito que se cuida de neném, ora.' }],
            after: ['Bom dia, herói! São seis e pouco da manhã. De AMANHÃ! O pão assou, o sinal tocou, e a Matinta já está na porta da padaria. Eu dormi nove horas.', { who: SACI, text: 'Eu dei nó no cadarço de todo mundo enquanto vocês dormiam. Desta vez fui eu, e com muito orgulho.' }, { who: RATATOSK, text: 'Krrr… alô, Porto? Bom dia! Quer dizer, mais ou menos. O sol chegou aqui em Asgard atrasado. E com uma MORDIDA!' }, 'Uma mordida? No SOL?'],
          },
        ],
      },
    ],
  },
  // Planned in historia-porto-4.md.
  {
    name: 'A Mata Veio Buscar', until: '2027-06-06',
    chapters: [
      {
        name: 'O Lobo de Gravata', villain: 'lobisomem',
        about: 'A lua cheia não vai embora, e toda noite a mata engole mais uma rua. Um lobo enorme uiva em cima da prefeitura. De gravata.',
        steps: [
          {
            kind: 'tour', goal: 'Confira o mapa da cidade',
            before: ['Herói, a lua cheia está aí há uma semana, de dia e de noite, e tem um lobo uivando no porto! E o meu mapa ficou errado de novo!', 'Ontem a Rua das Gaivotas era uma rua. Hoje é uma goiabeira. Voe pelos feixes brancos e me diga o que ainda está no lugar.'],
            after: ['Três ruas viraram mato em uma noite! E ninguém plantou nada.', { who: MAROLA, text: 'Aqui em casa nasceu um pé de jabuticaba no meio da sala, minha filha. Não reclamei. Já estou no segundo balde.' }],
          },
          {
            kind: 'delivery', goal: 'Leve o café da manhã pelos telhados',
            before: ['Os cipós fecharam as portas do bairro inteiro! Ninguém consegue sair para comprar pão.', 'O padeiro deixou tudo no feixe amarelo. Vá pelos telhados, que lá o mato ainda não chegou!'],
            after: ['Todo mundo alimentado! Agora, me explique uma coisa: as árvores nasceram em fila. Como se estivessem procurando alguém, casa por casa.', { who: SACI, text: 'Hihihi! Procurando? Quem falou em procurar? Eu não falei nada. Olha, um passarinho!' }],
          },
          {
            kind: 'chase', goal: 'Alcance a pasta fujona',
            before: ['Roubaram uma pasta da prefeitura! Está no feixe verde, com um mensageiro. E… ouviu isso? AUUUU. Alguém vem correndo logo atrás.'],
            after: ['Recuperamos! São só declarações de imposto. Quem corre atrás disso?', { who: LOBISOMEM, text: 'Auuu… boa noite. Essa pasta é do meu escritório. Agradeço se não amassar. Eu mordo quando fico nervoso, e estou nervosíssimo.' }],
          },
          {
            kind: 'lobisomem', goal: 'Encare o Lobisomem',
            before: ['Ele está no X cor de areia do mapa, herói. Fecha a boca a cada uivo e pede desculpa. É o lobisomem mais educado que eu já vi.', { who: SACI, text: 'Esse aí? É o contador da mata! Cuidado, que ele morde. Mas aperta a sua mão depois.' }],
            after: [{ who: LOBISOMEM, text: 'Peço mil desculpas. A lua costuma durar uma noite. Com uma semana inteira de lua, a gente perde a compostura.' }, 'E quem está segurando a lua lá em cima?', { who: LOBISOMEM, text: 'A mata. Ela precisa de luz para procurar. Não me disseram o quê, e eu, por discrição, não perguntei.' }, { who: LOBISOMEM, text: 'E, se não for incômodo: ouvi cascos ontem, soltando faísca. A dona dos cascos não tinha cabeça. Literalmente.' }],
          },
        ],
      },
      {
        name: 'Fogo no Pescoço', villain: 'mula',
        about: 'Uma fogueira galopa pelo Porto toda noite e deixa o asfalto marcado de ferradura. Quem viu de perto jura que faltava alguma coisa. A cabeça.',
        steps: [
          {
            kind: 'race', goal: 'Siga o rastro de faíscas',
            before: ['Herói, tem marca de ferradura pegando fogo na avenida inteira! E o rastro vai direto para o mercado, que é todo de madeira.', 'Siga pelos anéis azuis antes que as faíscas cheguem lá!'],
            after: ['Chegou a tempo! O mercado está inteiro, só o milho virou pipoca.', { who: MAROLA, text: 'Cuidado com essa aí, minha filha. É a Mula sem Cabeça. No meu tempo a gente deitava no chão e escondia as unhas. Nunca soube por quê.' }],
          },
          {
            kind: 'swarm', goal: 'Apague a festa dos drones',
            before: ['Os drones Ferrão viram o fogo e acharam que era festa! Estão todos voando em volta, no feixe rosa, e soprando brasa para o lado das casas.'],
            after: ['Festa encerrada! Eu nunca tinha visto um drone de chapeuzinho.', { who: SACI, text: 'O chapeuzinho fui eu que… quer dizer, que coisa estranha! Quem será que fez isso?' }],
          },
          {
            kind: 'guard', goal: 'Proteja a antena da Nina',
            before: ['Tive uma ideia. Vou tocar uma música bem calma na antena, para ver se ela sossega. Fique no feixe anil e não deixe ninguém derrubar!'],
            after: ['Ela parou para ouvir! Ficou dez segundos quietinha do lado da antena. Aí alguém gritou, todo mundo correu, e ela se assustou e correu também.', { who: LOBISOMEM, text: 'Conheço a sensação. Eu uivo “boa noite”, e o quarteirão esvazia.' }],
          },
          {
            kind: 'mula', goal: 'Encare a Mula sem Cabeça',
            before: ['Ela está no X laranja do mapa. O freio de ferro está preso nela, e dá para ouvir daqui como incomoda. Ninguém nunca chegou perto para tirar.', { who: SACI, text: 'Eu falo a língua dela! Ela disse: “cadê todo mundo?”. Disse isso umas quarenta vezes, coitada.' }],
            after: ['Ela… ela está balançando o rabo? Herói, ela está balançando o rabo!', { who: SACI, text: 'Ela disse que hoje foi o melhor passeio da vida dela. E que o seu cabelo tem cheiro de poste. É elogio.' }, 'Ela está mostrando o caminho por onde veio. É a beira do rio. Espera, tem alguém cantando lá?', { who: MAROLA, text: 'Cantando no rio? Ai, meu São Pedro. Tampe os ouvidos, criatura.' }],
          },
        ],
      },
      {
        name: 'Não Olhe para o Rio', villain: 'iara',
        about: 'Uma voz sobe do rio todo fim de tarde. Os barcos pararam, os pescadores pararam, e está todo mundo virado para o mesmo lado, de boca aberta.',
        steps: [
          {
            kind: 'delivery', goal: 'Leve tampões aos pescadores',
            before: ['Herói, ninguém pesca há dois dias! Está todo mundo no cais, parado, olhando para a água com cara de bobo.', { who: MAROLA, text: 'É a Iara, minha filha. Fiz tampão de cera de abelha para todos. Está no feixe amarelo. Leve depressa, que o Zeca já está babando.' }],
            after: ['Funcionou! Acordaram todos com o pescoço duro.', { who: MAROLA, text: 'O meu avô remava de costas nesse trecho do rio. Dizia que era por educação. Hoje eu acho que não era, não.' }],
          },
          {
            kind: 'heavy', goal: 'Tire o Couraçado da ponte',
            before: ['Até um Couraçado parou para ouvir! Está pendurado em cima da ponte, no feixe laranja, e o trânsito parou embaixo. Se ele dormir ali, a ponte não aguenta.'],
            after: ['Ponte liberada! Juro que o Couraçado estava balançando no ritmo.'],
          },
          {
            kind: 'chase', goal: 'Recupere o espelho dela',
            before: ['Sumiu o espelho da Iara! Tem um mensageiro com ele no feixe verde. E antes que perguntem…', { who: SACI, text: 'Desta vez fui eu, sim. Queria ver se o meu gorro estava torto. Só que o drone pegou de mim, e aí já não é culpa minha!' }],
            after: [{ who: SACI, text: 'Estava torto mesmo.' }, { who: IARA, text: 'O meu espelho! Obrigada. É com ele que eu olho a trilha da mata, para ver se alguém voltou.' }],
          },
          {
            kind: 'iara', goal: 'Encare a Iara',
            before: ['Ela está no X verde-água do mapa. Eu fui dar uma espiada pela câmera e acordei quarenta minutos depois. Eu nem gosto dessa música!', { who: MAROLA, text: 'Os barcos só saem de lá quando ela deixar. E lembre do meu avô, criatura.' }],
            after: [{ who: IARA, text: 'Você foi a primeira pessoa em cem anos que me fez uma pergunta. Todos os outros só suspiram.' }, 'E por que tanta cantoria?', { who: IARA, text: 'Porque a mata esvaziou. Todos saíram para procurar o menino. Eu fiquei, para o caso de ele voltar. E cantei alto, para ele achar o caminho.' }, 'Que menino?', { who: IARA, text: 'O de cabelo de fogo. Aquele que nunca se perde. É por isso que ninguém sabe o que fazer.' }],
          },
        ],
      },
      {
        name: 'As Pegadas ao Contrário', villain: 'curupira',
        about: 'A mata chegou ao centro da cidade. Há pegadas por toda parte, e nenhuma faz sentido: quem as segue volta sempre ao mesmo lugar.',
        steps: [
          {
            kind: 'tour', goal: 'Siga as pegadas pela ilha',
            before: ['Herói, a mata chegou ao centro! Tem samambaia no semáforo. E tem pegada de criança por toda parte.', 'Segui uma por meia hora e cheguei… aqui, na minha própria porta. Voe pelos feixes brancos e veja se de cima elas fazem sentido.'],
            after: ['E aí? Também não? Todas dão voltas. É o rastro de alguém que andou, andou e não chegou.', { who: SACI, text: 'Hum. Hihi. Então. Sabe quando eu disse que ninguém estava procurando ninguém? Eu menti um pouquinho.' }],
          },
          {
            kind: 'race', goal: 'Corra atrás do assobio',
            before: ['Alguém está assobiando nas copas das árvores! O vento abriu um caminho no feixe azul-claro. Vá depressa, antes que o assobio suma!'],
            after: ['Quase! Eu vi um cabelo de fogo virando a esquina!', { who: SACI, text: 'É o Curupira! Meu primo. O dono da mata. Ele veio me visitar, eu disse “pode vir que é fácil”, e não era fácil. E ele não admite que se perdeu, nem morto!' }, 'Saci. A mata INTEIRA está aqui por causa disso?', { who: SACI, text: 'Desta vez fui eu. Um pouquinho.' }],
          },
          {
            kind: 'guard', goal: 'Proteja o caminho de casa',
            before: ['Já sei! Vou ler no rádio o caminho da mata, rua por rua, até ele chegar em casa. Fique no feixe anil e cuide da antena!', { who: LOBISOMEM, text: 'Trouxe o mapa. Com carimbo, três vias e firma reconhecida.' }],
            after: ['Li tudo! E ele… foi para o lado contrário. Exatamente o contrário!', { who: MAROLA, text: 'Mas é claro, minha filha! Olhe os pés do menino.' }, 'Os pés… AH! Preciso ler de trás para a frente! Mas ele não para de correr para me ouvir.'],
          },
          {
            kind: 'curupira', goal: 'Encontre o Curupira',
            before: [{ who: CURUPIRA, text: 'Fiu-fiuuu! Eu não estou perdido! Estou… passeando! Há um mês!' }, 'Ele está no X verde-limão do mapa, no meio das moitas. Só precisa parar quieto um minutinho, herói.', { who: MAROLA, text: 'O menino é bom de se esconder. Mas tem mania de deixar rastro. Pense bem antes de cutucar uma moita, que algumas espinham.' }],
            after: [{ who: CURUPIRA, text: 'Tá bom. Eu me perdi. Mas foi SÓ desta vez! E a culpa é do Saci!' }, '“Casa em chegue, árvore grande na, rio do depois…” Pronto! Li ao contrário, e ele entendeu tudo!', { who: LOBISOMEM, text: 'Carimbado. A Mula vai na frente, iluminando. Peço que ninguém corra dela.' }, { who: IARA, text: 'E eu canto no fim da estrada. Desta vez, podem olhar.' }, 'Olha lá… a mata está indo embora com ele! Deixou uma árvore em cada rua, com um bilhete: “para o caso de vocês se perderem”.', 'E a lua! Finalmente está minguando! Boa noite, Porto Áureo. De verdade.', { who: 'Ratatosk', text: 'Ufa! Achei! Chegou uma carta em Asgard, do tamanho de uma porta! É um convite para uns jogos. O Loki já aceitou por todo mundo. E apostou o trovão.' }],
          },
        ],
      },
    ],
  },
  // Planned in historia-porto-5.md.
  {
    name: 'O Boi que Não Queria Cair', until: '2027-08-08',
    chapters: [
      {
        name: 'Quem Bate?', villain: 'cabra',
        about: 'A maior festa do ano está pronta: fogueira, milho, bandeirinha. Só falta o Boi, que sumiu. E tem alguém no rádio com a voz de todo mundo.',
        steps: [
          {
            kind: 'tour', goal: 'Procure o Boi pela cidade',
            before: ['Herói, a festa do Boi é no fim do mês, e está tudo pronto! O som, a fogueira, as bandeirinhas. Só falta… o Boi. Ele não está no terreiro.', { who: MAROLA, text: 'Veludo preto, bordado de estrela, fita até o chão. Não é bicho que se perca, meu filho! Olhe do alto, pelos feixes brancos.' }],
            after: ['E aí? O padeiro viu o Boi na praça. A florista viu no cais. Os dois na mesma hora.', { who: SACI, text: 'Eu vi também! Atrás de você! Hihi, brincadeira. Desta vez não fui eu. Juro pelo gorro.' }],
          },
          {
            kind: 'delivery', goal: 'Reponha as bandeirinhas',
            before: ['Alguém MASTIGOU as bandeirinhas! Metade da rua! Tem até marca de dente. Leve estas novas, está tudo no feixe amarelo.', { who: LOBISOMEM, text: 'Sou o tesoureiro da festa. Peço recibo de cada bandeirinha. E declaro que o dente não é meu.' }],
            after: ['Ficou linda a rua! E olha que engraçado: a dona Zilda disse que EU bati na porta dela pedindo papel colorido. Eu nem saí daqui.'],
          },
          {
            kind: 'swarm', goal: 'Desfaça a confusão no rádio',
            before: [{ who: FAKE, text: 'Herói! Aqui é a Nina! Bé— quer dizer, oi! Não tem drone nenhum no feixe rosa. Pode ir dormir.' }, 'EI! Quem está falando? A Nina sou EU! Tem drone, sim, um monte! Vá para o feixe rosa!'],
            after: ['Ela mandou os drones para o lado errado, com a MINHA voz! E imitou até a minha risada!', { who: MAROLA, text: 'Voz dos outros, dente em papel… Minha avó não abria a porta de noite por causa dela. É a Cabra Cabriola!' }],
          },
          {
            kind: 'cabra', goal: 'Descubra quem bate',
            before: ['Ela entrou na nossa frequência, herói! Daqui em diante, se a voz no rádio disser qualquer coisa… pense duas vezes. Ela está no X amarelo-escuro do mapa.', { who: CABRA, text: 'Mentira! Eu sou a Nina, e a Nina é a cabra. Bééé. Confie em mim!' }],
            after: [{ who: CABRA, text: 'Ninguém nunca desobedece tão bem. Que falta de educação. Adorei. Quer dizer: detestei.' }, 'Devolva a minha voz! E as bandeirinhas! E o Boi!', { who: CABRA, text: 'O Boi? Passou por aqui. Correndo. Com um vaqueiro atrás. Desta vez a voz é minha mesmo.' }, { who: MAROLA, text: 'Um vaqueiro? De chapéu na cara? Ai, meu filho. Então é sério.' }],
          },
        ],
      },
      {
        name: 'O Laço do Vaqueiro', villain: 'vaqueiro',
        about: 'Um homem de chapéu na cara chegou ao Porto num cavalo de dar pena. Já ganhou todas as provas da cidade. Ele também procura o Boi.',
        steps: [
          {
            kind: 'race', goal: 'Corra na pista da vaquejada',
            before: ['Tem vaquejada no Porto! A pista passa por cima dos telhados, não me pergunte por quê. O vaqueiro bateu todos os recordes, num cavalo que parece meu avô. Siga os anéis azuis!'],
            after: ['Você bateu o recorde dele! E ele nem ficou para ver. Já tinha ido embora.', { who: MAROLA, text: 'É ele mesmo. Ganha tudo, some antes do prêmio e nunca diz o nome. Minha mãe já contava essa história.' }],
          },
          {
            kind: 'chase', goal: 'Recupere o chocalho do Boi',
            before: ['Um mensageiro acaba de passar levando um chocalho. O chocalho do BOI! Está no feixe verde. Não deixe escapar!'],
            after: ['É o chocalho dele, sim. A corda não arrebentou: foi desamarrada, com cuidado. Com… um lacinho?', { who: SACI, text: 'Quem desamarra assim não está fugindo de ladrão. Está fugindo de festa. Hihi. Eu entendo de fugir.' }],
          },
          {
            kind: 'guard', goal: 'Proteja o aboio da Nina',
            before: [{ who: MAROLA, text: 'Boi não se chama gritando. Boi se chama cantando. É o aboio. A Nina vai cantar no rádio, da antena do feixe anil.' }, 'Eu?! Ao vivo?! Ai. Está bem. Proteja a antena, herói. E, por favor, não ria.'],
            after: ['Êêêê, boi… Alguém respondeu! Lá longe! Um mugido!', { who: VAQUEIRO, text: 'Bonito canto, moça. Obrigado. Agora sei para que lado ele foi.' }, 'Ah, não. Eu ajudei a pessoa errada?'],
          },
          {
            kind: 'vaqueiro', goal: 'Encare o Vaqueiro Misterioso',
            before: [{ who: VAQUEIRO, text: 'Saia do caminho, moço. Eu nunca perdi um laço, e hoje não é dia de começar.' }, 'Ele está no X cor de couro, no mapa. Cuidado com a corda dele, herói!'],
            after: [{ who: VAQUEIRO, text: 'Caí do cavalo. Fazia… nunca. Está bem. Eu só queria proteger o bicho.' }, 'Proteger? De quê?', { who: VAQUEIRO, text: 'Tem ouro no chifre dele. E ouro, moça, chama a dona.' }, { who: CABRA, text: 'Não é verdade! Não tem ouro nenhum! Bééé! …Quer dizer: tem, e ela já está vindo.' }],
          },
        ],
      },
      {
        name: 'A Dona do Ouro', villain: 'mae',
        about: 'Uma bola de fogo passeia pelos telhados toda noite, e tudo o que brilha na cidade está sumindo. Ela vem atrás do chifre do Boi.',
        steps: [
          {
            kind: 'delivery', goal: 'Esconda os enfeites da festa',
            before: ['Sumiram as tampas de panela, os sinos e o troféu do Vaqueiro! Tudo o que brilha! Esconda os enfeites da festa antes que ela veja. Estão no feixe amarelo.', { who: LOBISOMEM, text: 'E esconda o relógio da prefeitura, por favor. Eu já o cobri com a minha gravata.' }],
            after: ['Tudo escondido debaixo da rede de pesca. Ninguém procura ouro em cheiro de sardinha!', { who: MAROLA, text: 'Quem procura é a Mãe do Ouro, filha. Ela aponta onde tem tesouro. Aí todo mundo corre, e nunca acaba bem.' }],
          },
          {
            kind: 'heavy', goal: 'Derrube o Couraçado dourado',
            before: ['Herói, tem um Couraçado DOURADO no feixe laranja! Ela deve ter gostado dele. Continua sendo um Couraçado. Só que agora ofusca.'],
            after: ['Por baixo do ouro era ferrugem.', { who: CABRA, text: 'O que brilha é sempre ouro! Pode confiar! Bééé.' }],
          },
          {
            kind: 'race', goal: 'Siga a bola de fogo',
            before: [{ who: VAQUEIRO, text: 'Olhe lá. Bola de fogo, no meio do céu. Onde ela parar, tem coisa enterrada.' }, 'Ela está indo depressa! Siga os anéis azuis, herói!'],
            after: ['Ela parou em cima do terreiro da festa! E… acenou para você?'],
          },
          {
            kind: 'mae', goal: 'Fale com a dona do ouro',
            before: [{ who: MAE, text: 'Boa noite. Só vim buscar o que é meu. Tudo o que brilha é meu. É uma regra antiga, eu que fiz.' }, 'Ela está no X dourado-claro do mapa. Dona Marola mandou um recado: “lembre do que eu ensinei sobre doce de estranho”. Não sei o que ela quis dizer.'],
            after: [{ who: MAE, text: 'Setecentos anos, e você é a primeira pessoa que me disse “não, obrigado”. Fiquei sem saber onde pôr as mãos.' }, 'E o chifre do Boi?', { who: MAE, text: 'O chifre dele é de lata, pintado. Ele me contou, chorando. Está no terreiro, sozinho, ensaiando o fim.' }, 'Ensaiando… o fim?', { who: MAROLA, text: 'O fim do auto, filha. A parte em que o Boi cai. Eu faço essa cena há quarenta anos. Nunca perguntei para ele.' }],
          },
        ],
      },
      {
        name: 'O Fim da Festa', villain: 'boi',
        about: 'É a noite do Boi. A fogueira está acesa, a cidade inteira veio, e a estrela da festa está sozinha no terreiro, ensaiando o próprio fim.',
        steps: [
          {
            kind: 'tour', goal: 'Acenda as fogueiras',
            before: ['É hoje, herói! Acenda as fogueiras pela cidade, nos feixes brancos. Dona Marola disse que o Boi vem se houver luz.', { who: MAROLA, text: 'Ele vem. Sempre veio. Quarenta anos, e eu achando que era porque ele gostava do fim.' }],
            after: ['A cidade está toda acesa! E escute: um chocalho. Ele está chegando!'],
          },
          {
            kind: 'swarm', goal: 'Proteja o terreiro',
            before: ['Drones! Justo hoje! Eles viram as fogueiras e vêm todos para o feixe rosa. Nenhum Ferrão entra nesta festa!', { who: VAQUEIRO, text: 'Eu seguro o portão. Meu cavalo segura o outro.' }],
            after: [{ who: CABRA, text: 'Foi horrível! Detestei ajudar! Não me convidem nunca mais! Bééé!' }, 'Ela quer dizer que adorou.'],
          },
          {
            kind: 'guard', goal: 'Proteja a transmissão do auto',
            before: ['Vou transmitir o auto ao vivo, para a cidade inteira! Proteja a antena, no feixe anil.', { who: MAROLA, text: 'Eu faço a Catirina. Conheço cada fala. O Boi dança, o Boi cai, todo mundo chora, o Boi levanta. Igualzinho, sempre.' }],
            after: ['Está no ar! Herói… o Boi não está dançando. Está parado no meio do terreiro. Está olhando para você.'],
          },
          {
            kind: 'boi', goal: 'Dance com o Boi',
            before: [{ who: BOI, text: 'Todo ano eu caio. Todo ano aplaudem. Alguém já perguntou se dói?' }, 'Ele está no X cor-de-rosa do mapa, herói. Não sei o que dizer. Isso não está no roteiro.'],
            after: [{ who: BOI, text: 'Você não bateu. A plateia inteira pediu, e você sentou do meu lado.' }, { who: MAROLA, text: 'Eu… esqueci a fala. Quarenta anos, e esqueci. Então vou inventar: “E o Boi não morreu, não. O Boi cansou, descansou e foi dançar!”' }, { who: MAE, text: 'Eu empresto o brilho. Emprestar é novo para mim.' }, { who: LOBISOMEM, text: 'Com recibo.' }, 'Estão todos dançando: o Boi, a Cabra, o Vaqueiro, o cavalo do Vaqueiro… Vá também, herói. A cidade está bem. A gente fica até de manhã!'],
          },
        ],
      },
    ],
  },
  // Planned in historia-porto-6.md.
  {
    name: 'O Saci sem Gorro', until: '2027-10-10',
    chapters: [
      {
        name: 'Uma Perna Só', villain: 'perna',
        about: 'O Saci perdeu o gorro e anda pela cidade devagar, sem rir de nada. Enquanto isso, uma perna enorme, de sapato de baile, passa rasteira em todo mundo.',
        steps: [
          {
            kind: 'tour', goal: 'Procure o gorro do Saci',
            before: ['Herói, o Saci está aqui na torre. Sentado. Quieto. Eu ofereci pandeiro, café, um cadarço para dar nó… nada. Ele perdeu o gorro.', { who: SACI, text: 'Foi no cais. Ou na praça. Um vento forte levou. Procure pelos feixes brancos. E não precisa ter pressa.' }],
            after: ['Nada no cais, nada na praça. Que estranho: aqui na torre eu anoto o vento de hora em hora, e ontem não ventou.', { who: SACI, text: 'Vento de Saci não aparece em caderno.' }],
          },
          {
            kind: 'delivery', goal: 'Entregue os gorros da Dona Marola',
            before: [{ who: MAROLA, text: 'Coitadinho! Passei a noite tricotando gorro novo para ele, e já fiz para a vizinhança toda. Está tudo no feixe amarelo, meu filho!' }, 'Um deles tem três pontas. Outro tem manga.'],
            after: [{ who: SACI, text: 'Agradeço muito. Este aqui é… uma meia?' }, { who: MAROLA, text: 'É o melhor de todos!' }, 'Ele não riu, herói. Nem da meia. Agora eu estou preocupada de verdade.'],
          },
          {
            kind: 'chase', goal: 'Alcance o ladrão de sapato',
            before: ['Sumiu um sapato da vitrine do salão de baile! Só um pé! O mensageiro está no feixe verde.', { who: SACI, text: 'Só um pé? Não olhe para mim. Eu ando descalço.' }],
            after: ['Peguei o sapato! É número… oitenta e quatro? Quem calça oitenta e quatro?', { who: MAROLA, text: 'Um pé só, desse tamanho, e que gosta de baile… Uma prima minha, do Recife, viu uma dessas. Correu três quarteirões!' }],
          },
          {
            kind: 'perna', goal: 'Dance com a Perna Cabeluda',
            before: ['É uma PERNA, herói! Sozinha! Pulando! Está no X roxo do mapa, e a cidade inteira olha para ela, olha para o Saci e olha para ela de novo.', { who: SACI, text: 'Não é minha! Que falta de respeito! A minha é MUITO mais elegante!' }],
            after: ['Ela só queria um par para dançar. O salão abriu a porta, e agora o par dela é o cabide. Ele é ótimo. Ah! Olhe o cadarço dela: tem um fio de lã vermelha preso.', { who: CURUPIRA, text: 'E um nó. Conheço esse nó. Ninguém desfaz. Eu iria atrás de quem o deu, mas vocês sabem como eu sou com direções.' }, { who: SACI, text: 'Lã vermelha tem em todo lugar. Vamos procurar no farol. Bem longe daqui.' }],
          },
        ],
      },
      {
        name: 'O Nó que Ninguém Desfaz', villain: 'fulo',
        about: 'Todos os fios do Porto viraram uma trança só: varal, luz, corda de barco. O nó do fio vermelho é igualzinho. E a dona dele não gosta de visita sem aviso.',
        steps: [
          {
            kind: 'race', goal: 'Siga a ponta da trança',
            before: ['Herói, alguém TRANÇOU a cidade! Os fios de luz, os varais, as cordas dos barcos… é tudo uma trança só! Siga a ponta, pelos anéis azuis.', { who: MAROLA, text: 'Meu barco está amarrado no poste, o poste no varal, e o varal no gato do vizinho!' }],
            after: ['A ponta vai dar na mata. E adivinhe: é o mesmo nó do fio vermelho.', { who: SACI, text: 'Coincidência. Eu disse farol. Alguém já olhou no farol?' }, 'Olhei, Saci. O faroleiro disse que você não aparece lá há um mês.'],
          },
          {
            kind: 'guard', goal: 'Proteja a conversa dos vizinhos',
            before: [{ who: CURUPIRA, text: 'Deixe comigo! Ela é minha vizinha. Vou chamá-la pelo rádio, com muita educação. COMADRE! Ô, COMADRE!' }, 'Não deixe ninguém interromper, herói. A antena fica no feixe anil.', { who: FULO, text: 'Curupira? Você ainda está perdido?' }],
            after: [{ who: CURUPIRA, text: 'Eu NÃO estou perdido! Estou na cidade porque quero! Faz quatro meses!' }, { who: FULO, text: 'Passou gente por aqui. Voando, fazendo barulho, sem um “com licença”. Eu tranço quando fico nervosa.' }],
          },
          {
            kind: 'swarm', goal: 'Tire os Ferrões da mata',
            before: ['Ferrões, no feixe rosa! Estão entrando na mata aos montes, e NENHUM pediu licença!', { who: FULO, text: 'Um deles pisou num ninho. Pi-sou. Num. Ni-nho.' }],
            after: ['Limpou tudo! E o ninho está inteiro: o passarinho até cantou no rádio.', { who: CURUPIRA, text: 'Ela agradece. Quer dizer, ela não disse nada. Mas parou de trançar o poste.' }],
          },
          {
            kind: 'fulo', goal: 'Visite a Comadre Fulozinha',
            before: [{ who: FULO, text: 'Ninguém mais pede licença. Ninguém mais traz nada. No tempo da sua avó, vinham com as mãos ocupadas.' }, { who: MAROLA, text: 'É verdade. Minha avó nunca entrou naquela mata de mãos vazias. O que era mesmo que ela levava?' }, 'Ela está no X verde do mapa, herói. Comporte-se.'],
            after: [{ who: FULO, text: 'O nó é meu, sim. Dei no gorro para ele não cair. Ficava grande na cabeça do menino.' }, 'Que menino? O Saci?', { who: FULO, text: 'O Saci? Não, filha. O Saci eu conheço desde pequeno. Era outro. Descalço, risonho e muito sozinho.' }, { who: SACI, text: 'Olhem, um passarinho!' }, 'Saci… essa você já usou.'],
          },
        ],
      },
      {
        name: 'Em Cima do Telhado', villain: 'pisa',
        about: 'Ninguém dorme no Porto. Tem gente pulando em telhado, e a dona dos telhados está furiosa. Ela ouve tudo o que acontece lá em cima. Tudo mesmo.',
        steps: [
          {
            kind: 'tour', goal: 'Acorde a cidade com jeito',
            before: ['Herói, foi noite de festa na padaria. A cidade inteira jantou DUAS vezes e dormiu de barriga para cima. Passe pelos feixes brancos e acorde o povo, com jeito.', { who: MAROLA, text: 'Minha avó dizia: jantou muito, durma de lado. Senão, ela vem.' }],
            after: ['Todo mundo de pé! Ela quem, Marola?', { who: MAROLA, text: 'A do tamanco. TOC, TOC, TOC no telhado. Você nunca ouviu?' }, { who: SACI, text: 'Eu nunca ouvi. E não era eu, também. Ninguém perguntou, mas não era.' }],
          },
          {
            kind: 'heavy', goal: 'Tire o Couraçado do telhado',
            before: ['Um Couraçado encalhou bem em cima do melhor telhado do Porto, no feixe laranja.', { who: PISA, text: 'MEU telhado! Aquela telha do canto levou quarenta anos para ficar do jeito que eu gosto!' }],
            after: [{ who: PISA, text: 'Hum. Obrigada. Agora diga ao moleque do redemoinho que PARE de pular. Eu trabalho à noite!' }, 'Moleque? Do redemoinho? Saci!', { who: SACI, text: 'O gorro eu perdi… no telhado! Isso! No telhado. Agora eu lembrei.' }, 'Com esta são três histórias, Saci.'],
          },
          {
            kind: 'chase', goal: 'Siga o redemoinho pequeno',
            before: ['Olhe ele lá! Um redemoinho pequeno, no feixe verde, tropeçando em todas as antenas do bairro. Atrás dele!', { who: LOBISOMEM, text: 'Já são onze antenas. Eu tenho a lista. E a multa.' }],
            after: ['Escapou… Ele não sabe virar para a esquerda, mas corre! E deu para ouvir uma coisa: ele estava rindo.', { who: SACI, text: 'Rindo… com o MEU gorro. Quer dizer. Que gorro? Eu não disse nada.' }],
          },
          {
            kind: 'pisa', goal: 'Suba ao telhado da Pisadeira',
            before: [{ who: PISA, text: 'Chega. Antena no chão, telha quebrada, risada à meia-noite. Quem pisa aqui SOU EU.' }, 'Ela sabe quem é o menino, herói. Está no X azul-claro do mapa. E não pise forte!'],
            after: [{ who: PISA, text: 'O tal menino? Mora no alto da torre velha. Ri sozinho. E chora depois, achando que ninguém escuta. Eu moro no telhado, querido. Escuto tudo.' }, 'Saci. O vento, o farol, o telhado. Chega de histórias.', { who: SACI, text: 'Está bem! Eu… apostei. Uma corrida, numa perna só. Um menino disse que ganhava de mim. E ganhou. Ninguém nunca tinha ganhado.' }, 'Ah, Saci. Por que não contou antes?', { who: SACI, text: 'Porque sem gorro eu sou só um menino que pula. E eu queria que vocês continuassem rindo.' }],
          },
        ],
      },
      {
        name: 'A Aposta', villain: 'romao',
        about: 'O menino do redemoinho tem um gorro grande demais e um nome que ninguém conhece. O Saci quer falar com ele. Sem gorro, sem vento e sem piada pronta.',
        steps: [
          {
            kind: 'delivery', goal: 'Devolva o que ele tirou do lugar',
            before: ['Herói, a cidade acordou trocada: o sino está na peixaria, e o peixe, no campanário. Devolva tudo, pelos feixes amarelos.', { who: MAROLA, text: 'Cada coisa tem um bilhete. Ninguém leu, porque a letra é um horror.' }],
            after: [{ who: MAROLA, text: 'Coloquei os óculos. Aqui diz: “Fui eu. Assinado: Romãozinho.” Em TODOS.' }, 'Romãozinho? E todo mundo dizendo que foi o Saci…', { who: SACI, text: 'Vinte anos levando a fama pelas travessuras dele. E eu nunca perguntei de quem eram.' }],
          },
          {
            kind: 'race', goal: 'Atravesse os redemoinhos tortos',
            before: ['Ele encheu o céu de redemoinhos, pelos anéis azuis! Mas são todos tortos.', { who: SACI, text: 'É o gorro. Ele obedece a quem sabe pular. E o menino só sabe correr.' }],
            after: ['Passou por todos! No último, ouvi uma voz pequena: “Alguém viu? Fui eu que fiz!”', { who: ROMAO, text: 'Eu não disse nada! Quem falou foi… o Saci! Quer dizer, o Saci sou eu!' }],
          },
          {
            kind: 'guard', goal: 'Proteja o Saci no ar',
            before: ['O Saci pediu o microfone. Ao vivo, sem gorro e sem piada pronta. Cuide da antena, herói, no feixe anil.', { who: SACI, text: 'Alô, Porto. Aqui é o Saci. Eu não perdi o gorro para o vento. Perdi uma aposta. E fiquei com vergonha.' }],
            after: [{ who: SACI, text: 'Romãozinho, se você está ouvindo: a corrida foi justa. E as suas travessuras são muito boas. Eu devia ter dito isso antes.' }, { who: MAROLA, text: 'Olhem só. A cidade inteira parou para escutar. E ele não fez nem uma piada.' }],
          },
          {
            kind: 'romao', goal: 'Ajude o Saci a falar com o Romãozinho',
            before: [{ who: ROMAO, text: 'É mentira! Ninguém nunca lembra de mim. Agora o Saci sou EU!' }, { who: SACI, text: 'Eu vou com você, herói. Devagar, que é numa perna só. Peguei emprestada a peneira da Marola.' }, 'Eles estão no X vermelho do mapa. Vá, e não perca o Saci de vista!'],
            after: [{ who: SACI, text: 'O gorro? Já ponho. Antes, uma. O que o tomate foi fazer no banco? Foi tirar extrato!' }, 'Saci… essa é PÉSSIMA. A cidade inteira está rindo!', { who: SACI, text: 'Sem gorro! Viram? Perdi a aposta cedo demais.' }, { who: MAROLA, text: 'E este é seu, menino. Verde, do tamanho certo. Bordei o seu nome, para ninguém mais errar.' }, 'No dia seguinte sumiu o pandeiro da torre. Isso só pode ser coisa do ROMÃOZINHO!', { who: ROMAO, text: 'FUI EEEEEU!' }, { who: HEIMDALL, text: 'Nina? Conte as cores da ponte para mim, por favor. Eu contei três vezes. Está faltando uma.' }],
          },
        ],
      },
    ],
  },
  // Planned in historia-porto-7.md.
  {
    name: 'O Navio sem Ninguém', until: '2027-12-05',
    chapters: [
      {
        name: 'Todo Aceso', villain: 'alamoa',
        about: 'Um navio com todas as luzes acesas encostou no cais. Mesa posta, sopa quente, música tocando. Ninguém dentro. E a Dona Marola, que tem causo até sobre parafuso, diz que não sabe de nada.',
        steps: [
          {
            kind: 'tour', goal: 'Conte os passageiros do navio',
            before: ['O Heimdall tinha razão! Tem um navio todo aceso no cais, do lado oeste. Eu entrei. A mesa está posta, a sopa está quente e tem uma vitrola tocando. Gente? Nenhuma. Dê uma volta pelos feixes brancos e conte você também.', { who: SACI, text: 'Sopa quente? E ninguém para tomar? Que desperdício. Eu volto já.' }],
            after: ['Zero passageiros. Eu medi o casco: está morno. Navio não fica morno. Dona Marola, a senhora já viu uma coisa dessas?', { who: MAROLA, text: 'Eu? Não. Nunca. Não sei de navio nenhum. Que navio? Tenho que ir. O peixe está no fogo.' }],
          },
          {
            kind: 'race', goal: 'Mostre o caminho aos barcos',
            before: ['Apareceu uma luz branca no alto do prédio mais alto, e os barcos estão indo todos para o lado errado! Passe pelos anéis azuis, para eles seguirem você!', { who: SACI, text: 'A sopa é ótima. Tinha um lugar com o meu nome. Quer dizer: agora tem.' }],
            after: ['Deu certo! Mas a luz não apagou. Ela… fez uma reverência?'],
          },
          {
            kind: 'guard', goal: 'Chame o capitão pelo rádio',
            before: ['Vou chamar o capitão do navio. Proteja a antena no feixe anil: esse sinal tem que chegar!', { who: HONORATO, text: 'Boa noite. Desculpe a hora. É que eu só falo à noite. Se acharem um casaco comprido no cais, é meu. Busco de manhã.' }],
            after: ['O capitão não atendeu. Mas alguém lá dentro aumentou a música. E quem é esse moço educado? Dona Marola?', { who: MAROLA, text: 'Não conheço nenhum Honorato.' }, 'Dona Marola… ele não disse o nome.'],
          },
          {
            kind: 'alamoa', goal: 'Apague o espetáculo',
            before: [{ who: ALAMOA, text: 'Respeitável público! Olhem para cá! Todos! Não, você aí atrás também!' }, 'É ela a luz! Está no X cor de coral. Trouxe a própria plateia… são espelhos? Ela arrumou os espelhos do salão do navio e nem olhou para eles.'],
            after: [{ who: ALAMOA, text: 'Vim de navio, claro. Primeira classe. O capitão? Que capitão? Querida, naquele navio só tem passageiro.' }, { who: SACI, text: 'Nina, achei o casaco do moço. Está dobrado no cais. É bem comprido. E é de… escama.' }, { who: MAROLA, text: 'Deixem o casaco aí. Ele busca de manhã. Quer dizer… eu acho. Sei lá. Boa noite.' }],
          },
        ],
      },
      {
        name: 'Três Idades', villain: 'barba',
        about: 'O navio amanheceu do outro lado da ilha, com a âncora no fundo, no mesmo lugar de antes. E na rua apareceu uma poça que não seca. De manhã brinca nela um menino; de noite, um velho. É a mesma pessoa.',
        steps: [
          {
            kind: 'delivery', goal: 'Entregue toalhas secas',
            before: ['O navio mudou de lugar! Está do lado leste. Só que a âncora ficou no lado oeste, no fundo, onde estava. Quem é que sai andando e esquece a âncora? Ah, e leve toalhas para os telhados, no feixe amarelo. Metade da cidade foi… abraçada.', { who: MAROLA, text: 'Lado leste? Ela sempre gostou de ver o sol nascer. O navio. Eu disse “ele”. O navio.' }],
            after: [{ who: SACI, text: 'Um homem enorme me abraçou, Nina. Eu tenho UMA perna. Quase caí na poça com ele.' }, 'A senhora disse “ela”, Dona Marola.'],
          },
          {
            kind: 'heavy', goal: 'Defenda a poça',
            before: ['Tem um Couraçado bebendo a poça de canudinho! No feixe laranja! E a poça está… rosnando?'],
            after: ['A poça voltou a encher sozinha. Eu queria ter uma explicação para isso. Anotei: “poça”.'],
          },
          {
            kind: 'chase', goal: 'Recupere a lista de passageiros',
            before: ['Um mensageiro fugiu com a lista de passageiros do navio, no feixe verde! Se ninguém embarcou, por que existe uma lista?'],
            after: ['Está em branco! Não, espere. Tem uns nomes rabiscados a lápis. Letra de criança. “Eu.” “Minha boneca.” “O capitão, que sou eu.”', { who: MAROLA, text: '(chiado no rádio)' }, 'Dona Marola? A senhora ficou quieta. A senhora NUNCA fica quieta.'],
          },
          {
            kind: 'barba', goal: 'Aceite um abraço',
            before: [{ who: BARBA, text: 'Vem cá! Ninguém mais me abraça! Só um abraço! Um! …Está bem, dois.' }, 'Está no X cor de fogo, dentro da poça. Hoje de manhã ele tinha cinco anos. Cuidado: eu acho que ele não sabe a força que tem.'],
            after: [{ who: BARBA, text: 'Eu conheço essa letra! A menina do cais. Ela tinha sete anos e perguntava TUDO. Eu tinha… bom, depende da hora.' }, { who: MAROLA, text: 'Essa letra é minha. Eu tinha sete anos. Achei que ninguém fosse guardar isso.' }, 'Dona Marola? Alô? …Ela desligou o rádio.'],
          },
        ],
      },
      {
        name: 'Quem Virou o Barco?', villain: 'caninana',
        about: 'Os barcos do porto amanheceram de cabeça para baixo, em fila, muito bem arrumados. No rádio, o moço educado suspira: “É a minha irmã.” Ela só queria que alguém olhasse. Para ela, de preferência.',
        steps: [
          {
            kind: 'tour', goal: 'Desvire os barcos',
            before: ['Os barcos amanheceram de cabeça para baixo! Em fila! Por ordem de tamanho! Passe pelos feixes brancos e desvire um por um.', { who: HONORATO, text: 'Boa noite. Peço desculpas. É a minha irmã. Ela não faz por mal. Quer dizer… um pouco.' }],
            after: ['Pronto, todos em pé. Espere. O primeiro já virou de novo. E tem alguém rindo.', { who: SACI, text: 'Virar tudo ao contrário e sair rindo? Nina, essa menina tem TALENTO.' }],
          },
          {
            kind: 'swarm', goal: 'Defenda o navio',
            before: ['Os Ferrões estão atacando o navio! No feixe rosa! E o navio… o navio se ENCOLHEU. Navio não se encolhe!'],
            after: ['Vou anotar. Item um: casco morno. Item dois: mudou de lugar sem a âncora. Item três: se encolheu. Item três, de novo: SE ENCOLHEU.', { who: HONORATO, text: 'Ela se assusta com barulho. O navio, digo. Obrigado por cuidar dela.' }],
          },
          {
            kind: 'delivery', goal: 'Leve as desculpas',
            before: [{ who: HONORATO, text: 'Escrevi um pedido de desculpas para cada dono de barco, com flores. Pode levar, no feixe amarelo? Eu mesmo iria, mas de dia eu… fico um pouco comprido.' }],
            after: [{ who: CANINANA, text: 'Flores? FLORES, Honorato? Eu passo a noite inteira virando barco e você manda FLORES?' }, { who: HONORATO, text: 'Boa noite, Maria.' }],
          },
          {
            kind: 'caninana', goal: 'Encontre a irmã divertida',
            before: [{ who: CANINANA, text: 'Ele é o bonzinho. Eu sou a divertida. Quer ver como se vira um herói?' }, 'Está no X amarelo! Ela tirou as escotilhas do navio e pôs no meio da rua. Quem é que anda por aí com as próprias portas?'],
            after: [{ who: CANINANA, text: 'Sabe por que eu estou brava? Vocês entraram, jantaram e limparam os pés. Na MINHA MÃE.' }, 'Eu… o quê? Quem? ONDE é que eu limpei os pés?', { who: MAROLA, text: 'Nina, minha filha. Sente-se. Está na hora de eu contar um causo. O único que eu nunca contei.' }],
          },
        ],
      },
      {
        name: 'Subam a Bordo', villain: 'cobra',
        about: 'A Dona Marola conta, enfim, o causo que faltava. Ela tinha sete anos quando um navio aceso encostou no cais, e subiu sozinha. Prometeu voltar e trazer todo mundo. O navio esperou.',
        steps: [
          {
            kind: 'guard', goal: 'Ponha o causo no ar',
            before: [{ who: MAROLA, text: 'Vou contar ao vivo, para a cidade inteira. Protejam essa antena, no feixe anil. Eu demorei sessenta anos para ter coragem. Não quero começar de novo.' }, { who: MAROLA, text: 'Eu tinha sete anos. Não era um navio. Era uma cobra do tamanho de um rio, acesa por dentro, e a pessoa mais educada que eu já conheci. Jantei lá. Prometi voltar com todo mundo.' }],
            after: [{ who: MAROLA, text: 'Contei em casa. Riram. Contei na escola. Riram mais. Aí parei de contar. E comecei a contar OUTRAS histórias, para ninguém reparar na que faltava.' }, 'Dona Marola… ninguém está rindo. O telefone da rádio não para. Todo mundo quer saber a que horas é o embarque.'],
          },
          {
            kind: 'delivery', goal: 'Entregue as passagens',
            before: ['Imprimi uma passagem para cada um! Leve aos telhados, no feixe amarelo. O preço está escrito no verso: uma história.', { who: SACI, text: 'Eu quero três! Uma para mim, uma para o gorro e uma para a sopa.' }],
            after: [{ who: BARBA, text: 'Eu vou! Eu já estava lá! Eu vou de novo!' }, { who: ALAMOA, text: 'Primeira classe. Perto de um espelho, por favor.' }],
          },
          {
            kind: 'race', goal: 'Alcance o navio',
            before: ['O navio soltou as cordas! Ela acha que ninguém vem! Passe pelos anéis azuis e alcance o navio antes que ele desapareça!', { who: HONORATO, text: 'Mamãe é orgulhosa. Ela não diz que está triste. Ela diz que está tarde.' }],
            after: ['Ela parou! Ela virou! Ela está… saindo da água. Gente, ela é ENORME.'],
          },
          {
            kind: 'cobra', goal: 'Aceite o convite',
            before: [{ who: COBRA, text: 'Boa noite. A mesa está posta há sessenta anos. Vocês me olham da calçada, tiram retrato e vão embora. Hoje eu fecho a cidade inteira aqui dentro, se for preciso. Com sobremesa.' }, { who: CANINANA, text: 'Mãe! MÃE! Que vergonha.' }, 'Está no X dourado! Cuidado, ela está magoada. E é muito, muito comprida.'],
            after: [{ who: COBRA, text: 'Você voltou. Está mais alta.' }, { who: MAROLA, text: 'E você está do mesmo tamanho. Trouxe todo mundo. Desculpe a demora.' }, { who: HONORATO, text: 'O sol já vai nascer, e eu ainda estou em pé, e ainda sou eu. Alguém guardou o meu casaco? …Podem ficar com ele.' }, 'Jantamos todos! O navio partiu de manhã, com as janelas cheias. Ela disse que volta todo ano. E a Dona Marola desceu cantando.', { who: RATATOSK, text: 'Psiu. Nina? Está me ouvindo? Estou falando BAIXO, repare. Está chegando a noite mais comprida do ano, e tem alguém batendo de porta em porta aqui. São treze. Eu contei. E sumiram TODAS as colheres.' }],
          },
        ],
      },
    ],
  },
];

/** The browser remembers how many steps were won in each world, counted from its first chapter: add new ones only at the end. */
export const CAMPAIGNS = {
  porto: { place: 'Porto Áureo', speaker: 'Nina, da torre de rádio', seasons: PORTO },
  /** Still to be written: a story of its own, not the one of Porto Áureo told again. */
  asgard: { place: 'Asgard', speaker: 'Ratatosk, o esquilo mensageiro', seasons: ASGARD },
};
export type WorldName = keyof typeof CAMPAIGNS;

const planOf = (seasons: Season[]) => seasons.flatMap(({ chapters }, s) => chapters.flatMap((chapter, i) => chapter.steps.map((step, k) => ({ step, chapter, season: s + 1, number: i + 1, at: k + 1 }))));
/** The seasons with all their chapters out and won, from 1. done: steps won in that world. */
export function seasonsDone(world: WorldName, done: number) {
  let end = 0;
  return CAMPAIGNS[world].seasons.flatMap(({ chapters }, i) => {
    end += chapters.reduce((n, { steps }) => n + steps.length, 0);
    return chapters.length === SEASON_LENGTH && done >= end ? [i + 1] : [];
  });
}
/** Seconds a line stays on screen: enough for a child to read it. */
const timeFor = (line: string) => 2.5 + line.length * 0.065;

/** done: steps won before. */
export function createCampaign(world: WorldName, done: number) {
  const { seasons, speaker } = CAMPAIGNS[world], PLAN = planOf(seasons);
  const voice = (line: Line) => (typeof line === 'string' ? { who: speaker, text: line } : line);
  done = Math.min(done, PLAN.length);
  /** A chapter just finished keeps the panel until its end is told. */
  let ended: ReturnType<typeof planOf>[number] | null = null, ending = 0;
  const queue = (PLAN[done]?.step.before ?? []).map(voice);
  let left = queue.length ? timeFor(queue[0].text) : 0;
  return {
    get done() { return done; },
    /** What to do now; null when the story is over. */
    get step(): Step | null { return PLAN[done]?.step ?? null; },
    /** What is being said, or '', and by whom. */
    get line() { return queue[0]?.text ?? ''; },
    get speaker() { return queue[0]?.who ?? speaker; },
    /** Steps written so far; none while the world waits for its story. */
    steps: PLAN.length,
    /** Number of the chapter being played, 0 when the story is over. */
    get chapter() { return PLAN[done]?.number ?? 0; },
    get season() { return PLAN[done]?.season ?? seasons.length; },
    get title() {
      const told = ended ?? PLAN[done];
      return told ? `Capítulo ${told.number}: ${told.chapter.name}` : '';
    },
    get goal() {
      const now = PLAN[done];
      return ended ? 'Capítulo completo!' : now ? `${now.at} de ${now.chapter.steps.length}: ${now.step.goal}` : '';
    },
    /** Time passes only while the lines can be read. */
    update(dt: number) {
      if (!queue.length || (left -= dt) > 0) return;
      queue.shift();
      if (queue.length) left = timeFor(queue[0].text);
      if (ended && --ending <= 0) ended = null;
    },
    /** A mission was won. 'step' when it was the one of the story, 'chapter' when it was the last of its chapter. */
    win(kind: Kind): 'step' | 'chapter' | null {
      const now = PLAN[done];
      if (now?.step.kind !== kind) return null;
      const next = PLAN[++done], over = next?.chapter !== now.chapter;
      ended = over ? now : null;
      ending = now.step.after.length;
      queue.splice(0, Infinity, ...[...now.step.after, ...(next?.step.before ?? [])].map(voice));
      left = queue.length ? timeFor(queue[0].text) : 0;
      return over ? 'chapter' : 'step';
    },
  };
}
export type Campaign = ReturnType<typeof createCampaign>;
