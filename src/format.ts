export const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

const time = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export const when = (timestamp: number) => time.format(timestamp);
