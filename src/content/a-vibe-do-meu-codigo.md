---
title: A Vibe do meu Código
description: >-
  Como eu perdi o prazer de programar com a chegada da IA, e como reencontrei
  esse prazer deixando as ferramentas na minha vibe.
createAt: '2026-12-22T12:00:00-03:00'
author: Rodrigo Alves
slug: a-vibe-do-meu-codigo
comments: true
draft: false
tags:
  - claude-code
  - chat-gpt
featuredImage:
  name: Um grupo de vasos de plantas sentados em cima de uma mesa
  author: '@leoeye'
  url: 'https://unsplash.com/pt-br/fotografias/um-grupo-de-vasos-de-plantas-sentados-em-cima-de-uma-mesa-XT-tMrWHdnk'
  raw: 'https://images.unsplash.com/photo-1653340193326-a803d6d3e3d2'
music:
  title: The Less I Know The Better - Tame Impala
  url: 'https://open.spotify.com/track/6K4t31amVTZDgR3sKmwUJJ'
timeToRead:
  minutes: 5
  words: 1043
---

Antes da IA, eu programava muito ouvindo música. Eu ficava feliz com os meus resultados e com as minhas entregas, e cada coisa nova que eu construía e aprendia me trazia satisfação pessoal no que eu estava fazendo.

Quando a IA chegou, eu perdi isso. Demorei para entender o motivo, e hoje tenho essa satisfação de volta. Escrevi este post para quem sente que também perdeu alguma coisa no caminho.

## O prompt perfeito

A conversa mais antiga que consegui recuperar com o ChatGPT é de janeiro de 2023, e nem era sobre código. Eu estava criando um gnomo mago, especialista em ilusões, para uma mesa de D&D 5e que eu ia jogar.

Logo depois o chat entrou no meu trabalho, com dúvidas de SQL, Angular e Flutter. Eu copiava o erro, colava na conversa, copiava a resposta e colava no editor. Às vezes funcionava e eu não sabia explicar por quê. Às vezes não encaixava no projeto, e eu explicava tudo de novo.

Só que o que mais me frustrava era outra coisa: a busca pelo prompt perfeito.

No chat não dava para testar o código, validar nem medir nada. Cada resposta errada me custava mais uma rodada de copiar e colar, e eu não queria virar um intermediário entre duas janelas. Então eu tentava acertar de primeira. Gastava minha energia escrevendo o pedido, não resolvendo o problema.

Nessa época aconteceu uma coisa que só fui entender depois. Quando eu programava sem IA, eu me divertia: colocava música e até dançava na cadeira quando a esteira de testes passava verdinha. Quando abria o chat, não colocava música nenhuma e já imaginava o trabalhão que ia ter para explicar tudo para a IA. Eu não sentia que estava trabalhando com algo de que gostava, como antes. A vibe era péssima.

Foram quase três anos assim. Em agosto de 2025 comecei a usar também o Claude, mas ainda pelo navegador. Mudou a IA, e o copiar e colar continuou o mesmo.

## A IA que me faz perguntas

A vibe começou a melhorar em outubro de 2025, quando instalei o Claude Code e a IA foi para o terminal. Ali eu não preciso explicar tudo do zero: o Claude Code lê o projeto, roda os testes e mede o resultado. Se a primeira tentativa sai errada, a gente descobre na hora e corrige até a esteira ficar verdinha. Acertar de primeira deixou de ser o objetivo.

Mas a virada mesmo veio meses depois, com as skills, que são instruções em texto que ensinam a IA a fazer uma tarefa do jeito que você quer.

Em julho de 2026 eu conheci a [`grill-me`](https://github.com/mattpocock/skills), do Matt Pocock. Ela inverte a conversa: em vez de você caprichar no pedido, a IA te entrevista até os dois entenderem a mesma coisa. Peguei a ideia e comecei a mexer. Coloquei em português. Pedi uma pergunta por vez, sempre com três opções e uma recomendada. Mandei ler a documentação do projeto antes de perguntar. O nome mudou duas vezes até virar [`questione-me`](https://gist.github.com/Rodrigo54/0d6922d564b370b4f87a1701bac110bb), e até hoje eu ajusto alguma coisa nela.

Foi assim que parei de procurar o prompt perfeito. Eu chego com uma ideia pela metade, e as perguntas me ajudam a descobrir o que eu quero.

## Como a vibe voltou

As skills não vieram sozinhas. Eu também parei um pouco e fui atrás de entender as melhores práticas de uso de IA. Foi assim que cheguei ao [`CLAUDE.md` do Julien](https://github.com/jbarbier/CLAUDE.md), um arquivo de regras para a IA seguir, que credita boa parte das ideias ao Andrej Karpathy e ao Garry Tan. Tem uma frase nele que explica bem o que eu tinha perdido:

> Você pode terceirizar a digitação. Não pode terceirizar o entendimento.

No chat, eu tentava entregar os dois. E tinha outro detalhe: a maioria das minhas regras eu seguia de cabeça. Se agora quem digita é a IA, o que era implícito precisa ficar explícito.

Então criei as minhas próprias regras, com vários `.md` e regras de lint. Do arquivo do Julien, traduzi, cortei o que não servia para mim e juntei as minhas manias. O resultado é o [meu guia para agentes](https://gist.github.com/Rodrigo54/1af57dc6edeaa4fe7ee168e4a0168318). Esse conjunto de regras, skills e ferramentas em volta da IA tem até nome: *harness*.

Hoje quem decide sou eu. Digo o que fazer, aprendi a dizer não quando não fica bom e só aceito quando entendo. Também peço para deixar o código com a minha cara. Muito dela já está nas regras de lint e de formatação, mas, quando temos que escolher uma biblioteca, por exemplo, eu escolho as que eu gosto e deixo tudo no sabor que eu quero. O código voltou a ser meu, mesmo quando não fui eu que digitei.

Faz um bom tempo que não programo à moda antiga. E a vontade de conversar com a IA ouvindo música é a mesma que eu tinha de programar ouvindo música. Até o gnomo mago ganhou companhia: hoje eu crio espécies inteiras para o [meu mod de Stellaris](https://steamcommunity.com/sharedfiles/filedetails/?id=3054793206).

## Deixe na sua vibe

Se programar perdeu a graça para você, meu conselho é ir atrás de quem está trabalhando bem com IA. O Matt e o Julien são bons pontos de partida, e as minhas skills estão nos meus gists para quem quiser.

Só não pare na cópia. O próprio Julien pede isso no repositório dele: copie, coloque o seu nome, apague o que não serve e melhore. Use por uns dias, repare no que te incomoda e mude. Uma hora a ferramenta fica com a sua cara. Comigo, foi aí que a vibe voltou.

Este blog também vem sendo construído assim. A `questione-me` me entrevistou, a IA montou o código com as minhas respostas e eu fui pedindo ajustes até ficar do jeito que eu queria. E, ["pasmem"](https://www.youtube.com/shorts/1RT3GHPHSj0), até este artigo nasceu assim: ela me entrevistou, a IA montou o rascunho e eu reescrevi o que não soava como eu.

Agora coloca uma música e vai mexer no *harness* da sua IA.
