import * as dotenv from "dotenv";

dotenv.config();

export const PORT = process.env.PORT || 9000;
export const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
// Único usuario cuyo perfil/repos públicos puede servir este proxy:
// cualquier otro `username` se rechaza sin gastar cuota del token.
export const GITHUB_USERNAME = process.env.GITHUB_USERNAME || "Angelrmatoz";
export const ALLOWED_ORIGIN =
  process.env.ALLOWED_ORIGIN || "http://localhost:3000";
