
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import User from "@/models/User";
import Role from "@/models/Role";

export async function requirePermission(permission) {
    const user = await getCurrentUser();

    if(!user) {
    
        return {
            authorized : false,
            status : 401,
            message : "Authentication required. Please login.",
        }
    }
    if(!user.permissions.includes(permission)) {
        return {
            authorized : false,
            status : 403,
            message : "You do not have permission to perform this action.",
        }
    }
    return {
        authorized : true,
        user,
    }
}


export async function getCurrentUser() {
  // Keep cookies() outside try/catch.
  // Next.js needs its prerendering signal to propagate.
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
  }

  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured.");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.userId) {
      return null;
    }

    const user = await User.findById(decoded.userId)
      .select("_id name email role");

    if (!user) {
      return null;
    }

    const role = await Role.findOne({
      slug: user.role,
    }).populate("permissions", "key");

    if (!role) {
      return null;
    }

    return {
  userId: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
  permissions: role.permissions.map(
    (permission) => permission.key
  ),
};
  } catch (error) {
    console.error("Authentication error:", error);
    return null;
  }
}

