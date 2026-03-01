export const getRiskColor = (risk_level: string) => {
  switch (risk_level) {
    case "high":
      return "text-red-600 dark:text-red-400";
    case "medium":
      return "text-yellow-600 dark:text-yellow-400";
    case "low":
      return "text-green-600 dark:text-green-400";
    default:
      return "text-gray-600 dark:text-gray-400";
  }
};

export const getRiskBgColor = (risk_level: string) => {
  switch (risk_level) {
    case "high":
      return "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900";
    case "medium":
      return "bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-900";
    case "low":
      return "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900";
    default:
      return "bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800";
  }
};