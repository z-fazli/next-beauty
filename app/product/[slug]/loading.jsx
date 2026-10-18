// 📄 app/products/[id]/loading.jsx
export default function Loading() {
  return (
    <div className="container mx-auto px-4 py-10" dir="rtl">
      <div className="grid lg:grid-cols-2 gap-8 animate-pulse">
        <div className="aspect-square bg-zinc-200 rounded-2xl" />
        <div className="space-y-4">
          <div className="h-4 bg-zinc-200 rounded w-1/4" />
          <div className="h-8 bg-zinc-200 rounded w-3/4" />
          <div className="h-12 bg-zinc-200 rounded w-1/2" />
          <div className="h-32 bg-zinc-200 rounded" />
        </div>
      </div>
    </div>
  );
}