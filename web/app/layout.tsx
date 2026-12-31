import "./globals.css";
export const metadata = { title: "TeamFlow" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Urbanist:wght@400;500;600&display=swap" /></head>
      <body className="horizon"><div className="fx" /><div className="grain" />{children}</body>
    </html>
  );
}
