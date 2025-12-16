const { Router } = require('express');
const ProductManager = require('../ProductManager');

const router = Router();
const productManager = new ProductManager('./src/data/products.json');

// GET 
router.get('/', async (req, res) => {
    try {
        const { limit } = req.query;
        let products = await productManager.getProducts();

        if (limit) {
            const limitNumber = parseInt(limit);
            if (!isNaN(limitNumber) && limitNumber > 0) {
                products = products.slice(0, limitNumber);
            }
        }

        res.json({ status: 'success', payload: products });
    } catch (error) {
        res.status(500).json({ status: 'error', error: 'Error al obtener los productos' });
    }
});

// GET por id
router.get('/:pid', async (req, res) => {
    try {
        const { pid } = req.params;
        const productId = parseInt(pid);

        if (isNaN(productId)) {
            return res.status(400).json({ status: 'error', error: 'El ID debe ser un número válido' });
        }

        const product = await productManager.getProductById(productId);

        if (!product) {
            return res.status(404).json({ status: 'error', error: `Producto con id ${productId} no encontrado` });
        }

        res.json({ status: 'success', payload: product });
    } catch (error) {
        res.status(500).json({ status: 'error', error: 'Error al obtener el producto' });
    }
});

// POST
router.post('/', async (req, res) => {
    try {
        const { title, description, code, price, status, stock, category, thumbnails } = req.body;

        if (!title || !description || !code || price === undefined || stock === undefined || !category) {
            return res.status(400).json({ 
                status: 'error', 
                error: 'Todos los campos obligatorios deben estar presentes: title, description, code, price, stock, category' 
            });
        }

        const result = await productManager.addProduct({
            title,
            description,
            code,
            price,
            status,
            stock,
            category,
            thumbnails
        });

        if (!result.success) {
            return res.status(400).json({ status: 'error', error: result.error });
        }

        // Emitir evento de socket para actualizar en tiempo real
        const products = await productManager.getProducts();
        req.io.emit('updateProducts', products);

        res.status(201).json({ status: 'success', payload: result.product });
    } catch (error) {
        res.status(500).json({ status: 'error', error: 'Error al agregar el producto' });
    }
});

// PUT
router.put('/:pid', async (req, res) => {
    try {
        const { pid } = req.params;
        const productId = parseInt(pid);

        if (isNaN(productId)) {
            return res.status(400).json({ status: 'error', error: 'El ID debe ser un número válido' });
        }

        const result = await productManager.updateProduct(productId, req.body);

        if (!result.success) {
            return res.status(404).json({ status: 'error', error: result.error });
        }

        res.json({ status: 'success', payload: result.product });
    } catch (error) {
        res.status(500).json({ status: 'error', error: 'Error al actualizar el producto' });
    }
});

// DELETE por id
router.delete('/:pid', async (req, res) => {
    try {
        const { pid } = req.params;
        const productId = parseInt(pid);

        if (isNaN(productId)) {
            return res.status(400).json({ status: 'error', error: 'El ID debe ser un número válido' });
        }

        const result = await productManager.deleteProduct(productId);

        if (!result.success) {
            return res.status(404).json({ status: 'error', error: result.error });
        }

        // Emitir evento de socket para actualizar en tiempo real
        const products = await productManager.getProducts();
        req.io.emit('updateProducts', products);

        res.json({ status: 'success', message: `Producto con id ${productId} eliminado exitosamente` });
    } catch (error) {
        res.status(500).json({ status: 'error', error: 'Error al eliminar el producto' });
    }
});

module.exports = router;
