import express from "express";
import fs from "fs";

const app = express();
app.use(express.json());


function readDB() {
    const data = fs.readFileSync("./db.json", "utf-8");
    return JSON.parse(data);
}

function writeDB(data) {
    fs.writeFileSync("./db.json", JSON.stringify(data, null, 2));
}


app.get("/students", (req, res) => {
    const db = readDB();
    res.send({ success: true, data: db.students });
});


app.post("/students", (req, res) => {
    const db = readDB();
    const { id, name, course, year } = req.body;

    if (!id || !name || !course || !year) {
        return res.status(400).send({ success: false, message: "All fields are required" });
    }

    
    const exists = db.students.find(s => s.id === id);
    if (exists) {
        return res.status(400).send({ success: false, message: "Student with this ID already exists" });
    }

    const newStudent = { id, name, course, year };
    db.students.push(newStudent);
    writeDB(db);

    res.status(201).send({ success: true, message: "Student added", data: newStudent });
});


app.put("/students", (req, res) => {
    const db = readDB();
    const { id, name, course, year } = req.body;

    const student = db.students.find(s => s.id === id);

    if (!student) {
        return res.status(404).send({ success: false, message: "Student not found" });
    }

    if (name) student.name = name;
    if (course) student.course = course;
    if (year) student.year = year;

    writeDB(db);

    res.send({ success: true, message: "Student updated", data: student });
});

app.delete("/students/:id", (req, res) => {
    const db = readDB();
    const studentId = Number(req.params.id);

    const index = db.students.findIndex(s => s.id === studentId);

    if (index === -1) {
        return res.status(404).send({ success: false, message: "Student not found" });
    }

    const removedStudent = db.students.splice(index, 1);
    writeDB(db);

    res.send({ success: true, message: "Student deleted", data: removedStudent });
});


app.listen(8080, () => {
    console.log("Server running on port 8080");
});