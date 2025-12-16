const fs = require('fs');

class CartManager {
    constructor(path) {
        this.path = path;
    }

    async readFile() {
        try {
            if (fs.existsSync(this.path)) {
                const data = await fs.promises.readFile(this.path, 'utf-8');
                return JSON.parse(data);
            }
            return [];
        } catch (error) {
            console.error('Error al leer el archivo:', error);
            return [];
        }
    }

    async writeFile(data) {
        try {
            await fs.promises.writeFile(this.path, JSON.stringify(data, null, 2));
        } catch (error) {
            console.error('Error al escribir el archivo:', error);
        }
    }

    async #generateId(carts) {
        if (carts.length === 0) {
            return 1;
        }
        const maxId = Math.max(...carts.map(cart => cart.id));
        return maxId + 1;
    }

    async createCart() {
        const carts = await this.readFile();

        const newCart = {
            id: await this.#generateId(carts),
            products: []
        };

        carts.push(newCart);
        await this.writeFile(carts);
        return { success: true, cart: newCart };
    }

    async getCarts() {
        const carts = await this.readFile();
        return carts;
    }

    async getCartById(id) {
        const carts = await this.readFile();
        const cart = carts.find(c => c.id === id);

        if (!cart) {
            return null;
        }
        return cart;
    }

    async addProductToCart(cartId, productId) {
        const carts = await this.readFile();
        const cartIndex = carts.findIndex(c => c.id === cartId);

        if (cartIndex === -1) {
            return { success: false, error: `Carrito con id ${cartId} no encontrado` };
        }

        const cart = carts[cartIndex];

        const productIndex = cart.products.findIndex(p => p.product === productId);

        if (productIndex !== -1) {
            cart.products[productIndex].quantity += 1;
        } else {
            cart.products.push({
                product: productId,
                quantity: 1
            });
        }

        await this.writeFile(carts);
        return { success: true, cart: cart };
    }

    async deleteCart(id) {
        const carts = await this.readFile();
        const index = carts.findIndex(c => c.id === id);

        if (index === -1) {
            return { success: false, error: `Carrito con id ${id} no encontrado` };
        }
        const deletedCart = carts.splice(index, 1);
        await this.writeFile(carts);

        return { success: true, cart: deletedCart[0] };
    }
}

module.exports = CartManager;
