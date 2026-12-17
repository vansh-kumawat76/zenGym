
import { isDisposable as checkDisposable } from "detect-disposable-email";

export function isDisposable(email) {
  if (!email || typeof email !== "string") {
    return false;
  }

  return checkDisposable(email.trim().toLowerCase());
}
