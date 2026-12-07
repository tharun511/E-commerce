# Cold Pressed Oil

A Spring Boot e-commerce application for selling cold pressed oils online.

## Tech Stack

- **Backend:** Java 17, Spring Boot 3.2.5, Spring Data JPA, Spring Security with JWT, MySQL
- **Frontend:** HTML, CSS, JavaScript - vanilla, no frameworks
- **Build:** Maven

## What's Included

This is a complete e-commerce store with:

- User authentication (register/login) with JWT
- Product catalog with categories and search
- Featured products section on homepage
- Shopping cart functionality  
- Checkout with order number generation
- Order history for customers
- Admin dashboard for managing products, categories, and orders
- Product reviews system
- Stock management with checkout reduction

## Running Locally

1. Make sure you have JDK 17+, Maven, and MySQL installed
2. Update `src/main/resources/application.properties` with your database credentials
3. Start the app:

```bash
mvn spring-boot:run
```

4. Visit http://localhost:8080

## Default Credentials

**Admin account:**
- Email: `admin@oil.com`
- Password: `Admin@123`

The admin can access the dashboard at `/admin.html` to manage products and orders.

## Database

The schema is auto-created by Hibernate on startup based on the JPA entities. No manual setup needed.

## API Endpoints

All endpoints are prefixed with `/api/`. JWT token required for protected endpoints (pass in `Authorization: Bearer <token>` header).

| Endpoint | Auth | Description |
|----------|------|-------------|
| POST /api/auth/register | Public | Register new user |
| POST /api/auth/login | Public | Login and get token |
| GET /api/products | Public | List all products |
| GET /api/products/featured | Public | Get featured products |
| GET /api/products/{id} | Public | Get single product |
| GET /api/products?categoryId=X | Public | Filter by category |
| GET /api/search?q=... | Public | Search products |
| GET /api/categories | Public | List categories |
| GET /api/reviews/product/{id} | Public | Get product reviews |
| POST /api/reviews | Customer | Add product review |
| GET /api/cart | Customer | Get cart contents |
| POST /api/cart | Customer | Add item to cart |
| DELETE /api/cart/{id} | Customer | Remove cart item |
| POST /api/orders/checkout | Customer | Place order |
| GET /api/orders | Customer | Get order history |
| GET /api/admin/products | Admin | List all products |
| POST /api/admin/products | Admin | Create product |
| PUT /api/admin/products/{id} | Admin | Update product |
| DELETE /api/admin/products/{id} | Admin | Deactivate product |
| GET /api/admin/orders | Admin | View all orders |
| PATCH /api/admin/orders/{id}/status | Admin | Update order status |

## Notes

- Payment is simulated - COD is the default payment method
- Images are served from `/images/` directory in static folder
- Soft delete used for products (active flag instead of hard delete)
- Order numbers are auto-generated using timestamp + random suffix
