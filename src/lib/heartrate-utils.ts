export function getBpmStatus(bpm: number) {
  if (bpm < 60) return { label: "Low", className: "text-blue-500 bg-blue-100" };
  if (bpm <= 100) return { label: "Normal", className: "text-[#7BBF6A] bg-[#C8E6C0]" };
  return { label: "High", className: "text-red-500 bg-red-100" };
}

export function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good Morning";
  if (h < 17) return "Good Afternoon";
  return "Good Evening";
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function avatarColor(name: string) {
  const colors = ["#7BBF6A", "#3B82F6", "#8B5CF6", "#EC4899", "#F59E0B", "#14B8A6"];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}
