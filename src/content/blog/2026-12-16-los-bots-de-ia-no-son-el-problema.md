# Los bots de IA no son el problema. Los que ignoran tu robots.txt sí.

**2026-12-16**

Si administras sitios WordPress, seguramente ya recibiste alguna de estas dos
recomendaciones: "bloquea todos los bots de IA" o "no hay nada que hacer, sube
de plan". Las dos fallan para la mayoría de sitios, y la razón no está en un
debate sobre la IA: está en tus registros de acceso.

## Hay dos tipos de tráfico de IA, y no se parecen

Una parte de los bots de IA se porta bien. GPTBot, ClaudeBot, OAI-SearchBot o el
rastreador de Meta se identifican, leen tu robots.txt y lo respetan. Bloquearlos
a todos tiene un costo real: los asistentes de IA ya son un canal por el que la
gente descubre negocios, y un sitio que cierra la puerta a todos puede dejar de
aparecer en sus respuestas. Varios hostings de WordPress gestionado lo
aprendieron por las malas, cuando un bloqueo a nivel de plataforma sacó a sitios
de sus clientes de la búsqueda con IA sin que nadie lo notara
([Search Engine Land documentó un caso](https://searchengineland.com/managed-wordpress-blocking-ai-bots-476510)).

El problema es el otro grupo: rastreadores que nunca piden robots.txt, scrapers
que dicen ser Chrome desde un centro de datos y jamás cargan una hoja de estilos,
y bots que recorren cada búsqueda, cada filtro y cada archivo de autor. WP Engine
reportó que, en los sitios que aloja, la mayor parte de la actividad de bots
viene de bots *no verificados*
([informe de tendencias de tráfico](https://wpengine.com/blog/website-traffic-trends-findings/)).
Kinsta, por su parte, publicó datos de su infraestructura con bots pidiendo
URLs de "añadir al carrito" millones de veces en un solo día
([Kinsta sobre el costo del tráfico de bots](https://kinsta.com/blog/bot-traffic-hosting-cost-wordpress/)).

## Por qué esa minoría cuesta más de lo que pesa

En un WordPress con caché de página, un bot educado que lee `/blog/mi-articulo/`
casi siempre recibe la copia en caché. Es barato. Lo caro es todo lo que la
caché no puede guardar:

- la búsqueda interna (`/?s=...`), que muchos sitios bloquean en robots.txt justo por esto
- archivos paginados, páginas de autor y feeds con parámetros
- la API REST (`/wp-json/...`)
- los intentos contra `wp-login.php` y `xmlrpc.php`, que ejecutan PHP cada vez

Cada una de esas peticiones arranca WordPress, carga los plugins y consulta la
base de datos. De ahí viene el clásico "el sitio va lento, pero las visitas son
las de siempre". Para una agencia con 30 o 50 sitios en el mismo servidor, ese
costo se multiplica y termina en el plan de hosting de todos.

## La política que sí funciona

1. **Deja pasar** a las personas, a los buscadores y a los bots de IA en los
   que quieres aparecer.
2. **Pon una trampa** a los desobedientes: una ruta prohibida en robots.txt que
   ningún humano visita. Lo que entra ahí se delató solo, sin falsos positivos
   con Googlebot ni con los bots de IA que cumplen las reglas.
3. **Mide el comportamiento, no el User-Agent**: un "navegador" que nunca carga
   imágenes ni CSS y recorre archivos de forma sistemática no es un navegador.
4. **Corta a los reincidentes antes de PHP**, en el firewall del servidor, para
   que dejen de costar CPU.
5. **Decide sobre los bots de entrenamiento a propósito**: permitirlos, frenarlos
   o bloquearlos es una decisión de negocio, no un reflejo.

Ese es el modelo que implementa [proxea](https://github.com/proxea/proxea): un
proxy defensivo de código abierto (Apache-2.0) que se instala delante de tu
servidor actual, puntúa el comportamiento, mantiene la trampa de robots.txt y
bloquea a nivel de red.

## Averigua cuál es tu caso

No hace falta adivinar. Pega un fragmento de tu registro de acceso en el
[analizador](/analyze): funciona completo en tu navegador y no envía nada. Si
prefieres que lo revise una persona, [la auditoría es gratis](/services): una
semana de registros, un informe escrito en 48 horas y una respuesta honesta,
incluso si la respuesta es "no necesitas nada".
