const API_BASE_URL = 'http://localhost:3000/api';

class ProductManager {
    constructor() {
        this.products = [];
        this.isEditing = false;
        this.currentProductId = null;
        this.initializeEventListeners();
        this.loadProducts();
    }

    initializeEventListeners() {
        document.getElementById('product-form').addEventListener('submit', (e) => this.handleSubmit(e));
        document.getElementById('cancel-btn').addEventListener('click', () => this.cancelEdit());
        document.getElementById('search').addEventListener('input', (e) => this.searchProducts(e.target.value));
    }

    async loadProducts() {
        try {
            const response = await fetch(`${API_BASE_URL}/products`);
            if (!response.ok) throw new Error('Error al cargar productos');
            
            this.products = await response.json();
            this.renderProducts();
        } catch (error) {
            this.showNotification('Error al cargar productos: ' + error.message, 'error');
        }
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        const productData = {
            name: document.getElementById('name').value,
            description: document.getElementById('description').value,
            price: parseFloat(document.getElementById('price').value),
            stock: parseInt(document.getElementById('stock').value)
        };

        try {
            if (this.isEditing) {
                await this.updateProduct(this.currentProductId, productData);
            } else {
                await this.createProduct(productData);
            }
            
            this.resetForm();
            await this.loadProducts();
        } catch (error) {
            this.showNotification('Error al guardar producto: ' + error.message, 'error');
        }
    }

    async createProduct(productData) {
        const response = await fetch(`${API_BASE_URL}/products`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(productData)
        });

        if (!response.ok) throw new Error('Error al crear producto');
        
        this.showNotification('Producto creado exitosamente', 'success');
    }

    async updateProduct(id, productData) {
        const response = await fetch(`${API_BASE_URL}/products/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(productData)
        });

        if (!response.ok) throw new Error('Error al actualizar producto');
        
        this.showNotification('Producto actualizado exitosamente', 'success');
    }

    async deleteProduct(id) {
        if (!confirm('¿Estás seguro de que deseas eliminar este producto?')) {
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/products/${id}`, {
                method: 'DELETE'
            });

            if (!response.ok) throw new Error('Error al eliminar producto');
            
            this.showNotification('Producto eliminado exitosamente', 'success');
            await this.loadProducts();
        } catch (error) {
            this.showNotification('Error al eliminar producto: ' + error.message, 'error');
        }
    }

    editProduct(product) {
        this.isEditing = true;
        this.currentProductId = product.id;
        
        document.getElementById('product-id').value = product.id;
        document.getElementById('name').value = product.name;
        document.getElementById('description').value = product.description;
        document.getElementById('price').value = product.price;
        document.getElementById('stock').value = product.stock;
        
        document.getElementById('form-title').textContent = 'Editar Producto';
        document.getElementById('submit-btn').textContent = 'Actualizar';
        document.getElementById('cancel-btn').style.display = 'inline-block';
        
        document.getElementById('name').focus();
    }

    cancelEdit() {
        this.isEditing = false;
        this.currentProductId = null;
        this.resetForm();
    }

    resetForm() {
        document.getElementById('product-form').reset();
        document.getElementById('product-id').value = '';
        document.getElementById('form-title').textContent = 'Agregar Producto';
        document.getElementById('submit-btn').textContent = 'Guardar';
        document.getElementById('cancel-btn').style.display = 'none';
        this.isEditing = false;
        this.currentProductId = null;
    }

    searchProducts(searchTerm) {
        const filteredProducts = this.products.filter(product =>
            product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.description.toLowerCase().includes(searchTerm.toLowerCase())
        );
        this.renderProducts(filteredProducts);
    }

    renderProducts(productsToRender = this.products) {
        const productsList = document.getElementById('products-list');
        
        if (productsToRender.length === 0) {
            productsList.innerHTML = '<div class="no-products">No se encontraron productos</div>';
            return;
        }

        productsList.innerHTML = productsToRender.map(product => `
            <div class="product-card">
                <div class="product-info">
                    <h3>${this.escapeHtml(product.name)}</h3>
                    <p>${this.escapeHtml(product.description)}</p>
                    <div class="product-details">
                        <span class="product-price">$${product.price.toFixed(2)}</span>
                        <span>Stock: ${product.stock}</span>
                    </div>
                </div>
                <div class="product-actions">
                    <button class="btn-edit" onclick="productManager.editProduct(${this.escapeHtml(JSON.stringify(product))})">
                        Editar
                    </button>
                    <button class="btn-delete" onclick="productManager.deleteProduct(${product.id})">
                        Eliminar
                    </button>
                </div>
            </div>
        `).join('');
    }

    escapeHtml(unsafe) {
        if (typeof unsafe !== 'string') return unsafe;
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    showNotification(message, type) {
        // Crear notificación temporal
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: white;
            font-weight: bold;
            z-index: 1000;
            transition: opacity 0.3s;
            background-color: ${type === 'success' ? '#27ae60' : '#e74c3c'};
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.productManager = new ProductManager();
});