import connectDB from "@/lib/db";
import Permission from "@/models/Permission";


const permissions = [
  // Dashboard
  {
    name: "View Dashboard",
    key: "dashboard.view",
    module: "dashboard",
  },

  // Members
  {
    name: "View Members",
    key: "members.view",
    module: "members",
  },
  {
    name: "Create Members",
    key: "members.create",
    module: "members",
  },
  {
    name: "Update Members",
    key: "members.update",
    module: "members",
  },
  {
    name: "Delete Members",
    key: "members.delete",
    module: "members",
  },

  // Users
  {
    name: "View Users",
    key: "users.view",
    module: "users",
  },
  {
    name: "Create Users",
    key: "users.create",
    module: "users",
  },
  {
    name: "Update Users",
    key: "users.update",
    module: "users",
  },
  {
    name: "Delete Users",
    key: "users.delete",
    module: "users",
  },

  // Trainers
  {
    name: "View Trainers",
    key: "trainers.view",
    module: "trainers",
  },
  {
    name: "Create Trainers",
    key: "trainers.create",
    module: "trainers",
  },
  {
    name: "Update Trainers",
    key: "trainers.update",
    module: "trainers",
  },
  {
    name: "Delete Trainers",
    key: "trainers.delete",
    module: "trainers",
  },

  // Memberships
  {
    name: "View Memberships",
    key: "memberships.view",
    module: "memberships",
  },
  {
    name: "Create Memberships",
    key: "memberships.create",
    module: "memberships",
  },
  {
    name: "Update Memberships",
    key: "memberships.update",
    module: "memberships",
  },
  {
    name: "Delete Memberships",
    key: "memberships.delete",
    module: "memberships",
  },

  // Settings
  {
    name: "View Settings",
    key: "settings.view",
    module: "settings",
  },
  {
    name: "Update Settings",
    key: "settings.update",
    module: "settings",
  },

  // Roles
  {
    name: "View Roles",
    key: "roles.view",
    module: "roles",
  },
  {
    name: "Create Roles",
    key: "roles.create",
    module: "roles",
  },
  {
    name: "Update Roles",
    key: "roles.update",
    module: "roles",
  },
  {
    name: "Delete Roles",
    key: "roles.delete",
    module: "roles",
  },
  {
    name : "View Attendance",
    key : "attendance.view",
    module : "attendance"
  },
  {
    name : "Create Attendance",
    key : "attendance.create",
    module : "attendance"
  },
  {
    name : "Update Attendance",
    key : "attendance.update",
    module : "attendance"
  },
  {
    name : "Delete Attendance",
    key : "attendance.delete",
    module : "attendance"
  },
    // Workout Plans
  {
    name: "View Workout Plans",
    key: "workoutPlans.view",
    module: "workoutPlans",
  },
  {
    name: "Create Workout Plans",
    key: "workoutPlans.create",
    module: "workoutPlans",
  },
  {
    name: "Update Workout Plans",
    key: "workoutPlans.update",
    module: "workoutPlans",
  },
  {
    name: "Delete Workout Plans",
    key: "workoutPlans.delete",
    module: "workoutPlans",
  },

  // Diet Plans
  {
    name: "View Diet Plans",
    key: "dietPlans.view",
    module: "dietPlans",
  },
  {
    name: "Create Diet Plans",
    key: "dietPlans.create",
    module: "dietPlans",
  },
  {
    name: "Update Diet Plans",
    key: "dietPlans.update",
    module: "dietPlans",
  },
  {
    name: "Delete Diet Plans",
    key: "dietPlans.delete",
    module: "dietPlans",
  },
   // Progress Tracking
{
  name: "View Progress",
  key: "progress.view",
  module: "progress",
},
// Reports & Analytics
{
  name: "View Reports",
  key: "reports.view",
  module: "reports",
},
{
  name: "Create Progress",
  key: "progress.create",
  module: "progress",
},
{
  name: "Update Progress",
  key: "progress.update",
  module: "progress",
},
{
  name: "Delete Progress",
  key: "progress.delete",
  module: "progress",
},
  // Contact Management
  {
    name: "View Contact Messages",
    key: "contacts.view",
    module: "contacts",
  },
  {
    name: "Update Contact Messages",
    key: "contacts.update",
    module: "contacts",
  },
  {
    name: "Delete Contact Messages",
    key: "contacts.delete",
    module: "contacts",
  },

 
  // Franchise Locations
  {
    name: "View Franchise Locations",
    key: "franchises.view",
    module: "franchises",
  },
  {
    name: "Create Franchise Locations",
    key: "franchises.create",
    module: "franchises",
  },
  {
    name: "Update Franchise Locations",
    key: "franchises.update",
    module: "franchises",
  },
  {
    name: "Delete Franchise Locations",
    key: "franchises.delete",
    module: "franchises",
  },

];


export async function seedPermissions() {
  try {
    await connectDB();

    await Permission.bulkWrite(
      permissions.map((permission) => ({
        updateOne: {
          filter: { key: permission.key },
          update: { $set: permission },
          upsert: true,
        },
      }))
    );

    return {
      success: true,
      message: "Permissions seeded successfully.",
    };
  } catch (error) {
    console.error("Permission seeding error:", error);

    return {
      success: false,
      message: "Unable to seed permissions.",
    };
  }
}


