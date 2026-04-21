document.addEventListener('DOMContentLoaded', () => {
    // ==== Routing & View Logic ====
    const navItems = document.querySelectorAll('.nav-item');
    const views = document.querySelectorAll('.view-section');
    const pageTitle = document.getElementById('page-title');

    function switchView(viewId) {
        views.forEach(v => v.classList.remove('active'));
        navItems.forEach(n => n.classList.remove('active'));
        
        const targetView = document.getElementById(viewId);
        const targetNav = document.querySelector(`[data-target="${viewId}"]`);
        
        if (targetView) targetView.classList.add('active');
        if (targetNav) {
            targetNav.classList.add('active');
            pageTitle.innerText = targetNav.innerText.trim();
        }

        // Render appropriate data when view is switched
        if (viewId === 'dashboard') renderDashboard();
        if (viewId === 'products') renderProducts();
        if (viewId === 'suppliers') renderSuppliers();
        if (viewId === 'sales') renderSales();
    }

    navItems.forEach(item => {
        item.addEventListener('click', () => switchView(item.dataset.target));
    });

    // ==== Rendering Functions ====
    function formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    }

    function getStatusBadge(status) {
        let sc = 'success';
        if (status === 'Low Stock') sc = 'warning';
        if (status === 'Out of Stock') sc = 'danger';
        return `<span class="badge ${sc}">${status}</span>`;
    }

    function renderDashboard() {
        const metrics = db.getDashboardMetrics();
        document.getElementById('m-total-products').innerText = metrics.totalProducts;
        document.getElementById('m-low-stock').innerText = metrics.lowStockCount;
        document.getElementById('m-total-suppliers').innerText = metrics.totalSuppliers;
        document.getElementById('m-total-revenue').innerText = formatCurrency(metrics.totalRevenue);
    }

    function renderProducts() {
        const products = db.getAll('products');
        const tbody = document.getElementById('products-tbody');
        tbody.innerHTML = '';
        products.forEach(p => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${p.id}</strong></td>
                <td>${p.name}</td>
                <td>${p.category}</td>
                <td>${formatCurrency(p.price)}</td>
                <td>${p.stock}</td>
                <td>${getStatusBadge(p.status)}</td>
                <td>
                    <button class="btn btn-outline edit-stock-btn" data-id="${p.id}" style="padding: 0.25rem 0.5rem;">Edit Stock</button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Add event listeners to dynamically generated buttons
        document.querySelectorAll('.edit-stock-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.getAttribute('data-id');
                const product = products.find(prod => prod.id === id);
                document.getElementById('editProductId').value = product.id;
                document.getElementById('editProductStock').value = product.stock;
                openModal('editStockModal');
            });
        });
    }

    function renderSuppliers() {
        const suppliers = db.getAll('suppliers');
        const tbody = document.getElementById('suppliers-tbody');
        tbody.innerHTML = '';
        suppliers.forEach(s => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${s.id}</strong></td>
                <td>${s.name}</td>
                <td>${s.contact}</td>
                <td>${s.email}</td>
                <td>${s.phone}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    function renderSales() {
        const sales = db.getAll('sales');
        const products = db.getAll('products');
        const tbody = document.getElementById('sales-tbody');
        tbody.innerHTML = '';
        
        // Sort sales by date descending
        const sortedSales = sales.sort((a,b) => new Date(b.date) - new Date(a.date));

        sortedSales.forEach(s => {
            const p = products.find(prod => prod.id === s.productId);
            const pName = p ? p.name : 'Unknown Product';
            const tr = document.createElement('tr');
            const dateStr = new Date(s.date).toLocaleString('en-US', {dateStyle: 'short', timeStyle: 'short'});
            tr.innerHTML = `
                <td><strong>${s.id}</strong></td>
                <td>${pName}</td>
                <td>${s.quantity}</td>
                <td>${formatCurrency(s.totalAmount)}</td>
                <td>${dateStr}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    // ==== Modal & Form Logic ====
    function openModal(id) {
        document.getElementById(id).closest('.modal-overlay').classList.add('active');
    }
    
    function closeModal(id) {
        document.getElementById(id).closest('.modal-overlay').classList.remove('active');
    }

    // Modal Close Buttons
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('.modal-overlay').classList.remove('active');
        });
    });

    // Add Product Modal
    document.getElementById('openAddProductModal').addEventListener('click', () => {
        document.getElementById('addProductForm').reset();
        // populate supplier dropdown
        const select = document.getElementById('addSupplierId');
        select.innerHTML = '';
        db.getAll('suppliers').forEach(s => {
            select.innerHTML += `<option value="${s.id}">${s.name}</option>`;
        });
        openModal('addProductModal');
    });

    document.getElementById('addProductForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const product = {
            name: document.getElementById('addProductName').value,
            category: document.getElementById('addProductCategory').value,
            price: document.getElementById('addProductPrice').value,
            stock: document.getElementById('addProductStock').value,
            supplierId: document.getElementById('addSupplierId').value
        };
        db.addProduct(product);
        closeModal('addProductModal');
        renderProducts(); // Refresh view
    });

    // Edit Stock Modal
    document.getElementById('editStockForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('editProductId').value;
        const newStock = parseInt(document.getElementById('editProductStock').value, 10);
        db.updateProductStock(id, newStock);
        closeModal('editStockModal');
        renderProducts(); // Refresh view
    });

    // Initialize View
    renderDashboard();
});
