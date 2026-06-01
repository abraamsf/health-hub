import {
  collection,
  addDoc,
  query,
  orderBy,
  getDocs,
  limit,
  where,
  Timestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import { toDateIso } from "./timezone";

export interface HeartRateLog {
  id: string;
  bpm: number;
  recordedAt: Date;
}

export interface DailyBpmRow {
  day: string;
  avg_bpm: number;
  reading_count: number;
}

export async function addHeartRate(userId: string, bpm: number) {
  const logsRef = collection(db, "users", userId, "heartrate_logs");
  await addDoc(logsRef, {
    bpm,
    recordedAt: Timestamp.now(),
  });
}

export async function getRecentHeartRates(
  userId: string,
  limitCount = 10
): Promise<HeartRateLog[]> {
  const logsRef = collection(db, "users", userId, "heartrate_logs");
  const q = query(logsRef, orderBy("recordedAt", "desc"), limit(limitCount));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    bpm: doc.data().bpm,
    recordedAt: doc.data().recordedAt.toDate(),
  }));
}

export async function getHeartRatesBetween(
  userId: string,
  start: Date,
  end: Date
): Promise<HeartRateLog[]> {
  const logsRef = collection(db, "users", userId, "heartrate_logs");
  const q = query(
    logsRef,
    where("recordedAt", ">=", Timestamp.fromDate(start)),
    where("recordedAt", "<=", Timestamp.fromDate(end)),
    orderBy("recordedAt", "asc")
  );
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    bpm: doc.data().bpm,
    recordedAt: doc.data().recordedAt.toDate(),
  }));
}

export async function getDailyAverages(
  userId: string,
  start: Date,
  end: Date
): Promise<DailyBpmRow[]> {
  const logs = await getHeartRatesBetween(userId, start, end);

  const dailyMap = new Map<string, { sum: number; count: number }>();
  logs.forEach((log) => {
    const dayIso = toDateIso(log.recordedAt);
    const curr = dailyMap.get(dayIso) || { sum: 0, count: 0 };
    curr.sum += log.bpm;
    curr.count += 1;
    dailyMap.set(dayIso, curr);
  });

  const result: DailyBpmRow[] = [];
  dailyMap.forEach((val, dayIso) => {
    result.push({
      day: dayIso,
      avg_bpm: Math.round(val.sum / val.count),
      reading_count: val.count,
    });
  });

  result.sort((a, b) => a.day.localeCompare(b.day));
  return result;
}

export async function getHourlyAveragesForDay(
  userId: string,
  dayStart: Date,
  dayEnd: Date
): Promise<{ hour: string; avg_bpm: number; reading_count: number }[]> {
  const logs = await getHeartRatesBetween(userId, dayStart, dayEnd);

  const hourlyMap = new Map<string, { sum: number; count: number }>();
  logs.forEach((log) => {
    const hour = log.recordedAt.getHours().toString().padStart(2, "0");
    const curr = hourlyMap.get(hour) || { sum: 0, count: 0 };
    curr.sum += log.bpm;
    curr.count += 1;
    hourlyMap.set(hour, curr);
  });

  const result: { hour: string; avg_bpm: number; reading_count: number }[] = [];
  hourlyMap.forEach((val, hour) => {
    result.push({
      hour,
      avg_bpm: Math.round(val.sum / val.count),
      reading_count: val.count,
    });
  });

  result.sort((a, b) => a.hour.localeCompare(b.hour));
  return result;
}
