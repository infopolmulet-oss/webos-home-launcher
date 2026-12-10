# TV Home Launcher

Lanzador para webOS TV con fondo de eclipse animado, accesos a aplicaciones y entradas, y navegación con el mando. El área de trabajo de 1920 × 1080 se escala a la pantalla. Esta edición parte de la versión **0.4.4** y usa el identificador de ejemplo `org.example.tvhomelauncher`.

## Probar en el navegador

1. Instala la [CLI oficial de webOS TV](https://webostv.developer.lge.com/develop/tools/cli-installation).
2. Desde la carpeta del proyecto, ejecuta `ares-server ./app --open`. También puedes abrir `app/index.html` como archivo local.
3. Usa las **flechas** para mover el foco, **Intro** para seleccionar y **Escape** para volver a Inicio o salir de un selector. En la TV, usa **OK** y **Atrás**.

En el navegador puedes recorrer Inicio, Todo y Ajustes, cambiar el fondo y ordenar las favoritas. La apertura de aplicaciones y entradas se ejecuta en webOS TV.

## Instalar en un televisor webOS

Sigue la [guía oficial de Developer Mode](https://webostv.developer.lge.com/develop/getting-started/developer-mode-app) para preparar el televisor y el equipo. Las instrucciones usan el nombre ficticio `tv-pruebas` para el dispositivo registrado en la CLI.

1. Abre Developer Mode en el televisor, activa el modo de desarrollador y reinicia cuando se indique.
2. En la CLI, ejecuta `ares-setup-device` y añade el dispositivo `tv-pruebas`. Introduce la dirección de **tu televisor**, usa el puerto de Developer Mode, normalmente `9922`, y el usuario `prisoner`.
3. Activa **Key Server** en Developer Mode. Solicita la clave y verifica la conexión con los comandos siguientes. Introduce la frase de acceso que muestra el televisor cuando la CLI la solicite.

   ```sh
   ares-novacom --device tv-pruebas --getkey
   ares-device --system-info --device tv-pruebas
   ```

4. Desde la raíz del proyecto, empaqueta, instala y abre el lanzador.

   ```sh
   ares-package ./app
   ares-install --device tv-pruebas ./org.example.tvhomelauncher_0.4.4_all.ipk
   ares-launch --device tv-pruebas org.example.tvhomelauncher
   ```

El lanzador se abre como una aplicación web. Los destinos disponibles dependen del modelo, la región, las apps instaladas y los permisos de webOS TV. Consulta la [referencia oficial de Application Manager](https://webostv.developer.lge.com/develop/references/application-manager).

## Personalizar

- **Accesos.** Edita `apps`, `inputs` y las cinco claves de `favorites` en `app/config.js`. Los identificadores incluidos son orientativos. Usa **Ajustes → Configurar accesos** para cambiar la asignación desde el mando. Las asignaciones, el tema y el orden se guardan en el almacenamiento local de la aplicación.
- **Tiempo.** La opción `weather` vale `null` por defecto. Con este valor, la app deja oculto el indicador y no realiza peticiones meteorológicas. Para activarlo, define `name`, `latitude` y `longitude` en tu copia local. Cuando está activo, consulta [Open-Meteo](https://open-meteo.com/en/docs) usando las coordenadas configuradas.

Los recursos del fondo, las entradas y el icono se entregan en `app/assets/` y junto a `appinfo.json`. Las marcas de las apps identifican los destinos.
