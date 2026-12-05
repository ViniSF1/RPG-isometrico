# RPG Isométrico — base estrutural

Protótipo jogável em JavaScript puro, inspirado em Diablo 1. Sem build, sem dependências e sem assets externos: toda a arte é desenhada proceduralmente em Canvas 2D.

## Jogar online

- **GitHub Pages:** https://vinisf1.github.io/RPG-isometrico/

## Como executar

- Abra `index.html` diretamente no navegador (`file://`), ou
- Rode `node server.js` e acesse `http://localhost:3000`.

## Fluxo do protótipo

1. Escolha uma classe: **Guerreiro**, **Mago** ou **Arqueiro**.
2. Na vila, visite os quatro vendedores:
   - **Mercador** (loja): poções e armaduras básicas.
   - **Ferreiro** (forja): espadas e armadura de placas para o Guerreiro.
   - **Bruxa** (cabana): cajados e poções de mana para o Mago.
   - **Caçador** (clareira na floresta, sudeste): arcos para o Arqueiro.
3. Entre na **igreja** e derrote os três esqueletos.
4. Com a igreja limpa, clique no **altar** para pegar o crucifixo (ele aparece na mão do personagem).
5. Uma escada se abre no **centro da nave**: desça para as **catacumbas**.
6. As catacumbas têm quatro câmaras laterais, doze esqueletos e a escada de volta para a igreja.
7. Ao limpar as catacumbas, a passagem para a **Cripta Profunda** se abre ao norte. Derrote o **Necromante** para revelar a escada do **Ossuário Profundo**.
8. O Ossuário é o último andar antes do trono: carniçais, espectros e cavaleiros de ossos, sem chefe.
9. Ao limpar o Ossuário, uma escada dourada desce ao **Trono de Ossos** (Nv 9–10). Lá o **Rei Lich** comanda a guarda do trono.
10. Ao derrotar o Rei Lich, o trono afunda e revela o **Vale dos Ossos** (Nv 11–12), um andar grande e aberto sem chefe.
11. Ao limpar o Vale, o caminho do **Coração do Abismo** (Nv 13–14) se abre ao norte. Lá está **A Morte**, o chefe final da dungeon.
12. Cada nível concede **1 ponto de atributo** para distribuir entre **INT**, **DEX** e **STR**.
13. Ao morrer, o personagem renasce na vila mantendo **ouro**, **nível/XP**, **atributos** e **arma/armadura equipadas**; todos os outros itens do inventário são perdidos.

## Controles

| Tecla / ação | Função |
| --- | --- |
| WASD / setas | Mover |
| Clique no chão | Mover até o ponto |
| Clique no inimigo | Aproximar e atacar uma vez |
| Clique no vendedor / altar / escada | Interagir |
| E | Interagir com o que estiver perto |
| Espaço | Esquiva rápida (sem invencibilidade) |
| Q | Habilidade da classe |
| 1 / 2 | Poção de vida / mana |
| I | Inventário |
| K | Atributos (distribuir pontos) |
| Esc ou P | Pausar / fechar janelas |
| C | Alternar modo de controle (teclado, mouse ou ambos) |
| M | Ligar/desligar som |

Habilidades: Golpe Giratório (Guerreiro), Bola de Fogo (Mago) e Salva de Flechas (Arqueiro).

Atributos: a cada nível você recebe **1 ponto** para gastar em:

- **INT (Inteligência):** aumenta o dano dos cajados e reduz a recarga da habilidade (velocidade de conjuração).
- **DEX (Destreza):** aumenta o dano dos arcos e reduz a recarga da esquiva.
- **STR (Força):** aumenta o dano corpo a corpo e a vida máxima.

Os bônus são intencionalmente modestos para preservar o desafio. Todos os atributos também têm um efeito útil para qualquer classe (recarga da habilidade, recarga da esquiva ou vida máxima).

## Estrutura

```
index.html            DOM, HUD e ordem dos scripts
server.js             servidor estático opcional (porta 3000)
css/style.css         estilo gótico escuro da interface
css/menu.css          menu inicial (pedra, tochas e pixel art)
js/
  config.js           constantes globais
  utils.js            utilidades matemáticas e de formatação
  audio.js            efeitos sonoros sintetizados
  icons.js            ícones SVG inline
  iso.js              conversão grade <-> tela (64x32)
  camera.js           câmera, zoom e acompanhamento
  pathfinding.js      A* na grade
  data/
    classes.js        atributos e habilidades das três classes
    items.js          armas, armaduras, poções e o crucifixo
    maps.js           vila, igreja, catacumbas, cripta, ossuário, trono, vale e abismo
  entities/
    player.js         movimento, combate, atributos, inventário e equipamento
    enemy.js          esqueletos e IA simples
    projectile.js     flechas e bolas de fogo
  systems/
    combat.js         dano, habilidades, morte e XP
    inventory.js      pilhas, equipamento e capacidade
    shop.js           vendedores, estoque por classe, compra e venda
  render/
    helpers.js        primitivas isométricas e efeitos
    world.js          chão, paredes e prédios (paletas por tipo)
    actors.js         personagens, vendedores, inimigos, props e escadas
  renderer.js         ordenação por profundidade e escuridão
  ui.js               HUD, painéis, atributos, loja, inventário e morte
  input.js            mouse, teclado e detecção de alvos
  game.js             estado do jogo, mapas, portais e progressão
  menu.js             menu inicial, seleção de classe e modo de controle
  main.js             inicialização e loop
```

## Notas

- A passagem igreja → catacumbas depende do crucifixo no inventário; ao voltar, a igreja permanece limpa.
- Ao pegar o crucifixo, a escadaria se abre no **centro da nave** da igreja.
- O crucifixo é um item de missão e **não pode ser vendido**.
- Cada vendedor mostra apenas itens úteis para a classe escolhida.
- A vila mede 40×34 tiles, as catacumbas 34×26, a cripta 48×36, o ossuário 46×36, o trono 52×40, o vale 56×42 e o abismo 48×40.
- Regras de morte (roguelike): mantêm-se ouro, nível/XP, atributos e equipamento; o inventário é esvaziado e o progresso da igreja, catacumbas, cripta, ossuário, trono, vale e abismo reinicia.
- O ataque básico é manual: cada clique no inimigo desfere um golpe (o herói se aproxima se estiver fora de alcance) e é possível atacar sem parar de andar.
- Ao subir de nível, o personagem recupera **50% da vida e da mana máximas** e ganha **1 ponto de atributo**. O painel de atributos não abre sozinho: use **K** quando quiser distribuir os pontos.
- As habilidades custam mais mana.
- Cada andar tem dificuldade fixa: a igreja usa esqueletos Nv 1–2, as catacumbas Nv 4–5, a cripta Nv 5–6, o ossuário Nv 7–8, o trono Nv 9–10, o vale Nv 11–12 e o abismo Nv 13–14. O nível do inimigo não acompanha o jogador, então andares antigos ficam mais fáceis conforme você evolui.
- O Ossuário introduz três inimigos: o **Carniçal** (rápido e frágil), o **Espectro** (conjurador que mantém distância) e o **Cavaleiro de Ossos** (lento e resistente).
- O Trono de Ossos reúne os três inimigos do ossuário em níveis 9–10 e adiciona o **Rei Lich**, um chefe que invoca arqueiros, teleporta e castiga com chuva de ossos.
- O Vale dos Ossos é um andar aberto, maior e sem chefe, com 24 inimigos em níveis 11–12 e um santuário antes da descida.
- O Coração do Abismo fecha a dungeon: arena final em níveis 13–14 com **A Morte**, um chefe mais forte que o Rei Lich, com foice, teleporte, invocação e chuva de ossos ampliada. A Morte deixa a **Coroa da Morte**, um troféu de missão.
- Repetir um andar já limpo rende apenas **35% do ouro e do XP** dos inimigos, para desestimular farming por reentrada. A arma penúltima exige limpar o ossuário, e a última fica confortável depois do trono ou do vale.
- O jogo funciona offline e não usa `fetch`, módulos ES ou qualquer etapa de compilação.
