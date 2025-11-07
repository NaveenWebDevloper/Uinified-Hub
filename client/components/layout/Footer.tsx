export default function Footer() {
  return (
    <footer className="border-t mt-12">
      <div className="container py-8 text-sm text-muted-foreground flex flex-col sm:flex-row items-center justify-between gap-4">
        <p>© {new Date().getFullYear()} Unified Hub. All rights reserved.</p>
        <div className="flex items-center gap-4">
          <a className="hover:text-foreground/80" href="https://builder.io/c/docs/projects" target="_blank" rel="noreferrer">Docs</a>
          <a className="hover:text-foreground/80" href="https://status.stripe.com/" target="_blank" rel="noreferrer">Payments</a>
          <a className="hover:text-foreground/80" href="https://www.mongodb.com/cloud/atlas" target="_blank" rel="noreferrer">Database</a>
        </div>
      </div>
    </footer>
  );
}
