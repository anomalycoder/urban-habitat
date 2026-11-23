# Forms & Schema Validation with React Hook Form & Zod

## Checkout Shipping Address Schema
```ts
import { z } from "zod";

export const shippingAddressSchema = z.object({
  firstName: z.string().min(2, "First name is required"),
  lastName: z.string().min(2, "Last name is required"),
  email: z.string().email("Valid email required for delivery updates"),
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, "Valid phone number required for freight coordination"),
  streetAddress: z.string().min(5, "Physical delivery street address required (No P.O. Boxes for furniture)"),
  apartmentSuite: z.string().optional(),
  city: z.string().min(2, "City is required"),
  stateProvince: z.string().min(2, "State/Province is required"),
  postalCode: z.string().min(3, "Postal/Zip code is required"),
  country: z.string().min(2, "Country is required"),
  deliveryNotes: z.string().max(300, "Notes limited to 300 characters").optional(),
  hasStairs: z.boolean().default(false),
  hasElevator: z.boolean().default(false),
  deliveryTier: z.enum(["curbside", "room_of_choice", "white_glove"]),
});

export type ShippingAddressFormValues = z.infer<typeof shippingAddressSchema>;
```

## Form Component Implementation
```tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { shippingAddressSchema, type ShippingAddressFormValues } from "@/types/checkout";

export function ShippingForm({ onSubmit }: { onSubmit: (data: ShippingAddressFormValues) => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ShippingAddressFormValues>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: {
      deliveryTier: "room_of_choice",
      hasStairs: false,
      hasElevator: false,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs uppercase tracking-wider font-medium text-stone-700 mb-1">
            First Name
          </label>
          <input
            {...register("firstName")}
            className="w-full h-11 px-3 border border-stone-300 rounded-sm focus:border-stone-900 focus:ring-1 focus:ring-stone-900"
          />
          {errors.firstName && (
            <p className="text-xs text-rose-700 mt-1">{errors.firstName.message}</p>
          )}
        </div>
        <div>
          <label className="block text-xs uppercase tracking-wider font-medium text-stone-700 mb-1">
            Last Name
          </label>
          <input
            {...register("lastName")}
            className="w-full h-11 px-3 border border-stone-300 rounded-sm focus:border-stone-900 focus:ring-1 focus:ring-stone-900"
          />
          {errors.lastName && (
            <p className="text-xs text-rose-700 mt-1">{errors.lastName.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider font-medium text-stone-700 mb-1">
          Street Address (Freight Destination)
        </label>
        <input
          {...register("streetAddress")}
          placeholder="e.g. 742 Evergreen Terrace"
          className="w-full h-11 px-3 border border-stone-300 rounded-sm focus:border-stone-900 focus:ring-1 focus:ring-stone-900"
        />
        {errors.streetAddress && (
          <p className="text-xs text-rose-700 mt-1">{errors.streetAddress.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full h-12 bg-stone-900 text-stone-50 text-xs uppercase tracking-widest font-medium hover:bg-stone-800 disabled:opacity-50"
      >
        {isSubmitting ? "Calculating Delivery Options..." : "Continue to Delivery Schedule"}
      </button>
    </form>
  );
}
```
