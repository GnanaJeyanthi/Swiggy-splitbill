# Swiggy MCP Tool Mapping

| Swiggy MCP Tool | Backend Endpoint | SplitBite Feature | Fallback Behavior |
|---|---|---|---|
| `search_restaurants` | `GET /api/restaurants` | Multi-restaurant switcher on Live Table | Returns `MOCK_RESTAURANTS` with `source: "mock"` |
| `get_menu` | `GET /api/menu` | Restaurant menu with search, Veg & Exam Week filters | Returns `MOCK_MENU` filtered by `restaurantId` |
| `update_cart` | `POST /api/cart` | Shared Table cart & free-delivery calculation | Computes subtotal, ₹45/₹0 delivery, 15% group discount |
| `place_order` | `POST /api/order` (`mode: delivery`) | Group checkout & Live Table Tracking | Generates mock `SB-XXXXXX` order ID |
| `book_dineout` | `POST /api/order` (`mode: dineout`) | **Table Dine-out** celebration booking | Generates mock Dineout reservation |
