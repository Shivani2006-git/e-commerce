// Initial Database State
// To simulate a real DBMS, we will manage this using localStorage 
// so that updates persist within the context of a browser session.

const INITIAL_DATA = {
    products: [
        { id: 'P001', name: 'Quantum Processor QX', category: 'Electronics', price: 499.99, stock: 15, supplierId: 'S101', status: 'In Stock' },
        { id: 'P002', name: 'Ergonomic Desk Chair', category: 'Furniture', price: 199.50, stock: 4, supplierId: 'S102', status: 'Low Stock' },
        { id: 'P003', name: '机械 Keyboard Pro Max', category: 'Peripherals', price: 129.99, stock: 0, supplierId: 'S103', status: 'Out of Stock' },
        { id: 'P004', name: '4K Ultra HD Monitor', category: 'Electronics', price: 349.00, stock: 22, supplierId: 'S101', status: 'In Stock' },
        { id: 'P005', name: 'Wireless Noise Cancelling Headphones', category: 'Audio', price: 299.99, stock: 8, supplierId: 'S104', status: 'In Stock' }
    ],
    suppliers: [
        { id: 'S101', name: 'TechTronix Corp', contact: 'Alice Smith', email: 'alice@techtronix.com', phone: '555-0101' },
        { id: 'S102', name: 'Office Plus', contact: 'Bob Johnson', email: 'bjohnson@officeplus.net', phone: '555-0202' },
        { id: 'S103', name: 'KeyCrafters', contact: 'Charlie Davis', email: 'support@keycrafters.io', phone: '555-0303' },
        { id: 'S104', name: 'AudioPhile Gear', contact: 'Diana Prince', email: 'diana@audiophile.co', phone: '555-0404' }
    ],
    sales: [
        { id: 'INV-1001', productId: 'P001', quantity: 2, date: '2026-04-20T10:30:00Z', totalAmount: 999.98 },
        { id: 'INV-1002', productId: 'P003', quantity: 1, date: '2026-04-19T14:15:00Z', totalAmount: 129.99 },
        { id: 'INV-1003', productId: 'P005', quantity: 3, date: '2026-04-18T09:45:00Z', totalAmount: 899.97 }
    ]
};

// Database Initialization & Wrapper Functions
function initDatabase() {
    if (!localStorage.getItem('db_ecommerce')) {
        localStorage.setItem('db_ecommerce', JSON.stringify(INITIAL_DATA));
    }
}

// Simulated queries
const db = {
    getAll: (table) => {
        const data = JSON.parse(localStorage.getItem('db_ecommerce'));
        return data[table] || [];
    },
    saveAll: (table, records) => {
        const data = JSON.parse(localStorage.getItem('db_ecommerce'));
        data[table] = records;
        localStorage.setItem('db_ecommerce', JSON.stringify(data));
    },
    addProduct: (product) => {
        const products = db.getAll('products');
        const newStock = parseInt(product.stock, 10);
        let status = 'In Stock';
        if (newStock === 0) status = 'Out of Stock';
        else if (newStock < 5) status = 'Low Stock';
        
        const newProduct = {
            id: 'P' + String(Math.floor(Math.random() * 900) + 100),
            ...product,
            stock: newStock,
            price: parseFloat(product.price),
            status: status
        };
        products.push(newProduct);
        db.saveAll('products', products);
    },
    updateProductStock: (id, newStock) => {
        const products = db.getAll('products');
        const prodIndex = products.findIndex(p => p.id === id);
        if (prodIndex > -1) {
            products[prodIndex].stock = newStock;
            if (newStock === 0) products[prodIndex].status = 'Out of Stock';
            else if (newStock < 5) products[prodIndex].status = 'Low Stock';
            else products[prodIndex].status = 'In Stock';
            db.saveAll('products', products);
        }
    },
    getDashboardMetrics: () => {
        const data = JSON.parse(localStorage.getItem('db_ecommerce'));
        const totalProducts = data.products.length;
        const lowStockCount = data.products.filter(p => p.stock < 5).length;
        const totalSuppliers = data.suppliers.length;
        const totalRevenue = data.sales.reduce((sum, sale) => sum + sale.totalAmount, 0);
        
        return { totalProducts, lowStockCount, totalSuppliers, totalRevenue };
    }
};

initDatabase();
