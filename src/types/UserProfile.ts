export type AccountProfile = { display_name: string | null; effective_name: string };
export type AccountProfileResponse = { success: true; data: AccountProfile } | { success: false; message: string };
