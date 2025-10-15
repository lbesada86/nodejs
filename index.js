
const [,, method, resource, ...params] = process.argv; // Obtener el método desde los argumentos de línea de comandos
const API_BASE_URL = 'https://fakestoreapi.com';

async function fetchAPI(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, options); // Realizar la petición fetch nos devuelve una promesa
        if(!response.ok){
            throw new Error(`HTTP error! status: ${response.status} - ${response.statusText}`);
        }
        const data = await response.json(); // Parsear la respuesta JSON
        return data;
    } catch (error) {
        console.error('Error en la petición:', error.message);
    }
}

async function getAllProducts() {
    console.log('Obteniendo todos los productos...');
    const products = await fetchAPI('/products');
    console.log("Productos obtenidos:");
    console.log(JSON.stringify(products, null, 2));
}

async function getProductById(productId) {
  // Validar que el ID sea un número
  if (isNaN(productId)) {
    console.error('❌ El ID del producto debe ser un número');
    process.exit(1);
  }
  
  console.log(`🔍 Consultando producto con ID: ${productId}...\n`);
  const product = await fetchAPI(`/products/${productId}`);
  console.log('✅ Producto obtenido:');
  console.log(JSON.stringify(product, null, 2));
}

async function createProduct(title, price, category) {
    console.log('Creando un nuevo producto...');

    if (isNaN(price) || price <= 0) {
        console.error('El precio debe ser un número positivo.');
        process.exit(1);
    }

    const newProduct = {
        title,
        price: parseFloat(price),
        category,
        description: `Producto ${title} creado desde CLI`,
        image: 'https://i.pravatar.cc'

    };
    const options = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(newProduct)
};
 const result = await fetchAPI('/products', options);
 console.log("Producto creado:");
 console.log(JSON.stringify(result, null, 2));
}

async function deleteProduct(id) {
    if(isNaN(id) || id <= 0) {
        console.error('El ID debe ser un número positivo.');
        process.exit(1);
    }
    const options = {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json'
        }
    };
    const result = await fetchAPI(`/products/${id}`, options);
    console.log("Producto eliminado:");
    console.log(JSON.stringify(result, null, 2));
}

function showHelp() {
  console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    🛍️  GESTOR DE PRODUCTOS - FAKE STORE API
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📋 COMANDOS DISPONIBLES:

📦 Consultar todos los productos:
   npm run start GET products

🔍 Consultar producto específico:
   npm run start GET products/<productId>
   Ejemplo: npm run start GET products/15

➕ Crear nuevo producto:
   npm run start POST products <title> <price> <category>
   Ejemplo: npm run start POST products "Remera Nueva" 300 remeras

🗑️  Eliminar producto:
   npm run start DELETE products/<productId>
   Ejemplo: npm run start DELETE products/7

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);
}

async function processCommand() {
    if(!method || !resource) {
        showHelp();
        process.exit(1);
    }

    const httpMethod = method.toUpperCase();

    switch(httpMethod) {
        case 'GET':
          if(resource.includes('/')){ //se fija si el recurso tiene una barra y el usuario quiere un producto por id
            const [, productID] = resource.split('/');
            await getProductById(productID);
          } else if(resource === 'products') { //si no tiene barra traigo todos los productos
            await getAllProducts();
          } else {
            console.error('Recurso no válido para GET. Use "products" o "products/{id}".');
            process.exit(1);
          }
            break;
        case 'POST':
            if(resource === 'products') {
                const [title, price, category] = params;
                if(!title || !price || !category) {
                    console.error('Faltan parámetros para crear el producto. Uso: POST products <title> <price> <category>');
                    process.exit(1);
                }
                await createProduct(title, price, category);
            } else {
                console.error('Recurso no válido para POST. Use "products".');
                process.exit(1);
            }
            break;
        case 'DELETE':
            if(resource.includes('/')) {
                const [, productID] = resource.split('/');
                await deleteProduct(productID);
            } else {
                console.error('Recurso no válido para DELETE. Use "products/{id}".');
                process.exit(1);
            }
            break;
            default:
            console.error('Método no válido. Use GET, POST o DELETE.');
            process.exit(1);
    }
}

processCommand();