import React from "react";
import { useNavigate } from "react-router-dom";

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#f8f9ff] text-[#0b1c30] flex items-center justify-center p-6 font-sans">
      <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-lg border border-[#bfc7d2] text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-[#eff4ff] text-[#006194] flex items-center justify-center mx-auto">
          <span className="material-symbols-outlined text-4xl">explore_off</span>
        </div>
        <h1 className="text-3xl font-extrabold text-[#006194]">404</h1>
        <h2 className="text-lg font-bold text-[#0b1c30]">Page Not Found</h2>
        <p className="text-xs text-[#565e74]">
          The route you requested does not exist or has been moved. Choose a portal below to continue.
        </p>
        <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
          <button
            onClick={() => navigate("/")}
            className="flex-1 py-2.5 bg-[#006194] hover:bg-[#007bb9] text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            Portal Home
          </button>
          <button
            onClick={() => navigate("/storefront")}
            className="flex-1 py-2.5 bg-[#eff4ff] hover:bg-[#dce9ff] text-[#006194] rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            Storefront
          </button>
        </div>
      </div>
    </div>
  );
}
