require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");

const app = express();

/* ---------------- Middleware ---------------- */

app.use(express.json());

/* ---------------- MongoDB Connection ---------------- */

mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log("MongoDB Connected");
})
.catch((err) => {
    console.log("MongoDB Connection Error:", err);
});

/* ---------------- Employee Schema ---------------- */

const employeeSchema = new mongoose.Schema({

    fullName: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    phoneNumber: {
        type: String,
        required: true
    },

    department: {
        type: String,
        required: true,
        enum: ["HR","IT","Finance","Marketing","Sales","Operations"]
    },

    designation: {
        type: String,
        required: true
    },

    salary: {
        type: Number,
        required: true,
        min: 0
    },

    dateOfJoining: {
        type: Date,
        required: true
    },

    employmentType: {
        type: String,
        required: true,
        enum: ["Full-time","Part-time","Contract"]
    },

    status: {
        type: String,
        enum: ["Active","Inactive"],
        default: "Active"
    }

},{ timestamps:true });

const Employee = mongoose.model("Employee", employeeSchema);

/* ---------------- Create Employee ---------------- */

app.post("/employees", async (req, res, next) => {

    try {

        const employee = new Employee(req.body);

        await employee.save();

        res.status(201).json({
            message: "Employee Created Successfully",
            employee
        });

    } catch (error) {
        next(error);
    }

});

/* ---------------- Get All Employees ---------------- */

app.get("/employees", async (req, res, next) => {

    try {

        const employees = await Employee.find();

        res.status(200).json(employees);

    } catch (error) {
        next(error);
    }

});

/* ---------------- Get Employee By ID ---------------- */

app.get("/employees/:id", async (req, res, next) => {

    try {

        const employee = await Employee.findById(req.params.id);

        if(!employee){
            return res.status(404).json({message:"Employee not found"});
        }

        res.status(200).json(employee);

    } catch (error) {
        next(error);
    }

});

/* ---------------- Update Employee ---------------- */

app.put("/employees/:id", async (req, res, next) => {

    try {

        const employee = await Employee.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new:true, runValidators:true }
        );

        if(!employee){
            return res.status(404).json({message:"Employee not found"});
        }

        res.status(200).json({
            message:"Employee Updated Successfully",
            employee
        });

    } catch (error) {
        next(error);
    }

});

/* ---------------- Delete Employee ---------------- */

app.delete("/employees/:id", async (req, res, next) => {

    try {

        const employee = await Employee.findByIdAndDelete(req.params.id);

        if(!employee){
            return res.status(404).json({message:"Employee not found"});
        }

        res.status(200).json({
            message:"Employee Deleted Successfully"
        });

    } catch (error) {
        next(error);
    }

});

/* ---------------- Search Employee ---------------- */

app.get("/employees/search", async (req, res, next) => {

    try {

        const { name, department } = req.query;

        let query = {};

        if(name){
            query.fullName = { $regex:name, $options:"i" };
        }

        if(department){
            query.department = department;
        }

        const employees = await Employee.find(query);

        res.status(200).json(employees);

    } catch (error) {
        next(error);
    }

});

/* ---------------- Error Handling Middleware ---------------- */

app.use((err, req, res, next) => {

    console.error(err);

    res.status(500).json({
        message:"Server Error",
        error:err.message
    });

});

/* ---------------- Start Server ---------------- */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});