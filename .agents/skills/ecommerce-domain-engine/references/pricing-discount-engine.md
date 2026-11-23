# Pricing, Promotions & Tax Calculation Pipeline

## Order Calculation Formula
```
Subtotal = SUM(item.unit_price * item.quantity)
Discount = CalculatePromotions(Subtotal, coupon_code)
ShippingFee = CalculateShippingTier(items, delivery_tier, destination_zip)
TaxAmount = CalculateSalesTax(Subtotal - Discount, destination_zip)
TotalAmount = Subtotal - Discount + ShippingFee + TaxAmount
```

## Shipping Tier Logic for Furniture
1. **Curbside Freight Delivery ($99 / Free over $1,500)**:
   - Liftgate delivery to curb or driveway. Customer is responsible for carrying inside.
2. **Room of Choice Inside Delivery ($179)**:
   - 2-person delivery team brings freight inside to designated ground-floor room.
3. **White-Glove Inside Delivery & Assembly ($249)**:
   - 2-person delivery team uncrates furniture, carries to any floor (including stairs), performs complete assembly, places piece according to customer direction, and removes all packaging/debris.
