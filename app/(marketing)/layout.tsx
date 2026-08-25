import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="page-shell flex min-h-screen flex-col">
      <Navbar />
      <main className="page-content flex-1">{children}</main>
      <Footer />
    </div>
  );
}
