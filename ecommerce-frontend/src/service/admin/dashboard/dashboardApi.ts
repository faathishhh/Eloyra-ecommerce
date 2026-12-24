
import API from "../../../api/axios";
import type { DashboardData } from "./types";

export const getAdminDashboard = async (): Promise<DashboardData> => {
  const response = await API.get<DashboardData>("dashboard/");
  return response.data;
};
