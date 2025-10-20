function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="container mx-auto max-w-6xl px-4 py-6 text-center text-sm text-slate-500">
        <p>© {new Date().getFullYear()} Todo-Flow. Daten bleiben im Browser.</p>
      </div>
    </footer>
  )
}

export default Footer
