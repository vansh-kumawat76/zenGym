import connectDB from "@/lib/db";
import Role from "@/models/Role";
import Permission from "@/models/Permission";

const roles = [
    {
        name : "Admin",
        slug : "admin",
    },
    {
        name : "Trainer",
        slug : "trainer",
    },
    {
        name : "Member",
        slug : "member"
    }
]

export async function seedRoles() {
    try {
        await connectDB();
       const allPermissions = await Permission.find({});
   
const rolePermissions = {
  admin: [
    // Dashboard
    "dashboard.view",

    // Members
    "members.view",
    "members.create",
    "members.update",
    "members.delete",

    // Users
    "users.view",
    "users.create",
    "users.update",
    "users.delete",

    // Trainers
    "trainers.view",
    "trainers.create",
    "trainers.update",
    "trainers.delete",

    // Memberships
    "memberships.view",
    "memberships.create",
    "memberships.update",
    "memberships.delete",

    // Settings
    "settings.view",
    "settings.update",

    // Roles
    "roles.view",
    "roles.create",
    "roles.update",
    "roles.delete",

        // Attendance
    "attendance.view",
    "attendance.create",
    "attendance.update",
    "attendance.delete",
  ],

  trainer: [
    "dashboard.view",
  ],

  member: [
    "dashboard.view",
  ],
};

 const roleData = roles.map((role)=>{
    const permissionIds = allPermissions
    .filter((permission)=>
    rolePermissions[role.slug].includes(permission.key))
    .map((permission)=> permission._id);

    return {
        ...role,
        permissions : permissionIds
    }
   })
   await Role.bulkWrite(
  roleData.map((role) => ({
    updateOne: {
      filter: { slug: role.slug },
      update: { $set: role },
      upsert: true,
    },
  }))
);
return {
  success: true,
  message: "Roles seeded successfully.",
};
}

    catch(error) {
        console.log("Role seeding error:", error);

        return {
            success : false,
            message : "Unable to seed roles.",
        }
    }
}