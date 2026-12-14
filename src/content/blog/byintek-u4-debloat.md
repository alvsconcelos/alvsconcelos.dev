---
title: 'BYINTEK U4 1080p: como remover anúncios, fazer debloat e trocar o launcher'
description: 'Guia testado para limpar o projetor BYINTEK Love U4 1080p: remover os anúncios da Zeasn, desativar apps de fábrica, trocar o launcher e manter autofoco, HDMI e AirPlay.'
pubDate: 2026-12-13
updatedDate: 2026-12-13
lang: pt
translationKey: 'byintek-u4-debloat'
tags: ['BYINTEK U4', 'projetor', 'Android', 'debloat', 'CleanYourTV', 'ADB']
heroImage: '/images/byintek-u4-launcher-cleanyourtv.jpg'
heroAlt: 'Tela inicial do projetor BYINTEK U4 1080p depois do debloat, com o launcher CleanYourTV em português, sem anúncios da Zeasn, com atalhos para Configurações, USB, AirPlay e entradas HDMI'
faq:
  - question: 'Vale a pena fazer debloat no BYINTEK U4?'
    answer: 'Se os anúncios da tela inicial e os aplicativos de fábrica incomodam, sim. O projetor continua sendo um Android 9 com 1 GB de memória, então ele não vira um aparelho rápido, mas a tela inicial fica limpa, o sistema fica em português e some a sensação de que o aparelho está tentando vender alguma coisa toda vez que liga.'
  - question: 'Vou perder o autofoco ou a correção de keystone?'
    answer: 'Não, desde que você não mexa nos aplicativos da BYINTEK responsáveis por isso. O autofoco, a correção de keystone e o seletor de entradas HDMI ficam dentro do aplicativo de Configurações da BYINTEK, que este guia mantém intacto.'
  - question: 'O processo é reversível?'
    answer: 'Sim. Nada é desinstalado: os aplicativos são apenas desativados e voltam com um comando. O launcher original também pode voltar a ser a tela inicial. O repositório do projeto traz um script de reversão que desfaz tudo.'
  - question: 'Funciona na versão 720p do BYINTEK U4?'
    answer: 'Não foi testado. Este guia foi feito e testado na versão 1080p, placa Skyworth RG_HS352. A versão 720p pode ter placa e firmware diferentes, então não aplique o passo a passo nela sem conferir antes.'
  - question: 'Precisa de root para limpar o projetor?'
    answer: 'O firmware testado já libera root temporário pelo ADB, sem gravar nada permanente no aparelho. Ele é usado principalmente para esconder o serviço de anúncios, que volta a subir sozinho quando apenas desativado. O root dura até reiniciar o projetor.'
---

O **BYINTEK U4 1080p** é um projetor barato e popular no Brasil, mas a experiência de fábrica deixa a desejar: a tela inicial da Zeasn serve anúncios, o sistema vem em inglês, o relógio pode estar no fuso errado e há um monte de aplicativo instalado que ninguém pediu, incluindo loja russa e teclado chinês. A boa notícia é que ele roda Android 9, então dá para limpar tudo isso com comandos, sem abrir o aparelho e sem gravar nada permanente nele.

Neste guia eu mostro o processo completo que fiz no meu projetor: ativar o ADB escondido, fazer backup, **remover os anúncios da Zeasn**, desativar 21 aplicativos de fábrica, trocar o launcher original por um limpo e leve e deixar o sistema em português. O autofoco, a correção de keystone, o HDMI, o USB e o AirPlay continuam funcionando, porque os aplicativos responsáveis por isso não são tocados. E nada é desinstalado, então tudo volta ao original em minutos se você mudar de ideia.

Todos os scripts, a lista completa de pacotes e a configuração do launcher estão no repositório público [byintek-u4-debloat](https://github.com/alvsconcelos/byintek-u4-debloat), com instruções em português e inglês, inclusive um roteiro para uma IA executar o processo na sua rede local.

> **Sem garantia nenhuma, faça por sua conta e risco.** Este guia documenta o que funcionou em um aparelho específico, com um firmware específico. Projetor barato muda de placa e de firmware sem avisar. Fiz isso no meu projetor e funcionou para mim, mas cada aparelho é um aparelho: se você resolver fazer no seu, pense bem antes, faça backup e boa sorte.

## O aparelho testado

| Item | Valor |
| --- | --- |
| Modelo | BYINTEK Love U4 **1080p** (existe versão 720p, não testada) |
| Placa | Skyworth **RG_HS352**, HiSilicon **Hi3751V350** |
| Sistema | Android 9 (SDK 28), 1 GB de memória |
| Firmware | 1.01.08, build `userdebug`, com root temporário liberado |
| Launcher original | Zeasn, com serviço de anúncios |

Confira o seu antes de seguir: o root temporário depende de o firmware ser `userdebug`. Em firmware comum, parte do guia não se aplica.

## Passo 1: ativar o ADB escondido do BYINTEK U4

As Opções do desenvolvedor do Android são bloqueadas neste firmware, a tela fecha ao abrir. O ADB fica escondido dentro do aplicativo de Configurações da BYINTEK, aquela tela cheia de categorias. Atenção: não é a aba SETTINGS do launcher, com os blocos USB, CORRECTION, OPTIONS e HDMI. Lá a sequência não faz nada. Entre pelo bloco SETTINGS, o da engrenagem.

1. Abra o aplicativo **Configurações da BYINTEK**.
2. No controle remoto, aperte **Menu, Menu** bem devagar, uma vez de cada vez, porque rápido não pega. Depois aperte **Cima, Cima, Baixo, Baixo, Esquerda, Esquerda, Direita, Direita**. O Menu é a tecla ≡, à direita do Home.
3. Aparece um aviso de que a sequência foi reconhecida e um item **Developer** no fim da lista de configurações.
4. Abra o item Developer e ligue o **ADB**. Ele escuta na rede Wi-Fi, na porta 5555, e continua ligado depois de reiniciar. Desliga no mesmo lugar.

Existem outras sequências de teclas nesse aplicativo que abrem menus de calibração de fábrica, mexendo em keystone, foco e painel. Não teste. Só a sequência acima foi usada.

Com o ADB ligado, conecte do computador, na mesma rede:

```bash
adb connect IP_DO_PROJETOR:5555
adb shell id
```

Como o firmware é `userdebug`, a conexão já entra como root, sem desbloquear nada e sem gravar na partição de boot. O root dura até reiniciar o projetor. Um cuidado de segurança: com o ADB ligado, qualquer aparelho na sua rede Wi-Fi pode tentar conectar. Se não for usar acesso remoto depois, desligue o ADB ao terminar.

## Passo 2: saiba o que não mexer

Alguns aplicativos são o projetor de verdade. Desativar qualquer um deles pode custar justamente as funções que fazem o U4 valer a pena:

- **Configurações da BYINTEK** (`com.sdt.app.skysettings`): correção de keystone, autocorreção de foco, seletor de entradas HDMI e o próprio menu Developer.
- **Serviço de projeção** (`com.sdt.projectionservice`): keystone e foco.
- **Pacotes HiSilicon e SkyworthDigital** em geral: plataforma e mídia, com poucas exceções testadas na lista de debloat.
- **tranScreen** (`com.android.toofifi`): é ele que faz AirPlay, Chromecast e DLNA. Mantenha, principalmente se você espelha iPhone.
- **Aplicativos de calibração de fábrica**: são a rede de segurança do painel.

Um detalhe que confunde: os blocos CORRECTION, OPTIONS, HDMI e OTA da tela original não são aplicativos separados. São telas dentro das Configurações da BYINTEK. A correção de keystone fica em Projector Settings, Display Correction, e o HDMI é o seletor de entradas do próprio sistema.

## Passo 3: backup antes de qualquer mudança

Antes de desativar qualquer coisa, faça backup. O backup leve leva segundos e salva as informações do sistema, a lista de pacotes e o launcher padrão, o suficiente para desfazer o debloat. O backup pesado, recomendado, copia as partições importantes do aparelho, cerca de 2,6 GB no total, incluindo as de calibração do painel.

Os dois scripts estão no [repositório do projeto](https://github.com/alvsconcelos/byintek-u4-debloat). Um detalhe prático: a partição do sistema trava se copiada de uma vez só, então o script copia em pedaços.

Como rede de segurança final, a BYINTEK publica o firmware oficial de recuperação do U4 1080p na página do produto. Ele vai sem renomear para a raiz de um pendrive FAT32. Baixe sempre da página oficial do seu modelo exato, porque firmware de outra versão pode matar o aparelho.

## Passo 4: debloat, desativando 21 aplicativos de fábrica

O método é simples e seguro: **só desativar, nunca desinstalar**. Aplicativo desativado some da tela, não roda, mas continua no aparelho e volta com um comando. Isso também evita uma armadilha do fabricante: um script de inicialização reinstala alguns aplicativos se eles estiverem faltando. Desativados, eles não voltam sozinhos, e o teste de reiniciar o projetor confirmou que continuam fora.

Entre os 21 pacotes desativados estão:

- o **serviço de anúncios e portal da Zeasn**, o principal alvo da limpeza, e a loja da Zeasn;
- loja VK russa, WPS Office de TV e gerenciador de arquivos de fábrica;
- assistentes de configuração do Google, de operadora e de SIM, que não fazem sentido num projetor;
- sincronização de contatos, migração de celular, backup de papel de parede e serviço de impressão;
- Miracast, porque no meu caso o espelhamento é por AirPlay, e o assistente de configuração inicial.

A lista completa, pacote por pacote, com a explicação de cada um, está no [README do repositório](https://github.com/alvsconcelos/byintek-u4-debloat).

### Escondendo o serviço de anúncios

O serviço da Zeasn é persistente: ele sobe na inicialização mesmo desativado e tem permissão para instalar aplicativos em silêncio. Com o root temporário, além de desativar, eu escondi o pacote. Foi isso que fez os anúncios sumirem de vez, inclusive depois de reiniciar.

### Português, teclado e relógio

Para fechar a limpeza, o sistema foi para português do Brasil, o fuso horário foi corrigido para o de São Paulo, já que o aparelho estava em GMT, e o teclado chinês de fábrica saiu dos habilitados. No lugar entrou o LeanKeyboard, um teclado leve, de código aberto e feito para controle remoto, disponível na Play Store.

## Passo 5: trocar o launcher por um limpo e leve

Desativar os anúncios não basta se a tela inicial continua sendo a da Zeasn. A ordem importa: primeiro instale o launcher novo, defina como tela inicial e confirme que abre. Só depois desative o antigo. Inverter essa ordem pode deixar o projetor em tela preta.

Eu usei o [CleanYourTV](https://github.com/Gathin23/cleanyourtv), um launcher leve e de código aberto que inclusive traz um exemplo de configuração feito para este modelo de projetor. Ele não tem APK pronto oficial, então é preciso compilar a partir do código-fonte, o que também é uma garantia de que você sabe o que está instalando. A configuração que usei coloca os aplicativos principais numa fileira, uma segunda linha com Play Store, Configurações da BYINTEK, USB e AirPlay, e um botão de Entradas que abre o seletor HDMI do próprio projetor.

![Tela inicial do projetor BYINTEK U4 1080p depois do debloat, com o launcher CleanYourTV em português, sem anúncios da Zeasn, com atalhos para Configurações, USB, AirPlay e entradas HDMI](/images/byintek-u4-launcher-cleanyourtv.jpg)

*A tela inicial do meu BYINTEK U4 depois da limpeza: launcher CleanYourTV em português, sem anúncios, com atalhos para Configurações, USB, AirPlay e o botão Entradas para o HDMI.*

Se você não quiser compilar nada, o FLauncher tem APK pronto, é leve e sem anúncios. Eu testei, mas achei o visual, uma grade de ícones estilo Apple TV, feio demais. Questão de gosto.

## Resultado: o que mudou no meu projetor

- Sem anúncios da Zeasn, sem loja russa, sem WPS e sem teclado chinês.
- Sistema em português, relógio certo e uma tela inicial leve, com atalhos para Configurações, USB, AirPlay e entradas HDMI.
- Autofoco e correção de keystone continuam nas Configurações da BYINTEK, e o AirPlay continua espelhando o iPhone.
- Reiniciei o projetor para testar: a tela inicial nova voltou sozinha, os anúncios e os aplicativos desativados não voltaram, e o português pegou de vez.
- Nenhum pacote desinstalado, então tudo é reversível em minutos.

Também conferi se havia algo estranho rodando no aparelho, como minerador ou acesso remoto de saída, e não encontrei nada. O item mais suspeito de fábrica era justamente o serviço de anúncios, agora desativado e escondido.

## Como reverter tudo

Se algo não agradar, o repositório traz um script de reversão que reativa os pacotes, mostra o serviço de anúncios de novo e devolve a tela inicial original da Zeasn. Como nada foi desinstalado nem gravado de forma permanente, o projetor volta ao estado de fábrica sem precisar de firmware de recuperação.

## Guia completo e scripts

Este artigo é o resumo do processo. O passo a passo completo, com os scripts de backup, debloat e reversão, a lista dos 21 pacotes e a configuração do launcher, está no repositório público [github.com/alvsconcelos/byintek-u4-debloat](https://github.com/alvsconcelos/byintek-u4-debloat), em português e inglês. O launcher usado é o [CleanYourTV](https://github.com/Gathin23/cleanyourtv), do Gathin23, a quem ficam os créditos pela base deste trabalho.

O processo foi executado com assistência de IA, o Muse, Muse Spark da Meta, dirigido e testado por mim no meu aparelho. Se você quiser uma IA para fazer isso por você, confira o Muse, um agente pessoal de IA. Resgate meu código nas Configurações dentro de 48 horas após entrar e ganharemos 1 bilhão de tokens do Muse. Código: `3YEBZC`, em [muse.ai/join](https://muse.ai/join). Depois é só apontar o seu Muse para o roteiro que está no repositório e deixar ele trabalhar na sua rede local.
