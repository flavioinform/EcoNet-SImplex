# Eco-Net Simplex Simulator

Herramienta educativa que resuelve un modelo de Programación Lineal Entera
(instalación de infraestructura para una red LoRaWAN rural en Huara, Región
de Tarapacá, Chile) usando el método Simplex de dos fases implementado a
mano en TypeScript (`lib/simplex.ts`, sin librerías externas de
optimización), y luego simula visualmente el envío de mensajes por la red
resultante.

## Contenido

- **Tab 1 — Modelo y matriz**: variables de decisión, costos y restricciones
  del modelo (`lib/model.ts`).
- **Tab 2 — Resolver con Simplex**: ejecuta el solver en el navegador y
  muestra la solución óptima, iteraciones y costo total.
- **Tab 3 — Simular mensajes**: diagrama de red en SVG con animación de
  mensajes viajando entre localidades a través de los gateways activos.

## Correr localmente

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Editar el modelo

Todos los costos, restricciones y coeficientes viven en `lib/model.ts`. El
algoritmo Simplex (`lib/simplex.ts`) es independiente del modelo y no
necesita modificarse al cambiar los datos.

## Desplegar en Vercel

1. Inicializa un repositorio git y súbelo a GitHub:
   ```bash
   git init
   git add .
   git commit -m "Eco-Net Simplex Simulator"
   git branch -M main
   git remote add origin <URL-de-tu-repo>
   git push -u origin main
   ```
2. Ve a [vercel.com](https://vercel.com), conecta tu cuenta de GitHub e
   importa el repositorio.
3. Vercel detecta automáticamente el framework "Next.js" — no se requiere
   configuración adicional.
4. Click en **Deploy**. No se necesitan variables de entorno: todo el
   cálculo ocurre en el cliente (navegador), no hay backend ni base de
   datos.
5. Al finalizar, tu URL pública (por ejemplo
   `econet-simulator.vercel.app`) queda lista para la defensa.
