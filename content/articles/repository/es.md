---
title: "Crear una web con agentes de IA y Spec-Driven Development"
description: "Cómo construí esta web con agentes de IA: specs aprobadas antes del código, comprobaciones automáticas y un revisor que empieza de cero."
published: "2026-12-27T00:00:00Z"
tags: ["ai-agents", "spec-driven-development", "web-technologies", "cloudflare"]
image:
  src: "/blog/img/repository-cover.png"
  width: 1200
  height: 630
---

La web que estás leyendo la han escrito agentes de IA. No he programado a mano ninguna de sus funcionalidades, y las he aprobado todas. El primer commit es del 21 de diciembre de 2026, y el 26 de diciembre el dominio pasó a servir la web nueva.

La pregunta evidente es cómo sé que el código está bien. Mi respuesta tiene dos mitades: una persona decide qué se construye, y unos scripts deciden si está bien hecho. El agente trabaja entre las dos.

En este artículo explico el flujo de trabajo, enseño los ficheros que lo hacen funcionar y cuento los casos en los que falló. Puedes comprobarlo casi todo, porque [el repositorio](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform) es público. Las cifras son las del commit `9b835c9`, y los enlaces a ficheros llevan a ese mismo commit, ya que el proyecto sigue cambiando.

<h2 id="que-habia-que-construir">Qué había que construir</h2>

Esto no empezó con una página en blanco. La web sustituye a otra que llevaba años publicada, y la condición principal era no perder ninguna de sus direcciones. Un [fichero de las pruebas](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/tests/contract/legacy-urls.json) recoge las 39 que se conocían. Cada una tiene que seguir funcionando o redirigir con un 301 a una página que funcione. Si falta alguna, las pruebas fallan y dicen cuál.

Había dos condiciones más: todas las páginas están en inglés y en español, y su contenido está completo sin JavaScript. Las personas, los buscadores y los rastreadores de IA reciben el mismo HTML.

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

Elegí Astro porque esta web es contenido, y Astro parte de ahí: HTML estático, nada de código para el navegador si no lo pides, y textos que se validan con esquemas tipados al construir la web. Si falta una descripción o una etiqueta no existe, la build se detiene, así que nadie tiene que darse cuenta. El resultado son ficheros sin más, que puedo llevarme a otro alojamiento. El dato del precio sale de [la documentación de Cloudflare](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), y las opciones que descarté, con sus motivos, están en [el registro de la decisión](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/docs/adr/0001-technology-stack.md).

<h2 id="primero-la-especificacion">Primero, la especificación</h2>

Lo que le pides a un agente en un chat desaparece con el chat. La sesión siguiente no sabe qué se acordó ni por qué. Por eso aquí una funcionalidad de cierto tamaño empieza como una propuesta escrita en el repositorio, y el código llega después de que yo la apruebe. Es lo que se conoce como Spec-Driven Development.

Uso [OpenSpec](https://github.com/Fission-AI/OpenSpec), que separa dos cosas. La carpeta `openspec/specs/` es el contrato: lo que la web hace hoy. La carpeta `openspec/changes/` guarda las propuestas: lo que alguien quiere que haga. Cuando un cambio se termina, se archiva, y sus especificaciones pasan a formar parte del contrato. En el commit de este artículo hay 10 cambios archivados, y el contrato tiene 9 capacidades, 85 requisitos y 198 escenarios.

Todos los cambios con propuesta siguen el mismo camino. Las cajas rellenas son mías.

<figure>
<img src="/blog/img/workflow-es.svg" alt="Ocho pasos de arriba abajo: propuesta, aprobación del autor, implementación en una sesión nueva, verificación, revisión con el contexto limpio, archivado, merge del autor y producción, que aprueba el autor." width="360" height="650" loading="lazy">
<figcaption>El camino de un cambio, desde la propuesta hasta producción</figcaption>
</figure>

Un requisito se escribe con escenarios, y cada escenario dice qué pasa en un caso concreto. Este es uno de ellos, sobre las direcciones que empiezan por `/en/`:

```markdown
#### Scenario: Path below the prefix
- **WHEN** a client requests `/en/blog/`
- **THEN** the site answers with a 301 to `/blog/`
```

Sale del [contrato de las URL](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/openspec/specs/url-contract/spec.md). Y esta es la prueba que lo comprueba. `REDIRECTS` es una lista de pares, y uno de ellos es `/en/blog/` y `/blog/`:

```ts
it.each(REDIRECTS)("redirects %s to %s with a 301", async (from, to) => {
  const { url, status, location, link } = await get(from);
  expect({ url, status, location }).toEqual({ url, status: 301, location: new URL(to, base).href });
  expect(canonicalOf(link), url).toBeNull();
});
```

Está en [las pruebas HTTP](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/tests/http/contract.test.ts). Los dos bloques dicen casi lo mismo, y de eso se trata: un escenario se escribe para que un script lo pueda comprobar. «Las redirecciones tienen que funcionar bien» es un deseo. «Responde con un 301 a `/blog/`» es una prueba que todavía no ha escrito nadie.

El tercer paso puede parecer un derroche: el cambio lo implementa una sesión nueva. Lee la propuesta y los ficheros que necesita, y no sabe nada de la conversación que llevó hasta ahí. Eso la convierte también en una comprobación. Si la propuesta depende de algo que solo se dijo en el chat, la sesión nueva no lo tiene. Lo que no está escrito se pierde, así que se escribe.

<h2 id="lo-que-decide-una-persona">Lo que solo decide una persona</h2>

Hay cinco puntos en los que el agente tiene que parar y esperarme. Están en [el registro de decisión del flujo de trabajo](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/docs/adr/0002-spec-driven-workflow-with-openspec.md). No todos son igual de sólidos, y es mejor decirlo claramente.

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

Tres de los cinco dependen de que el agente haga lo que se le dice. Para los otros hay configuración. Esta es la parte de los ajustes de Claude Code que importa aquí:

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

Ninguna de las dos es un muro. Las reglas comparan el texto del comando, así que [la documentación](https://code.claude.com/docs/en/permissions) avisa de que `git -C . push` esquiva la de arriba. Y [el hook se rinde](https://code.claude.com/docs/en/hooks) después de frenar al agente ocho veces seguidas. Sirven para un agente que olvida una regla, no para uno que busca cómo rodearla. Producción es distinto: el cerrojo está en GitHub, fuera de la máquina en la que trabaja el agente.

El último control es fácil de pasar por alto. Esta web también es mi CV, y un modelo de lenguaje puede rellenar un hueco de un CV con algo que suene bien. Ningún script puede saber que es falso. Por eso la regla es preguntarme, y nunca deducir.

<h2 id="lo-que-decide-un-script">Lo que decide un script</h2>

El resto es cosa de los scripts. Si falta una redirección, lo tiene que decir un comando, y no un agente que asegura haberlo mirado.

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

El orden depende del coste. Las comprobaciones rápidas se lanzan a todas horas, porque un error que aparece en el mismo turno cuesta poco de arreglar. Las que necesitan un navegador esperan a que haya algo terminado que mirar.

En CI, la web se construye una sola vez. Todos los pasos siguientes comprueban o publican esos mismos ficheros, así que lo que apruebo es lo que se ha probado.

<figure>
<img src="/blog/img/pipeline-es.svg" alt="Una sola build pasa por las pruebas sobre sus ficheros y después por un contenedor, un Worker local, un navegador y Lighthouse. Luego vienen la preview, la aprobación del autor, producción y el dominio. El contrato HTTP se lanza en el contenedor, el Worker local, la preview, producción y el dominio." width="360" height="636" loading="lazy">
<figcaption>El pipeline: una sola build y el mismo contrato HTTP cinco veces</figcaption>
</figure>

El contrato HTTP es el conjunto de pruebas que le pide a un servidor en marcha todas las páginas, todas las redirecciones y todas las cabeceras. Se lanza en cinco sitios, y parece repetitivo hasta que piensas en quién da esas respuestas. Una redirección no está en el HTML. Es una línea de un fichero de configuración que cada servidor lee a su manera. Los ficheros pueden ser perfectos y la web puede responder mal.

Por eso el último paso del pipeline, con producción ya publicada, vuelve al principio y le pregunta al dominio real:

```yaml
# The same Worker behind the zone, whose settings can alter its answers.
- name: Check the HTTP contract on the domain
  run: pnpm test:http
  env:
    BASE_URL: https://alvarogonzalezalvarez.com
```

Es el final del job `production` de [`ci.yml`](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/.github/workflows/ci.yml).

<h2 id="lo-que-detecto">Lo que detectó y lo que no</h2>

En un diagrama, cualquier flujo de trabajo queda bien. Estos son cinco casos reales, y en tres de ellos el problema eran las propias comprobaciones.

<h3 id="confianza-tras-una-prueba">1. Una herramienta nueva, de fiar tras una prueba</h3>

TypeScript 7.1 tenía cuatro días cuando tuve que elegir, y la pieza que le permite leer los ficheros de Astro iba por una versión 0.x. La decisión quedó condicionada: antes de adoptarlo, se metieron errores a propósito en 14 ficheros y se comparó su resultado con el de la herramienta de siempre. Las dos encontraron los mismos 15 errores en los mismos sitios, así que se quedó. La prueba y su resultado están en [el mismo registro de decisión](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/docs/adr/0001-technology-stack.md), junto a la herramienta que habría ocupado su lugar si se le hubiera escapado alguno.

<h3 id="bien-en-local">2. Bien en mi máquina, mal en Cloudflare</h3>

La web publica una versión en Markdown de cada página. Cloudflare servía esos ficheros sin decir que su texto es UTF-8, así que el programa que los leyera podía mostrar mal los acentos. Su simulador local sí añade ese dato, de modo que ninguna prueba en local podía darse cuenta. [El arreglo](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/commit/3b4f8c1196206dc759f975d136798eeedb80df9a) declara el tipo de cada fichero, y una prueba nueva comprueba esa declaración en lugar de fiarse del simulador.

<h3 id="una-prueba-que-no-probaba-nada">3. Una prueba que no probaba nada</h3>

La imagen que aparece al compartir la página de inicio es distinta en cada idioma. Había una prueba para eso, y estaba en verde. Comparaba las direcciones de las dos imágenes, no las imágenes. Con la misma imagen guardada con dos nombres también habría pasado. [Ahora compara los ficheros](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/commit/414af034a7bf5e23a08ac5432719824f2446673d).

<h3 id="la-respuesta-correcta-de-quien-no-era">4. La respuesta correcta, de quien no era</h3>

Al cambiar el dominio de servidor, la dirección con `www` tenía que redirigir a la que no lo lleva, gracias a una regla nueva en Cloudflare. Pero el servidor antiguo ya hacía esa misma redirección. Si me hubiera olvidado de la regla, todo habría parecido correcto. [Ahora la prueba mira quién responde](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/commit/37029460b8613966b53021fb3b7118bd0da83818), gracias a una cabecera que solo envía el servidor antiguo, y no solo qué responde.

<h3 id="un-limite-que-cambio-el-diseno">5. Un límite que cambió el diseño</h3>

El contenido principal de la página del blog tardaba 1,7 segundos en aparecer en un móvil simulado. El rediseño del blog fijó un límite de 1,2 segundos como un requisito más. Con la cabecera nueva, lo más lento era el dibujo del fondo, así que los móviles reciben ahora una versión más ligera. El límite sigue ahí, y CI falla si un cambio lo supera. La historia completa está en [el cambio archivado](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/openspec/changes/archive/2026-12-26-blog-redesign/design.md).

Los casos 2, 3 y 4 tienen algo en común: una comprobación podía estar en verde con la web mal. Una comprobación solo responde a la pregunta que alguien escribió, y en esos tres la pregunta no era la adecuada.

<h2 id="lo-que-cuesta">Lo que cuesta</h2>

De los 141 commits, 79 son documentación: especificaciones, planes y decisiones. Más de la mitad del historial no es código. Los 141 nombran a Claude como coautor, también los de los documentos.

No todo recorre el camino entero. Un arreglo que restablece lo que el contrato ya dice, un cambio de herramientas o una corrección en un texto no necesitan especificación. Algunos ajustes pequeños del diseño tampoco tuvieron propuesta: el agente cambió directamente el contrato, en el commit anterior al del código. Aun así, algunos cambios tienen más documentos que código, y para un prototipo de usar y tirar esto es demasiado. Ahí no lo usaría.

No doy horas ni dinero, porque el repositorio no los registra y prefiero no hacer suposiciones.

<h2 id="que-puedes-aprovechar">Qué puedes aprovechar</h2>

Trabajo con Claude Code, con los modelos Opus y Sonnet, y con OpenSpec, pero el método no depende de ellos. Los ficheros son Markdown, y las comprobaciones son comandos que puede lanzar cualquiera. Para empezar en otro repositorio, yo iría de lo más barato a lo más caro:

1. **Un comando que lo compruebe todo.** Si una persona necesita una lista de pasos para saber si el proyecto está bien, un agente también.
2. **Un fichero de reglas para los agentes.** Corto, con lo que no pueden deducir del código: qué no se puede romper, qué no deben tocar y cuándo tienen que parar.
3. **Un hook que lance las comprobaciones rápidas.** El agente encuentra sus propios errores antes que tú.
4. **Una especificación antes de cada funcionalidad.** Escrita con casos que un script pueda comprobar, y aprobada antes del código.
5. **Un revisor con el contexto limpio.** Otro agente, que recibe la especificación y el código, y no las explicaciones de quien lo escribió.

Después de construir así la web, me quedo con tres opiniones. La especificación compensa lo que cuesta porque es donde yo decido, y leer una propuesta me lleva menos que leer su código. Una regla que un script puede comprobar no debería quedarse en las instrucciones del agente. Y un revisor que no ha visto cómo se implementaba encuentra lo que se le escapa a quien escribió el código.

Si quieres ver cómo es por dentro, empieza por aquí:

- [El repositorio](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform), con todo su historial.
- [`AGENTS.md`](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/AGENTS.md), las reglas que siguen todos los agentes.
- Los registros de decisión de [las tecnologías](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/docs/adr/0001-technology-stack.md) y del [flujo de trabajo](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/docs/adr/0002-spec-driven-workflow-with-openspec.md).
- [El rediseño del blog](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/tree/9b835c9dc974d474d4b276cd8470335b8aaaca8a/openspec/changes/archive/2026-12-26-blog-redesign), un cambio completo: propuesta, diseño, especificaciones y tareas.
