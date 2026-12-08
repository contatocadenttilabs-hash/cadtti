---
name: cadentti-ui-ux
description: Aplique os padrões de UI/UX da Cadentti Labs em sites institucionais e interfaces web, preservando identidade visual, funcionalidades, acessibilidade e desempenho. Use em ajustes de cabeçalho, botões, catálogos, animações e fundos interativos.
---

# Cadentti Labs — UI/UX e desenvolvimento visual

Versão 1.0 — 07/12/2026

## Princípios

- Visual profissional, clean, tecnológico, sóbrio e consistente. Priorize alinhamento, hierarquia, contraste, legibilidade e espaços de respiro antes de efeitos decorativos.
- Preserve o conteúdo, a marca, os links, o comportamento e as seções fora do escopo solicitado. Não refaça todo o sistema por causa de um ajuste visual.
- Inspecione a versão atual do projeto antes de editar. No site institucional atual, use HTML, CSS e JavaScript nativos; não instale React, shadcn/ui, Tailwind ou TypeScript apenas para reproduzir um efeito.
- Ao receber uma referência, aproveite sua estrutura e acabamento sem copiar a identidade de outra marca. Confirme a tecnologia e a fonte real antes de implementar componentes externos; informe quando for uma adaptação e não a instalação original.

## Identidade visual

- Azul-marinho #0B1B3D; azul principal #1E3A8A; prata #9CA3AF; branco gelo #F5F7FA; preto #0A0A0A.
- DM Sans, com arquivos de fonte locais e formato verificado. Para textos: peso 400; controles: 500–600; títulos: 600 conforme hierarquia. Evite fontes substitutas involuntárias.
- Superfícies escuras neutras com contraste suficiente; preserve seções claras existentes. Não espalhe cores nem exagere no brilho, sombras e bordas.

## Cabeçalho

- Use um eixo horizontal único para logotipo, navegação central e CTA à direita, com alinhamento vertical e espaçamento consistente.
- Formato de cápsula escura, borda discreta e botão azul. Remova duplicidade visual de contato no desktop, preservando acesso no celular.
- No site institucional, o cabeçalho deve ficar no topo do documento e sair naturalmente da tela ao rolar; não use posição fixa ou sticky.
- Transições de cor e fundo próximas de 200 ms, sem deslocar o layout. Menu móvel responsivo, operável por teclado, com foco visível.

## Botões

- Padronize fonte, alturas, raio de borda, espaçamento, alinhamento e estados hover, focus e active.
- Use brilho localizado azul/prata acompanhando o cursor quando apropriado (inspirado no Glowing Effect), sem bloquear cliques. Não sobrescreva pseudo-elementos usados como ícones de controles.
- Use pelo menos 44 px de altura nos principais alvos de toque; não converta indiscriminadamente links de texto em botões.
- Mantenha links, formulários, dados e eventos intactos. Respeite prefers-reduced-motion.

## Catálogo de serviços

- Hierarquia: título da categoria, descrição, contador discreto e indicador de expansão. Cards com título, descrição e CTA alinhado ao rodapé.
- Use grid responsivo e cards de altura equilibrada por linha, espaçamento consistente e bordas sutis. No catálogo atual, três colunas em telas largas para grupos de seis ou três serviços; duas para as demais categorias; uma em telas pequenas.
- Referência atual: títulos de cards 18 px/600; descrições 14 px/400 com line-height 1.65; padding 22 px; gap 14 px; CTA de 164 px de largura e 44 px de altura, respeitando a largura disponível.
- Animação aprovada como direção de design: expansão 520 ms, fade-in 360 ms iniciado após 140 ms, fechamento 250 ms. Use easing suave e preserve operação por teclado, cliques rápidos, abertura via links e redimensionamento. Não imponha espera desnecessária em outras interfaces.
- Preserve semântica details/summary e todos os serviços e links. Nunca introduza ícones ou círculos genéricos em spans do catálogo.

## Fundos e movimento

- No hero da Cadentti, preserve o vídeo de galáxia existente, com camada de profundidade simulada por estrelas em perspectiva e parallax sutil. Não descreva essa solução como modelagem 3D integral.
- Mantenha contraste do texto sobre o fundo, limite custo de renderização, pause animações fora da tela ou em abas ocultas e respeite o botão de pausa e a preferência por movimento reduzido.
- Efeitos devem complementar a leitura, não competir com ela.

## Processo e validação

1. Leia os arquivos atuais, identifique a estrutura, as dependências, as regras de CSS existentes e os eventos.
2. Defina o escopo; faça alterações localizadas, evitando regras duplicadas ou conflitos de especificidade.
3. Confira os estados desktop/mobile, fontes carregadas, contraste, acessibilidade, cliques rápidos e navegação por teclado.
4. Valide sintaxe JavaScript e comportamento visual real no navegador sempre que houver acesso. Se não houver, declare a limitação; não trate verificação de código como teste visual.
5. Antes de publicar, preserve o histórico, use o SHA vigente e confirme a alteração no repositório correto. Verifique o status do deploy separadamente.
6. Informe alterações realizadas e o que foi preservado. Só afirme que está no ar quando o deploy correspondente tiver sucesso; só afirme que a aparência foi validada quando tiver sido realmente verificada.
7. Registre novos padrões aprovados e problemas corrigidos nesta skill, distinguindo preferências da Cadentti de regras universais.

## Histórico

- v1.0: consolida os ajustes de cabeçalho estático, tipografia, brilho interativo, profundidade de fundo e catálogo responsivo com transições suaves, conforme feedback recebido no desenvolvimento do site institucional.
