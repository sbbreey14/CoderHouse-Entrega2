const fs = require('fs');

class ProductManager {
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

    generateId(products) {
        if (products.length === 0) {
            return 1;
        }
        const maxId = Math.max(...products.map(product => product.id));
        return maxId + 1;
    }

    async addProduct(product) {
        const { title, description, code, price, status = true, stock, category, thumbnails = [] } = product;

        if (!title || !description || !code || price === undefined || stock === undefined || !category) {
            return { success: false, error: 'Todos los campos obligatorios deben estar presentes: title, description, code, price, stock, category' };
        }

        const products = await this.readFile();

        const existingProduct = products.find(p => p.code === code);
        if (existingProduct) {
            return { success: false, error: `El producto con codigo ${code} ya existe` };
        }

        const newProduct = {
            id: this.generateId(products),
            title,
            description,
            code,
            price,
            status: status !== undefined ? status : true,
            stock,
            category,
            thumbnails: Array.isArray(thumbnails) ? thumbnails : []
        };

        products.push(newProduct);
        await this.writeFile(products);
        return { success: true, product: newProduct };
    }

    async getProducts() {
        const products = await this.readFile();
        return products;
    }

    async getProductById(id) {
        const products = await this.readFile();
        const product = products.find(p => p.id === id);

        if (!product) {
            return null;
        }
        return product;
    }

    async updateProduct(id, updatedFields) {
        const products = await this.readFile();
        const index = products.findIndex(p => p.id === id);

        if (index === -1) {
            return { success: false, error: `Producto con id ${id} no encontrado` };
        }

        delete updatedFields.id;

        products[index] = { ...products[index], ...updatedFields };
        await this.writeFile(products);
        return { success: true, product: products[index] };
    }

    async deleteProduct(id) {
        const products = await this.readFile();
        const index = products.findIndex(p => p.id === id);

        if (index === -1) {
            return { success: false, error: `Producto con id ${id} no encontrado` };
        }

        const deletedProduct = products.splice(index, 1);
        await this.writeFile(products);
        return { success: true, product: deletedProduct[0] };
    }
}

module.exports = ProductManager;
