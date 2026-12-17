export default function PageTransition({ children }) {
  return (
    <div className="animate-[pageIn_220ms_ease-out]">
      {children}
    </div>
  )
}
