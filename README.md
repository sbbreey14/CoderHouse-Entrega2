# Primera Entrega - CoderHouse - Sebastian Gallardo

API gestion de productos y carritos desarrollado con node y express :)

El servidor se ejecutará en `http://localhost:8080`

Instalacion necesaria - `npm i`

## Endpoints

### Productos (`/api/products`)

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/products` | Obtener todos los productos |
| GET | `/api/products/:pid` | Obtener un producto por ID |
| POST | `/api/products` | Crear un nuevo producto |
| PUT | `/api/products/:pid` | Actualizar un producto |
| DELETE | `/api/products/:pid` | Eliminar un producto |

### Carritos (`/api/carts`)

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/carts` | Crear un nuevo carrito |
| GET | `/api/carts/:cid` | Obtener productos de un carrito |
| POST | `/api/carts/:cid/product/:pid` | Agregar producto al carrito |



