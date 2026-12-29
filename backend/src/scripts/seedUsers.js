import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import User from "../models/user.model.js";
import Resource from "../models/resource.model.js";
import Reservation from "../models/reservation.model.js";
import Loan from "../models/loan.model.js";

const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || "Campus123!";

const SEED_USERS = [
  {
    name: "Admin CampusReserve",
    email: "admin@campusreserve.fr",
    role: "admin",
    status: "active"
  },
  {
    name: "Manager CampusReserve",
    email: "manager@campusreserve.fr",
    role: "manager",
    status: "active"
  },
  {
    name: "Teacher CampusReserve",
    email: "teacher@campusreserve.fr",
    role: "teacher",
    status: "active"
  },
  {
    name: "Student CampusReserve",
    email: "student@campusreserve.fr",
    role: "student",
    status: "active"
  },
  {
    name: "Damien Catau",
    email: "damien.catau@edu.devinci.fr",
    role: "admin",
    status: "active"
  },
  {
    name: "Emilie Arrivé--Bannier",
    email: "emilie.arrive@edu.devinci.fr",
    role: "manager",
    status: "active"
  },
  {
    name: "Prof. Laurent Moreau",
    email: "prof.laurent@edu.devinci.fr",
    role: "teacher",
    status: "active"
  },
  {
    name: "Barthélemi Stoltz",
    email: "barthelemi.stoltz@edu.devinci.fr",
    role: "student",
    status: "active"
  },
  {
    name: "Baptiste Watier",
    email: "baptiste.watier@edu.devinci.fr",
    role: "student",
    status: "active"
  },
  {
    name: "Lucas Martin",
    email: "lucas.inactive@edu.devinci.fr",
    role: "student",
    status: "inactive"
  }
];

const SEED_RESOURCES = [
  {
    name: "Amphithéâtre A",
    category: "room",
    capacity: 150,
    location: "Bâtiment A",
    status: "available"
  },
  {
    name: "Salle TD 204",
    category: "room",
    capacity: 35,
    location: "Bâtiment B",
    status: "available"
  },
  {
    name: "Lab Innovation B12",
    category: "room",
    capacity: 20,
    location: "Bâtiment B",
    status: "available"
  },
  {
    name: "Salle de réunion C05",
    category: "room",
    capacity: 12,
    location: "Bâtiment C",
    status: "available"
  },
  {
    name: "Vidéoprojecteur HD-1",
    category: "equipment",
    capacity: 1,
    location: "Accueil matériel",
    status: "available"
  },
  {
    name: "Casque VR Meta Quest 3",
    category: "equipment",
    capacity: 1,
    location: "Lab Innovation",
    status: "available"
  },
  {
    name: "Kit Arduino & Capteurs",
    category: "equipment",
    capacity: 2,
    location: "Lab Électronique",
    status: "available"
  },
  {
    name: "Caméra Sony 4K",
    category: "equipment",
    capacity: 1,
    location: "Studio Média",
    status: "maintenance"
  }
];

const SEED_RESERVATIONS = [
  {
    key: "student-vr",
    userEmail: "student@campusreserve.fr",
    resourceName: "Casque VR Meta Quest 3",
    startTime: new Date("2027-01-05T09:00:00.000Z"),
    endTime: new Date("2027-01-05T12:00:00.000Z"),
    status: "confirmed"
  },
  {
    key: "student-room",
    userEmail: "student@campusreserve.fr",
    resourceName: "Salle de réunion C05",
    startTime: new Date("2027-01-07T14:00:00.000Z"),
    endTime: new Date("2027-01-07T16:00:00.000Z"),
    status: "pending"
  },
  {
    key: "teacher-amphi",
    userEmail: "teacher@campusreserve.fr",
    resourceName: "Amphithéâtre A",
    startTime: new Date("2027-01-06T08:30:00.000Z"),
    endTime: new Date("2027-01-06T10:30:00.000Z"),
    status: "confirmed"
  },
  {
    key: "teacher-projector",
    userEmail: "teacher@campusreserve.fr",
    resourceName: "Vidéoprojecteur HD-1",
    startTime: new Date("2027-01-08T10:00:00.000Z"),
    endTime: new Date("2027-01-08T12:00:00.000Z"),
    status: "pending"
  },
  {
    key: "barthelemi-arduino",
    userEmail: "barthelemi.stoltz@edu.devinci.fr",
    resourceName: "Kit Arduino & Capteurs",
    startTime: new Date("2026-12-20T09:00:00.000Z"),
    endTime: new Date("2026-12-20T17:00:00.000Z"),
    status: "confirmed"
  },
  {
    key: "baptiste-projector",
    userEmail: "baptiste.watier@edu.devinci.fr",
    resourceName: "Vidéoprojecteur HD-1",
    startTime: new Date("2026-12-22T13:00:00.000Z"),
    endTime: new Date("2026-12-22T16:00:00.000Z"),
    status: "confirmed"
  },
  {
    key: "laurent-td204",
    userEmail: "prof.laurent@edu.devinci.fr",
    resourceName: "Salle TD 204",
    startTime: new Date("2027-01-12T10:00:00.000Z"),
    endTime: new Date("2027-01-12T12:00:00.000Z"),
    status: "confirmed"
  },
  {
    key: "barthelemi-lab-cancelled",
    userEmail: "barthelemi.stoltz@edu.devinci.fr",
    resourceName: "Lab Innovation B12",
    startTime: new Date("2027-01-09T15:00:00.000Z"),
    endTime: new Date("2027-01-09T17:00:00.000Z"),
    status: "cancelled"
  }
];

const SEED_LOANS = [
  {
    reservationKey: "student-vr",
    managerEmail: "manager@campusreserve.fr",
    pickupTime: new Date("2027-01-05T09:05:00.000Z"),
    returnTime: null,
    condition: "intact",
    status: "checked_out"
  },
  {
    reservationKey: "barthelemi-arduino",
    managerEmail: "emilie.arrive@edu.devinci.fr",
    pickupTime: new Date("2026-12-20T09:10:00.000Z"),
    returnTime: new Date("2026-12-20T16:45:00.000Z"),
    condition: "intact",
    status: "returned"
  },
  {
    reservationKey: "baptiste-projector",
    managerEmail: "manager@campusreserve.fr",
    pickupTime: new Date("2026-12-22T13:05:00.000Z"),
    returnTime: null,
    condition: "intact",
    status: "overdue"
  },
  {
    reservationKey: "teacher-amphi",
    managerEmail: "emilie.arrive@edu.devinci.fr",
    pickupTime: new Date("2027-01-06T08:25:00.000Z"),
    returnTime: new Date("2027-01-06T10:35:00.000Z"),
    condition: "intact",
    status: "returned"
  }
];

async function seedDatabase() {
  await connectDB();
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const usersByEmail = new Map();
  for (const userData of SEED_USERS) {
    const doc = await User.findOneAndUpdate(
      { email: userData.email },
      {
        $set: {
          name: userData.name,
          role: userData.role,
          status: userData.status,
          passwordHash
        }
      },
      { upsert: true, returnDocument: "after", runValidators: true }
    );
    usersByEmail.set(doc.email, doc);
  }

  const resourcesByName = new Map();
  for (const resourceData of SEED_RESOURCES) {
    const doc = await Resource.findOneAndUpdate(
      { name: resourceData.name },
      { $set: resourceData },
      { upsert: true, returnDocument: "after", runValidators: true }
    );
    resourcesByName.set(doc.name, doc);
  }

  const reservationsByKey = new Map();
  for (const resData of SEED_RESERVATIONS) {
    const user = usersByEmail.get(resData.userEmail);
    const resource = resourcesByName.get(resData.resourceName);
    const doc = await Reservation.findOneAndUpdate(
      {
        userId: user._id,
        resourceId: resource._id,
        startTime: resData.startTime
      },
      {
        $set: {
          endTime: resData.endTime,
          status: resData.status
        }
      },
      { upsert: true, returnDocument: "after", runValidators: true }
    );
    reservationsByKey.set(resData.key, doc);
  }

  for (const loanData of SEED_LOANS) {
    const reservation = reservationsByKey.get(loanData.reservationKey);
    const manager = usersByEmail.get(loanData.managerEmail);
    await Loan.findOneAndUpdate(
      { reservationId: reservation._id },
      {
        $set: {
          managerId: manager._id,
          pickupTime: loanData.pickupTime,
          returnTime: loanData.returnTime,
          condition: loanData.condition,
          status: loanData.status
        }
      },
      { upsert: true, returnDocument: "after", runValidators: true }
    );
  }

  const [userCount, resourceCount, reservationCount, loanCount] = await Promise.all([
    User.countDocuments(),
    Resource.countDocuments(),
    Reservation.countDocuments(),
    Loan.countDocuments()
  ]);

  console.log(`Seed complete:`);
  console.log(`- Users: ${userCount} (${SEED_USERS.length} upserted)`);
  console.log(`- Resources: ${resourceCount} (${SEED_RESOURCES.length} upserted)`);
  console.log(`- Reservations: ${reservationCount} (${SEED_RESERVATIONS.length} upserted)`);
  console.log(`- Loans: ${loanCount} (${SEED_LOANS.length} upserted)`);
  console.log(`Demo password for seeded accounts: ${DEMO_PASSWORD}`);
}

seedDatabase()
  .catch((err) => {
    console.error("Failed to seed database:", err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
