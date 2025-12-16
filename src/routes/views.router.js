const { Router } = require('express');
const ProductManager = require('../ProductManager');

const router = Router();
const productManager = new ProductManager('./src/data/products.json');

// vista home
router.get('/', async (req, res) => {
    const products = await productManager.getProducts();
    res.render('home', { products });
});

// vista realTimeProducts
router.get('/realtimeproducts', async (req, res) => {
    const products = await productManager.getProducts();
    res.render('realTimeProducts', { products });
});

module.exports = router;
