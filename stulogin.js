const express = require('express')
const { MongoClient, ObjectId } = require('mongodb')
const uri = process.env.MONGO_URL || "mongodb+srv://admin:admin123@aurcm-db.usjjrer.mongodb.net/aurcm?retryWrites=true&w=majority"
const client = new MongoClient(uri)
client.connect()
const db = client.db('aurcm')
const cors = require('cors')
const app = express()
app.use(express.json())
app.use(cors())
app.post('/stulog', async (req, res) => {
    await db.collection("studentdetails").insertOne(req.body)
    res.send("success")
})

app.post('/faclog', async (req, res) => {
    console.log(req.body)
    await db.collection("facultydetails").insertOne(req.body)
    res.send("success")
})

app.post('/admlog', async (req, res) => {
    await db.collection("admindetails").insertOne(req.body)
    res.send("success")
})



app.post('/cre', async (req, res) => {

    

    const data = {
        ...req.body,
        image: "https://previews.123rf.com/images/graphiqa/graphiqa1608/graphiqa160800320/61883457-events-typography-design-concept.jpg",
        status: "pending"
    }

    await db.collection("createevent").insertOne(data)

    res.send("success")

})


app.get("/events", async (req,res)=>{

    const data = await db.collection("createevent")
    .find({ status:"approved" })
    .toArray()

    res.send(data)
})


app.post('/regeve', async (req, res) => {
    console.log(req.body)
    await db.collection("register events").insertOne(req.body)
    res.send("success")
})
app.get('/myevents', async (req, res) => {

    const data = await db.collection("register events").find().toArray()

    res.send(data)

})

app.get('/myevents/:regno', async (req, res) => {
    const data = await db.collection("register events").find({
        regNo: req.params.regno
    }).toArray()

    res.send(data)
})



app.post('/stulogin', async (req, res) => {

    const { email, password } = req.body;

    const data = await db.collection("studentdetails").findOne({
        email: email,
        password: password
    });

    if (data) {
        res.send({
            status: "success",
            message: "Login Success",
            student: data
        });
    }
    else {
        res.send({
            status: "fail",
            message: "Invalid Credentials"
        });
    }

})

app.post('/faclogin', async (req, res) => {

    const { name, password } = req.body

    const data = await db.collection("facultydetails").findOne({
        name: name,
        password: password
    })

    if (data) {
        res.send({ status: "success" })
    }
    else {
        res.send({ status: "fail" })
    }

})

app.post('/admlogin', async (req, res) => {

    const { name, password } = req.body

    const data = await db.collection("admindetails").findOne({
        name: name,
        password: password
    })

    if (data) {
        res.send({ status: "success" })
    }
    else {
        res.send({ status: "fail" })
    }

})

app.get("/pendingevents", async (req,res)=>{

    const data = await db.collection("createevent")
    .find({ status:"pending" })
    .toArray()

    res.send(data)
})

app.put("/approveevent/:id", async (req,res)=>{

    await db.collection("createevent").updateOne(
        { _id:new ObjectId(req.params.id) },
        { $set:{ status:"approved" } }
    )

    res.send("approved")
})

app.get("/viewregistration", async (req, res) => {
    const data = await db.collection("register events").find().toArray();
    res.send(data);
});

app.put("/approveRegistration/:id", async (req, res) => {
    await db.collection("register events").updateOne(
        { _id: new ObjectId(req.params.id) },
        { $set: { status: "Approved" } }
    );

    res.send("Approved");
});

app.get("/departmentReport", async (req, res) => {
    const data = await db.collection("register events").find().toArray();

    const report = {};

    data.forEach(item => {
        if (!report[item.dept]) {
            report[item.dept] = {
                dept: item.dept,
                total: 0,
                approved: 0
            };
        }

        report[item.dept].total++;

        if (item.status === "Approved") {
            report[item.dept].approved++;
        }
    });

    res.send(Object.values(report));
});

app.get("/adminreport", async (req, res) => {
    const events = await db.collection("createevent").find().toArray();
    const registrations = await db.collection("register events").find().toArray();

    res.send({
        totalEvents: events.length,
        totalRegistrations: registrations.length
    });
});

app.delete("/deleteevent/:id", async (req, res) => {
    await db.collection("createevent").deleteOne({
        _id: new ObjectId(req.params.id)
    });

    res.send("deleted");
});



app.listen(process.env.PORT || 3000, () => {
    console.log("app is running")
})