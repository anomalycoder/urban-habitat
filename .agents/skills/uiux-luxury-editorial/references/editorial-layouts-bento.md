# Editorial Layouts & Bento Grid Systems

## 1. Asymmetric Editorial Grids
To escape the repetitive "infinite commodity grid" feel, FurniView incorporates structured editorial rhythm into catalog and discovery views:

```
+-------------------------------------------------------------+
|  Editorial Hero Story Block (65% width)                     |
|  - High-res lifestyle scene                                 |
|  - Serif headline & story narrative                         |
|  +------------------------------+ +-----------------------+ |
|  | Featured Product             | | Complementary Piece   | |
|  | (35% width, portrait)        | | (35% width, portrait) | |
|  +------------------------------+ +-----------------------+ |
+-------------------------------------------------------------+
```

### Layout Code Pattern (Tailwind):
```tsx
<section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-20 px-6 max-w-7xl mx-auto">
  {/* Large Editorial Anchor */}
  <div className="lg:col-span-7 space-y-6">
    <span className="text-xs font-semibold tracking-widest uppercase text-stone-500">Curated Living</span>
    <h2 className="font-serif text-4xl lg:text-5xl text-stone-900 leading-tight">
      Sculptural Forms, Hand-Spun Wool & Sustainable Teak
    </h2>
    <p className="text-stone-600 leading-relaxed max-w-xl">
      Every contour is honed by master craftsmen to elevate daily living into an architectural ritual.
    </p>
    <div className="aspect-[16/10] overflow-hidden bg-stone-100 rounded-sm">
      <img src="..." alt="Editorial living room vignette" className="w-full h-full object-cover" />
    </div>
  </div>

  {/* Supporting Product Cards */}
  <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
    <ProductCard product={pieceA} />
    <ProductCard product={pieceB} />
  </div>
</section>
```

## 2. Bento Grid for Architectural Taxonomy & Features
Use modern bento boxes to present multi-dimensional product values (materials, sustainability, spatial clearances):

```
+-----------------------------------------------------------------+
| Box 1: Material & Joinery      | Box 2: Spatial Clearance Guide  |
| (Col span 7, high texture)     | (Col span 5, interactive WxDxH) |
+--------------------------------+---------------------------------+
| Box 3: White-Glove Guarantee   | Box 4: Verified Room Photo      |
| (Col span 4, trust & security) | (Col span 8, UGC customer view) |
+-----------------------------------------------------------------+
```
