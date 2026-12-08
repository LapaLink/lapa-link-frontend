import type {
  LoginDto,
  Tokens,
  OtpRequestResponse,
  RegistrationCompleteDto,
  RegistrationRequestDto,
  PasswordResetDto,
  OtpConfirmDto,
  OtpConfirmResponse,
} from "@/types"
import { ApiError, post } from "./instance"

export const authApi = {
  login: async (data: LoginDto) => {
    const response = await post<Tokens>("/auth/login", data)
    if (!response.accessToken || !response.refreshToken)
      throw new ApiError("Для входа в аккаунт сотрудника используйте админ-панель.", 403)
    return response
  },
  // Public endpoints: sent without Authorization even if stale tokens remain.
  /** Sends a registration code; a repeated call with the same email is a resend. */
  register: (data: RegistrationRequestDto) =>
    post<OtpRequestResponse>("/auth/registration", data),
  completeRegistration: (data: RegistrationCompleteDto) =>
    post<Tokens>("/auth/registration/complete", data),
  /** Exchanges a one-time code for a confirmation token; shared by all OTP flows. */
  confirmOtp: (data: OtpConfirmDto) =>
    post<OtpConfirmResponse>("/auth/otp/confirm", data),
  forgotPassword: (email: string) =>
    post<OtpRequestResponse>("/auth/password/forgot", { email }),
  resetPassword: (data: PasswordResetDto) =>
    post<void>("/auth/password/reset", data),
}
