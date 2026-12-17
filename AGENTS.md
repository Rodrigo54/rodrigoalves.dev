# AGENTS.md

Orientações para agentes de IA que trabalham neste repositório.

## Suporte a navegadores

O projeto suporta apenas a última versão de cada navegador principal (ver `.browserslistrc`:
Chrome, Chrome Android, Firefox, Safari, iOS Safari e Edge).

- **Browser Support:** recursos Baseline *Newly available* podem ser usados sem fallback.
- Recursos de disponibilidade limitada (fora de algum navegador principal) só entram como
  melhoria progressiva: com detecção de suporte (`@supports`, checagem de API em JS) e sem
  quebrar onde não existem. Nada de polyfill.
- Ao seguir guias do Modern Web Guidance, aplique esta política no lugar do padrão
  "só Widely available sem fallback".

## Branches

- As branches remotas `version/*` (`version/hugo`, `version/gatsby-v3`, `version/nextjs`,
  `version/angular`) guardam as versões antigas do blog. Ficam no GitHub como estão: ao limpar
  branches mergeadas, deixe-as de fora e não proponha apagá-las nem trocá-las por tags.
