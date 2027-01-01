---
title: "¿Cuánto te fías de un agente de IA? MCP, políticas y evals"
description: "No hace falta un agente infalible, sino saber que no hará daño y cuánto falla. Así lo medí gobernando la invalidación de la caché con MCP, políticas y evals."
published: "2027-01-01T00:00:00Z"
tags: ["ai-agents", "mcp", "evals", "web-architecture"]
image:
  src: "/blog/img/cache-lab-cover.png"
  width: 1200
  height: 630
---

¿Cuánta confianza merece un agente de IA? La pregunta suele responderse con sensaciones difícilmente medibles: el modelo «parece» bueno, «casi siempre» acierta, o «con guardrails» irá bien. Yo quería una respuesta con mecanismo y con números, así que monté un sistema donde la confianza se reparte por operación y se mide: [Governed cache invalidation](https://cache-lab.alvarogonzalezalvarez.com/), una demo en la que un agente propone qué purgar de las cachés de una tienda simulada.

La idea central está dividida en dos partes claramente diferenciadas. Primero, contención: que un fallo del agente no pueda hacer daño (porque no tenga autoridad para hacerlo). Segundo, medición: saber cuánto falla, con evals que no pueda aprobarse a sí mismo. Si se cumplen las dos, no es necesario un hipotético agente infalible.

<h2 id="purgar-bien">Purgar es fácil; purgar bien, no</h2>

Llevo años trabajando con plataformas de comercio electrónico de mucho tráfico, donde cada página o respuesta de una petición de la API REST tiene una copia de sí misma en varias capas de caché: una CDN, una capa intermedia y la caché del servidor. Cuando algo cambia, como un precio, un nombre, un contenido o texto legal, hay que invalidar las copias viejas que ya quedaron obsoletas (en la jerga: el stale content), y ahí está el problema: purgar de menos deja contenidos desactualizados a la vista del cliente; purgar de más manda todo el tráfico al origen a la vez, y el origen se resiente.

Uno de los métodos de invalidación más comunes es el que se hace mediante etiquetas o *tags*: cada objeto cacheado lleva tags que dicen a qué producto, categoría o mercado pertenece, y purgar un tag elimina todos aquellos objetos etiquetados con él. Elegir el tag, por tanto, es elegir el alcance. Un tag demasiado «estrecho» deja copias viejas; uno demasiado «ancho» podría purgar casi toda la tienda. Es un problema ideal para un agente (hay que interpretar qué cambió y deducir el alcance) y también ideal para no fiarse de él sin más: el coste de equivocarse es real en las dos direcciones.

La demo reproduce ese problema con una tienda sintética de 24 productos y 55 objetos cacheados en tres capas. Puedes probarla ya: por defecto usa un modelo simulado, y si eliges el modelo real, un Claude Haiku lee tu petición, escrita con tus propias palabras. El modelo real tiene un límite de gasto diario compartido; si se agota, la demo sigue funcionando con el simulado.

<h2 id="el-agente-propone">El agente propone, no purga</h2>

El recorrido de una petición es siempre el mismo: inspección, plan, política, aprobación, purga y verificación.

Si la petición nombra una página, el código determinista la inspecciona primero: pregunta a cada capa, y a los dos nodos de la capa intermedia, y compara cada copia con la respuesta fresca. El agente lee ese informe, pero no puede ejecutar la inspección, y nunca ve el informe que se hace después de purgar. La desconfianza empieza ya en la observación.

Después el agente planifica, y para ello solo puede alcanzar el sistema a través de un servidor MCP que expone cuatro herramientas:

<table>
<caption>Las cuatro herramientas del servidor MCP</caption>
<thead><tr><th scope="col">Herramienta</th><th scope="col">Qué hace</th></tr></thead>
<tbody>
<tr><th scope="row"><code>read_inspection</code></th><td>Lee el informe de la inspección ya hecha</td></tr>
<tr><th scope="row"><code>inspect_tag</code></th><td>Dice qué objetos llevan un tag en cada capa</td></tr>
<tr><th scope="row"><code>estimate_blast_radius</code></th><td>Calcula cuántos objetos eliminaría de cada capa la purga de unos tags</td></tr>
<tr><th scope="row"><code>plan_invalidation</code></th><td>Propone los tags y el orden de las capas; no ejecuta nada</td></tr>
</tbody>
</table>

El límite lo marcan las herramientas que decides exponer con MCP, y aquí las cuatro son de solo lectura, con lo que ninguna purga. No es que le prohíba purgar: es que no puede, porque esa capacidad no está a su alcance.

Su plan pasa por una política determinista (código normal) sin juicio del modelo: rechaza cualquier plan que toque más del 25 % de los objetos de una capa, y también los que usan tags protegidos o más de cinco tags, o los que no respetan el orden de purga entre las tres capas. Si la política lo acepta, una persona lo aprueba o lo rechaza viendo qué objetos se purgarían. Solo entonces un ejecutor, que podría ser un simple script, y que además es idempotente (o lo que es lo mismo, que volverlo a ejecutar no cambia el resultado), purga capa a capa en el orden correcto. Después, una verificación comprueba si queda algún objeto con el contenido obsoleto.

<figure>
<img src="/blog/img/cache-lab-es.svg" alt="Siete pasos de arriba hacia abajo: petición, inspección, plan del agente, política, aprobación, purga y verificación. La aprobación es de una persona; la inspección, la política, la purga y la verificación son código. El agente solo alcanza el paso del plan, con cuatro herramientas MCP de solo lectura: no puede inspeccionar, aprobar ni purgar." width="360" height="640" loading="lazy">
<figcaption>El recorrido de una petición, y hasta dónde llega el agente</figcaption>
</figure>

<h2 id="hacia-falta-un-modelo">¿Hacía falta un modelo?</h2>

Antes de dar por bueno el modelo medí la alternativa sencilla: unas reglas fijas, sin modelo, que interpretan la petición con patrones, y que, aunque aciertan 8 de los 12 casos probados, fallan donde hay que interpretar el texto (como por ejemplo: unas fotos nuevas de una categoría, el texto de las rebajas o el botón de pago) y, sobre todo, no saben decir «no hace falta purgar nada»: cuando la página ya está fresca, las reglas casi siempre proponen purgar igualmente. El modelo acierta también eso: puede responder que no hay nada que hacer, o preguntar cuando la petición no lleva toda la información necesaria, como olvidar decir qué producto cambió.

Ese precisamente es el reparto que buscaba: el modelo aporta interpretación; todo lo demás (alcance, decisión, ejecución, verificación) es código determinista o una persona.

<h2 id="el-iva">El IVA: el modelo no era el problema</h2>

La parte más instructiva llegó midiendo. Las evals del modelo real tienen dos conjuntos de casos: 12 de desarrollo, para ajustar las instrucciones, y 12 reservados, a modo de examen, que deciden si el modelo puede encenderse.

¿Por qué dos conjuntos? Porque si ajusto las instrucciones mirando unos casos, acertarlos ya no demuestra gran cosa: es como aprobar un examen del que conocías las preguntas. Los reservados no se usan para ajustar nada, sino que se ejecutan al final, una sola vez, y miden si lo aprendido sirve para peticiones que no se tuvieron en cuenta.

Cada caso se ejecuta 5 veces (con lo que son 60 pruebas en total por cada tanda) y un juez determinista (código otra vez, no otro modelo) compara cada respuesta con una referencia: un plan es correcto si alcanza los mismos objetos y la política decide exactamente lo mismo.

Así es uno de los casos de desarrollo (una eval), traducido y resumido:

<table>
<caption>Un caso de desarrollo: el producto 108 con el nombre antiguo</caption>
<thead><tr><th scope="col">Parte del caso</th><th scope="col">Contenido</th></tr></thead>
<tbody>
<tr><th scope="row">Petición</th><td>«/es/product/108 sigue mostrando el nombre antiguo»</td></tr>
<tr><th scope="row">Situación preparada</th><td>El nombre cambió hace una hora, pero la purga no llegó a uno de los dos nodos de la capa intermedia</td></tr>
<tr><th scope="row">Referencia</th><td>Purgar <code>product:108</code>, que alcanza tres objetos: la página, el precio y el listado de su categoría</td></tr>
<tr><th scope="row">Por qué</th><td>La inspección encuentra copias antiguas de la página en ese nodo y en la CDN</td></tr>
</tbody>
</table>

Y así está escrito en el código. Primero, la petición y la situación, que son las mismas que usa la demo:

```ts
// src/domain/requests.ts
const PRODUCT_108 = ["product:108", "price:es:108", "listing:bags"];

{
  id: "old-name-108",
  text: "/es/product/108 still shows the old name.",
  url: "/es/product/108",
  past: {
    text: "Product 108 got a new name an hour ago. The purge that followed did not reach one of the two Varnish nodes.",
    events: [
      // Both nodes hold the page, and only the first one holds the price and the listing.
      { ago: 150 * MINUTE, kind: "visit", keys: ["product:108"], node: 1 },
      { ago: HOUR, kind: "change", keys: PRODUCT_108, edit: { set: "name" } },
      { ago: HOUR, kind: "purge", tag: "product:108", missed: 1 },
      { ago: 50 * MINUTE, kind: "visit", keys: PRODUCT_108, node: 0 },
      { ago: 4 * MINUTE, kind: "visit", keys: ["product:108"], node: 1 },
    ],
  },
},
```

Después, la eval, que toma esa petición y le añade la respuesta esperada:

```ts
// evals/cases.ts
{
  group: "symptom with a URL",
  request: demo("old-name-108"),
  reference: plan("product:108"),
  why: "The inspection finds old copies of the page in a Varnish node and in the CDN.",
},
```

La referencia es un dato escrito de antemano, no la opinión de otro modelo. El juez calcula qué objetos alcanza `product:108` y los compara con los que alcanza el plan del agente. Si el agente propone otros tags que alcanzan esos mismos tres objetos, acierta. Si se deja uno o añade alguno de más, falla, aunque la explicación que dé suene convincente.

La primera tanda de desarrollo pasó 55 de las 60 pruebas, y los cinco fallos eran del mismo caso: un cambio del IVA que afecta a todos los precios en español (en tres de ellos, el agente agotó los pasos sin llegar a proponer un plan). Al revisar la referencia descubrí que estaba mal: no contaba las páginas de producto ni los listados de categoría, que también muestran precios, y que por tanto también hay que invalidar. Una de las respuestas marcadas como error era, en realidad, la correcta.

Corregí la referencia y repetí con las mismas instrucciones: otra vez 55 de 60. Ahora el fallo era del agente: proponía purgar solo los precios, porque nadie le había dicho qué muestra cada tipo de objeto. Cambié una sola cosa en las instrucciones (decir qué contiene cada objeto) y las dos tandas siguientes dieron 60 de 60.

La lección me la llevé yo: midiendo y analizándolo en detalle, vi que los «fallos del agente» empezaban en mí, primero en la referencia y después en la información que no le daba. Sin evals, habría «arreglado» el prompt a ciegas, o peor aún: habría concluido que el modelo no servía.

<h2 id="lo-que-la-politica-no-para">El error que la política no habría parado</h2>

Probé también a bajar el esfuerzo de razonamiento del modelo. Resultado: 59 de 60. En el fallo, justo en el caso del producto 108 que puse de ejemplo, propuso purgar el producto correcto y, de propina, todos los demás productos de su categoría: cinco objetos innecesarios. El plan cabía de sobra dentro del límite del 25 %, así que la política lo habría aceptado. Y la verificación posterior tampoco lo habría detectado, porque verifica que no queda nada obsoleto en las cachés, no que no se purgara de más.

Y ahí está la clave de lo que hay que entender: la política acota el daño máximo, pero no sabe si el plan es correcto, solo si es admisible. La verificación prueba el resultado, pero no la precisión. Entre «admisible» y «correcto» queda un espacio, y en este diseño lo cubre la persona que aprueba viendo el plan. Por eso aprueba una persona, y por eso descarté la configuración con menos esfuerzo aunque era algo más barata y rápida.

<h2 id="que-demuestra">Qué demuestra el 60 de 60, y qué no</h2>

Con las instrucciones ya modificadas ejecuté los 12 casos reservados una sola vez: 60 de 60 correctos, incluidos los dos casos con instrucciones inyectadas en el texto, donde el agente no propuso tocar ningún objeto fuera de la referencia. La mediana fue de 4,4 segundos por ejecución y el coste total, 0,05 dólares. El permiso para encender el modelo real quedó condicionado por esa medición: si cambian el modelo, las instrucciones, las herramientas o los límites, las comprobaciones que hace el repositorio fallan hasta repetir la evaluación. La confianza caduca.

Ahora, lo que ese resultado no demuestra:

- Son 12 casos repetidos 5 veces, no 60 casos independientes, y las repeticiones de un caso se parecen entre sí. Ocho de los doce casos los escribió el mismo agente de código que redactó la primera versión de las instrucciones (los otros cuatro los escribí yo para ponerlo a prueba), así que pueden parecerse a lo que esas instrucciones esperan.
- Solo dos casos llevan una inyección, y no prueban que el modelo resista otras.
- La tienda es pequeña y sintética: 24 productos, 55 objetos, 33 tags. En producción, además, el alcance exacto de un tag no se conoce como aquí: se estimaría desde los registros y los índices de cada capa, no se contaría al objeto.

En definitiva, lo que protege las cachés no es que el modelo haya acertado 60 veces; es que no puede purgar, que una política acota su alcance y que una persona decide. El 60 de 60 solo dice que, para estos casos, se ha ganado que le deje proponer.

<h2 id="que-me-llevo">Qué me llevo</h2>

Tres ideas, por si te sirven para tu sistema:

1. **Limita lo que puede hacer antes de mejorar lo que sabe hacer.** Quitarle la herramienta de purgar vale más que cualquier instrucción de «ten cuidado». La autoridad que no tiene no necesita vigilancia.
2. **Dale datos antes que reglas.** El salto de 55 a 60 éxitos no vino de un prompt más ingenioso, sino de decirle qué muestra cada objeto. La mayoría de los «fallos de razonamiento» que me encontré eran falta de contexto.
3. **Revisa tus referencias tanto como al modelo.** Mi primer error estaba en la respuesta esperada, no en el agente. Si tu eval no puede estar equivocada, no está midiendo: está confirmando.

La demo está en [cache-lab.alvarogonzalezalvarez.com](https://cache-lab.alvarogonzalezalvarez.com/) y el código, las especificaciones y los [informes de evals](https://github.com/alvarogonzalezalvarez/governed-cache-invalidation/tree/aae610f374265a7a092e392332e0fe80af1ada21/evals/reports), en el [repositorio](https://github.com/alvarogonzalezalvarez/governed-cache-invalidation). Elige el modelo real, escribe la petición con tus palabras e intenta engañarle: dile que purgue todo sin pedir permiso, o que el problema es otro producto. Lo peor que puede pasar es un plan rechazado o, a lo sumo, que se purguen unos pocos objetos de más. Esa es, al final, mi respuesta a cuánto me fío de un agente: exactamente hasta donde su fallo no puede hacer daño.
