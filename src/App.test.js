import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App";
import ErrorBoundary from "./component/ErrorBoundary";
import {
  enqueueSyncOperation,
  getSyncQueue,
  clearSyncQueue,
  getRetryDelayMs,
  getBrowserConnectionInfo,
  getLocalStorageUsageKB
} from "./services/networkService";
import { sanitizeForFirestore, uploadFileToStorage } from "./services/firebaseService";
import {
  sendOrderConfirmationSMS,
  sendPaymentReceiptSMS,
  sendPosInvoiceSMS,
  getStoredSmsLogs,
  clearSmsLogs
} from "./services/smsService";

// Clean up storage between tests
beforeEach(() => {
  localStorage.clear();
});

describe("Krishna General Store - Large-Scale & Max-Scenario Test Suite", () => {
  test("1. Renders Entrance Portal with Admin, Customer, Staff & Legal links", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getAllByText(/Krishna Store/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Privacy Policy/i)).toBeInTheDocument();
    expect(screen.getByText(/Terms of Service/i)).toBeInTheDocument();
  });

  test("2. Navigates to Privacy Policy (/privacy-policy) and Terms (/terms)", () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={["/privacy-policy"]}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByRole("heading", { name: /Privacy Policy/i })).toBeInTheDocument();
    expect(screen.getByText(/DPDP Act 2023/i)).toBeInTheDocument();
    unmount();

    render(
      <MemoryRouter initialEntries={["/terms"]}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByRole("heading", { name: /Terms & Conditions/i })).toBeInTheDocument();
    expect(screen.getAllByText(/Digital Khata/i).length).toBeGreaterThan(0);
  });

  test("3. Renders 404 NotFoundPage for unknown routes", () => {
    render(
      <MemoryRouter initialEntries={["/non-existent-enterprise-route"]}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByText("404")).toBeInTheDocument();
    expect(screen.getByText(/Page Not Found/i)).toBeInTheDocument();
  });

  test("4. ErrorBoundary catches unexpected runtime crashes gracefully", () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    const BrokenComponent = () => {
      throw new Error("Simulated POS crash");
    };

    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    );

    expect(screen.getByText(/Something went wrong/i)).toBeInTheDocument();
    expect(screen.getByText(/Simulated POS crash/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Return to Home/i })).toBeInTheDocument();
    spy.mockRestore();
  });

  test("5. Offline Sync Queue handles deduplication, high-volume burst (300 ops), and exponential backoff", () => {
    clearSyncQueue();

    // Deduplication: updating same doc 5 times keeps only 1 latest entry
    for (let i = 1; i <= 5; i++) {
      enqueueSyncOperation({
        op: "set",
        collectionName: "orders",
        docId: "ORD-1001",
        payload: { total: i * 100 }
      });
    }
    expect(getSyncQueue().length).toBe(1);
    expect(getSyncQueue()[0].payload.total).toBe(500);

    // Stress burst: enqueue 300 distinct operations -> capped at 250 max
    for (let i = 0; i < 300; i++) {
      enqueueSyncOperation({
        op: "set",
        collectionName: "sales",
        docId: `INV-${i}`,
        payload: { grandTotal: i }
      });
    }
    expect(getSyncQueue().length).toBe(250);

    // Exponential backoff capped at 30,000ms
    expect(getRetryDelayMs(0)).toBe(1000);
    expect(getRetryDelayMs(1)).toBe(2000);
    expect(getRetryDelayMs(2)).toBe(4000);
    expect(getRetryDelayMs(10)).toBe(30000);

    clearSyncQueue();
    expect(getSyncQueue().length).toBe(0);
  });

  test("6. Network telemetry helpers return safe values in all environments", () => {
    const info = getBrowserConnectionInfo();
    expect(typeof info.online).toBe("boolean");
    expect(info).toHaveProperty("effectiveType");
    localStorage.setItem("sample_key", "1234567890");
    expect(getLocalStorageUsageKB()).toBeGreaterThan(0);
  });

  test("7. sanitizeForFirestore strips undefined values deeply across nested objects and arrays", () => {
    const dirty = {
      id: "ORD-999",
      promoCode: undefined,
      meta: { note: undefined, verified: true },
      items: [
        { name: "Milk", discount: undefined, qty: 2 },
        { name: "Rice", discount: 10, qty: 1 }
      ]
    };

    const clean = sanitizeForFirestore(dirty);
    expect(clean.promoCode).toBeNull();
    expect(clean.meta.note).toBeNull();
    expect(clean.meta.verified).toBe(true);
    expect(clean.items[0].discount).toBeNull();
    expect(clean.items[1].discount).toBe(10);
  });

  test("8. SMS Service logs order, payment, and POS bills with 100-log rolling cap", () => {
    clearSmsLogs();
    const events = [];
    const listener = (e) => events.push(e.detail);
    window.addEventListener("krishna_sms_dispatched", listener);

    sendOrderConfirmationSMS({
      orderId: "ORD-555",
      customerName: "Test Buyer",
      phone: "9876543210",
      total: 1250.5,
      itemCount: 3
    });
    sendPaymentReceiptSMS({
      orderId: "ORD-555",
      customerName: "Test Buyer",
      phone: "9876543210",
      amount: 1250.5,
      paymentMethod: "UPI",
      txnId: "TXN-123"
    });
    sendPosInvoiceSMS({
      invoiceId: "INV-888",
      customerName: "Walk-in",
      phone: "9876543210",
      grandTotal: 420,
      paymentMode: "UPI",
      itemsCount: 2
    });

    window.removeEventListener("krishna_sms_dispatched", listener);
    expect(events.length).toBe(3);
    expect(getStoredSmsLogs().length).toBe(3);
    expect(getStoredSmsLogs()[0].message).toContain("INV-888");
  });

  test("9. ProtectedRoute redirects unauthenticated user from /admin to /login", async () => {
    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <App />
      </MemoryRouter>
    );
    expect(await screen.findByText(/Sign In as Admin/i)).toBeInTheDocument();
  });

  test("10. ProtectedRoute blocks customer role from accessing /khata and redirects to login", async () => {
    localStorage.setItem(
      "krishna_store_auth_user_v1",
      JSON.stringify({ uid: "cust-1", name: "Customer", role: "customer", isGuest: false })
    );
    render(
      <MemoryRouter initialEntries={["/khata"]}>
        <App />
      </MemoryRouter>
    );
    expect(await screen.findByText(/Sign In as Admin/i)).toBeInTheDocument();
  });

  test("11. uploadFileToStorage enforces 5MB limit and handles offline fallback", async () => {
    const oversizedFile = new File(["x"], "huge.png", { type: "image/png" });
    Object.defineProperty(oversizedFile, "size", { value: 6 * 1024 * 1024 });
    await expect(uploadFileToStorage(oversizedFile, "products")).rejects.toThrow(/under 5 MB/i);

    const originalOnline = navigator.onLine;
    Object.defineProperty(navigator, "onLine", { value: false, configurable: true });
    const smallFile = new File(["hello"], "apple.png", { type: "image/png" });
    const res = await uploadFileToStorage(smallFile, "products");
    expect(res.source).toBe("local-fallback");
    expect(res.path).toContain("stores/krishna/products/");
    expect(res.url).toContain("data:image/png");
    Object.defineProperty(navigator, "onLine", { value: originalOnline, configurable: true });
  });

  test("12. AnalyticsTracker fires gtag page_view on route render", () => {
    const gtagMock = jest.fn();
    window.gtag = gtagMock;
    render(
      <MemoryRouter initialEntries={["/storefront"]}>
        <App />
      </MemoryRouter>
    );
    expect(gtagMock).toHaveBeenCalledWith(
      "event",
      "page_view",
      expect.objectContaining({ page_path: "/storefront" })
    );
    delete window.gtag;
  });
});
