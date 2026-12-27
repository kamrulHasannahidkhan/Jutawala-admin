import Link from "next/link";
import "./globals.css";

export const metadata = { title: "Jutawala Admin" };

const links = [
  ["/orders", "Orders"],
  ["/manage/products", "Products"],
  ["/manage/departments", "Departments"],
  ["/manage/content", "Site Content"],
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="flex flex-wrap items-center gap-5 bg-navy px-6 py-4 text-white">
          <b className="text-xl">Jutawala <span className="text-brand">Admin</span></b>
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="hover:text-brand">{label}</Link>
          ))}
        </nav>
        <main className="mx-auto max-w-5xl p-6">{children}</main>
      </body>
    </html>
  );
}
