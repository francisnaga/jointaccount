export default function Loading() {
  return (
    <div className="space-y-5 pb-20" role="status" aria-label="Loading">
      <div className="skeleton h-8 w-48" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton h-36 w-full" />
        ))}
      </div>
      <div className="skeleton h-64 w-full" />
    </div>
  )
}
