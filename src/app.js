const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');
const { engine } = require('express-handlebars');
const path = require('path');

const productsRouter = require('./routes/products.router');
const cartsRouter = require('./routes/carts.router');
const viewsRouter = require('./routes/views.router');
const ProductManager = require('./ProductManager');

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);
const PORT = 8080;

const productManager = new ProductManager('./src/data/products.json');

app.engine('handlebars', engine());
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use((req, res, next) => {
    req.io = io;
    next();
});

app.use('/', viewsRouter);

app.use('/api/products', productsRouter);
app.use('/api/carts', cartsRouter);

io.on('connection', async (socket) => {
    console.log('Cliente conectado');

    const products = await productManager.getProducts();
    socket.emit('updateProducts', products);

    socket.on('newProduct', async (product) => {
        const result = await productManager.addProduct(product);
        if (result.success) {
            const products = await productManager.getProducts();
            io.emit('updateProducts', products);
        }
    });

    socket.on('deleteProduct', async (id) => {
        const result = await productManager.deleteProduct(id);
        if (result.success) {
            const products = await productManager.getProducts();
            io.emit('updateProducts', products);
        }
    });

    socket.on('disconnect', () => {
        console.log('Cliente desconectado');
    });
});

httpServer.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
    console.log(`Home: http://localhost:${PORT}/`);
    console.log(`Tiempo Real: http://localhost:${PORT}/realtimeproducts`);
    console.log(`API Productos: http://localhost:${PORT}/api/products`);
    console.log(`API Carritos: http://localhost:${PORT}/api/carts`);
});
