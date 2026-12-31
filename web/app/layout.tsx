import "./globals.css";
export const metadata = { title: "TeamFlow" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Urbanist:wght@400;500;600&display=swap" /></head>
      <body className="relative flex min-h-screen flex-col items-center justify-center gap-7 overflow-x-hidden bg-[#02040a] px-4 pb-8 pt-[calc(5.625rem+env(safe-area-inset-top))] font-[Urbanist,system-ui,sans-serif] text-white [color-scheme:dark]">
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_45%_5%_at_50%_90%,#e0f7ff,transparent),radial-gradient(ellipse_75%_35%_at_50%_100%,#1591ffcc,transparent_70%),radial-gradient(ellipse_40%_25%_at_50%_0%,#123a8a99,transparent)]" />
        {children}
      </body>
    </html>
  );
}
