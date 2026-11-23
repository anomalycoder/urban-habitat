# Framer Motion Recipes & Production Code Examples

### 1. Editorial Image Curtain Reveal Component
```tsx
import { motion } from "framer-motion";

interface ImageRevealProps {
  src: string;
  alt: string;
  className?: string;
}

export function ImageReveal({ src, alt, className }: ImageRevealProps) {
  return (
    <div className={`overflow-hidden relative bg-stone-100 ${className}`}>
      <motion.div
        initial={{ scale: 1.12, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{
          duration: 1.1,
          ease: [0.16, 1, 0.3, 1], // Custom luxury ease-out
        }}
        className="w-full h-full"
      >
        <img src={src} alt={alt} className="w-full h-full object-cover" />
      </motion.div>
    </div>
  );
}
```

### 2. Staggered Product Card Grid
```tsx
import { motion } from "framer-motion";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

export function ProductGrid({ items }: { items: Product[] }) {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8"
    >
      {items.map((item) => (
        <motion.div key={item.id} variants={cardVariants}>
          <ProductCard item={item} />
        </motion.div>
      ))}
    </motion.div>
  );
}
```

### 3. Slide-Over Drawer / Sheet Animation (Radix Dialog + Framer Motion)
```tsx
import { AnimatePresence, motion } from "framer-motion";

export function CartDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            className="fixed inset-0 bg-stone-900/40 backdrop-blur-sm z-50"
          />

          {/* Drawer Sheet */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-stone-50 shadow-2xl z-50 flex flex-col p-6"
          >
            {/* Cart content */}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
```
