import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { getPromoLoginStatus } from "@/lib/promo-login-guard";
import { isCashierEmail } from "@/lib/cashier-auth";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({ authorization: { params: { prompt: "select_account" } } }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async signIn({ account, profile }) {
      if (
        account?.provider !== "google" ||
        profile?.email_verified !== true ||
        typeof profile.email !== "string"
      ) return false;

      // Akun petugas tidak boleh terkunci dari halaman kasir oleh email sub yang belum terverifikasi.
      // API promo tetap menerapkan aturan klaim normal pada semua akun.
      if (isCashierEmail(profile.email)) return true;
      const status = await getPromoLoginStatus(profile.email);
      if (status === "used") return "/promo?authError=email_used#form-promo";
      if (status === "unavailable") return "/promo?authError=unavailable#form-promo";
      return true;
    },
  },
});
