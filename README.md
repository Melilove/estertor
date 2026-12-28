# Estertor

Juego gratuito para celular. Creado por **melitalove®**.

Viajas en una nave con forma de hueso por un conducto vivo, desde *Il Matto* (0)
hasta *Il Mondo* (XXI), donde está Bellisimalandia.

## Cómo se juega

- Arrastra el dedo para mover la nave.
- Si rozas un obstáculo, el Estertor se acerca. Las gotas de Lumella lo alejan.
- Si una Carezza se pega, sacude el dedo de lado a lado.
- Si caes, renaces. Desde XIII, *La Morte*, renaces en ese punto.

## Instalar en Android

Abre el enlace del juego en Chrome y elige **Instalar app** en el menú.

## Probar en el computador

```powershell
node servidor.js
```

Luego abre <http://127.0.0.1:8321>. Con `?etapa=20` se salta a una etapa (solo en el computador).

## Publicar una versión nueva

1. Sube el número en `version.js` (por ejemplo, de `0.1.0` a `0.1.1`).
2. Publica los archivos.

Quien tenga el juego instalado verá **"Hay una versión nueva"** al abrirlo, con el botón **actualizar**.
Sin cambiar el número, los celulares instalados siguen con la copia anterior.
