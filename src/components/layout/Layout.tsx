import { ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";
import FloatingWhatsApp from "./FloatingWhatsApp";

interface LayoutProps {
  children: ReactNode;
  noPaddingTop?: boolean;
}

const Layout = ({ children, noPaddingTop = false }: LayoutProps) => {
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 dark:bg-[#070b13] dark:text-white transition-colors duration-200 selection:bg-sky-500 selection:text-white">
      <Header />
      <main className={`flex-1 ${noPaddingTop ? "" : "pt-18"}`}>{children}</main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
};

export default Layout;
