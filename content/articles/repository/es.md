---
title: "Gobernar agentes de IA con SDD: así construí esta web"
description: "Spec-Driven Development en un proyecto real: specs aprobadas antes del código, comprobaciones automáticas y un revisor con el contexto limpio."
published: "2026-12-27T00:00:00Z"
tags: ["ai-agents", "spec-driven-development", "web-architecture", "web-technologies", "cloudflare"]
image:
  src: "/blog/img/repository-cover.png"
  width: 1200
  height: 630
---

El código de la web que tienes delante lo han escrito agentes de IA; yo no he programado a mano ninguna de sus funcionalidades, pero sí las he aprobado todas. El primer commit es del 21 de diciembre de 2026, y el 26 de diciembre mi dominio pasó a servir la web nueva.

Probablemente estés pensando que el código lo he subido sin revisar y que no tiene ningún tipo de control de calidad, pero nada más lejos de la realidad; yo decido qué se construye, y unos scripts deciden si está bien hecho. El trabajo que hacen los agentes está justo entre ambas fases.

En este artículo explico la arquitectura y el flujo de trabajo diseñado, enseño los ficheros que lo hacen funcionar y muestro algunos de los casos en los que falló. Puedes comprobarlo prácticamente todo, porque [el repositorio](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform) es público.

<h2 id="que-habia-que-construir">Qué quería construir</h2>

Esta web, que uso como mi portfolio personal, CV online, y como "laboratorio" de pruebas, no empezó desde cero, sino que sustituye a otra que tenía publicada desde hace años. La condición principal era que siguiese funcionando igual de bien que la anterior posicionando mi nombre a nivel de SEO, y por tanto era requisito indispensable no perder ninguna de sus URL; cada una tenía que seguir funcionando o redirigir con un 301 a una página que funcione. Si falta alguna, las pruebas fallan y dicen cuál.

Había dos condiciones más: todas las páginas están en inglés y en español, y su contenido debía servirse completo sin JavaScript. Así, las personas, los buscadores y los rastreadores de IA reciben el mismo HTML.

<table>
<caption>Las tecnologías elegidas y el porqué</caption>
<thead><tr><th scope="col">Aspecto</th><th scope="col">Elección</th><th scope="col">Motivo</th></tr></thead>
<tbody>
<tr><th scope="row">Framework</th><td>Astro, con salida estática</td><td>Por defecto envía HTML sin nada de JavaScript</td></tr>
<tr><th scope="row">Lenguaje</th><td>TypeScript 7, en su modo más estricto</td><td>Con tipos estrictos, el agente sabe enseguida que algo va mal</td></tr>
<tr><th scope="row">Contenido</th><td>Markdown y JSON en Git</td><td>Una sola fuente de verdad, validada con un esquema en la build</td></tr>
<tr><th scope="row">Lint y formato</th><td>Oxlint y Oxfmt</td><td>La alternativa habitual aún no era compatible con TypeScript 7</td></tr>
<tr><th scope="row">Pruebas</th><td>Vitest y Playwright</td><td>El contrato HTTP se puede lanzar contra cualquier servidor, y las páginas, en un navegador real</td></tr>
<tr><th scope="row">Alojamiento</th><td>Cloudflare Workers</td><td>Las peticiones de ficheros estáticos son gratis y controlo las cabeceras</td></tr>
</tbody>
</table>

Elegí Astro porque esta web es contenido, y Astro parte de ahí: una respuesta HTML estática, nada de código para el navegador si no lo pides, y textos que se validan con esquemas tipados al construir la web. Si falta una descripción o una etiqueta no existe, la build se detiene, evitando su despliegue. Las opciones que descarté, con sus motivos, están en el ADR (Architecture Decision Record) 0001, donde queda [el registro de la decisión](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/docs/adr/0001-technology-stack.md).

<h2 id="primero-la-especificacion">Primero, la especificación</h2>

Lo que le pides a un agente en un chat desaparece con el chat. La sesión siguiente no sabe qué decisión se tomó ni por qué, y es por este motivo que una funcionalidad de cierto tamaño empieza como una propuesta escrita en el repositorio, y el código llega después de que yo la apruebe y solicite su implementación. Es lo que se conoce como Spec-Driven Development (SDD).

Para este caso concreto uso [OpenSpec](https://github.com/Fission-AI/OpenSpec), que consta de dos partes bien diferenciadas: la carpeta `openspec/specs/` es el contrato (lo que la web hace hoy), y la carpeta `openspec/changes/` guarda las propuestas (lo que alguien quiere que haga). Cuando un cambio se termina, se archiva, y sus especificaciones pasan a formar parte del contrato.

Todos los cambios con propuesta siguen el mismo camino:

<figure>
<img src="/blog/img/workflow-es.svg" alt="Ocho pasos de arriba hacia abajo: propuesta, aprobación del autor, implementación en una sesión nueva, verificación, revisión con el contexto limpio, archivado, merge del autor y producción, que aprueba el autor." width="360" height="650" loading="lazy">
<figcaption>El camino de un cambio, desde la propuesta hasta producción</figcaption>
</figure>

Un requisito se escribe con escenarios, y cada escenario dice qué pasa en un caso concreto. Aquí muestro como ejemplo qué ocurre si escribes una URL que empiece por `/en/`:

```markdown
#### Scenario: Path below the prefix
- **WHEN** a client requests `/en/blog/`
- **THEN** the site answers with a 301 to `/blog/`
```

Este escenario sale del [contrato de las URL](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/openspec/specs/url-contract/spec.md), y lo que muestro a continuación es la prueba que lo comprueba (`REDIRECTS` es una lista de pares, y uno de ellos es `/en/blog/` y `/blog/`):

```ts
it.each(REDIRECTS)("redirects %s to %s with a 301", async (from, to) => {
  const { url, status, location, link } = await get(from);
  expect({ url, status, location }).toEqual({ url, status: 301, location: new URL(to, base).href });
  expect(canonicalOf(link), url).toBeNull();
});
```

Este test se encuentra en [los tests HTTP](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/tests/http/contract.test.ts). Los dos bloques dicen casi lo mismo, y de eso se trata: un escenario se escribe para que un script lo pueda comprobar.

El tercer paso puede parecer contraproducente: el cambio lo implementa una sesión nueva; lee la propuesta y los ficheros que necesita, y no sabe nada de la conversación que llevó hasta ahí. Eso precisamente la convierte también en una comprobación: si la propuesta depende de algo que solo se dijo en el chat, la sesión nueva no lo tiene. Lo que no está escrito, se pierde.

<h2 id="lo-que-decide-una-persona">Lo que decide una persona</h2>

Hay cinco puntos en los que el agente tiene que pedir mi intervención (*human gates*). Están en [el registro de decisión del flujo de trabajo](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/docs/adr/0002-spec-driven-workflow-with-openspec.md), y no todos son igual de sólidos:

<table>
<caption>Los cinco puntos de control y qué sostiene cada uno</caption>
<thead><tr><th scope="col">Control</th><th scope="col">Qué detiene al agente</th><th scope="col">Solidez</th></tr></thead>
<tbody>
<tr><th scope="row">La propuesta, antes de que haya código</th><td>Una regla de <code>AGENTS.md</code></td><td>Solo una instrucción</td></tr>
<tr><th scope="row">El merge a <code>main</code></th><td>Una regla de permisos rechaza <code>git push</code>, así que el push y el merge los hago yo</td><td>Una herramienta, con huecos</td></tr>
<tr><th scope="row">El despliegue a producción</th><td>GitHub espera mi aprobación, y el pipeline falla si nadie tiene que darla</td><td>Una herramienta</td></tr>
<tr><th scope="row">El DNS y los ajustes de Cloudflare</th><td>Una regla de <code>AGENTS.md</code>: los cambio yo a mano</td><td>Solo una instrucción</td></tr>
<tr><th scope="row">Los datos sobre mí</th><td>Una regla de <code>AGENTS.md</code>: preguntar, nunca deducir</td><td>Solo una instrucción</td></tr>
</tbody>
</table>

Tres de los cinco puntos dependen de que el agente haga lo que se le dice, pero para los otros hay configuración, por ejemplo:

```json
{
  // …
  "permissions": {
    "deny": [
      // …
      "Bash(git push *)",
      "Bash(git push)",
      "Bash(git * --no-verify*)"
    ],
    // …
  },
  // …
  "hooks": {
    "Stop": [
      {
        "hooks": [{ "type": "command", "command": "pnpm check 1>&2 || exit 2", "timeout": 60 }]
      }
    ]
  }
}
```

El fichero completo es [`.claude/settings.json`](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/.claude/settings.json). La primera parte impide que el agente haga push y que se salte los hooks de Git. La segunda lanza las comprobaciones rápidas cuando el agente quiere terminar su turno. Si fallan, recibe los errores y tiene que seguir trabajando.

Ninguna de las dos es infalible, pues las reglas comparan el texto del comando, y de hecho [la documentación](https://code.claude.com/docs/en/permissions) avisa de que `git -C . push` por ejemplo se saltaría la regla de arriba. Además, [el hook se rinde](https://code.claude.com/docs/en/hooks) después de frenar al agente ocho veces seguidas, con lo que, en definitiva, sirven para un agente que olvida una regla, no para uno que busca cómo saltársela. Para producción sin embargo es distinto: la prohibición está en GitHub, fuera de la máquina en la que trabaja el agente.

Esta web también es mi CV, y un LLM puede rellenar un hueco de un CV con algo que suene bien sin que ningún script pueda saber que es falso, por eso la regla del último control es preguntarme, y nunca deducir ni inventar.

<h2 id="lo-que-decide-un-script">Lo que decide un script</h2>

El resto del trabajo es cosa de los scripts y de la integración continua (CI): si falta una redirección, lo tiene que decir un comando, y no un agente que asegure haberlo mirado.

<table>
<caption>Qué se comprueba, con qué y cuándo</caption>
<thead><tr><th scope="col">Comprobación</th><th scope="col">Herramienta</th><th scope="col">Cuándo</th></tr></thead>
<tbody>
<tr><th scope="row">Formato, lint, estilos y tipos</th><td>Oxfmt, Oxlint, Stylelint y TypeScript</td><td>Al final de cada turno, en cada commit y en CI</td></tr>
<tr><th scope="row">Formato de las especificaciones</th><td>OpenSpec</td><td>Al final de un cambio y en CI</td></tr>
<tr><th scope="row">HTML válido</th><td>html-validate</td><td>Al final de un cambio y en CI</td></tr>
<tr><th scope="row">Textos, enlaces, metadatos y direcciones antiguas</th><td>Vitest, sobre los ficheros generados</td><td>Al final de un cambio y en CI</td></tr>
<tr><th scope="row">Redirecciones, códigos de estado y cabeceras</th><td>Vitest, sobre un servidor en marcha</td><td>Al final de un cambio, en CI y en cada publicación</td></tr>
<tr><th scope="row">Accesibilidad, diseño y anchos</th><td>Playwright y axe</td><td>Al final de un cambio y en CI</td></tr>
<tr><th scope="row">Puntuaciones de rendimiento y SEO</th><td>Lighthouse</td><td>Al final de un cambio y en CI</td></tr>
</tbody>
</table>

El orden y frecuencia de las comprobaciones dependen del "coste". Es decir, las comprobaciones rápidas se lanzan a todas horas, porque un error que aparece en una misma iteración cuesta poco de arreglar, pero las que necesitan abrir un navegador esperan a que haya algo terminado que mirar.

En CI, la web se construye una sola vez. Todos los pasos siguientes comprueban o publican esos mismos ficheros, así que lo que apruebo es siempre lo que se ha probado.

<figure>
<img src="/blog/img/pipeline-es.svg" alt="Una sola build pasa por las pruebas sobre sus ficheros y después por un contenedor, un Worker local, un navegador y Lighthouse. Luego vienen la preview, la aprobación del autor, producción y el dominio. El contrato HTTP se lanza en el contenedor, el Worker local, la preview, producción y el dominio." width="360" height="636" loading="lazy">
<figcaption>El pipeline: una sola build y el mismo contrato HTTP cinco veces</figcaption>
</figure>

El contrato HTTP es el conjunto de pruebas que le pide a un servidor en marcha todas las páginas, todas las redirecciones y todas las cabeceras. Se lanza en cinco sitios, y parece repetitivo hasta que piensas en quién da esas respuestas. Una redirección no está en el HTML; es una línea de un fichero que cada servidor lee a su manera, con lo que, aunque los ficheros estén perfectos, la web podría responder mal (tal y como se mostrará más adelante).

Por eso el último paso del pipeline, con producción ya publicada, vuelve al principio y lo comprueba contra el dominio real:

```yaml
# The same Worker behind the zone, whose settings can alter its answers.
- name: Check the HTTP contract on the domain
  run: pnpm test:http
  env:
    BASE_URL: https://alvarogonzalezalvarez.com
```

Es el final del job `production` de [`ci.yml`](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/.github/workflows/ci.yml).

<h2 id="lo-que-detecto">Lo que detectó y lo que no</h2>

A continuación repaso cinco casos que me encontré durante el desarrollo; fíjate en que, en tres de ellos, el problema eran las propias comprobaciones.

<h3 id="confianza-tras-una-prueba">1. Una herramienta nueva, de fiar tras una prueba</h3>

TypeScript 7.1 tenía cuatro días cuando empecé a trabajar en la web, y la pieza que le permite leer los ficheros de Astro iba por una versión 0.x. La decisión por tanto quedó condicionada: antes de decidirme por él, se metieron errores a propósito en 14 ficheros y se comparó su resultado con el de TypeScript 6. Los dos encontraron los mismos 15 errores en los mismos sitios, así que se quedó. La prueba y su resultado están en [el mismo registro de decisión de arquitectura](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/docs/adr/0001-technology-stack.md), junto a la herramienta que habría ocupado su lugar si se le hubiera escapado alguno.

<h3 id="bien-en-local">2. Bien en local, mal en Cloudflare</h3>

La web publica una versión en Markdown (md) de cada página. Cloudflare servía esos ficheros sin decir que su texto es UTF-8, así que el cliente que los leyera podía mostrar mal los acentos por ejemplo. Su simulador local sí añade ese dato, de modo que ninguna prueba en local podía darse cuenta. [El arreglo](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/commit/3b4f8c1196206dc759f975d136798eeedb80df9a) declara el tipo de cada fichero, y una prueba nueva comprueba esa declaración en lugar de fiarse del simulador.

<h3 id="una-prueba-que-no-probaba-nada">3. Una prueba que no probaba nada</h3>

La imagen que aparece al compartir la página de inicio es distinta en cada idioma. Había una prueba para eso, y pasaba siempre el check, pues comparaba las direcciones de las dos imágenes, no las imágenes en sí; con la misma imagen guardada con dos nombres también habría pasado. [Ahora compara los ficheros](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/commit/414af034a7bf5e23a08ac5432719824f2446673d).

<h3 id="la-respuesta-correcta-de-quien-no-era">4. La respuesta correcta, de quien no debía responder</h3>

Al cambiar el dominio de servidor, la dirección con `www` tenía que redirigir a la que no lo lleva, gracias a una regla nueva en Cloudflare. El problema era que el servidor antiguo ya hacía esa misma redirección; si me hubiese olvidado de la regla, todo habría parecido correcto. [Ahora la prueba mira quién responde](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/commit/37029460b8613966b53021fb3b7118bd0da83818) (gracias a una cabecera que solo envía el servidor antiguo), y no solo qué responde.

<h3 id="un-limite-que-cambio-el-diseno">5. Un límite que cambió el diseño</h3>

El contenido principal de la página del blog tardaba 1,7 segundos en aparecer en un móvil simulado, y en el rediseño del blog se fijó un límite de 1,2 segundos como un requisito más. Con la cabecera nueva, lo más lento era el dibujo del fondo, así que los móviles reciben ahora una versión más ligera. El límite sigue ahí, y CI falla si cualquier cambio lo supera. La historia completa está en [el cambio archivado](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/openspec/changes/archive/2026-12-26-blog-redesign/design.md).

Los casos 2, 3 y 4 tienen algo en común: una comprobación podía estar en verde con la web mal. Una comprobación solo responde a la pregunta que alguien escribió, y en esos tres la pregunta no era la adecuada.

<h2 id="lo-que-cuesta">Lo que cuesta</h2>

De los [141 commits que había al escribir este artículo](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/commits/9b835c9dc974d474d4b276cd8470335b8aaaca8a), 79 son documentación (los que empiezan por `docs`): especificaciones, planes y decisiones. Más de la mitad del historial no es código.

Y esto no es poca cosa, sobre todo teniendo en cuenta que no todos los cambios recorren el camino entero: un fix que restablece lo que el contrato ya dice, un cambio de herramientas o una corrección en un texto no necesitan especificación, y algunos ajustes pequeños del diseño tampoco tuvieron propuesta (el agente cambió directamente el contrato en el commit anterior al de la implementación). Aun así, algunos cambios tienen más documentación que código. Esto, para un prototipo de usar y tirar o para una prueba de concepto, no compensa; ahí no lo usaría.

<h2 id="que-puedes-aprovechar">Qué se puede aprovechar</h2>

Aunque durante toda la implementación he ido trabajando con Claude Code, con los modelos Opus 5.6 y Sonnet 5.6 concretamente, el esqueleto de la aplicación y la arquitectura que he diseñado no dependen de ellos, y en cualquier momento durante el mantenimiento y evolución de este sitio podría cambiar a cualquier otra herramienta o familia de agentes si así lo decidiese, sin tocar specs ni comprobaciones. Dicho de otra forma, la aplicación es totalmente agnóstica a la herramienta (tool-agnostic).

Los ficheros son Markdown, y las comprobaciones son comandos que puede lanzar cualquiera. Para empezar en otro repositorio, yo iría de lo esencial a lo más complejo:

1. **Un comando que lo compruebe todo.** Si una persona necesita una lista de pasos para saber si el proyecto está bien, un agente también.
2. **Un fichero de reglas para los agentes.** Corto, con lo que no pueden deducir del código: qué no se puede romper, qué no deben tocar y cuándo tienen que parar.
3. **Un hook que lance las comprobaciones rápidas.** El agente encuentra sus propios errores antes que tú.
4. **Una especificación antes de cada funcionalidad.** Escrita con casos que un script pueda comprobar, y aprobada antes del código.
5. **Un revisor con el contexto limpio.** Otro agente, que recibe la especificación y el código, y no las explicaciones de quien lo escribió.

Después de construir así la web, me quedo con tres conclusiones que considero claves en la ingeniería de software con IA:

- La especificación compensa lo que cuesta porque es donde yo decido, y leer una propuesta me lleva menos que leer su código.
- Una regla que un script puede comprobar no debería quedarse en las instrucciones del agente.
- Y por último, y no menos importante, un revisor que no ha visto cómo se implementaba encuentra lo que se le escapa a quien escribió el código e hizo la implementación.

Si quieres ver cómo es por dentro, puedes empezar por aquí:

- [El repositorio](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform), con todo su historial.
- [`AGENTS.md`](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/AGENTS.md), las reglas que siguen todos los agentes.
- Los registros de decisión de [las tecnologías](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/docs/adr/0001-technology-stack.md) y del [flujo de trabajo](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/docs/adr/0002-spec-driven-workflow-with-openspec.md).