# Integration Guide for New Features

## SMS Notifications Integration

The SMS notification helpers are ready in `src/utils/orderNotifications.ts`. To integrate them into your existing order routes:

### 1. After Order Creation (PENDING_ACCEPTANCE)

In your order creation endpoint (e.g., `POST /api/orders`):

```typescript
import { notifyOrderCreated } from '../utils/orderNotifications';

// After creating the order
const order = await Order.create({...});

// Get vendor user ID from vendor profile
const vendorProfile = await VendorProfile.findById(order.vendorId);
if (vendorProfile) {
  await notifyOrderCreated(vendorProfile.userId.toString());
}
```

### 2. After Vendor Accepts Order (READY_FOR_PICKUP)

In your order acceptance endpoint (e.g., `PATCH /api/orders/:id/accept`):

```typescript
import { notifyOrderAccepted } from '../utils/orderNotifications';

// After updating order status to READY_FOR_PICKUP
const vendorProfile = await VendorProfile.findById(order.vendorId);
if (vendorProfile) {
  await notifyOrderAccepted(
    order.buyerId.toString(),
    vendorProfile.shopName
  );
}
```

### 3. After Rider Assigns Order (OUT_FOR_DELIVERY)

In your order pickup endpoint (e.g., `PATCH /api/orders/:id/assign-rider`):

```typescript
import { notifyOrderOutForDelivery } from '../utils/orderNotifications';

// After updating order status to OUT_FOR_DELIVERY
await notifyOrderOutForDelivery(order.buyerId.toString());
```

### 4. After Order Completion (DELIVERED)

In your order completion endpoint (e.g., `PATCH /api/orders/:id/complete`):

```typescript
import { notifyOrderDelivered } from '../utils/orderNotifications';
import { getIO } from '../socket'; // Your Socket.io instance

// After updating order status to DELIVERED
await notifyOrderDelivered(
  order.buyerId.toString(),
  order.riderId.toString(),
  order._id.toString(),
  order.totalAmount,
  getIO() // Pass Socket.io instance for earnings:update event
);
```

## File Upload Integration

The upload endpoint is mounted at `/api/upload`. Frontend usage:

```typescript
// 1. Upload image first
const formData = new FormData();
formData.append('file', imageFile);

const uploadResponse = await fetch('/api/upload', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
  },
  body: formData,
});

const { url } = await uploadResponse.json();

// 2. Use the URL in subsequent requests
await fetch('/api/vendors/register', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    shopName: 'My Shop',
    category: 'Groceries',
    landmark: 'Main Street',
    photoUrl: url, // Use the uploaded image URL
  }),
});
```

## Search Integration

The search endpoint is public and ready at `/api/search?q=keyword`.

Example usage:
```typescript
const response = await fetch('/api/search?q=indomie');
const { vendors, products } = await response.json();
```

## Earnings Integration

Earnings are automatically created when an order is marked as DELIVERED (see SMS notification #4 above).

Riders can check their earnings at:
- `GET /api/earnings/me` - Requires authentication with rider role

Admins can settle earnings at:
- `PATCH /api/earnings/:id/settle` - Requires X-Admin-Token header

## Environment Variables

Make sure to add these to your `.env` file:

```env
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

## Testing

Test the new endpoints:

```bash
# Test upload (requires auth token)
curl -X POST http://localhost:5000/api/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@image.jpg"

# Test search
curl "http://localhost:5000/api/search?q=rice"

# Test earnings (requires rider token)
curl http://localhost:5000/api/earnings/me \
  -H "Authorization: Bearer RIDER_TOKEN"
```
