const { Router } = require('express');
const CartManager = require('../CartManager');
const ProductManager = require('../ProductManager');

const router = Router();
const cartManager = new CartManager('./src/data/carts.json');
const productManager = new ProductManager('./src/data/products.json');

// POST
router.post('/', async (req, res) => {
    try {
        const result = await cartManager.createCart();

        if (!result.success) {
            return res.status(400).json({ status: 'error', error: result.error });
        }

        res.status(201).json({ status: 'success', payload: result.cart });
    } catch (error) {
        res.status(500).json({ status: 'error', error: 'Error al crear el carrito' });
    }
});

// GET por id
router.get('/:cid', async (req, res) => {
    try {
        const { cid } = req.params;
        const cartId = parseInt(cid);

        if (isNaN(cartId)) {
            return res.status(400).json({ status: 'error', error: 'El ID debe ser un número válido' });
        }

        const cart = await cartManager.getCartById(cartId);

        if (!cart) {
            return res.status(404).json({ status: 'error', error: `Carrito con id ${cartId} no encontrado` });
        }

        res.json({ status: 'success', payload: cart.products });
    } catch (error) {
        res.status(500).json({ status: 'error', error: 'Error al obtener el carrito' });
    }
});

// POST 
router.post('/:cid/product/:pid', async (req, res) => {
    try {
        const { cid, pid } = req.params;
        const cartId = parseInt(cid);
        const productId = parseInt(pid);

        if (isNaN(cartId) || isNaN(productId)) {
            return res.status(400).json({ status: 'error', error: 'Los IDs deben ser números válidos' });
        }

        const product = await productManager.getProductById(productId);
        if (!product) {
            return res.status(404).json({ status: 'error', error: `Producto con id ${productId} no encontrado` });
        }

        const result = await cartManager.addProductToCart(cartId, productId);

        if (!result.success) {
            return res.status(404).json({ status: 'error', error: result.error });
        }

        res.json({ status: 'success', payload: result.cart });
    } catch (error) {
        res.status(500).json({ status: 'error', error: 'Error al agregar el producto al carrito' });
    }
});

module.exports = router;
