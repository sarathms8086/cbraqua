import { Link } from "react-router-dom";
import { Sparkles, Phone, Mail, MapPin, ShieldCheck, Heart } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-slate-50 dark:bg-[#050a0f] border-t border-sky-100 dark:border-slate-800 text-slate-800 dark:text-white transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Col 1 & 2: Brand Information */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <img
                src="/cbr-logo.png"
                alt="CBR Aqua Culture"
                className="h-14 sm:h-16 w-auto object-contain"
              />
              <div>
                <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white block font-serif">
                  CBR AQUA CULTURE
                </span>
                <span className="text-[10px] tracking-wider text-sky-600 dark:text-sky-400 font-medium block">
                  Explore • Care • Enjoy
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm mb-6">
              Curating rare ornamental fish, vibrant planted nature aquascapes, terrariums, and professional aquatic equipment for passionate aquarists across India.
            </p>

            <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                <a href="https://wa.me/919481816563" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-500 transition-colors">
                  WhatsApp / Support: +91 94818 16563
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                <a href="mailto:cbraquaculture@gmail.com" className="hover:text-sky-500 transition-colors">
                  cbraquaculture@gmail.com
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                <a
                  href="https://www.google.com/maps?mstk=AUtExfDK2E8bLppqoMyXFwPwlrViWI9YK6qxu3nJVF7Vmc_OTH77bgqMV1BdwyyEyJSFOVHJkx18CKtHxx9lwBbMAyCrhihy99C98Zq_QMBrQHplm0NmSXXOm3cQ1Gx-a2O2EwVlqFqzdzRAiQMQgNQFzmXW3D4FsBoGbyPBzg6kNyHIewo&hl=en&pvq=Cg0vZy8xMXA2MjViMm1jSghjYnIgYXF1YYABAZABAQ&fvr=1&vet=10CAAQoqAOahcKEwjYgvfH86-YAxUAAAAAHQAAAAAQBg..i&cs=0&um=1&ie=UTF-8&fb=1&gl=in&sa=X&ftid=0x3bae2313e6c6bfbf:0x6108b61659fa6542"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-sky-500 transition-colors underline-offset-2 hover:underline"
                >
                  Bangalore, Karnataka
                </a>
              </div>
            </div>
          </div>

          {/* Col 3: Categories */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-white tracking-widest uppercase mb-4 text-sky-700 dark:text-sky-400">
              Shop Categories
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/shop?category=ornamental-fish" className="hover:text-sky-600 dark:hover:text-sky-300 transition-colors">
                  Ornamental Fish
                </Link>
              </li>
              <li>
                <Link to="/shop?category=aquarium-plants" className="hover:text-sky-600 dark:hover:text-sky-300 transition-colors">
                  Aquatic Plants
                </Link>
              </li>
              <li>
                <Link to="/shop?category=filters" className="hover:text-sky-600 dark:hover:text-sky-300 transition-colors">
                  Aquariums &amp; Setup
                </Link>
              </li>
              <li>
                <Link to="/shop?category=fish-food" className="hover:text-sky-600 dark:hover:text-sky-300 transition-colors">
                  Food &amp; Care Products
                </Link>
              </li>
              <li>
                <Link to="/shop?category=turtles" className="hover:text-sky-600 dark:hover:text-sky-300 transition-colors">
                  Turtles &amp; Pets
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Customer Services */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-white tracking-widest uppercase mb-4 text-sky-700 dark:text-sky-400">
              Care &amp; Assistance
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/shipping" className="hover:text-sky-600 dark:hover:text-sky-300 transition-colors">
                  Live Arrival Guarantee
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-sky-600 dark:hover:text-sky-300 transition-colors">
                  Track Consignment
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-sky-600 dark:hover:text-sky-300 transition-colors">
                  Acclimation Guide &amp; FAQ
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-sky-600 dark:hover:text-sky-300 transition-colors">
                  Support Desk
                </Link>
              </li>
              <li>
                <Link to="/returns" className="hover:text-sky-600 dark:hover:text-sky-300 transition-colors">
                  Cancellation Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: Safe Transit Assurance */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-white tracking-widest uppercase mb-4 text-sky-700 dark:text-sky-400">
              Our Assurance
            </h4>
            <div className="p-4 rounded-2xl bg-white dark:bg-[#0c1622] border border-sky-100 dark:border-slate-800 text-xs space-y-3 shadow-xs">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                  <strong className="text-slate-900 dark:text-white block font-semibold">100% Live Arrival</strong>
                  Pure medical oxygen &amp; insulated thermocol packaging pan-India.
                </p>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                  Delivery hours: Mon - Sat
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright row */}
        <div className="mt-12 pt-8 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} CBR AQUA CULTURE. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="hover:text-slate-800 dark:hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-slate-800 dark:hover:text-white transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
