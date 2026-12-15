import "./globals.css";

export const metadata = {
  title: "Dashboard Full Stack — Flask + Next.js",
  description: "Dashboard de KPIs com API Flask e interface Next.js",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function () {
                const salvo = localStorage.getItem("dashboard-tema");
                const escuro = salvo ? salvo === "escuro" : true;
                document.documentElement.classList.toggle("dark", escuro);
              })();
            `,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
