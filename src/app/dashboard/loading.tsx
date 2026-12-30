export default function Loading() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading">
      <div className="skeleton h-7 w-40" />
      <div className="skeleton h-48 w-full" />
      {[0, 1, 2, 3].map(i => <div key={i} className="skeleton h-14 w-full" />)}
    </div>
  )
}
