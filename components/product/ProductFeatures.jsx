// 📄 app/products/[id]/_components/ProductFeatures.jsx
export default function ProductFeatures({ features = [] }) {
  if (features.length === 0) return null;

  return (
    <div className="mt-12 bg-btnLink1 rounded-2xl p-6">
      <h3 className="text-xl font-Vazir-Bold text-zinc-800 mb-4">ویژگی‌های محصول</h3>
      <ul className="grid sm:grid-cols-2 gap-3">
        {features.map((feature, i) => (
          <li key={i} className="flex items-start gap-2">
            <span className="text-btn mt-1">✓</span>
            <span className="font-Vazir-Medium text-zinc-700">{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}