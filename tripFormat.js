export const currency = (n) =>
  "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
export const spentOn = (item) => item.actual ?? (item.paid ? item.cost : 0);
export const format = (date, offset = 0) =>
  new Date(Date.parse(date) + offset * 86400000).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
