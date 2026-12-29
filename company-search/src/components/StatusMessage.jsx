export default function StatusMessage({ title, children }) {
  return (
    <div className="message" role="status">
      <h2>{title}</h2>
      {children}
    </div>
  )
}
