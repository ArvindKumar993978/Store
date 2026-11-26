import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
/*
  EASY-TO-EDIT VERSION
  --------------------
  Every color, spacing, and font-size is written directly inside the
  className as a Tailwind "arbitrary value", e.g. bg-[#006194].
  No separate CSS file, no variables, no indirection.

  To change a color: just edit the hex code inside the [ ] brackets.
  To change spacing: edit the px value inside p-[24px], gap-[16px], etc.
  To change text size: edit the value inside text-[20px].

  Quick color reference (so you know what each hex means):
    #006194  -> primary (blue)
    #006a61  -> secondary (teal)
    #007bb9  -> primary-container (lighter blue, used in icon boxes)
    #86f2e4  -> secondary-container (light teal, used in icon boxes)
    #0b1c30  -> main dark text
    #3f4850  -> secondary/gray text
    #f8f9ff  -> page background
    #ffffff  -> card background
    #bfc7d2  -> border color
*/

const Entrance = () => {

  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // Card icon hover animation (same behavior as the original <script>)
  useEffect(() => {
    const cards = document.querySelectorAll(".portal-card");
    const cleanupFns = [];

    cards.forEach((card) => {
      const icon = card.querySelector(".card-icon");
      if (!icon) return;

      const onEnter = () => {
        icon.style.transform = "scale(1.1) rotate(5deg)";
        icon.style.transition = "transform 0.3s ease";
      };
      const onLeave = () => {
        icon.style.transform = "scale(1) rotate(0deg)";
      };

      card.addEventListener("mouseenter", onEnter);
      card.addEventListener("mouseleave", onLeave);
      cleanupFns.push(() => {
        card.removeEventListener("mouseenter", onEnter);
        card.removeEventListener("mouseleave", onLeave);
      });
    });

    return () => cleanupFns.forEach((fn) => fn());
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f9ff] text-[#0b1c30] font-sans">
      {/* Load fonts + icon font */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap');
        .material-symbols-outlined {
          font-family: 'Material Symbols Outlined';
          vertical-align: middle;
        }
        body { font-family: 'Inter', sans-serif; }
      `}</style>

      {/* ---------- Header ---------- */}
      <header className="fixed top-0 left-0 w-full z-50 backdrop-blur bg-[#f8f9ff]/80 border-b border-[#bfc7d2]">
        <div className="flex justify-between items-center w-full px-[24px] py-[8px] max-w-[1440px] mx-auto h-16">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#006194] text-3xl">
              shopping_basket
            </span>
            <span className="text-[20px] font-semibold text-[#006194]">
              Krishna Store
            </span>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3 bg-white px-3 py-1.5 rounded-full border border-[#bfc7d2] shadow-sm">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-[#006194] text-white flex items-center justify-center font-bold text-xs uppercase">
                    {user.name.charAt(0)}
                  </div>
                  <div className="text-left hidden sm:block">
                    <p className="text-xs font-bold leading-none text-[#0b1c30]">{user.name}</p>
                    <p className="text-[10px] text-[#006194] font-medium leading-none mt-0.5">{user.roleTitle || user.role}</p>
                  </div>
                </div>
                <button
                  onClick={logout}
                  className="text-xs text-[#ba1a1a] hover:bg-[#ffdad6]/40 px-2 py-1 rounded-md font-semibold transition-colors flex items-center gap-1"
                  title="Sign Out"
                >
                  <span className="material-symbols-outlined text-sm">logout</span>
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => navigate("/login")}
                className="bg-[#006194] text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-[#007bb9] transition-all flex items-center gap-1 shadow-sm"
              >
                <span className="material-symbols-outlined text-sm">login</span>
                Sign In
              </button>
            )}
            <button 
              onClick={() => navigate("/help")}
              className="text-[#3f4850] hover:text-[#006194] transition-colors p-2 rounded-full hover:bg-[#eff4ff]"
              title="Help & Support"
            >
              <span className="material-symbols-outlined">help</span>
            </button>
          </div>
        </div>
      </header>

      {/* ---------- Main ---------- */}
      <main className="flex-grow flex flex-col pt-16">
        {/* Hero */}
        <section className="relative overflow-hidden py-16 md:py-24 px-6 flex flex-col items-center text-center">
          <div
            className="absolute inset-0 -z-10 opacity-60"
            style={{ background: "linear-gradient(to bottom, #eff4ff, #f8f9ff)" }}
          />
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#007bb9]/10 text-[#006194] text-sm font-semibold mb-2">
              <span className="material-symbols-outlined text-sm">verified_user</span>
              Central Management Hub
            </div>
            <h1 className="text-[32px] md:text-[48px] font-bold leading-tight tracking-tight">
              Welcome to <span className="text-[#006194]">Krishna Store</span>
            </h1>
            <p className="text-[#3f4850] text-base max-w-xl mx-auto">
              A unified business ecosystem powered by Efficient Ledger. Select your entry point to manage operations or explore the storefront.
            </p>
          </div>
        </section>

        {/* Portal cards */}
        <section className="max-w-6xl mx-auto w-full px-6 pb-24">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Admin card */}
            <div className="portal-card group bg-white border border-[#bfc7d2] rounded-xl overflow-hidden flex flex-col shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="h-2 bg-[#006194]" />
              <div className="p-8 flex flex-col h-full">
                <div className="flex justify-between items-start mb-6">
                  <div className="card-icon w-14 h-14 rounded-xl bg-[#007bb9] flex items-center justify-center text-white">
                    <span className="material-symbols-outlined text-3xl">admin_panel_settings</span>
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#006194] bg-[#007bb9]/10 px-3 py-1 rounded-full">
                    Secure Access
                  </span>
                </div>

                <h2 className="text-[20px] font-semibold mb-3">Shop Owner / Admin</h2>
                <p className="text-[#3f4850] text-sm mb-8">
                  Manage your inventory, sales, GST billing, and view business analytics in real-time. Designed for high-efficiency back-office operations.
                </p>

                <div className="bg-[#eff4ff] rounded-lg p-4 mb-8 grid grid-cols-3 gap-2 border border-[#bfc7d2]/30">
                  {[
                    { icon: "dashboard", label: "Dashboard" },
                    { icon: "receipt_long", label: "Billing" },
                    { icon: "inventory_2", label: "Inventory" },
                  ].map((item) => (
                    <div
                      key={item.icon}
                      className="flex flex-col items-center gap-2 p-2 bg-white rounded-md shadow-sm border border-[#bfc7d2]/10"
                    >
                      <span className="material-symbols-outlined text-[#006194]">{item.icon}</span>
                      <span className="text-[10px] text-[#3f4850]">{item.label}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-auto space-y-2">
                  <button
                    onClick={() => navigate("/admin")}
                    className="w-full py-3.5 bg-[#006194] hover:bg-[#006398] text-white rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.98]">
                    <span>Enter Admin Dashboard</span>
                    <span className="material-symbols-outlined">arrow_forward</span>
                  </button>
                  <button
                    onClick={() => navigate("/login?role=admin")}
                    className="w-full py-2 bg-[#eff4ff] text-[#006194] hover:bg-[#dce9ff] rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors border border-[#006194]/20"
                  >
                    <span className="material-symbols-outlined text-sm">lock</span>
                    Admin Sign In / PIN
                  </button>
                </div>
              </div>
            </div>

            {/* Customer card */}
            <div className="portal-card group bg-white border border-[#bfc7d2] rounded-xl overflow-hidden flex flex-col shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="h-2 bg-[#006a61]" />
              <div className="p-8 flex flex-col h-full">
                <div className="flex justify-between items-start mb-6">
                  <div className="card-icon w-14 h-14 rounded-xl bg-[#86f2e4] flex items-center justify-center text-[#006f66]">
                    <span className="material-symbols-outlined text-3xl">person</span>
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#006a61] bg-[#86f2e4]/10 px-3 py-1 rounded-full">
                    Public Portal
                  </span>
                </div>

                <h2 className="text-[20px] font-semibold mb-3">Customer</h2>
                <p className="text-[#3f4850] text-sm mb-8">
                  Browse the storefront, place new orders, and track your purchase history. A seamless shopping experience tailored for modern buyers.
                </p>

                <div className="bg-[#eff4ff] rounded-lg p-4 mb-8 grid grid-cols-3 gap-2 border border-[#bfc7d2]/30">
                  {[
                    { icon: "shopping_cart", label: "Storefront" },
                    { icon: "local_shipping", label: "Orders" },
                    { icon: "category", label: "Products" },
                  ].map((item) => (
                    <div
                      key={item.icon}
                      className="flex flex-col items-center gap-2 p-2 bg-white rounded-md shadow-sm border border-[#bfc7d2]/10"
                    >
                      <span className="material-symbols-outlined text-[#006a61]">{item.icon}</span>
                      <span className="text-[10px] text-[#3f4850]">{item.label}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-auto space-y-2">
                  <button
                    onClick={() => navigate("/storefront")}
                    className="w-full py-3.5 border-2 border-[#006a61] text-[#006a61] hover:bg-[#86f2e4]/10 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.98]">
                    <span>Go to Storefront</span>
                    <span className="material-symbols-outlined">shopping_bag</span>
                  </button>
                  <button
                    onClick={() => navigate("/login?role=customer")}
                    className="w-full py-2 bg-[#006a61] text-white hover:bg-[#004e47] rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm">person</span>
                    Customer Login / Sign Up
                  </button>
                </div>
              </div>
            </div>

            {/* Staff card */}
            <div className="portal-card group bg-white border border-[#bfc7d2] rounded-xl overflow-hidden flex flex-col shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="h-2 bg-[#b45309]" />
              <div className="p-8 flex flex-col h-full">
                <div className="flex justify-between items-start mb-6">
                  <div className="card-icon w-14 h-14 rounded-xl bg-[#fde68a] flex items-center justify-center text-[#92400e]">
                    <span className="material-symbols-outlined text-3xl">badge</span>
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#92400e] bg-[#fde68a]/40 px-3 py-1 rounded-full">
                    Staff Access
                  </span>
                </div>

                <h2 className="text-[20px] font-semibold mb-3">Staff / Employee</h2>
                <p className="text-[#3f4850] text-sm mb-8">
                  View your attendance, payslips, and leave balance, or update your profile. A dedicated workspace for everyday staff tasks.
                </p>

                <div className="bg-[#eff4ff] rounded-lg p-4 mb-8 grid grid-cols-3 gap-2 border border-[#bfc7d2]/30">
                  {[
                    { icon: "event_available", label: "Attendance" },
                    { icon: "payments", label: "Payslips" },
                    { icon: "beach_access", label: "Leave" },
                  ].map((item) => (
                    <div
                      key={item.icon}
                      className="flex flex-col items-center gap-2 p-2 bg-white rounded-md shadow-sm border border-[#bfc7d2]/10"
                    >
                      <span className="material-symbols-outlined text-[#92400e]">{item.icon}</span>
                      <span className="text-[10px] text-[#3f4850]">{item.label}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-auto space-y-2">
                  <button
                    onClick={() => navigate("/staff")}
                    className="w-full py-3.5 border-2 border-[#b45309] text-[#92400e] hover:bg-[#fde68a]/20 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.98]">
                    <span>Enter Staff Portal</span>
                    <span className="material-symbols-outlined">arrow_forward</span>
                  </button>
                  <button
                    onClick={() => navigate("/login?role=staff")}
                    className="w-full py-2 bg-[#fffbeb] text-[#b45309] hover:bg-[#fef3c7] rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors border border-[#b45309]/20"
                  >
                    <span className="material-symbols-outlined text-sm">badge</span>
                    Staff PIN Sign In
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Info strip */}
        <section className="bg-[#eff4ff] py-12 border-t border-[#bfc7d2]">
          <div className="max-w-6xl mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-[#006194]">Secure Infrastructure</h4>
                <p className="text-sm text-[#3f4850]">
                  Banking-grade encryption protecting every ledger entry and customer transaction.
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-[#006194]">Unified Database</h4>
                <p className="text-sm text-[#3f4850]">
                  Real-time sync between shop inventory and customer storefront views.
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-[#006194]">Compliance Ready</h4>
                <p className="text-sm text-[#3f4850]">
                  Automated GST calculation and professional digital receipt generation.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ---------- Footer ---------- */}
      <footer className="w-full py-4 mt-auto bg-white border-t border-[#bfc7d2]">
        <div className="flex flex-col md:flex-row justify-between items-center px-6 max-w-[1440px] mx-auto gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-[#006194]">Efficient Ledger</span>
            <span className="text-[#3f4850] text-sm">|</span>
            <span className="text-[#3f4850] text-sm">© 2026 Krishna Store. All rights reserved.</span>
          </div>
          <nav className="flex gap-4">
            <button onClick={() => navigate("/privacy-policy")} className="text-[#3f4850] text-sm hover:text-[#006194] hover:underline cursor-pointer">Privacy Policy</button>
            <button onClick={() => navigate("/terms")} className="text-[#3f4850] text-sm hover:text-[#006194] hover:underline cursor-pointer">Terms of Service</button>
            <button onClick={() => navigate("/help")} className="text-sm hover:underline font-semibold text-[#006194] cursor-pointer">Support</button>
          </nav>
        </div>
      </footer>
    </div>
  );
}

export default Entrance;
