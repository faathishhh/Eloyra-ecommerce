import API from "../../../api/axios";

export const checkAdminAccess = async (): Promise<boolean> => {
  try {
    await API.get("dashboard/");
    return true;
  } catch (error: unknown) {
    const status = (
      error as { response?: { status?: number } }
    )?.response?.status;

    if (status === 403) {
      return false;
    }

    throw error;
  }
};