import moment from "moment";

/**
 * @param {number} timestamp
 * @returns {string} Formatted time string in HH:mm format, or "Invalid time" if formatting fails
 * @description Formats a timestamp into a human-readable time string. Uses moment.js for formatting.
 *              If the timestamp is invalid or an error occurs, it returns "Invalid time".
 */
export function formatMessageTimestamp(timestamp: number): string {
  try {
    return moment(timestamp).format("HH:mm");
  } catch (error) {
    console.error("Error formatting timestamp:", error);
    return "Invalid time";
  }
}
