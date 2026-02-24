import moment from "moment";

/**
 * @param {number} timestamp
 * @returns {string} Formatted time string with context-aware date formatting
 * @description Formats a timestamp into a human-readable string:
 *              - Today: "HH:mm" (e.g., "14:30")
 *              - Yesterday: "Yesterday, HH:mm" (e.g., "Yesterday, 09:15")
 *              - Earlier: "DD MMM, HH:mm" (e.g., "23 Feb, 12:15")
 *              Returns "Invalid time" if formatting fails.
 */
export function formatMessageTimestamp(timestamp: number): string {
  try {
    const messageTime = moment(timestamp);
    const today = moment();
    const yesterday = moment().subtract(1, "day");

    if (messageTime.isSame(today, "day")) {
      return messageTime.format("HH:mm");
    } else if (messageTime.isSame(yesterday, "day")) {
      return `Yesterday, ${messageTime.format("HH:mm")}`;
    } else {
      return messageTime.format("DD MMM, HH:mm");
    }
  } catch (error) {
    console.error("Error formatting timestamp:", error);
    return "Invalid time";
  }
}
