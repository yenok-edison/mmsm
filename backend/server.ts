import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import cors from "cors";
dotenv.config();



async function testDB() {
  try {
    const conn = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });

    console.log("✅ DB Connected!");
  } catch (err) {
    console.error("❌ DB Error:", err);
  }
}

testDB();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});



const [rows]: any = await db.execute(
  "SELECT * FROM users WHERE role = 'super_admin'"
);


async function startServer() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  const PORT = 5000;

  // --- API ROUTES ---

  // Auth
  app.post("/api/login", async (req, res) => {
    const { email, password } = req.body;
    // const user = db.prepare("SELECT * FROM users WHERE email = ? AND password = ?").get(email, password) as any;
    const [rows]: any = await db.execute(
      "SELECT * FROM users WHERE email = ? AND password = ?",
      [email, password]
    );

    const user = rows[0];
    if (user) {
      res.json({
        id: user.id,
        email: user.email,
        role: user.role,
        institution_id: user.institution_id
      });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });


  // Institutions
  // app.get("/api/institutions", (req, res) => {
  //   const institutions = db.prepare("SELECT * FROM institutions").all();
  //   res.json(institutions);
  // });
  app.get("/api/institutions", async (req, res) => {
    try {
      const [institutions] = await db.execute(
        "SELECT * FROM institutions"
      );

      res.json(institutions);
    } catch (error) {
      console.error("Error fetching institutions:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  
  app.post("/api/institutions", async (req, res) => {
    try {
      const { name, branch, address, contact, email, adminEmail, adminPassword } = req.body;

      // Insert institution
      const [result]: any = await db.execute(
        "INSERT INTO institutions (name, branch, address, contact, email) VALUES (?, ?, ?, ?, ?)",
        [name, branch, address, contact, email]
      );

      const instId = result.insertId;

      // Create admin user for this institution
      await db.execute(
        "INSERT INTO users (email, password, role, institution_id) VALUES (?, ?, ?, ?)",
        [adminEmail, adminPassword, "inst_admin", instId]
      );

      res.json({ id: instId });

    } catch (error) {
      console.error("Error creating institution:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  
  app.patch("/api/institutions/:id", async (req, res) => {
    try {
      const { status, name, branch, address, contact, email } = req.body;
      const id = req.params.id;
      
      if (status !== undefined) {
      // if (status) {
        await db.execute(
          "UPDATE institutions SET status = ? WHERE id = ?",
          [status, id]
        );
      } else {
        await db.execute(
          "UPDATE institutions SET name = ?, branch = ?, address = ?, contact = ?, email = ? WHERE id = ?",
          [name, branch, address, contact, email, id]
        );
      }

      res.json({ success: true });

    } catch (error) {
      console.error("Error updating institution:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  
  app.delete("/api/institutions/:id", async (req, res) => {
    try {
      const { id } = req.params;

      // Delete users belonging to this institution
      await db.execute(
        "DELETE FROM users WHERE institution_id = ?",
        [id]
      );

      // Delete institution
      await db.execute(
        "DELETE FROM institutions WHERE id = ?",
        [id]
      );

      res.json({ success: true });

    } catch (error) {
      console.error("Error deleting institution:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Teachers
  
  app.get("/api/teachers", async (req, res) => {
    try {
      const { institution_id } = req.query;

      
      const [teachers] = await db.execute(`
        SELECT 
          t.*,

          COUNT(DISTINCT ts.id) AS total_slots,

          COUNT(DISTINCT sa.id) AS assigned_slots,

          (COUNT(DISTINCT ts.id) - COUNT(DISTINCT sa.id)) AS available_slots

        FROM teachers t

        LEFT JOIN teacher_slots ts 
          ON ts.teacher_id = t.id

        LEFT JOIN student_assignments sa 
          ON sa.slot_id = ts.id

        WHERE t.institution_id = ?

        GROUP BY t.id
      `,[institution_id]);

      res.json(teachers);

    } catch (error) {
      console.error("Error fetching teachers:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  
  app.post("/api/teachers", async (req, res) => {
    try {
      const { institution_id, name, mobile, instruments, level } = req.body;

      const [result]: any = await db.execute(
        "INSERT INTO teachers (institution_id, name, mobile, instruments, level) VALUES (?, ?, ?, ?, ?)",
        [
          institution_id,
          name,
          mobile,
          JSON.stringify(instruments),
          level || "Beginner"
        ]
      );

      res.json({ id: result.insertId });

    } catch (error) {
      console.error("Error creating teacher:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  
  app.put("/api/teachers/:id", async (req, res) => {
    try {
      const { name, mobile, instruments, level } = req.body;
      const id = req.params.id;

      await db.execute(
        "UPDATE teachers SET name = ?, mobile = ?, instruments = ?, level = ? WHERE id = ?",
        [
          name,
          mobile,
          JSON.stringify(instruments),
          level,
          id
        ]
      );

      res.json({ success: true });

    } catch (error) {
      console.error("Error updating teacher:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });


  app.delete("/api/teachers/:id", async (req, res) => {
    try {
      const teacherId = req.params.id;

      // Delete attendance linked to this teacher's slots
      await db.execute(
        `DELETE FROM attendance 
        WHERE slot_id IN (
          SELECT id FROM teacher_slots WHERE teacher_id = ?
        )`,
        [teacherId]
      );

      await db.execute(
        "DELETE FROM student_assignments WHERE teacher_id = ?",
        [teacherId]
      );

      await db.execute(
        "DELETE FROM teacher_slots WHERE teacher_id = ?",
        [teacherId]
      );

      await db.execute(
        "DELETE FROM teachers WHERE id = ?",
        [teacherId]
      );

      res.json({ success: true });

    } catch (error) {
      console.error("Error deleting teacher:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Teacher Slots
  app.get("/api/teachers/:id/slots", async (req, res) => {
    try {
      const teacherId = req.params.id;

      const [slots] = await db.execute(
        "SELECT * FROM teacher_slots WHERE teacher_id = ?",
        [teacherId]
      );

      res.json(slots);

    } catch (error) {
      console.error("Error fetching teacher slots:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/teachers/:id/slots", async (req, res) => {
    try {
      const teacherId = req.params.id;
      const { day_of_week, start_time, end_time } = req.body;

      const [result]: any = await db.execute(
        "INSERT INTO teacher_slots (teacher_id, day_of_week, start_time, end_time) VALUES (?, ?, ?, ?)",
        [teacherId, day_of_week, start_time, end_time]
      );

      res.json({ id: result.insertId });

    } catch (error) {
      console.error("Error creating teacher slot:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  //Category
  app.get("/api/categories", async (req, res) => {
    try {
      const [rows] = await db.execute("SELECT * FROM categories");
      res.json(rows);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/category-grades", async (req, res) => {
    try {
      const [rows] = await db.execute("SELECT * FROM category_grades");
      res.json(rows);
    } catch (error) {
      console.error("Error fetching grades:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Students

  app.get("/api/students", async (req, res) => {
    try {
      const { institution_id } = req.query;

      const [students]: any = await db.execute(
        `SELECT 
          s.*,

          c.category_name,
          cg.grade,

          sc.id as student_course_id,
          sc.category_grade_id,

          sa.teacher_id,
          sa.slot_id,
          t.name as teacher_name,
          ts.day_of_week,
          ts.start_time,

          COUNT(DISTINCT a.id) AS attended_classes,
          c.classes AS total_classes

        FROM students s

        -- ✅ FIXED: always pick correct course
        LEFT JOIN student_courses sc 
          ON sc.id = (
            SELECT sc2.id
            FROM student_courses sc2
            WHERE sc2.student_id = s.id
            ORDER BY 
              (sc2.status = 'active') DESC,
              sc2.id DESC
            LIMIT 1
          )

        LEFT JOIN categories c 
          ON COALESCE(sc.category_id, s.category_id) = c.id

        LEFT JOIN category_grades cg 
          ON COALESCE(sc.category_grade_id, s.category_grade_id) = cg.id

        LEFT JOIN student_assignments sa 
          ON sa.id = (
            SELECT sa2.id
            FROM student_assignments sa2
            WHERE sa2.student_id = s.id
            ORDER BY sa2.id DESC
            LIMIT 1
          )

        LEFT JOIN teachers t 
          ON sa.teacher_id = t.id

        LEFT JOIN teacher_slots ts 
          ON sa.slot_id = ts.id

        LEFT JOIN attendance a 
          ON a.student_course_id = sc.id 
          AND a.status = 'Present'

        WHERE s.institution_id = ?

        -- ✅ IMPORTANT FIX
        GROUP BY s.id, sc.id, cg.id, c.id`,
        [institution_id]
      );

      const data = students.map((s: any) => {
        const attended = s.attended_classes || 0;
        const total = s.total_classes || 0;

        return {
          ...s,
          progress: `${attended}/${total}`,
          progress_status:
            total === 0
              ? "Not Started"
              : attended >= total
              ? "Completed"
              : "In Progress"
        };
      });

      res.json(data);

    } catch (error) {
      console.error("Error fetching students:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  // app.get("/api/students", async (req, res) => {
  //   try {
  //     const { institution_id } = req.query;
    
  //     const [students]: any = await db.execute(
  //       `SELECT 
  //         s.*,
          
  //         c.category_name,
  //         cg.grade,

  //         sc.id as student_course_id,

  //         sa.teacher_id,
  //         sa.slot_id,
  //         t.name as teacher_name,
  //         ts.day_of_week,
  //         ts.start_time,

  //         COUNT(a.id) AS attended_classes,
  //         c.classes AS total_classes

  //       FROM students s

  //       -- latest course
  //       LEFT JOIN student_courses sc 
  //         ON sc.id = (
  //           SELECT sc2.id
  //           FROM student_courses sc2
  //           WHERE sc2.student_id = s.id
  //           ORDER BY 
  //             (sc2.status = 'active') DESC,  -- 🔥 prioritize active
  //             sc2.id DESC
  //           LIMIT 1
  //         )

  //       LEFT JOIN categories c 
  //         ON COALESCE(sc.category_id, s.category_id) = c.id

  //       LEFT JOIN category_grades cg 
  //         ON COALESCE(sc.category_grade_id, s.category_grade_id) = cg.id

  //       -- latest assignment
  //       LEFT JOIN student_assignments sa 
  //         ON sa.id = (
  //           SELECT sa2.id
  //           FROM student_assignments sa2
  //           WHERE sa2.student_id = s.id
  //           ORDER BY sa2.id DESC
  //           LIMIT 1
  //         )

  //       LEFT JOIN teachers t 
  //         ON sa.teacher_id = t.id

  //       LEFT JOIN teacher_slots ts 
  //         ON sa.slot_id = ts.id

  //       -- 🔥 attendance join
  //       LEFT JOIN attendance a 
  //         ON a.student_course_id = sc.id 
  //         AND a.status = 'Present'

  //       WHERE s.institution_id = ?

  //       GROUP BY s.id`,
  //       [institution_id]
  //     );

  //     const data = students.map((s: any) => {
  //       const attended = s.attended_classes || 0;
  //       const total = s.total_classes || 0;

  //       return {
  //         ...s,
  //         progress: `${attended}/${total}`,
  //         // progress_status:
  //         //   total > 0 && attended >= total ? "Completed" : "In Progress"
  //         progress_status:
  //           total === 0
  //             ? "Not Started"
  //             : attended >= total
  //             ? "Completed"
  //             : "In Progress"
  //       };
  //     });

  //     res.json(data); // ✅ IMPORTANT

  //     // res.json(students);

  //   } catch (error) {
  //     console.error("Error fetching students:", error);
  //     res.status(500).json({ error: "Internal server error" });
  //   }
  // });

  app.post("/api/students", async (req, res) => {
    const conn = await db.getConnection();

    try {
      const { 
        institution_id, name, mobile, instruments,
        category_id, category_grade_id,
        room_number, level, is_active
      } = req.body;

      const userId = req.body?.id || null;

      if (!institution_id || !name || !mobile) {
        return res.status(400).json({
          error: "institution_id, name and mobile are required"
        });
      }

      if (!category_id || !category_grade_id) {
        return res.status(400).json({
          error: "Category and Grade are required"
        });
      }

      await conn.beginTransaction();

      const [result]: any = await conn.execute(
        `INSERT INTO students 
        (
          institution_id, name, mobile, instruments,
          category_id, category_grade_id, room_number,
          level, is_active, created_by, updated_by
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          institution_id,
          name,
          mobile,
          instruments,
          category_id,
          category_grade_id,
          room_number,
          level ?? "Beginner",
          is_active ?? 1,
          userId,
          userId
        ]
      );

      const studentId = result.insertId;

      await conn.execute(
        `INSERT INTO student_courses 
        (student_id, category_id, category_grade_id, status)
        VALUES (?, ?, ?, 'active')`,
        [studentId, category_id, category_grade_id]
      );

      await conn.commit();

      res.json({
        message: "Student created successfully",
        id: studentId
      });

    } catch (error) {
      await conn.rollback();
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      conn.release();
    }
  });

  app.post("/api/student-course/upgrade", async (req, res) => {
    const conn = await db.getConnection();

    try {
      const { student_id, category_id, category_grade_id } = req.body;

      const month = new Date().getMonth() + 1;
      const year = new Date().getFullYear();

      await conn.beginTransaction();

      // ✅ 1. Complete old course
      await conn.execute(
        `UPDATE student_courses 
        SET status = 'completed'
        WHERE student_id = ? 
        AND category_id = ? 
        AND status = 'active'`,
        [student_id, category_id]
      );

      // ✅ 2. Insert new course
      const [courseResult]: any = await conn.execute(
        `INSERT INTO student_courses 
        (student_id, category_id, category_grade_id, status)
        VALUES (?, ?, ?, 'active')`,
        [student_id, category_id, category_grade_id]
      );

      // ✅ 3. Get fee from grade
      const [feeRows]: any = await conn.execute(
        `SELECT price FROM category_grades WHERE id = ?`,
        [category_grade_id]
      );

      const fee_amount = feeRows[0]?.price || 0;

      
      // ✅ 4. Create payment
      await conn.execute(
        `INSERT INTO payments 
        (student_id, month, year, fee_amount, paid_amount, status, instalment_amount, payment_date, category_grade_id)
        VALUES (?, ?, ?, ?, 0, 'Unpaid', ?, NOW(), ?)`,
        [
          student_id,
          month,
          year,
          fee_amount,
          0,
          category_grade_id
        ]
      );

      await conn.commit();

      res.json({ success: true });

    } catch (err) {
      await conn.rollback();
      console.error("Upgrade error:", err);
      res.status(500).json({ error: "Internal error" });
    } finally {
      conn.release();
    }
  });


  app.put("/api/students/:id", async (req, res) => {
    try {
      const { name, mobile, instruments, category_id, category_grade_id, room_number, level, is_active } = req.body;
      const id = req.params.id;

      const gradeId = category_grade_id || null;

      await db.execute(
        `UPDATE students 
        SET name = ?, mobile = ?, instruments = ?, category_id = ?, category_grade_id = ?, room_number = ?, level = ?, is_active = ?
        WHERE id = ?`,
        [name, mobile, instruments, category_id, gradeId, room_number, level, is_active, id]
      );

      res.json({ success: true });

    } catch (error) {
      console.error("Error updating student:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  
  app.delete("/api/students/:id", async (req, res) => {
    const conn = await db.getConnection();

    try {
      const id = req.params.id;

      await conn.beginTransaction();

      // ✅ 1. Delete attendance using student_course_id
      await conn.execute(
        `DELETE FROM attendance 
        WHERE student_course_id IN (
          SELECT id FROM student_courses WHERE student_id = ?
        )`,
        [id]
      );

      // ✅ 2. Delete student_courses
      await conn.execute(
        `DELETE FROM student_courses WHERE student_id = ?`,
        [id]
      );

      // ✅ 3. Delete student_assignments
      await conn.execute(
        `DELETE FROM student_assignments WHERE student_id = ?`,
        [id]
      );

      // ✅ 4. Delete payments
      await conn.execute(
        `DELETE FROM payments WHERE student_id = ?`,
        [id]
      );

      // ✅ 5. Delete student
      await conn.execute(
        `DELETE FROM students WHERE id = ?`,
        [id]
      );

      await conn.commit();

      res.json({ success: true });

    } catch (error) {
      await conn.rollback();
      console.error("Error deleting student:", error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      conn.release();
    }
  });

  app.patch("/api/students/:id/status", async (req, res) => {
    try {
      const { id } = req.params;
      const { is_active } = req.body;

      await db.execute(
        `UPDATE students SET is_active = ? WHERE id = ?`,
        [is_active, id]
      );

      res.json({ success: true });

    } catch (err) {
      console.error("Error updating status:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  
  app.patch("/api/students/:id/grade", async (req, res) => {
    try {
      const { id } = req.params;
      const { category_grade_id } = req.body;

      await db.execute(
        "UPDATE students SET category_grade_id = ? WHERE id = ?",
        [category_grade_id, id]
      );

      res.json({ success: true });

    } catch (error) {
      console.error("Error updating grade:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  
  app.post("/api/assignments", async (req, res) => {
    const connection = await db.getConnection();

    try {
      const { student_id, teacher_id, slot_id } = req.body;

      // ✅ 0. Validation
      if (!student_id || !teacher_id || !slot_id) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      await connection.beginTransaction();

      // ✅ 1. Get student with capacity (LOCK)
      const [studentRows]: any = await connection.execute(
        `SELECT s.*, cg.capacity
        FROM students s
        LEFT JOIN category_grades cg ON s.category_grade_id = cg.id
        WHERE s.id = ?
        FOR UPDATE`,
        [student_id]
      );

      const student = studentRows[0];

      if (!student) {
        await connection.rollback();
        return res.status(404).json({ error: "Student not found" });
      }

      // ✅ 2. Check existing assignment
      const [existingAssignment]: any = await connection.execute(
        `SELECT * FROM student_assignments WHERE student_id = ? FOR UPDATE`,
        [student_id]
      );

      if (
        existingAssignment.length > 0 &&
        existingAssignment[0].teacher_id === teacher_id &&
        existingAssignment[0].slot_id === slot_id
      ) {
        await connection.rollback();
        return res.status(400).json({
          error: "Student already assigned to this slot",
        });
      }

      // ✅ 3. Get current slot assignments WITH capacity (LOCK)
      const [currentAssignments]: any = await connection.execute(
        `SELECT sa.*, s.instruments, cg.capacity
        FROM student_assignments sa
        JOIN students s ON sa.student_id = s.id
        LEFT JOIN category_grades cg ON s.category_grade_id = cg.id
        WHERE sa.teacher_id = ? AND sa.slot_id = ?
        FOR UPDATE`,
        [teacher_id, slot_id]
      );

      // ✅ 4. Instrument Check
      if (currentAssignments.length > 0) {
        const existingInstrument = currentAssignments[0].instruments;

        if (existingInstrument !== student.instruments) {
          await connection.rollback();
          return res.status(400).json({
            error: `Slot is reserved for ${existingInstrument}. You cannot assign ${student.instruments} to this slot.`,
          });
        }
      }

      // ✅ 5. Capacity Logic (DB driven 🔥)
      let maxCapacity = student.capacity || 3;

      for (const assignment of currentAssignments) {
        const cap = assignment.capacity || 3;
        if (cap < maxCapacity) {
          maxCapacity = cap;
        }
      }

      console.log("Final maxCapacity:", maxCapacity);
      console.log("Current count:", currentAssignments.length);

      if (currentAssignments.length >= maxCapacity) {
        await connection.rollback();
        return res.status(400).json({ error: "Slot is full" });
      }

      // ✅ 6. Remove previous assignment (if exists)
      if (existingAssignment.length > 0) {
        await connection.execute(
          `DELETE FROM student_assignments WHERE student_id = ?`,
          [student_id]
        );
      }

      // ✅ 7. Insert new assignment
      const [result]: any = await connection.execute(
        `INSERT INTO student_assignments (student_id, teacher_id, slot_id)
        VALUES (?, ?, ?)`,
        [student_id, teacher_id, slot_id]
      );

      await connection.commit();

      res.json({
        message: "Assignment successful",
        id: result.insertId,
      });

    } catch (error) {
      await connection.rollback();
      console.error("Transaction failed:", error);

      res.status(500).json({ error: "Internal server error" });
    } finally {
      connection.release();
    }
  });


  // Attendance
  
    app.get("/api/attendance", async (req, res) => {
      try {
        const { institution_id, date } = req.query;
  
        const dayOfWeek = new Intl.DateTimeFormat("en-US", {
          weekday: "long",
        }).format(new Date(date as string));
        
        const [students]: any = await db.execute(
          `SELECT 
          sc.id AS student_course_id,
          s.id AS student_id,
          s.name AS student_name,
          ts.id AS slot_id,
          ts.start_time,
          ts.end_time,
          a.status,
          
          c.classes AS total_classes,
          COUNT(DISTINCT CASE WHEN a2.status = 'Present' THEN a2.id END) AS attended_classes
          
          FROM student_courses sc
          JOIN students s ON sc.student_id = s.id
          
          LEFT JOIN student_assignments sa ON s.id = sa.student_id
          LEFT JOIN teacher_slots ts ON sa.slot_id = ts.id
          
        JOIN categories c ON sc.category_id = c.id
        
        LEFT JOIN attendance a 
        ON a.student_course_id = sc.id 
        AND a.date = ? 
        AND a.slot_id = ts.id
        
        LEFT JOIN attendance a2 
        ON a2.student_course_id = sc.id
        
        WHERE s.institution_id = ? 
        AND LOWER(ts.day_of_week) = LOWER(?)
        AND sc.status = 'active'
        
        GROUP BY sc.id, ts.id`,
        [date, institution_id, dayOfWeek]
      );

      res.json(students);
      
    } catch (error) {
      console.error("Error fetching attendance:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  
 
  app.post("/api/attendance", async (req, res) => {
    try {
      const { student_course_id, date, slot_id, status } = req.body;

      console.log({
        student_course_id,
        date,
        slot_id,
        status
      });

      // ✅ Validation (VERY IMPORTANT)
      if (!student_course_id || !date || !slot_id || !status) {
        return res.status(400).json({
          error: "Missing required fields"
        });
      }

      await db.execute(
        `INSERT INTO attendance (student_course_id, date, slot_id, status)
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE status = VALUES(status)`,
        [student_course_id, date, slot_id, status]
      );

      res.json({ success: true });

    } catch (error) {
      console.error("Error saving attendance:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Promote Student ------------------------------

  app.get("/api/student-progress", async (req, res) => {
    try {
      const [rows]: any = await db.execute(`
        SELECT 
          sc.id AS student_course_id,
          s.id AS student_id,
          s.name,
          c.classes AS total_classes,
          COUNT(CASE WHEN a.status = 'present' THEN 1 END) AS attended_classes
        FROM student_courses sc
        JOIN students s ON sc.student_id = s.id
        JOIN categories c ON sc.category_id = c.id
        LEFT JOIN attendance a ON a.student_course_id = sc.id
        WHERE sc.status = 'active'
        GROUP BY sc.id
      `);

      const data = rows.map((r: any) => {
        const progress = `${r.attended_classes}/${r.total_classes}`;
        const status =
          r.attended_classes >= r.total_classes
            ? "Completed"
            : "In Progress";

        return { ...r, progress, progress_status: status };
      });

      res.json(data);

    } catch (err) {
      res.status(500).json({ error: err });
    }
  });

  app.post("/api/promote-student", async (req, res) => {
    try {
      const { student_course_id, next_grade_id } = req.body;

      // 1. complete current course
      await db.execute(
        `UPDATE student_courses 
        SET status='completed', end_date=NOW() 
        WHERE id=?`,
        [student_course_id]
      );

      // 2. get student + category
      const [[course]]: any = await db.execute(
        `SELECT student_id, category_id 
        FROM student_courses WHERE id=?`,
        [student_course_id]
      );

      // 3. create new course
      await db.execute(
        `INSERT INTO student_courses 
        (student_id, category_id, category_grade_id)
        VALUES (?, ?, ?)`,
        [course.student_id, course.category_id, next_grade_id]
      );

      res.json({ success: true });

    } catch (err) {
      res.status(500).json({ error: err });
    }
  });

  // Payments
  
  app.get("/api/fees", async (req, res) => {
    try {
      const [rows] = await db.execute(
        "SELECT id, fee_types, percentage FROM fees_details ORDER BY fee_types ASC"
      );
      res.json(rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to fetch fees" });
    }
  });

  
  app.get("/api/payments", async (req, res) => {
    try {
      const { institution_id, month, year } = req.query;

      const [students] = await db.execute(
        `SELECT 
          s.id AS student_id,
          s.name AS student_name,

          c.category_name,
          cg.grade,

          -- 🔥 Original fee
          cg.price AS fee_amount,

          fd.percentage,

          -- 🔥 Payable after discount
          CASE 
            WHEN fd.percentage > 0 
            THEN cg.price - (cg.price * fd.percentage / 100)
            ELSE cg.price
          END AS payable_amount,

          p.id AS payment_id,

          -- 🔥 Due amount
          ROUND(
            COALESCE(p.paid_amount,
              CASE 
                WHEN fd.percentage > 0 
                THEN cg.price - (cg.price * fd.percentage / 100)
                ELSE cg.price
              END
            ), 2
          ) AS paid_amount,

          -- 🔥 Correct status
          CASE
            WHEN COALESCE(p.paid_amount,
              CASE 
                WHEN fd.percentage > 0 
                THEN cg.price - (cg.price * fd.percentage / 100)
                ELSE cg.price
              END
            ) = 0
            AND p.payment_methods IS NOT NULL
            THEN 'Paid'

            WHEN COALESCE(p.paid_amount,
              CASE 
                WHEN fd.percentage > 0 
                THEN cg.price - (cg.price * fd.percentage / 100)
                ELSE cg.price
              END
            ) <
            CASE 
              WHEN fd.percentage > 0 
              THEN cg.price - (cg.price * fd.percentage / 100)
              ELSE cg.price
            END
            AND p.payment_methods IS NOT NULL
            THEN 'Partially Paid'

            ELSE 'Unpaid'
          END AS status,

          p.payment_date,
          p.mode,
          p.instalment_amount,
          p.payment_methods

        FROM students s

        LEFT JOIN categories c 
          ON s.category_id = c.id

        LEFT JOIN student_courses sc 
          ON sc.student_id = s.id 
          AND sc.status = 'active'

        LEFT JOIN payments p 
          ON s.id = p.student_id 
          AND p.month = ? 
          AND p.year = ?

        LEFT JOIN category_grades cg 
          ON cg.id = COALESCE(p.category_grade_id, sc.category_grade_id)

        -- 🔥 FIXED
        LEFT JOIN fees_details fd 
          ON fd.id = COALESCE(p.payment_methods, 3)

        WHERE s.institution_id = ?`,
        [month, year, institution_id]
      );
      res.json(students);
      
    } catch (error) {
      console.error("Error fetching payments:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // app.post("/api/payments", async (req, res) => {
  //   try {
  //     const {
  //       student_id,
  //       month,
  //       year,
  //       fee_amount,
  //       instalment_amount,
  //       payment_date,
  //       mode,
  //       payment_methods,
  //       category_grade_id
  //     } = req.body;

  //     await db.execute(
  //       `INSERT INTO payments 
  //       (student_id, month, year, fee_amount, paid_amount, status, payment_date, mode, payment_methods, instalment_amount, category_grade_id)
  //       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  //       [
  //         student_id,
  //         month,
  //         year,
  //         fee_amount,                  // total fee (18000)
  //         instalment_amount,           // first payment (5700)
  //         instalment_amount >= fee_amount ? "Paid" : "Partially Paid",
  //         payment_date,
  //         mode,
  //         payment_methods,
  //         instalment_amount,
  //         category_grade_id
  //       ]
  //     );

  //     res.json({ success: true });

  //   } catch (error) {
  //     console.error(error);
  //     res.status(500).json({ error: "Internal server error" });
  //   }
  // });

  app.patch("/api/payments", async (req, res) => {
    try {
      const {
        student_id,
        month,
        year,
        instalment_amount,
        payment_date,
        mode,
        payment_methods,
        fee_amount
      } = req.body;

      const safeMode = mode ?? null;
      const safeDate = payment_date ?? null;
      const safePaymentMethod = payment_methods ?? null;

      // ✅ 1. Get active course grade
      const [courseRows]: any = await db.execute(
        `SELECT category_grade_id 
        FROM student_courses 
        WHERE student_id = ? AND status = 'active'
        LIMIT 1`,
        [student_id]
      );

      const category_grade_id = courseRows[0]?.category_grade_id ?? null;

      // ✅ 2. Get payment method
      const [method]: any = await db.execute(
        `SELECT fee_types, percentage FROM fees_details WHERE id = ?`,
        [payment_methods]
      );

      const feeType = method[0]?.fee_types || "";
      const percentage = Number(method[0]?.percentage || 0);

      // ✅ 3. Apply discount ONLY first time
      let discounted_fee = Number(fee_amount);
      if (percentage > 0) {
        discounted_fee = discounted_fee - (discounted_fee * percentage / 100);
      }

      // ✅ 4. Check if record exists for this month
      const [rows]: any = await db.execute(
        `SELECT * FROM payments 
        WHERE student_id = ? AND month = ? AND year = ? 
        LIMIT 1`,
        [student_id, month, year]
      );

      let total_fee;
      let previous_due;

      if (rows.length > 0) {
        // 🔁 UPDATE EXISTING
        total_fee = Number(rows[0].fee_amount);
        previous_due = Number(rows[0].paid_amount);

      } else {
        // 🆕 FIRST INSERT
        total_fee = discounted_fee;
        previous_due = total_fee;
      }

      let current_instalment = Number(instalment_amount);

      // ✅ Full Fee → pay all
      if (feeType === "Full Fee") {
        current_instalment = previous_due;
      }

      // ✅ Calculate new due
      let new_due = previous_due - current_instalment;
      if (new_due < 0) new_due = 0;

      // ✅ Status
      let status = "Unpaid";
      if (new_due === 0) status = "Paid";
      else if (new_due < total_fee) status = "Partially Paid";

      // =========================
      // 🔥 MAIN LOGIC
      // =========================
      if (rows.length > 0) {
        // ✅ UPDATE (NO NEW RECORD)
        await db.execute(
          `UPDATE payments SET
            paid_amount = ?,
            status = ?,
            payment_date = ?,
            mode = ?,
            payment_methods = ?,
            instalment_amount = ?
          WHERE id = ?`,
          [
            new_due,
            status,
            safeDate,
            safeMode,
            safePaymentMethod,
            current_instalment,
            rows[0].id
          ]
        );

      } else {
        // ✅ INSERT ONLY FIRST TIME
        await db.execute(
          `INSERT INTO payments 
          (student_id, month, year, fee_amount, paid_amount, status, payment_date, mode, payment_methods, instalment_amount, category_grade_id)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            student_id,
            month,
            year,
            total_fee,
            new_due,
            status,
            safeDate,
            safeMode,
            safePaymentMethod,
            current_instalment,
            category_grade_id
          ]
        );
      }

      res.json({ success: true });

    } catch (error) {
      console.error("PATCH payment error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  // app.patch("/api/payments", async (req, res) => {
  //   try {
  //     const {
  //       student_id,
  //       month,
  //       year,
  //       instalment_amount,
  //       payment_date,
  //       mode,
  //       payment_methods,
  //       fee_amount
  //     } = req.body;

  //     // 🧠 Safety values
  //     const safeMode = mode ?? null;
  //     const safeDate = payment_date ?? null;
  //     const safePaymentMethod = payment_methods ?? null;

  //     // ✅ 1. Get active course grade
  //     const [courseRows]: any = await db.execute(
  //       `SELECT category_grade_id 
  //       FROM student_courses 
  //       WHERE student_id = ? AND status = 'active'
  //       LIMIT 1`,
  //       [student_id]
  //     );

  //     const category_grade_id = courseRows[0]?.category_grade_id ?? null;

  //     // ✅ 2. Get payment method (type + discount)
  //     const [method]: any = await db.execute(
  //       `SELECT fee_types, percentage FROM fees_details WHERE id = ?`,
  //       [payment_methods]
  //     );

  //     const feeType = method[0]?.fee_types || "";
  //     const percentage = Number(method[0]?.percentage || 0);

  //     // ✅ 3. Apply discount ONLY for first payment
  //     let discounted_fee = Number(fee_amount);

  //     if (percentage > 0) {
  //       discounted_fee = discounted_fee - (discounted_fee * percentage / 100);
  //     }

  //     // ✅ 4. Get previous payment
  //     const [prevRows]: any = await db.execute(
  //       `SELECT * FROM payments 
  //       WHERE student_id = ? 
  //       ORDER BY year DESC, month DESC, id DESC 
  //       LIMIT 1`,
  //       [student_id]
  //     );

  //     let total_fee;
  //     let previous_due;

  //     if (prevRows.length > 0) {
  //       // 🔁 Continue existing payment
  //       total_fee = Number(prevRows[0].fee_amount);
  //       previous_due = Number(prevRows[0].paid_amount);

  //       // 🚫 Prevent changing payment method mid-way
  //       if (prevRows[0].payment_methods !== payment_methods) {
  //         return res.status(400).json({
  //           error: "Cannot change payment method after starting payment"
  //         });
  //       }

  //     } else {
  //       // 🆕 First payment
  //       total_fee = discounted_fee;
  //       previous_due = total_fee;
  //     }

  //     let current_instalment = Number(instalment_amount);

  //     // ✅ 5. FULL FEE special case
  //     if (feeType === "Full Fee") {
  //       current_instalment = previous_due; // pay everything
  //     }

  //     // ✅ 6. Calculate new due
  //     let new_due = previous_due - current_instalment;
  //     if (new_due < 0) new_due = 0;

  //     // ✅ 7. Status
  //     let status = "Unpaid";
  //     if (new_due === 0) status = "Paid";
  //     else if (new_due < total_fee) status = "Partially Paid";

  //     // 🧪 Debug (optional)
  //     console.log({
  //       student_id,
  //       feeType,
  //       total_fee,
  //       previous_due,
  //       current_instalment,
  //       new_due,
  //       status,
  //       category_grade_id
  //     });

  //     // ✅ 8. Insert new month record
  //     await db.execute(
  //       `INSERT INTO payments 
  //       (student_id, month, year, fee_amount, paid_amount, status, payment_date, mode, payment_methods, instalment_amount, category_grade_id)
  //       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  //       [
  //         student_id,
  //         month,
  //         year,
  //         total_fee,           // always same across months
  //         new_due,             // this is due
  //         status,
  //         safeDate,
  //         safeMode,
  //         safePaymentMethod,
  //         current_instalment,  // actual paid now
  //         category_grade_id
  //       ]
  //     );

  //     res.json({ success: true });

  //   } catch (error) {
  //     console.error("PATCH payment error:", error);
  //     res.status(500).json({ error: "Internal server error" });
  //   }
  // });

  // Enquiries
  
  app.get("/api/enquiries", async (req, res) => {
    try {
      const { institution_id } = req.query;

      const [rows] = await db.execute(`
        SELECT 
          e.*,
          c.category_name,
          s.staff_name
        FROM enquiries e
        LEFT JOIN categories c ON e.category_id = c.id
        LEFT JOIN staffs s ON e.staff_id = s.id
        WHERE e.institution_id = ?
        ORDER BY e.id DESC
      `, [institution_id]);

      res.json(rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  
  app.post("/api/enquiries", async (req, res) => {
    try {
      const {
        institution_id,
        name,
        contact,
        age,
        profession,
        instrument,
        source,
        date,
        category_id,
        staff_id,
        status,
        remarks
      } = req.body;

      const [result]: any = await db.execute(
        `INSERT INTO enquiries 
        (
          institution_id,
          name,
          contact,
          age,
          profession,
          instrument,
          source,
          date,
          category_id,
          staff_id,
          status,
          remarks
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          institution_id,
          name,
          contact,
          age || null,
          profession || null,
          instrument,
          source || "Direct Walk-in",
          date,
          category_id || null,
          staff_id || null,
          status || "Follow-up",
          remarks
        ]
      );

      res.json({ id: result.insertId });

    } catch (error) {
      console.error("Error creating enquiry:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  
  app.put("/api/enquiries/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const {
        name,
        contact,
        age,
        profession,
        instrument,
        source,
        date,
        category_id,
        staff_id,
        status,
        remarks
      } = req.body;

      await db.execute(
        `UPDATE enquiries SET
          name = ?, contact = ?, age = ?, profession = ?,
          instrument = ?, source = ?, date = ?,
          category_id = ?, staff_id = ?, status = ?, remarks = ?
        WHERE id = ?`,
        [
          name,
          contact,
          age,
          profession,
          instrument,
          source,
          date,
          category_id,
          staff_id,
          status,
          remarks,
          id
        ]
      );

      res.json({ message: "Updated successfully" });

    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/enquiries/:id", async (req, res) => {
    try {
      const { id } = req.params;

      await db.execute(
        `DELETE FROM enquiries WHERE id = ?`,
        [id]
      );

      res.json({ success: true });

    } catch (error) {
      console.error("Error deleting enquiry:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/staffs", async (req, res) => {
    try {
      const { institution_id } = req.query;

      let query = `
        SELECT *
        FROM staffs
        WHERE status = 1
      `;

      const params: any[] = [];

      if (institution_id) {
        query += " AND institute_id = ?";
        params.push(institution_id);
      }

      query += " ORDER BY id DESC";

      const [rows] = await db.execute(query, params);

      res.json(rows);
    } catch (error) {
      console.error("Error fetching staffs:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Dashboard Stats
  app.get("/api/stats/super", async (req, res) => {
    try {
      // 1️⃣ Get total institutions
      const [totalInstRows]: any = await db.execute(
        `SELECT COUNT(*) as count FROM institutions`
      );

      // 2️⃣ Get total students
      const [totalStudentsRows]: any = await db.execute(
        `SELECT COUNT(*) as count FROM students`
      );

      // 3️⃣ Get active institutions
      const [activeInstRows]: any = await db.execute(
        `SELECT COUNT(*) as count 
        FROM institutions 
        WHERE status = 'Active'`
      );

      // 4️⃣ Get pending payments per institution
      const [instStats] = await db.execute(
        `SELECT 
            i.id, 
            i.name,
            COALESCE(SUM(
              CASE 
                WHEN p.status != 'Paid' 
                THEN (p.fee_amount - p.paid_amount) 
                ELSE 0 
              END
            ), 0) as pending_payments
        FROM institutions i
        LEFT JOIN students s ON s.institution_id = i.id
        LEFT JOIN payments p ON p.student_id = s.id
        GROUP BY i.id, i.name`
      );

      const totalInstitutions = totalInstRows[0].count;
      const totalStudents = totalStudentsRows[0].count;
      const activeInstitutions = activeInstRows[0].count;

      res.json({
        totalInstitutions,
        totalStudents,
        activeInstitutions,
        inactiveInstitutions: totalInstitutions - activeInstitutions,
        institutionStats: instStats
      });

    } catch (error) {
      console.error("Error fetching super stats:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/stats/inst/:id", async (req, res) => {
    try {
      const instId = req.params.id;

      // 1️⃣ Total Students
      const [totalStudentsRows]: any = await db.execute(
        `SELECT COUNT(*) as count 
        FROM students 
        WHERE institution_id = ?`,
        [instId]
      );

      // 2️⃣ Active Students
      const [activeStudentsRows]: any = await db.execute(
        `SELECT COUNT(*) as count 
        FROM students 
        WHERE institution_id = ? 
        AND is_active = 1`,
        [instId]
      );

      // 3️⃣ Total Teachers
      const [totalTeachersRows]: any = await db.execute(
        `SELECT COUNT(*) as count 
        FROM teachers 
        WHERE institution_id = ?`,
        [instId]
      );

      // 4️⃣ Pending Payments
      const [pendingPaymentsRows]: any = await db.execute(
        `SELECT COALESCE(SUM(
            CASE 
              WHEN p.status != 'Paid' 
              THEN (p.fee_amount - p.paid_amount)
              ELSE 0 
            END
          ), 0) as total
        FROM payments p
        JOIN students s ON p.student_id = s.id
        WHERE s.institution_id = ?`,
        [instId]
      );

      res.json({
        totalStudents: totalStudentsRows[0].count,
        activeStudents: activeStudentsRows[0].count,
        totalTeachers: totalTeachersRows[0].count,
        pendingPayments: pendingPaymentsRows[0].total
      });

    } catch (error) {
      console.error("Error fetching institution stats:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
