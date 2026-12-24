# Modelos 3D para jogos: resumo das 15 etapas

Fonte: [artigo de Kensei (@0xKense1)](https://x.com/0xKense1/status/2118717647357395170), 6 nov. 2026.

Resumo em português. Os prompts abaixo foram reescritos com a mesma função, não são os textos do autor; os originais estão no link. Troque o que estiver entre `[colchetes]`.

## Rota

**1. Escolher a rota.** Objeto mensurável (arma, prédio, veículo): Python no Blender, sem custo. Forma orgânica (personagem, criatura): gerador. Opções de gerador:

- Hunyuan3D 2.0 na própria GPU: grátis. Oficialmente pede 16 GB de vídeo; há versão portátil para 8 GB, com qualidade menor. A licença exclui UE, Reino Unido e Coreia do Sul.
- Tripo: cerca de US$ 0,20 a 0,60 por modelo, conforme a textura.

## Objetos por código

**2. Referência mensurável.** Vistas em perspectiva levam a medidas chutadas e peças soltas.

> Desenhe [objeto] em vista lateral ortográfica, com fundo branco, cor chapada e sem sombra. Repita de frente e de cima na mesma escala, com o objeto inteiro no quadro.

**3. Medidas antes da geometria.** Corrigir um número é barato; refazer o modelo, não.

> A partir das vistas, liste em `parts.json` cada peça de [objeto]: posição e dimensões em cm, cor e peça de apoio. Não modele até eu aprovar.

**4. Regras fixas e uma peça por vez.** Deixe no `CLAUDE.md` unidades, origem, orientação, teto de triângulos (exemplo do autor: 2.000), até 3 materiais e limite de 3 correções. Use uma sessão nova por peça.

> Modele só a peça [nome] de `parts.json`, extrudando o contorno extraído da referência. Compare o render com a imagem, informe os desvios em cm e corrija em até 3 rodadas.

**5. Conferir a montagem e exportar.**

> Monte as peças e acuse qualquer folga entre peças ligadas. Compare as dimensões com `parts.json`, conte os triângulos, mostre renders de três ângulos e exporte GLB e FBX.

Para prédios, peça um gerador parametrizado:

> Crie um script com uma função por tipo de prédio, controlada por medidas, andares, telhado e cor. Gere 10 variações por semente e mostre todas lado a lado.

## Personagens por gerador

**6. Prancha do personagem.** Mãos vazias: o que estiver nelas se funde à malha.

> Prancha ortográfica de [personagem] de frente, lado direito e costas, mesma altura, em A-pose, braços e pernas afastados, mãos vazias, luz uniforme e fundo cinza-claro. Cores das roupas: [lista].

**7. Cada vista no campo certo.** Uma vista trocada pode criar um segundo rosto na nuca. A chave da API fica em variável de ambiente.

> Separe a prancha em um arquivo por vista e envie cada um ao campo correspondente do gerador, com textura e PBR. Deixe vazio o lado que não temos. Depois, renderize frente e costas e confirme onde está o rosto.

**8. Limpar a malha antes dos ossos.** Orçamentos citados: até 20 mil triângulos no Roblox, 40 a 70 mil para herói no Unity, 3 mil para multidão.

> Limpe `model.glb` por script: oriente para a frente do motor, pés no zero, altura de [m]. Una vértices duplicados, corrija normais e relate buracos e partes soltas. Gere uma cópia com [orçamento] triângulos, transferindo cor e relevo por bake. Mostre três vistas com grade.

## Esqueleto sem roupa esticada

**9. Dividir a casca em partes.** Use posição e cor; só a cor confunde peças parecidas.

> Classifique cada face por parte do corpo ou roupa: [lista]. Separe as arestas onde partes diferentes apenas se encostam e mostre o resultado com uma cor por parte.

**10. Marcar as articulações.** Confira os pontos antes de criar ossos. Nomes do Mixamo facilitam o mapeamento no Unity.

> Renderize frente e lado com grade de 5 cm. Grave em `joints.json` as articulações, da bacia aos dedos dos pés, e desenhe os pontos sobre as imagens para eu conferir.

**11. Pesos por regra.** Suavize só ombros, cotovelos e joelhos, dentro da mesma parte.

> Monte o esqueleto com `joints.json`, com dois ossos extras para pano longo. Parta dos pesos automáticos e imponha: braços não movem tronco nem casaco; mãos e cabeça seguem só o próprio osso; cinto segue a bacia; barra do casaco segue os ossos de pano. Limite a 4 ossos por vértice e normalize.

**12. Testar poses e medir.** As regras da etapa 11 podem piorar gola e quadril; é aqui que isso aparece.

> Teste braços para cima e para a frente, um passo com cada perna e cabeça virada. Para cada pose, renderize e informe o maior esticamento e os 10 piores vértices com seus ossos. Corrija em até 3 rodadas.

## Animação e exportação

**13. Animar sobre uma única pose de repouso.** Clipes de outro esqueleto podem quebrar as pernas.

> Crie parado (2 s) e caminhada (1 s, dois passos) a 30 fps, ambos partindo da pose de repouso. Respeite os limites das juntas, prenda os pés no chão com IK e feche o ciclo sem salto. Mostre uma folha de quadros.

Para combate:

> Crie um ataque de 0,8 s com a arma presa ao osso da mão. Mostre primeiro só as poses-chave: guarda, preparo, golpe, continuação e retorno. Complete os quadros depois da minha aprovação.

**14. Conferir por números e no olho.**

> Em cada clipe, meça deslize do pé apoiado, ponto mais baixo em relação ao chão, variação da bacia e diferença entre início e fim do ciclo. Sinalize as falhas e mostre os quadros.

**15. Exportar.** Com esqueleto, mantenha "Apply Transform" desligado.

> Exporte malha, esqueleto e clipes em FBX, escala 1, sem ossos de ponta. Reimporte em cena vazia, toque todos os clipes e confira ossos, triângulos e altura.

- Unity: Humanoid para bípedes, Generic para animais; ative Loop Time na importação.
- Roblox: esqueleto Custom, até 4 ossos por vértice, texturas de 1024 px; confira a escala após importar.
