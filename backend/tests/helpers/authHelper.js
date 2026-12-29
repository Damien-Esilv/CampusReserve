import { signAuthToken } from "../../src/middleware/auth.middleware.js";

export function createTestToken({
  id = "507f1f77bcf86cd799439001",
  email = "admin@campusreserve.fr",
  role = "admin",
  name = "Test Admin"
} = {}) {
  return signAuthToken({ _id: id, email, role, name });
}

export function authHeader(token = createTestToken()) {
  return `Bearer ${token}`;
}
