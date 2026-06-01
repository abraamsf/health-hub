import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/server/firebase-admin";
import { FieldValue } from "firebase-admin/firestore";

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const idToken = authHeader.slice(7);
  let uid: string;
  try {
    const decoded = await adminAuth.verifyIdToken(idToken);
    uid = decoded.uid;
  } catch {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  // Accept both { bpm: 75 } and { heart_rate: 75 } for ESP32 flexibility
  const raw = body.bpm ?? body.heart_rate;
  const bpm = typeof raw === "number" ? Math.round(raw) : parseInt(String(raw), 10);

  if (isNaN(bpm) || bpm < 20 || bpm > 300) {
    return NextResponse.json({ error: "Invalid bpm value (20–300)" }, { status: 400 });
  }

  await adminDb
    .collection("users")
    .doc(uid)
    .collection("heartrate_logs")
    .add({ bpm, recordedAt: FieldValue.serverTimestamp() });

  return NextResponse.json({ success: true, bpm });
}
