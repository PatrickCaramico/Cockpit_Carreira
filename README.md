# Cockpit de Carreira

[![Testes](https://github.com/PatrickCaramico/Cockpit_Carreira/actions/workflows/testes.yml/badge.svg)](https://github.com/PatrickCaramico/Cockpit_Carreira/actions/workflows/testes.yml)
[![Versão](https://img.shields.io/github/v/release/PatrickCaramico/Cockpit_Carreira?label=vers%C3%A3o)](https://github.com/PatrickCaramico/Cockpit_Carreira/releases/latest)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-7B2FD6)](LICENSE)

Um painel privado da evolução profissional: o que entreguei, o que já provei e qual é o próximo nível.

HTML, CSS e JavaScript puro: sem login, sem servidor, sem API externa e sem rastreio. Funciona sem internet, e nada sai do aparelho sem você exportar.

**[Abrir o Cockpit de Carreira](https://patrickcaramico.github.io/Cockpit_Carreira/)** no celular ou no computador.

![Painel: onde estou, plano de 90 dias, matriz de habilidades e números do período](docs/painel.webp)

<img src="docs/celular-comeco.webp" alt="Começo do zero: convite para registrar a primeira entrega" width="265"> <img src="docs/celular-registro.webp" alt="Cadastro rápido, com o lembrete de privacidade no topo" width="265"> <img src="docs/celular-linha.webp" alt="Linha do tempo com busca e filtros" width="265">

As telas acima usam uma história inventada.

## A regra de privacidade

1. **Fica só no aparelho.** Os registros moram no navegador, neste endereço. Não há conta, servidor nem estatística de uso, e uma política de segurança na página só deixa o navegador falar com este endereço.
2. **Registre o que você fez e o resultado, nunca dado de terceiros.** Nada interno da empresa, de clientes ou de outras pessoas. O app lembra disso em todo formulário de registro, mas não lê nem bloqueia o que você escreve: o cuidado é seu.
3. **Só sai o que você exportar.** O backup leva tudo e **não tem senha**: quem abrir o arquivo consegue ler. A exportação pública leva só os registros marcados, e nunca o lugar onde a prova está guardada.
4. **Nenhum dado pessoal no código.** Os exemplos são inventados e saem com um toque.

Os apps publicados em `patrickcaramico.github.io` dividem o mesmo endereço, então o navegador deixa um ler o que o outro salva. Todos são do mesmo dono e nenhum faz isso.

## O que ele faz

<img src="docs/celular-prova.webp" alt="Prova guiada em quatro perguntas" width="265"> <img src="docs/celular-matriz.webp" alt="Matriz de habilidades: nível de hoje, nível pedido e prova recente" width="265"> <img src="docs/celular-claro.webp" alt="Plano de 90 dias no tema claro" width="265">

- **Registro em menos de um minuto:** título, tipo, data, área e uma frase de resultado. Só título e data são obrigatórios.
- **Prova guiada, opcional:** situação, o que eu fiz, resultado e evidência. O que ficar em branco continua em branco.
- **Linha do tempo:** filtros por tipo, área e ano, e busca que ignora acentos e olha também as habilidades.
- **Onde estou:** cargo ou foco, tempo na função contado da data informada, e o próximo nível com prazo.
- **Matriz de habilidades:** o seu nível de 1 a 5, o que o próximo passo pede e a distância. Um registro com evidência nos últimos 90 dias destaca a habilidade, mas **o nível só muda pela sua mão**.
- **Plano de 90 dias:** até três frentes, com próximo passo, prazo e registros ligados. A revisão do mês tem três perguntas e guarda o histórico.
- **Números do período:** entregas, projetos lançados, cursos concluídos e metas batidas, sempre com as datas e a fonte. O que está em andamento ou no arquivo fica fora da conta.

## Resumos sem invenção

<img src="docs/celular-resumos.webp" alt="Texto para avaliação de desempenho, montado a partir dos registros" width="265">

Escolha o período e, se quiser, os registros. O app monta três textos para revisar, editar e copiar: **avaliação de desempenho**, **tópicos para currículo** e **texto curto para LinkedIn**.

São modelos fixos, escritos em [`js/resumos.js`](js/resumos.js), sem inteligência artificial. Campo vazio não vira linha, nenhum adjetivo entra por conta do app e ele não conta nem calcula nada nos textos: todo número vem de um registro ou de uma data sua. Um teste confere isso palavra por palavra.

## Instalar no celular

- **Android (Chrome):** abra o endereço, toque no menu de três pontinhos e em *Instalar app*.
- **iPhone (Safari):** toque em *Compartilhar* e em *Adicionar à Tela de Início*.

Abra uma vez com internet. Depois, funciona sem conexão. Quando sair uma versão nova, aparece um aviso com o resumo, e ela só entra quando você tocar em *Atualizar* ou fechar o app. O número no topo mostra o que mudou em cada versão.

## Backup

**Limpar os dados do navegador ou trocar de celular apaga tudo.** Baixe um backup de vez em quando em *Ajustes*; o app lembra depois de 30 dias.

- **Acrescentar** traz só o que falta: não duplica, não apaga e não muda o que já está no aparelho.
- **Substituir** troca tudo. Nos dois casos dá para desfazer em seguida.

## Para quem vai mexer no código

Não há build: edite e recarregue.

| Onde | O quê |
|---|---|
| `js/modelo.js` | Formato dos dados: cada módulo registra a sua fatia |
| `js/registros.js` | Registros, filtros, busca, períodos e números |
| `js/habilidades.js` | Lista, níveis, distância e provas recentes |
| `js/perfil.js`, `js/plano.js`, `js/revisoes.js` | Onde estou, plano de 90 dias e revisão do mês |
| `js/resumos.js`, `js/publico.js`, `js/backup.js` | Os três textos, a exportação pública e o backup |
| `js/exemplos.js` | Os exemplos inventados |
| `js/loja.js`, `js/app.js`, `js/ui.js`, `js/tela-*.js` | Gravação e desfazer, navegação, peças e telas |

### Rodar os testes

```bash
npm install           # uma vez, só para os testes
npm test              # lógica: tempo na função, filtros, matriz, resumos, exportação, backup, contraste
npm run navegador     # fluxos reais, acessibilidade (axe), sem internet e atualização
npm run servir        # http://localhost:8080
npm run marca         # depois de mudar qualquer arquivo do app ou o CHANGELOG
npm run capturas      # refaz as imagens do README, com npm run servir em outro terminal
```

Na primeira vez, `npx playwright install chromium` baixa o navegador dos testes. Para usar o Edge ou o Chrome já instalado, defina `NAVEGADOR=msedge` ou `NAVEGADOR=chrome`.

### Acrescentar um módulo

Um módulo novo é um arquivo em `js/`, com uma linha no `index.html`, e entra por três portas, sem mexer nos outros:

```js
CC.modelo.fatia('mentorias', { inicial: () => [], limpar: (bruto) => [], juntar: CC.modelo.juntarPorId }); // salvo, exportado e importado
CC.app.registrar('mentorias', { titulo: 'Mentorias', menu: { nome: 'Mentorias', icone: 'feedback', ordem: 60 }, desenhar: (estado, op) => '<h1 tabindex="-1">…</h1>' });
CC.app.cartao({ ordem: 60, lado: 'lateral', desenhar: (estado, op) => '' }); // um bloco no painel
```

Com mais de cinco telas, o menu do celular passa a mostrar "Mais". Ao criar uma fatia, suba `FORMATO` em `js/modelo.js`, para uma versão antiga não importar um backup que ela não entende.

Para lançar uma versão, suba o número em `package.json` e `js/modelo.js`, escreva no `CHANGELOG.md`, rode `npm run marca` e crie a tag `vX.Y.Z`.

## Próximos passos

- Histórico de cargos, com o tempo em cada função.
- Aviso quando um registro parecer ter e-mail, telefone ou documento.
- Evolução do nível de cada habilidade ao longo do tempo.

## Licença

[MIT](LICENSE). As fontes Bricolage Grotesque e Figtree seguem a [SIL Open Font License](fontes/LICENCAS.txt).
