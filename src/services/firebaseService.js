import { db, auth, storage } from "../firebase";
import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDocFromServer,
  onSnapshot,
  onSnapshotsInSync,
  enableNetwork,
  disableNetwork,
  writeBatch
} from "firebase/firestore";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "firebase/auth";
import { ref as storageRef, uploadBytes, getDownloadURL } from "firebase/storage";
import { enqueueSyncOperation, getSyncQueue, saveSyncQueue } from "./networkService";

/*
  Firebase Cloud Service for Krishna General Store
  ------------------------------------------------
  Provides real-time cloud synchronization for:
  - Products catalog & live stock counts
  - POS Billing invoices & thermal receipt data
  - Customer online orders
  - Customers CRM & loyalty points
  - Digital Khata Book (Udhar Ledger)
  - Store metadata & tax settings
*/

// Helper to strip undefined values so Firestore does not reject writes
export function sanitizeForFirestore(obj) {
  if (!obj || typeof obj !== "object") return obj;
  const clean = {};
  Object.keys(obj).forEach((key) => {
    const val = obj[key];
    if (val === undefined) {
      clean[key] = null;
    } else if (Array.isArray(val)) {
      clean[key] = val.map((item) => (typeof item === "object" && item !== null ? sanitizeForFirestore(item) : item));
    } else if (val !== null && typeof val === "object" && !(val instanceof Date)) {
      clean[key] = sanitizeForFirestore(val);
    } else {
      clean[key] = val;
    }
  });
  return clean;
}

// Check and seed initial store data if Firestore is fresh
export async function seedFirestoreIfEmpty(seedData) {
  try {
    const productsSnap = await getDocs(collection(db, "products"));
    if (productsSnap.empty && seedData.products && seedData.products.length > 0) {
      console.log("Seeding initial store data to Cloud Firestore...");
      const batch = writeBatch(db);

      // Seed Products
      seedData.products.forEach((p) => {
        const ref = doc(db, "products", p.id.toString());
        batch.set(ref, sanitizeForFirestore(p));
      });

      // Seed Customers
      if (seedData.customers) {
        seedData.customers.forEach((c) => {
          const ref = doc(db, "customers", c.id.toString());
          batch.set(ref, sanitizeForFirestore(c));
        });
      }

      // Seed Khata Ledger
      if (seedData.khataLedger) {
        seedData.khataLedger.forEach((k) => {
          const ref = doc(db, "khataLedger", k.id.toString());
          batch.set(ref, sanitizeForFirestore(k));
        });
      }

      // Seed Sales
      if (seedData.sales) {
        seedData.sales.forEach((s) => {
          const ref = doc(db, "sales", s.id.toString());
          batch.set(ref, sanitizeForFirestore(s));
        });
      }

      // Seed Settings
      if (seedData.settings) {
        const settingsRef = doc(db, "metadata", "settings");
        batch.set(settingsRef, sanitizeForFirestore(seedData.settings));
      }

      // Seed Staff
      if (seedData.staff) {
        seedData.staff.forEach((st) => {
          const ref = doc(db, "staff", st.id.toString());
          batch.set(ref, sanitizeForFirestore(st));
        });
      }

      // Seed Orders
      if (seedData.orders && seedData.orders.length > 0) {
        seedData.orders.forEach((ord) => {
          const ref = doc(db, "orders", ord.id.toString());
          batch.set(ref, sanitizeForFirestore(ord));
        });
      }

      await batch.commit();
      console.log("Firestore successfully seeded with initial store catalog & orders!");
    } else {
      // If products exist, check if staff collection needs standalone seeding
      const staffSnap = await getDocs(collection(db, "staff"));
      if (staffSnap.empty && seedData.staff && seedData.staff.length > 0) {
        const staffBatch = writeBatch(db);
        seedData.staff.forEach((st) => {
          const ref = doc(db, "staff", st.id.toString());
          staffBatch.set(ref, sanitizeForFirestore(st));
        });
        await staffBatch.commit();
        console.log("Firestore seeded with staff directory.");
      }

      // Check if orders collection needs standalone seeding
      const ordersSnap = await getDocs(collection(db, "orders"));
      if (ordersSnap.empty && seedData.orders && seedData.orders.length > 0) {
        const orderBatch = writeBatch(db);
        seedData.orders.forEach((ord) => {
          const ref = doc(db, "orders", ord.id.toString());
          orderBatch.set(ref, sanitizeForFirestore(ord));
        });
        await orderBatch.commit();
        console.log("Firestore seeded with customer orders.");
      }

      // Seed newly added cloud collections if empty (purchases, attendance, leaves, promotions)
      const extraCollections = [
        { name: "purchases", items: seedData.purchases, idKey: "id" },
        { name: "attendance", items: seedData.attendance, idKey: "id" },
        { name: "leaves", items: seedData.leaves, idKey: "id" },
        { name: "promotions", items: seedData.promotions, idKey: "code" }
      ];
      for (const col of extraCollections) {
        if (col.items && col.items.length > 0) {
          const snap = await getDocs(collection(db, col.name));
          if (snap.empty) {
            const colBatch = writeBatch(db);
            col.items.forEach((item) => {
              const docId = String(item[col.idKey] || item.id || Date.now());
              colBatch.set(doc(db, col.name, docId), sanitizeForFirestore(item));
            });
            await colBatch.commit();
            console.log(`Firestore seeded ${col.name}.`);
          }
        }
      }
    }
  } catch (err) {
    console.warn("Firestore seed check encountered an issue (using local state fallback):", err);
  }
}

// Generic Real-Time Collection Subscription Helper
function subscribeToCollection(collectionName, callback) {
  try {
    return onSnapshot(
      collection(db, collectionName),
      (snapshot) => {
        if (!snapshot.empty) {
          const items = snapshot.docs.map((d) => d.data());
          callback(items);
        }
      },
      (err) => console.warn(`${collectionName} sync warning:`, err)
    );
  } catch (e) {
    return () => {};
  }
}

// Real-Time Subscriptions
export function subscribeToProducts(callback) {
  try {
    return onSnapshot(collection(db, "products"), (snapshot) => {
      if (!snapshot.empty) {
        const items = snapshot.docs.map((d) => d.data());
        callback(items);
      }
    }, (err) => console.warn("Products sync warning:", err));
  } catch (e) {
    console.warn("Product listener initialization failed", e);
    return () => {};
  }
}

export function subscribeToSales(callback) {
  try {
    return onSnapshot(collection(db, "sales"), (snapshot) => {
      if (!snapshot.empty) {
        const items = snapshot.docs.map((d) => d.data());
        callback(items);
      }
    }, (err) => console.warn("Sales sync warning:", err));
  } catch (e) {
    return () => {};
  }
}

export function subscribeToOrders(callback) {
  try {
    return onSnapshot(collection(db, "orders"), (snapshot) => {
      if (!snapshot.empty) {
        const items = snapshot.docs.map((d) => d.data());
        callback(items);
      }
    }, (err) => console.warn("Orders sync warning:", err));
  } catch (e) {
    return () => {};
  }
}

export function subscribeToCustomers(callback) {
  try {
    return onSnapshot(collection(db, "customers"), (snapshot) => {
      if (!snapshot.empty) {
        const items = snapshot.docs.map((d) => d.data());
        callback(items);
      }
    }, (err) => console.warn("Customers sync warning:", err));
  } catch (e) {
    return () => {};
  }
}

export function subscribeToKhata(callback) {
  try {
    return onSnapshot(collection(db, "khataLedger"), (snapshot) => {
      if (!snapshot.empty) {
        const items = snapshot.docs.map((d) => d.data());
        callback(items);
      }
    }, (err) => console.warn("Khata sync warning:", err));
  } catch (e) {
    return () => {};
  }
}

export function subscribeToSettings(callback) {
  try {
    return onSnapshot(doc(db, "metadata", "settings"), (docSnap) => {
      if (docSnap.exists()) {
        callback(docSnap.data());
      }
    }, (err) => console.warn("Settings sync warning:", err));
  } catch (e) {
    return () => {};
  }
}

export function subscribeToStaff(callback) {
  return subscribeToCollection("staff", callback);
}

export function subscribeToPurchases(callback) {
  return subscribeToCollection("purchases", callback);
}

export function subscribeToAttendance(callback) {
  return subscribeToCollection("attendance", callback);
}

export function subscribeToLeaves(callback) {
  return subscribeToCollection("leaves", callback);
}

export function subscribeToPromotions(callback) {
  return subscribeToCollection("promotions", callback);
}

export function subscribeToNotifications(callback) {
  return subscribeToCollection("notifications", callback);
}

// Shared write helper: sanitizes payload and queues failed/offline mutations for automatic retry
async function executeWriteWithQueue({ op, collectionName, docId, payload = null, merge = true }) {
  const cleanPayload = payload ? sanitizeForFirestore(payload) : null;
  const idStr = String(docId);

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    enqueueSyncOperation({ op, collectionName, docId: idStr, payload: cleanPayload, merge });
    return false;
  }

  try {
    const ref = doc(db, collectionName, idStr);
    if (op === "delete") {
      await deleteDoc(ref);
    } else if (op === "update") {
      await updateDoc(ref, cleanPayload);
    } else {
      await setDoc(ref, cleanPayload, { merge });
    }
    return true;
  } catch (err) {
    console.warn(`Cloud ${op} on ${collectionName}/${idStr} queued for retry:`, err);
    enqueueSyncOperation({ op, collectionName, docId: idStr, payload: cleanPayload, merge });
    return false;
  }
}

// Database Write Operations (Sanitized & Offline-Queue Protected)
export async function saveProductToDb(product) {
  return executeWriteWithQueue({
    op: "set",
    collectionName: "products",
    docId: product.id,
    payload: product
  });
}

export async function updateProductInDb(id, fields) {
  return executeWriteWithQueue({
    op: "update",
    collectionName: "products",
    docId: id,
    payload: fields
  });
}

export async function deleteProductFromDb(id) {
  return executeWriteWithQueue({
    op: "delete",
    collectionName: "products",
    docId: id
  });
}

export async function saveSaleToDb(sale, updatedProducts = []) {
  const cleanSale = sanitizeForFirestore(sale);
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    enqueueSyncOperation({ op: "set", collectionName: "sales", docId: sale.id, payload: cleanSale });
    updatedProducts.forEach((p) => {
      enqueueSyncOperation({ op: "set", collectionName: "products", docId: p.id, payload: sanitizeForFirestore(p) });
    });
    return false;
  }

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, "sales", sale.id.toString()), cleanSale);

    // Batch update depleted stocks in products
    updatedProducts.forEach((p) => {
      batch.set(doc(db, "products", p.id.toString()), sanitizeForFirestore(p), { merge: true });
    });

    await batch.commit();
    return true;
  } catch (err) {
    console.warn("Cloud save sale failed, queued for retry:", err);
    enqueueSyncOperation({ op: "set", collectionName: "sales", docId: sale.id, payload: cleanSale });
    updatedProducts.forEach((p) => {
      enqueueSyncOperation({ op: "set", collectionName: "products", docId: p.id, payload: sanitizeForFirestore(p) });
    });
    return false;
  }
}

export async function saveOrderToDb(order) {
  return executeWriteWithQueue({
    op: "set",
    collectionName: "orders",
    docId: order.id,
    payload: order
  });
}

export async function updateOrderStatusInDb(orderId, newStatus) {
  return executeWriteWithQueue({
    op: "update",
    collectionName: "orders",
    docId: orderId,
    payload: {
      status: newStatus,
      updatedAt: new Date().toISOString()
    }
  });
}

export async function saveCustomerToDb(customer) {
  return executeWriteWithQueue({
    op: "set",
    collectionName: "customers",
    docId: customer.id,
    payload: customer
  });
}

export async function saveKhataEntryToDb(entry) {
  return executeWriteWithQueue({
    op: "set",
    collectionName: "khataLedger",
    docId: entry.id,
    payload: entry
  });
}

export async function saveSettingsToDb(settings) {
  return executeWriteWithQueue({
    op: "set",
    collectionName: "metadata",
    docId: "settings",
    payload: settings
  });
}

export async function saveStaffToDb(staffMember) {
  const id = staffMember.id ? staffMember.id.toString() : Date.now().toString();
  return executeWriteWithQueue({
    op: "set",
    collectionName: "staff",
    docId: id,
    payload: { ...staffMember, id: staffMember.id || id }
  });
}

export async function updateStaffInDb(id, fields) {
  return executeWriteWithQueue({
    op: "update",
    collectionName: "staff",
    docId: id,
    payload: fields
  });
}

export async function deleteStaffFromDb(id) {
  return executeWriteWithQueue({
    op: "delete",
    collectionName: "staff",
    docId: id
  });
}

// Purchase Orders, Staff Attendance, Leaves, Promotions & Notifications Cloud Writes
export async function savePurchaseOrderToDb(po, updatedProducts = []) {
  const cleanPO = sanitizeForFirestore(po);
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    enqueueSyncOperation({ op: "set", collectionName: "purchases", docId: po.id, payload: cleanPO });
    updatedProducts.forEach((p) => {
      enqueueSyncOperation({ op: "set", collectionName: "products", docId: p.id, payload: sanitizeForFirestore(p) });
    });
    return false;
  }

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, "purchases", po.id.toString()), cleanPO, { merge: true });
    updatedProducts.forEach((p) => {
      batch.set(doc(db, "products", p.id.toString()), sanitizeForFirestore(p), { merge: true });
    });
    await batch.commit();
    return true;
  } catch (err) {
    console.warn("Cloud save purchase order failed, queued for retry:", err);
    enqueueSyncOperation({ op: "set", collectionName: "purchases", docId: po.id, payload: cleanPO });
    updatedProducts.forEach((p) => {
      enqueueSyncOperation({ op: "set", collectionName: "products", docId: p.id, payload: sanitizeForFirestore(p) });
    });
    return false;
  }
}

export async function saveAttendanceToDb(record) {
  const id = record.id ? record.id.toString() : `ATT-${Date.now()}`;
  return executeWriteWithQueue({
    op: "set",
    collectionName: "attendance",
    docId: id,
    payload: { ...record, id }
  });
}

export async function saveLeaveRequestToDb(leaveReq) {
  const id = leaveReq.id ? leaveReq.id.toString() : `LV-${Date.now()}`;
  return executeWriteWithQueue({
    op: "set",
    collectionName: "leaves",
    docId: id,
    payload: { ...leaveReq, id }
  });
}

export async function updateLeaveStatusInDb(id, status) {
  return executeWriteWithQueue({
    op: "update",
    collectionName: "leaves",
    docId: id,
    payload: { status, updatedAt: new Date().toISOString() }
  });
}

export async function savePromotionToDb(promo) {
  const docId = String(promo.code || promo.id || Date.now()).toUpperCase();
  return executeWriteWithQueue({
    op: "set",
    collectionName: "promotions",
    docId,
    payload: { ...promo, code: docId }
  });
}

export async function saveNotificationToDb(notif) {
  return executeWriteWithQueue({
    op: "set",
    collectionName: "notifications",
    docId: notif.id,
    payload: notif
  });
}

export async function updateNotificationInDb(id, fields) {
  return executeWriteWithQueue({
    op: "update",
    collectionName: "notifications",
    docId: id,
    payload: fields
  });
}

// Flush queued offline mutations when connection recovers
export async function flushOfflineQueue() {
  const queue = getSyncQueue();
  if (queue.length === 0) return { flushed: 0, remaining: 0 };
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return { flushed: 0, remaining: queue.length };
  }

  let flushed = 0;
  const remaining = [];

  for (const item of queue) {
    try {
      const ref = doc(db, item.collectionName, item.docId);
      if (item.op === "delete") {
        await deleteDoc(ref);
      } else if (item.op === "update") {
        await updateDoc(ref, item.payload || {});
      } else {
        await setDoc(ref, item.payload || {}, { merge: item.merge !== false });
      }
      flushed += 1;
    } catch (err) {
      remaining.push({ ...item, attempts: (item.attempts || 0) + 1 });
    }
  }

  saveSyncQueue(remaining);
  return { flushed, remaining: remaining.length };
}

// Measure real round-trip latency to Cloud Firestore server
export async function pingFirestoreLatency() {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return { reachable: false, latencyMs: null, source: "offline" };
  }
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();
  try {
    await getDocFromServer(doc(db, "metadata", "settings"));
    const end = typeof performance !== "undefined" ? performance.now() : Date.now();
    return { reachable: true, latencyMs: Math.max(1, Math.round(end - start)), source: "server" };
  } catch (err) {
    return { reachable: false, latencyMs: null, source: err?.code || "unreachable" };
  }
}

export async function setFirestoreNetworkEnabled(enabled) {
  try {
    if (enabled) {
      await enableNetwork(db);
    } else {
      await disableNetwork(db);
    }
    return true;
  } catch (err) {
    console.warn("Firestore network toggle failed:", err);
    return false;
  }
}

export function subscribeToFirestoreSync(callback) {
  try {
    return onSnapshotsInSync(db, () => {
      if (callback) callback(new Date().toISOString());
    });
  } catch (e) {
    return () => {};
  }
}

// Helper to read & compress an image File as a compact Data URL (fits safely inside Firestore docs)
export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const rawDataUrl = reader.result;
      if (
        typeof document === "undefined" ||
        typeof Image === "undefined" ||
        (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent || ""))
      ) {
        resolve(rawDataUrl);
        return;
      }
      let settled = false;
      const done = (val) => {
        if (!settled) {
          settled = true;
          resolve(val);
        }
      };
      const timer = setTimeout(() => done(rawDataUrl), 400);
      const img = new Image();
      img.onload = () => {
        clearTimeout(timer);
        try {
          const maxDim = 600;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            done(rawDataUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          done(canvas.toDataURL("image/jpeg", 0.78));
        } catch (e) {
          done(rawDataUrl);
        }
      };
      img.onerror = () => {
        clearTimeout(timer);
        done(rawDataUrl);
      };
      img.src = rawDataUrl;
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

// Upload an image file to Firebase Cloud Storage with validation and graceful local fallback
export async function uploadFileToStorage(file, folder = "products") {
  if (!file) throw new Error("No file selected.");
  const maxBytes = 5 * 1024 * 1024; // 5 MB
  if (file.size > maxBytes) {
    throw new Error("Image size must be under 5 MB.");
  }

  const safeName = String(file.name || "image.png").replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `stores/krishna/${folder}/${Date.now()}_${safeName}`;

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    const fallbackUrl = await readFileAsDataUrl(file);
    return { url: fallbackUrl, path, source: "local-fallback" };
  }

  try {
    const fileRef = storageRef(storage, path);
    const snapshot = await uploadBytes(fileRef, file, {
      contentType: file.type || "image/jpeg"
    });
    const url = await getDownloadURL(snapshot.ref);
    return { url, path, source: "firebase-storage" };
  } catch (err) {
    console.warn("Firebase Storage upload failed, using local data URL fallback:", err);
    const fallbackUrl = await readFileAsDataUrl(file);
    return { url: fallbackUrl, path, source: "local-fallback" };
  }
}

// Authentication Helpers
export async function loginUser(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function registerUser(email, password) {
  return createUserWithEmailAndPassword(auth, email, password);
}

export async function logoutUser() {
  return signOut(auth);
}

export function subscribeToAuth(callback) {
  return onAuthStateChanged(auth, callback);
}
